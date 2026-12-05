// Sample data for the prototype. Nothing here comes from a real student.

export const student = {
  name: 'Nusrat',
  fullName: 'Nusrat Jahan',
  klass: 'Class 10 · Science',
  school: 'Barishal Zilla School',
  streak: 12,
  plan: 'Family',
}

export const exams = [
  { label: 'Physics test', days: 6 },
  { label: 'SSC 2027', days: 74 },
]

// Unsplash stock photos (free licence). They load in `npm run dev`; the hosted preview falls back to a drawing.
export const photos = {
  study: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=900&q=70',
  group: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=70',
}

export const todayPlan = [
  { id: 1, subject: 'Physics', chapter: 'Ch 3 · Force', task: "Newton's 2nd law — CQ math", minutes: 8, questions: 6, weak: true },
  { id: 2, subject: 'Chemistry', chapter: 'Ch 4 · Periodic table', task: 'Groups & periods — MCQ', minutes: 6, questions: 10, weak: true },
  { id: 3, subject: 'Higher Math', chapter: 'Ch 2 · Algebra', task: 'Quadratic roots', minutes: 7, questions: 5, weak: false },
  { id: 4, subject: 'Bangla 2nd', chapter: 'সমাস', task: "Yesterday's 3 mistakes, new versions", minutes: 4, questions: 3, weak: false },
]

export const quiz = [
  { q: '১০ kg ভরের একটি বস্তুর উপর 20 N বল প্রয়োগ করলে ত্বরণ কত হবে?', options: ['0.5 m/s²', '2 m/s²', '200 m/s²', '10 m/s²'], answer: 1, topic: 'Physics · Force' },
  { q: 'পর্যায় সারণির কোন গ্রুপের মৌলগুলোকে নিষ্ক্রিয় গ্যাস বলা হয়?', options: ['গ্রুপ 1', 'গ্রুপ 2', 'গ্রুপ 17', 'গ্রুপ 18'], answer: 3, topic: 'Chemistry · Periodic table' },
  { q: 'x² − 5x + 6 = 0 সমীকরণের মূলদ্বয় কী?', options: ['2, 3', '−2, −3', '1, 6', '−1, −6'], answer: 0, topic: 'Higher Math · Algebra' },
  { q: 'সালোকসংশ্লেষণের সময় উদ্ভিদ কোন গ্যাস ত্যাগ করে?', options: ['CO₂', 'N₂', 'O₂', 'H₂'], answer: 2, topic: 'Biology · Photosynthesis' },
  { q: '"নীলকণ্ঠ" শব্দটি কোন সমাস?', options: ['দ্বন্দ্ব', 'বহুব্রীহি', 'তৎপুরুষ', 'দ্বিগু'], answer: 1, topic: 'Bangla 2nd · সমাস' },
]

export const seedChat = [
  { from: 'me', text: 'Newton er 2nd law diye toron ber korbo kivabe?' },
  {
    from: 'shikhi',
    hint: 'আগে সূত্রটা মনে করো: F = ma। প্রশ্নে কোনটা জানা আর কোনটা অজানা?',
    steps: ['জানা: F = 20 N, m = 10 kg', 'a = F ÷ m', 'a = 20 ÷ 10 = 2 m/s²'],
    source: 'NCTB পদার্থবিজ্ঞান, নবম–দশম, অধ্যায় ৩, পৃষ্ঠা ৫৬',
    checked: true,
  },
]

export const weekMinutes = [
  { day: 'Sat', min: 22 }, { day: 'Sun', min: 28 }, { day: 'Mon', min: 18 },
  { day: 'Tue', min: 25 }, { day: 'Wed', min: 31 }, { day: 'Thu', min: 12 }, { day: 'Fri', min: 26 },
]

export const mastery = [
  { subject: 'Physics', pct: 48, change: +9 },
  { subject: 'Chemistry', pct: 41, change: +6 },
  { subject: 'Higher Math', pct: 67, change: +4 },
  { subject: 'Biology', pct: 74, change: +2 },
  { subject: 'Bangla 2nd', pct: 58, change: +11 },
  { subject: 'English 2nd', pct: 63, change: -1 },
]

