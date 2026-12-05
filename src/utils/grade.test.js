// Self-check: node src/utils/grade.test.js
import assert from 'node:assert/strict'
import { cq } from './data.js'
import { gradePart } from './grade.js'

const total = (answers) => cq.parts.reduce((a, p, i) => a + gradePart(p, answers[i]).score, 0)
assert.equal(total(cq.parts.map((p) => p.model)), 10, 'model answers get full marks')
assert.equal(total(['', '', '', '']), 0, 'blank answers get zero')
assert.equal(total(cq.sample), 8, 'sample answer misses two steps')
console.log('grade ok')
