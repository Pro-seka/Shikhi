// Checks the meaning model on answers written in other words: npm run test:meaning (first run downloads about 135 MB).
// Only 13 hand-written answers so far. The real test is the 90% trial against teachers (grade.js, CQ_TEST).
import { cq } from './data.js'
import { MEANING, judge } from './meaning.js'

const cases = [ // [part, point, right?, answer]
  [0, 0, 1, 'যে প্রভাব কোনো স্থির বস্তুকে চলতে বাধ্য করে বা চলন্ত বস্তুকে থামায় তা-ই বল'],
  [0, 0, 1, 'ধাক্কা বা টান যা বস্তুর বেগ বাড়ায়, কমায় বা দিক ঘোরায়'],
  [0, 0, 1, 'A push or pull that can make a still object move or stop a moving one'],
  [0, 0, 0, 'বল হলো গোলাকার একটি খেলার জিনিস'],
  [0, 0, 0, 'ভর হলো বস্তুতে পদার্থের পরিমাণ'],
  [0, 0, 0, 'বল এর একক নিউটন'],
  [1, 0, 1, 'ভারী জিনিস নিজের অবস্থা ধরে রাখতে চায়, তাই সহজে নড়ে না'],
  [1, 0, 1, 'Heavy things tend to stay at rest, they oppose any change'],
  [1, 0, 0, 'ভারী বস্তুর ওজন বেশি কারণ মাধ্যাকর্ষণ বেশি'],
  [1, 0, 0, 'ঘর্ষণের কারণে ভারী বস্তু নড়ানো কঠিন'],
  [1, 1, 1, 'যার পদার্থের পরিমাণ যত বেশি, সে তত বেশি অবস্থা বজায় রাখতে চায়'],
  [1, 1, 0, 'ভর বেশি হলে আয়তন বেশি হয়'],
  [1, 1, 0, 'আমি জানি না, পরে পড়ব'],
]
const tally = { given: 0, teacher: 0, refused: 0, wrongGiven: 0, rightRefused: 0 }
for (const [i, j, right, text] of cases) {
  const answers = cq.parts.map((_, k) => (k === i ? text : ''))
  const m = (await judge(cq.parts, answers))[i][j]
  const verdict = m >= MEANING.give ? 'given' : m >= MEANING.doubt ? 'teacher' : 'refused'
  tally[verdict]++
  if (verdict === 'given' && !right) tally.wrongGiven++
  if (verdict === 'refused' && right) tally.rightRefused++
  console.log(right ? 'right' : 'wrong', m.toFixed(3).padStart(6), verdict.padEnd(7), text)
}
console.log(tally)
if (tally.wrongGiven || tally.rightRefused) { console.error('A wrong answer got a mark, or a right one was refused without a teacher'); process.exit(1) }
