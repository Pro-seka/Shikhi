import { useEffect, useState } from 'react'
import PageHead from '../components/PageHead.jsx'
import { Points, handInLine } from './Exam.jsx'
import { act, sheetsOf, useServer } from '../utils/api.js'
import { readPdf } from '../utils/scan.js'
import useUni from '../hooks/useUni.js'
import useMe from '../hooks/useMe.js'
import { CQ_TEST, cqTest, gradeExam, toConfirm } from '../utils/grade.js'
import { EXPERT_MINUTES, designPay, ROOM_MINUTES, checkWork, defenceStarted, expertFor, isFinal, isTeacher, isLink, iso, needsViva, PAY, placeOf, roomOpen, showTime } from '../utils/uni.js'
import { experts, nameOf, studentId } from '../utils/uniData.js'

const jitsiRoom = () => `https://meet.jit.si/shikhi-${crypto.getRandomValues(new Uint32Array(2)).join('-')}`

export default function Marking() {
  const uni = useUni()
  const me = useMe()
  return me.role === 'faculty' ? <Exams uni={uni} me={me} /> : <Work uni={uni} me={me} />
}

function Exams({ uni, me }) {
  const test = cqTest(uni.attempts.flatMap((a) => { const c = uni.courses.find((x) => x.id === a.course); return c ? [{ ...a, exam: c.exam }] : [] }))
  const rows = uni.attempts.flatMap((a) => {
    const c = uni.courses.find((x) => x.id === a.course && x.team.faculty === me.id)
    return c ? [{ a, c, sid: a.sid ?? studentId(a.person), g: gradeExam(c.exam, a.answers, a.override) }] : []
  }).sort((x, y) => x.sid.localeCompare(y.sid)) // by ID, not by name or hand-in order
  const toReview = isTeacher(uni.teachers, me.id) ? uni.courses.filter((c) => c.review?.status === 'sent' && c.team.faculty !== me.id) : []
  const todo = rows.filter((r) => !r.a.final && toConfirm(r.c.exam, r.a.answers, test.passed).length)
  const waiting = todo.length + toReview.length
  const viva = rows.filter((r) => !todo.includes(r) && needsViva(r.c.exam, r.g) && !r.a.viva)
  const done = rows.filter((r) => !todo.includes(r) && !viva.includes(r))
  const centres = uni.courses.filter((c) => c.kind === 'academic' && c.live && c.team.faculty === me.id && placeOf(c.exam) === 'centre')
  const remarks = uni.attempts.filter((a) => a.remark?.by === me.id && a.remark.status === 'asked').flatMap((a) => { const c = uni.courses.find((x) => x.id === a.course); return c ? [{ a, c, sid: a.sid, g: gradeExam(c.exam, a.answers, {}) }] : [] })
  const { pay } = useServer()
  return (
    <>
      <PageHead title={waiting + remarks.length ? `${waiting + remarks.length} paper${waiting + remarks.length > 1 ? 's need' : ' needs'} your eye` : waiting ? `${waiting} exam${waiting > 1 ? 's need' : ' needs'} your eye` : 'No exams waiting'}>
        MCQ is marked automatically. Papers show the student’s Shikhi ID, not their name, until you release the grade. {test.passed ? 'CQ marks have proved accurate, so you only see the answers Shikhi isn’t sure about.' : 'You mark each CQ first, then see Shikhi’s mark. That shows whether its marks can be trusted.'}
      </PageHead>
      <section className="card stack-col">
        <div><h2>{test.passed ? 'Automatic CQ marking is on' : 'Automatic CQ marking is still on trial'}</h2><p className="muted">{test.n} of {CQ_TEST.answers} CQs compared with teachers{test.n ? `. ${test.pct}% within 1 mark` : ''}. It needs {CQ_TEST.agree}% to pass.</p></div>
        <progress max={CQ_TEST.answers} value={Math.min(test.n, CQ_TEST.answers)} aria-label="CQs compared" />
      </section>
      {pay && (
        <section className="card stack-col">
          <h2>Your pay this month: Tk {pay.total.toLocaleString('en-IN')}</h2>
          <ul className="list">
            <li><span>Papers marked or re-marked<small className="muted">{pay.papers + pay.remarks} at Tk {PAY.paper} each</small></span><b>Tk {((pay.papers + pay.remarks) * PAY.paper).toLocaleString('en-IN')}</b></li>
            {pay.sold > 0 && <li><span>Courses you sold<small className="muted">{pay.sold} sale{pay.sold > 1 ? 's' : ''}, your share</small></span><b>Tk {pay.sales.toLocaleString('en-IN')}</b></li>}
          </ul>
          <p className="muted">Marking is paid by bKash at month end. Course sales go to your bKash whenever you send them from Studio.</p>
        </section>
      )}
      <DesignPay uni={uni} me={me} />
      {centres.map((c) => <Room key={c.id} c={c} uni={uni} />)}
      {remarks.map((r) => <Paper key={r.a.id} {...r} uni={uni} trusted={false} remark />)}
      {rows.filter((r) => r.a.remark?.status === 'done' && r.a.remark.changed.length && !r.a.remark.seen).map((r) => <RemarkChanged key={r.a.id} {...r} />)}
      {viva.map((r) => <Viva key={r.a.id} {...r} uni={uni} me={me} />)}
      {toReview.map((c) => <ExamReview key={c.id} c={c} uni={uni} me={me} />)}
      {todo.map((r) => <Paper key={r.a.id} {...r} uni={uni} trusted={test.passed} />)}
      {done.length > 0 && (
        <section className="card">
          <h2>Marked</h2>
          <p className="muted">{done.filter((r) => r.g.letter !== 'F').length} of {done.length} passed.</p>
          <ul className="list">{done.map(({ a, c, g, sid }) => <li key={a.id}><span><b>{a.name}</b><small className="muted">{sid} · {c.title}{a.viva ? ` · viva ${a.viva.passed ? 'passed' : 'not passed'}` : ''}{a.remark?.status === 'asked' ? ' · re-mark asked' : a.remark?.status === 'done' ? ` · re-marked, ${a.remark.changed.length} part${a.remark.changed.length === 1 ? '' : 's'} changed` : ''}</small></span><span><b>{a.viva?.passed === false ? 'Not counted' : g.letter}</b> · {g.pct}%</span></li>)}</ul>
        </section>
      )}
    </>
  )
}

