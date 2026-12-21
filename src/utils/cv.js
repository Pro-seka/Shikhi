// CV maker and course suggestions from job demand. Pure functions, so cv.test.js runs them in node.
import { phase, proofsOf, roleStats, withOwnPosts } from './uni.js'

// How sure a company can be of each skill: defended live > practice project > the person's own word.
export const PROOF = { defended: 3, project: 2, said: 1 }

export function cvSkills({ me, courses, work, portfolio = [] }) {
  const best = {}
  const add = (s, how) => { if (!best[s] || PROOF[how] > PROOF[best[s]]) best[s] = how }
  for (const p of proofsOf(me.id, courses, work)) p.skills.forEach((s) => add(s, 'defended'))
  for (const p of portfolio) (p.skills ?? []).forEach((s) => add(s, 'project'))
  for (const s of me.skills ?? []) add(s, 'said')
  return Object.entries(best).map(([skill, how]) => ({ skill, how })).sort((a, b) => PROOF[b.how] - PROOF[a.how] || a.skill.localeCompare(b.skill))
}

// The job market as Shikhi sees it: the job roles built from posts teachers add (bdjobs, LinkedIn, company sites)
// plus employers' own posts on Shikhi. For each role: how many posts, and which skills at least a third of them ask for.
// One or two posts are not a market: a role needs this many before it steers anyone's learning.
export const MIN_SIGNAL = 5
export const market = (uni) => withOwnPosts(uni.briefs, uni.jobs).map((r) => ({ id: r.id, title: r.title, sample: !!r.sample, ...roleStats(r) })).filter((r) => r.n >= MIN_SIGNAL && r.skills.length)

// For each role: what share of its asked-for skills you already have, and for each one you lack,
// how many posts ask for it and the open course that teaches it (most of the gap first).
export function suggest(roles, courses, have, today) {
  const open = courses.filter((c) => c.kind === 'career' && c.live && phase(c, today).id !== 'ended')
  return roles.map((r) => {
    const missing = r.skills.filter((s) => !have.includes(s)).map((skill) => {
      const course = open.filter((c) => c.skills.includes(skill)).sort((a, b) => fit(b, r) - fit(a, r))[0] ?? null
      return { skill, posts: r.count[skill], share: Math.round((100 * r.count[skill]) / r.n), course }
    }).sort((a, b) => b.posts - a.posts)
    return { role: r, have: r.skills.length - missing.length, of: r.skills.length, missing }
  }).sort((a, b) => b.have / b.of - a.have / a.of || b.role.n - a.role.n)
}
// A course for the same role, or covering more of its skills, fits better.
const fit = (c, r) => (c.briefId === r.id ? 10 : 0) + c.skills.filter((s) => r.skills.includes(s)).length

// Plain text for pasting into an email or a job site.
export function cvText({ name, cv, skills, proofs }) {
  const lines = [name, cv.headline, [cv.phone, cv.email, cv.place].filter(Boolean).join(' · '), '']
  if (cv.summary) lines.push('PROFILE', cv.summary, '')
  if (skills.length) lines.push('SKILLS', skills.map((s) => s.skill + (s.how === 'defended' ? ' (proven in a defended project)' : '')).join(', '), '')
  if (proofs.length) lines.push('PROJECTS CHECKED BY SHIKHI', ...proofs.map((p) => `- ${p.course.title}: work for a ${p.course.job.title} role, defended live with an industry expert`), '')
  if (cv.experience) lines.push('EXPERIENCE', cv.experience, '')
  if (cv.education) lines.push('EDUCATION', cv.education, '')
  if (cv.languages) lines.push('LANGUAGES', cv.languages)
  return lines.join('\n').trim()
}
