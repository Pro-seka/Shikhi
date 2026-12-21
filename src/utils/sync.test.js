import assert from 'node:assert/strict'
import { merge } from './api.js'

// Two phones' practice progress merge without losing anything
assert.equal(merge(30, 120), 120)
assert.equal(merge(50, undefined), 50)
assert.deepEqual(merge({ a: 1, b: 2 }, { b: 3, c: 0 }), { a: 1, b: 2, c: 0 }) // this phone's newer answer wins
assert.deepEqual(merge(['x'], ['y', 'x']), ['y', 'x'])
console.log('sync ok')
