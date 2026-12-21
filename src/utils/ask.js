// Ask Shikhi: an on-device AI (multilingual-e5-small, the meaning checker's model) finds the teacher-written note
// closest in meaning to the student's question, in Bangla, Banglish or English. It never invents an answer:
// a weak match goes to a teacher. Without the model download it falls back to matching words, and says so.
import { embed } from './meaning.js'

// SAMPLE notes, written for the demo. shortcut: 8 notes, replace with teacher-checked notes for every NCTB chapter.
export const NOTES = [
  { id: 'newton2', words: 'newton force mass acceleration toron বল ভর ত্বরণ নিউটন', asks: ['Newton er 2nd law diye toron ber korbo kivabe?', 'F = ma formula', 'নিউটনের দ্বিতীয় সূত্র দিয়ে ত্বরণ কীভাবে বের করব?', 'How do I find acceleration from force and mass?'],
    hint: 'আগে সূত্রটা মনে করো: F = ma। প্রশ্নে কোনটা জানা আর কোনটা অজানা?', steps: ['জানা: F = 20 N, m = 10 kg', 'a = F ÷ m', 'a = 20 ÷ 10 = 2 m/s²'], source: 'NCTB পদার্থবিজ্ঞান, নবম–দশম, অধ্যায় ৩' },
  { id: 'inertia', words: 'inertia jorota জড়তা বাস ব্রেক ঝুঁকে', asks: ['জড়তা কাকে বলে?', 'jorota ki?', 'What is inertia?', 'বাস হঠাৎ থামলে আমরা সামনে ঝুঁকে পড়ি কেন?'],
    hint: 'বস্তু নিজের অবস্থা বদলাতে চায় না। থামলে থেমে থাকতে চায়, চললে চলতে।', steps: ['বাস থামে, কিন্তু শরীরের ওপরের অংশ চলতেই চায়', 'তাই আমরা সামনে ঝুঁকি', 'এটাই গতি জড়তা'], source: 'NCTB পদার্থবিজ্ঞান, নবম–দশম, অধ্যায় ৩' },
  { id: 'group18', words: 'noble gas group nishkriyo নিষ্ক্রিয় গ্যাস গ্রুপ পর্যায়', asks: ['periodic table group 18 keno nishkriyo?', 'পর্যায় সারণির ১৮ নম্বর গ্রুপ নিষ্ক্রিয় কেন?', 'Why are noble gases unreactive?'],
    hint: 'পর্যায় সারণির শেষ কলামটার কথা ভাবো। ওদের বাইরের শেলে কয়টা ইলেকট্রন?', steps: ['গ্রুপ ১৮-এর বাইরের শেল পূর্ণ', 'তাই এরা ইলেকট্রন নেয়ও না, দেয়ও না', 'উত্তর: এরা নিষ্ক্রিয় গ্যাস'], source: 'NCTB রসায়ন, নবম–দশম, অধ্যায় ৪' },
  { id: 'mole', words: 'mole mol মোল অণু কণা avogadro অ্যাভোগাড্রো', asks: ['মোল কাকে বলে?', 'mol ki jinis?', 'What is a mole in chemistry?', '১ মোল পানিতে কত অণু?'],
    hint: 'মোল হলো গোনার একক, যেমন ডজন। কতগুলো কণা মিলে এক মোল?', steps: ['১ মোল = ৬.০২ × ১০²³ টি কণা', '১ মোল পানি = ১৮ গ্রাম', 'তাই ১৮ গ্রাম পানিতে ৬.০২ × ১০²³ টি অণু'], source: 'NCTB রসায়ন, নবম–দশম, অধ্যায় ৬' },
  { id: 'photosynthesis', words: 'photosynthesis gach plant উদ্ভিদ গাছ খাদ্য পাতা সালোকসংশ্লেষণ ক্লোরোফিল', asks: ['সালোকসংশ্লেষণ কী?', 'উদ্ভিদ কীভাবে খাদ্য তৈরি করে?', 'gach khabar banay kivabe?', 'What is photosynthesis?', 'সালোকসংশ্লেষণে কী কী লাগে?'],
    hint: 'পাতা আলো ধরে খাবার বানায়। কোন তিনটা জিনিস লাগে ভাবো।', steps: ['লাগে: আলো, পানি, কার্বন ডাই-অক্সাইড', 'ক্লোরোফিল আলো শোষণ করে', 'তৈরি হয় গ্লুকোজ, বের হয় অক্সিজেন'], source: 'NCTB জীববিজ্ঞান, নবম–দশম, অধ্যায় ৪' },
  { id: 'pythagoras', words: 'pythagoras hypotenuse otibhuj triangle অতিভুজ ত্রিভুজ সমকোণী পিথাগোরাস', asks: ['পিথাগোরাসের উপপাদ্য কী?', 'pythagoras theorem diye otibhuj ber korbo kivabe?', 'How do I find the hypotenuse?'],
    hint: 'সমকোণী ত্রিভুজে সবচেয়ে বড় বাহুটা কোনটা?', steps: ['অতিভুজ² = লম্ব² + ভূমি²', 'লম্ব ৩, ভূমি ৪ হলে: ৯ + ১৬ = ২৫', 'অতিভুজ = ৫'], source: 'NCTB গণিত, নবম–দশম, অধ্যায় ১৪' },
  { id: 'binary', words: 'binary decimal বাইনারি দশমিক', asks: ['দশমিক থেকে বাইনারি কীভাবে করব?', 'decimal to binary convert kori kivabe?', 'How to convert 13 to binary?'],
    hint: 'সংখ্যাটাকে বারবার ২ দিয়ে ভাগ করো আর ভাগশেষ লিখে রাখো।', steps: ['১৩ ÷ ২ = ৬, ভাগশেষ ১; ৬ ÷ ২ = ৩, ভাগশেষ ০', '৩ ÷ ২ = ১, ভাগশেষ ১; ১ ÷ ২ = ০, ভাগশেষ ১', 'নিচ থেকে ওপরে পড়ো: ১১০১'], source: 'NCTB তথ্য ও যোগাযোগ প্রযুক্তি, নবম–দশম, অধ্যায় ৩' },
  { id: 'cq', words: 'cq creative marks সৃজনশীল নম্বর উদ্দীপক', asks: ['সৃজনশীল প্রশ্নে পুরো নম্বর পাব কীভাবে?', 'CQ te full marks pabo kivabe?', 'How do I get full marks in CQ?'],
    hint: 'ক, খ, গ, ঘ — চারটা অংশ চারটা আলাদা দক্ষতা চায়।', steps: ['ক: জ্ঞান, এক লাইনে সংজ্ঞা', 'খ: অনুধাবন, নিজের ভাষায় ব্যাখ্যা', 'গ ও ঘ: উদ্দীপক থেকে তথ্য নিয়ে প্রয়োগ ও বিশ্লেষণ'], source: 'NCTB সৃজনশীল প্রশ্নের নির্দেশিকা' },
]

