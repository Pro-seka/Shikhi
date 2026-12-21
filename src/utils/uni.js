// University rules: 20+ job posts -> co-designed course -> project -> live defence -> proof. Pure functions (uni.test.js).
import { CQ_PARTS, normal } from './grade.js'
import { extractSkills } from './hunter.js'

export const SOURCES = ['bdjobs', 'LinkedIn', 'Company']
const HOSTS = { bdjobs: /(^|\.)bdjobs\.com$/, LinkedIn: /(^|\.)linkedin\.com$/ }
export const MIN_MCQ = 5
export const MIN_POSTS = 20 // a role needs this many posts before it can become a course
export const SEATS = 30
export const EXPERT_MINUTES = 20 // goal per student

const pad = (n) => String(n).padStart(2, '0')
export const iso = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const addDays = (date, n) => { const [y, m, d] = date.split('-').map(Number); return iso(new Date(y, m - 1, d + n)) }
export const showDate = (date) => { const [y, m, d] = date.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) }
export const showTime = (t) => new Date(t).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })

// A defence has a result only once its booked time has come.
export const defenceStarted = (w, now = Date.now()) => w.status === 'booked' && new Date(w.defence.at).getTime() <= now
export const isLink = (s) => { try { return ['http:', 'https:'].includes(new URL(s).protocol) } catch { return false } }
export const endDate = (c) => addDays(c.start, c.weeks * 7)

// ---------- Job posts ----------
const sameText = (s) => [...normal(s)].reduce((h, c) => (Math.imul(h, 31) + c.codePointAt(0)) | 0, 7).toString(36)

// Pasted text -> posts, split on lines of ---. Only skills and link are kept: not the post's text or anyone's contact details.
export function readPosts({ title = '', source = '', url = '', text = '' }) {
  const t = title.trim()
  if (t.length < 3 || t.length > 80) throw new Error('Job title needs 3 to 80 characters.')
  if (!SOURCES.includes(source)) throw new Error('Pick where the posts are from.')
  if (url && !isLink(url)) throw new Error('The link should start with https://')
  if (url && HOSTS[source] && !HOSTS[source].test(new URL(url).hostname)) throw new Error(`That link is not a ${source} page.`)
  const parts = text.split(/^\s*-{3,}\s*$/m).map((p) => p.trim()).filter(Boolean)
  if (url && parts.length > 1) throw new Error('A link fits one post. Leave it empty when you paste several.')
  const posts = parts.map((p) => ({ key: url || sameText(p), source, url, skills: extractSkills(`${t} ${p}`), posted: iso() })).filter((p) => p.skills.length)
  if (!posts.length) throw new Error('No known skills found. Paste the requirements part of each post.')
  return posts
}

// Adds posts to a role. The same post pasted twice counts once.
export function addPosts(role, posts) {
  const seen = new Set(role.posts.map((p) => p.key))
  const fresh = posts.filter((p) => !seen.has(p.key) && seen.add(p.key))
  return { role: { ...role, posts: [...role.posts, ...fresh] }, added: fresh.length, repeats: posts.length - fresh.length }
}

// What the posts for a role agree on. `base` is the sample roles' starting count.
export function roleStats(role) {
  const count = { ...role.base?.count }
  role.posts.forEach((p) => p.skills.forEach((s) => { count[s] = (count[s] || 0) + 1 }))
  const n = (role.base?.n ?? 0) + role.posts.length
  const skills = Object.keys(count).filter((s) => count[s] * 3 >= n).sort((a, b) => count[b] - count[a]).slice(0, 6)
  return { n, count, skills, short: Math.max(0, MIN_POSTS - n) }
}

// Which role a company's own post belongs to: same title, or at least two shared skills.
export const roleFor = (job, roles) =>
  roles.find((r) => job.title.toLowerCase().includes(r.title.toLowerCase())) ?? roles.find((r) => roleStats(r).skills.filter((s) => job.skills.includes(s)).length >= 2)

// Employers' own posts are counted into the role they match, or start a new one.
export const withOwnPosts = (roles, jobs) => jobs.filter((j) => j.skills.length).reduce((all, j) => {
  const r = roleFor(j, all) ?? { id: `b-${j.id}`, title: j.title, posts: [] }
  return [addPosts(r, [{ key: j.id, source: 'Company', url: '', skills: j.skills, posted: iso() }]).role, ...all.filter((x) => x.id !== r.id)]
}, roles)

