import { useState } from 'react'
import { BadgeCheck, Info, Lock, MessageSquareText, Send, ShieldCheck, UserCheck } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import VoiceBox from '../components/VoiceBox.jsx'
import Declare from '../components/Declare.jsx'
import { act, useKv } from '../utils/api.js'
import useUni from '../hooks/useUni.js'
import useMe from '../hooks/useMe.js'
import { applicantsFor, canJoin, madeFor, proofsOf, roleFor, withOwnPosts } from '../utils/uni.js'
import { tr } from '../utils/lang.js'
import { people as everyone, nameOf } from '../utils/uniData.js'
import { interviewQs, sampleTalent } from '../utils/data.js'
import { JOB_TYPES, canWork, interviewFeedback, matchTalent } from '../utils/hunter.js'
import { isFinal } from '../utils/uni.js'

const tk = (n) => `Tk ${n.toLocaleString('en-IN')}`
const EMPTY = { title: '', budget: '', type: 'Internship', details: '' }
const MODES = [['find', 'Find work'], ['interview', 'Interview practice']]
const USE_WORK = 3000 // shortcut: one price to use a student's project; let the company set it once there are real deals
const HEAD = {
  find: ['Paid work that fits your skills', 'Verified companies only. Every internship pays. Nobody here can ask you for a fee.'],
  interview: ['Practise your interview', 'Answer by typing or speaking, in Bangla or English. Feedback comes right away.'],
  hire: ['Hire people with checked work', 'Post what you need. Shikhi suggests matching people, and experts can turn your post into a course.'],
}

