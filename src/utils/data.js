// Sample data for the prototype. Nothing here comes from a real student.

export const student = {
  name: 'Nusrat',
  fullName: 'Nusrat Jahan',
  klass: 'Class 10 · Science',
  age: 15,
  school: 'Barishal Zilla School',
  streak: 12,
  freezes: 2,
  parentConsent: false,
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
  // Kyle Gregory Devaras on Unsplash (Unsplash License): https://unsplash.com/photos/6RTM8EsD1T8
  writing: 'https://images.unsplash.com/photo-1514369118554-e20d93546b30?auto=format&fit=crop&w=1100&h=760&q=70',
}

export const todayPlan = [
  { id: 1, subject: 'Physics', chapter: 'Ch 3 · Force', task: "Newton's 2nd law — CQ math", minutes: 8, questions: 6, weak: true },
  { id: 2, subject: 'Chemistry', chapter: 'Ch 4 · Periodic table', task: 'Groups & periods — MCQ', minutes: 6, questions: 10, weak: true },
  { id: 3, subject: 'Higher Math', chapter: 'Ch 2 · Algebra', task: 'Quadratic roots', minutes: 7, questions: 5, weak: false },
  { id: 4, subject: 'Bangla 2nd', chapter: 'সমাস', task: "Yesterday's 3 mistakes, new versions", minutes: 4, questions: 3, weak: false },
]

