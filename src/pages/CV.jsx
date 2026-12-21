// CV maker: built from what Shikhi can vouch for (defended projects, practice projects), plus the person's own details,
// and course suggestions from the skills job posts ask for most.
import { useState } from 'react'
import { BadgeCheck, Copy, GraduationCap, Printer, TrendingUp } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import useUni from '../hooks/useUni.js'
import useMe from '../hooks/useMe.js'
import { useKv, useSynced } from '../utils/api.js'
import { cvSkills, cvText, market, suggest } from '../utils/cv.js'
import { proofsOf } from '../utils/uni.js'
import { dateLocale, tr } from '../utils/lang.js'

const HOW = { defended: 'Proven in a defended project', project: 'Practice project', said: 'Your own word' }
const FIELDS = [
  ['headline', 'Headline', 'input', 80, 'e.g. Junior data analyst'],
  ['phone', 'Phone', 'input', 20, '01XXXXXXXXX'],
  ['email', 'Email', 'input', 80, 'you@example.com'],
  ['place', 'City', 'input', 40, 'e.g. Dhaka'],
  ['summary', 'Profile', 'textarea', 600, 'Two or three lines: what you do and the job you want.'],
  ['experience', 'Experience', 'textarea', 1500, 'One job, internship or gig per line, with dates.'],
  ['education', 'Education', 'textarea', 800, 'One degree or school per line, with years.'],
  ['languages', 'Languages', 'input', 120, 'e.g. Bangla, English'],
]

