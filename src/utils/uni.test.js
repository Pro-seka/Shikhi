// Self-check: node src/utils/uni.test.js
import assert from 'node:assert/strict'
import { CQ_TEST, cqTest, gradeExam, toConfirm } from './grade.js'
import { starsOf, balanceOf, bought, designPay, priceOf, lessonLink, nsdaUnits, sponsorOf, PRICES, canRemark, isTeacher, packBought, beforeJoin, sheetsExpired, teacherPay, ROOM_MINUTES, SEATS, needsViva, openRoom, paperOrder, roomOk, blankShort, addDays, addPosts, applicantsFor, canJoin, checkWork, draftMilestones, endDate, expertFor, isLink, madeFor, missing, peerQueue, phase, proofText, proofsOf, readPosts, reviewDue, roleFor, roleStats, seatsTaken, defenceStarted } from './uni.js'
import { ID_FORMAT, exampleAcademic, experts, people, sampleAttempts, sampleBriefs, sampleCourses, sampleWork, studentId, studentIds } from './uniData.js'

const post = { title: 'MIS Executive', source: 'bdjobs', url: 'https://jobs.bdjobs.com/jobdetails?id=1', text: 'Advanced Excel, SQL and Power BI. Call 01700000000.' }
const [one] = readPosts(post)
assert.deepEqual(one.skills, ['sql', 'excel', 'power bi'])
assert.ok(!JSON.stringify(one).includes('01700000000'), 'contact details are not kept')
assert.throws(() => readPosts({ ...post, url: 'https://bdjobs.com.evil.example/x' }), /not a bdjobs page/)
assert.throws(() => readPosts({ ...post, url: 'javascript:alert(1)' }), /https/)
assert.throws(() => readPosts({ ...post, title: 'Office staff', text: 'Hard working' }), /No known skills/)
assert.ok(!isLink('javascript:alert(1)'))

// 20+ posts for a role
const bulk = { ...post, url: '', text: 'Excel and SQL\n---\nexcel  and sql\n---\nExcel, accounting\n---\nHard working' }
assert.throws(() => readPosts({ ...bulk, url: post.url }), /one post/)
const grown = addPosts({ title: 'x', posts: [] }, readPosts(bulk))
assert.deepEqual([grown.added, grown.repeats], [2, 1], 'same post twice counts once; posts without skills are skipped')
assert.deepEqual([roleStats(grown.role).n, roleStats(grown.role).short], [2, 18])
const mis = roleStats(sampleBriefs[2])
assert.deepEqual([mis.skills, mis.short], [['excel', 'sql', 'power bi'], 0], 'accounting is in 4 of 24 posts, so it is left out')
assert.equal(roleFor({ title: 'Senior MIS Executive', skills: [] }, sampleBriefs).id, 'b-mis')
assert.equal(roleFor({ title: 'Shop site', skills: ['react', 'css'] }, sampleBriefs).id, 'b-shop')
assert.equal(roleFor({ title: 'Driver', skills: ['excel'] }, sampleBriefs), undefined)

assert.deepEqual(new Set(draftMilestones(['a', 'b', 'c']).flatMap((m) => m.proves)), new Set(['a', 'b', 'c']), 'draft covers every skill')
sampleCourses.forEach((c) => assert.deepEqual(missing(c), [], c.id))
const career = sampleCourses[0]
assert.deepEqual(missing({ ...career, signed: {} }), ['Designer sign-off'])
assert.deepEqual(missing({ ...career, signed: { faculty: true } }), ['Designer sign-off'], 'only the designer’s own sign-off counts')
assert.match(missing({ ...career, skills: [...career.skills, 'excel'] })[0], /excel/)
const ac = { ...exampleAcademic, kind: 'academic', start: '2027-01-01' }
assert.deepEqual(missing(ac), [], 'builder example is publishable')
assert.match(missing({ ...ac, exam: { ...ac.exam, cq: [] } })[0], /^CQ/, 'no CQ, no launch')
assert.match(missing({ ...ac, exam: { ...ac.exam, mcq: ac.exam.mcq.slice(1) } })[0], /^MCQ/, 'four MCQs are not enough')
assert.equal(missing({ ...ac, weeks: 3 }).length, 1, 'every week needs a topic')
assert.match(missing({ ...career, sampleData: false })[0], /sample data/)

// Teachers: verified, and a second teacher looks at the 1st, 11th… exam
assert.equal(missing(ac, { verified: false, review: true }).length, 2)
assert.deepEqual(missing({ ...ac, review: { status: 'ok' } }, { review: true }), [])
const byNew = { ...ac, id: 'n', team: { faculty: 'kamal' } }
assert.ok(reviewDue(byNew, sampleCourses))
assert.ok(!reviewDue({ ...byNew, team: { faculty: 'farhana' } }, sampleCourses), 'farhana already has one live')
const ten = Array.from({ length: 10 }, (_, i) => ({ ...byNew, id: `k${i}`, live: true }))
assert.deepEqual([reviewDue(byNew, ten), reviewDue(byNew, ten.slice(1))], [true, false])

