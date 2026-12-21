import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Check, FileUp, X } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import useUni from '../hooks/useUni.js'
import useMe from '../hooks/useMe.js'
import { canRemark, needsViva, paperOrder, phase, placeOf } from '../utils/uni.js'
import { tr } from '../utils/lang.js'
import { act, serverNow, useServer } from '../utils/api.js'
import { READABLE, gradeExam, schemeOf, toConfirm } from '../utils/grade.js'
import { SCAN, missingParts, readPdf } from '../utils/scan.js'

export default function Exam({ id }) {
  const uni = useUni()
  const me = useMe()
  const server = useServer()
  const c = uni.courses.find((x) => x.id === id && x.live && x.kind === 'academic')
  const key = `${me.id}:${id}`
  const attempt = uni.attempts.find((a) => a.id === key)
  if (!c || (!attempt && (phase(c).id !== 'ended' || !uni.enrolled.includes(key)))) return <><PageHead title="This exam isn’t open for you" /><a className="btn" href="#courses">Back to courses</a></>
  return attempt
    ? <Result c={c} a={attempt} trusted={server.trusted} onClear={server.demo ? () => uni.drop('attempts', key) : null} />
    : <Paper c={c} me={me} d={server.starts?.[c.id]} />
}

// CQ answers are written on paper, scanned and handed in as one PDF. Timing, all from the server's clock:
// writing time (minutes) → pens down, MCQ locks → SCAN.minutes to scan and upload → handed in by the server.
// Answers are saved on the server as you go, so a power cut or a new phone loses nothing and adds no time.
function Paper({ c, me, d }) {
  const { mcq, cq, minutes } = c.exam
  const short = c.exam.short ?? []
  const sid = me.sid
  const order = paperOrder(c.exam, sid) // a different MCQ and option order for each student
  const centre = placeOf(c.exam) === 'centre'
  const [code, setCode] = useState('')
  const [ans, setAns] = useState(null) // this page's copy of the answers; sent to the server a moment after each change
  const [now, setNow] = useState(serverNow)
  const [reading, setReading] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const penDown = d ? d.started + minutes * 60000 : 0, deadline = penDown + SCAN.minutes * 60000
  const writing = d && now < penDown
  const left = d ? Math.max(0, Math.ceil(((writing ? penDown : deadline) - now) / 1000)) : null
  const a = ans ?? (d && { mcq: d.mcq, short: d.short })
  const send = useCallback((x) => act('answers', { course: c.id, ...x }, undefined, { silent: true }).catch((e) => setError(e.message)), [c.id])
  const finish = useCallback(async () => {
    setBusy(true)
    if (ans && writing) await send(ans)
    await act('submit', { course: c.id }).catch(() => {})
    setBusy(false)
  }, [ans, writing, send, c.id])

  useEffect(() => { const t = setInterval(() => setNow(serverNow()), 1000); return () => clearInterval(t) }, [])
  useEffect(() => { if (!ans || !writing) return; const t = setTimeout(() => send(ans), 700); return () => clearTimeout(t) }, [ans]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (d && !writing && left === 0 && !reading) finish() }, [left === 0, !!reading]) // eslint-disable-line react-hooks/exhaustive-deps
  const choose = (patch) => setAns((x) => ({ ...(x ?? a), ...patch }))

  const start = () => { setBusy(true); setError(''); act('start', { course: c.id, code }, undefined, { silent: true }).catch((e) => setError(e.message)).finally(() => setBusy(false)) }
  const upload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')
    try {
      const { pages } = await readPdf(file, setReading, { read: false, width: 1600 })
      if (serverNow() > deadline) throw new Error('Time is over, so this scan was not accepted.')
      setReading('Sending your sheets to Shikhi. It reads them there…')
      await act('scan', { course: c.id, name: file.name, pages }, undefined, { silent: true })
    } catch (err) { setError(err.message || 'This PDF could not be read. Try scanning it again.') }
    setReading('')
  }

  if (!d) {
    return (
      <>
        <a className="link" href={`#courses/${c.id}`}><ArrowLeft size={18} aria-hidden="true" /> {c.title}</a>
        <PageHead title="Final exam">{c.subject} · {c.chapter}</PageHead>
        <section className="card job">
          <ul className="rules">
            <li>{mcq.length} MCQ, 1 mark each, answered here. Wrong answers don’t lose marks.</li>
            {short.length > 0 && <li>{short.length} short answer{short.length > 1 ? 's' : ''}, typed here like MCQ. They lock when writing time ends.</li>}
            <li>{cq.length} CQ, 10 marks each: ক 1, খ 2, গ 3, ঘ 4. Write them on paper and label each part ক, খ, গ, ঘ.</li>
            <li>{minutes} minutes to write. Then you have {SCAN.minutes} minutes to scan your sheets and upload them as one PDF. After that the exam is handed in by itself.</li>
            <li>Write your Shikhi ID <b className="sid">{sid}</b> at the top of every page, <b>not your name</b>. Teachers mark by ID and see your name only after they release the grade.</li>
            <li>{SCAN.maxPages} pages at most. Shikhi reads your Bangla and English, and your teacher sees the sheets too.</li>
            <li>{schemeOf(c.exam).label}. Pass the written part{short.length ? ' (CQ and short answers)' : ''} and MCQ separately.</li>
            <li>Your MCQs and their options are in a different order from your classmates’.</li>
            {centre ? <li><b>Sit this exam at your school or centre.</b> Your teacher opens the exam room there and reads out a 6-digit start code.</li>
              : <li>You sit this exam at home. An A+ counts only after a 5-minute viva with your teacher about your own sheet.</li>}
            <li>The clock is Shikhi’s, not your phone’s. It keeps running if you close the page, and your answers are saved.</li>
          </ul>
          {!c.price && !me.packs.includes(c.id) ? <div className="pay-row"><p>{tr('This exam needs an exam pack: Tk 50, with your CQ marked by a teacher.')}</p><button className="btn small" onClick={() => act('pay', { what: 'pack', ref: c.id }).catch(() => {})}>{tr('Pay Tk 50 with bKash (test)')}</button></div>
            : me.minor && !me.parentOk ? <p className="chip new wrap">Enter your parent’s code at the top of the page first.</p>
            : <>
              {centre && <label>Start code from your teacher<input inputMode="numeric" autoComplete="off" maxLength={7} value={code} onChange={(e) => setCode(e.target.value)} placeholder="6 digits" /></label>}
              {error && <p className="chip new wrap" role="alert">{error}</p>}
              <button className="btn" disabled={busy || (centre && code.replace(/\D/g, '').length !== 6)} onClick={start}>Start the exam</button>
            </>}
        </section>
      </>
    )
  }
  const empty = a.mcq.filter((x) => x === null).length
  const missing = d.scan ? missingParts(d.scan.parts) : []
  return (
    <>
      <div className="clock" role="timer"><b>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</b><span>{writing ? 'to write' : 'Pens down. Time left to upload'}{empty ? ` · ${empty} MCQ blank` : ''}</span></div>
      <h2>বহুনির্বাচনি · MCQ</h2>
      {!writing && <p className="muted">Writing time is over, so MCQ{short.length ? ' and short' : ''} answers are locked.</p>}
      {order.mcq.map((i, pos) => { const q = mcq[i]; return (
        <fieldset key={i} className="card mcq" disabled={!writing}>
          <legend>{pos + 1}. {q.q}</legend>
          <div className="options">
            {order.options[i].map((k, shown) => (
              <label key={k} className="option">
                <input type="radio" className="sr-only" name={`q${i}`} checked={a.mcq[i] === k} onChange={() => choose({ mcq: a.mcq.map((x, n) => (n === i ? k : x)) })} />
                <span className="letter">{'কখগঘ'[shown]}</span>{q.options[k]}
              </label>
            ))}
          </div>
        </fieldset>
      ) })}
      {short.length > 0 && <h2>সংক্ষিপ্ত প্রশ্ন · Short answers</h2>}
      {short.map((q, i) => (
        <fieldset key={i} className="card part" disabled={!writing}>
          <label>{i + 1}. {q.q} <small className="muted">({q.marks})</small>
            <textarea rows={2} maxLength={400} value={a.short?.[i] ?? ''} onChange={(e) => choose({ short: short.map((_, n) => (n === i ? e.target.value : a.short?.[n] ?? '')) })} />
          </label>
        </fieldset>
      ))}
      <h2>সৃজনশীল · CQ</h2>
      {cq.map((q, n) => (
        <section key={n} className="card part">
          <p className="muted">CQ {n + 1}{cq.length > 1 ? `. Write “প্রশ্ন ${n + 1}” above it.` : ''}</p>
          <p className="stem-text">{q.stem}</p>
          <ol className="rules">{q.parts.map((p) => <li key={p.key}>{p.key}. {p.q} <small className="muted">({p.marks})</small></li>)}</ol>
        </section>
      ))}
      <section className="card stack-col scan-box">
        <h3>Hand in your CQ answer sheets</h3>
        <p className="muted">Scan every page into one PDF, in order. Put your ID <b className="sid">{sid}</b> at the top of each page, not your name, and ক, খ, গ, ঘ at the start of each part.</p>
        <label className={`btn ghost start ${reading ? 'disabled' : ''}`}>
          <FileUp size={18} aria-hidden="true" /> {d.scan ? 'Upload a new scan' : 'Upload PDF'}
          <input type="file" accept="application/pdf" className="sr-only" disabled={!!reading} onChange={upload} />
        </label>
        {reading && <p role="status">{reading}</p>}
        {error && <p className="chip new wrap" role="alert">{error}</p>}
        {d.scan && (
          <div className="stack-col">
            <p><b>{d.scan.name}</b> · {d.scan.pages} page{d.scan.pages > 1 ? 's' : ''} · read at {new Date(d.scan.at).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' })}</p>
            {d.scan.confidence === null && <p className="muted">Shikhi kept your pages without reading them. Your teacher marks every CQ part from the images.</p>}
            {d.scan.confidence !== null && d.scan.confidence < READABLE && <p className="chip new wrap">Shikhi could only read {d.scan.confidence}% of this clearly. Your teacher will mark every part from your sheets. A sharper, brighter scan helps.</p>}
            {d.scan.idFound === false && d.scan.confidence >= READABLE && <p className="chip new wrap">Shikhi couldn’t find your ID {sid} on the sheets. Write it at the top of every page so your teacher can match them, then upload again.</p>}
            {d.scan.confidence !== null && missing.length > 0 && <p className="chip new wrap">Shikhi couldn’t find {missing.join(', ')}. Check those parts start with their letter and the scan is clear, then upload again.</p>}
            <details><summary>What Shikhi read</summary>
              {d.scan.parts.map((parts, q) => parts.map((text, i) => <p key={`${q}-${i}`}><b>{cq.length > 1 ? `CQ ${q + 1} ` : ''}{'কখগঘ'[i]}.</b> {text || <span className="muted">Not found</span>}</p>))}
            </details>
          </div>
        )}
      </section>
      <button className="btn" disabled={!!reading || busy} onClick={finish}>{d.scan ? 'Hand in' : 'Hand in without CQ sheets'}</button>
    </>
  )
}

