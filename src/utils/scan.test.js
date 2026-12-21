// Self-check: node src/utils/scan.test.js
import assert from 'node:assert/strict'
import { hasId, missingParts, splitParts } from './scan.js'

const sheet = `নাম: নুসরাত
ক. যা বস্তুর গতির অবস্থার পরিবর্তন করে তাকে বল বলে।
খ) ভারী বস্তুর জড়তা বেশি,
তাই নড়াতে কষ্ট হয়।
(গ) a = 20/5 = 4 m/s²
F = ma = 4000 N
ঘ। মন্দন = 5 m/s², বল = 5000 N, তাই বেশি।`
const [one] = splitParts(sheet, 1)
assert.equal(one[0], 'যা বস্তুর গতির অবস্থার পরিবর্তন করে তাকে বল বলে।')
assert.equal(one[1], 'ভারী বস্তুর জড়তা বেশি, তাই নড়াতে কষ্ট হয়।', 'joins lines of one part')
assert.ok(one[2].includes('4000') && one[3].includes('5000'), '(গ) and ঘ। are found')
assert.deepEqual(missingParts([one]), [])

const two = splitParts('প্রশ্ন ১\nক. এক\nখ. দুই\nপ্রশ্ন ২\nক. তিন\nঘ. চার', 2)
assert.deepEqual(two, [['এক', 'দুই', '', ''], ['তিন', '', '', 'চার']], 'a second ক starts CQ 2')
assert.deepEqual(missingParts(two), ['CQ 1 গ', 'CQ 1 ঘ', 'CQ 2 খ', 'CQ 2 গ'])
assert.deepEqual(splitParts('কলম দিয়ে লিখেছি', 1), [['', '', '', '']], 'a word starting with ক is not a part label')
assert.ok(hasId('ID: SP-2026-0012\nক. বল', 'SP-2026-0012'))
assert.ok(hasId('আইডি: SP ২০২৬ ০০১২', 'SP-2026-0012'), 'Bangla digits and spaces')
assert.ok(!hasId('নাম: নুসরাত জাহান', 'SP-2026-0012'))
console.log('scan ok')