// Seats
const [sales, shop] = sampleCourses
const day = addDays(sales.start, 1)
assert.ok(canJoin(sales, [], day))
assert.ok(!canJoin({ ...sales, others: SEATS - 1 }, [`x:${sales.id}`], day), 'full')
assert.ok(!canJoin(sales, [], endDate(sales)), 'over')
assert.equal(seatsTaken(shop, ['arif:c-shop', 'arif:c-sales']), SEATS)

// Classmates check early work only, never their own
const uni = { enrolled: ['arif:c-sales', 'tania:c-sales'], work: sampleWork }
assert.deepEqual(peerQueue('tania', sales, uni).map((w) => w.person), [], 'Arif and Sajid both checked Tania, so she does not check them back')
assert.deepEqual(peerQueue('arif', sales, uni).map((w) => w.person), ['sajid'], 'not own work, not finals')
assert.deepEqual(peerQueue('nusrat', sales, uni), [], 'not in the course')

// A maker who applies for the job stops checking that course
assert.equal(madeFor('imran', { roleId: 'b-sales' }, sampleCourses)[0].id, 'c-sales')
assert.equal(madeFor('imran', { skills: ['react', 'css'] }, sampleCourses)[0].id, 'c-shop')
assert.deepEqual(madeFor('sadia', { roleId: 'b-sales' }, sampleCourses), [])
assert.equal(madeFor('imran', { roleId: 'b-sales', skills: ['react', 'css'] }, sampleCourses).length, 2, 'every course is declared')

// The employer sees who applied and what course they helped make
const applied = [{ id: '1', person: 'imran', job: 'job-1' }, { id: '2', person: 'imran', role: 'b-shop' }, { id: '3', person: 'sadia', role: 'b-shop' }, { id: '4', person: 'arif', job: 'job-2' }]
const seen = applicantsFor({ id: 'job-1', skills: ['react'] }, 'b-shop', { applicants: applied, courses: sampleCourses })
assert.deepEqual(seen.map((a) => [a.person, a.made.map((c) => c.id)]), [['imran', ['c-shop']], ['sadia', []]], 'once each, only this job or its role')
assert.deepEqual(applicantsFor({ id: 'job-9', skills: [] }, undefined, { applicants: applied, courses: sampleCourses }), [])
assert.equal(expertFor(sales, experts(), []), 'imran')
assert.equal(expertFor(sales, experts(), ['imran:b-sales']), 'sadia')
assert.equal(expertFor(sales, experts(), ['imran:b-shop']), 'imran', 'another job does not matter')
assert.equal(expertFor(sales, experts(), ['imran:b-sales', 'sadia:b-sales']), undefined)

assert.equal(addDays('2026-12-30', 3), '2027-01-02')
const c = { kind: 'academic', start: '2027-01-01', weeks: 2 }
assert.equal(endDate(c), '2027-01-15')
assert.deepEqual(['2026-12-31', '2027-01-01', '2027-01-08', '2027-01-15'].map((d) => phase(c, d).id), ['soon', 'running', 'running', 'ended'])
assert.equal(phase(c, '2027-01-08').week, 2)

assert.ok(checkWork({ proves: ['sql'] }, { link: 'https://a.b', note: `I used SQL ${'word '.repeat(14)}` }).every((x) => x.ok))
const proofs = proofsOf('arif', sampleCourses, sampleWork)
assert.deepEqual(proofs.map((p) => p.course.id), ['c-shop'], 'unfinished projects are not proof')
assert.match(proofText(proofs[0], 'Arif'), /defended live with Imran[^]*cash on delivery/)
assert.deepEqual(proofsOf('arif', sampleCourses, sampleWork.map((w) => ({ ...w, defence: undefined }))), [], 'no defence, no proof')
const call = { status: 'booked', defence: { at: '2026-12-20T15:00' } }
assert.equal(defenceStarted(call, new Date('2026-12-20T14:59').getTime()), false, 'no result before the booked time')
assert.equal(defenceStarted(call, new Date('2026-12-20T15:00').getTime()), true)
assert.equal(defenceStarted({ status: 'sent' }), false)

