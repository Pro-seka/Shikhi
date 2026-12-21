// Bangla first (SSC/HSC students and parents read Bangla), English one tap away. The choice stays on this phone.
// Every screen is written in English and shown in Bangla by a page-wide translator (below), so no page needs its own code.
// tr('English text') does the same for text built in code. A string with no Bangla yet stays English, so nothing breaks.
// Numbers inside a sentence are '#' in the dictionary (bn.js) and come back in Bangla digits, in order.
import { useSyncExternalStore } from 'react'
import MORE from './bn.js'

const BN = {
  // navigation and frame
  Today: 'আজ', Courses: 'কোর্স', Practice: 'অনুশীলন', Jobs: 'চাকরি', Progress: 'অগ্রগতি', 'My proof': 'আমার প্রমাণ',
  Study: 'পড়া', Work: 'কাজ', Learn: 'শেখা', 'Sign out': 'সাইন আউট', 'Loading Shikhi…': 'শিখি চালু হচ্ছে…', 'Your Shikhi ID': 'তোমার শিখি আইডি',
  'You’re offline. Practice and the question bank still work, and your progress is sent when you’re back. Exams and payments need the internet.':
    'তুমি অফলাইনে আছ। অনুশীলন আর প্রশ্নব্যাংক চলবে, ইন্টারনেট ফিরলে অগ্রগতি জমা হবে। পরীক্ষা আর পেমেন্টের জন্য ইন্টারনেট লাগবে।',
  'Payments are in test mode (no real money). Sample people, courses and companies are marked as samples.':
    'পেমেন্ট এখন টেস্ট মোডে (আসল টাকা নয়)। নমুনা মানুষ, কোর্স ও প্রতিষ্ঠানকে নমুনা হিসেবে চিহ্নিত করা আছে।',
  // sign-in
  'Welcome back': 'আবার স্বাগতম', 'Free to join': 'যোগ দেওয়া ফ্রি', 'Sign in': 'সাইন ইন', 'Make your account': 'অ্যাকাউন্ট খোলো',
  'Use your phone number and 6-digit PIN.': 'তোমার ফোন নম্বর আর ৬ সংখ্যার PIN দাও।',
  'Free to join. Exams cost Tk 99 the first month, then Tk 149.': 'যোগ দেওয়া ফ্রি। পরীক্ষা প্রথম মাসে ৯৯ টাকা, এরপর মাসে ১৪৯ টাকা।',
  'Full name': 'পুরো নাম', Phone: 'ফোন', 'PIN (6 digits)': 'PIN (৬ সংখ্যা)', 'Birth year': 'জন্মসাল', 'I am a': 'আমি', 'Gender (optional)': 'লিঙ্গ (ঐচ্ছিক)',
  'Parent’s phone': 'অভিভাবকের ফোন', 'New here? Make an account': 'নতুন? অ্যাকাউন্ট খোলো', 'Have an account? Sign in': 'অ্যাকাউন্ট আছে? সাইন ইন করো',
  'Try a sample person': 'নমুনা অ্যাকাউন্টে ঢুকে দেখো',
  'I agree: Shikhi keeps my name, phone, study and exam data only for learning, marks and job proof. Sheet photos are deleted after 37 days. Data is never sold.':
    'আমি রাজি: শিখি আমার নাম, ফোন, পড়া ও পরীক্ষার তথ্য শুধু শেখা, নম্বর আর চাকরির প্রমাণের জন্য রাখবে। খাতার ছবি ৩৭ দিন পর মুছে যায়। তথ্য কখনো বিক্রি হয় না।',
  'Student · school (Class 6–12)': 'শিক্ষার্থী · স্কুল-কলেজ (৬ষ্ঠ–১২শ শ্রেণি)', 'Student · university': 'শিক্ষার্থী · বিশ্ববিদ্যালয়',
  Teacher: 'শিক্ষক', 'Industry expert': 'ইন্ডাস্ট্রি বিশেষজ্ঞ', Company: 'কোম্পানি',
  // today
  'Next up:': 'এরপর:', 'Start task': 'কাজ শুরু করো', 'Today’s plan': 'আজকের পরিকল্পনা', 'Evening check-in · 8:30 PM': 'সন্ধ্যার চেক-ইন · রাত ৮:৩০',
  'Shikhi will ask about today and run a 3-minute review of your mistakes.': 'শিখি আজকের পড়া নিয়ে জানতে চাইবে আর ৩ মিনিটে তোমার ভুলগুলো আবার দেখাবে।',
  'Stuck?': 'আটকে গেছ?', 'Ask with a photo': 'ছবি দিয়ে জিজ্ঞেস করো',
  'Every practice question has a Hint button. For a homework photo or voice question, ask Shikhi.': 'প্রতিটি প্রশ্নে Hint বাটন আছে। বাড়ির কাজের ছবি বা ভয়েস প্রশ্ন হলে শিখিকে জিজ্ঞেস করো।',
  // progress
  'This week': 'এই সপ্তাহ', 'Physics up 9 points since the quick check': 'কুইক চেকের পর পদার্থবিজ্ঞানে ৯ পয়েন্ট বেড়েছে', 'This week’s league': 'এই সপ্তাহের লিগ',
  'Top 3 move up a league on Saturday': 'শনিবার সেরা ৩ জন পরের লিগে উঠবে', 'Earn XP: 10 for each right answer, 20 for each set you finish': 'XP পাও: প্রতিটি সঠিক উত্তরে ১০, প্রতিটি সেট শেষে ২০',
  'Mastery by subject': 'বিষয়ভিত্তিক দক্ষতা', 'vs last week': 'গত সপ্তাহের তুলনায়', 'Minutes per day': 'দিনে কত মিনিট', 'goal 25': 'লক্ষ্য ২৫',
  'Mistakes to revisit': 'যে ভুলগুলো আবার দেখবে', 'Shikhi makes new versions of each': 'শিখি প্রতিটির নতুন রূপ বানায়', 'Weekly report for parents': 'অভিভাবকের জন্য সাপ্তাহিক রিপোর্ট',
  // quick check
  'Quick check': 'কুইক চেক', 'See updated plan': 'নতুন পরিকল্পনা দেখো', Finish: 'শেষ করো', Next: 'পরের প্রশ্ন', 'Got it': 'পেরেছ',
  // practice
  'Quick practice': 'দ্রুত অনুশীলন', 'Make your own test': 'নিজের টেস্ট বানাও', 'Pick subjects, chapters, how many questions and the time.': 'বিষয়, অধ্যায়, প্রশ্নসংখ্যা আর সময় বেছে নাও।',
  'Question bank': 'প্রশ্নব্যাংক', 'CQ checker': 'সৃজনশীল (CQ) চেকার', 'Write a creative answer and see the marks it would get.': 'সৃজনশীল উত্তর লিখে দেখো কত নম্বর পেতে।',
  'Practice your way,': 'নিজের মতো অনুশীলন,', 'any time': 'যখন খুশি', 'All practice': 'সব অনুশীলন',
  'Choose what to practise. Leave subjects empty to mix them all.': 'কী অনুশীলন করবে বেছে নাও। কোনো বিষয় না বাছলে সব মিশিয়ে আসবে।',
  Subjects: 'বিষয়', Chapters: 'অধ্যায়', 'Pick a subject first to choose its chapters.': 'অধ্যায় বাছতে আগে বিষয় বাছো।', Questions: 'প্রশ্ন', Time: 'সময়',
  'Negative marking': 'নেগেটিভ মার্কিং', 'Take 0.25 off for each wrong answer, like admission tests.': 'প্রতিটি ভুলে ০.২৫ কাটা যাবে, ভর্তি পরীক্ষার মতো।',
  'No questions match. Pick other chapters.': 'কোনো প্রশ্ন মেলেনি। অন্য অধ্যায় বাছো।', 'Start the test': 'টেস্ট শুরু করো', 'Hand in': 'জমা দাও',
  'Test done': 'টেস্ট শেষ', 'XP earned': 'XP পেয়েছ', 'Change the rules': 'নিয়ম বদলাও',
  // question bank
  'Every chapter,': 'প্রতিটি অধ্যায়,', 'every answer explained': 'প্রতিটি উত্তরের ব্যাখ্যাসহ', 'Search the question bank': 'প্রশ্নব্যাংকে খোঁজো',
  All: 'সব', 'Not tried': 'চেষ্টা করোনি', Wrong: 'ভুল', Saved: 'সেভ করা', 'Next chapter': 'পরের অধ্যায়', 'Saved questions': 'সেভ করা প্রশ্ন',
  'Try again': 'আবার চেষ্টা করো', 'Just show the answer': 'শুধু উত্তর দেখাও', Sample: 'নমুনা', 'Remove from saved': 'সেভ থেকে সরাও', 'Save this question': 'প্রশ্নটি সেভ করো',
  'Timed test': 'সময় ধরে টেস্ট', 'Clear answers': 'উত্তর মুছে ফেলো', 'Read and answer at your own pace': 'নিজের গতিতে পড়ো আর উত্তর দাও',
  'Start the timed test': 'সময় ধরে টেস্ট শুরু করো', 'Open the question bank': 'প্রশ্নব্যাংক খোলো',
  'You have tried every question here.': 'এখানকার সব প্রশ্ন চেষ্টা করেছ।', 'No wrong answers in this chapter.': 'এই অধ্যায়ে কোনো ভুল উত্তর নেই।',
  'No saved questions in this chapter. Tap the bookmark on a question to keep it.': 'এই অধ্যায়ে সেভ করা প্রশ্ন নেই। প্রশ্নের বুকমার্কে চাপ দিলে সেভ হবে।',
  'Nothing saved yet. Tap the bookmark on any question to keep it here.': 'এখনো কিছু সেভ করোনি। যেকোনো প্রশ্নের বুকমার্কে চাপ দিলে এখানে থাকবে।',
}

