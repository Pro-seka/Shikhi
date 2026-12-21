import { Award, Briefcase, CalendarCheck, ClipboardCheck, FileText, GraduationCap, Hammer, Library, PenLine, ShieldCheck, TrendingUp } from 'lucide-react'
import logo from '../assets/logo.svg'
import { tr } from '../utils/lang.js'

export const L = {
  today: ['Today', CalendarCheck], courses: ['Courses', GraduationCap], check: ['Practice', ClipboardCheck], bank: ['Question bank', Library], cv: ['My CV', FileText], jobs: ['Jobs', Briefcase], skills: ['Hands-on skills', Hammer],
  progress: ['Progress', TrendingUp], proof: ['My proof', Award], studio: ['Studio', PenLine], marking: ['Review', ClipboardCheck], admin: ['Staff', ShieldCheck],
}
// Three sides: school students only learn (no jobs, CV or proof); university students and job seekers also get CV, proof and jobs;
// hands-on learners (18+, no degree) get trade courses with a mentor. Grouped like the sidebar of the free 21st.dev template "Analytics dashboard" by johnkat-mj (idea only).
const GROUPS = {
  school: [['Study', ['today', 'courses', 'check', 'bank', 'progress']]],
  skills: [['Learn', ['skills']]],
  student: [['Learn', ['courses', 'proof']], ['Work', ['cv', 'jobs']]],
  faculty: [['Teach', ['studio', 'marking']], ['Work', ['jobs']]],
  industry: [['Teach', ['studio', 'marking']], ['Work', ['jobs']]],
  employer: [['Hire', ['jobs']]],
  admin: [['Shikhi', ['admin']]],
}
const groupsFor = (me) => GROUPS[me.school ? 'school' : me.role]
export const navFor = (me) => groupsFor(me).flatMap(([, ids]) => ids)

export default function Nav({ me, current }) {
  return (
    <nav className="nav" aria-label="Main">
      <a href={`#${navFor(me)[0]}`} className="brand side-brand"><img src={logo} alt="" width="28" height="28" /><span>Shikhi <small>শিখি</small></span></a>
      {groupsFor(me).map(([label, ids]) => (
        <div key={label} className="group">
          <p className="group-label">{tr(label)}</p>
          <ul>
            {ids.map((id) => {
              const [name, Icon] = L[id]
              return (
                <li key={id}>
                  <a href={`#${id}`} aria-current={current === id ? 'page' : undefined}><Icon size={20} aria-hidden="true" /><span>{tr(name)}</span></a>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
      {me.role === 'student' && <p className="side-id">{tr('Your Shikhi ID')} <b className="sid">{me.sid}</b></p>}
      <p className="side-foot">Payments are in test mode. Sample people are marked “sample”.</p>
    </nav>
  )
}