// Centre exams: the teacher opens the room at the centre and reads out the code. It works for 90 minutes.
function Room({ c }) {
  const open = roomOpen(c)
  const { uni, seated } = useServer()
  const seats = seated.filter((s) => s.course === c.id)
  const [centre, setCentre] = useState(uni.centres[0]?.id)
  const [, tick] = useState(0)
  useEffect(() => { if (!open) return; const t = setInterval(() => tick((n) => n + 1), 30000); return () => clearInterval(t) }, [open])
  return (
    <section className="card stack-col">
      <div><h2>Exam room: {c.title}</h2><p className="muted">Sat at your school or centre. Students need the start code to begin.</p></div>
      {open ? <>
        <p className="room-code" aria-label={`Start code ${c.room.code.split('').join(' ')}`}>{c.room.code}</p>
        <p className="muted">Read this out in the room. It stops working at {showTime(new Date(c.room.until).toISOString())}. Don’t send it by message.</p>
        <p className="muted">Centre: {uni.centres.find((x) => x.id === c.room.centre)?.name}. Shikhi pays it Tk {PAY.seat} for each student who starts.</p>
        <button className="link plain start" onClick={() => act('room', { course: c.id, close: true }).catch(() => {})}>Close the exam room</button>
      </> : <div className="form">
        <label>Centre you are at<select value={centre} onChange={(e) => setCentre(e.target.value)}>{uni.centres.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <button className="btn small start" onClick={() => act('room', { course: c.id, centre }).catch(() => {})}>Open the exam room for {ROOM_MINUTES} minutes</button>
      </div>}
      {seats.length > 0 && <div className="stack-col">
        <h3>In the room now ({seats.length})</h3>
        <p className="muted">A student without a camera phone hands you their sheets. Scan them here, by Shikhi ID, before their upload time ends.</p>
        <ul className="list">{seats.map((s) => <Seat key={s.sid} c={c} s={s} />)}</ul>
      </div>}
    </section>
  )
}

// A top grade from a home exam: 5 minutes on a call, asking the student to explain answers from their own sheet.
function Viva({ a, c, g, sid, uni, me }) {
  const [note, setNote] = useState('')
  const decide = (passed) => uni.save('attempts', { ...a, viva: { passed, by: me.fullName, at: iso(), note: note.trim() } })
  return (
    <section className="card form">
      <div><h2>Viva: {a.name}</h2><p className="muted">{sid} · {c.title} · {g.letter}, {g.pct}% from an exam sat at home</p></div>
      <p>Call the student for 5 minutes. Ask them to explain two of their own answers, e.g. how they got a number in গ or ঘ.</p>
      <label>What you asked and how they did<textarea rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} /></label>
      <div className="row flush"><button className="btn small" disabled={!note.trim()} onClick={() => decide(true)}>They explained it: count the grade</button><button className="btn small ghost" disabled={!note.trim()} onClick={() => decide(false)}>Didn’t match the sheet</button></div>
    </section>
  )
}

