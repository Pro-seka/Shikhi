import { useEffect, useState } from 'react'
import { tr } from '../utils/lang.js'
import { ArrowLeft, ArrowRight, Check, Send, Star, Video } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import HunterTabs from '../components/HunterTabs.jsx'
import VoiceBox from '../components/VoiceBox.jsx'
import useUni from '../hooks/useUni.js'
import useMe from '../hooks/useMe.js'
import { REFUND_DAYS, SEATS, addDays, beforeJoin, bought, starsOf, canJoin, lessonLink, sponsorOf, checkWork, endDate, isFinal, iso, peerQueue, phase, seatsTaken, showDate, showTime } from '../utils/uni.js'
import { schemeOf } from '../utils/grade.js'
import { placeOf } from '../utils/uni.js'
import { nameOf } from '../utils/uniData.js'
import { act, useServer } from '../utils/api.js'

const makers = (c) => [c.team.faculty && `${nameOf(c.team.faculty)}, faculty`, c.team.industry && `${nameOf(c.team.industry)}, industry`].filter(Boolean).join(' + ')

export default function Courses({ id }) {
  const uni = useUni()
  const me = useMe()
  // A teacher's own link (#courses/<id>/via) gives them 90% of the sale instead of 80%.
  useEffect(() => { const m = location.hash.match(/\/via-([0-9a-f]{16})$/); if (id && m) sessionStorage.setItem('via', JSON.stringify({ course: id, sig: m[1] })) }, [id])
  const [kind, setKind] = useState(me.school ? 'academic' : 'career')
  const reviews = uni.reviews ?? []
  const live = uni.courses.filter((c) => c.live).sort((a, b) => starsOf(b.id, reviews).score - starsOf(a.id, reviews).score) // best rated first, so good teachers get found
  const course = live.find((c) => c.id === id)
  if (course) return <Course c={course} uni={uni} me={me} />

  return (
    <>
      <HunterTabs current="courses" />
      <PageHead title={kind === 'career' ? 'Learn by doing a job’s real project' : 'Courses by chapter, ending in a board-style exam'}>
        {kind === 'career' ? 'Each course is built from the skills that 20 or more job posts ask for. It ends with a project you defend live and can show at the interview.' : 'Your teacher sets the weeks. At the end you sit MCQ and CQ, marked the way the board marks.'}
      </PageHead>
      <div className="lang" role="group" aria-label="Course type">
        {[['career', 'Job projects'], ['academic', 'School and college']].map(([k, l]) => <button key={k} className="chip btn-chip" aria-pressed={kind === k} onClick={() => setKind(k)}>{l}</button>)}
      </div>
      <ul className="jobs">
        {live.filter((c) => c.kind === kind).map((c) => (
          <li key={c.id} className="card job">
            <div className="job-top"><b>{c.title}</b><span className="chip">{phase(c).label}</span></div>
            <span className="muted">{c.kind === 'career' ? `${c.job.title} · from ${c.job.posts} job posts` : `${c.klass} · ${c.subject} · ${c.chapter}`}</span>
            <span className="job-facts">
              {c.kind === 'academic' && <b className="price">{c.price ? `Tk ${c.price.toLocaleString('en-IN')} once` : 'In the Shikhi plan'}</b>}
              <span className="muted">{starsOf(c.id, reviews).n ? <><Stars n={Math.round(starsOf(c.id, reviews).avg)} /> {starsOf(c.id, reviews).avg.toFixed(1)} ({starsOf(c.id, reviews).n})</> : 'No ratings yet'}</span>
            </span>
            <span className="muted">{makers(c)} · {c.weeks} weeks{c.kind === 'career' ? ` · ${seatsTaken(c, uni.enrolled)} of ${SEATS} seats taken` : ''}</span>
            {sponsorOf(c, uni.sponsors) && <span className="chip">Sponsored by {sponsorOf(c, uni.sponsors).name}</span>}
            {c.kind === 'career' && <ul className="chips">{c.skills.map((s) => <li key={s} className="chip">{s}</li>)}</ul>}
            {peerQueue(me.id, c, uni).length > 0 && <span className="chip new wrap">A classmate’s work is waiting for you</span>}
            <a className="btn small" href={`#courses/${c.id}`}>{uni.enrolled.includes(`${me.id}:${c.id}`) ? 'Continue' : 'See the course'}</a>
          </li>
        ))}
      </ul>
    </>
  )
}

