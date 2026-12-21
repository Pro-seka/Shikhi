import assert from 'node:assert/strict'
import { cleanPhone, okPhone, digits } from './phone.js'
assert.equal(cleanPhone('০১৭১২৩৪৫৬৭৮'), '01712345678')
assert.equal(cleanPhone('+880 1712-345678'), '01712345678')
assert.equal(cleanPhone('008801712345678'), '01712345678')
assert.equal(okPhone('01712 345 678'), true)
assert.equal(okPhone('01212345678'), false)
assert.equal(okPhone('0171234567'), false)
assert.equal(digits('১২৩ ৪৫৬'), '123456')
console.log('phone ok')
