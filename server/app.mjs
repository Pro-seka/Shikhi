// Shikhi server: phone + PIN accounts, the university's data, and every rule a browser can't be trusted with
// (answer keys, start codes, the exam clock, who may change what, re-marks, payments, deleting sheets).
// Node built-ins only. It reuses the same rule files as the app (src/utils), so both sides agree.
import { DatabaseSync } from 'node:sqlite'
import { createHmac, randomBytes, randomInt, scryptSync, timingSafeEqual } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { cqTest, gradeExam } from '../src/utils/grade.js'
import { PAY, PRICES, REFUND_DAYS, balanceOf, bought, canJoin, priceOf, canRemark, defenceStarted, expertFor, iso, isFinal, isLink, isTeacher, missing, openRoom, peerQueue, phase, placeOf, packBought, reviewDue, roomOk, sheetsExpired, teacherPay } from '../src/utils/uni.js'
import { people as samplePeople, sampleAttempts, sampleBriefs, sampleCourses, sampleTeachers, sampleWork, studentIds } from '../src/utils/uniData.js'
import { sampleJobsPosted } from '../src/utils/data.js'
import { parseJob } from '../src/utils/hunter.js'
import { SCAN, hasId, readPage, splitParts } from '../src/utils/scan.js'
import { bankFrom, judge } from '../src/utils/meaning.js'
import { cq as practiceCq } from '../src/utils/data.js'

const DAY = 86400000
const KINDS = ['briefs', 'courses', 'work', 'attempts', 'teachers', 'enrolled', 'jobApps', 'applicants', 'jobs', 'offers', 'centres', 'sponsors', 'reviews']
const KV_KEYS = ['portal.applied', 'portal.visible', 'hunter.portfolio', 'hunter.track', 'shikhi.xp', 'shikhi.bankAns', 'shikhi.bankSaved', 'shikhi.cv']
const PHONE = /^01[3-9]\d{8}$/ // Bangladesh mobile
const PIN = /^\d{6}$/
const ROLES = { school: 'Student · school', student: 'Student · university', skills: 'Learner · hands-on skills', faculty: 'Teacher', industry: 'Industry expert', employer: 'Company' }
const GENDERS = ['f', 'm', 'x'] // girl/woman, boy/man, other. Optional: only used to count the 40% girls goal.
const SAMPLE_GENDER = { rahima: 'f', nusrat: 'f', tania: 'f', arif: 'm', sajid: 'm', rafi: 'm', farhana: 'f', rina: 'f', sadia: 'f', kamal: 'm', imran: 'm' }
const CENTRES = [
  { id: 'ctr-mirpur', name: 'Sample Coaching Centre, Mirpur', area: 'Dhaka' },
  { id: 'ctr-sylhet', name: 'Sample High School, Sylhet', area: 'Sylhet' },
  { id: 'ctr-rangpur', name: 'Sample College, Rangpur', area: 'Rangpur' },
]
const fail = (message, status = 400) => { throw Object.assign(new Error(message), { status }) }
const rule = (f) => { try { return f() } catch (e) { fail(e.message) } } // shared rules throw plain errors: they are the person's mistake, not the server's
const str = (s, max) => String(s ?? '').trim().slice(0, max)
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o?.[k] !== undefined).map((k) => [k, o[k]]))
const canon = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort()) : x))
const MARK_KEY = /^(\d+-\d+|s-\d+)$/
const marksOf = (o) => Object.fromEntries(Object.entries(o ?? {}).filter(([k, v]) => MARK_KEY.test(k) && Number.isInteger(v) && v >= 0 && v <= 10))
const monthStart = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1).getTime() }