function Course({ c, uni, me }) {
  const key = `${me.id}:${c.id}`
  const joined = uni.enrolled.includes(key)
  const { payments, starts } = useServer()
  const paid = payments.filter((p) => p.what === 'course' && p.ref === c.id && p.person === me.id).at(-1)
  const canRefund = joined && paid && bought(payments, me.id, c.id) && Date.now() - paid.at < REFUND_DAYS * 86400000 && !starts?.[c.id] && !uni.attempts.some((a) => a.id === key)
  const ph = phase(c)
  const before = beforeJoin(c)
  // shortcut: the learner says they know the basics; a real skip test replaces this tick once the question bank has career questions
  const [ready, setReady] = useState(false)
  return (
    <>
      <a className="link" href="#courses"><ArrowLeft size={18} aria-hidden="true" /> All courses</a>
      <PageHead title={c.title}>{makers(c)}. {showDate(c.start)} to {showDate(endDate(c))}, {c.weeks} weeks.</PageHead>
      {!joined && (
        <section className="card job">
          <b>{c.kind === 'career' ? `You will build what a ${c.job.title} is hired to do` : `${c.subject}, ${c.chapter}`}</b>
          <p className="muted">{c.kind === 'career' ? `${c.milestones.length} hand-ins. Classmates check the early ones. ${c.team.industry ? nameOf(c.team.industry) : 'An industry expert'} checks the final project and runs your 10-minute live defence.` : `Ends with ${c.exam.mcq.length} MCQ and ${c.exam.cq.length} CQ in ${c.exam.minutes} minutes.`}</p>
          {before && (
            <div className="stack-col">
              <b>{tr('Before you join')}</b>
              <ul className="list">{before.needs.map((n) => <li key={n}>{tr(n)}</li>)}</ul>
              <label className="consent"><input type="checkbox" checked={ready} onChange={(e) => setReady(e.target.checked)} /> {tr(`I know basic ${before.first[0]}, or I have finished a course on it`)}</label>
              <small className="muted">{tr('Help is during the course only: classmates, the question board and the expert.')}</small>
            </div>
          )}
          {before && !ready ? <p className="muted">{tr('Tick the box above to join.')}</p>
            : canJoin(c, uni.enrolled)
            ? c.price && !bought(payments, me.id, c.id)
              ? <div className="pay-row"><p>Sold by {nameOf(c.team.faculty)}: <b>Tk {c.price.toLocaleString('en-IN')}</b> once, exam and marking included.</p><button className="btn small" onClick={() => act('pay', { what: 'course', ref: c.id, via: viaFor(c.id) }).catch(() => {})}>Buy with bKash (test)</button></div>
              : <button className="btn small" onClick={() => uni.add('enrolled', key)}>Join the course</button>
            : <p><b>{ph.id === 'ended' ? 'This run has ended.' : `All ${SEATS} seats are taken. Wait for the next run.`}</b></p>}
        </section>
      )}
      {c.kind === 'career' && <PeerCheck key={peerQueue(me.id, c, uni)[0]?.id} c={c} uni={uni} me={me} />}
      {sponsorOf(c, uni.sponsors) && <p className="chip wrap">Sponsored by {sponsorOf(c, uni.sponsors).name}. They promise jobs to the top {sponsorOf(c, uni.sponsors).promised} who score 70% or more, after their own test.</p>}
      {c.kind === 'career' && <p className="muted">The project uses sample data. If a company wants to use your work, it pays you first.</p>}
      {c.kind === 'career'
        ? <ol className="jobs">{c.milestones.map((m, i) => <Milestone key={i} {...{ c, m, i, uni, me, joined }} />)}</ol>
        : (
          <>
            <section className="card">
              <h2>Week by week</h2>
              <ol className="weeks">
                {c.plan.slice(0, c.weeks).map((t, i) => {
                  const now = ph.week === i + 1
                  return <li key={i} className={now ? 'now' : ''} aria-current={now ? 'step' : undefined}><b>Week {i + 1}</b><span>{t}</span><small className="muted">{now ? 'This week' : `From ${showDate(addDays(c.start, i * 7))}`} · <a href={lessonLink(c, t)} target="_blank" rel="noreferrer">Free lessons</a></small></li>
                })}
              </ol>
            </section>
            <section className="card job">
              <h2>Final exam</h2>
              <p className="muted">{c.exam.mcq.length} MCQ{c.exam.short?.length ? `, ${c.exam.short.length} short answers` : ''} and {c.exam.cq.length} CQ · {c.exam.minutes} minutes · {schemeOf(c.exam).label}. You must pass the written part and MCQ separately. {placeOf(c.exam) === 'centre' ? 'Sat at your school or centre, with a start code from your teacher.' : 'Sat at home; an A+ needs a short viva.'}</p>
              {uni.attempts.some((a) => a.id === key)
                ? <a className="btn small" href={`#exam/${c.id}`}>See your result</a>
                : joined && ph.id === 'ended'
                  ? <a className="btn small" href={`#exam/${c.id}`}>Go to the exam <ArrowRight size={18} aria-hidden="true" /></a>
                  : <p><b>{ph.id === 'ended' ? 'Join the course to sit the exam.' : `Opens ${showDate(endDate(c))}`}</b></p>}
            </section>
          </>
        )}
      <Reviews c={c} uni={uni} me={me} sat={uni.attempts.some((a) => a.id === key)} />
      {canRefund && <p className="muted">Changed your mind? You can get your Tk {paid.amount.toLocaleString('en-IN')} back within {REFUND_DAYS} days of buying, before the exam starts. <button className="link plain" onClick={() => act('pay', { what: 'refund', ref: c.id }).catch(() => {})}>Get a refund</button></p>}
    </>
  )
}

