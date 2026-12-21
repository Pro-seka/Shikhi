// Sample people, job posts, courses and hand-ins for the university. All invented; dates are set around today.
import { cq, student } from './data.js'
import { addDays, draftMilestones, iso } from './uni.js'

const ago = (n) => addDays(iso(), -n)

export const people = [
  { ...student, id: 'nusrat', role: 'student', school: true, about: 'Student · Class 10', skills: [] },
  { id: 'arif', name: 'Arif', fullName: 'Arif Hossain', age: 21, role: 'student', about: 'Student · university, year 3', skills: [] },
  { id: 'tania', name: 'Tania', fullName: 'Tania Akter', age: 20, role: 'student', about: 'Student · university, year 2', skills: [] },
  { id: 'farhana', name: 'Farhana', fullName: 'Farhana Kabir', age: 38, role: 'faculty', about: 'Teacher and faculty', skills: ['python', 'sql', 'pandas', 'excel'] },
  { id: 'kamal', name: 'Kamal', fullName: 'Kamal Uddin', age: 45, role: 'faculty', about: 'New teacher, not verified yet', skills: [] },
  { id: 'imran', name: 'Imran', fullName: 'Imran Chowdhury', age: 33, role: 'industry', about: 'Industry expert', skills: ['python', 'sql', 'pandas', 'react', 'javascript', 'css'] },
  { id: 'sadia', name: 'Sadia', fullName: 'Sadia Rahman', age: 31, role: 'industry', about: 'Second industry expert', skills: ['react', 'figma', 'python', 'sql'] },
  { id: 'rina', name: 'Rina', fullName: 'Rina Begum', age: 41, role: 'faculty', about: 'Second teacher, re-marks papers', skills: [] },
  { id: 'bakery', name: 'Sample Bakery', fullName: 'Sample Bakery', age: 35, role: 'employer', about: 'Company, verified', skills: [], verified: true },
  { id: 'ops', name: 'Ops', fullName: 'Shikhi operations', age: 30, role: 'admin', about: 'Shikhi staff: checks IDs', skills: [] },
]
const classmates = [{ id: 'sajid', fullName: 'Sajid Khan' }]
export const experts = () => people.filter((p) => p.role === 'industry')
export const sampleTeachers = [{ id: 'farhana', school: 'Sample Girls’ High School', status: 'ok' }, { id: 'rina', school: 'Sample Boys’ School', status: 'ok' }]
export const nameOf = (id) => [...people, ...classmates].find((p) => p.id === id)?.fullName ?? 'Someone'
// The server sends the real directory; it replaces the sample people in place, so nameOf and experts keep working.
export const setPeople = (list) => people.splice(0, people.length, ...list)

// Every student has a Shikhi ID. It goes on their answer sheets instead of their name, and teachers mark by it.
// The server will hand these out in order; the sample students have fixed ones.
const IDS = { nusrat: 'SP-2026-0012', arif: 'SP-2026-0031', tania: 'SP-2026-0047', sajid: 'SP-2026-0058', rafi: 'SP-2026-0063' }
export const ID_FORMAT = /^SP-\d{4}-\d{4}$/
export const studentIds = () => ({ ...IDS })
export const studentId = (id) => people.find((p) => p.id === id)?.sid ?? IDS[id] ?? `SP-2026-${String([...String(id)].reduce((h, c) => (h * 31 + c.codePointAt(0)) % 9000, 7) + 1000)}`

// Invented counts in the style of bdjobs and LinkedIn posts. Not real vacancies.
const role = (id, title, n, count, posted) => ({ id, title, base: { n, count }, posts: [], posted, sample: true })
export const sampleBriefs = [
  role('b-sales', 'Junior Data Analyst', 26, { sql: 22, python: 17, pandas: 11, 'power bi': 6 }, ago(52)),
  role('b-shop', 'Frontend Developer', 31, { react: 27, javascript: 25, css: 19, typescript: 9 }, ago(70)),
  role('b-mis', 'MIS Executive', 24, { excel: 23, sql: 13, 'power bi': 10, accounting: 4 }, ago(3)),
  role('b-growth', 'Digital Marketing Executive', 22, { 'digital marketing': 21, seo: 14, 'graphic design': 9 }, ago(5)),
  role('b-ux', 'UI/UX Designer', 18, { 'ui/ux': 18, figma: 15, html: 4 }, ago(2)),
]