export const mistakes = [
  { topic: 'Physics · Force', note: 'Mixed up mass and weight units', when: 'Yesterday' },
  { topic: 'Chemistry · Periodic table', note: 'Group 17 vs 18 properties', when: 'Thu' },
  { topic: 'Bangla 2nd · সমাস', note: 'বহুব্রীহি vs কর্মধারয়', when: 'Wed' },
]

export const plans = [
  { name: 'Free', price: 'Tk 0', note: 'Quick check, 10 questions a day' },
  { name: 'Student', price: 'Tk 149', note: 'Full plan & Ask Shikhi. Tk 99 first month' },
  { name: 'Family', price: 'Tk 199', note: 'Adds this weekly WhatsApp report', current: true },
]

// Creative question (CQ): stem + parts ক–ঘ, 10 marks, as in SSC.
export const cq = {
  subject: 'Physics · Ch 3 · Force',
  stem: '১০০০ kg ভরের একটি গাড়ি স্থির অবস্থা থেকে যাত্রা শুরু করে 5 s-এ 20 m/s বেগ অর্জন করে। এরপর চালক ব্রেক চাপলে গাড়িটি 4 s-এ থেমে যায়।',
  source: 'NCTB পদার্থবিজ্ঞান, নবম–দশম, অধ্যায় ৩, পৃষ্ঠা ৫৪–৫৮',
  parts: [
    { key: 'ক', marks: 1, level: 'Knowledge', q: 'বল কাকে বলে?',
      rubric: [{ step: 'Says force changes, or tries to change, a body’s state of rest or motion', re: /অবস্থা|গতি|পরিবর্তন|change|motion/i }],
      model: 'যা কোনো বস্তুর স্থিতি বা গতির অবস্থার পরিবর্তন ঘটায় বা ঘটাতে চায়, তাকে বল বলে।' },
    { key: 'খ', marks: 2, level: 'Comprehension', q: 'ভারী বস্তুকে গতিশীল করা কঠিন কেন? ব্যাখ্যা করো।',
      rubric: [{ step: 'Names inertia (জড়তা)', re: /জড়তা|inertia/i }, { step: 'Links more mass (ভর) to more inertia', re: /ভর|mass/i }],
      model: 'বস্তুর ভর যত বেশি, তার জড়তা তত বেশি। স্থিতি জড়তার কারণে ভারী বস্তু গতিশীল হতে বেশি বাধা দেয়, তাই বেশি বল লাগে।' },
    { key: 'গ', marks: 3, level: 'Application', q: 'গাড়িটির উপর প্রযুক্ত বল নির্ণয় করো।', math: true,
      rubric: [
        { step: 'Writes a = (v − u) / t', re: /a\s*=|v\s*[-−]\s*u/i },
        { step: 'Finds a = 4 m/s²', re: /(^|\D)4\s*m/i },
        { step: 'Uses F = ma', re: /F\s*=\s*m\s*a/i },
        { step: 'Gets F = 4000 N', re: /4000/ },
      ],
      model: 'a = (20 − 0) ÷ 5 = 4 m/s²; F = ma = 1000 × 4 = 4000 N' },
    { key: 'ঘ', marks: 4, level: 'Higher ability', q: 'ব্রেক চাপার সময় মন্দন বল কি প্রথম বলের চেয়ে বেশি? গাণিতিক যুক্তি দাও।', math: true,
      rubric: [
        { step: 'Finds deceleration = 5 m/s²', re: /(^|\D)5\s*m/i },
        { step: 'Gets braking force = 5000 N', re: /5000/ },
        { step: 'Compares it with the first force, 4000 N', re: /4000/ },
        { step: 'States a conclusion (বেশি)', re: /বেশি|greater|more|>/i },
      ],
      model: 'মন্দন = (0 − 20) ÷ 4 = −5 m/s²; বল = 1000 × 5 = 5000 N। 5000 N > 4000 N, তাই মন্দন বল বেশি।' },
  ],
  sample: [
    'যা কোনো বস্তুর গতির অবস্থার পরিবর্তন করে তাকে বল বলে।',
    'ভারী বস্তুর জড়তা বেশি, তাই নড়াতে কষ্ট হয়।',
    'a = (v-u)/t = 20/5 = 4 m/s². F = ma = 1000 × 4 = 4000 N',
    'মন্দন = 20/4 = 5 m/s². বল = 1000 × 5 = 5000 N, তাই বেশি।',
  ],
}