const statusOf = (w, final) => ({
  sent: final ? 'Waiting for the expert to set a time' : 'Waiting for a classmate', booked: 'Defence booked', redo: 'Needs changes', approved: final ? 'Passed the defence' : 'Approved',
})[w.status]

// Early hand-ins from other students in the same course.
function PeerCheck({ c, uni, me }) {
  const [note, setNote] = useState('')
  const w = peerQueue(me.id, c, uni)[0]
  if (!w) return null
  const m = c.milestones[w.i]
  const decide = (status) => uni.save('work', { ...w, status, feedback: note.trim(), by: me.fullName, at: iso() })
  return (
    <section className="card form">
      <div><h2>Check a classmate’s work</h2><p className="muted">{nameOf(w.person)} · {m.title}. Open it first, then tell them what you found.</p></div>
      <p>Asked for: {m.deliverable}</p>
      <blockquote>{w.note} <a href={w.link} target="_blank" rel="noreferrer">Open the work</a></blockquote>
      <label>One thing that works, or one thing to fix<textarea rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} /></label>
      <div className="row flush"><button className="btn small" disabled={!note.trim()} onClick={() => decide('approved')}>It does what was asked</button><button className="btn small ghost" disabled={!note.trim()} onClick={() => decide('redo')}>Ask for changes</button></div>
    </section>
  )
}