function Result({ c, a, trusted, onClear }) {
  const g = gradeExam(c.exam, a.answers, a.override)
  const s = schemeOf(c.exam)
  const short = c.exam.short ?? []
  const keys = a.final ? [] : toConfirm(c.exam, a.answers, trusted)
  const waiting = keys.length > 0
  const viva = !waiting && needsViva(c.exam, g) ? (a.viva ? (a.viva.passed ? 'passed' : 'failed') : 'due') : null
  const held = viva === 'due' || viva === 'failed'
  return (
    <>
      <a className="link" href={`#courses/${c.id}`}><ArrowLeft size={18} aria-hidden="true" /> {c.title}</a>
      <PageHead title={waiting ? 'Your first marks are in' : held ? `Grade ${g.letter} on hold` : `Grade ${g.letter}, GPA ${g.gp.toFixed(2)}`}>
        {waiting ? `Your MCQ marks are final. Your teacher will mark ${keys.length} answer${keys.length > 1 ? 's' : ''} before you get a grade. The marks below are Shikhi’s first guess.` : `${g.pct}% on the board scale.${g.passed.written && g.passed.mcq ? '' : ` You need to pass both parts. ${g.passed.written ? 'MCQ' : 'The written part'} is below the pass mark.`}`}
      </PageHead>
      {viva === 'due' && <p className="chip new wrap">You sat this at home, so an A+ counts after a 5-minute viva. Your teacher will call and ask about your own sheet.</p>}
      {viva === 'failed' && <p className="chip new wrap">Your answers in the viva didn’t match your sheet, so this grade doesn’t count. Sit the exam again at a centre.</p>}
      {viva === 'passed' && <p className="muted">Confirmed in a viva with your teacher.</p>}
      {a.answers.scan !== undefined && <p className="muted">{handInLine(a.answers)}</p>}
      <section className="card">
        <table className="marks-table">
          <thead><tr><th>Part</th><th>Your marks</th><th>Board scale</th><th>Pass mark</th></tr></thead>
          <tbody>
            <tr><th>CQ</th><td>{g.got} / {c.exam.cq.length * 10}</td><td>{g.scaled.cq} / {g.shortMarks ? s.cq : s.written}</td><td rowSpan={g.shortMarks ? 2 : 1}>Written {s.passWritten} of {s.written}{g.passed.written ? '' : ', not passed'}</td></tr>
            {g.shortMarks > 0 && <tr><th>Short answers</th><td>{g.gotShort} / {g.shortMarks}</td><td>{g.scaled.short} / {s.short}</td></tr>}
            <tr><th>MCQ</th><td>{g.right} / {c.exam.mcq.length}</td><td>{g.scaled.mcq} / {s.mcq}</td><td>{s.passMcq}{g.passed.mcq ? '' : ', not passed'}</td></tr>
          </tbody>
        </table>
      </section>
      {c.exam.cq.map((q, n) => q.parts.map((p, i) => (
        <section key={`${n}-${i}`} className="card fb">
          <div className="fb-head"><b>{p.key}. {p.q}</b><span className={`marks ${g.cq[n][i].score === p.marks ? 'full' : 'part'}`}>{g.cq[n][i].score}/{p.marks}</span></div>
          {a.answers.scan && <blockquote className="read-text"><small className="muted">Shikhi read:</small> {a.answers.cq[n][i] || 'Nothing found for this part'}</blockquote>}
          <Points steps={g.cq[n][i].steps} />
          {g.cq[n][i].byTeacher && <p className="muted">Mark set by your teacher.</p>}
          {keys.includes(`${n}-${i}`) && <p className="chip new wrap">Your teacher will mark this answer</p>}
          <details><summary>Model answer</summary><p>{p.model}</p></details>
        </section>
      )))}
      {short.map((q, i) => (
        <section key={`s-${i}`} className="card fb">
          <div className="fb-head"><b>{i + 1}. {q.q}</b><span className={`marks ${g.short[i].score === q.marks ? 'full' : 'part'}`}>{g.short[i].score}/{q.marks}</span></div>
          <blockquote>{a.answers.short?.[i] || <span className="muted">No answer</span>}</blockquote>
          <Points steps={g.short[i].steps} />
          {g.short[i].byTeacher && <p className="muted">Mark set by your teacher.</p>}
          {keys.includes(`s-${i}`) && <p className="chip new wrap">Your teacher will mark this answer</p>}
          <details><summary>Model answer</summary><p>{q.model}</p></details>
        </section>
      ))}
      <section className="card">
        <h2>MCQ answers</h2>
        <ul className="fb-steps">
          {c.exam.mcq.map((q, i) => { const ok = a.answers.mcq[i] === q.answer; return <li key={i} className={ok ? 'ok' : 'miss'}>{ok ? <Check size={16} aria-label="Right" /> : <X size={16} aria-label="Wrong" />} <span>{q.q} <b>{q.options[q.answer]}</b></span></li> })}
        </ul>
      </section>
      {a.final && <Remark c={c} a={a} />}
      {onClear && <button className="link plain" onClick={onClear}>Clear this result and sit again (demo only)</button>}
    </>
  )
}