export default function Jobs() {
  const me = useMe()
  const uni = useUni()
  const employer = me.role === 'employer'
  const [mode, setMode] = useState(employer ? 'hire' : 'find')
  const jobs = uni.jobs
  const applied = uni.applicants.filter((a) => a.person === me.id && a.job).map((a) => a.job)
  const offers = uni.offers
  const offered = (key) => offers.some((o) => o.id === key)
  const verified = me.verified === true
  const [licence, setLicence] = useState('')
  const [visible, setVisible] = useKv('portal.visible', false)
  const [portfolio] = useKv('hunter.portfolio', [])
  const [draft, setDraft] = useState(EMPTY)
  const [applying, setApplying] = useState(null)
  const [note, setNote] = useState('')
  const [declared, setDeclared] = useState(false)
  const [lang, setLang] = useState('bn-BD')
  const [qi, setQi] = useState(0)
  const [answer, setAnswer] = useState('')
  const [fb, setFb] = useState(null)
  const [msg, setMsg] = useState('')

  const checked = new Set(proofsOf(me.id, uni.courses, uni.work).flatMap((p) => p.skills))
  const mine = new Set([...me.skills, ...portfolio.flatMap((p) => p.skills), ...checked])
  const courseFor = (j) => me.role === 'student' && uni.courses.find((c) => c.live && c.kind === 'career' && canJoin(c, uni.enrolled) && c.skills.some((s) => j.skills.includes(s) && !mine.has(s)))
  const isVerified = (j) => j.verified
  const fit = (j) => j.skills.filter((s) => mine.has(s)).length
  const listed = jobs.filter(isVerified).sort((a, b) => fit(b) - fit(a))
  const myPosts = jobs.filter((j) => j.poster === me.id)
  const roles = withOwnPosts(uni.briefs, jobs.filter((j) => j.verified && !j.sample)) // the same roles the Studio shows
  const roleOf = (j) => roles.find((r) => r.posts.some((p) => p.key === j.id))?.id ?? roleFor(j, roles)?.id
  const madeHere = (j) => madeFor(me.id, { roleId: roleOf(j), skills: j.skills }, uni.courses)
  const anyWork = canWork(me, { type: 'Internship' })
  const set = (k) => (e) => setDraft((d) => ({ ...d, [k]: e.target.value }))
  const switchMode = (id) => { setMode(id); setMsg(''); setApplying(null) }

  const post = (e) => {
    e.preventDefault()
    act('save', { kind: 'jobs', item: { ...draft, id: 'new' } }, undefined, { silent: true })
      .then(() => { setDraft(EMPTY); setMsg(`Posted “${draft.title.trim()}”.${verified ? ' Matching talent is below.' : ' Verify your business so people can see it.'}`) }, (err) => setMsg(err.message))
  }
  const offer = (j, person) => uni.save('offers', { id: `${j.id}:${person}`, job: j.id, person })
  const pay = (body, done) => act('pay', body, undefined, { silent: true }).then(() => setMsg(done), (err) => setMsg(err.message))

  const sendApplication = (j) => {
    const made = madeHere(j)
    made.forEach((c) => uni.add('jobApps', `${me.id}:${c.briefId}`)) // moves those courses' final projects to another expert
    uni.save('applicants', { id: `${me.id}:${j.id}`, person: me.id, job: j.id, note: note.trim() })
    setApplying(null)
    setNote('')
    setMsg(`Applied to “${j.title}”${j.skills.some((s) => checked.has(s)) ? ' with your checked project' : ''}${made.length ? `. The company will see that you helped make ${made.map((c) => `“${c.title}”`).join(' and ')}` : ''}.`)
  }

  return (
    <>
      <PageHead kicker="Job portal" title={HEAD[mode][0]}>{HEAD[mode][1]}</PageHead>

      {!employer && <nav className="modes" aria-label="Portal side">
        {MODES.map(([id, label]) => <button key={id} className="mode-btn" aria-pressed={mode === id} onClick={() => switchMode(id)}>{label}</button>)}
      </nav>}

      <>
        {mode === 'find' && (
          <div key="find" className="stack-col">
            {anyWork ? (
              <label className="card toggle-row">
                <span><b>Show my profile to verified companies</b><small>Off by default. Only your checked work is shown.</small></span>
                <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} />
              </label>
            ) : (
              <section className="card nudge">
                <Lock size={22} aria-hidden="true" />
                <div><b>Practice now, work later</b><p>Internships open at 16 with a parent’s consent, other jobs at 18. Your profile stays hidden until then.</p></div>
              </section>
            )}
            {offers.filter((o) => o.person === me.id).map((o) => { const j = jobs.find((x) => x.id === o.job); return j && <section key={o.id} className="card nudge"><BadgeCheck size={22} aria-hidden="true" /><div><b>{o.status === 'hired' ? 'Hired' : 'Offer'}: {j.title}</b><p>{j.posterName} {o.status === 'hired' ? 'hired you. They contact you by phone.' : 'wants to hire you. They will call you.'}</p></div></section> })}
            <ul className="jobs">
              {listed.map((j) => {
                const ok = canWork(me, j)
                return (
                  <li key={j.id} className="card job">
                    <div className="job-top"><b>{j.title}</b><span className="chip">{tk(j.budget)}{j.type === 'Internship' ? ' / month' : ''}</span></div>
                    <span className="muted"><BadgeCheck size={14} aria-hidden="true" /> {j.posterName ?? j.poster} · verified · {j.type}</span>
                    {j.details && <p className="muted">{j.details}</p>}
                    <ul className="chips">{j.skills.map((s) => <li key={s} className={mine.has(s) ? 'chip' : 'chip new'}>{s}{checked.has(s) ? ' · checked' : !mine.has(s) && ' · to learn'}</li>)}</ul>
                    {courseFor(j) && <a className="link" href={`#courses/${courseFor(j).id}`}>Learn it in “{courseFor(j).title}”</a>}
                    {applying === j.id ? (
                      <div className="apply">
                        <VoiceBox label="Why you? Type or speak, Bangla or English" lang="bn-BD" value={note} onChange={setNote} rows={3} />
                        {madeHere(j).length > 0 && <Declare courses={madeHere(j)} checked={declared} onChange={setDeclared} />}
                        <button className="btn small" disabled={madeHere(j).length > 0 && !declared} onClick={() => sendApplication(j)}><Send size={16} aria-hidden="true" /> Send application</button>
                      </div>
                    ) : (
                      <button className="btn small" disabled={!ok || applied.includes(j.id)} onClick={() => { setApplying(j.id); setDeclared(false) }}>
                        {applied.includes(j.id) ? 'Applied' : ok ? 'Apply' : j.type === 'Internship' ? 'Opens at 16 with parent consent' : 'Opens at 18'}
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {mode === 'interview' && (
          <section key="interview" className="card form">
            <div className="card-head">
              <h2><MessageSquareText size={20} aria-hidden="true" /> Question {qi + 1} of {interviewQs[lang].length}</h2>
              <div className="lang" role="group" aria-label="Language">
                {[['bn-BD', 'বাংলা'], ['en-US', 'English']].map(([id, l]) => <button key={id} className="chip btn-chip" aria-pressed={lang === id} onClick={() => { setLang(id); setFb(null) }}>{l}</button>)}
              </div>
            </div>
            <p className="lede">{interviewQs[lang][qi]}</p>
            <VoiceBox label="Your answer" lang={lang} value={answer} onChange={setAnswer} />
            <div className="row">
              <button className="btn" disabled={!answer.trim()} onClick={() => setFb(interviewFeedback(answer))}>Get feedback</button>
              <button className="btn ghost" onClick={() => { setQi((qi + 1) % interviewQs[lang].length); setAnswer(''); setFb(null) }}>Next question</button>
            </div>
            {fb && (
              <div className="feedback" role="status">
                <b>{fb.tips.length ? 'Good start. To make it stronger:' : 'Strong answer: clear, specific, with proof.'}</b>
                {fb.tips.length > 0 && <ul>{fb.tips.map((t) => <li key={t}>{t}</li>)}</ul>}
                <small>{fb.words} words{fb.skills.length ? ` · skills mentioned: ${fb.skills.join(', ')}` : ''}</small>
              </div>
            )}
          </section>
        )}

        {mode === 'hire' && (
          <div key="hire" className="stack-col">
            {!verified && (
              <section className="card nudge">
                <ShieldCheck size={22} aria-hidden="true" />
                <div>
                  <b>{me.verified === 'pending' ? 'Shikhi is checking your business' : 'Verify your business to hire'}</b>
                  <p>{me.verified === 'pending' ? 'Staff check your trade licence or NID, usually within a day. Your posts stay hidden until then.' : 'Trade licence or NID check. Until then your posts stay hidden and you can’t contact anyone.'}</p>
                  {me.verified !== 'pending' && <form className="row" onSubmit={(e) => { e.preventDefault(); act('requestVerify', { licence }, undefined, { silent: true }).then(() => setMsg('Sent for checking.'), (err) => setMsg(err.message)) }}>
                    <label>Trade licence or NID number<input required minLength={4} maxLength={40} value={licence} onChange={(e) => setLicence(e.target.value)} /></label>
                    <button className="btn small">Send for checking</button>
                  </form>}
                </div>
              </section>
            )}
            <form className="card form" onSubmit={post}>
              <h2>Post a job</h2>
              <label>Job title<input required maxLength={80} value={draft.title} onChange={set('title')} placeholder="e.g. React landing page for my shop" /></label>
              <div className="form-row">
                <label>{draft.type === 'Internship' ? 'Stipend a month (Tk)' : 'Budget (Tk)'}<input required inputMode="numeric" value={draft.budget} onChange={set('budget')} placeholder={draft.type === 'Internship' ? '2000+' : '8000'} /></label>
                <label>Type<select value={draft.type} onChange={set('type')}>{JOB_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
              </div>
              <label>Details and skills<textarea rows={3} maxLength={500} value={draft.details} onChange={set('details')} placeholder="Name the tools: React, Figma, Python…" /></label>
              <p className="muted">Internships pay at least Tk 2,000 a month. Asking workers for fees or deposits is not allowed.</p>
              <button className="btn"><Send size={18} aria-hidden="true" /> Post job</button>
            </form>

            {myPosts.map((j) => {
              const people = matchTalent(j, sampleTalent)
              const applicants = verified ? applicantsFor(j, roleOf(j), uni) : []
              return (
                <section key={j.id} className="card">
                  <div className="card-head"><h2>{j.title}</h2><span className="muted">{tk(j.budget)} · {j.type}</span></div>
                  <h3>Applied ({applicants.length})</h3>
                  {applicants.length ? (
                    <ul className="applicants">
                      {applicants.map((a) => {
                                                const proofs = proofsOf(a.person, uni.courses, uni.work)
                        return (
                          <li key={a.id}>
                            <div><b>{nameOf(a.person)}</b><small className="muted">{everyone.find((p) => p.id === a.person)?.about}{a.role ? ' · applied for this role in the Studio' : ''}</small></div>
                            {a.made.map((c) => <p key={c.id} className="declared"><Info size={18} aria-hidden="true" /><span><b>Helped make a course for this job.</b> “{c.title}”, as its {c.team.industry === a.person ? 'industry expert' : 'faculty member'}.</span></p>)}
                            {a.note && <blockquote>{a.note}</blockquote>}
                            {proofs.map((p) => <p key={p.course.id} className="muted">Checked project: {p.course.title} ({p.skills.join(', ')})</p>)}
                            {proofs.map((p) => { const w = uni.work.find((x) => x.person === a.person && x.course === p.course.id && isFinal(p.course, x.i)); return w && <button key={w.id} className="link plain start" onClick={() => pay({ what: 'work', ref: w.id, amount: USE_WORK }, `Paid ${tk(USE_WORK)} to ${nameOf(a.person)} to use “${p.course.title}”.`)}>Pay {tk(USE_WORK)} to use this project (bKash, test)</button> })}
                            <Hire j={j} person={a.person} offered={offered} offers={offers} offer={offer} pay={pay} />
                          </li>
                        )
                      })}
                    </ul>
                  ) : <p className="muted">{verified ? 'Nobody yet.' : 'Verify your business so people can apply.'}</p>}
                  <h3>Suggested people</h3>
                  {people.length ? (
                    <ul className="mistakes">
                      {people.map((p) => {
                                                return (
                          <li key={p.id}>
                            <b>{p.name}</b>
                            <span>{p.city} · {p.checked} checked projects · {p.skills.join(', ')}{p.age < 18 ? ' · intern, parent consent on file' : ''}</span>
                            {verified ? <Hire j={j} person={p.id} offered={offered} offers={offers} offer={offer} pay={pay} /> : <span className="muted">Verify to contact</span>}
                          </li>
                        )
                      })}
                    </ul>
                  ) : <p className="muted">No matching people yet. Name the skills you need in the details, such as React or Figma.</p>}
                </section>
              )
            })}
            {!myPosts.length && <p className="muted">Post a job to see matching people.</p>}
            {verified && <section className="card">
              <h2>{tr('Launch a course with a job promise')}</h2>
              <p className="muted">{tr('Launch fee Tk 5,000, all to the instructor. Plus a Tk 5,000 deposit for each of the 5 jobs you promise, returned when they join. You hire the top 5 who score 70% or more; your own engineer marks with the instructor. No instructor in 21 days or fewer than 10 students: you get it all back except Tk 500.')}</p>
              <ul className="list">{uni.briefs.slice(0, 6).map((b) => { const s = uni.sponsors.find((x) => x.id === b.id); return <li key={b.id}><span><b>{b.title}</b>{s && <small className="muted">Sponsored by {s.name}</small>}</span>{!s && <button className="btn small ghost" onClick={() => pay({ what: 'sponsor', ref: b.id }, `You sponsor “${b.title}”. Thank you.`)}>{tr('Pay Tk 30,000 (bKash, test)')}</button>}</li> })}</ul>
            </section>}
          </div>
        )}
      </>
      <p className="muted" role="status">{msg}</p>
    </>
  )
}

// Offer → hired. Hiring is free; Shikhi earns from course fees, not from hires.
function Hire({ j, person, offered, offers, offer, pay }) {
  const key = `${j.id}:${person}`
  if (!offered(key)) return <button className="link plain start" onClick={() => offer(j, person)}><UserCheck size={16} aria-hidden="true" /> Send offer</button>
  if (offers.find((o) => o.id === key).status === 'hired') return <span className="muted">Hired</span>
  return <button className="link plain start" onClick={() => pay({ what: 'hire', ref: key }, 'Marked as hired.')}>{tr('Offer sent · Mark hired')}</button>
}
