// Hands-on skills (হাতের কাজ / কারিগরি শিক্ষা): trade courses for people 18+ without a degree.
// Every course is approved by a mentor from that trade, lists what a learner needs before paying,
// names any course that must come first, and comes with 12 months of mentor support.
export const SUPPORT = { months: 12, fee: 30, replyHours: 48, backupHours: 72 }

// SAMPLE courses and mentors, marked as samples in the page.
export const TRADES = [
  { id: 't-duck', goal: 'own', title: 'Homestead duck rearing', weeks: 6, price: 500, mentor: 'Sample mentor: poultry farmer, 9 years, Jashore',
    needs: ['A yard of at least 200 sq ft', 'Tk 4,000 to start (ducklings, feed, shed)', '2 hours a day', 'A phone with a camera'],
    notIncluded: 'Ducklings, feed and the shed', income: 'First income in about 5–6 months', after: [] },
  { id: 't-mushroom', goal: 'own', title: 'Mushroom growing in one room', weeks: 4, price: 400, mentor: 'Sample mentor: agriculture graduate, 6 years, Savar',
    needs: ['One shaded room or corner', 'Tk 3,000 to start', '1 hour a day', 'A phone with a camera'],
    notIncluded: 'Spawn packets and bags', income: 'First income in about 2 months', after: [] },
  { id: 't-sew', goal: 'job', title: 'Industrial sewing machine operator', weeks: 4, price: 500, mentor: 'Sample mentor: factory line chief, 12 years, Gazipur',
    needs: ['Practice at a partner workshop in your district', '3 hours a day, 5 days a week'],
    notIncluded: 'Travel to the workshop', income: 'Factory jobs start at about Tk 12,500 a month', after: [] },
  { id: 't-safety', goal: 'job', safety: true, title: 'Electrical safety', weeks: 2, price: 300, mentor: 'Sample mentor: licensed electrician, 15 years, Chattogram',
    needs: ['Practice at a partner workshop in your district', '2 hours a day'],
    notIncluded: 'Your own tools', income: 'Needed before any wiring course', after: [] },
  { id: 't-wiring', goal: 'job', title: 'House wiring', weeks: 6, price: 800, mentor: 'Sample mentor: licensed electrician, 15 years, Chattogram',
    needs: ['Practice at a partner workshop in your district', '3 hours a day', 'Basic tools (about Tk 2,000)'],
    notIncluded: 'Tools and travel', income: 'Wiring helpers earn about Tk 600–800 a day', after: ['t-safety', 't-sew'] },
]
export const tradeOf = (id) => TRADES.find((t) => t.id === id)

// Can this learner join? Missing "You need" items only warn (they may still join); a course that must come first blocks.
// A course that must come first counts as met when done, or by passing its skip test, except a safety course:
// that needs the course itself or a licence / NSDA certificate, because a mistake can hurt someone.
export function readiness(course, { ticked = [], done = [], tests = [], licence = false } = {}) {
  const missing = course.needs.filter((_, i) => !ticked.includes(i))
  const blocked = course.after.filter((id) => !done.includes(id) && !(tradeOf(id)?.safety ? licence : tests.includes(id)))
  return { missing, blocked, canJoin: !blocked.length }
}