// First draft of the project: four stages, with every skill shown at least once. The last one is always the final project.
export function draftMilestones(skills) {
  const half = Math.ceil(skills.length / 2)
  return [
    { title: 'Plan it', deliverable: 'One-page plan: the problem, the user and what you will hand over', proves: [] },
    { title: 'Build the core', deliverable: 'A first version that works, shared by link', proves: skills.slice(0, half) },
    { title: 'Finish to the job’s standard', deliverable: 'The complete version, with your classmate’s comments dealt with', proves: skills.slice(half) },
    { title: 'Hand over and defend', deliverable: 'The final project, then a 10-minute live defence with one surprise change', proves: [] },
  ]
}

export const VERIFY = 'Verify that you teach'
export const REVIEW = 'A second teacher’s OK on the exam'
export const blankCq = () => ({ stem: '', parts: CQ_PARTS.map((p) => ({ ...p, q: '', model: '', rubric: Array.from({ length: p.marks }, () => ({ step: '', any: [] })) })) })
export const blankMcq = () => ({ q: '', options: ['', '', '', ''], answer: 0 })
export const blankShort = (marks = 1) => ({ q: '', marks, model: '', rubric: Array.from({ length: marks }, () => ({ step: '', any: [] })) })

// A teacher's 1st, 11th, 21st… chapter course needs a second teacher to look at the exam.
export const reviewDue = (c, courses) => c.kind === 'academic' && courses.filter((x) => x.kind === 'academic' && x.live && x.id !== c.id && x.team.faculty === c.team.faculty).length % 10 === 0

// What still blocks publishing. Empty list = ready.
export function missing(c, { verified = true, review = false } = {}) {
  const out = []
  if (c.title.trim().length < 3) out.push('Give the course a title')
  if (!(c.weeks >= 1 && c.weeks <= 26)) out.push('Set a length of 1 to 26 weeks')
  if (!/^\d{4}-\d\d-\d\d$/.test(c.start)) out.push('Set a start date')
  if (c.kind === 'career') {
    if (c.milestones.length < 2 || c.milestones.some((m) => !m.title.trim() || !m.deliverable.trim())) out.push('Give every milestone a title and something to hand in')
    const shown = new Set(c.milestones.flatMap((m) => m.proves))
    const left = c.skills.filter((s) => !shown.has(s))
    if (left.length) out.push(`No milestone shows: ${left.join(', ')}`)
    if (!c.sampleData) out.push('Confirm the project uses sample data')
    if (!Object.keys(c.team).some((r) => c.signed[r])) out.push('Designer sign-off') // one designer: a faculty member or an industry expert
    return out
  }
  if (!c.subject.trim() || !c.chapter.trim()) out.push('Name the subject and chapter')
  if (!c.plan.slice(0, c.weeks).every((w) => w?.trim()) || c.plan.length < c.weeks) out.push('Write a topic for every week')
  const { mcq, cq, minutes } = c.exam
  const mcqOk = mcq.filter((q) => q.q.trim() && q.options.every((o) => o.trim()) && new Set(q.options.map((o) => o.trim())).size === 4).length
  if (mcqOk < MIN_MCQ || mcqOk < mcq.length) out.push(`MCQ: ${mcqOk} of ${Math.max(MIN_MCQ, mcq.length)} complete, each with 4 different options`)
  const cqOk = cq.filter((q) => q.stem.trim() && q.parts.every((p) => p.q.trim() && p.model.trim() && p.rubric.every((r) => r.step.trim() && r.any.length))).length
  if (!cq.length || cqOk < cq.length) out.push(`CQ: ${cqOk} of ${Math.max(1, cq.length)} complete, with a stem, ক–ঘ, model answers and one marking point per mark`)
  const short = c.exam.short ?? []
  const shortOk = short.filter((q) => q.q.trim() && q.model.trim() && q.rubric.length === q.marks && q.rubric.every((r) => r.step.trim() && r.any.length)).length
  if (shortOk < short.length) out.push(`Short answers: ${shortOk} of ${short.length} complete, with a model answer and one marking point per mark`)
  if (c.exam.scheme === 'custom' && !(c.exam.custom?.cq > 0 && c.exam.custom?.mcq > 0 && c.exam.custom?.short >= 0)) out.push('Set the marks for CQ, short answers and MCQ')
  if (!(minutes >= 5 && minutes <= 180)) out.push('Set exam time from 5 to 180 minutes')
  if (!verified) out.push(VERIFY)
  if (review && c.review?.status !== 'ok') out.push(REVIEW)
  return out
}