const REVIEW_CHECKS = ['The questions cover the chapter', 'The right answers and model answers are correct', 'It is as hard as a board exam']

// A teacher's exam, read by a second teacher before students see it.
function ExamReview({ c, uni, me }) {
  const [ok, setOk] = useState([])
  const [note, setNote] = useState('')
  const decide = (status) => uni.save('courses', { ...c, review: { status, by: me.fullName, note: note.trim() } })
  return (
    <section className="card form">
      <div><h2>Second look: {c.title}</h2><p className="muted">{nameOf(c.team.faculty)}’s exam · {c.klass} · {c.subject} · {c.chapter}</p></div>
      <details><summary>{c.exam.mcq.length} MCQ with answers</summary><ol className="rules numbered">{c.exam.mcq.map((q, i) => <li key={i}>{q.q} <b>{q.options[q.answer]}</b> <span className="muted">(others: {q.options.filter((_, k) => k !== q.answer).join(', ')})</span></li>)}</ol></details>
      {c.exam.cq.map((q, n) => (
        <details key={n}>
          <summary>CQ {n + 1} with model answers and marking points</summary>
          <p className="stem-text">{q.stem}</p>
          {q.parts.map((p) => <div key={p.key} className="fb flagged"><p><b>{p.key}. {p.q} ({p.marks})</b></p><p>{p.model}</p><ul className="rules">{p.rubric.map((r, i) => <li key={i}>{r.step} <span className="muted">({r.any.join(', ')})</span></li>)}</ul></div>)}
        </details>
      ))}
      {REVIEW_CHECKS.map((t) => <label key={t} className="agree"><input type="checkbox" checked={ok.includes(t)} onChange={(e) => setOk(e.target.checked ? [...ok, t] : ok.filter((x) => x !== t))} /><span>{t}</span></label>)}
      <label>What to change<textarea rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Needed if you send it back" /></label>
      <div className="row flush"><button className="btn small" disabled={ok.length < REVIEW_CHECKS.length} onClick={() => decide('ok')}>Approve the exam</button><button className="btn small ghost" disabled={!note.trim()} onClick={() => decide('changes')}>Send back</button></div>
    </section>
  )
}