const rafi = gradeExam(sampleCourses[2].exam, sampleAttempts[0].answers)
assert.deepEqual([rafi.right, rafi.got, rafi.flags], [4, 8, 1], 'right answer in other words goes to the teacher')
const full = gradeExam(exampleAcademic.exam, { mcq: exampleAcademic.exam.mcq.map((q) => q.answer), cq: [exampleAcademic.exam.cq[0].parts.map((p) => p.model)], short: exampleAcademic.exam.short.map((q) => q.model) })
assert.ok(sampleCourses[2].exam.short.every((q) => gradeExam(sampleCourses[2].exam, { mcq: [], cq: [['', '', '', '']], short: sampleCourses[2].exam.short.map((x) => x.model) }).short.every((r) => !r.flag && r.score === r.steps.length)), 'model short answers get full marks')
assert.deepEqual([full.letter, full.flags], ['A+', 0], 'example model answers earn full marks')

// Teachers confirm every CQ mark until automatic marks are proven
const { exam } = sampleCourses[2], { answers } = sampleAttempts[0]
assert.deepEqual(toConfirm(exam, answers, false), ['0-0', '0-1', '0-2', '0-3'])
assert.equal(toConfirm(exam, answers, true).length, 1, 'once proven, only unclear answers')
assert.deepEqual(toConfirm(exam, { ...answers, cq: [['', ' ', '', '']] }, false), [], 'blank answers need nobody')
const auto = gradeExam(exam, answers).cq[0].map((r) => r.score)
const paper = (off) => ({ exam, answers, final: true, override: Object.fromEntries(auto.map((m, i) => [`0-${i}`, i === 2 ? m - off : m])) })
const test = (good, bad) => cqTest([...Array(good).fill(paper(1)), ...Array(bad).fill(paper(2))])
assert.deepEqual(test(90, 10), { n: CQ_TEST.answers, pct: 90, passed: true })
assert.equal(test(89, 11).passed, false)
assert.equal(test(99, 0).passed, false, 'not enough answers')
assert.equal(cqTest([{ ...paper(0), first: paper(2).override }]).pct, 0, 'changing a mark after seeing Shikhi’s does not count')
assert.equal(cqTest([{ ...paper(0), override: {} }, { ...paper(0), final: false }]).n, 0, 'only answers a teacher marked count')
// Shikhi IDs: one per student, all different, all in the same format, and the same every time
const students = [...new Set([...people.filter((p) => p.role === 'student').map((p) => p.id), ...sampleAttempts.map((a) => a.person), ...sampleWork.map((w) => w.person)])]
const ids = students.map(studentId)
assert.equal(new Set(ids).size, ids.length, 'every student has a different ID')
assert.ok(ids.every((id) => ID_FORMAT.test(id)), ids.join(' '))
assert.equal(new Set(Object.values(studentIds())).size, Object.keys(studentIds()).length)
assert.ok(ID_FORMAT.test(studentId('someone-new')) && studentId('someone-new') === studentId('someone-new'), 'a new student gets a steady ID')
// Fair exams: start code, a different MCQ order for each student, viva for top home grades
const room = openRoom(0)
assert.match(room.code, /^\d{6}$/)
assert.ok(roomOk({ room }, room.code, 1000) && roomOk({ room }, `${room.code.slice(0, 3)} ${room.code.slice(3)}`, 1000), 'spaces are fine')
assert.ok(!roomOk({ room }, '000000', 1000) || room.code === '000000')
assert.ok(!roomOk({ room }, room.code, ROOM_MINUTES * 60000), 'the room closes')
assert.ok(!roomOk({}, '123456'), 'no room open')
const ex = sampleCourses.find((c) => c.id === 'c-force').exam
const o1 = paperOrder(ex, 'SP-2026-0012'), o2 = paperOrder(ex, 'SP-2026-0031')
assert.deepEqual(o1, paperOrder(ex, 'SP-2026-0012'), 'same order every time for one student')
assert.deepEqual([...o1.mcq].sort(), ex.mcq.map((_, i) => i), 'every question once')
assert.ok(o1.options.every((o) => [...o].sort().join() === '0,1,2,3'))
assert.notDeepEqual([o1.mcq, o1.options], [o2.mcq, o2.options], 'another student gets another order')
assert.ok(needsViva({ place: 'home' }, { pct: 85, letter: 'A+' }) && !needsViva({ place: 'centre' }, { pct: 85, letter: 'A+' }) && !needsViva({ place: 'home' }, { pct: 70, letter: 'A' }))
assert.ok(missing({ ...ac, exam: { ...ac.exam, short: [blankShort(2)] } }).some((m) => m.startsWith('Short answers: 0 of 1')))
// Server-era rules
const DAYMS = 86400000
assert.ok(canRemark({ final: true, releasedAt: 1 }, 6 * DAYMS) && !canRemark({ final: true, releasedAt: 1 }, 8 * DAYMS) && !canRemark({ final: true, releasedAt: 1, remark: {} }, DAYMS))
assert.ok(sheetsExpired({ final: true, releasedAt: 1 }, 38 * DAYMS) && !sheetsExpired({ final: true, releasedAt: 1 }, 36 * DAYMS) && !sheetsExpired({ final: true, releasedAt: 1, remark: { status: 'asked' } }, 99 * DAYMS))
assert.ok(isTeacher([{ id: 'a' }, { id: 'b', status: 'pending' }], 'a') && !isTeacher([{ id: 'b', status: 'pending' }], 'b'))
assert.equal(beforeJoin({ kind: 'academic' }), null, 'school courses have no Before-you-join box')
assert.deepEqual(beforeJoin({ kind: 'career', weeks: 8, skills: ['sql', 'excel'] }).first, ['sql'])
assert.ok(packBought([{ person: 'x', what: 'pack', ref: 'k', amount: PRICES.pack }], 'x', 'k') && !packBought([{ person: 'x', what: 'pack', ref: 'k' }], 'x', 'm'), 'a pack is for one course')
const payState = { courses: [{ id: 'k', team: { faculty: 't' } }, { id: 'm', team: { faculty: 'u' } }], payments: [],
  attempts: [{ course: 'k', at: '2026-12-01', markedBy: 't', releasedAt: 10 }, { course: 'm', at: '2026-12-01', remark: { by: 't', status: 'done', at: 10 } }] }
