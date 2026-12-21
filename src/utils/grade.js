// Board-style marking. Pure functions, so they run in node (grade.test.js).
// CQ: parts ক খ গ ঘ carry 1, 2, 3, 4 marks. Each mark is one point the teacher wrote; no fractions.
// MCQ: 1 mark each, no negative marking.
// Points are found by key words and numbers, and by meaning (meaning.js) when the student uses other words.
// Answers it is unsure of are flagged for the teacher, not guessed.
import { MEANING } from './meaning.js'

export const CQ_PARTS = [
  { key: 'ক', marks: 1, level: 'জ্ঞান · Knowledge' },
  { key: 'খ', marks: 2, level: 'অনুধাবন · Comprehension' },
  { key: 'গ', marks: 3, level: 'প্রয়োগ · Application' },
  { key: 'ঘ', marks: 4, level: 'উচ্চতর দক্ষতা · Higher ability' },
]

// Written-paper weights. Practical (25 in science) is marked at school, so it is left out.
// Boards change these often (SSC 2026 added 10 marks of short answers; a new curriculum is planned for 2028),
// so a teacher can also set the marks themselves with 'custom'. Check the current board notice each season.
export const SCHEMES = {
  ssc26: { label: 'SSC 2026 science (CQ 40 + short answers 10 + MCQ 25)', cq: 40, short: 10, mcq: 25 },
  science: { label: 'Older science paper (CQ 50 + MCQ 25)', cq: 50, short: 0, mcq: 25 },
  general: { label: 'No practical (CQ 70 + MCQ 30)', cq: 70, short: 0, mcq: 30 },
  custom: { label: 'Other: set the marks yourself', cq: 40, short: 10, mcq: 25 },
}
// The written part (CQ + short answers) and MCQ are passed separately, each at 33%: 17 of 50, 8 of 25, 23 of 70, 10 of 30.
const pass = (n) => Math.round((n * 33) / 100)
export function schemeOf(exam) {
  const base = SCHEMES[exam.scheme] ?? SCHEMES.science
  const s = exam.scheme === 'custom' ? { ...base, ...exam.custom } : base
  const label = exam.scheme === 'custom' ? `CQ ${s.cq}${s.short ? ` + short answers ${s.short}` : ''} + MCQ ${s.mcq}` : s.label
  return { ...s, label, written: s.cq + s.short, passWritten: pass(s.cq + s.short), passMcq: pass(s.mcq) }
}

const GRADES = [[80, 'A+', 5], [70, 'A', 4], [60, 'A-', 3.5], [50, 'B', 3], [40, 'C', 2], [33, 'D', 1], [0, 'F', 0]]
export const gradeOf = (pct) => { const [, letter, gp] = GRADES.find(([min]) => pct >= min); return { letter, gp } }