// remark: a second teacher marks every part blind (no name, no first marks); parts that differ take the new mark.
function Paper({ a, c, g, sid, uni, trusted, remark = false }) {
  const [marks, setMarks] = useState({})
  const [first, setFirst] = useState({})
  const [sheets, setSheets] = useState(null)
  useEffect(() => { if (a.answers.scan) sheetsOf(a.id).then(setSheets, () => setSheets([])) }, [a.id, a.answers.scan])
  const keys = remark ? [...c.exam.cq.flatMap((q, n) => q.parts.map((p, i) => `${n}-${i}`)), ...(c.exam.short ?? []).map((p, i) => `s-${i}`)] : toConfirm(c.exam, a.answers, trusted)
  const unmarked = trusted ? 0 : keys.filter((k) => marks[k] === undefined).length
  const flagged = [
    ...c.exam.cq.flatMap((q, n) => q.parts.map((p, i) => ({ p, key: `${n}-${i}`, r: g.cq[n][i], text: a.answers.cq[n][i] }))),
    ...(c.exam.short ?? []).map((p, i) => ({ p: { ...p, key: `Short ${i + 1}` }, key: `s-${i}`, r: g.short[i], text: a.answers.short?.[i], typed: true })),
  ].filter((x) => keys.includes(x.key))
  const next = gradeExam(c.exam, a.answers, { ...a.override, ...marks })
  const seen = (k) => trusted || marks[k] !== undefined // Shikhi's mark stays hidden until the teacher has marked
  return (
    <section className="card stack-col">
      <div><h2 className="sid">{sid}</h2><p className="muted">{remark ? 'Re-mark asked by the student. Mark every part again; you can’t see the first marks · ' : 'Name hidden until you release the grade · '} {c.title} · MCQ {next.right}/{c.exam.mcq.length}{unmarked ? '' : ` · CQ ${next.got}/${c.exam.cq.length * 10} · grade ${next.letter}`}</p></div>
      {a.answers.scan !== undefined && <p className="muted">{handInLine(a.answers)}</p>}
      {a.answers.scan?.idFound === false && <p className="chip new wrap">Shikhi couldn’t find the ID {sid} on these sheets. Check they belong to this student.</p>}
      {a.answers.scan && (
        <details open>
          <summary>Answer sheets ({a.answers.scan.pages} page{a.answers.scan.pages > 1 ? 's' : ''}). Mark from these; the text under each part is what Shikhi read.</summary>
          {sheets === null ? <p className="muted">Loading the sheets…</p> : sheets.length
            ? <div className="sheets">{sheets.map((src, n) => <a key={n} href={src} target="_blank" rel="noreferrer"><img src={src} alt={`Answer sheet of ${sid}, page ${n + 1}`} loading="lazy" /></a>)}</div>
            : <p className="muted">No sheets: they were not uploaded, or were deleted after the re-mark window.</p>}
        </details>
      )}
      {flagged.map(({ p, key, r, text, typed }) => (
        <div key={key} className="fb flagged">
          <b>{p.key}. {p.q}</b>
          <blockquote>{a.answers.scan && !typed && <small className="muted">Shikhi read: </small>}{text || 'Nothing found for this part'}</blockquote>
          {seen(key) && r.flag && <p className="chip new wrap">{r.flag}</p>}
          {seen(key) && <Points steps={r.steps} />}
          <details><summary>Model answer</summary><p>{p.model}</p></details>
          <div className="lang" role="group" aria-label={`Marks for ${p.key}`}>
            {Array.from({ length: p.marks + 1 }, (_, n) => <button key={n} className="chip btn-chip pick" aria-pressed={(marks[key] ?? (trusted ? r.score : null)) === n} onClick={() => { setMarks((m) => ({ ...m, [key]: n })); setFirst((f) => ({ [key]: n, ...f })) }}>{n}</button>)}
            <span className="muted">of {p.marks}.{seen(key) ? ` Shikhi gave ${r.score}.` : ''}</span>
          </div>
        </div>
      ))}
      <button className="btn small start" disabled={unmarked > 0} onClick={() => (remark ? act('remarkDone', { id: a.id, marks }).catch(() => {}) : uni.save('attempts', { ...a, override: { ...a.override, ...marks }, ...(trusted ? {} : { first }), final: true }))}>{unmarked ? `${unmarked} left to mark` : remark ? 'Send the re-mark' : 'Release the grade'}</button>
    </section>
  )
}