export function createApp({ dbPath = fileURLToPath(new URL('./data/shikhi.db', import.meta.url)), demo = false, ocr = true, meaning = true, secure = false, proxy = process.env.SHIKHI_PROXY === '1', admins = (process.env.SHIKHI_ADMIN_PHONES ?? '').split(',').filter(Boolean) } = {}) {
  if (dbPath !== ':memory:') mkdirSync(dirname(dbPath), { recursive: true })
  const db = new DatabaseSync(dbPath)
  db.exec(`PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, phone TEXT UNIQUE, pin TEXT, fails INTEGER DEFAULT 0, locked INTEGER DEFAULT 0, json TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user TEXT NOT NULL, until INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS docs (kind TEXT, id TEXT, json TEXT NOT NULL, PRIMARY KEY (kind, id));
    CREATE TABLE IF NOT EXISTS kv (user TEXT, key TEXT, json TEXT NOT NULL, PRIMARY KEY (user, key));
    CREATE TABLE IF NOT EXISTS starts (id TEXT PRIMARY KEY, json TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS scans (id TEXT PRIMARY KEY, json TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS payments (n INTEGER PRIMARY KEY, json TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sms (n INTEGER PRIMARY KEY, json TEXT NOT NULL);`)

  // ---------- storage ----------
  const q = (sql) => db.prepare(sql)
  const J = (r) => r && JSON.parse(r.json)
  const doc = (kind, id) => J(q('SELECT json FROM docs WHERE kind = ? AND id = ?').get(kind, id))
  const docs = (kind) => q('SELECT json FROM docs WHERE kind = ? ORDER BY rowid DESC').all(kind).map(J) // newest or last changed first, like the app
  const put = (kind, item) => q('INSERT OR REPLACE INTO docs (kind, id, json) VALUES (?, ?, ?)').run(kind, item.id, JSON.stringify(item))
  const del = (kind, id) => q('DELETE FROM docs WHERE kind = ? AND id = ?').run(kind, id)
  // A teacher's sharing link is signed, so only links the teacher got from Studio earn the higher share.
  const linkKey = J(q("SELECT json FROM kv WHERE user = '_server' AND key = 'linkKey'").get()) ?? (() => { const k = randomBytes(32).toString('hex'); q("INSERT INTO kv (user, key, json) VALUES ('_server', 'linkKey', ?)").run(JSON.stringify(k)); return k })()
  const linkSig = (course) => createHmac('sha256', linkKey).update(course).digest('hex').slice(0, 16)
  const row = (table, id) => J(q(`SELECT json FROM ${table} WHERE id = ?`).get(id))
  const setRow = (table, id, v) => q(`INSERT OR REPLACE INTO ${table} (id, json) VALUES (?, ?)`).run(id, JSON.stringify(v))
  const user = (id) => { const r = q('SELECT id, json FROM users WHERE id = ?').get(id); return r && { ...JSON.parse(r.json), id: r.id } }
  const users = () => q('SELECT id, json FROM users').all().map((r) => ({ ...JSON.parse(r.json), id: r.id }))
  const saveUser = ({ id, ...u }) => q('UPDATE users SET json = ? WHERE id = ?').run(JSON.stringify(u), id)
  const payments = () => q('SELECT json FROM payments').all().map(J)
  const addPayment = (p) => q('INSERT INTO payments (json) VALUES (?)').run(JSON.stringify({ method: 'bKash (test mode)', at: Date.now(), ...p }))
  // shortcut: test-mode SMS goes to an outbox the admin page shows; swap for an SMS gateway with real keys.
  const sms = (phone, text) => q('INSERT INTO sms (json) VALUES (?)').run(JSON.stringify({ phone, text, at: Date.now() }))

  const ageOf = (u) => new Date().getFullYear() - u.born
  // No exam ID (sid) here: name + ID side by side would undo blind marking. Each person gets only their own (view().me).
  const pub = (u) => ({ ...pick(u, ['id', 'name', 'fullName', 'role', 'school', 'about', 'skills']), skills: u.skills ?? [] })
  const nextSid = () => {
    const taken = new Set(users().map((u) => u.sid))
    for (let n = 1000 + taken.size; ; n++) { const sid = `SP-${new Date().getFullYear()}-${n}`; if (!taken.has(sid)) return sid }
  }

  if (!q('SELECT 1 FROM users LIMIT 1').get()) {
    const sids = studentIds()
    const extra = [
      { id: 'sajid', name: 'Sajid', fullName: 'Sajid Khan', age: 20, role: 'student', about: 'Student · university, year 2', skills: [] },
      { id: 'rafi', name: 'Rafi', fullName: 'Rafi Ahmed', age: 16, role: 'student', school: true, about: 'Student · Class 10', skills: [] },
    ]
    for (const p of [...samplePeople, ...extra]) {
      const u = { ...pick(p, ['name', 'fullName', 'role', 'school', 'about', 'skills', 'verified']), sid: sids[p.id], gender: SAMPLE_GENDER[p.id] ?? null, born: new Date().getFullYear() - p.age, consentAt: Date.now(), parentOk: true, sample: true }
      q('INSERT INTO users (id, phone, pin, json) VALUES (?, NULL, NULL, ?)').run(p.id, JSON.stringify(u))
    }
    for (const [kind, list] of [['briefs', sampleBriefs], ['courses', sampleCourses], ['work', sampleWork], ['attempts', sampleAttempts.map((a) => ({ ...a, sid: sids[a.person] }))], ['teachers', sampleTeachers], ['jobs', sampleJobsPosted.map((j) => ({ ...j, posterName: j.poster, sample: true }))], ['centres', CENTRES]]) list.forEach((x) => put(kind, x))
    ;['arif:c-shop', 'arif:c-sales', 'tania:c-sales', 'sajid:c-sales', 'nusrat:c-force'].forEach((id) => put('enrolled', { id }))
    addPayment({ person: 'nusrat', what: 'pack', ref: 'c-force', amount: PRICES.pack })
    put('sponsors', { id: 'b-sales', by: 'sample-traders', name: 'Sample Traders (sample sponsor)', at: iso(), promised: 5 })
  }
  // Added after launch, so it is also added to databases seeded earlier (and after the durable store reloads them): a sample hands-on learner.
  const addRahima = () => q('INSERT OR IGNORE INTO users (id, phone, pin, json) VALUES (?, NULL, NULL, ?)').run('rahima', JSON.stringify({ name: 'Rahima', fullName: 'Rahima Khatun', role: 'skills', school: false, about: 'Learner · hands-on skills', skills: [], gender: 'f', born: new Date().getFullYear() - 32, consentAt: Date.now(), parentOk: true, sample: true }))
  // Snapshots saved before one-designer career courses still list two designers on the sample courses: keep the expert.
  const oneDesigner = () => docs('courses').filter((c) => c.sample && c.kind === 'career' && c.team.faculty && c.team.industry)
    .forEach((c) => q('UPDATE docs SET json = ? WHERE kind = ? AND id = ?').run(JSON.stringify({ ...c, team: { industry: c.team.industry }, signed: { industry: true } }), 'courses', c.id))
  const topUp = () => { addRahima(); oneDesigner() }

  // ---------- accounts ----------
  const hash = (pin, salt = randomBytes(16).toString('hex')) => `${salt}:${scryptSync(pin, salt, 32).toString('hex')}`
  const pinOk = (pin, stored) => { const [salt, h] = stored.split(':'); return timingSafeEqual(Buffer.from(h, 'hex'), scryptSync(pin, salt, 32)) }
  const cookie = (token, age) => `sid=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${age}${secure ? '; Secure' : ''}`
  const signIn = (res, id) => {
    const token = randomBytes(32).toString('hex')
    q('INSERT INTO sessions (token, user, until) VALUES (?, ?, ?)').run(token, id, Date.now() + 30 * DAY)
    res.setHeader('Set-Cookie', cookie(token, 30 * 86400))
  }
  const tokenOf = (req) => /(?:^|;\s*)sid=([a-f0-9]{64})/.exec(req.headers.cookie ?? '')?.[1]
  const auth = (req) => { const s = q('SELECT user FROM sessions WHERE token = ? AND until > ?').get(tokenOf(req) ?? '', Date.now()); return s ? user(s.user) : null }

  function register(res, b) {
    const fullName = str(b.fullName, 60), year = new Date().getFullYear(), born = Number(b.born)
    if (fullName.length < 2) fail('Write your full name.')
    if (!PHONE.test(b.phone ?? '')) fail('Phone should be 11 digits, like 01712345678.')
    if (!PIN.test(b.pin ?? '')) fail('PIN should be 6 digits.')
    if (!Object.hasOwn(ROLES, b.role)) fail('Pick who you are.')
    if (!Number.isInteger(born) || born < year - 90 || born > year - 10) fail('Check your birth year.')
    if (b.consent !== true) fail('You need to agree to how Shikhi uses your data.')
    const age = year - born, minor = age < 18
    // Only school students may be under 18: jobs, CVs and proof pages (university side) and trade work (hands-on side) are for adults.
    if (minor && b.role !== 'school') fail('Only school students can be under 18.')
    if (minor && (!PHONE.test(b.parentPhone ?? '') || b.parentPhone === b.phone)) fail('Under 18: write a parent’s phone number, not your own.')
    if (q('SELECT 1 FROM users WHERE phone = ?').get(b.phone)) fail('That phone already has an account. Sign in instead.')
    const id = `u${randomBytes(6).toString('hex')}`, student = ['school', 'student'].includes(b.role)
    const role = admins.includes(b.phone) ? 'admin' : student ? 'student' : b.role
    const u = { name: fullName.split(/\s+/)[0], fullName, role, school: b.role === 'school', about: role === 'admin' ? 'Shikhi staff' : ROLES[b.role], skills: [], born, gender: GENDERS.includes(b.gender) ? b.gender : null, consentAt: Date.now(), parentOk: !minor, ...(student ? { sid: nextSid() } : {}) }
    if (minor) {
      const code = String(randomInt(100000, 1000000))
      u.parent = { phone: b.parentPhone, code: hash(code), tries: 0 }
      sms(b.parentPhone, `Shikhi: ${fullName} (born ${born}) wants an account. If you agree to Shikhi keeping their study data in Bangladesh, give them this code: ${code}`)
    }
    q('INSERT INTO users (id, phone, pin, json) VALUES (?, ?, ?, ?)').run(id, b.phone, hash(b.pin), JSON.stringify(u))
    signIn(res, id)
  }

  // Wrong PINs per device (IP), on top of the per-account lock: stops trying one common PIN on many phones.
  // shortcut: kept in memory on one server, move to the database or Redis when there is more than one.
  const ipFails = new Map()
  const IP_MAX = 20, IP_WINDOW = 15 * 60000
  function login(res, b, ip) {
    const f = ipFails.get(ip)
    if (f && f.until > Date.now() && f.n >= IP_MAX) fail('Too many wrong sign-ins from this device. Wait 15 minutes, then try again.', 429)
    if (f && f.until <= Date.now()) ipFails.delete(ip)
    const miss = () => { const g = ipFails.get(ip) ?? { n: 0, until: Date.now() + IP_WINDOW }; g.n++; ipFails.set(ip, g) }
    const r = q('SELECT id, pin, fails, locked FROM users WHERE phone = ?').get(String(b.phone ?? ''))
    if (r && r.locked > Date.now()) fail('Too many wrong PINs. Wait 15 minutes, then try again.', 429)
    if (!r?.pin || !PIN.test(b.pin ?? '') || !pinOk(b.pin, r.pin)) {
      if (r?.pin) q('UPDATE users SET fails = ?, locked = ? WHERE id = ?').run(r.fails >= 4 ? 0 : r.fails + 1, r.fails >= 4 ? Date.now() + 15 * 60000 : 0, r.id)
      miss(); fail('Phone or PIN is wrong.', 401)
    }
    q('UPDATE users SET fails = 0, locked = 0 WHERE id = ?').run(r.id)
    signIn(res, r.id)
  }

  // ---------- what each person may see ----------
  const paperOnly = (exam) => ({
    ...exam,
    mcq: exam.mcq.map((x) => pick(x, ['q', 'options'])),
    short: (exam.short ?? []).map((x) => pick(x, ['q', 'marks'])),
    cq: exam.cq.map((x) => ({ stem: x.stem, parts: x.parts.map((p) => pick(p, ['key', 'marks', 'level', 'q'])) })),
  })
  const blind = (a) => ({ ...pick(a, ['id', 'course', 'sid', 'at', 'answers', 'remark']), override: {}, final: false }) // a re-mark: no name, no first marks

  function view(me) {
    if (!me) return { me: null, now: Date.now(), demo: demo ? users().filter((u) => u.sample).map(pub) : null }
    const all = Object.fromEntries(KINDS.map((k) => [k, docs(k)]))
    const pays = payments()
    const courseOf = (id) => all.courses.find((c) => c.id === id)
    const teaches = (a) => courseOf(a.course)?.team.faculty === me.id
    const test = cqTest(all.attempts.map((a) => ({ ...a, exam: courseOf(a.course)?.exam })).filter((a) => a.exam))
    const sat = new Set(all.attempts.filter((a) => a.person === me.id).map((a) => a.course))
    const fullExams = me.role === 'admin' || (me.role === 'faculty' && isTeacher(all.teachers, me.id))
    const myJobs = new Set(all.jobs.filter((j) => j.poster === me.id).map((j) => j.id))
    const verified = Object.fromEntries(users().filter((u) => u.role === 'employer').map((u) => [u.id, u.verified === true]))
    const uni = {
      ...all,
      enrolled: all.enrolled.map((x) => x.id),
      jobApps: all.jobApps.map((x) => x.id).filter((id) => me.role !== 'student' || id.startsWith(`${me.id}:`)),
      attempts: all.attempts.flatMap((a) => (a.person === me.id || teaches(a) || me.role === 'admin' ? [a] : a.remark?.by === me.id ? [blind(a)] : [])),
      courses: all.courses.map((c) => {
        let x = c
        if (c.room) x = { ...x, room: c.team.faculty === me.id ? c.room : pick(c.room, ['until', 'centre']) } // the code only for its teacher
        if (c.exam && !fullExams && !Object.values(c.team).includes(me.id) && !sat.has(c.id)) x = { ...x, exam: paperOnly(c.exam) }
        return x
      }),
      work: all.work.filter((w) => w.person === me.id || me.role !== 'student' || all.enrolled.some((e) => e.id === `${me.id}:${w.course}`)),
      applicants: all.applicants.filter((a) => a.person === me.id || me.role === 'admin' || (me.role === 'employer' && (a.role || myJobs.has(a.job)))),
      jobs: all.jobs.map((j) => ({ ...j, verified: j.sample ? true : !!verified[j.poster] })),
      offers: all.offers.filter((o) => o.person === me.id || o.by === me.id || me.role === 'admin'),
      sponsors: all.sponsors.map((s) => ({ ...s, offers: all.offers.filter((o) => o.by === s.by).length })),
      reviews: all.reviews.map((r) => ({ ...pick(r, ['course', 'stars', 'text', 'at']), mine: r.id === `${me.id}:${r.course}` })), // no names: many reviewers are children
    }
    const seated = me.role === 'faculty' ? q('SELECT id, json FROM starts').all().flatMap((r) => {
      const [person, course] = r.id.split(':'), c = courseOf(course), st = JSON.parse(r.json)
      return c?.team.faculty === me.id && st.centre && !all.attempts.some((a) => a.id === r.id) ? [{ course, sid: user(person)?.sid, started: st.started, centre: st.centre, pages: st.scan?.pages ?? 0 }] : []
    }) : []
    const starts = Object.fromEntries(q('SELECT id, json FROM starts WHERE id LIKE ?').all(`${me.id}:%`).map((r) => [r.id.split(':')[1], JSON.parse(r.json)]))
    const admin = me.role === 'admin' && {
      teachers: all.teachers.filter((t) => t.status === 'pending').map((t) => ({ ...t, name: user(t.id)?.fullName })),
      employers: users().filter((u) => u.role === 'employer' && u.verified === 'pending').map((u) => ({ ...pub(u), licence: u.licence })),
      centres: all.centres.map((c) => { const seats = q('SELECT COUNT(*) AS n FROM starts WHERE json LIKE ?').get(`%"centre":"${c.id}"%`).n; return { ...c, seats, fee: seats * PAY.seat } }),
      payments: pays.slice(-50).reverse(),
      sms: q('SELECT json FROM sms ORDER BY n DESC LIMIT 30').all().map(J),
      sheets: q('SELECT COUNT(*) AS n FROM scans').get().n,
      girls: (() => { const s = users().filter((u) => u.role === 'student'), told = s.filter((u) => u.gender); return { students: s.length, told: told.length, pct: told.length ? Math.round((100 * told.filter((u) => u.gender === 'f').length) / told.length) : 0 } })(),
      remarks: all.attempts.filter((a) => a.remark?.status === 'done' && a.remark.changed.length).map((a) => ({ id: a.id, sid: a.sid, course: courseOf(a.course)?.title, teacher: user(a.remark.firstTeacher)?.fullName, changed: a.remark.changed.length, seen: !!a.remark.seen })),
    }
    return {
      me: { ...pub(me), sid: me.sid, age: ageOf(me), minor: ageOf(me) < 18, parentOk: !!me.parentOk, parentConsent: !!me.parentOk, verified: me.verified ?? false, packs: pays.filter((p) => p.person === me.id && p.what === 'pack').map((p) => p.ref) },
      now: Date.now(), demo: !!demo, people: users().map(pub), uni, starts, seated, trusted: test.passed, test,
      kv: Object.fromEntries(q('SELECT key, json FROM kv WHERE user = ?').all(me.id).map((r) => [r.key, JSON.parse(r.json)])),
      payments: pays.filter((p) => p.person === me.id || p.payee === me.id),
      pay: me.role === 'faculty' ? teacherPay(me.id, { ...all, payments: pays }, monthStart()) : null,
      links: me.role === 'faculty' ? Object.fromEntries(all.courses.filter((c) => c.price && c.team.faculty === me.id).map((c) => [c.id, linkSig(c.id)])) : {},
      admin: admin || null,
    }
  }

  // ---------- who may change what ----------
  const teachersNow = () => docs('teachers')
  const SAVE = {
    briefs: (me, x, old) => ['faculty', 'industry'].includes(me.role) && Array.isArray(x.posts) && x.posts.length <= 2000 && { ...old, id: x.id, title: str(x.title, 80), posts: x.posts },
    courses(me, x, old) {
      const role = me.role
      if (!['faculty', 'industry'].includes(role)) return null
      if (!old) {
        if (x.kind === 'academic' ? role !== 'faculty' : x.kind !== 'career') return null
        return { ...x, price: x.kind === 'academic' ? priceOf(x.price) : 0, team: { [role]: me.id }, signed: {}, live: false, room: undefined, review: null }
      }
      if (old.team[role] !== me.id) {
        if (role === 'faculty' && isTeacher(teachersNow(), me.id) && old.review?.status === 'sent' && ['ok', 'changes'].includes(x.review?.status)) return { ...old, review: { status: x.review.status, by: me.fullName, note: str(x.review.note, 500) } }
        return null
      }
      if (old.live) fail('A live course can’t be changed, so every student gets the same course.', 403)
      const body = (c) => canon({ ...c, signed: 0, review: 0, live: 0, room: 0, team: 0 })
      const changed = body(x) !== body(old)
      const next = {
        ...x, id: old.id, kind: old.kind, team: old.team, room: old.room, live: false, price: old.kind === 'academic' ? priceOf(x.price) : 0,
        signed: changed ? {} : { ...old.signed, [role]: !!x.signed?.[role] },
        review: changed ? (old.review?.note ? { ...old.review, status: 'edited' } : null) : x.review?.status === 'sent' && old.review?.status !== 'ok' ? { status: 'sent' } : old.review,
      }
      if (x.live) {
        const left = missing(next, { verified: next.kind === 'career' || isTeacher(teachersNow(), next.team.faculty), review: reviewDue(next, docs('courses')) })
        if (left.length) fail(`Not ready yet: ${left[0]}.`)
        next.live = true
      }
      return next
    },
    work(me, x, old) {
      const c = doc('courses', old?.course ?? x.course)
      if (!c || c.kind !== 'career') return null
      if (!old || old.person === me.id) { // your own hand-in
        if (x.id !== `${me.id}:${c.id}:${x.i}` || !c.milestones[x.i] || !doc('enrolled', `${me.id}:${c.id}`) || (old && old.status !== 'redo')) return null
        return { id: x.id, person: me.id, course: c.id, i: x.i, status: 'sent', link: str(x.link, 500), note: str(x.note, 2000), at: iso() }
      }
      if (!isFinal(c, old.i)) { // a classmate's check
        const queue = peerQueue(me.id, c, { enrolled: docs('enrolled').map((e) => e.id), work: docs('work') })
        if (!queue.some((w) => w.id === old.id) || !['approved', 'redo'].includes(x.status)) return null
        return { ...old, status: x.status, feedback: str(x.feedback, 500), by: me.fullName, byId: me.id, at: iso() }
      }
      const expert = old.defence?.by ?? expertFor(c, users().filter((u) => u.role === 'industry'), docs('jobApps').map((j) => j.id))
      if (expert !== me.id) return null
      const base = { ...old, by: me.fullName, at: iso() }
      if (x.status === 'booked' && old.status === 'sent') return isLink(x.defence?.link) && !Number.isNaN(Date.parse(x.defence?.at)) && { ...base, status: 'booked', defence: { at: str(x.defence.at, 30), link: str(x.defence.link, 300), by: me.id } }
      if (x.status === 'sent' && old.status === 'booked') return { ...base, status: 'sent', defence: undefined }
      const minutes = Number.isInteger(x.minutes) && x.minutes > 0 && x.minutes <= 240 ? x.minutes : undefined
      if (x.status === 'redo') return { ...base, status: 'redo', feedback: str(x.feedback, 500), minutes, defence: old.defence && { ...old.defence, passed: false } }
      if (x.status === 'approved' && defenceStarted(old) && str(x.defence?.change, 200)) return { ...base, status: 'approved', feedback: str(x.feedback, 500), minutes, defence: { ...old.defence, passed: true, change: str(x.defence.change, 200) } }
      return null
    },
    attempts(me, x, old) {
      if (!old || doc('courses', old.course)?.team.faculty !== me.id) return null
      const viva = x.viva && !old.viva && { passed: !!x.viva.passed, by: me.fullName, at: iso(), note: str(x.viva.note, 500) }
      if (old.final) return viva ? { ...old, viva } : null
      const next = { ...old, override: marksOf(x.override), first: x.first ? marksOf(x.first) : old.first }
      if (x.final) Object.assign(next, { final: true, releasedAt: Date.now(), markedBy: me.id })
      return next
    },
    teachers: (me, x) => me.role === 'faculty' && x.id === me.id && str(x.school, 120).length >= 3 && { id: me.id, school: str(x.school, 120), status: 'pending' },
    applicants: (me, x) => x.id === `${me.id}:${x.job ?? x.role}` && { id: x.id, person: me.id, ...(x.job ? { job: str(x.job, 60) } : { role: str(x.role, 60) }), note: str(x.note, 2000) },
    jobs: (me, x, old) => me.role === 'employer' && (!old || old.poster === me.id) && { ...rule(() => parseJob(x)), id: old?.id ?? `j-${randomBytes(4).toString('hex')}`, poster: me.id, posterName: me.fullName },
    offers: (me, x, old) => !old && me.role === 'employer' && me.verified === true && doc('jobs', x.job)?.poster === me.id && x.id === `${x.job}:${x.person}` && { id: x.id, job: x.job, person: str(x.person, 40), by: me.id, status: 'offer', at: iso() },
  }

  // ---------- the exam clock lives here, not on the phone ----------
  const times = (c, st) => { const penDown = st.started + c.exam.minutes * 60000; return { penDown, deadline: penDown + SCAN.minutes * 60000 } }
  const codeTries = new Map()
  let readers
  async function readImages(pages) {
    if (!ocr) return { text: '', confidence: null }
    const { createWorker } = await import('tesseract.js')
    const cachePath = fileURLToPath(new URL('./.cache', import.meta.url))
    readers ??= Promise.all([createWorker(['ben', 'eng'], 1, { cachePath }), createWorker('eng', 1, { cachePath }).then(async (w) => { await w.setParameters({ tessedit_pageseg_mode: '7' }); return w })])
    const [worker, maths] = await readers
    const texts = [], sure = []
    for (const p of pages) { const r = await readPage(Buffer.from(p.split(',')[1], 'base64'), worker, maths); texts.push(r.text); sure.push(r.confidence) }
    return { text: texts.join('\n'), confidence: Math.round(Math.min(...sure)) }
  }
  // Hands in what the server holds: answers saved as the student went, and the sheets uploaded before the deadline.
  async function finish(person, c, st) {
    const key = `${person.id}:${c.id}`
    if (doc('attempts', key)) return
    const { deadline } = times(c, st)
    const cq = st.scan?.parts ?? c.exam.cq.map(() => ['', '', '', ''])
    const answers = { mcq: st.mcq, short: st.short, cq, scan: st.scan ? pick(st.scan, ['name', 'pages', 'at', 'confidence', 'idFound']) : null, handedIn: Math.min(Date.now(), deadline), deadline }
    if (meaning) {
      try {
        const bank = bankFrom(docs('attempts'), (a) => doc('courses', a.course)?.exam)
        const sem = await Promise.all([...c.exam.cq.map((x, n) => judge(x.parts, cq[n], { bank })), judge(c.exam.short ?? [], st.short, { bank })])
        Object.assign(answers, { sem: sem.slice(0, -1), semShort: sem.at(-1) })
      } catch (e) { console.error('meaning check skipped:', e.message) } // key words still mark it, and the teacher checks
    }
    if (!doc('attempts', key)) put('attempts', { id: key, person: person.id, name: person.fullName, sid: person.sid, course: c.id, at: iso(), answers, override: {}, final: false })
  }
  const examFor = (me, course) => {
    const c = doc('courses', course)
    if (me.role !== 'student' || !c?.live || c.kind !== 'academic') fail('This exam isn’t open for you.', 403)
    return [c, `${me.id}:${course}`]
  }

  const ACTIONS = {
    // The practice CQ checker's meaning check, run here so phones don't download the 135 MB model.
    // shortcut: one shared practice CQ (data.js), pass a question id once the practice set grows.
    async meaning(me, { answers }) {
      if (!Array.isArray(answers) || answers.length !== practiceCq.parts.length || !answers.every((x) => typeof x === 'string' && x.length <= 3000)) fail('Send one answer per part.')
      return { sem: meaning ? await judge(practiceCq.parts, answers) : null }
    },
    save(me, { kind, item }) {
      if (!Object.hasOwn(SAVE, kind) || !item || typeof item.id !== 'string' || item.id.length > 120) fail('That can’t be saved.', 403)
      const next = SAVE[kind](me, item, doc(kind, item.id))
      if (!next) fail('You can’t change that.', 403)
      put(kind, next)
    },
    add(me, { kind, id }) {
      const [who, ref] = String(id).split(':')
      if (who !== me.id) fail('You can’t change that.', 403)
      if (kind === 'enrolled') {
        const c = doc('courses', ref)
        if (me.role !== 'student' || !c?.live || !canJoin(c, docs('enrolled').map((e) => e.id))) fail('This course can’t be joined.')
        if (c.price && !bought(payments(), me.id, c.id)) fail('Buy this course first.', 402)
      } else if (kind !== 'jobApps' || !(doc('briefs', ref) || doc('jobs', ref.slice(2)))) fail('That can’t be saved.', 403) // b-<job id>: a role made from one company post
      put(kind, { id })
    },
    drop(me, { kind, id }) { // demo only: clear your own exam to sit it again
      if (!demo || kind !== 'attempts' || !String(id).startsWith(`${me.id}:`)) fail('You can’t change that.', 403)
      del('attempts', id); q('DELETE FROM starts WHERE id = ?').run(id); q('DELETE FROM scans WHERE id = ?').run(id)
    },
    kv(me, { key, value }) {
      const json = JSON.stringify(value ?? null)
      if (!KV_KEYS.includes(key) || json.length > 50000) fail('That can’t be saved.', 403)
      q('INSERT OR REPLACE INTO kv (user, key, json) VALUES (?, ?, ?)').run(me.id, key, json)
    },
    room(me, { course, centre, close }) {
      const c = doc('courses', course)
      if (c?.team.faculty !== me.id || !c.live || c.kind !== 'academic' || placeOf(c.exam) !== 'centre') fail('Only this course’s teacher can open its exam room.', 403)
      if (close) return put('courses', { ...c, room: undefined })
      if (!doc('centres', centre)) fail('Pick the centre you are at.')
      put('courses', { ...c, room: { ...openRoom(), centre } })
    },
    start(me, { course, code }) {
      const [c, key] = examFor(me, course)
      if (doc('attempts', key)) fail('You have already handed in this exam.')
      const old = row('starts', key)
      if (old) return { start: old } // resume, on any device
      if (!doc('enrolled', key) || phase(c).id !== 'ended') fail('This exam isn’t open for you.', 403)
      if (!me.parentOk) fail('Your parent needs to agree first. Enter the code sent to their phone.', 403)
      if (!(c.price ? bought(payments(), me.id, c.id) : packBought(payments(), me.id, c.id))) fail(c.price ? 'Buy this course first.' : 'Buy the exam pack for this course first.', 402)
      let centre = null
      if (placeOf(c.exam) === 'centre') {
        const tries = codeTries.get(key) ?? 0
        if (tries >= 8) fail('Too many wrong codes. Ask your teacher.', 429)
        if (!roomOk(c, code)) { codeTries.set(key, tries + 1); fail('That code isn’t right, or the exam room is closed. Check with your teacher.', 403) }
        centre = c.room.centre
      }
      const st = { started: Date.now(), centre, mcq: c.exam.mcq.map(() => null), short: (c.exam.short ?? []).map(() => ''), scan: null }
      setRow('starts', key, st)
      return { start: st }
    },
    answers(me, { course, mcq, short }) {
      const [c, key] = examFor(me, course), st = row('starts', key)
      if (!st || doc('attempts', key)) fail('This exam isn’t running.')
      if (Date.now() > times(c, st).penDown + 30000) fail('Writing time is over, so answers are locked.', 409)
      const okMcq = Array.isArray(mcq) && mcq.length === c.exam.mcq.length && mcq.every((a, i) => a === null || a === -1 || (Number.isInteger(a) && a >= 0 && a < c.exam.mcq[i].options.length))
      const okShort = Array.isArray(short) && short.length === (c.exam.short ?? []).length && short.every((s) => typeof s === 'string')
      if (!okMcq || !okShort) fail('Those answers don’t fit this paper.')
      setRow('starts', key, { ...st, mcq, short: short.map((s) => s.slice(0, 400)) })
    },
    async scan(me, { course, pages, name }) {
      const [c, key] = examFor(me, course)
      return takeScan(me, c, key, pages, name)
    },
    // A student without a camera phone hands their sheets to the teacher at the centre, who scans them here, by Shikhi ID.
    async scanFor(me, { course, sid, pages, name }) {
      const c = doc('courses', course), student = users().find((u) => u.sid === sid && u.role === 'student')
      if (c?.team.faculty !== me.id || !student) fail('Only this course’s teacher can upload sheets for a student.', 403)
      const st = row('starts', `${student.id}:${course}`)
      if (!st?.centre) fail('This student didn’t start the exam at a centre.')
      return takeScan(student, c, `${student.id}:${course}`, pages, name)
    },
    review(me, { course, stars, text }) { // only students who sat the exam can rate the course
      const s = Math.trunc(Number(stars))
      if (me.role !== 'student' || !doc('attempts', `${me.id}:${course}`)) fail('Sit the exam first, then rate the course.', 403)
      if (!(s >= 1 && s <= 5)) fail('Pick 1 to 5 stars.')
      put('reviews', { id: `${me.id}:${course}`, course, stars: s, text: str(text, 300), at: iso() })
    },
    remarkSeen(me, { id }) {
      const a = doc('attempts', id)
      if (a?.remark?.firstTeacher !== me.id || a.remark.status !== 'done') fail('Nothing to confirm.', 403)
      put('attempts', { ...a, remark: { ...a.remark, seen: true } })
    },
    async submit(me, { course }) {
      const [c, key] = examFor(me, course), st = row('starts', key)
      if (!st) fail('Nothing to hand in.')
      await finish(me, c, st)
    },
    remark(me, { course }) {
      const a = doc('attempts', `${me.id}:${course}`), c = doc('courses', course)
      if (!a || !canRemark(a)) fail('A re-mark can be asked for within 7 days of the grade, once per exam.')
      const open = (t) => docs('attempts').filter((x) => x.remark?.by === t && x.remark.status === 'asked').length
      const by = teachersNow().filter((t) => (t.status ?? 'ok') === 'ok' && t.id !== c.team.faculty && user(t.id)?.role === 'faculty').map((t) => t.id).sort((x, y) => open(x) - open(y))[0]
      if (!by) fail('No second teacher is free yet. Try again tomorrow.')
      put('attempts', { ...a, remark: { status: 'asked', at: Date.now(), by } })
    },
    remarkDone(me, { id, marks }) {
      const a = doc('attempts', id)
      if (a?.remark?.by !== me.id || a.remark.status !== 'asked') fail('This paper isn’t yours to re-mark.', 403)
      const c = doc('courses', a.course)
      const parts = [...c.exam.cq.flatMap((x, n) => x.parts.map((p, i) => [`${n}-${i}`, p.marks])), ...(c.exam.short ?? []).map((p, i) => [`s-${i}`, p.marks])]
      if (!parts.every(([k, max]) => Number.isInteger(marks?.[k]) && marks[k] >= 0 && marks[k] <= max)) fail('Mark every part.')
      const g = gradeExam(c.exam, a.answers, a.override)
      const first = Object.fromEntries([...g.cq.flatMap((ps, n) => ps.map((r, i) => [`${n}-${i}`, r.score])), ...g.short.map((r, i) => [`s-${i}`, r.score])])
      const changed = parts.map(([k]) => k).filter((k) => marks[k] !== first[k])
      put('attempts', { ...a, override: { ...a.override, ...Object.fromEntries(changed.map((k) => [k, marks[k]])) }, remark: { ...a.remark, status: 'done', at: Date.now(), changed, diff: Object.fromEntries(changed.map((k) => [k, [first[k], marks[k]]])), firstTeacher: c.team.faculty } })
    },
    pay(me, { what, ref, amount, via }) { // shortcut: test mode records the payment at once; swap in bKash/Nagad checkout with merchant keys.
      if (what === 'course') { // the student buys a teacher's course; the teacher keeps 80%, or 90% if the student came through their link
        const c = doc('courses', ref)
        if (me.role !== 'student' || !c?.live || !c.price || !canJoin(c, docs('enrolled').map((e) => e.id))) fail('This course can’t be bought.')
        if (bought(payments(), me.id, c.id)) fail('You already have this course.')
        // The higher share needs the signed link from the teacher's Studio. Anyone who has that link can use it: that is the point of sharing it.
        const own = /^[0-9a-f]{16}$/.test(via ?? '') && timingSafeEqual(Buffer.from(via), Buffer.from(linkSig(c.id)))
        addPayment({ person: me.id, what, ref: c.id, amount: c.price, payee: c.team.faculty, share: own ? PAY.ownShare : PAY.share })
        return void put('enrolled', { id: `${me.id}:${c.id}` })
      }
      if (what === 'refund') { // within 7 days and before the exam starts, the student gets their money back and leaves the course
        const paid = payments().filter((p) => p.person === me.id && p.what === 'course' && p.ref === ref).at(-1)
        if (!paid || !bought(payments(), me.id, ref)) fail('There is nothing to refund.')
        if (Date.now() - paid.at > REFUND_DAYS * 86400000) fail(`Refunds are only within ${REFUND_DAYS} days of buying.`)
        if (row('starts', `${me.id}:${ref}`) || doc('attempts', `${me.id}:${ref}`)) fail('You started the exam, so this course can’t be refunded.')
        addPayment({ ...pick(paid, ['ref', 'amount', 'payee', 'share']), person: me.id, what, method: 'bKash refund (test mode)' }) // the teacher's balance goes down by their share
        return void del('enrolled', `${me.id}:${ref}`)
      }
      if (what === 'payout') { // the teacher moves their course sales to their bKash
        const due = balanceOf(me.id, payments())
        if (me.role !== 'faculty' || due < 1) fail('Nothing to pay out yet.')
        return void addPayment({ person: me.id, what, amount: due, method: 'bKash payout (test mode)' })
      }
      if (what === 'pack') { // Tk 50 for one course's exam; Tk 40 of it pays the teacher who marks the CQ
        const c = doc('courses', ref)
        if (me.role !== 'student' || !c || c.price || !doc('enrolled', `${me.id}:${ref}`)) fail('Exam packs are for students in a free course.')
        if (packBought(payments(), me.id, ref)) fail('You already have this exam pack.')
        return void addPayment({ person: me.id, what, ref, amount: PRICES.pack })
      }
      if (me.role !== 'employer' || me.verified !== true) fail('Verify your business first.', 403)
      if (what === 'sponsor') {
        const b = doc('briefs', ref)
        if (!b || doc('sponsors', ref)) fail('This role can’t be sponsored.')
        // launch fee (all to the instructor) + a refundable deposit for each promised hire
        addPayment({ person: me.id, what, ref, amount: PRICES.launch + PRICES.hired * PRICES.deposit })
        return void put('sponsors', { id: ref, by: me.id, name: me.fullName, at: iso(), promised: PRICES.hired })
      }
      if (what === 'hire') {
        const o = doc('offers', ref)
        if (o?.by !== me.id || o.status === 'hired') fail('That offer can’t be marked as hired.')
        return void put('offers', { ...o, status: 'hired' }) // hiring is free; a sponsor's deposit comes back as its promised hires join
      }
      if (what === 'work') {
        const w = doc('work', ref), c = w && doc('courses', w.course), tk = Math.round(Number(amount))
        if (!c || !isFinal(c, w.i) || w.status !== 'approved') fail('Only a passed final project can be bought.')
        if (!(tk >= 1000 && tk <= 500000)) fail('Pay between Tk 1,000 and Tk 5,00,000.')
        return void addPayment({ person: me.id, payee: w.person, what, ref, amount: tk })
      }
      fail('Unknown payment.')
    },
    requestVerify(me, { licence }) {
      if (me.role !== 'employer' || me.verified === true) fail('Nothing to verify.')
      if (str(licence, 40).length < 4) fail('Write your trade licence or NID number.')
      saveUser({ ...me, verified: 'pending', licence: str(licence, 40) })
    },
    verify(me, { kind, id, ok }) { // shortcut: Shikhi staff check IDs by hand; swap for an NID/trade-licence check service.
      if (me.role !== 'admin') fail('Only Shikhi staff can do this.', 403)
      if (kind === 'teacher') { const t = doc('teachers', id); if (!t) fail('Not found.'); return void put('teachers', { ...t, status: ok ? 'ok' : 'rejected' }) }
      const u = user(id)
      if (kind !== 'employer' || u?.role !== 'employer') fail('Not found.')
      saveUser({ ...u, verified: !!ok })
    },
    parentOk(me, { code }) {
      const p = me.parent
      if (!p || me.parentOk) fail('Nothing to confirm.')
      if (p.tries >= 5) fail('Too many wrong codes. Ask Shikhi to send a new one.', 429)
      if (!/^\d{6}$/.test(code ?? '') || !pinOk(code, p.code)) { saveUser({ ...me, parent: { ...p, tries: p.tries + 1 } }); fail('That code isn’t right.') }
      saveUser({ ...me, parentOk: true, parent: { phone: p.phone, at: Date.now() } })
    },
  }

  // Sheets go in for a student's own exam, before its deadline; read on the server.
  async function takeScan(me, c, key, pages, name) {
    const st = row('starts', key)
    if (!st || doc('attempts', key)) fail('This exam isn’t running.')
    if (Date.now() > times(c, st).deadline) fail('Time is over, so this scan was not accepted.', 409)
    if (!Array.isArray(pages) || !pages.length || pages.length > SCAN.maxPages || !pages.every((p) => typeof p === 'string' && p.startsWith('data:image/jpeg;base64,') && p.length < 3e6)) fail(`Send 1 to ${SCAN.maxPages} pages.`)
    const { text, confidence } = await readImages(pages)
    const scan = { name: str(name, 120), pages: pages.length, at: Date.now(), confidence, idFound: confidence === null ? null : hasId(text, me.sid), parts: splitParts(text, c.exam.cq.length) }
    setRow('scans', key, { pages, at: scan.at })
    setRow('starts', key, { ...row('starts', key), scan })
    return { scan }
  }

  // Sheets for the student, their teacher and the re-mark teacher only.
  function sheets(me, id) {
    const a = doc('attempts', id)
    if (!a || !(a.person === me.id || doc('courses', a.course)?.team.faculty === me.id || a.remark?.by === me.id || me.role === 'admin')) fail('Not yours to see.', 403)
    return { pages: row('scans', id)?.pages ?? [] }
  }

  // Hourly: end old sessions, hand in exams left open, delete sheets past their keeping time.
  function sweep(now = Date.now()) {
    q('DELETE FROM sessions WHERE until < ?').run(now)
    for (const a of docs('attempts')) if (sheetsExpired(a, now)) q('DELETE FROM scans WHERE id = ?').run(a.id)
    const late = q('SELECT id, json FROM starts').all().flatMap((r) => {
      const [person, course] = r.id.split(':'), c = doc('courses', course), st = JSON.parse(r.json)
      return c && !doc('attempts', r.id) && now > times(c, st).deadline + 5 * 60000 ? [finish(user(person), c, st)] : []
    })
    return Promise.all(late)
  }

  const send = (res, status, data) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(JSON.stringify(data)) }
  const readBody = (req, limit) => new Promise((ok, no) => {
    let size = 0; const chunks = []
    req.on('data', (c) => { size += c.length; if (size > limit) { no(Object.assign(new Error('That is too big to send.'), { status: 413 })); req.destroy() } else chunks.push(c) })
    req.on('end', () => { try { ok(JSON.parse(Buffer.concat(chunks).toString() || '{}')) } catch { no(Object.assign(new Error('Send JSON.'), { status: 400 })) } })
    req.on('error', no)
  })

  // Behind a reverse proxy every request comes from the proxy, so trust its X-Forwarded-For only when told to.
  const ipOf = (req) => (proxy && String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim()) || req.socket.remoteAddress
  async function handle(req, res) {
    try {
      const path = new URL(req.url, 'http://x').pathname.replace(/^\/api\//, '')
      const me = auth(req)
      if (req.method === 'GET') {
        if (path === 'state') return send(res, 200, view(me))
        const m = /^scan\/(.+)$/.exec(path)
        if (m && me) return send(res, 200, sheets(me, decodeURIComponent(m[1])))
        return send(res, me ? 404 : 401, { error: me ? 'Not found.' : 'Sign in first.' })
      }
      // JSON only: a form on another site can't send it without the browser asking first
      if (req.method !== 'POST' || !/^application\/json/.test(req.headers['content-type'] ?? '')) return send(res, 415, { error: 'Send JSON.' })
      const b = await readBody(req, path === 'act' ? 30e6 : 1e5)
      if (path === 'register') { register(res, b); return send(res, 200, { ok: true }) }
      if (path === 'login') { login(res, b, ipOf(req)); return send(res, 200, { ok: true }) }
      if (path === 'logout') { q('DELETE FROM sessions WHERE token = ?').run(tokenOf(req) ?? ''); res.setHeader('Set-Cookie', cookie('', 0)); return send(res, 200, { ok: true }) }
      if (path === 'demo-login') {
        if (!demo || !user(b.id)?.sample) fail('Sample sign-in is off.', 403)
        signIn(res, b.id); return send(res, 200, { ok: true })
      }
      if (path !== 'act') return send(res, 404, { error: 'Not found.' })
      if (!me) return send(res, 401, { error: 'Sign in first.' })
      if (!Object.hasOwn(ACTIONS, b.type)) fail('Unknown action.')
      const out = await ACTIONS[b.type](me, b)
      send(res, 200, { ...out, state: view(user(me.id)) })
    } catch (e) {
      if (!e.status) console.error(e)
      send(res, e.status ?? 500, { error: e.status ? e.message : 'Something went wrong on the server. Try again.' })
    }
  }

  topUp()
  return { handle, sweep, db, topUp, close: () => db.close() }
}