// Board pace, rounded up: about 1 minute per MCQ, 2 per short answer and 20 per CQ.
export const examMinutes = (exam) => exam.mcq.length + (exam.short?.length ?? 0) * 2 + exam.cq.length * 20

// ---------- Fair exams ----------
// A paper and a phone at home invite help from guidebooks or other people. So:
// 1. Final exams are sat at a school or centre by default. The teacher opens the exam room there and reads out a start code.
// 2. Each student gets the MCQs and their options in a different order, so answers can't be passed along by letter.
// 3. A top grade from an exam sat at home only counts after a short viva with the teacher.
// The prototype checks the code on the device; the server will check it.
export const ROOM_MINUTES = 90
export const VIVA_AT = 80 // % on the board scale (A+)
export const placeOf = (exam) => exam.place ?? 'home' // exams saved before this rule were sat at home
const random6 = () => String(100000 + (globalThis.crypto.getRandomValues(new Uint32Array(1))[0] % 900000))
export const openRoom = (now = Date.now()) => ({ code: random6(), until: now + ROOM_MINUTES * 60000 })
export const roomOpen = (c, now = Date.now()) => !!c.room && now < c.room.until
export const roomOk = (c, code, now = Date.now()) => roomOpen(c, now) && String(code).replace(/\D/g, '') === c.room.code

// Same order every time for one student, a different order for the next.
function perm(n, seed) {
  let h = [...String(seed)].reduce((a, ch) => Math.imul(a ^ ch.codePointAt(0), 16777619) >>> 0, 2166136261)
  const next = () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 2 ** 32)
  const out = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [out[i], out[j]] = [out[j], out[i]] }
  return out
}
export const paperOrder = (exam, seed) => ({ mcq: perm(exam.mcq.length, seed), options: exam.mcq.map((q, i) => perm(q.options.length, `${seed}:${i}`)) })

// A top grade from a home exam waits for a 5-minute viva: the teacher asks about the student's own sheet.
export const needsViva = (exam, g) => placeOf(exam) === 'home' && g.letter !== 'F' && g.pct >= VIVA_AT

// Where a course is today.
export function phase(c, today = iso()) {
  if (today < c.start) return { id: 'soon', label: `Starts ${showDate(c.start)}` }
  if (today < endDate(c)) {
    const [a, b] = [c.start, today].map((d) => Date.parse(`${d}T00:00Z`))
    return { id: 'running', week: Math.floor((b - a) / 604800000) + 1, label: `Week ${Math.floor((b - a) / 604800000) + 1} of ${c.weeks}` }
  }
  return { id: 'ended', label: c.kind === 'academic' ? 'Exam open' : `Ended ${showDate(endDate(c))}` }
}

// ---------- Seats, checking and fair play ----------
export const isFinal = (c, i) => i === c.milestones.length - 1
export const seatsTaken = (c, enrolled) => (c.others ?? 0) + enrolled.filter((e) => e.endsWith(`:${c.id}`)).length
export const canJoin = (c, enrolled, today = iso()) => c.kind === 'academic' || (phase(c, today).id !== 'ended' && seatsTaken(c, enrolled) < SEATS)

// Early hand-ins a student can check for classmates. Not from a classmate who checked your own work in this course,
// so two friends can't just approve each other.
const checkedMe = (personId, other, c, work) => work.some((x) => x.course === c.id && x.person === personId && x.byId === other)
export const peerQueue = (personId, c, uni) =>
  uni.enrolled.includes(`${personId}:${c.id}`) ? uni.work.filter((w) => w.course === c.id && w.person !== personId && w.status === 'sent' && !isFinal(c, w.i) && !checkedMe(personId, w.person, c, uni.work)) : []

// Courses a person helped make that teach what this job asks for. They must declare them before applying, and the company sees them.
export const madeFor = (personId, { roleId, skills = [] }, courses) =>
  courses.filter((c) => c.kind === 'career' && Object.values(c.team).includes(personId) && (c.briefId === roleId || c.skills.filter((s) => skills.includes(s)).length >= 2))

// Who applied to this post, or to its role in the Studio. Read from the course teams, so a link to a course can't be left out.
export const applicantsFor = (job, roleId, { applicants, courses }) => {
  const direct = applicants.filter((a) => a.job === job.id)
  const viaRole = applicants.filter((a) => a.role && a.role === roleId && !direct.some((d) => d.person === a.person))
  return [...direct, ...viaRole].map((a) => ({ ...a, made: madeFor(a.person, { roleId, skills: job.skills }, courses) }))
}