// The AI's similarity plus a bonus when a topic word appears. shortcut: weights set on 8 sample notes and 11 test questions; tune on real student questions
export const AI = { sure: 0.85, alone: 0.93, wordBonus: 0.06 } // with a topic word: 0.85; on meaning alone: 0.93

const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0)
// Best note for a question vector: the highest similarity to any of a note's sample questions.
const words = (t) => new Set(t.toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter((w) => w.length > 2))
const topic = (text, note) => { const q = words(text); return note.words.split(' ').some((w) => [...q].some((x) => x.startsWith(w.toLowerCase()))) }
export function rank(q, noteVecs, text = '') {
  return noteVecs.map((vs, i) => { const on = topic(text, NOTES[i]); return { i, on, score: Math.max(...vs.map((v) => dot(q, v))) + (on ? AI.wordBonus : 0) } }).sort((a, b) => b.score - a.score)[0]
}
// Fallback without the model: share of the question's words found in a note's sample questions.
export function wordMatch(text, notes = NOTES) {
  const q = words(text)
  if (!q.size) return null
  return notes.map((n, i) => ({ i, score: [...q].filter((w) => n.asks.some((a) => words(a).has(w))).length / q.size })).sort((a, b) => b.score - a.score)[0]
}

let noteVecs
export async function answer(text) {
  const vecs = await embed([text, ...(noteVecs ? [] : NOTES.flatMap((n) => n.asks))])
  if (!vecs) { // model not downloaded
    const m = wordMatch(text)
    return m && m.score >= 0.5 ? { ...NOTES[m.i], how: 'words' } : { unsure: true, how: 'words' }
  }
  if (!noteVecs) { let k = 1; noteVecs = NOTES.map((n) => n.asks.map(() => vecs[k++])) }
  const best = rank(vecs[0], noteVecs, text)
  return best.score >= (best.on ? AI.sure : AI.alone) ? { ...NOTES[best.i], how: 'ai', score: best.score } : { unsure: true, how: 'ai' }
}