export const quiz = [
  { q: '১০ kg ভরের একটি বস্তুর উপর 20 N বল প্রয়োগ করলে ত্বরণ কত হবে?', options: ['0.5 m/s²', '2 m/s²', '200 m/s²', '10 m/s²'], answer: 1, topic: 'Physics · Force', hint: 'F = ma থেকে a = F ÷ m। এখন মান বসাও।' },
  { q: 'পর্যায় সারণির কোন গ্রুপের মৌলগুলোকে নিষ্ক্রিয় গ্যাস বলা হয়?', options: ['গ্রুপ 1', 'গ্রুপ 2', 'গ্রুপ 17', 'গ্রুপ 18'], answer: 3, topic: 'Chemistry · Periodic table', hint: 'গ্রুপ 18-এর মৌলগুলোর বাইরের শেল পূর্ণ। এরা কি সহজে বিক্রিয়া করে?' },
  { q: 'x² − 5x + 6 = 0 সমীকরণের মূলদ্বয় কী?', options: ['2, 3', '−2, −3', '1, 6', '−1, −6'], answer: 0, topic: 'Higher Math · Algebra', hint: 'দুটো সংখ্যা খোঁজো যাদের যোগফল 5 আর গুণফল 6।' },
  { q: 'সালোকসংশ্লেষণের সময় উদ্ভিদ কোন গ্যাস ত্যাগ করে?', options: ['CO₂', 'N₂', 'O₂', 'H₂'], answer: 2, topic: 'Biology · Photosynthesis', hint: 'উদ্ভিদ CO₂ নেয়। তাহলে কী ছাড়ে?' },
  { q: '"নীলকণ্ঠ" শব্দটি কোন সমাস?', options: ['দ্বন্দ্ব', 'বহুব্রীহি', 'তৎপুরুষ', 'দ্বিগু'], answer: 1, topic: 'Bangla 2nd · সমাস', hint: 'নীল কণ্ঠ যার — এখানে অর্থটা কার কথা বলছে?' },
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
      rubric: [{ step: 'Says force changes, or tries to change, a body’s state of rest or motion', any: ['পরিবর্তন', 'change'],
        means: ['যা বস্তুর স্থিতি বা গতির অবস্থার পরিবর্তন ঘটায় বা ঘটাতে চায়'], wrong: ['বল একটি ভেক্টর রাশি', 'ফুটবল একটি গোল জিনিস', 'বল মাপার যন্ত্র নিউটন মিটার'] }],
      model: 'যা কোনো বস্তুর স্থিতি বা গতির অবস্থার পরিবর্তন ঘটায় বা ঘটাতে চায়, তাকে বল বলে।' },
    { key: 'খ', marks: 2, level: 'Comprehension', q: 'ভারী বস্তুকে গতিশীল করা কঠিন কেন? ব্যাখ্যা করো।',
      rubric: [
        { step: 'Names inertia (জড়তা)', any: ['জড়তা', 'inertia'], means: ['ভারী বস্তুর জড়তা বেশি, তাই গতির পরিবর্তনে বাধা দেয়'],
          wrong: ['ভারী বস্তুর উপর অভিকর্ষ বল বেশি কাজ করে', 'মেঝের সাথে ঘষা লাগে বলে ভারী জিনিস নড়ে না', 'ভারী বস্তুর আকার বড়'] },
        { step: 'Links more mass (ভর) to more inertia', any: ['ভর', 'mass'], means: ['ভর যত বেশি, জড়তা তত বেশি'],
          wrong: ['ভর বেশি হলে বস্তু বড় দেখায়', 'ভর আর ওজন একই জিনিস', 'ভর কিলোগ্রামে মাপা হয়'] },
      ],
      model: 'বস্তুর ভর যত বেশি, তার জড়তা তত বেশি। স্থিতি জড়তার কারণে ভারী বস্তু গতিশীল হতে বেশি বাধা দেয়, তাই বেশি বল লাগে।' },
    { key: 'গ', marks: 3, level: 'Application', q: 'গাড়িটির উপর প্রযুক্ত বল নির্ণয় করো।', math: true,
      rubric: [
        { step: 'Finds a = 4 m/s²', any: ['4 m'] },
        { step: 'Uses F = ma', any: ['F=ma'] },
        { step: 'Gets F = 4000 N', any: ['4000'] },
      ],
      model: 'a = (20 − 0) ÷ 5 = 4 m/s²; F = ma = 1000 × 4 = 4000 N' },
    { key: 'ঘ', marks: 4, level: 'Higher ability', q: 'ব্রেক চাপার সময় মন্দন বল কি প্রথম বলের চেয়ে বেশি? গাণিতিক যুক্তি দাও।', math: true,
      rubric: [
        { step: 'Finds deceleration = 5 m/s²', any: ['5 m'] },
        { step: 'Gets braking force = 5000 N', any: ['5000'] },
        { step: 'Compares it with the first force, 4000 N', any: ['4000'] },
        { step: 'States a conclusion (বেশি)', any: ['বেশি', 'greater', 'more', '>'] },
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

// ---------- Project hunter ----------
// Fallback postings, used when the live job feeds can't be reached.
export const sampleJobs = [
  { title: 'Junior React Developer', tags: ['react', 'javascript', 'css', 'api'], company: 'Sample Co', source: 'sample' },
  { title: 'Frontend Intern (Next.js, Tailwind)', tags: ['next.js', 'tailwind', 'git'], company: 'Sample Co', source: 'sample' },
  { title: 'Data Analyst — Python, SQL, Pandas', tags: ['python', 'sql', 'pandas'], company: 'Sample Co', source: 'sample' },
  { title: 'UI/UX Designer (Figma)', tags: ['figma', 'ui', 'ux'], company: 'Sample Co', source: 'sample' },
  { title: 'Node.js Backend Developer', tags: ['node', 'api', 'sql', 'docker'], company: 'Sample Co', source: 'sample' },
  { title: 'Flutter App Developer', tags: ['flutter', 'api', 'git'], company: 'Sample Co', source: 'sample' },
]

export const tracks = [
  { id: 'web', label: 'Web' }, { id: 'data', label: 'Data' }, { id: 'design', label: 'Design' }, { id: 'mobile', label: 'Mobile' },
]

// Company simulations: 2–4 hour real-work tasks a sponsor pays for, free to students (Forage model).
// Each step is one course lesson; `q` is its YouTube search.
export const projectTemplates = [
  { id: 'portfolio', track: 'web', level: 1, sponsor: 'Sample Software Co', hours: 2, title: 'Personal portfolio site', skills: ['html', 'css', 'git'],
    brief: 'A responsive one-page portfolio with projects, contact form and GitHub Pages deploy.',
    steps: [{ t: 'Semantic HTML page', q: 'html semantic tutorial beginners' }, { t: 'Responsive CSS layout', q: 'css flexbox grid responsive tutorial' }, { t: 'Deploy with GitHub Pages', q: 'deploy website github pages tutorial' }] },
  { id: 'weather', track: 'web', level: 1, sponsor: 'Sample Telecom', hours: 3, title: 'Weather dashboard', skills: ['javascript', 'api', 'css'],
    brief: 'Search a city, show today and a 5-day forecast from a free weather API.',
    steps: [{ t: 'JavaScript fetch & async', q: 'javascript fetch async await tutorial' }, { t: 'Working with a weather API', q: 'openweathermap api javascript project' }, { t: 'Render cards with the DOM', q: 'javascript dom manipulation tutorial' }] },
  { id: 'kanban', track: 'web', level: 2, sponsor: 'Sample Software Co', hours: 4, title: 'Kanban task board in React', skills: ['react', 'javascript', 'css'],
    brief: 'Drag cards between columns, save to localStorage, filter by tag.',
    steps: [{ t: 'React components & state', q: 'react useState tutorial beginners' }, { t: 'Drag and drop in React', q: 'react drag and drop kanban tutorial' }, { t: 'Persist with localStorage', q: 'react localStorage custom hook' }] },
  { id: 'shop', track: 'web', level: 2, sponsor: 'Sample E-commerce', hours: 4, title: 'Product store with Next.js', skills: ['next.js', 'react', 'tailwind'],
    brief: 'Product list, detail pages, cart, built with Next.js routing and Tailwind.',
    steps: [{ t: 'Next.js app router basics', q: 'next.js app router tutorial' }, { t: 'Tailwind CSS crash course', q: 'tailwind css crash course' }, { t: 'Cart state', q: 'next.js shopping cart tutorial' }] },
  { id: 'api', track: 'web', level: 3, sponsor: 'Sample Bank', hours: 4, title: 'REST API with auth', skills: ['node', 'api', 'sql', 'docker'],
    brief: 'Express API with JWT login, Postgres tables and a Dockerfile.',
    steps: [{ t: 'Express REST basics', q: 'express js rest api tutorial' }, { t: 'Postgres with Node', q: 'node postgres tutorial' }, { t: 'JWT authentication', q: 'node jwt authentication tutorial' }, { t: 'Dockerize the API', q: 'dockerize node express app' }] },
  { id: 'sales', track: 'data', level: 1, sponsor: 'Sample Bank', hours: 3, title: 'Sales data analysis', skills: ['python', 'pandas'],
    brief: 'Clean a public sales CSV, find top products and monthly trends, chart them.',
    steps: [{ t: 'Python basics for data', q: 'python for data analysis beginners' }, { t: 'Pandas cleaning & grouping', q: 'pandas tutorial groupby cleaning' }, { t: 'Charts with matplotlib', q: 'matplotlib tutorial beginners' }] },
  { id: 'sqlreport', track: 'data', level: 2, sponsor: 'Sample Telecom', hours: 3, title: 'SQL business report', skills: ['sql', 'python'],
    brief: 'Load data into SQLite, answer 10 business questions with SQL, export a report.',
    steps: [{ t: 'SQL SELECT, JOIN, GROUP BY', q: 'sql tutorial joins group by' }, { t: 'SQLite from Python', q: 'python sqlite tutorial' }] },
  { id: 'predict', track: 'data', level: 3, sponsor: 'Sample Bank', hours: 4, title: 'House price predictor', skills: ['python', 'pandas', 'machine learning'],
    brief: 'Train and evaluate a regression model on a public housing dataset.',
    steps: [{ t: 'Intro to machine learning', q: 'machine learning scikit-learn beginners' }, { t: 'Linear regression project', q: 'house price prediction python project' }] },
  { id: 'redesign', track: 'design', level: 1, sponsor: 'Sample Design Agency', hours: 3, title: 'App screen redesign', skills: ['figma', 'ui/ux'],
    brief: 'Pick a local app, redesign 3 screens in Figma with a short case study.',
    steps: [{ t: 'Figma basics', q: 'figma tutorial for beginners' }, { t: 'UI design principles', q: 'ui design principles beginners' }, { t: 'Writing a UX case study', q: 'ux case study portfolio tutorial' }] },
  { id: 'notes', track: 'mobile', level: 2, sponsor: 'Sample Telecom', hours: 4, title: 'Notes app in Flutter', skills: ['flutter', 'api'],
    brief: 'Create, edit and sync notes with a free backend.',
    steps: [{ t: 'Flutter widgets', q: 'flutter tutorial for beginners' }, { t: 'Flutter HTTP & JSON', q: 'flutter http api tutorial' }] },
]

// ---------- Job portal ----------
export const sampleJobsPosted = [
  { id: 'j1', title: 'Landing page for a Dhaka bakery', details: 'Responsive site in HTML, CSS and JavaScript', budget: 8000, type: 'Gig', skills: ['html', 'css', 'javascript'], poster: 'Sample Bakery', verified: true },
  { id: 'j2', title: 'React dashboard fixes', details: 'Fix bugs in a React admin panel', budget: 15000, type: 'Part-time', skills: ['react', 'javascript'], poster: 'Sample Tech Ltd', verified: true },
  { id: 'j3', title: 'Clean sales data in Python', details: 'Pandas cleanup and monthly charts', budget: 6000, type: 'Gig', skills: ['python', 'pandas'], poster: 'Sample Traders', verified: true },
  { id: 'j5', title: 'UI design internship (3 months)', details: 'Figma and HTML, CSS. Mentor assigned. Remote.', budget: 4000, type: 'Internship', skills: ['figma', 'html', 'css'], poster: 'Sample Design Agency', verified: true },
  { id: 'j4', title: 'Redesign 3 app screens in Figma', details: 'UI/UX refresh with a short case study', budget: 5000, type: 'Gig', skills: ['figma', 'ui/ux'], poster: 'Sample Startup', verified: true },
]

// Learners with checked work. t5 (15), t6 (17 with parent consent) and t7 (private) test the visibility rules.
export const sampleTalent = [
  { id: 't1', name: 'Rafi Ahmed', age: 19, city: 'Dhaka', skills: ['html', 'css', 'javascript', 'react', 'git'], checked: 4 },
  { id: 't2', name: 'Sadia Islam', age: 21, city: 'Chattogram', skills: ['figma', 'ui/ux', 'html', 'css'], checked: 3 },
  { id: 't3', name: 'Tanvir Hasan', age: 18, city: 'Barishal', skills: ['python', 'pandas', 'sql'], checked: 2 },
  { id: 't4', name: 'Mim Akter', age: 20, city: 'Rajshahi', skills: ['flutter', 'api', 'git'], checked: 2 },
  { id: 't5', name: 'Ayon Roy', age: 15, city: 'Sylhet', skills: ['html', 'css', 'javascript'], checked: 2 },
  { id: 't6', name: 'Lamia Khan', age: 17, city: 'Khulna', skills: ['html', 'css', 'figma'], checked: 2, parentConsent: true },
  { id: 't7', name: 'Hidden Profile', age: 22, city: 'Dhaka', skills: ['html', 'css', 'javascript', 'react'], checked: 5, visible: false },
]

export const friendStreak = [{ name: 'Rafi', days: 9 }, { name: 'Tania', days: 12 }, { name: 'Sabbir', days: 4 }]

export const interviewQs = {
  'bn-BD': ['নিজের সম্পর্কে এক মিনিটে বলো।', 'তোমার সবচেয়ে ভালো প্রজেক্ট কোনটা, আর তুমি কী শিখেছ?', 'কোনো কাজে আটকে গেলে তুমি কী করো? একটা উদাহরণ দাও।', 'এই কাজটা তুমি কেন চাও?'],
  'en-US': ['Tell me about yourself in one minute.', 'What is your best project, and what did you learn?', 'Tell me about a time you got stuck. What did you do?', 'Why do you want this job?'],
}