const hm = (t) => new Date(t).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' })
// One line on how and when the CQ sheets came in.
export const handInLine = (ans) => ans.scan
  ? `CQ sheets: ${ans.scan.pages} page${ans.scan.pages > 1 ? 's' : ''} uploaded at ${hm(ans.scan.at)}, before the ${hm(ans.deadline)} deadline.`
  : `No CQ sheets were uploaded before the ${hm(ans.deadline)} deadline, so CQ scores 0.`

export function Points({ steps }) {
  return <ul className="fb-steps">{steps.map((s, i) => <li key={i} className={s.ok ? 'ok' : 'miss'}>{s.ok ? <Check size={16} aria-label="Found" /> : <X size={16} aria-label="Missing" />} {s.step}{s.by === 'meaning' && <span className="chip by-meaning">in other words</span>}</li>)}</ul>
}

// Free re-mark within 7 days: a second verified teacher marks the whole paper without seeing the name or the first marks.
function Remark({ c, a }) {
  if (a.remark?.status === 'asked') return <p className="muted">Re-mark asked. A second teacher is marking your paper without your name or the first marks.</p>
  if (a.remark?.status === 'done') return <p className="muted">Re-marked by a second teacher: {a.remark.changed.length ? `${a.remark.changed.length} part${a.remark.changed.length > 1 ? 's' : ''} changed. The marks above are the new ones.` : 'the marks stayed the same.'}</p>
  if (!canRemark(a, serverNow())) return null
  return (
    <section className="card pay-row">
      <div><b>Think a mark is wrong?</b><p className="muted">Ask for a free re-mark within 7 days. Marks can go up or down.</p></div>
      <button className="btn small ghost" onClick={() => act('remark', { course: c.id }).catch(() => {})}>Ask for a re-mark</button>
    </section>
  )
}