// Same text whatever the keyboard: Bangla digits, minus signs, thousands commas, spacing.
export function normal(text = '') {
  return text.normalize('NFC').toLowerCase()
    .replace(/[০-৯]/g, (d) => d.charCodeAt(0) - 0x9e6)
    .replace(/[−–—]/g, '-')
    .replace(/(\d),(?=\d)/g, '$1')
    .replace(/\s+/g, ' ').trim()
}
const squash = (t) => t.replace(/(?<!\d) | (?!\d)/g, '') // drop spaces except between two numbers
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const NOT_AFTER = /^\S*(\s+\S+){0,2}\s+(না|নয়|নেই|নাই)(?=[\s।,.!?]|$)/u
const NOT_BEFORE = /\b(not|no|never|doesn['’]t|don['’]t|isn['’]t)\s+(\S+\s+){0,2}$/

// Where `word` appears in the answer: { hit, negated }
function find(word, answer) {
  const w = normal(word), a = normal(answer)
  if (!w) return { hit: false }
  if (/[\d=+*/^<>]/.test(w)) { // numbers and formulas: ignore spacing, never match inside a longer number
    const k = squash(w)
    const re = new RegExp(`${/^\d/.test(k) ? '(?<![\\d.])' : ''}${esc(k)}${/\d$/.test(k) ? '(?!\\.?\\d)' : ''}`)
    return { hit: re.test(squash(a)) }
  }
  const m = new RegExp(`${/^[a-z]/.test(w) ? '\\b' : ''}${esc(w)}`).exec(a)
  if (!m) return { hit: false }
  const negated = NOT_AFTER.test(a.slice(m.index + w.length).split(/[।.;,]/)[0] + ' ') || NOT_BEFORE.test(a.slice(0, m.index))
  return { hit: true, negated }
}

// sem = meaning margins per point from judge() in meaning.js (null where it could not judge).
// brief: a short answer, where a few words are the whole answer.
export function gradePart(part, answer = '', sem = [], { brief = false } = {}) {
  let negated = false, offMeaning = false, maybe = false
  const steps = part.rubric.map((r, j) => {
    const found = r.any.map((w) => find(w, answer)).filter((f) => f.hit)
    if (found.length && found.every((f) => f.negated)) negated = true
    const m = sem?.[j] ?? null
    const byWords = found.length > 0, byMeaning = !byWords && m !== null && m >= MEANING.give
    if (byWords && m !== null && m < MEANING.doubt) offMeaning = true
    if (!byWords && !byMeaning && m !== null && m >= MEANING.doubt) maybe = true
    return { step: r.step, ok: byWords || byMeaning, ...(byMeaning ? { by: 'meaning' } : {}) }
  })
  const score = steps.filter((s) => s.ok).length
  const words = normal(answer).split(' ').filter(Boolean).length
  const judged = sem?.some((m) => m !== null)
  let flag = ''
  if (negated) flag = 'A key word sits next to “না / not”, so the meaning may be reversed.'
  else if (offMeaning) flag = 'The key word is there, but the sentence reads like a wrong answer teachers have seen.'
  else if (maybe) flag = 'No key word, but it may be right in other words.'
  else if (!brief && score === part.marks && part.marks > 1 && words < part.marks * 2) flag = 'All key words, but hardly any explanation.'
  else if (!judged && score < part.marks / 2 && words >= part.marks * 8) flag = 'A long answer with few key words. It may be right in other words.'
  return { steps, score, flag }
}

// A scanned sheet read below this confidence (%) is marked by the teacher from the sheet. Clear sheets read at 80+;
// real handwriting read at 25–39 in tests on BN-HTRd pages (CC BY 4.0), so the free reader cannot mark handwriting alone.
export const READABLE = 60
const UNREADABLE = 'Shikhi could not read this handwriting clearly. Mark it from the sheet.'
const NOT_READ = 'Shikhi didn’t read this sheet, to save the student’s data. Mark it from the sheet.'

// Full paper. answers = { mcq: [index|-1|null], cq: [[ক,খ,গ,ঘ], …], short?: [text], scan?: { confidence } };
// override = { 'q-p': marks, 's-i': marks } set by the teacher. Short answers are typed on screen, so no reading is needed.
export function gradeExam(exam, answers, override = {}) {
  const right = exam.mcq.filter((q, i) => answers.mcq[i] === q.answer).length
  const cq = exam.cq.map((c, q) => c.parts.map((p, i) => {
    const read = gradePart(p, answers.cq[q]?.[i], answers.sem?.[q]?.[i])
    const r = answers.scan && (answers.scan.confidence ?? 0) < READABLE ? { ...read, flag: answers.scan.confidence === null ? NOT_READ : UNREADABLE } : read
    const o = override[`${q}-${i}`]
    return o === undefined ? r : { ...r, auto: r.score, score: Math.max(0, Math.min(p.marks, Math.round(o))), flag: '', byTeacher: true }
  }))
  const short = (exam.short ?? []).map((p, i) => {
    const r = gradePart(p, answers.short?.[i], answers.semShort?.[i], { brief: true }), o = override[`s-${i}`]
    return o === undefined ? r : { ...r, auto: r.score, score: Math.max(0, Math.min(p.marks, Math.round(o))), flag: '', byTeacher: true }
  })
  const got = cq.flat().reduce((a, r) => a + r.score, 0)
  const gotShort = short.reduce((a, r) => a + r.score, 0), shortMarks = (exam.short ?? []).reduce((a, p) => a + p.marks, 0)
  const s = schemeOf(exam)
  // No short questions in this exam: their marks go to CQ, so the paper still adds up.
  const w = shortMarks ? { cq: s.cq, short: s.short } : { cq: s.cq + s.short, short: 0 }
  const scaled = {
    cq: Math.round((got / (exam.cq.length * 10)) * w.cq),
    short: shortMarks ? Math.round((gotShort / shortMarks) * w.short) : 0,
    mcq: Math.round((right / exam.mcq.length) * s.mcq),
  }
  scaled.written = scaled.cq + scaled.short
  const pct = Math.round(((scaled.written + scaled.mcq) / (s.written + s.mcq)) * 100)
  const passed = { written: scaled.written >= s.passWritten, mcq: scaled.mcq >= s.passMcq }
  const ok = passed.written && passed.mcq
  return { right, got, gotShort, shortMarks, cq, short, scaled, pct, passed, ...(ok ? gradeOf(pct) : { letter: 'F', gp: 0 }), flags: [...cq.flat(), ...short].filter((r) => r.flag).length }
}

// ---------- Can we trust automatic CQ marks yet? ----------
export const CQ_TEST = { answers: 100, agree: 90 } // 90% of 100 teacher-marked CQs within 1 mark

// Every teacher-marked CQ is one test case. `first` is the mark a teacher gave before seeing Shikhi's, so the comparison is fair.
export function cqTest(papers) {
  let n = 0, near = 0
  papers.filter((p) => p.final).forEach(({ exam, answers, override, first }) => gradeExam(exam, answers, first ?? override).cq.forEach((parts, q) => {
    const written = parts.filter((_, i) => answers.cq[q]?.[i]?.trim())
    if (!written.length || !written.every((r) => r.byTeacher)) return
    const sum = (k) => written.reduce((a, r) => a + r[k], 0)
    n++
    if (Math.abs(sum('auto') - sum('score')) <= 1) near++
  }))
  const pct = n ? Math.round((near / n) * 100) : 0
  return { n, pct, passed: n >= CQ_TEST.answers && near * 100 >= n * CQ_TEST.agree }
}

// Answers a teacher must mark: every written CQ part until the test is passed, then only the unclear ones.
// Short answers are typed and marked by key words like MCQ-style board keys, so only flagged ones go to the teacher.
export const toConfirm = (exam, answers, trusted) => {
  const g = gradeExam(exam, answers)
  return [
    ...g.cq.flatMap((parts, q) => parts.flatMap((r, i) => ((trusted ? r.flag : answers.cq[q]?.[i]?.trim() || r.flag) ? [`${q}-${i}`] : []))),
    ...g.short.flatMap((r, i) => (r.flag ? [`s-${i}`] : [])),
  ]
}