assert.deepEqual(teacherPay('t', payState, 0), { papers: 1, remarks: 1, sold: 0, sales: 0, balance: 0, total: 80 }, 'Tk 40 a paper marked or re-marked, no pool')
// Two classmates can't just approve each other
const pair = { enrolled: ['a:k', 'b:k'], work: [{ id: 'a0', course: 'k', person: 'a', i: 0, status: 'approved', byId: 'b' }, { id: 'b0', course: 'k', person: 'b', i: 0, status: 'sent' }] }
assert.deepEqual(peerQueue('a', { id: 'k', milestones: [{}, {}] }, pair), [], 'b checked a, so a does not check b')
assert.equal(peerQueue('a', { id: 'k', milestones: [{}, {}] }, { ...pair, work: [{ ...pair.work[0], byId: 'c' }, pair.work[1]] }).length, 1)
// Sample NSDA units, free lessons, sponsor
assert.deepEqual(nsdaUnits(['sql', 'sql', 'cooking']).map((u) => u.skill), ['sql'], 'unknown skills have no unit')
assert.match(lessonLink({ subject: 'Physics', klass: 'Class 9–10' }, 'F = ma'), /^https:\/\/www\.youtube\.com\/results\?search_query=Physics%20F%20%3D%20ma/)
assert.equal(sponsorOf({ kind: 'career', briefId: 'b' }, [{ id: 'b', name: 'X' }]).name, 'X')
assert.equal(sponsorOf({ kind: 'academic', briefId: 'b' }, [{ id: 'b' }]), undefined)
// Design pay follows enrolment
{ const cs = [{ id: 'k', kind: 'career', title: 'K', team: { faculty: 'f' } }, { id: 'a', kind: 'academic', title: 'A', team: { faculty: 'f' } }]
  assert.equal(designPay('f', cs, ['s1:k', 's2:k', 's1:a']).total, 500, 'two students joined the career course')
  assert.equal(designPay('x', cs, ['s1:k']).total, 0, 'one designer: nobody else is paid for it')
  assert.equal(designPay('f', cs, []).total, 0, 'no students, no design pay') }
// Selling a course: price limits, 80% share, 90% through the teacher's link, payouts
assert.deepEqual([priceOf(0), priceOf(50), priceOf(499.6), priceOf(99999)], [0, 0, 500, 9000])
{ const sale = (share) => ({ what: 'course', person: 's', ref: 'c', payee: 't', amount: 500, share, at: 1 })
  assert.equal(balanceOf('t', [sale(0.8), sale(0.9), { what: 'payout', person: 't', amount: 300 }]), 400 + 450 - 300)
  assert.ok(bought([sale(0.8)], 's', 'c') && !bought([sale(0.8)], 's', 'd'))
  const refund = { ...sale(0.8), what: 'refund' }
  assert.ok(!bought([sale(0.8), refund], 's', 'c'), 'refunded'); assert.equal(balanceOf('t', [sale(0.8), refund]), 0) }
// Ranking: one 5-star review doesn't beat many 4.5s
{ const r = (c, ...s) => s.map((stars) => ({ course: c, stars }))
  const reviews = [...r('a', 5), ...r('b', 5, 4, 5, 4, 5, 4, 5, 4)]
  assert.ok(starsOf('b', reviews).score > starsOf('a', reviews).score)
  assert.deepEqual(starsOf('none', reviews), { n: 0, avg: 0, score: 3 }) }
console.log('uni ok')
