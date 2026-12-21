import assert from 'node:assert/strict'
import { lookup, tr } from './lang.js'

// Whole sentences, numbers back in Bangla digits and in order, outer spaces kept, unknown text left alone
assert.equal(tr('Sign out'), 'সাইন আউট')
assert.equal(lookup(' Sign out '), ' সাইন আউট ')
assert.equal(lookup('Nothing like this exists'), null)
assert.equal(lookup('৫ মিনিট'), null)
assert.equal(tr('12 questions, 3 tried, 1 right. Answer first, then read why.'), '১২টি প্রশ্ন, ৩টি চেষ্টা, ১টি সঠিক। আগে উত্তর দাও, তারপর ব্যাখ্যা পড়ো।')
assert.equal(tr('7 of 10 tried · 5 right'), '১০-এর মধ্যে ৭টি চেষ্টা · ৫টি সঠিক') // Bangla word order
assert.equal(tr('Phone or PIN is wrong.'), 'ফোন নম্বর বা PIN ভুল।') // server messages too
assert.equal(tr('Live · Ended 3 Mar'), 'চালু · শেষ ৩ মার্চ') // other months made from the December line
console.log('lang ok')