const read = () => { try { return localStorage.getItem('shikhi.lang') } catch { return null } }
let lang = read() === 'en' ? 'en' : 'bn'
const subs = new Set()
const apply = () => { if (typeof document !== 'undefined') document.documentElement.lang = lang }
apply()

Object.assign(BN, MORE)
// A date in a sentence ("Ended 8 Dec") is written once in bn.js; the other eleven months are made from it.
const MONTHS = { Jan: 'জানুয়ারি', Feb: 'ফেব্রুয়ারি', Mar: 'মার্চ', Apr: 'এপ্রিল', May: 'মে', Jun: 'জুন', Jul: 'জুলাই', Aug: 'আগস্ট', Sep: 'সেপ্টেম্বর', Oct: 'অক্টোবর', Nov: 'নভেম্বর', Dec: 'ডিসেম্বর' }
for (const [k, v] of Object.entries(BN)) {
  const m = k.match(/# (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g)
  if (m?.length !== 1) continue
  const en = m[0].slice(2)
  if (!v.includes(MONTHS[en])) continue
  for (const [e, b] of Object.entries(MONTHS)) BN[k.replace(`# ${en}`, `# ${e}`)] ??= v.replace(MONTHS[en], b)
}
const BN_DIGITS = '০১২৩৪৫৬৭৮৯'
const NUM = /\d+(?:[.,:]\d+)*/g
const bnDigits = (s) => s.replace(/\d/g, (d) => BN_DIGITS[d])
// Bangla for one piece of English text, or null when there is none. Keeps the text's outer spaces.
export function lookup(text) {
  const core = text.replace(/\s+/g, ' ').trim()
  if (!/[A-Za-z]/.test(core)) return null
  const nums = core.match(NUM) ?? []
  const v = BN[core] ?? BN[core.replace(NUM, '#')]
  if (v == null) return null
  let i = 0
  const out = BN[core] != null ? v : v.replace(/#(\d?)/g, (_, n) => bnDigits((n ? nums[n - 1] : nums[i++]) ?? '')) // '#2' = the 2nd number, for Bangla word order
  return text.match(/^\s*/)[0] + out + text.match(/\s*$/)[0]
}
// Dates standing on their own; dates inside sentences stay en-GB so the dictionary's '#' keys still match.
export const dateLocale = () => (lang === 'bn' ? 'bn-BD' : 'en-GB')
export const tr = (en) => (lang === 'bn' && lookup(en)) || en

// Page-wide translator. React keeps writing English; this swaps it for Bangla right after, before the screen paints.
// A run of neighbouring text nodes is one sentence (React splits "{n} questions" into pieces), so it is translated whole.
const ATTRS = ['aria-label', 'placeholder', 'title', 'alt']
const orig = new WeakMap(), mine = new WeakMap() // node → React's English, node → what we wrote
const skip = (el) => el.closest('script,style,textarea,[translate=no],svg')
function runs(el) {
  const out = []; let run = []
  for (const n of [...el.childNodes, null]) { if (n?.nodeType === 3) run.push(n); else { if (run.length) out.push(run); run = [] } }
  return out
}
const write = (n, v) => { if (n.nodeValue !== v) n.nodeValue = v; mine.set(n, v) }
function fix(el) {
  if (el.nodeType !== 1 || skip(el)) return
  for (const run of runs(el)) {
    run.forEach((n) => { if (mine.get(n) !== n.nodeValue) orig.set(n, n.nodeValue) }) // React changed it: that is the new English
    const en = run.map((n) => orig.get(n)).join('')
    const bn = lang === 'bn' ? lookup(en) : null
    if (bn != null) run.forEach((n, i) => write(n, i ? '' : bn))
    else run.forEach((n) => write(n, orig.get(n)))
  }
  for (const a of ATTRS) {
    const v = el.getAttribute(a); if (v == null) continue
    const m = (mine.get(el) ?? {})
    if (m[a] !== v) m[a + ':en'] = v
    const en = m[a + ':en'], out = (lang === 'bn' && lookup(en)) || en
    m[a] = out; mine.set(el, m); if (v !== out) el.setAttribute(a, out)
  }
}
const fixAll = (root) => { fix(root); root.querySelectorAll?.('*').forEach(fix) }
let watcher
export function translatePage(root = document.body) {
  watcher?.disconnect()
  fixAll(root)
  watcher = new MutationObserver((list) => {
    const els = new Set()
    for (const r of list) {
      if (r.type === 'characterData') els.add(r.target.parentElement)
      else if (r.type === 'attributes') els.add(r.target)
      else { els.add(r.target); r.addedNodes.forEach((n) => { if (n.nodeType === 1) { els.add(n); n.querySelectorAll('*').forEach((x) => els.add(x)) } }) }
    }
    els.forEach((e) => e && fix(e))
    watcher.takeRecords() // our own writes: already right
  })
  watcher.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS })
}
export const setLang = (l) => { lang = l; try { localStorage.setItem('shikhi.lang', l) } catch { /* this visit only */ } apply(); subs.forEach((f) => f()); if (watcher) fixAll(document.body) }
// The app root calls this so every screen redraws when the language changes.
export const useLang = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => lang, () => lang)
export const hasBangla = (en) => Object.hasOwn(BN, en)