// Who checks final projects: the course's expert, unless they applied for that job. Then another expert who didn't.
export const expertFor = (c, experts, jobApps) =>
  [c.team.industry, ...experts.map((e) => e.id)].find((id) => id && !jobApps.includes(`${id}:${c.briefId}`))

// Software check before a hand-in can be sent.
export function checkWork(m, { link = '', note = '' }) {
  const n = note.toLowerCase()
  return [
    { ok: isLink(link), text: 'Has a working link format' },
    { ok: note.trim().split(/\s+/).length >= 15, text: 'Explains the work in 15 words or more' },
    ...m.proves.map((s) => ({ ok: extractSkills(n).includes(s), text: `Says how ${s} was used` })),
  ]
}

// A proof exists only when every hand-in is approved and the final one was defended live.
export function proofsOf(personId, courses, work) {
  return courses.filter((c) => c.kind === 'career').flatMap((c) => {
    const done = c.milestones.map((_, i) => work.find((w) => w.id === `${personId}:${c.id}:${i}` && w.status === 'approved'))
    return done.every(Boolean) && done.at(-1).defence?.passed ? [{ course: c, work: done, skills: c.skills }] : []
  })
}

// The proof as plain text, to send before an interview or read from in one.
// NSDA competency units each skill maps to. shortcut: SAMPLE codes and names, so the proof page can show the idea;
// replace with the real units from the NSDA competency standard for each role before showing companies.
export const NSDA = {
  python: ['SAMPLE-ICT-DA-01', 'Write scripts to clean and prepare data'],
  pandas: ['SAMPLE-ICT-DA-02', 'Combine and summarise data tables'],
  sql: ['SAMPLE-ICT-DA-03', 'Query a relational database'],
  'power bi': ['SAMPLE-ICT-DA-04', 'Build a report dashboard'],
  excel: ['SAMPLE-ICT-OA-02', 'Use spreadsheets for business records'],
  react: ['SAMPLE-ICT-WD-04', 'Build user interfaces with a front-end library'],
  javascript: ['SAMPLE-ICT-WD-03', 'Program interactive web pages'],
  css: ['SAMPLE-ICT-WD-02', 'Style and lay out web pages'],
  html: ['SAMPLE-ICT-WD-01', 'Structure web pages'],
  figma: ['SAMPLE-ICT-GD-03', 'Design screens and prototypes'],
  'ui/ux': ['SAMPLE-ICT-GD-04', 'Apply user-centred design'],
}
export const nsdaUnits = (skills) => [...new Set(skills)].flatMap((s) => (NSDA[s] ? [{ skill: s, code: NSDA[s][0], unit: NSDA[s][1] }] : []))

export function proofText(p, name) {
  return [
    `${p.course.title}: project by ${name}`,
    `Matches this kind of job: ${p.course.job.title}. Skills taken from ${p.course.job.posts} job posts.`,
    ...p.course.milestones.map((m, i) => `\n${i + 1}. ${m.title}${m.proves.length ? ` [${m.proves.join(', ')}]` : ''}\n${p.work[i].note}\n${p.work[i].link}`),
    `\nFinal project checked and defended live with ${p.work.at(-1).by}, industry expert, on ${showDate(p.work.at(-1).at)}.`,
    `Surprise change made in the defence: ${p.work.at(-1).defence.change}`,
    ...(nsdaUnits(p.skills).length ? [`\nNSDA units covered (sample mapping): ${nsdaUnits(p.skills).map((u) => `${u.code} ${u.unit}`).join('; ')}`] : []),
  ].join('\n')
}

// Free lessons for a week's topic: a YouTube search, so nothing downloads until the student taps. We mark; others teach.
export const lessonLink = (c, topic) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${c.subject} ${topic} ${c.klass}`.trim())}`
export const sponsorOf = (c, sponsors = []) => (c.kind === 'career' ? sponsors.find((s) => s.id === c.briefId) : undefined)

