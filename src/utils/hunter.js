// Project hunter: market demand -> achievable practice project -> YouTube course.
// Pure functions, so they run in node for the self-check (hunter.test.js).

const SKILLS = {
  html: /\bhtml5?\b/, css: /\bcss3?\b/, javascript: /\bjavascript\b|(?<![.\w])js\b/, typescript: /\btypescript\b/,
  react: /\breact(\.js|js)?\b/, 'next.js': /\bnext\.?js\b/, vue: /\bvue/, node: /\bnode(\.js|js)?\b/,
  python: /\bpython\b/, django: /\bdjango\b/, sql: /\bsql\b|postgres|mysql/, pandas: /\bpandas\b/,
  'machine learning': /machine learning|\bml\b/, figma: /\bfigma\b/, 'ui/ux': /\bui\b|\bux\b/,
  flutter: /\bflutter\b/, docker: /\bdocker\b/, aws: /\baws\b/, php: /\bphp\b/, laravel: /\blaravel\b/,
  wordpress: /wordpress/, api: /\b(rest|api)s?\b/, git: /\bgit(hub)?\b/, tailwind: /tailwind/,
  excel: /\bexcel\b|spreadsheet/, 'power bi': /power\s?bi\b/, accounting: /\baccount(ing|s|ant)\b|\btally\b/, seo: /\bseo\b/,
  'digital marketing': /digital marketing|facebook ads|meta ads/, 'graphic design': /graphic design|photoshop|illustrator/, autocad: /\bautocad\b/,
}

export function extractSkills(text = '') {
  const t = text.toLowerCase()
  return Object.keys(SKILLS).filter((s) => SKILLS[s].test(t))
}

// Counts how many postings ask for each skill: { react: 12, python: 9, ... }
export function demand(jobs) {
  const count = {}
  for (const j of jobs) for (const s of extractSkills(`${j.title} ${j.tags.join(' ')}`)) count[s] = (count[s] || 0) + 1
  return count
}

export const level = (doneCount) => (doneCount < 2 ? 1 : doneCount < 5 ? 2 : 3)

// Achievable = starter (level 1) projects, or at most 2 new skills and one level above the student; most demanded first.
export function pickProjects(templates, market, known, { doneIds = [], track } = {}) {
  const have = new Set(known)
  const lvl = level(doneIds.length)
  const scored = templates
    .filter((t) => !doneIds.includes(t.id) && (!track || t.track === track))
    .map((t) => ({ ...t, newSkills: t.skills.filter((s) => !have.has(s)), score: t.skills.reduce((a, s) => a + (market[s] || 0), 0) }))
  const fits = scored.filter((t) => t.level === 1 || (t.newSkills.length <= 2 && t.level <= lvl + 1))
  const pool = fits.length ? fits : scored.sort((a, b) => a.newSkills.length - b.newSkills.length).slice(0, 1)
  return pool.sort((a, b) => b.score - a.score)
}

// LinkedIn "Get a copy of your data" export includes Projects.csv (Title, Description, Url, Started On, Finished On).
export function parseProjectsCsv(csv) {
  const rows = []
  let row = [], cell = '', q = false
  for (let i = 0; i < csv.length; i++) {
    const c = csv[i]
    if (q) { if (c === '"' && csv[i + 1] === '"') { cell += '"'; i++ } else if (c === '"') q = false; else cell += c }
    else if (c === '"') q = true
    else if (c === ',') { row.push(cell); cell = '' }
    else if (c === '\n' || c === '\r') { if (c === '\r' && csv[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = '' }
    else cell += c
  }
  if (cell || row.length) { row.push(cell); rows.push(row) }
  const [head = [], ...body] = rows.filter((r) => r.some((v) => v.trim()))
  const ti = head.findIndex((h) => /title/i.test(h)), di = head.findIndex((h) => /description/i.test(h))
  if (ti < 0) throw new Error('No "Title" column. Use Projects.csv from your LinkedIn data export.')
  return body.map((r) => ({ id: `li-${r[ti]}`, title: r[ti], skills: extractSkills(`${r[ti]} ${r[di] ?? ''}`), from: 'LinkedIn' }))
}

// ---------- Job portal ----------
export const ADULT = 18
export const JOB_TYPES = ['Internship', 'Gig', 'Part-time', 'Full-time']
export const MIN_STIPEND = 2000
const PAY_TO_WORK = /registration fee|security deposit|training fee|pay (us|a fee)|জামানত|রেজিস্ট্রেশন ফি/i

// Labour Act tiers: 18+ any job; 16–17 internships only, with parent consent; under 16 practice only.
export const minAge = (job) => (job.type === 'Internship' ? 16 : ADULT)
export const canWork = (person, job) => person.age >= ADULT || (person.age >= minAge(job) && !!person.parentConsent)

// Companies see only visible profiles of people allowed to do this job.
export function matchTalent(job, people) {
  return people
    .filter((p) => p.visible !== false && canWork(p, job))
    .map((p) => ({ ...p, fit: job.skills.filter((s) => p.skills.includes(s)).length }))
    .filter((p) => p.fit > 0)
    .sort((a, b) => b.fit - a.fit || b.checked - a.checked)
}

// Validates the "post a job" form (user input) into a job record.
export function parseJob({ title = '', budget = '', type = '', details = '' }) {
  const t = title.trim(), d = details.trim().slice(0, 500), b = Number(budget)
  if (t.length < 3 || t.length > 80) throw new Error('Job title needs 3 to 80 characters.')
  if (!Number.isInteger(b) || b < 100 || b > 1000000) throw new Error('Budget must be a whole number of taka, from 100 to 10,00,000.')
  if (!JOB_TYPES.includes(type)) throw new Error('Pick a job type.')
  if (type === 'Internship' && b < MIN_STIPEND) throw new Error('Internships must pay at least Tk 2,000 a month. Unpaid internships are not allowed.')
  if (PAY_TO_WORK.test(`${t} ${d}`)) throw new Error('Jobs can’t ask workers to pay fees or deposits.')
  return { id: `job-${Date.now()}`, title: t, details: d, budget: b, type, skills: extractSkills(`${t} ${d}`), poster: 'You' }
}

// Rule-based mock-interview feedback. shortcut: no AI yet; swap for a model call when there is a backend.
export function interviewFeedback(text = '') {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  const tips = []
  if (words < 25) tips.push('Say more: aim for 40–120 words, about one minute.')
  else if (words > 160) tips.push('Shorter is stronger: keep it under two minutes.')
  if (!/\d|for example|e\.g\.|যেমন|উদাহরণ/i.test(text)) tips.push('Add one concrete example or number.')
  if (!/project|built|made|প্রজেক্ট|বানিয়েছি|করেছি/i.test(text)) tips.push('Mention something you built or did.')
  return { words, skills: extractSkills(text), tips }
}

export const ytSearchUrl = (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`