const job = (id) => { const b = sampleBriefs.find((x) => x.id === id); return { title: b.title, posts: b.base.n } }
const designer = { industry: 'imran' } // one person designs a career course
const signed = { industry: true }
const pt = (step, ...any) => ({ step, any })

export const sampleCourses = [
  {
    id: 'c-sales', kind: 'career', briefId: 'b-sales', job: job('b-sales'), title: 'Sales report for a grocery chain', skills: ['python', 'sql', 'pandas'],
    weeks: 8, start: ago(50), team: designer, signed, live: true, sample: true, sampleData: true, others: 21,
    milestones: [
      { title: 'Ask the right questions', deliverable: 'One page: the five questions a branch manager needs answered', proves: [] },
      { title: 'Clean the sales data', deliverable: 'A notebook that turns 12 messy monthly files into one clean table', proves: ['python', 'pandas'] },
      { title: 'Answer with SQL', deliverable: 'Five queries with results, with your classmate’s comments dealt with', proves: ['sql'] },
      { title: 'Hand over and defend', deliverable: 'The finished report, then a 10-minute live defence with one surprise change', proves: [] },
    ],
  },
  {
    id: 'c-shop', kind: 'career', briefId: 'b-shop', job: job('b-shop'), title: 'Online shopfront for a craft seller', skills: ['react', 'javascript', 'css'],
    weeks: 8, start: ago(68), team: designer, signed, live: true, sample: true, sampleData: true, others: 29, milestones: draftMilestones(['react', 'javascript', 'css']),
  },
  {
    id: 'c-force', kind: 'academic', title: 'বল: Force from first idea to full CQ', klass: 'Class 9–10', subject: 'Physics', chapter: 'Ch 3 · Force',
    weeks: 3, start: ago(22), team: { faculty: 'farhana' }, signed: {}, live: true, sample: true,
    plan: ['জড়তা ও বলের ধারণা', 'নিউটনের গতিসূত্র, F = ma', 'ভরবেগ ও ঘর্ষণ'],
    exam: {
      scheme: 'ssc26', place: 'centre', minutes: 30,
      short: [
        { q: 'জড়তা কাকে বলে?', marks: 1, model: 'বস্তু যে অবস্থায় আছে, সেই অবস্থা বজায় রাখতে চাওয়ার প্রবণতাই জড়তা।', rubric: [pt('Says a body keeps its state of rest or motion', 'অবস্থা বজায়', 'অবস্থায় থাকতে', 'keep its state')] },
        { q: 'বলের SI একক কী?', marks: 1, model: 'নিউটন (N)', rubric: [pt('Newton', 'নিউটন', 'newton')] },
        { q: 'ভরবেগ ও বলের সম্পর্ক লেখো।', marks: 2, model: 'বল হলো ভরবেগ পরিবর্তনের হার: F = Δp/Δt।', rubric: [pt('Says force is the rate of change of momentum', 'পরিবর্তনের হার', 'rate of change'), pt('Writes F = Δp/Δt', 'Δp/Δt', 'F=Δp/Δt', 'dp/dt')] },
      ],
      mcq: [
        { q: '১০ kg ভরের বস্তুর উপর 20 N বল প্রয়োগ করলে ত্বরণ কত?', options: ['0.5 m/s²', '2 m/s²', '200 m/s²', '10 m/s²'], answer: 1 },
        { q: 'বলের একক কোনটি?', options: ['জুল', 'ওয়াট', 'নিউটন', 'প্যাসকেল'], answer: 2 },
        { q: 'চলন্ত বাস হঠাৎ থামলে যাত্রীরা সামনে ঝুঁকে পড়ে কেন?', options: ['গতি জড়তা', 'স্থিতি জড়তা', 'ঘর্ষণ', 'অভিকর্ষ'], answer: 0 },
        { q: 'ভরবেগের রাশিমালা কোনটি?', options: ['m/v', 'ma', 'mgh', 'mv'], answer: 3 },
        { q: 'ক্রিয়া ও প্রতিক্রিয়া বল কোথায় কাজ করে?', options: ['একই বস্তুতে', 'দুটি ভিন্ন বস্তুতে', 'শুধু স্থির বস্তুতে', 'শুধু তরলে'], answer: 1 },
      ],
      cq: [cq],
    },
  },
]

