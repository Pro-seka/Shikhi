// Two server copies sharing one store (a fake Upstash), like Vercel under load. One browser hops between them.
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { createApp } from './app.mjs'
import { durable } from './durable.mjs'

const data = new Map(), expires = new Map()
const live = (k) => { if (expires.has(k) && expires.get(k) < Date.now()) { data.delete(k); expires.delete(k) } return data.get(k) ?? null }
const store = async (cmds) => cmds.map(([op, k, v, ...o]) => {
  if (op === 'GET') return live(k)
  if (op === 'EVAL') { const [lock, me] = o; return live(lock) === me ? (data.delete(lock), 1) : 0 } // the unlock script
  if (op === 'DEL') return data.delete(k) ? 1 : 0
  if (op === 'INCR') { const n = Number(live(k) ?? 0) + 1; data.set(k, String(n)); return n }
  if (op === 'SET') { if (o.includes('NX') && live(k) != null) return null; data.set(k, v); if (o.includes('PX')) expires.set(k, Date.now() + Number(o[o.indexOf('PX') + 1])); return 'OK' }
  throw new Error(op)
})
const copy = () => { const app = createApp({ dbPath: ':memory:', demo: true, ocr: false, meaning: false }); const s = createServer(durable(app, store)).listen(0); return { app, s, url: `http://localhost:${s.address().port}/api/` } }
const [a, b] = [copy(), copy()]
let cookie = ''
const call = async (c, path, body) => {
  const r = await fetch(c.url + path, body ? { method: 'POST', headers: { cookie, 'content-type': 'application/json' }, body: JSON.stringify(body) } : { headers: { cookie } })
  const set = r.headers.get('set-cookie'); if (set) cookie = set.split(';')[0]
  return { status: r.status, ...(await r.json()) }
}
try {
  assert.equal((await call(a, 'demo-login', { id: 'nusrat' })).ok, true)
  assert.equal((await call(b, 'state')).me?.id, 'nusrat', 'signed in on A, still signed in on B')
  await call(b, 'act', { type: 'kv', key: 'shikhi.xp', value: 70 })
  assert.equal((await call(a, 'state')).kv['shikhi.xp'], 70, 'saved on B, seen on A')
  await Promise.all([call(a, 'act', { type: 'kv', key: 'shikhi.bankSaved', value: ['x'] }), call(b, 'act', { type: 'kv', key: 'shikhi.bankAns', value: { y: 1 } })])
  const kv = (await call(a, 'state')).kv
  assert.deepEqual([kv['shikhi.bankSaved'], kv['shikhi.bankAns']], [['x'], { y: 1 }], 'two copies writing at once: both kept')
  b.app.db.prepare("DELETE FROM users WHERE id = 'rahima'").run() // a store saved before Rahima was added
  await call(b, 'act', { type: 'kv', key: 'shikhi.cv', value: { headline: 'x' } })
  await call(a, 'state')
  assert.ok(a.app.db.prepare("SELECT 1 FROM users WHERE id = 'rahima'").get(), 'samples added after launch come back after a store load')
  const fresh = copy() // a cold start
  assert.equal((await call(fresh, 'state')).kv['shikhi.xp'], 70, 'a new copy starts from the saved data')
  fresh.s.close()
  assert.equal(data.get('shikhi:lock') ?? null, null, 'lock released')
  console.log('durable ok')
} finally { a.s.close(); b.s.close() }
