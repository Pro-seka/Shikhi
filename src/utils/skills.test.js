import assert from 'node:assert/strict'
import { TRADES, readiness, tradeOf } from './skills.js'

const wiring = tradeOf('t-wiring')
assert.deepEqual(readiness(wiring).blocked, ['t-safety', 't-sew'], 'both earlier courses block at first')
assert.deepEqual(readiness(wiring, { tests: ['t-safety', 't-sew'] }).blocked, ['t-safety'], 'a skip test never replaces the safety course')
assert.ok(readiness(wiring, { tests: ['t-sew'], licence: true }).canJoin, 'a licence covers safety, the skip test covers sewing')
assert.ok(readiness(wiring, { done: ['t-safety', 't-sew'] }).canJoin)
const duck = tradeOf('t-duck')
assert.equal(readiness(duck, { ticked: [0, 2] }).missing.length, 2, 'unticked needs are listed')
assert.ok(readiness(duck).canJoin, 'missing needs warn but do not block')
assert.ok(TRADES.every((t) => t.needs.length && t.mentor.startsWith('Sample') && t.after.every(tradeOf)), 'every course lists needs, a sample mentor and real earlier courses')
console.log('skills ok')
