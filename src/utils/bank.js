import { syllabus } from './syllabus.js'
import { syllabusHSC, institutions } from './syllabus-hsc.js'

export { institutions }

// SSC practice question bank, own-rules tests, XP and the weekly league.
// Questions are written for Shikhi (not copied from any board paper or other app); each has an explanation.
// shortcut: the bank is built in code (27 written + chapter facts + worked sums), upgrade to a server table teachers can add to.
const Q = (subject, chapter, q, options, answer, why) => ({ subject, chapter, q, options, answer, why })

const written = [
  Q('Physics', 'বল', '১০ kg ভরের একটি বস্তুর উপর 20 N বল প্রয়োগ করলে ত্বরণ কত হবে?', ['0.5 m/s²', '2 m/s²', '200 m/s²', '10 m/s²'], 1, 'F = ma, তাই a = F ÷ m = 20 ÷ 10 = 2 m/s²।'),
  Q('Physics', 'বল', 'বলের SI একক কোনটি?', ['জুল', 'নিউটন', 'ওয়াট', 'প্যাসকেল'], 1, '1 N = 1 kg·m/s²। জুল শক্তির, ওয়াট ক্ষমতার, প্যাসকেল চাপের একক।'),
  Q('Physics', 'বল', 'নিউটনের কোন সূত্র থেকে জড়তার ধারণা পাওয়া যায়?', ['প্রথম সূত্র', 'দ্বিতীয় সূত্র', 'তৃতীয় সূত্র', 'মহাকর্ষ সূত্র'], 0, 'প্রথম সূত্র: বাইরে থেকে বল না দিলে স্থির বস্তু স্থির আর চলমান বস্তু সমবেগে চলতে থাকে। এই ধর্মই জড়তা।'),
  Q('Physics', 'বল', 'ভরবেগের একক কোনটি?', ['kg·m/s', 'kg·m/s²', 'N/m', 'J·s'], 0, 'ভরবেগ = ভর × বেগ, তাই একক kg × m/s = kg·m/s।'),
  Q('Physics', 'বল', '2 kg ভরের একটি বস্তু 5 m/s বেগে চললে এর ভরবেগ কত?', ['2.5 kg·m/s', '7 kg·m/s', '10 kg·m/s', '25 kg·m/s'], 2, 'p = mv = 2 × 5 = 10 kg·m/s।'),
  Q('Chemistry', 'পর্যায় সারণি', 'পর্যায় সারণির কোন গ্রুপের মৌলগুলোকে নিষ্ক্রিয় গ্যাস বলা হয়?', ['গ্রুপ 1', 'গ্রুপ 2', 'গ্রুপ 17', 'গ্রুপ 18'], 3, 'গ্রুপ 18-এর মৌলগুলোর শেষ শক্তিস্তর পূর্ণ, তাই এরা সহজে বিক্রিয়া করে না।'),
  Q('Chemistry', 'পর্যায় সারণি', 'পর্যায় সারণিতে মোট কয়টি পর্যায় আছে?', ['7', '8', '9', '18'], 0, 'আধুনিক পর্যায় সারণিতে 7টি পর্যায় (সারি) আর 18টি গ্রুপ (কলাম)।'),
  Q('Chemistry', 'পর্যায় সারণি', 'ক্ষার ধাতুগুলো কোন গ্রুপে থাকে?', ['গ্রুপ 1', 'গ্রুপ 2', 'গ্রুপ 13', 'গ্রুপ 17'], 0, 'Li, Na, K-এর মতো ক্ষার ধাতুর শেষ স্তরে 1টি ইলেকট্রন, তাই এরা গ্রুপ 1-এ।'),
  Q('Chemistry', 'পর্যায় সারণি', 'হ্যালোজেনগুলো কোন গ্রুপের মৌল?', ['গ্রুপ 2', 'গ্রুপ 16', 'গ্রুপ 17', 'গ্রুপ 18'], 2, 'F, Cl, Br, I-এর শেষ স্তরে 7টি ইলেকট্রন: গ্রুপ 17।'),
  Q('Chemistry', 'পর্যায় সারণি', 'সোডিয়ামের (Na) পারমাণবিক সংখ্যা কত?', ['10', '11', '12', '23'], 1, 'Na-এর পারমাণবিক সংখ্যা 11; 23 হলো এর ভরসংখ্যা।'),
  Q('Higher Math', 'সমীকরণ', 'x² − 5x + 6 = 0 সমীকরণের মূলদ্বয় কী?', ['2, 3', '−2, −3', '1, 6', '−1, −6'], 0, '(x − 2)(x − 3) = 0, তাই x = 2 অথবা 3।'),
  Q('Higher Math', 'সমীকরণ', 'x² − 9 = 0 হলে x-এর মান কত?', ['3', '−3', '±3', '9'], 2, 'x² = 9, তাই x = 3 অথবা −3।'),
  Q('Higher Math', 'বীজগাণিতিক রাশি', '(a + b)² এর বিস্তার কোনটি?', ['a² + b²', 'a² + 2ab + b²', 'a² − 2ab + b²', '2a + 2b'], 1, '(a + b)(a + b) = a² + ab + ab + b² = a² + 2ab + b²।'),
  Q('Higher Math', 'সমীকরণ', 'x² + 4x + 4 = 0 সমীকরণের মূল কোনটি?', ['2', '−2', '±2', '4'], 1, 'x² + 4x + 4 = (x + 2)², তাই দুটো মূলই −2।'),
  Q('Biology', 'জীবনীশক্তি', 'সালোকসংশ্লেষণের সময় উদ্ভিদ কোন গ্যাস ত্যাগ করে?', ['CO₂', 'N₂', 'O₂', 'H₂'], 2, 'উদ্ভিদ CO₂ ও পানি নিয়ে আলোর সাহায্যে খাদ্য তৈরি করে এবং O₂ ছাড়ে।'),
  Q('Biology', 'জীবনীশক্তি', 'সালোকসংশ্লেষণ কোষের কোন অঙ্গাণুতে ঘটে?', ['মাইটোকন্ড্রিয়া', 'ক্লোরোপ্লাস্ট', 'রাইবোজোম', 'নিউক্লিয়াস'], 1, 'ক্লোরোপ্লাস্টে থাকা ক্লোরোফিল আলো শোষণ করে।'),
  Q('Biology', 'জীবনীশক্তি', 'কোষের শক্তিঘর বলা হয় কোনটিকে?', ['গলগি বস্তু', 'রাইবোজোম', 'মাইটোকন্ড্রিয়া', 'লাইসোজোম'], 2, 'শ্বসনের বেশিরভাগ ধাপ মাইটোকন্ড্রিয়াতে ঘটে আর সেখানে ATP তৈরি হয়।'),
  Q('Biology', 'জীবনীশক্তি', 'সবাত শ্বসনে গ্লুকোজ ভেঙে কোন গ্যাস উৎপন্ন হয়?', ['O₂', 'CO₂', 'N₂', 'H₂'], 1, 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + শক্তি।'),
  Q('Biology', 'জীবনীশক্তি', 'ATP-এর পূর্ণরূপ কোনটি?', ['অ্যাডিনোসিন ট্রাইফসফেট', 'অ্যাডিনোসিন ডাইফসফেট', 'অ্যামাইনো ট্রাইফসফেট', 'অ্যাসিটাইল ট্রাইফসফেট'], 0, 'Adenosine triphosphate: তিনটি ফসফেট গ্রুপ, কোষের শক্তির মুদ্রা।'),
  Q('Bangla 2nd', 'সমাস', '"নীলকণ্ঠ" শব্দটি কোন সমাস?', ['দ্বন্দ্ব', 'বহুব্রীহি', 'তৎপুরুষ', 'দ্বিগু'], 1, 'নীল কণ্ঠ যার: অন্য কাউকে (শিব) বোঝায়, তাই বহুব্রীহি।'),
  Q('Bangla 2nd', 'সমাস', '"মা-বাবা" কোন সমাস?', ['দ্বন্দ্ব', 'দ্বিগু', 'কর্মধারয়', 'অব্যয়ীভাব'], 0, 'মা ও বাবা: দুই পদের অর্থই সমান প্রধান, তাই দ্বন্দ্ব।'),
  Q('Bangla 2nd', 'সমাস', '"ত্রিভুজ" কোন সমাস?', ['বহুব্রীহি', 'দ্বিগু', 'দ্বন্দ্ব', 'তৎপুরুষ'], 1, 'তিন ভুজের সমাহার: সংখ্যাবাচক শব্দ আগে, তাই দ্বিগু।'),
  Q('Bangla 2nd', 'সমাস', '"সিংহাসন" কোন সমাস?', ['দ্বন্দ্ব', 'বহুব্রীহি', 'মধ্যপদলোপী কর্মধারয়', 'দ্বিগু'], 2, 'সিংহ চিহ্নিত আসন: মাঝের পদ "চিহ্নিত" লোপ পেয়েছে।'),
  Q('English 2nd', 'Tense', 'He ___ to school every day.', ['go', 'goes', 'went', 'going'], 1, 'Habit in the present simple; third person singular takes -es: goes.'),
  Q('English 2nd', 'Conditionals', 'If I were a bird, I ___ fly.', ['will', 'would', 'can', 'shall'], 1, 'An unreal present condition (were) takes would + verb.'),
  Q('English 2nd', 'Articles', 'He is ___ honest man.', ['a', 'an', 'the', 'no article'], 1, '"Honest" starts with a vowel sound (the h is silent), so: an.'),
  Q('English 2nd', 'Prepositions', 'She has been reading ___ morning.', ['for', 'since', 'from', 'at'], 1, 'Since + a point in time (morning); for + a length of time (two hours).'),
].map((q) => ({ ...q, by: 'Shikhi' }))

// Facts become MCQs. Distractors: other answers from the same subject, never one with the same number in it
// (so "1" and "এক (1)" can't both appear), picked and placed the same way every time so ids and answers stay put.
const BN = '০১২৩৪৫৬৭৮৯'
const core = (s) => { const c = s.replace(/[০-৯]/g, (d) => BN.indexOf(d)).replace(/[^0-9./,±−-]/g, ''); return /\d/.test(c) && !/[a-z]/i.test(s) ? c : '' }
const fromFact = (subject, chapter, [q, a, ...own], pool, seed) => {
  const others = own.length ? own : pool.filter((x) => x !== a && (!core(a) || core(x) !== core(a)))
  const picked = own.length ? own : [0, 1, 2].map((k) => others[(seed * 7 + k * 5) % others.length]).filter((x, i, l) => l.indexOf(x) === i)
  for (let k = 0; picked.length < 3; k++) if (!picked.includes(others[k])) picked.push(others[k])
  const at = seed % 4, options = [...picked]
  options.splice(at, 0, a)
  return { subject, chapter, q, options, answer: at, why: `সঠিক উত্তর: ${a}। "${chapter}" অধ্যায়ের মূল তথ্য, পাঠ্যবইয়ে আবার দেখে নাও।`, sample: true }
}

// Worked numeric questions: the answer is computed, the wrong options are common slips (×2, ÷2, off by some).
const num = (subject, chapter, q, ans, unit, how, seed) => {
  const wrong = [ans * 2, ans / 2, ans + Math.max(1, Math.round(ans / 4)), ans + 1].filter((x, i, l) => x !== ans && l.indexOf(x) === i).slice(0, 3)
  const at = seed % 4, options = wrong.map((x) => `${x} ${unit}`.trim())
  options.splice(at, 0, `${ans} ${unit}`.trim())
  return { subject, chapter, q, options, answer: at, why: how, sample: true }
}
const worked = [
  ...[[100, 20], [150, 30], [240, 40]].map(([d, t], i) => ['Physics', 'গতি', `একটি সাইকেল ${t} s-এ ${d} m পথ গেলে গড় দ্রুতি কত?`, d / t, 'm/s', `দ্রুতি = দূরত্ব ÷ সময় = ${d} ÷ ${t} = ${d / t} m/s।`, i]),
  ...[[5, 4], [8, 3], [12, 2]].map(([m, a], i) => ['Physics', 'বল', `${m} kg ভরের বস্তুতে ${a} m/s² ত্বরণ দিতে কত বল লাগবে?`, m * a, 'N', `F = ma = ${m} × ${a} = ${m * a} N।`, i + 1]),
  ...[[10, 5], [20, 3], [15, 4]].map(([f, s], i) => ['Physics', 'কাজ, ক্ষমতা ও শক্তি', `${f} N বলে বস্তু বলের দিকে ${s} m সরলে কাজ কত?`, f * s, 'J', `W = Fs = ${f} × ${s} = ${f * s} J।`, i + 2]),
  ...[[100, 2], [300, 3], [500, 5]].map(([f, a], i) => ['Physics', 'পদার্থের অবস্থা ও চাপ', `${a} m² ক্ষেত্রফলে ${f} N বল লম্বভাবে পড়লে চাপ কত?`, f / a, 'Pa', `P = F ÷ A = ${f} ÷ ${a} = ${f / a} Pa।`, i + 3]),
  ...[[2, 5], [3, 4], [6, 10]].map(([c, r], i) => ['Physics', 'চল বিদ্যুৎ', `${r} Ω রোধের মধ্য দিয়ে ${c} A প্রবাহ চললে বিভব পার্থক্য কত?`, c * r, 'V', `V = IR = ${c} × ${r} = ${c * r} V।`, i]),
  ...[2, 3, 5].map((n, i) => ['Chemistry', 'মোলের ধারণা ও রাসায়নিক গণনা', `${n} মোল পানির ভর কত?`, n * 18, 'g', `H₂O-এর মোলার ভর 18 g, তাই ${n} × 18 = ${n * 18} g।`, i + 1]),
  ...[[6, 8], [5, 12], [8, 15]].map(([a, b], i) => ['Higher Math', 'স্থানাঙ্ক জ্যামিতি', `(0, 0) ও (${a}, ${b}) বিন্দুর দূরত্ব কত?`, Math.hypot(a, b), 'একক', `দূরত্ব = √(${a}² + ${b}²) = √${a * a + b * b} = ${Math.hypot(a, b)} একক।`, i + 2]),
  ...[[3, 2, 14], [5, 1, 26], [4, 3, 23]].map(([a, b, c], i) => ['General Math', 'এক চলকবিশিষ্ট সমীকরণ', `${a}x + ${b} = ${c} হলে x = ?`, (c - b) / a, '', `${a}x = ${c} − ${b} = ${c - b}, তাই x = ${c - b} ÷ ${a} = ${(c - b) / a}।`, i + 3]),
  ...[5, 20, 50].map((n, i) => ['General Math', 'সসীম ধারা', `1 + 2 + 3 + … + ${n} = ?`, (n * (n + 1)) / 2, '', `n(n + 1)/2 = ${n} × ${n + 1} ÷ 2 = ${(n * (n + 1)) / 2}।`, i]),
  ...[[8, 5], [12, 7], [15, 10]].map(([l, w], i) => ['General Math', 'পরিমিতি', `${l} m দৈর্ঘ্য ও ${w} m প্রস্থের আয়তক্ষেত্রের ক্ষেত্রফল কত?`, l * w, 'm²', `ক্ষেত্রফল = দৈর্ঘ্য × প্রস্থ = ${l} × ${w} = ${l * w} m²।`, i + 1]),
  ...[[2, 3], [4, 5], [10, 2]].map(([m, v], i) => ['HSC Physics 1st', 'কাজ, শক্তি ও ক্ষমতা', `${m} kg ভরের বস্তু ${v} m/s বেগে চললে গতিশক্তি কত?`, (m * v * v) / 2, 'J', `Eₖ = ½mv² = ½ × ${m} × ${v}² = ${(m * v * v) / 2} J।`, i]),
  ...[[220, 2], [12, 3], [5, 4]].map(([v, c], i) => ['HSC Physics 2nd', 'চল তড়িৎ', `${v} V বিভবে ${c} A প্রবাহ চললে ক্ষমতা কত?`, v * c, 'W', `P = VI = ${v} × ${c} = ${v * c} W।`, i + 1]),
  ...[6, 8, 10].map((n, i) => ['HSC Higher Math 1st', 'বিন্যাস ও সমাবেশ', `${n} জন থেকে 2 জনের কমিটি কত ভাবে বাছাই করা যায়?`, (n * (n - 1)) / 2, '', `ⁿC₂ = ${n} × ${n - 1} ÷ 2 = ${(n * (n - 1)) / 2}।`, i + 2]),
  ...[3, 5, 7].map((a, i) => ['HSC Higher Math 1st', 'অন্তরীকরণ', `f(x) = x² হলে f′(${a}) = ?`, 2 * a, '', `f′(x) = 2x, তাই f′(${a}) = 2 × ${a} = ${2 * a}।`, i + 3]),
  ...[20, 80, 120].map((g, i) => ['HSC Chemistry 2nd', 'পরিমাণগত রসায়ন', `${g} g NaOH-এ কত মোল NaOH আছে?`, g / 40, 'mol', `NaOH-এর মোলার ভর 40 g, তাই ${g} ÷ 40 = ${g / 40} mol।`, i]),
].map((w) => num(...w))

// "Which chapter is this from?": the options are chapter names of the same book, so the answer is right by construction.
const finder = (subject, chapter, q, others, seed) => {
  const at = seed % 4, options = [0, 1, 2].map((k) => others[(seed + k * 3) % others.length]).filter((x, i, l) => l.indexOf(x) === i)
  for (let k = 0; options.length < 3; k++) if (!options.includes(others[k])) options.push(others[k])
  options.splice(at, 0, chapter)
  return { subject, chapter, q: `“${q}” প্রশ্নটি কোন অধ্যায়ের?`, options, answer: at, why: `এটি "${chapter}" অধ্যায়ের প্রশ্ন। কোন অধ্যায়ে কী আছে জানলে রিভিশন সহজ হয়।`, sample: true }
}

// Books: subject → chapters (numbered) → questions. Every question gets a stable id: subject.chapter.position.
const all = [...syllabus.map((s) => ({ ...s, level: 'SSC', family: s.name })), ...syllabusHSC.map((s) => ({ ...s, level: 'HSC' }))]
// Wrong options come from the whole subject family (SSC + HSC papers), so small papers still have enough.
const poolOf = (family) => [...new Set(all.filter((s) => s.family === family).flatMap((s) => s.chapters.flatMap(([, ...facts]) => facts.filter((f) => f.length === 2).map((f) => f[1]))))]
export const books = all.map((s) => {
  const pool = poolOf(s.family)
  let seed = 0
  const chapters = s.chapters.map(([name, ...facts], c) => {
    const qs = [
      ...written.filter((q) => q.subject === s.name && q.chapter === name),
      ...facts.map((f) => fromFact(s.name, name, f, pool, seed++)),
      ...worked.filter((q) => q.subject === s.name && q.chapter === name),
      ...(facts.length && s.chapters.length >= 4 ? [finder(s.name, name, facts[0][0], s.chapters.map(([x]) => x).filter((x) => x !== name), c)] : []),
    ].map((q, k) => ({ id: `${s.id}.${c + 1}.${k + 1}`, ...q }))
    return { n: c + 1, name, questions: qs }
  })
  return { ...s, chapters, count: chapters.reduce((n, c) => n + c.questions.length, 0) }
})
export const bank = books.flatMap((b) => b.chapters.flatMap((c) => c.questions))

export const subjects = books.map((b) => b.name)
export const chaptersOf = (subs) => [...new Set(bank.filter((q) => !subs.length || subs.includes(q.subject)).map((q) => q.chapter))]

// Questions for a test you set yourself: only the subjects and chapters picked (none picked = all), at most n, shuffled.
export function pickTest({ subjects: subs = [], chapters = [], n = 10 }, random = Math.random) {
  const pool = bank.filter((q) => (!subs.length || subs.includes(q.subject)) && (!chapters.length || chapters.includes(q.chapter)))
  const a = [...pool]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a.slice(0, n)
}

// MCQ score with the board rule of 1 mark each; "negative" takes 0.25 off per wrong answer (a skipped one costs nothing).
export function scoreTest(questions, answers, negative = false) {
  let right = 0, wrong = 0
  questions.forEach((q, i) => { if (answers[i] == null) return; answers[i] === q.answer ? right++ : wrong++ })
  return { right, wrong, skipped: questions.length - right - wrong, marks: Math.max(0, right - (negative ? wrong * 0.25 : 0)) }
}

// XP: 10 for each right answer, 20 more for finishing.
export const xpFor = (right, finished = true) => right * 10 + (finished ? 20 : 0)

// The weekly league. Classmates are SAMPLE people until the league runs on the server.
// shortcut: classmates' XP is fixed sample data, upgrade when practice results are saved on the server.
export const classmates = [['Tania', 420, 'sample'], ['Rafi', 360, 'sample'], ['Sabbir', 240, 'sample'], ['Mim', 210, 'sample'], ['Ayon', 150, 'sample'], ['Jui', 90, 'sample']]
export function league(name, xp) {
  return [...classmates.map(([n, x]) => ({ name: n, xp: x, sample: true })), { name, xp, me: true }]
    .sort((a, b) => b.xp - a.xp || (a.me ? -1 : 1))
    .map((r, i) => ({ ...r, rank: i + 1 }))
}
