// Self-check: node src/utils/grade.test.js
import assert from 'node:assert/strict'
import { cq } from './data.js'
import { SCHEMES, gradeExam, gradeOf, gradePart, schemeOf, toConfirm } from './grade.js'

const total = (answers) => cq.parts.reduce((a, p, i) => a + gradePart(p, answers[i]).score, 0)
assert.ok(cq.parts.every((p) => p.rubric.length === p.marks), 'one point per mark')
assert.equal(total(cq.parts.map((p) => p.model)), 10, 'model answers get full marks')
assert.ok(cq.parts.every((p) => !gradePart(p, p.model).flag), 'model answers are not flagged')
assert.equal(total(['', '', '', '']), 0, 'blank answers get zero')
assert.equal(total(cq.sample), 8, 'sample answer misses two points')

const one = (any, text) => gradePart({ marks: 1, rubric: [{ step: 's', any }] }, text)
assert.equal(one(['4 m'], 'ত্বরণ ৪ m/s²').score, 1, 'Bangla digits')
assert.equal(one(['4 m'], 'a = 24 m/s²').score, 0, 'not inside 24')
assert.equal(one(['4000'], 'F = 4,000 N').score, 1, 'thousands comma')
assert.equal(one(['4000'], 'F = 40000 N').score, 0, 'not inside 40000')
assert.equal(one(['F=ma'], 'f = m a').score, 1, 'formula spacing')
assert.ok(one(['পরিবর্তন'], 'বল গতির পরিবর্তন করে না').flag, 'reversed meaning goes to the teacher')
assert.ok(one(['inertia'], 'it is not inertia').flag)
assert.ok(!one(['জড়তা'], 'জড়তা বেশি, তাই নড়ে না').flag, 'a later না is about something else')
assert.ok(gradePart({ marks: 2, rubric: [{ step: 'a', any: ['ভর'] }, { step: 'b', any: ['জড়তা'] }] }, 'ভর জড়তা').flag, 'bare key words')

assert.deepEqual([80, 79, 60, 33, 32].map((p) => gradeOf(p).letter), ['A+', 'A', 'A-', 'D', 'F'])
const exam = { scheme: 'science', cq: [cq], mcq: Array.from({ length: 5 }, () => ({ answer: 1 })) }
const models = [cq.parts.map((p) => p.model)]
const top = gradeExam(exam, { mcq: [1, 1, 1, 1, 1], cq: models })
assert.deepEqual([top.pct, top.letter, top.gp], [100, 'A+', 5])
const noMcq = gradeExam(exam, { mcq: [0, 0, 0, -1, null], cq: models })
assert.ok(noMcq.pct >= 60 && noMcq.letter === 'F', 'must pass MCQ and CQ separately')
assert.equal(gradeExam(exam, { mcq: [1, 1, 1, 1, 1], cq: [['', '', '', '']] }, { '0-3': 99 }).got, 4, 'override is capped at the part’s marks')
assert.equal(SCHEMES.science.cq + SCHEMES.science.mcq, 75)
// Pass marks are 33% of each part, as the boards set them
assert.deepEqual(['ssc26', 'science', 'general'].map((k) => { const s = schemeOf({ scheme: k }); return [s.passWritten, s.passMcq] }), [[17, 8], [17, 8], [23, 10]])
assert.deepEqual(schemeOf({ scheme: 'custom', custom: { cq: 60, short: 10, mcq: 30 } }).passWritten, 23, 'a teacher can set the marks')
// SSC 2026: CQ 40 + short answers 10 + MCQ 25
const sa = [{ q: 'জড়তা কাকে বলে?', marks: 1, rubric: [{ step: 'tendency to stay', any: ['অবস্থা বজায়', 'জড়তা'] }] }, { q: 'বলের একক?', marks: 1, rubric: [{ step: 'newton', any: ['নিউটন', 'N'] }] }]
const ssc = { ...exam, scheme: 'ssc26', short: sa }
const full = gradeExam(ssc, { mcq: [1, 1, 1, 1, 1], cq: models, short: ['বস্তুর অবস্থা বজায় রাখার প্রবণতা', 'নিউটন'] })
assert.deepEqual([full.scaled.cq, full.scaled.short, full.scaled.mcq, full.pct], [40, 10, 25, 100])
const noShort = gradeExam(ssc, { mcq: [1, 1, 1, 1, 1], cq: models, short: ['', ''] })
assert.deepEqual([noShort.scaled.written, noShort.pct, noShort.letter], [40, 87, 'A+'], 'blank short answers lose their 10 marks')
assert.equal(gradeExam({ ...exam, scheme: 'ssc26' }, { mcq: [1, 1, 1, 1, 1], cq: models }).scaled.cq, 50, 'an exam with no short questions gives their marks to CQ')
assert.equal(gradeExam(ssc, { mcq: [1, 1, 1, 1, 1], cq: models, short: ['জড়তা', 'N'] }, { 's-1': 0 }).gotShort, 1, 'a teacher can change a short answer mark')
assert.deepEqual(toConfirm(ssc, { mcq: [], cq: [['', '', '', '']], short: ['জড়তা', 'নিউটন'] }, true), [], 'short typed answers need no teacher unless flagged')
console.log('grade ok')

// Meaning margins (from meaning.js) add points written in other words, and send close calls to the teacher.
const two = { marks: 2, rubric: [{ step: 'a', any: ['জড়তা'] }, { step: 'b', any: ['ভর'] }] }
const long = 'ভারী জিনিস নিজের অবস্থা ধরে রাখতে চায় তাই সহজে নড়ে না আর বেশি বল লাগে'
assert.equal(gradePart(two, long).score, 0, 'no key words, no meaning check: no marks')
const m = gradePart(two, long, [0.06, 0.01])
assert.deepEqual([m.score, m.steps[0].by, !!m.flag], [1, 'meaning', true], 'clear margin gives the point; a close call is flagged')
assert.equal(gradePart(two, long, [-0.05, -0.05]).score, 0, 'reads like a wrong answer: no marks')
assert.ok(gradePart(two, 'জড়তা আর ভর', [0.1, -0.05]).flag, 'key word used, but the meaning is off: flagged')
const exam2 = { scheme: 'science', cq: [two], mcq: [] }
assert.equal(gradeExam({ ...exam2, cq: [{ parts: [two, two, two, two] }] }, { mcq: [], cq: [[long, '', '', '']], sem: [[[0.06, 0.06]]] }).got, 2, 'gradeExam reads answers.sem')
console.log('meaning in grade ok')

// A sheet the reader could not read clearly always goes to the teacher, even once Shikhi's marks are trusted.
const blurry = { mcq: [1, 1, 1, 1, 1], cq: [['', 'জড়তা', '', '']], scan: { confidence: 30 } }
assert.deepEqual(toConfirm(exam, blurry, true), ['0-0', '0-1', '0-2', '0-3'], 'unreadable sheet: every part to the teacher')
assert.deepEqual(toConfirm(exam, { ...blurry, scan: { confidence: 85 } }, true), [], 'clear sheet, trusted: no flags, nothing to confirm')
console.log('unreadable scans ok')