// Used by "Fill with an example" in the course builder.
export const exampleAcademic = {
  title: 'সালোকসংশ্লেষণ: Photosynthesis', klass: 'Class 9–10', subject: 'Biology', chapter: 'Ch 4 · Bioenergetics', weeks: 2,
  plan: ['আলোক পর্যায়', 'অন্ধকার পর্যায় ও প্রভাবক'],
  exam: {
    scheme: 'ssc26', place: 'centre', minutes: 30,
    short: [
      { q: 'ক্লোরোফিল কোথায় থাকে?', marks: 1, model: 'ক্লোরোপ্লাস্টে।', rubric: [pt('Chloroplast', 'ক্লোরোপ্লাস্ট', 'chloroplast')] },
      { q: 'সালোকসংশ্লেষণের সমীকরণে কোন দুটি কাঁচামাল লাগে?', marks: 2, model: 'কার্বন ডাইঅক্সাইড (CO₂) ও পানি (H₂O)।', rubric: [pt('Carbon dioxide', 'CO₂', 'কার্বন ডাইঅক্সাইড', 'carbon dioxide'), pt('Water', 'পানি', 'H₂O', 'water')] },
    ],
    mcq: [
      { q: 'সালোকসংশ্লেষণে কোন গ্যাস নির্গত হয়?', options: ['CO₂', 'N₂', 'O₂', 'H₂'], answer: 2 },
      { q: 'সালোকসংশ্লেষণ কোথায় ঘটে?', options: ['মাইটোকন্ড্রিয়া', 'ক্লোরোপ্লাস্ট', 'নিউক্লিয়াস', 'রাইবোজোম'], answer: 1 },
      { q: 'অন্ধকার পর্যায়ে কী তৈরি হয়?', options: ['শর্করা', 'অক্সিজেন', 'পানি', 'নাইট্রোজেন'], answer: 0 },
      { q: 'কোন রঞ্জক আলো শোষণ করে?', options: ['হিমোগ্লোবিন', 'মেলানিন', 'ক্যারাটিন', 'ক্লোরোফিল'], answer: 3 },
      { q: 'কোনটি সালোকসংশ্লেষণের কাঁচামাল?', options: ['O₂', 'CO₂', 'গ্লুকোজ', 'ATP'], answer: 1 },
    ],
    cq: [{
      stem: 'রিমা দুটি টবের একটিকে রোদে ও অন্যটিকে অন্ধকার ঘরে রাখল। সাত দিন পর অন্ধকার ঘরের গাছটি ফ্যাকাশে ও দুর্বল হয়ে গেল।',
      parts: [
        { key: 'ক', marks: 1, level: 'জ্ঞান · Knowledge', q: 'সালোকসংশ্লেষণ কাকে বলে?', model: 'সবুজ উদ্ভিদ আলোর সাহায্যে CO₂ ও পানি থেকে শর্করা তৈরি করে; এ প্রক্রিয়াই সালোকসংশ্লেষণ।', rubric: [pt('Says plants make sugar (food) using light', 'শর্করা', 'খাদ্য', 'glucose')] },
        { key: 'খ', marks: 2, level: 'অনুধাবন · Comprehension', q: 'পাতা সবুজ দেখায় কেন?', model: 'পাতার ক্লোরোফিল সবুজ আলো শোষণ না করে প্রতিফলিত করে, তাই পাতা সবুজ দেখায়।', rubric: [pt('Names chlorophyll', 'ক্লোরোফিল', 'chlorophyll'), pt('Says green light is reflected', 'প্রতিফলিত', 'reflect')] },
        { key: 'গ', marks: 3, level: 'প্রয়োগ · Application', q: 'অন্ধকার ঘরের গাছটি দুর্বল হলো কেন? ব্যাখ্যা করো।', model: 'আলো ছাড়া আলোক পর্যায় ঘটে না। ফলে ATP তৈরি হয় নি এবং শর্করা উৎপাদন বন্ধ হয়ে গাছটি দুর্বল হয়েছে।', rubric: [pt('Says light was missing', 'আলো', 'light'), pt('Links it to ATP', 'ATP'), pt('Says sugar (food) production stopped', 'শর্করা', 'খাদ্য', 'glucose')] },
        { key: 'ঘ', marks: 4, level: 'উচ্চতর দক্ষতা · Higher ability', q: 'রোদের গাছটি প্রাণিকুলের জন্য কেন গুরুত্বপূর্ণ? বিশ্লেষণ করো।', model: 'রোদের গাছটি অক্সিজেন ছাড়ে, যা শ্বসনে লাগে। এটি CO₂ শোষণ করে বায়ুর ভারসাম্য রাখে। এর তৈরি খাদ্যের উপর প্রাণীরা নির্ভর করে। তাই গাছটি জীবজগৎ টিকিয়ে রাখে।', rubric: [pt('Gives oxygen', 'অক্সিজেন', 'O₂', 'oxygen'), pt('Takes in CO₂', 'CO₂', 'কার্বন'), pt('Is the source of food', 'খাদ্য', 'food'), pt('Draws a conclusion', 'তাই', 'সুতরাং', 'therefore')] },
      ],
    }],
  },
}

