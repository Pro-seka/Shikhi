// Keeps the server's SQLite data in a shared Redis store (Upstash), for hosts like Vercel that run
// several short-lived copies of the server with no disk. Each copy works on its own in-memory SQLite:
// - before a request it checks the store's version and reloads if another copy changed the data;
// - a POST runs under a store-wide lock, and anything it changed is saved before the reply goes out,
//   so the next request, on any copy, sees it (sign-ins included).
// Sheet scans are big, so each one is its own key; everything else is one snapshot.
// shortcut: one lock for all writes, fine for a pilot (a write takes ~50 ms); move to Postgres for real load.

const SNAP = 'shikhi:snap', VER = 'shikhi:ver', LOCK = 'shikhi:lock', SCAN = 'shikhi:scan:'
const TABLES = ['users', 'sessions', 'docs', 'kv', 'starts', 'payments', 'sms']

// Upstash REST: one command is ['GET', key]; several go through /pipeline in one round trip.
// atomic: run them as one transaction (/multi-exec), so nobody reads half a save.
export const upstash = (url, token) => async (cmds, atomic = false) => {
  const r = await fetch(`${url}/${atomic ? 'multi-exec' : 'pipeline'}`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(cmds) })
  if (!r.ok) throw new Error(`store ${r.status}`)
  return (await r.json()).map((x) => { if (x.error) throw new Error(x.error); return x.result })
}

export function durable(app, run) {
  const db = app.db
  let ver = null // the store version this copy's data matches
  let scanSig = new Map() // scan id → size, to see which scans a request changed

  const dump = () => Object.fromEntries(TABLES.map((t) => [t, db.prepare(`SELECT * FROM ${t}`).all()]))
  const sigs = () => new Map(db.prepare('SELECT id, length(json) AS n FROM scans').all().map((r) => [r.id, r.n]))
  const changes = () => db.prepare('SELECT total_changes() AS n').get().n

  async function load() {
    const [v, snap] = await run([['GET', VER], ['GET', SNAP]])
    if (v == null) return // empty store: this copy's fresh data becomes the first save
    if (v === ver) return
    const s = JSON.parse(snap)
    const scans = s.scans.length ? await run(s.scans.map((id) => ['GET', SCAN + id])) : []
    db.exec('BEGIN')
    try {
      for (const t of [...TABLES, 'scans']) db.exec(`DELETE FROM ${t}`)
      for (const t of TABLES) for (const row of s.tables[t] ?? []) {
        const cols = Object.keys(row)
        db.prepare(`INSERT INTO ${t} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`).run(...cols.map((c) => row[c]))
      }
      s.scans.forEach((id, i) => scans[i] != null && db.prepare('INSERT INTO scans (id, json) VALUES (?, ?)').run(id, scans[i]))
      db.exec('COMMIT')
    } catch (e) { db.exec('ROLLBACK'); throw e }
    app.topUp?.() // sample people added after the store's first save
    ver = v
    scanSig = sigs()
  }

  async function save() {
    const now = sigs()
    const cmds = []
    for (const [id, n] of now) if (scanSig.get(id) !== n) cmds.push(['SET', SCAN + id, db.prepare('SELECT json FROM scans WHERE id = ?').get(id).json])
    for (const id of scanSig.keys()) if (!now.has(id)) cmds.push(['DEL', SCAN + id])
    cmds.push(['SET', SNAP, JSON.stringify({ tables: dump(), scans: [...now.keys()] })], ['INCR', VER])
    const out = await run(cmds, true)
    ver = String(out.at(-1))
    scanSig = now
  }

  // A store-wide lock so two copies never save over each other. It expires by itself if a copy dies.
  async function lock() {
    const me = Math.random().toString(36).slice(2)
    for (let i = 0; i < 100; i++) {
      if ((await run([['SET', LOCK, me, 'NX', 'PX', '15000']]))[0] === 'OK') return me
      await new Promise((r) => setTimeout(r, 50 + Math.random() * 50))
    }
    throw Object.assign(new Error('Shikhi is busy. Try again in a moment.'), { status: 503 })
  }
  // Delete the lock only if it is still ours, in one step on the store.
  const unlock = (me) => run([['EVAL', "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) end return 0", '1', LOCK, me]])

  return async function handle(req, res) {
    let key
    try {
      if (req.method === 'POST') key = await lock()
      await load()
      if (ver == null && key) await save() // first ever write: store the starting data too
      const before = changes()
      // Hold the reply until the change is saved, so the next request sees it wherever it lands.
      const writeHead = res.writeHead.bind(res), end = res.end.bind(res)
      let head, reply
      res.writeHead = (...a) => { head = a; return res }
      res.end = (...a) => { reply = a; return res }
      try {
        await app.handle(req, res)
        if (key && changes() !== before) await save()
      } finally { res.writeHead = writeHead; res.end = end }
      // Release the lock before replying: a host like Vercel may freeze the function once the reply is out.
      if (key) { await unlock(key).catch(() => {}); key = null }
      if (head) writeHead(...head)
      end(...(reply ?? []))
    } catch (e) {
      console.error('store:', e.message)
      ver = null // our copy may now differ from the store: reload next time
      if (!res.headersSent) { res.writeHead(e.status ?? 503, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify({ error: e.status ? e.message : 'Shikhi can’t reach its data right now. Try again in a minute.' })) }
    } finally {
      if (key) await unlock(key).catch(() => {})
    }
  }
}
