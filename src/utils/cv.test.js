import assert from 'node:assert/strict'
import { cvSkills, cvText, market, suggest } from './cv.js'
import { sampleBriefs, sampleCourses, sampleWork } from './uniData.js'

const uni = { briefs: sampleBriefs, jobs: [], courses: sampleCourses, work: sampleWork }
const arif = { id: 'arif', skills: ['excel', 'react'] }

// Skills keep their strongest evidence
const skills = cvSkills({ me: arif, courses: uni.courses, work: uni.work, portfolio: [{ skills: ['figma', 'react'] }] })
const how = Object.fromEntries(skills.map((s) => [s.skill, s.how]))
assert.equal(how.react, 'defended', 'Arif defended the shop project, so react is proven')
assert.equal(how.figma, 'project')
assert.equal(how.excel, 'said')
assert.equal(skills[0].how, 'defended', 'strongest first')

// Every role has posts and asked-for skills
const roles = market(uni)
assert.ok(roles.length >= 5 && roles.every((r) => r.n > 0 && r.skills.length))

// Suggestions: best match first, missing skills by demand, an open course when one teaches the skill
const today = '2026-11-01'
const s = suggest(roles, uni.courses, skills.map((x) => x.skill), today)
assert.equal(s[0].role.title, 'Frontend Developer', 'Arif has react, javascript and css: frontend fits best')
const analyst = s.find((x) => x.role.title === 'Junior Data Analyst')
assert.deepEqual(analyst.missing.map((m) => m.skill), ['sql', 'python', 'pandas'], 'most asked-for first')
assert.equal(analyst.missing[0].course?.id, 'c-sales', 'the sales report course teaches sql')
assert.ok(analyst.missing[0].share > 50)
// An ended course is not suggested
assert.equal(suggest(roles, uni.courses, [], '2027-06-01').find((x) => x.role.title === 'Junior Data Analyst').missing[0].course, null)

// A new employer post counts as demand
const more = market({ ...uni, jobs: [{ id: 'j9', title: 'Junior Data Analyst', skills: ['sql', 'tableau'] }] })
assert.equal(more.find((r) => r.title === 'Junior Data Analyst').n, roles.find((r) => r.title === 'Junior Data Analyst').n + 1)

assert.ok(!market({ ...uni, jobs: [{ id: 'j8', title: 'Barista', skills: ['excel', 'seo', 'figma'] }] }).some((r) => r.title === 'Barista'), 'one post is not demand')

const text = cvText({ name: 'Arif Hossain', cv: { headline: 'Frontend developer', email: 'a@example.com', education: 'BSc, year 3' }, skills, proofs: [] })
assert.match(text, /^Arif Hossain\nFrontend developer\na@example.com/)
assert.match(text, /react \(proven in a defended project\)/)
assert.ok(!text.includes('PROFILE'), 'empty sections left out')
console.log('cv ok')
