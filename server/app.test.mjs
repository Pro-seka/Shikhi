// Server rules, run against a real HTTP server with a fresh in-memory database. No OCR or meaning model (fast, offline).
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { createApp } from './app.mjs'
import { PAY } from '../src/utils/uni.js'

const app = createApp({ dbPath: ':memory:', demo: true, ocr: false, meaning: false, admins: ['01800000001'] })
const server = createServer(app.handle).listen(0)
const base = `http://localhost:${server.address().port}/api/`

// One browser = one cookie jar.
const browser = () => {
  let cookie = ''
  const call = async (path, body) => {
    const r = await fetch(base + path, body === undefined ? { headers: { cookie } } : { method: 'POST', headers: { cookie, 'content-type': 'application/json' }, body: JSON.stringify(body) })
    const set = r.headers.get('set-cookie'); if (set) cookie = set.split(';')[0]
    return { status: r.status, ...(await r.json()) }
  }
  return { call, act: (type, b = {}) => call('act', { type, ...b }), state: () => call('state') }
}
const year = new Date().getFullYear()
const pin = '4' + '0'.repeat(4) + '7' // test value only

try {
  // --- accounts ---
  const s = browser()
  assert.equal((await s.call('register', { fullName: 'Mitu Das', phone: '123', pin, role: 'student', born: year - 20, consent: true })).status, 400, 'bad phone')
  assert.equal((await s.call('register', { fullName: 'Mitu Das', phone: '01711111111', pin, role: 'student', born: year - 20, consent: false })).status, 400, 'no consent')
  assert.equal((await s.call('register', { fullName: 'Mitu Das', phone: '01711111111', pin, role: 'faculty', born: year - 15, consent: true })).status, 400, 'teachers are adults')
  assert.equal((await s.call('register', { fullName: 'Mitu Das', phone: '01711111111', pin, role: 'school', born: year - 15, consent: true })).status, 400, 'under 18 needs a parent phone')
  assert.equal((await s.call('register', { fullName: 'Mitu Das', phone: '01711111111', pin, role: 'school', born: year - 15, consent: true, parentPhone: '01722222222' })).status, 200)
  let st = await s.state()
  assert.equal(st.me.fullName, 'Mitu Das'); assert.match(st.me.sid, /^SP-\d{4}-\d{4}$/); assert.equal(st.me.parentOk, false)
  assert.ok(st.people.every((p) => !('phone' in p) && !('pin' in p)), 'no phones or PINs in the directory')
  assert.ok(st.people.every((p) => !('sid' in p)), 'no exam IDs in the directory: they would undo blind marking')
  assert.equal((await s.act('save', { kind: '__proto__', item: { id: 'x' } })).status, 403, 'odd kinds are refused, not a crash')
  assert.equal((await s.act('meaning', { answers: 'x' })).status, 400, 'meaning check needs one answer per part')
  assert.equal((await s.act('meaning', { answers: ['', '', '', ''] })).sem, null, 'meaning off in tests: key words only')
  assert.equal((await browser().call('register', { fullName: 'X Y', phone: '01733333333', pin, role: '__proto__', born: year - 20, consent: true })).status, 400, 'odd roles are refused')
  assert.equal((await browser().call('register', { fullName: 'X Y', phone: '01711111111', pin, role: 'student', born: year - 20, consent: true })).status, 400, 'phone taken')

  // parent consent: the code went to the parent's phone (test outbox), only the admin sees it
  const ops = browser()
  await ops.call('register', { fullName: 'Ops Test', phone: '01800000001', pin, role: 'student', born: year - 30, consent: true })
  const outbox = (await ops.state()).admin.sms
  const code = /code: (\d{6})/.exec(outbox.find((m) => m.phone === '01722222222').text)[1]
  assert.equal((await s.act('parentOk', { code: code === '111111' ? '222222' : '111111' })).status, 400)
  assert.equal((await s.act('parentOk', { code })).state.me.parentOk, true)

  // login and lockout
  const l = browser()
  for (let i = 0; i < 5; i++) assert.equal((await l.call('login', { phone: '01711111111', pin: '000000' })).status, 401)
  assert.equal((await l.call('login', { phone: '01711111111', pin })).status, 429, 'locked after 5 wrong PINs')
  assert.equal((await l.call('login', { phone: '01799999999', pin })).status, 401, 'unknown phone: same answer')
  assert.equal((await browser().call('state')).me, null)
  assert.equal((await l.call('act', { type: 'kv' })).status, 401)
  assert.equal((await fetch(base + 'act', { method: 'POST', body: '{}' })).status, 415, 'JSON only')

  // --- what a student may see ---
  const nusrat = browser(); await nusrat.call('demo-login', { id: 'nusrat' })
  st = await nusrat.state()
  const force = st.uni.courses.find((c) => c.id === 'c-force')
  assert.equal(force.exam.mcq[0].answer, undefined, 'no MCQ key before sitting')
  assert.equal(force.exam.cq[0].parts[0].rubric, undefined, 'no rubric before sitting')
  assert.equal(force.room, undefined)
  assert.ok(!st.uni.attempts.some((a) => a.person !== 'nusrat'), 'only own attempts')
  assert.deepEqual(st.me.packs, ['c-force'], 'sample student has the Tk 50 exam pack')
  assert.equal((await nusrat.act('pay', { what: 'pack', ref: 'c-force' })).status, 400, 'no second pack for the same exam')
  assert.equal((await nusrat.act('pay', { what: 'pack', ref: 'c-sales' })).status, 400, 'no pack for a course she has not joined')
  const rahima = browser(); await rahima.call('demo-login', { id: 'rahima' })
  assert.equal((await rahima.state()).me.role, 'skills', 'hands-on learner')
  assert.equal((await rahima.act('pay', { what: 'pack', ref: 'c-force' })).status, 400, 'exam packs are for students')

  // --- fair exam: start code from the teacher, clock on the server ---
  assert.equal((await nusrat.act('start', { course: 'c-force', code: '123456' })).status, 403, 'room closed')
  const farhana = browser(); await farhana.call('demo-login', { id: 'farhana' })
  assert.equal((await nusrat.act('room', { course: 'c-force', centre: 'ctr-mirpur' })).status, 403, 'students cannot open rooms')
  st = (await farhana.act('room', { course: 'c-force', centre: 'ctr-mirpur' })).state
  const roomCode = st.uni.courses.find((c) => c.id === 'c-force').room.code
  assert.match(roomCode, /^\d{6}$/)
  assert.equal((await nusrat.state()).uni.courses.find((c) => c.id === 'c-force').room.code, undefined, 'students never get the code')
  assert.equal((await nusrat.act('start', { course: 'c-force', code: roomCode === '000000' ? '111111' : '000000' })).status, 403)
  const started = (await nusrat.act('start', { course: 'c-force', code: roomCode })).start
  assert.ok(Math.abs(started.started - Date.now()) < 5000); assert.equal(started.centre, 'ctr-mirpur')
  assert.equal((await nusrat.act('start', { course: 'c-force' })).start.started, started.started, 'resume keeps the first start time')
  assert.equal((await nusrat.act('answers', { course: 'c-force', mcq: [1], short: [] })).status, 400, 'answers must fit the paper')
  const paper = (await nusrat.state()).uni.courses.find((c) => c.id === 'c-force').exam
  const mcq = paper.mcq.map(() => 0), short = (paper.short ?? []).map(() => 'উত্তর')
  assert.equal((await nusrat.act('answers', { course: 'c-force', mcq, short })).status, 200)
  assert.equal((await nusrat.act('scan', { course: 'c-force', pages: ['not an image'] })).status, 400)
  const jpeg = 'data:image/jpeg;base64,' + Buffer.from('x').toString('base64')
  assert.equal((await nusrat.act('scan', { course: 'c-force', pages: [jpeg] })).scan.pages, 1)
  st = (await nusrat.act('submit', { course: 'c-force' })).state
  const mine = st.uni.attempts.find((a) => a.id === 'nusrat:c-force')
  assert.deepEqual(mine.answers.mcq, mcq); assert.ok(mine.answers.handedIn <= mine.answers.deadline)
  assert.ok(st.uni.courses.find((c) => c.id === 'c-force').exam.mcq[0].answer !== undefined, 'the key shows after sitting')
  assert.equal((await nusrat.act('start', { course: 'c-force' })).status, 400, 'one sitting')
  assert.equal((await nusrat.call('scan/rafi%3Ac-force')).status, 403, 'someone else’s sheets')
  assert.equal((await nusrat.call('scan/nusrat%3Ac-force')).pages.length, 1)

  // --- field rules ---
  assert.equal((await nusrat.act('save', { kind: 'attempts', item: { ...mine, final: true, override: { '0-0': 10 } } })).status, 403, 'students cannot mark')
  assert.equal((await nusrat.act('save', { kind: 'courses', item: { ...force, title: 'Mine now' } })).status, 403)
  assert.equal((await farhana.act('save', { kind: 'courses', item: { ...force, title: 'Changed' } })).status, 403, 'live courses are frozen')
  const t = (await farhana.act('save', { kind: 'teachers', item: { id: 'farhana', school: 'Other School', status: 'ok' } })).state.uni.teachers.find((x) => x.id === 'farhana')
  assert.equal(t.status, 'pending', 'a teacher cannot verify themself')
  await ops.act('verify', { kind: 'teacher', id: 'farhana', ok: true })
  assert.equal((await farhana.act('verify', { kind: 'teacher', id: 'farhana', ok: true })).status, 403)

  // teacher marks and releases; the student asks for a re-mark; a second teacher marks blind
  const att = (await farhana.state()).uni.attempts.find((a) => a.id === 'nusrat:c-force')
  st = (await farhana.act('save', { kind: 'attempts', item: { ...att, override: { '0-0': 1, '0-1': 2, bad: 9 }, final: true } })).state
  const released = st.uni.attempts.find((a) => a.id === 'nusrat:c-force')
  assert.ok(released.final && released.releasedAt && !('bad' in released.override) && released.markedBy === 'farhana')
  assert.equal((await farhana.act('save', { kind: 'attempts', item: { ...released, override: {} } })).status, 403, 'released marks are final')
  assert.equal((await farhana.state()).pay.papers, 1, 'Tk 15 a paper')
  st = (await nusrat.act('remark', { course: 'c-force' })).state
  const asked = st.uni.attempts.find((a) => a.id === 'nusrat:c-force').remark
  assert.equal(asked.by, 'rina'); assert.equal((await nusrat.act('remark', { course: 'c-force' })).status, 400, 'once')
  const rina = browser(); await rina.call('demo-login', { id: 'rina' })
  const blind = (await rina.state()).uni.attempts.find((a) => a.id === 'nusrat:c-force')
  assert.ok(blind && !blind.name && !blind.person && Object.keys(blind.override).length === 0, 'no name, no first marks')
  const full = (await farhana.state()).uni.courses.find((c) => c.id === 'c-force').exam
  const marks = Object.fromEntries([...full.cq.flatMap((x, n) => x.parts.map((p, i) => [`${n}-${i}`, 0])), ...(full.short ?? []).map((p, i) => [`s-${i}`, 0])])
  assert.equal((await farhana.act('remarkDone', { id: 'nusrat:c-force', marks })).status, 403)
  st = (await rina.act('remarkDone', { id: 'nusrat:c-force', marks: { ...marks, '0-1': 2 } })).state
  assert.equal((await nusrat.state()).uni.attempts.find((a) => a.id === 'nusrat:c-force').remark.status, 'done')
  const done = (await farhana.state()).uni.attempts.find((a) => a.id === 'nusrat:c-force').remark
  assert.ok(done.diff && Object.keys(done.diff).length === done.changed.length, 'first teacher sees old and new marks')
  assert.equal((await rina.act('remarkSeen', { id: 'nusrat:c-force' })).status, 403)
  assert.ok((await farhana.act('remarkSeen', { id: 'nusrat:c-force' })).state.uni.attempts.find((a) => a.id === 'nusrat:c-force').remark.seen)

  // a student without a camera phone: the centre teacher uploads the sheets by Shikhi ID
  app.db.prepare("INSERT INTO starts (id, json) VALUES ('tania:c-force', ?)").run(JSON.stringify({ started: Date.now(), centre: 'ctr-mirpur', mcq: paper.mcq.map(() => null), short: [], scan: null }))
  const taniaSid = JSON.parse(app.db.prepare("SELECT json FROM users WHERE id = 'tania'").get().json).sid // the teacher can't look it up any more
  const seat = (await farhana.state()).seated.find((x) => x.sid === taniaSid)
  assert.ok(seat && !('name' in seat), 'teacher sees the seat by ID only')
  assert.equal((await rina.act('scanFor', { course: 'c-force', sid: taniaSid, pages: [jpeg] })).status, 403)
  assert.equal((await farhana.act('scanFor', { course: 'c-force', sid: taniaSid, pages: [jpeg] })).scan.pages, 1)
  assert.equal((await nusrat.state()).seated.length, 0, 'students see no seats')

  // sample sponsor shows; girls share counts only people who said
  assert.equal((await nusrat.state()).uni.sponsors.find((x) => x.id === 'b-sales').promised, 5)
  assert.ok(Number.isInteger((await ops.state()).admin.girls.pct))

  // --- money (test mode) and employer checks ---
  const shop = browser()
  await shop.call('register', { fullName: 'Test Shop', phone: '01733333333', pin, role: 'employer', born: year - 40, consent: true })
  assert.equal((await shop.act('save', { kind: 'offers', item: { id: 'j1:nusrat', job: 'j1', person: 'nusrat' } })).status, 403, 'unverified')
  await shop.act('requestVerify', { licence: 'TRAD-1234' })
  const shopId = (await shop.state()).me.id
  assert.equal((await ops.state()).admin.employers[0].id, shopId)
  await ops.act('verify', { kind: 'employer', id: shopId, ok: true })
  const job = (await shop.act('save', { kind: 'jobs', item: { id: 'new', title: 'Shop helper', budget: '5000', type: 'Part-time', details: 'Excel and stock' } })).state.uni.jobs.find((j) => j.poster === shopId)
  assert.ok(job.verified)
  assert.equal((await shop.act('save', { kind: 'jobs', item: { id: 'x', title: 'Pay to join', budget: '5000', type: 'Part-time', details: 'Security deposit required' } })).status, 400)
  st = (await shop.act('save', { kind: 'offers', item: { id: `${job.id}:nusrat`, job: job.id, person: 'nusrat' } })).state
  st = (await shop.act('pay', { what: 'hire', ref: `${job.id}:nusrat` })).state
  assert.equal(st.uni.offers[0].status, 'hired'); assert.ok(!st.payments.some((p) => p.what === 'hire'), 'hiring is free')

  const rafi = browser(); await rafi.call('demo-login', { id: 'rafi' })
  // a teacher sells their own course: the student buys it, the teacher keeps 90% through their link, then pays it out
  const forceNow = (await farhana.state()).uni.courses.find((c) => c.id === 'c-force')
  app.db.prepare("INSERT INTO docs (kind, id, json) VALUES ('courses', 'c-paid', ?)").run(JSON.stringify({ ...forceNow, id: 'c-paid', price: 500 }))
  assert.equal((await rafi.act('add', { kind: 'enrolled', id: 'rafi:c-paid' })).status, 402, 'a sold course must be bought first')
  assert.equal((await farhana.act('pay', { what: 'course', ref: 'c-paid' })).status, 400, 'teachers cannot buy')
  // refund: within 7 days, before the exam starts
  assert.ok((await rafi.act('pay', { what: 'course', ref: 'c-paid', via: true })).state.uni.enrolled.includes('rafi:c-paid'), 'buying joins the course')
  assert.equal((await farhana.state()).pay.sales, 400, 'an unsigned link flag earns the normal 80%')
  assert.ok(!(await rafi.act('pay', { what: 'refund', ref: 'c-paid' })).state.uni.enrolled.includes('rafi:c-paid'), 'refund leaves the course')
  assert.equal((await farhana.state()).pay.sales, 0, 'refund takes the teacher’s share back')
  assert.equal((await rafi.act('pay', { what: 'refund', ref: 'c-paid' })).status, 400, 'only one refund')
  const sig = (await farhana.state()).links['c-paid']
  assert.equal((await rafi.act('pay', { what: 'course', ref: 'c-paid', via: '0'.repeat(16) })).state.payments.at(-1).share, PAY.share, 'a forged link gets 80%')
  await rafi.act('pay', { what: 'refund', ref: 'c-paid' })
  assert.ok((await rafi.act('pay', { what: 'course', ref: 'c-paid', via: sig })).state.uni.enrolled.includes('rafi:c-paid'), 'bought again through the signed link')
  assert.equal((await rafi.act('pay', { what: 'course', ref: 'c-paid' })).status, 400, 'only once')
  let fpay = (await farhana.state()).pay
  assert.equal(fpay.sales, 450, 'signed link: 90%'); assert.equal(fpay.balance, 450)
  fpay = (await farhana.act('pay', { what: 'payout' })).state.pay
  assert.equal(fpay.balance, 0, 'paid out'); assert.equal(fpay.sales, 450, 'still counted as this month’s pay')
  assert.equal((await farhana.act('pay', { what: 'payout' })).status, 400, 'nothing left to pay out')
  assert.equal((await rafi.act('pay', { what: 'payout' })).status, 400, 'students have no payout')
  // reviews: only after sitting the exam; no names shown
  assert.equal((await rafi.act('review', { course: 'c-paid', stars: 5 })).status, 403, 'not sat yet')
  assert.equal((await nusrat.act('review', { course: 'c-force', stars: 9 })).status, 400)
  const rv = (await nusrat.act('review', { course: 'c-force', stars: 4, text: 'Clear feedback' })).state.uni.reviews
  assert.ok(rv.some((r) => r.mine && r.stars === 4) && rv.every((r) => !('id' in r)), 'own review marked, no ids')

  // --- sweep: exams left open are handed in; old sheets are deleted ---
  app.db.prepare("INSERT INTO starts (id, json) VALUES ('arif:c-force', ?)").run(JSON.stringify({ started: Date.now() - 86400000, centre: null, mcq: [null], short: [], scan: null }))
  await app.sweep()
  assert.ok((await farhana.state()).uni.attempts.some((a) => a.id === 'arif:c-force'), 'left open, handed in by the sweep')
  await app.sweep(Date.now() + 40 * 86400000)
  assert.equal(app.db.prepare("SELECT COUNT(*) AS n FROM scans WHERE id = 'nusrat:c-force'").get().n, 0, 'sheets deleted after 7 + 30 days')

  console.log('server ok')
  // --- one device trying a PIN on many phones: locked after 20 misses, even across accounts ---
  const spray = browser()
  let last
  for (let n = 0; n < 21; n++) last = await spray.call('login', { phone: `0175${String(n).padStart(7, '0')}`, pin })
  assert.equal(last.status, 429, 'per-device limit on wrong PINs')
} finally {
  server.close(); app.close()
}

{ // an old snapshot with two designers on a sample career course is put back to one designer on load
  const old = createApp({ dbPath: ':memory:', demo: true, ocr: false, meaning: false })
  const row = JSON.parse(old.db.prepare("SELECT json FROM docs WHERE kind = 'courses' AND id = 'c-sales'").get().json)
  old.db.prepare("UPDATE docs SET json = ? WHERE kind = 'courses' AND id = 'c-sales'").run(JSON.stringify({ ...row, team: { faculty: 'farhana', industry: 'imran' }, signed: { faculty: true, industry: true } }))
  old.topUp()
  const fixed = JSON.parse(old.db.prepare("SELECT json FROM docs WHERE kind = 'courses' AND id = 'c-sales'").get().json)
  assert.deepEqual([fixed.team, fixed.signed], [{ industry: 'imran' }, { industry: true }])
  old.close()
}
