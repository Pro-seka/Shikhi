import { useState } from 'react'
import { Plus, Send } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import Builder from '../components/Builder.jsx'
import Declare from '../components/Declare.jsx'
import useUni from '../hooks/useUni.js'
import useMe from '../hooks/useMe.js'
import useDailyJobs from '../hooks/useDailyJobs.js'
import { demand } from '../utils/hunter.js'
import { MIN_POSTS, PAY, SOURCES, addDays, addPosts, blankCq, blankMcq, draftMilestones, iso, isTeacher, madeFor, missing, phase, readPosts, reviewDue, roleStats, withOwnPosts } from '../utils/uni.js'
import { nameOf } from '../utils/uniData.js'
import { act, useServer } from '../utils/api.js'

const EMPTY = { title: '', source: 'bdjobs', url: '', text: '' }
function teamLine(c) {
  if (!c) return 'No course yet.'
  const name = Object.values(c.team).map(nameOf)[0]
  return c.live ? `Course is live, by ${name}.` : `${name} is designing it.`
}

export default function Studio({ id }) {
  const uni = useUni()
  const me = useMe()
  const { jobs, live } = useDailyJobs()
  const [form, setForm] = useState(null)
  const [msg, setMsg] = useState('')

  const [declaring, setDeclaring] = useState(null) // role id
  const [declared, setDeclared] = useState(false)

  const mine = uni.courses.filter((c) => c.team[me.role] === me.id)
  const editing = mine.find((c) => c.id === id)
  if (editing) return <Builder c={editing} uni={uni} me={me} />

  const market = demand(jobs)
  const heat = (b) => roleStats(b).skills.reduce((a, s) => a + (market[s] || 0), 0)
  const briefs = withOwnPosts(uni.briefs, uni.jobs.filter((j) => j.verified && !j.sample)).sort((a, b) => heat(b) - heat(a)) // verified companies’ posts count as demand

  const takeSeat = (b) => {
    const c = {
      id: `c-${b.id}`, kind: 'career', briefId: b.id, job: { title: b.title, posts: roleStats(b).n }, title: `${b.title}: the real project`,
      skills: roleStats(b).skills, weeks: 8, start: addDays(iso(), 14), team: { [me.role]: me.id }, signed: {}, live: false, sampleData: false, milestones: draftMilestones(roleStats(b).skills),
    }
    uni.save('courses', c)
    location.hash = `studio/${c.id}`
  }
  const newAcademic = () => {
    const c = {
      id: `c-${Date.now()}`, kind: 'academic', title: '', klass: 'Class 9–10', subject: '', chapter: '', weeks: 4, start: addDays(iso(), 7), team: { faculty: me.id }, signed: {}, live: false, plan: ['', '', '', ''],
      exam: { scheme: 'ssc26', place: 'centre', minutes: 30, short: [], mcq: Array.from({ length: 5 }, blankMcq), cq: [blankCq()] },
    }
    uni.save('courses', c)
    location.hash = `studio/${c.id}`
  }
  const addPost = (e) => {
    e.preventDefault()
    try {
      const posts = readPosts(form)
      const title = form.title.trim()
      const { role, added, repeats } = addPosts(briefs.find((b) => b.title.toLowerCase() === title.toLowerCase()) ?? { id: `b-${Date.now()}`, title, posts: [] }, posts)
      if (added) uni.save('briefs', role)
      setForm(null)
      setMsg(`${added} post${added === 1 ? '' : 's'} added to “${role.title}”.${repeats ? ` ${repeats} skipped, already counted.` : ''} It now has ${roleStats(role).n}.`)
    } catch (err) { setMsg(err.message) }
  }
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  return (
    <>
      <PageHead title={me.role === 'faculty' ? 'Teach what companies ask for' : 'Turn your job into a course'}>
        Pick a role with {MIN_POSTS} or more job posts. One faculty member or industry expert designs its project. You can also apply for the job yourself.
      </PageHead>

      {me.role === 'faculty' && <Earnings uni={uni} me={me} />}

      <section className="stack-col">
        <div className="card-head tight"><h2>Your courses</h2>{me.role === 'faculty' && <button className="btn small" onClick={newAcademic}><Plus size={18} aria-hidden="true" /> New chapter course</button>}</div>
        {mine.length ? (
          <ul className="list card">
            {mine.map((c) => {
              const left = missing(c, { verified: isTeacher(uni.teachers, me.id), review: reviewDue(c, uni.courses) }).length
              return (
                <li key={c.id}>
                  <span><b>{c.title || 'Untitled course'}</b><small className="muted">{c.kind === 'career' ? `${c.job.title} · from ${c.job.posts} job posts` : `${c.subject || 'Subject'} · ${c.chapter || 'chapter'}`}</small></span>
                  {c.live ? <span className="chip">Live · {phase(c).label}</span> : <a className="link" href={`#studio/${c.id}`}>{left ? `${left} thing${left > 1 ? 's' : ''} left` : 'Ready to publish'}</a>}
                </li>
              )
            })}
          </ul>
        ) : <p className="muted">None yet. Pick a role below to start one.</p>}
      </section>

      <section className="stack-col">
        <div className="card-head tight"><h2>Roles companies are hiring for</h2>{!form && <button className="btn small ghost" onClick={() => { setForm(EMPTY); setMsg('') }}><Plus size={18} aria-hidden="true" /> Add posts</button>}</div>
        {form && (
          <form className="card form" onSubmit={addPost}>
            <p className="muted">Copy posts for one role from bdjobs or LinkedIn and paste them here. Put a line of --- between posts. Shikhi keeps the skills and the link, not the text or contact details.</p>
            <div className="form-row">
              <label>Role<input required maxLength={80} list="roles" value={form.title} onChange={set('title')} /></label><datalist id="roles">{briefs.map((b) => <option key={b.id} value={b.title} />)}</datalist>
              <label>From<select value={form.source} onChange={set('source')}>{SOURCES.map((s) => <option key={s}>{s}</option>)}</select></label>
            </div>
            <label>Link (optional, for one post)<input type="url" value={form.url} onChange={set('url')} placeholder="https://" /></label>
            <label>Requirements<textarea required rows={6} maxLength={60000} value={form.text} onChange={set('text')} placeholder="Paste the requirements part of each post" /></label>
            <div className="row flush"><button className="btn small">Count the skills</button><button type="button" className="btn small ghost" onClick={() => { setForm(null); setMsg('') }}>Cancel</button></div>
          </form>
        )}
        <p className="muted" role="status">{msg}</p>
        <ul className="jobs">
          {briefs.map((b) => {
            const c = uni.courses.find((x) => x.briefId === b.id)
            const taken = c?.team[me.role]
            const { n, count, skills, short } = roleStats(b)
            const top = skills.filter((s) => market[s]).sort((x, y) => market[y] - market[x])[0]
            const app = `${me.id}:${b.id}`
            const applied = uni.jobApps.includes(app)
            const made = madeFor(me.id, { roleId: b.id }, uni.courses)
            const links = b.posts.filter((p) => p.url)
            const apply = () => { if (made.length && declaring !== b.id) { setDeclaring(b.id); setDeclared(false) } else { uni.add('jobApps', app); uni.save('applicants', { id: app, person: me.id, role: b.id, note: '' }); setDeclaring(null) } }
            return (
              <li key={b.id} className="card job">
                <div className="job-top"><b>{b.title}</b><span className={short ? 'chip new' : 'chip'}>{short ? `${n} of ${MIN_POSTS} posts` : `${n} posts`}{b.sample ? ' (sample)' : ''}</span></div>
                <ul className="chips" aria-label="Skills most posts share">{skills.map((s) => <li key={s} className="chip">{s} · {count[s]} of {n}</li>)}</ul>
                <p className="muted">{short ? `Add ${short} more post${short > 1 ? 's' : ''} before a course can start, so it doesn’t depend on one company.` : teamLine(c)}{live && top ? ` Today ${top} is in ${market[top]} of ${jobs.length} posts on open job boards.` : ''}</p>
                {links.length > 0 && <details><summary>Post links ({links.length})</summary><ul className="rules">{links.map((p) => <li key={p.key}><a href={p.url} target="_blank" rel="noreferrer">{p.source}: {b.title}</a></li>)}</ul></details>}
                {declaring === b.id && <Declare courses={made} checked={declared} onChange={setDeclared} />}
                <div className="row flush">
                  {!c?.live && taken === me.id && <a className="btn small" href={`#studio/${c.id}`}>Open the draft</a>}
                  {!c?.live && !taken && (short ? <button className="btn small" onClick={() => { setForm({ ...EMPTY, title: b.title }); setMsg('') }}>Add posts</button> : <button className="btn small" onClick={() => takeSeat(b)}>Design this course</button>)}
                  <button className="btn small ghost" disabled={applied || (declaring === b.id && !declared)} onClick={apply}><Send size={16} aria-hidden="true" /> {applied ? 'Applied' : declaring === b.id ? 'Declare and apply' : 'Apply for the job'}</button>
                </div>
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}

const tk = (n) => `Tk ${Math.round(n).toLocaleString('en-IN')}`
// What a teacher earns here, their payout, their sharing links, and an honest comparison with a coaching room.
function Earnings({ uni, me }) {
  const { pay, links = {} } = useServer()
  const [calc, setCalc] = useState({ students: 30, fee: 800, rent: 12000 })
  const [msg, setMsg] = useState('')
  const num = (k) => (e) => setCalc({ ...calc, [k]: Math.max(0, Math.min(1e7, Math.trunc(Number(e.target.value)) || 0)) })
  const selling = uni.courses.filter((c) => c.live && c.price && c.team.faculty === me.id)
  const link = (c) => `${location.origin}${location.pathname}#courses/${c.id}/via-${links[c.id]}` // signed by the server
  const copy = (c) => navigator.clipboard.writeText(link(c)).then(() => setMsg('Link copied.'), () => setMsg('Copy failed. Select the link and copy it.'))
  return (
    <section className="card form" aria-label="Your earnings">
      {pay && (
        <div className="pay-row">
          <div><h2>This month: {tk(pay.total)}</h2><p className="muted">Courses sold {tk(pay.sales)} · marking {tk((pay.papers + pay.remarks) * PAY.paper)}</p></div>
          {pay.balance > 0 && <button className="btn small" onClick={() => act('pay', { what: 'payout' }).then(() => setMsg('Sent to your bKash (test mode).'), () => {})}>Send {tk(pay.balance)} to my bKash (test)</button>}
        </div>
      )}
      {selling.map((c) => (
        <div key={c.id} className="stack-col">
          <label>Your link for <b>{c.title}</b><input readOnly value={link(c)} onFocus={(e) => e.target.select()} /><small className="muted">Students who buy through it give you {PAY.ownShare * 100}% instead of {PAY.share * 100}%.</small></label>
          <button className="btn small ghost" onClick={() => copy(c)}>Copy</button>
        </div>
      ))}
      {!selling.length && <p className="muted">Sell a chapter course yourself: pick a price when you make it. You keep {PAY.share * 100}%, or {PAY.ownShare * 100}% from your own students.</p>}
      <h3>Shikhi or your coaching room?</h3>
      <div className="form-row three">
        <label>Students<input type="number" min="0" value={calc.students} onChange={num('students')} /></label>
        <label>Fee each (Tk)<input type="number" min="0" value={calc.fee} onChange={num('fee')} /></label>
        <label>Room rent and costs (Tk)<input type="number" min="0" value={calc.rent} onChange={num('rent')} /></label>
      </div>
      <ul className="list">
        <li><span>Coaching room, after costs</span><b>{tk(calc.students * calc.fee - calc.rent)}</b></li>
        <li><span>Shikhi, your students through your link</span><b>{tk(calc.students * calc.fee * PAY.ownShare)}</b></li>
      </ul>
      <p className="muted">No rent here, students can join from any district, and Shikhi runs the exam room, marking help, re-marks and bKash. Keep your room too: it can host Shikhi exams for Tk {PAY.seat} a seat.</p>
      <p className="muted" role="status">{msg}</p>
    </section>
  )
}
