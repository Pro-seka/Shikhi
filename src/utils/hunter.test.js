// Self-check: node src/utils/hunter.test.js
import assert from 'node:assert/strict'
import { projectTemplates, sampleJobs, sampleJobsPosted, sampleTalent } from './data.js'
import { demand, extractSkills, interviewFeedback, level, matchTalent, parseJob, parseProjectsCsv, pickProjects } from './hunter.js'

assert.deepEqual(extractSkills('React + Node.js REST API'), ['react', 'node', 'api'])
assert.equal(extractSkills('Golang reaction').length, 0, 'no false hits inside words')
const m = demand(sampleJobs)
assert.equal(m.api, 3)

assert.deepEqual([level(0), level(2), level(5)], [1, 2, 3])
const beginner = pickProjects(projectTemplates, m, [], { track: 'web' })
assert.ok(beginner.length && beginner.every((p) => p.level === 1), 'beginner gets reachable projects only')
const after = pickProjects(projectTemplates, m, ['html', 'css', 'git', 'javascript', 'api'], { track: 'web', doneIds: ['portfolio', 'weather'] })
assert.ok(after.some((p) => p.id === 'kanban') && !after.some((p) => p.id === 'portfolio'), 'grows with done work, skips done')
assert.equal(pickProjects(projectTemplates, m, [], { track: 'data', doneIds: [] })[0].track, 'data')

const csv = 'Title,Description,Url,Started On,Finished On\r\n"Todo app","Built with React, CSS",,Jan 2025,\r\nBlog,"Wordpress site, ""custom"" theme",,,\r\n'
const li = parseProjectsCsv(csv)
assert.equal(li.length, 2)
assert.deepEqual(li[0].skills, ['css', 'react'])
assert.deepEqual(li[1].skills, ['wordpress'])
assert.throws(() => parseProjectsCsv('a,b\n1,2'))
const web = matchTalent(sampleJobsPosted[0], sampleTalent)
assert.ok(web.length && web.every((p) => p.age >= 18), 'employers only see adults')
assert.ok(!web.some((p) => p.id === 't5'), 'under-18 match is hidden')
assert.equal(web[0].id, 't1', 'best skill fit first')
const job = parseJob({ title: ' React landing page ', budget: '5000', type: 'Gig', details: 'Tailwind' })
assert.deepEqual([job.title, job.budget, job.skills], ['React landing page', 5000, ['react', 'tailwind']])
assert.throws(() => parseJob({ title: 'ok', budget: '5000', type: 'Gig' }))
assert.throws(() => parseJob({ title: 'Logo design', budget: '5.5', type: 'Gig' }))
assert.throws(() => parseJob({ title: 'Logo design', budget: '500', type: 'Forever' }))
assert.ok(!web.some((p) => p.id === 't6' || p.id === 't7'), '17-year-olds only for internships; private profiles hidden')
const intern = matchTalent({ type: 'Internship', skills: ['html', 'css'] }, sampleTalent)
assert.ok(intern.some((p) => p.id === 't6') && !intern.some((p) => p.id === 't5'), '16+ with consent can intern, 15 cannot')
assert.ok(!matchTalent({ type: 'Internship', skills: ['html'] }, [{ id: 'x', age: 17, skills: ['html'], checked: 1 }]).length, 'no consent, no internship')
assert.throws(() => parseJob({ title: 'Design intern', budget: '500', type: 'Internship' }), /Unpaid/)
assert.throws(() => parseJob({ title: 'Data entry', budget: '5000', type: 'Gig', details: 'Pay a registration fee first' }), /fees/)
assert.equal(parseJob({ title: 'Design intern', budget: '3000', type: 'Internship' }).type, 'Internship')
assert.equal(interviewFeedback('').tips.length, 3)
assert.equal(interviewFeedback('I built a React project for a bakery. For example, I added a cart and 12 products, tested it with my cousin, and fixed 3 bugs. It taught me to plan before coding and to ask for feedback early in the work.').tips.length, 0)
console.log('hunter ok')