const ID_OF = { 'Imran Chowdhury': 'imran', 'Tania Akter': 'tania', 'Sajid Khan': 'sajid', 'Arif Hossain': 'arif' }
const work = (person, course, i, status, note, link, by, more) => ({ id: `${person}:${course}:${i}`, person, course, i, status, note, link, by, byId: ID_OF[by], at: ago(6), ...more })
const ex = (p, who = 'arif') => `https://example.com/${who}/${p}`
const [IMRAN, TANIA, SAJID] = ['Imran Chowdhury', 'Tania Akter', 'Sajid Khan']
export const sampleWork = [
  work('arif', 'c-shop', 0, 'approved', 'I spoke to a nakshi kantha seller and planned a shop with a product list, a cart and an order form that works on slow phones.', ex('plan'), SAJID),
  work('arif', 'c-shop', 1, 'approved', 'I built the product list and cart in React and JavaScript. 24 products load from one file, and the cart survives a page reload.', ex('shop-v1'), SAJID),
  work('arif', 'c-shop', 2, 'approved', 'My classmate asked for a Bangla price format and a smaller first load. I rewrote the CSS and cut the images from 3 MB to 400 KB.', ex('shop'), SAJID),
  work('arif', 'c-shop', 3, 'approved', 'In the demo I explain the cart bug that emptied orders on refresh, how I found it, and what I would change next time.', ex('demo'), IMRAN, { minutes: 22, defence: { passed: true, change: 'Add a “cash on delivery” choice to the order form' } }),
  work('arif', 'c-sales', 0, 'approved', 'I wrote five questions for a branch manager, starting with which products run out before Friday and which branches lose sales to it.', ex('questions'), TANIA),
  work('arif', 'c-sales', 1, 'approved', 'I joined 12 monthly files with Python and pandas, fixed 3 date formats and removed 418 duplicate rows.', ex('clean'), TANIA),
  work('arif', 'c-sales', 2, 'sent', 'I answered five questions with SQL joins and window functions. I also added a weekly view so the manager can see Thursday stock-outs.', ex('queries')),
  work('tania', 'c-sales', 0, 'approved', 'I asked two shop managers what they check every morning and turned their answers into five questions about stock and returns.', ex('questions', 'tania'), SAJID),
  work('tania', 'c-sales', 1, 'approved', 'I cleaned the 12 files in Python with pandas and wrote down every rule I used, so someone else can run it again.', ex('clean', 'tania'), SAJID),
  work('tania', 'c-sales', 2, 'approved', 'My SQL finds the ten products with the most returns in each branch and compares this year with last year.', ex('queries', 'tania'), 'Arif Hossain'),
  work('tania', 'c-sales', 3, 'sent', 'The report tells the manager which three branches need a Thursday delivery, what it would cost, and how sure I am of each number.', ex('report', 'tania')),
  work('sajid', 'c-sales', 1, 'sent', 'I loaded the files with pandas in Python, removed repeated rows and filled the missing branch names from the store list.', ex('clean', 'sajid')),
]

export const sampleAttempts = [{
  id: 'rafi:c-force', person: 'rafi', name: 'Rafi (sample student)', course: 'c-force', at: ago(1),
  answers: { mcq: [1, 2, 0, 1, 1], cq: [['যা বস্তুর গতির অবস্থার পরিবর্তন করে তাকে বল বলে।', 'ভারী জিনিস নিজের অবস্থা ধরে রাখতে চায়, তাই তাকে ঠেলে নড়াতে অনেক জোর লাগে, হালকা জিনিস সহজেই নড়ে যায় বলে কম জোর লাগে।', 'a = 20/5 = 4 m/s², F = ma = 1000 × 4 = 4000 N', 'মন্দন = 20/4 = 5 m/s², বল = 5000 N, যা 4000 N এর চেয়ে বেশি।']] },
  override: {}, final: false,
}]