// ---------- Server-era rules ----------
const DAY = 86400000
export const REMARK_DAYS = 7 // a student can ask for a re-mark this long after the grade is released
export const KEEP_SHEETS_DAYS = 30 // sheet images are deleted this long after the re-mark window closes
export const PAY = { paper: 40, pool: 0, seat: 20, design: 250, share: 0.8, ownShare: 0.9 } // Tk per CQ paper marked; teachers' share of plan revenue; Tk per exam seat to a centre; Tk per student who joins a career course, to each of its two designers; teacher's share of a course they sell, and of one sold through their own link
// Prices from the market check (Dec 2026): an exam pack is Tk 50 (Tk 40 to the marker); a studio's course launch fee is Tk 5,000, all to the instructor,
// plus a Tk 5,000 deposit per promised hire, returned when that person joins. No monthly plan and no teachers' pool.
export const PRICES = { pack: 50, launch: 5000, deposit: 5000, hired: 5, courseMax: 9000 }
// A chapter course is free to follow (exams need a Tk 50 pack) or sold by its teacher for Tk 100 to Tk 9,000.
export const priceOf = (v) => { const n = Math.round(Number(v)) || 0; return n < 100 ? 0 : Math.min(n, PRICES.courseMax) }
// Bought and not refunded.
export const bought = (payments, person, course) => payments.filter((p) => p.person === person && p.ref === course && p.what === 'course').length > payments.filter((p) => p.person === person && p.ref === course && p.what === 'refund').length
export const REFUND_DAYS = 7 // a student gets their money back within this time if they haven't started the exam
const earned = (p) => (p.what === 'refund' ? -1 : 1) * Math.round(p.amount * p.share)
const sale = (p, id) => (p.what === 'course' || p.what === 'refund') && p.payee === id
// Courses ranked by stars, pulled towards 3 until they have a few reviews, so one 5-star review can't top the list.
export const starsOf = (course, reviews) => { const r = reviews.filter((x) => x.course === course); return { n: r.length, avg: r.length ? r.reduce((s, x) => s + x.stars, 0) / r.length : 0, score: (r.reduce((s, x) => s + x.stars, 0) + 3 * 2) / (r.length + 2) } }
// Course sales not yet paid out to the teacher's bKash.
export const balanceOf = (id, payments) => payments.reduce((s, p) => s + (sale(p, id) ? earned(p) : p.what === 'payout' && p.person === id ? -p.amount : 0), 0)
export const isTeacher = (teachers, id) => teachers.some((t) => t.id === id && (t.status ?? 'ok') === 'ok')
export const canRemark = (a, now = Date.now()) => !!a.final && !a.remark && !!a.releasedAt && now - a.releasedAt < REMARK_DAYS * DAY
export const sheetsExpired = (a, now = Date.now()) => !!a.final && !!a.releasedAt && a.remark?.status !== 'asked' && now - a.releasedAt > (REMARK_DAYS + KEEP_SHEETS_DAYS) * DAY
// "Before you join" for every course except school (SSC/HSC) chapter courses: what the learner needs and what to know first.
// University and career courses give help during the course only (no long-term mentor).
export const beforeJoin = (c) => (c.kind !== 'career' ? null : {
  needs: ['A laptop or desktop computer with internet', `About 6 hours a week for ${c.weeks} weeks`, 'A 10-minute live defence on video at the end'],
  first: c.skills.slice(0, 1),
})
// One exam pack per exam: the student pays Tk 50 once for that course's exam.
export const packBought = (payments, person, course) => payments.some((p) => p.person === person && p.what === 'pack' && p.ref === course)

// Career course design pay depends on how many students join: Tk 250 a student to its one designer.
// A full year (4 runs × 30 seats) pays Tk 30,000; an empty course pays nothing.
export function designPay(id, courses, enrolled) {
  const mine = courses.filter((c) => c.kind === 'career' && (c.team.faculty === id || c.team.industry === id))
    .map((c) => ({ title: c.title, students: enrolled.filter((e) => e.endsWith(`:${c.id}`)).length }))
  return { courses: mine, total: mine.reduce((s, c) => s + c.students * PAY.design, 0) }
}

// A teacher's pay this month: Tk 40 a CQ paper they marked or re-marked (from the Tk 50 exam pack),
// and 80% of each course they sold (90% when the student came through the teacher's own link).
export function teacherPay(id, { attempts, courses, payments }, since) {
  const papers = attempts.filter((a) => a.markedBy === id && a.releasedAt >= since).length
  const remarks = attempts.filter((a) => a.remark?.by === id && a.remark.status === 'done' && a.remark.at >= since).length
  const moves = payments.filter((p) => sale(p, id) && p.at >= since)
  const sold = moves.filter((p) => p.what === 'course').length - moves.filter((p) => p.what === 'refund').length
  const sales = moves.reduce((s, p) => s + earned(p), 0)
  return { papers, remarks, sold, sales, balance: balanceOf(id, payments), total: (papers + remarks) * PAY.paper + sales }
}
