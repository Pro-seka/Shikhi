import assert from 'node:assert/strict'
import { AI, NOTES, rank, wordMatch } from './ask.js'

const vecs = NOTES.map((n, i) => n.asks.map(() => NOTES.map((_, j) => (i === j ? 1 : 0)))) // note i points along axis i
const near = (i, s) => NOTES.map((_, j) => (i === j ? s : 0))
const b = rank(near(2, 0.86), vecs, 'noble gas keno?')
assert.equal(NOTES[b.i].id, 'group18'); assert.ok(b.on && b.score >= AI.sure, 'a topic word lifts a fair match over the line')
assert.ok(rank(near(2, 0.86), vecs, 'ami ajke ki khabo').score < AI.alone, 'no topic word: a fair match is not enough')
assert.equal(NOTES[wordMatch('jorota ki?').i].id, 'inertia', 'word fallback without the model')
assert.equal(wordMatch('?'), null)
assert.ok(rank(near(4, 0.84), vecs, 'গাছ কীভাবে নিজের খাবার বানায়?').on, 'Bangla words keep their vowel signs, so গাছ is found')
assert.ok(NOTES.every((n) => n.words && n.asks.length >= 3 && n.steps.length === 3 && n.source), 'every sample note is complete')
console.log('ask ok')