export default function CV() {
  const uni = useUni()
  const me = useMe()
  const [cv, setCv] = useSynced('shikhi.cv', {})
  const [portfolio] = useKv('hunter.portfolio', [])
  const [target, setTarget] = useState('')
  const [msg, setMsg] = useState('')

  const proofs = proofsOf(me.id, uni.courses, uni.work)
  const skills = cvSkills({ me, courses: uni.courses, work: uni.work, portfolio })
  const roles = market(uni)
  const ideas = suggest(roles, uni.courses, skills.map((s) => s.skill))
  // Open on the closest job that still has something to learn; jobs already matched are listed above it.
  const ready = ideas.filter((x) => !x.missing.length)
  const pick = ideas.find((x) => x.role.id === target) ?? ideas.find((x) => x.missing.length) ?? ideas[0]
  const learning = uni.courses.filter((c) => c.kind === 'career' && uni.enrolled.includes(`${me.id}:${c.id}`) && !proofs.some((p) => p.course.id === c.id))
  const set = (k) => (e) => setCv({ ...cv, [k]: e.target.value })
  const copy = async () => {
    try { await navigator.clipboard.writeText(cvText({ name: me.fullName, cv: { headline: me.about, ...cv }, skills, proofs })); setMsg(tr('CV copied as text.')) } catch { setMsg(tr('Copying is blocked here. Select the text instead.')) }
  }

  return (
    <>
      <div className="no-print">
        <PageHead kicker="সিভি · CV" title={<>{tr('Your CV,')} <span className="gold">{tr('built from proven work')}</span></>}>
          Shikhi fills in the projects you defended and the skills they prove. Add your details, then save it as a PDF.
        </PageHead>
      </div>

      {pick && (
        <section className="card cv-grow no-print" aria-labelledby="grow-h">
          <h2 id="grow-h"><TrendingUp size={20} aria-hidden="true" /> {tr('Grow your CV')}</h2>
          {ready.length > 0 && <p className="badge-ok"><BadgeCheck size={16} aria-hidden="true" /> {tr('You already match')}: {ready.map((x) => x.role.title).join(', ')}</p>}
          <label>{tr('The job you want')}
            <select value={pick.role.id} onChange={(e) => setTarget(e.target.value)}>
              {ideas.map((x) => <option key={x.role.id} value={x.role.id}>{x.role.title} · {x.have}/{x.of}</option>)}
            </select>
          </label>
          <p>{tr('Skills you have')}: <b>{pick.have}/{pick.of}</b> · {tr('Job posts read')}: <b>{pick.role.n}</b></p>
          <div className="meter" role="img" aria-label={`${pick.have} of ${pick.of} skills`}><span className={pick.have * 2 < pick.of ? 'low' : ''} style={{ width: `${(100 * pick.have) / pick.of}%` }} /></div>
          {pick.missing.length ? <>
            <ul className="list">
              {pick.missing.map((m) => (
                <li key={m.skill}><span><b>{m.skill}</b><small className="muted">Asked for in {m.share}% of posts ({m.posts} of {pick.role.n})</small></span></li>
              ))}
            </ul>
            <h3>{tr('Courses that close the gap')}</h3>
            <ul className="list">
              {[...new Set(pick.missing.map((m) => m.course).filter(Boolean))].map((c) => {
                const joined = uni.enrolled.includes(`${me.id}:${c.id}`)
                return (
                  <li key={c.id}>
                    <span><b>{c.title}</b><small className="muted">{tr('Teaches')}: {pick.missing.filter((m) => m.course === c).map((m) => m.skill).join(', ')}</small></span>
                    <a className="btn small" href={`#courses/${c.id}`}><GraduationCap size={16} aria-hidden="true" /> {tr(joined ? 'Continue' : 'Join')}</a>
                  </li>
                )
              })}
              {pick.missing.some((m) => !m.course) && (
                <li>
                  <span><b>{tr('No course yet')}</b><small className="muted">{pick.missing.filter((m) => !m.course).map((m) => m.skill).join(', ')}</small></span>
                  <a className="btn small ghost" href="#hunt">{tr('Practise it')}</a>
                </li>
              )}
            </ul>
          </> : <p className="badge-ok"><BadgeCheck size={16} aria-hidden="true" /> {tr('You have every skill these posts ask for.')}</p>}
          <p className="muted">From job posts teachers added from bdjobs, LinkedIn and company sites, and companies’ posts on Shikhi. {pick.role.sample && <span className="chip sample">{tr('Sample counts')}</span>}</p>
        </section>
      )}

      <article className="card cv-sheet" aria-label={tr('Your CV')}>
        <header>
          <h2>{me.fullName}</h2>
          <p className="cv-head">{cv.headline || me.about}</p>
          <p className="muted">{[cv.phone, cv.email, cv.place].filter(Boolean).join(' · ')}</p>
        </header>
        {cv.summary && <section><h3>{tr('Profile')}</h3><p className="pre">{cv.summary}</p></section>}
        {skills.length > 0 && (
          <section><h3>{tr('Skills')}</h3>
            <ul className="chips">{skills.map((s) => <li key={s.skill} className={`chip cv-${s.how}`}>{s.how === 'defended' && <BadgeCheck size={14} aria-hidden="true" />}{s.skill}<span className="sr-only"> · {tr(HOW[s.how])}</span></li>)}</ul>
            <p className="muted small"><BadgeCheck size={14} aria-hidden="true" /> = {tr(HOW.defended)}</p>
          </section>
        )}
        {proofs.length > 0 && (
          <section><h3>{tr('Projects checked by Shikhi')}</h3>
            {proofs.map((p) => (
              <div key={p.course.id} className="cv-item">
                <b>{p.course.title}</b>
                <p>{tr('Role')}: {p.course.job.title} · {p.course.skills.join(', ')}</p>
                <p className="muted">{tr('Defended live with an industry expert')}: {p.work.at(-1).by}, {new Date(p.work.at(-1).at).toLocaleDateString(dateLocale(), { day: 'numeric', month: 'short', year: 'numeric' })}</p>
              </div>
            ))}
          </section>
        )}
        {learning.length > 0 && <section><h3>{tr('Learning now')}</h3><p>{learning.map((c) => c.title).join(' · ')}</p></section>}
        {cv.experience && <section><h3>{tr('Experience')}</h3><p className="pre">{cv.experience}</p></section>}
        {cv.education && <section><h3>{tr('Education')}</h3><p className="pre">{cv.education}</p></section>}
        {cv.languages && <section><h3>{tr('Languages')}</h3><p>{cv.languages}</p></section>}
      </article>

      <div className="row no-print">
        <button className="btn" onClick={() => print()}><Printer size={18} aria-hidden="true" /> {tr('Save as PDF or print')}</button>
        <button className="btn ghost" onClick={copy}><Copy size={18} aria-hidden="true" /> {tr('Copy as text')}</button>
      </div>
      <p className="muted no-print" role="status">{msg}</p>

      <details className="card cv-edit no-print">
        <summary>{tr('Edit your details')}</summary>
        <div className="form">
          {FIELDS.map(([k, label, kind, max, hint]) => (
            <label key={k}>{tr(label)}
              {kind === 'textarea'
                ? <textarea rows={3} maxLength={max} value={cv[k] ?? ''} onChange={set(k)} placeholder={tr(hint)} />
                : <input maxLength={max} value={cv[k] ?? ''} onChange={set(k)} placeholder={tr(hint)} type={k === 'email' ? 'email' : k === 'phone' ? 'tel' : 'text'} autoComplete={{ phone: 'tel', email: 'email', place: 'address-level2' }[k]} />}
            </label>
          ))}
          <p className="muted">{tr('Saved as you type. Only you see these details until you send your CV.')}</p>
        </div>
      </details>
    </>
  )
}