// Experts see final projects only. Classmates check the rest.
function Work({ uni, me }) {
  const mine = uni.work.flatMap((w) => {
    const c = uni.courses.find((x) => x.id === w.course && x.kind === 'career')
    return c && isFinal(c, w.i) && (w.by ? w.by === me.fullName : expertFor(c, experts(), uni.jobApps) === me.id) ? [{ w, c, m: c.milestones[w.i] }] : []
  })
  const todo = mine.filter((x) => x.w.status === 'sent' || x.w.status === 'booked')
  const checked = mine.filter((x) => !todo.includes(x))
  const timed = checked.filter((x) => x.w.minutes)
  const average = Math.round(timed.reduce((a, x) => a + x.w.minutes, 0) / timed.length)
  return (
    <>
      <PageHead title={todo.length ? `${todo.length} final project${todo.length > 1 ? 's' : ''} to check` : 'Nothing to check right now'}>
        Would this pass at your company? Look it over, then talk for 10 minutes and ask for one surprise change. Your name goes on the student’s proof.
      </PageHead>
      {timed.length > 0 && <p className="muted">You spend {average} minutes a student on average. The goal is {EXPERT_MINUTES} or less.</p>}
      <DesignPay uni={uni} me={me} />
      {todo.map((x) => <HandIn key={x.w.id} {...x} uni={uni} me={me} />)}
      {checked.length > 0 && (
        <section className="card">
          <h2>Checked</h2>
          <ul className="list">{checked.map(({ w, c }) => <li key={w.id}><span><b>{nameOf(w.person)}</b><small className="muted">{c.title}</small></span><span className="muted">{w.status === 'approved' ? 'Passed' : 'Sent back'}{w.minutes ? ` · ${w.minutes} min` : ''}</span></li>)}</ul>
        </section>
      )}
    </>
  )
}

const localNow = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16) }

function HandIn({ w, c, m, uni, me }) {
  const booked = w.status === 'booked' && w.defence.by === me.id
  const [at, setAt] = useState('')
  const [link, setLink] = useState(jitsiRoom) // a free room nobody has to sign up for; the expert can paste Meet or Zoom instead
  const [change, setChange] = useState('')
  const [minutes, setMinutes] = useState('')
  const [feedback, setFeedback] = useState('')
  const started = booked && defenceStarted(w)
  const [, tick] = useState(0)
  useEffect(() => {
    if (!booked || started) return
    const t = setInterval(() => tick((n) => n + 1), 5000)
    return () => clearInterval(t)
  }, [booked, started])
  const early = c.milestones.slice(0, -1).map((s, i) => ({ s, e: uni.work.find((x) => x.id === `${w.person}:${c.id}:${i}`) })).filter((x) => x.e)
  const spent = Math.trunc(Number(minutes))
  const book = (e) => { e.preventDefault(); uni.save('work', { ...w, status: 'booked', defence: { at, link: link.trim(), by: me.id } }) }
  const rebook = () => uni.save('work', { ...w, status: 'sent', defence: undefined })
  const decide = (passed) => uni.save('work', { ...w, status: passed ? 'approved' : 'redo', feedback: feedback.trim(), by: me.fullName, at: iso(), minutes: spent > 0 ? spent : undefined, defence: booked ? { ...w.defence, passed, change: change.trim() } : undefined })
  return (
    <section className="card form">
      <div><h2>{nameOf(w.person)}</h2><p className="muted">{c.title}{c.team.industry === me.id ? '' : `. Sent to you because ${nameOf(c.team.industry)} applied for this job.`}</p></div>
      <p>Asked for: {m.deliverable}</p>
      <blockquote>{w.note} <a href={w.link} target="_blank" rel="noreferrer">Open the work</a></blockquote>
      <Points steps={checkWork(m, w).map((x) => ({ step: x.text, ok: x.ok }))} />
      <details><summary>Earlier hand-ins, checked by classmates ({early.length})</summary><ul className="rules">{early.map(({ s, e }) => <li key={e.id}><b>{s.title}</b>: {e.note} <a href={e.link} target="_blank" rel="noreferrer">Open</a></li>)}</ul></details>
      {booked ? (
        <>
          <p className="feedback"><b>Live defence: {showTime(w.defence.at)}</b><a href={w.defence.link} target="_blank" rel="noreferrer">Join the call</a></p>
          {!started && <p className="muted">You can record the result once the defence starts.</p>}
          {started && (
            <>
              <label>The surprise change you asked for<input maxLength={200} value={change} onChange={(e) => setChange(e.target.value)} placeholder="e.g. Show the same report for one branch only" /></label>
              <label>Minutes you spent, with the call<input type="number" min="1" max="240" value={minutes} onChange={(e) => setMinutes(e.target.value)} /></label>
              <label>Feedback<textarea rows={2} maxLength={500} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Needed if the student has to try again" /></label>
              <div className="row flush"><button className="btn small" disabled={!change.trim() || !(spent > 0)} onClick={() => decide(true)}>Passed: made the change live</button><button className="btn small ghost" disabled={!feedback.trim()} onClick={() => decide(false)}>Not yet</button></div>
            </>
          )}
          <button className="link plain start" onClick={rebook}>Change the time</button>
        </>
      ) : (
        <>
          <form className="form" onSubmit={book}>
            <div className="form-row">
              <label>Time for the live defence<input type="datetime-local" required min={localNow()} value={at} onChange={(e) => setAt(e.target.value)} /></label>
              <label>Call link<input type="url" required value={link} onChange={(e) => setLink(e.target.value)} /><small className="muted">A free Jitsi room is made for you. Paste a Meet or Zoom link instead if you like.</small></label>
            </div>
            <button className="btn small" disabled={!at || !isLink(link)}>Book the defence</button>
          </form>
          <details><summary>Not ready for a defence?</summary><div className="form"><label>What to change first<textarea rows={2} maxLength={500} value={feedback} onChange={(e) => setFeedback(e.target.value)} /></label><button className="btn small ghost" disabled={!feedback.trim()} onClick={() => decide(false)}>Send back</button></div></details>
        </>
      )}
    </section>
  )
}

