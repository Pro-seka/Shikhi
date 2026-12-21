import assert from 'node:assert/strict'
import { bank, books, chaptersOf, league, pickTest, scoreTest, subjects, xpFor } from './bank.js'

// Every question is well formed
assert.equal(new Set(bank.map((q) => q.id)).size, bank.length)
for (const q of bank) { assert.ok(q.answer >= 0 && q.answer < q.options.length, q.id); assert.equal(q.options.length, 4, q.id); assert.ok(q.why.length > 10, q.id) }
assert.ok(subjects.length >= 6)
assert.equal(chaptersOf(['Physics']).length, 14)
// Every chapter of every book has questions, options are 4 distinct texts, and no wrong option says the same number as the answer
const num = (s) => { const c = s.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/[^0-9./,±−-]/g, ''); return /\d/.test(c) && !/[a-z]/i.test(s) ? c : '' }
for (const b of books) for (const c of b.chapters) assert.ok(c.questions.length >= 2, `${b.id} ${c.name}`)
for (const q of bank) { assert.equal(new Set(q.options).size, 4, q.id); const a = num(q.options[q.answer]); if (a) q.options.forEach((o, k) => k === q.answer || assert.notEqual(num(o), a, q.id)) }
assert.equal(bank.find((q) => q.id === 'hmath.11.3').options[bank.find((q) => q.id === 'hmath.11.3').answer], '10 একক')

// Own-rules test keeps to the filters and the count
let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
const t = pickTest({ subjects: ['Physics', 'Biology'], n: 6 }, rnd)
assert.equal(t.length, 6)
assert.ok(t.every((q) => ['Physics', 'Biology'].includes(q.subject)))
assert.equal(pickTest({ chapters: ['সমাস'], n: 50 }).length, 4)
assert.equal(pickTest({ subjects: ['Physics'], chapters: ['বল'], n: 50 }).length, books[0].chapters[2].questions.length)
assert.equal(pickTest({ n: 9999 }).length, bank.length)

// Scoring: skipped costs nothing, negative marking takes 0.25 a wrong answer, never below 0
const qs = bank.slice(0, 4)
assert.deepEqual(scoreTest(qs, [qs[0].answer, qs[1].answer, (qs[2].answer + 1) % 4, null]), { right: 2, wrong: 1, skipped: 1, marks: 2 })
assert.equal(scoreTest(qs, [qs[0].answer, qs[1].answer, (qs[2].answer + 1) % 4, null], true).marks, 1.75)
assert.equal(scoreTest(qs, qs.map((q) => (q.answer + 1) % 4), true).marks, 0)
assert.equal(xpFor(3), 50)

// League: sorted by XP, me ranked, ties go to me
const l = league('Nusrat', 360)
assert.equal(l[0].name, 'Tania')
assert.equal(l.find((r) => r.me).rank, 2)
assert.ok(l.every((r, i) => !i || l[i - 1].xp >= r.xp))
console.log('bank ok')