function Milestone({ c, m, i, uni, me, joined }) {
  const id = `${me.id}:${c.id}:${i}`
  const w = uni.work.find((x) => x.id === id)
  const final = isFinal(c, i)
  const prev = (k) => uni.work.find((x) => x.id === `${me.id}:${c.id}:${k}`)
  // You can carry on while a classmate checks, but the final project needs every earlier step approved.
  const before = final ? c.milestones.slice(0, -1).every((_, k) => prev(k)?.status === 'approved') : i === 0 || (prev(i - 1) && prev(i - 1).status !== 'redo')
  const [link, setLink] = useState(w?.link ?? '')
  const [note, setNote] = useState(w?.note ?? '')
  const open = joined && before && phase(c).id !== 'soon' && (!w || w.status === 'redo')
  const checks = checkWork(m, { link, note })
  return (
    <li className="card job">
      <div className="job-top"><b>{i + 1}. {m.title}</b>{w && <span className={w.status === 'approved' ? 'chip' : 'chip new'}>{statusOf(w, final)}</span>}</div>
      <p>{m.deliverable}</p>
      {m.proves.length > 0 && <ul className="chips" aria-label="Skills this shows">{m.proves.map((s) => <li key={s} className="chip">{s}</li>)}</ul>}
      {final && joined && !w && !before && <p className="muted">Opens when your earlier hand-ins are approved.</p>}
      {w?.status === 'booked' && <p className="feedback"><b>{showTime(w.defence.at)}, with {nameOf(w.defence.by)}</b><span>10 minutes. Share your screen, explain your work and make one small change on the spot.</span><a className="link" href={w.defence.link} target="_blank" rel="noreferrer"><Video size={16} aria-hidden="true" /> Join the call</a></p>}
      {w?.defence?.passed && <p className="muted">Surprise change you made: {w.defence.change}</p>}
      {w?.feedback && <p className="feedback"><b>{w.by}</b>{w.feedback}</p>}
      {w && !open && <p className="muted">{w.note} <a href={w.link} target="_blank" rel="noreferrer">Open the work</a></p>}
      {open && (
        <form className="form" onSubmit={(e) => { e.preventDefault(); uni.save('work', { id, person: me.id, course: c.id, i, status: 'sent', link: link.trim(), note: note.trim(), at: iso() }) }}>
          <label>Link to your work<input type="url" required value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://github.com/…" /></label>
          <VoiceBox label="What did you do, and how?" lang="bn-BD" value={note} onChange={setNote} rows={3} />
          <p className="muted">Write tool names in English. You can hand in when all of these are ticked.</p>
          <ul className="fb-steps">{checks.map((x) => <li key={x.text} className={x.ok ? 'ok' : 'miss'}><Check size={16} aria-label={x.ok ? 'Done' : 'Missing'} /> {x.text}</li>)}</ul>
          <button className="btn small" disabled={!checks.every((x) => x.ok)}><Send size={16} aria-hidden="true" /> Hand in</button>
        </form>
      )}
    </li>
  )
}

const viaFor = (course) => { try { const v = JSON.parse(sessionStorage.getItem('via')); return v?.course === course ? v.sig : undefined } catch { return undefined } }

// Ratings from students who sat the exam. Shown without names: many students are children.
function Reviews({ c, uni, me, sat }) {
  const list = (uni.reviews ?? []).filter((r) => r.course === c.id)
  const mine = list.find((r) => r.mine)
  const [stars, setStars] = useState(mine?.stars ?? 5)
  const [text, setText] = useState(mine?.text ?? '')
  const [msg, setMsg] = useState('')
  const s = starsOf(c.id, list)
  const send = (e) => { e.preventDefault(); act('review', { course: c.id, stars, text }, undefined, { silent: true }).then(() => setMsg('Thanks. Your rating is saved.'), (err) => setMsg(err.message)) }
  if (!list.length && !(sat && me.role === 'student')) return null
  return (
    <section className="card stack-col">
      <div><h2>Ratings</h2><p className="muted">{s.n ? <><Stars n={Math.round(s.avg)} /> {s.avg.toFixed(1)} of 5 from {s.n} student{s.n > 1 ? 's' : ''} who sat the exam</> : 'No ratings yet'}</p></div>
      {list.length > 0 && <ul className="list">{list.slice(-5).reverse().map((r, i) => <li key={i}><span><Stars n={r.stars} />{r.text && <small className="muted">{r.text}</small>}</span><small className="muted">{showDate(r.at)}</small></li>)}</ul>}
      {sat && me.role === 'student' && (
        <form className="form" onSubmit={send}>
          <label>Your rating<select value={stars} onChange={(e) => setStars(Number(e.target.value))}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} of 5 stars</option>)}</select></label>
          <label>What helped, or didn't? (optional)<input maxLength={300} value={text} onChange={(e) => setText(e.target.value)} /></label>
          <button className="btn small start">{mine ? 'Update my rating' : 'Rate this course'}</button>
          <p className="muted" role="status">{msg}</p>
        </form>
      )}
    </section>
  )
}

// Stars as icons, read out as a number.
const Stars = ({ n }) => <span className="stars" role="img" aria-label={`${n} of 5 stars`}>{[1, 2, 3, 4, 5].map((k) => <Star key={k} size={16} aria-hidden="true" className={k <= n ? 'on' : ''} />)}</span>