// One student in the exam room, by Shikhi ID only. The teacher scans their sheets for them.
function Seat({ c, s }) {
  const [step, setStep] = useState('')
  const upload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const { pages } = await readPdf(file, setStep, { read: false, width: 1600 })
      setStep('Sending the sheets…')
      await act('scanFor', { course: c.id, sid: s.sid, pages, name: file.name }, undefined, { silent: true })
      setStep(`Sent ${pages.length} page${pages.length > 1 ? 's' : ''}.`)
    } catch (err) { setStep(err.message) }
  }
  return (
    <li>
      <span><b className="sid">{s.sid}</b><small className="muted">Started {showTime(new Date(s.started).toISOString())}{s.pages ? ` · ${s.pages} page${s.pages > 1 ? 's' : ''} in` : ' · no sheets yet'}</small>{step && <small role="status">{step}</small>}</span>
      <label className="btn small ghost">Scan sheets<input type="file" accept="application/pdf" className="sr-only" onChange={upload} /></label>
    </li>
  )
}

const partName = (k) => (k.startsWith('s-') ? `Short ${Number(k.slice(2)) + 1}` : `CQ ${Number(k.split('-')[0]) + 1} ${'কখগঘ'[Number(k.split('-')[1])]}`)
// Spot check: a second teacher changed some of your marks. See which, so your next papers are marked the same way.
function RemarkChanged({ a, c, sid }) {
  const { diff = {} } = a.remark
  return (
    <section className="card stack-col">
      <div><h2>A re-mark changed {a.remark.changed.length} of your marks</h2><p className="muted">{sid} · {c.title}. A second teacher marked it without seeing your marks.</p></div>
      <ul className="list">{Object.entries(diff).map(([k, [was, now]]) => <li key={k}><span>{partName(k)}</span><span>{was} → <b>{now}</b></span></li>)}</ul>
      <button className="btn small ghost start" onClick={() => act('remarkSeen', { id: a.id }).catch(() => {})}>Seen</button>
    </section>
  )
}

// Design pay follows enrolment, for the faculty member and the expert alike.
function DesignPay({ uni, me }) {
  const design = designPay(me.id, uni.courses, uni.enrolled)
  if (!design.courses.length) return null
  return (
    <section className="card stack-col">
      <h2>Course design pay: Tk {design.total.toLocaleString('en-IN')}</h2>
      <ul className="list">{design.courses.map((c) => <li key={c.title}><span>{c.title}<small className="muted">{c.students} student{c.students === 1 ? '' : 's'} joined</small></span><b>Tk {(c.students * PAY.design).toLocaleString('en-IN')}</b></li>)}</ul>
      <p className="muted">Tk {PAY.design} for each student who joins a career course you designed.</p>
    </section>
  )
}
