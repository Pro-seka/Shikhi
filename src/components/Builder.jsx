import { useState } from 'react'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import PageHead from './PageHead.jsx'
import { SCHEMES, schemeOf } from '../utils/grade.js'
import { MIN_MCQ, PAY, PRICES, REVIEW, SEATS, blankCq, blankMcq, blankShort, endDate, examMinutes, isFinal, isTeacher, missing, reviewDue, showDate } from '../utils/uni.js'
import { exampleAcademic } from '../utils/uniData.js'

const swap = (list, i, patch) => list.map((x, k) => (k === i ? { ...x, ...patch } : x))

// Course editor. Every change is saved as it is typed. A live course can't be edited, so all students get the same course and exam.
export default function Builder({ c, uni, me }) {
  const career = c.kind === 'career'
  const verified = isTeacher(uni.teachers, me.id)
  const pendingCheck = uni.teachers.find((t) => t.id === me.id)?.status
  const review = reviewDue(c, uni.courses)
  const left = missing(c, { verified, review })
  const [school, setSchool] = useState('')
  // Any change clears the sign-offs and the second teacher's OK: people approve the final version only.
  const set = (patch) => uni.save('courses', { ...c, signed: {}, review: c.review?.note ? { ...c.review, status: 'edited' } : null, ...patch })
  const publish = () => { uni.save('courses', { ...c, live: true }); location.hash = 'studio' }

  if (c.live) return <><PageHead title={c.title}>This course is live. Live courses can’t be changed, so every student gets the same one.</PageHead><a className="btn start" href="#studio">Back to studio</a></>
  return (
    <>
      <a className="link" href="#studio"><ArrowLeft size={18} aria-hidden="true" /> Studio</a>
      <PageHead title={c.title || 'New chapter course'}>{career ? `${c.job.title} · from ${c.job.posts} job posts · ${SEATS} seats` : 'Plan the weeks, then write the exam that ends them.'}</PageHead>
      {!career && <button className="link plain start" onClick={() => set(exampleAcademic)}>Fill with an example</button>}

      <section className="card form">
        <label>Course title<input maxLength={80} value={c.title} onChange={(e) => set({ title: e.target.value })} /></label>
        {!career && (
          <div className="form-row three">
            <label>Class<select value={c.klass} onChange={(e) => set({ klass: e.target.value })}>{['Class 6–8', 'Class 9–10', 'Class 11–12'].map((k) => <option key={k}>{k}</option>)}</select></label>
            <label>Subject<input maxLength={40} value={c.subject} onChange={(e) => set({ subject: e.target.value })} /></label>
            <label>Chapter<input maxLength={60} value={c.chapter} onChange={(e) => set({ chapter: e.target.value })} /></label>
          </div>
        )}
        {!career && (
          <label>Price
            <select value={c.price ?? 0} onChange={(e) => set({ price: Number(e.target.value) })}>
              <option value={0}>Free to follow (exam pack Tk {PRICES.pack})</option>
              {[300, 500, 1000, 2500, 4000, PRICES.courseMax].map((p) => <option key={p} value={p}>Sell it: Tk {p.toLocaleString('en-IN')}</option>)}
            </select>
            <small className="muted">{c.price ? `You keep Tk ${Math.round(c.price * PAY.share).toLocaleString('en-IN')} (${PAY.share * 100}%) of each sale, or Tk ${Math.round(c.price * PAY.ownShare).toLocaleString('en-IN')} (${PAY.ownShare * 100}%) when the student comes through your own link. Shikhi runs the exam, the marking help and the bKash payments.` : `Students follow it free and pay Tk ${PRICES.pack} for each exam. You earn Tk ${PAY.paper} for each CQ paper you mark. Or sell it yourself for Tk 300 to Tk ${PRICES.courseMax.toLocaleString('en-IN')}.`}</small>
          </label>
        )}
        <div className="form-row">
          <label>Starts<input type="date" value={c.start} onChange={(e) => e.target.value && set({ start: e.target.value })} /></label>
          <label>Weeks<input type="number" min="1" max="26" value={c.weeks} onChange={(e) => set({ weeks: Math.max(1, Math.min(26, Math.trunc(Number(e.target.value)) || 1)) })} /></label>
        </div>
        <p className="muted">{career ? 'Ends' : 'Exam opens'} {showDate(endDate(c))}.</p>
      </section>

      {career && (
        <label className="card agree">
          <input type="checkbox" checked={!!c.sampleData} onChange={(e) => set({ sampleData: e.target.checked })} />
          <span>This project uses sample data, not a company’s live work. A company that wants to use a student’s work pays the student first.</span>
        </label>
      )}
      {career ? <Milestones c={c} set={set} /> : <><Weeks c={c} set={set} /><ExamEditor c={c} set={(exam) => set({ exam: { ...c.exam, ...exam } })} /></>}

      <section className="card ready" aria-live="polite">
        <h2>{left.length ? 'Before you can publish' : 'Ready to publish'}</h2>
        {left.length > 0 && <ul className="rules">{left.map((t) => <li key={t}>{t}</li>)}</ul>}
        {!career && !verified && (pendingCheck === 'pending' ? <p className="muted">Shikhi staff are checking your school ID. You can publish once they approve.</p> :
          <form className="form" onSubmit={(e) => { e.preventDefault(); uni.save('teachers', { id: me.id, school: school.trim() }) }}>
            <label>Your school or college<input required minLength={3} maxLength={100} value={school} onChange={(e) => setSchool(e.target.value)} /></label>
            <p className="muted">{pendingCheck === 'rejected' ? 'Shikhi staff could not confirm this. Check the name and send it again.' : 'Shikhi staff check your teacher ID with the school before your first exam goes live.'}</p>
            <button className="btn small ghost">Send for checking</button>
          </form>
        )}
        {!career && review && (
          <>
            <p className="muted">{{ sent: 'Sent. Waiting for a second teacher.', ok: `${c.review?.by} approved this exam.`, changes: `${c.review?.by} asked for changes: ${c.review?.note}`, edited: `${c.review?.by} asked for: ${c.review?.note}` }[c.review?.status] ?? 'This exam needs a second teacher’s OK. Your first one always does, then about 1 in 10.'}</p>
            {(!c.review || c.review.status === 'edited') && <button className="btn small ghost start" disabled={left.some((t) => t !== REVIEW)} onClick={() => uni.save('courses', { ...c, review: { status: 'sent' } })}>Send to a second teacher</button>}
          </>
        )}
        {career && (
          <p className="muted">
            {c.signed[me.role] ? 'You signed this version. You are its only designer.' : 'You are this course’s only designer. Sign off when it is ready.'}
          </p>
        )}
        <div className="row flush">
          {career && !c.signed[me.role] && <button className="btn small ghost" disabled={left.some((t) => !t.endsWith('sign-off'))} onClick={() => uni.save('courses', { ...c, signed: { ...c.signed, [me.role]: true } })}>Sign off this version</button>}
          <button className="btn small" disabled={left.length > 0} onClick={publish}>Publish course</button>
        </div>
      </section>
    </>
  )
}

function Milestones({ c, set }) {
  const ms = c.milestones
  return (
    <section className="stack-col">
      <div className="card-head tight"><h2>The project, in hand-ins</h2><button className="btn small ghost" onClick={() => set({ milestones: [...ms.slice(0, -1), { title: '', deliverable: '', proves: [] }, ms.at(-1)] })}><Plus size={18} aria-hidden="true" /> Add</button></div>
      {ms.map((m, i) => (
        <div key={i} className="card form">
          <label>{isFinal(c, i) ? 'Final project, checked by the expert and defended live' : `Hand-in ${i + 1}, checked by a classmate`}<input maxLength={80} value={m.title} onChange={(e) => set({ milestones: swap(ms, i, { title: e.target.value }) })} /></label>
          <label>What the student hands in<textarea rows={2} maxLength={300} value={m.deliverable} onChange={(e) => set({ milestones: swap(ms, i, { deliverable: e.target.value }) })} /></label>
          <div className="chips" role="group" aria-label="Skills this shows">
            <span className="muted">Shows:</span>
            {c.skills.map((s) => <button key={s} type="button" className="chip btn-chip pick" aria-pressed={m.proves.includes(s)} onClick={() => set({ milestones: swap(ms, i, { proves: m.proves.includes(s) ? m.proves.filter((x) => x !== s) : [...m.proves, s] }) })}>{s}</button>)}
          </div>
          {ms.length > 2 && !isFinal(c, i) && <button className="link plain start" onClick={() => set({ milestones: ms.filter((_, k) => k !== i) })}><Trash2 size={16} aria-hidden="true" /> Remove</button>}
        </div>
      ))}
    </section>
  )
}

function Weeks({ c, set }) {
  const size = Math.max(c.weeks, c.plan.length)
  return (
    <section className="card form">
      <h2>Timeline</h2>
      {Array.from({ length: c.weeks }, (_, i) => (
        <label key={i}>Week {i + 1}<input maxLength={100} value={c.plan[i] ?? ''} onChange={(e) => set({ plan: Array.from({ length: size }, (_, k) => (k === i ? e.target.value : c.plan[k] ?? '')) })} /></label>
      ))}
    </section>
  )
}

function ExamEditor({ c, set }) {
  const { mcq, cq, scheme, minutes } = c.exam
  const short = c.exam.short ?? []
  const s = schemeOf(c.exam)
  const custom = c.exam.custom ?? { cq: s.cq, short: s.short, mcq: s.mcq }
  const setShort = (i, patch) => set({ short: swap(short, i, patch) })
  const setPart = (n, i, patch) => set({ cq: swap(cq, n, { parts: swap(cq[n].parts, i, patch) }) })
  return (
    <section className="stack-col">
      <h2>Exam</h2>
      <div className="card form">
        <div className="form-row">
          <label>Board scale<select value={scheme} onChange={(e) => set({ scheme: e.target.value })}>{Object.entries(SCHEMES).map(([k, x]) => <option key={k} value={k}>{x.label}</option>)}</select></label>
          <label>Minutes<input type="number" min="5" max="180" value={minutes} onChange={(e) => set({ minutes: Math.trunc(Number(e.target.value)) })} /></label>
        </div>
        {scheme === 'custom' && (
          <div className="form-row">
            {[['cq', 'CQ marks'], ['short', 'Short answer marks'], ['mcq', 'MCQ marks']].map(([k, label]) => (
              <label key={k}>{label}<input type="number" min="0" max="100" value={custom[k]} onChange={(e) => set({ custom: { ...custom, [k]: Math.max(0, Math.trunc(Number(e.target.value))) } })} /></label>
            ))}
          </div>
        )}
        <p className="muted">About {examMinutes(c.exam)} minutes suits this paper. Pass marks: written (CQ{s.short ? ' + short answers' : ''}) {s.passWritten} of {s.written}, MCQ {s.passMcq} of {s.mcq}. Boards change the paper often: check the latest notice.</p>
        <fieldset className="choice">
          <legend>Where students sit it</legend>
          <label className="agree"><input type="radio" name="place" checked={(c.exam.place ?? 'home') === 'centre'} onChange={() => set({ place: 'centre' })} /><span><b>At a school or centre (best for final exams).</b> You open the exam room there and read out a start code.</span></label>
          <label className="agree"><input type="radio" name="place" checked={(c.exam.place ?? 'home') === 'home'} onChange={() => set({ place: 'home' })} /><span><b>At home.</b> Anyone getting an A+ has a 5-minute viva with you before the grade counts.</span></label>
        </fieldset>
      </div>

      {mcq.map((q, i) => (
        <details key={i} className="card editor">
          <summary>MCQ {i + 1}{q.q ? `: ${q.q}` : ''}</summary>
          <div className="form">
            <label>Question<input maxLength={300} value={q.q} onChange={(e) => set({ mcq: swap(mcq, i, { q: e.target.value }) })} /></label>
            <p className="muted">Select the right answer.</p>
            {q.options.map((o, k) => (
              <div key={k} className="opt">
                <input type="radio" name={`mcq${i}`} aria-label={`${'কখগঘ'[k]} is right`} checked={q.answer === k} onChange={() => set({ mcq: swap(mcq, i, { answer: k }) })} />
                <input maxLength={120} aria-label={`Option ${'কখগঘ'[k]}`} placeholder={'কখগঘ'[k]} value={o} onChange={(e) => set({ mcq: swap(mcq, i, { options: q.options.map((x, n) => (n === k ? e.target.value : x)) }) })} />
              </div>
            ))}
            {mcq.length > MIN_MCQ && <button className="link plain start" onClick={() => set({ mcq: mcq.filter((_, k) => k !== i) })}><Trash2 size={16} aria-hidden="true" /> Remove</button>}
          </div>
        </details>
      ))}
      <button className="btn small ghost start" onClick={() => set({ mcq: [...mcq, blankMcq()] })}><Plus size={18} aria-hidden="true" /> Add an MCQ</button>

      {short.map((q, i) => (
        <details key={i} className="card editor">
          <summary>Short answer {i + 1}{q.q ? `: ${q.q}` : ''}</summary>
          <div className="form">
            <div className="form-row">
              <label>Question<input maxLength={300} value={q.q} onChange={(e) => setShort(i, { q: e.target.value })} /></label>
              <label>Marks<select value={q.marks} onChange={(e) => { const m = Number(e.target.value); setShort(i, { marks: m, rubric: Array.from({ length: m }, (_, k) => q.rubric[k] ?? { step: '', any: [] }) }) }}><option value={1}>1</option><option value={2}>2</option></select></label>
            </div>
            <label>Model answer<input maxLength={400} value={q.model} onChange={(e) => setShort(i, { model: e.target.value })} /></label>
            {q.rubric.map((r, k) => (
              <div key={k} className="form-row">
                <label>Mark {k + 1} is for<input maxLength={120} value={r.step} onChange={(e) => setShort(i, { rubric: swap(q.rubric, k, { step: e.target.value }) })} /></label>
                <Words value={r.any} onChange={(any) => setShort(i, { rubric: swap(q.rubric, k, { any }) })} />
              </div>
            ))}
            <button className="link plain start" onClick={() => set({ short: short.filter((_, k) => k !== i) })}><Trash2 size={16} aria-hidden="true" /> Remove</button>
          </div>
        </details>
      ))}
      <button className="btn small ghost start" onClick={() => set({ short: [...short, blankShort()] })}><Plus size={18} aria-hidden="true" /> Add a short answer question</button>

      {cq.map((q, n) => (
        <details key={n} className="card editor">
          <summary>CQ {n + 1}{q.stem ? `: ${q.stem.slice(0, 60)}…` : ''}</summary>
          <div className="form">
            <label>উদ্দীপক (stem)<textarea rows={3} maxLength={1200} value={q.stem} onChange={(e) => set({ cq: swap(cq, n, { stem: e.target.value }) })} /></label>
            {q.parts.map((p, i) => (
              <fieldset key={p.key} className="cq-part">
                <legend>{p.key} · {p.marks} mark{p.marks > 1 ? 's' : ''} · {p.level}</legend>
                <label>Question<input maxLength={300} value={p.q} onChange={(e) => setPart(n, i, { q: e.target.value })} /></label>
                <label>Model answer<textarea rows={2} maxLength={2000} value={p.model} onChange={(e) => setPart(n, i, { model: e.target.value })} /></label>
                {p.rubric.map((r, k) => (
                  <div key={k} className="form-row">
                    <label>Mark {k + 1} is for<input maxLength={120} value={r.step} onChange={(e) => setPart(n, i, { rubric: swap(p.rubric, k, { step: e.target.value }) })} /></label>
                    <Words value={r.any} onChange={(any) => setPart(n, i, { rubric: swap(p.rubric, k, { any }) })} />
                    <Words label="Wrong answers students often give (optional)" hint="Helps Shikhi tell a right answer in other words from a wrong one" placeholder="ঘর্ষণের কারণে নড়ে না" sep=";" value={r.wrong ?? []} onChange={(wrong) => setPart(n, i, { rubric: swap(p.rubric, k, { wrong }) })} />
                  </div>
                ))}
              </fieldset>
            ))}
            {cq.length > 1 && <button className="link plain start" onClick={() => set({ cq: cq.filter((_, k) => k !== n) })}><Trash2 size={16} aria-hidden="true" /> Remove</button>}
          </div>
        </details>
      ))}
      <button className="btn small ghost start" onClick={() => set({ cq: [...cq, blankCq()] })}><Plus size={18} aria-hidden="true" /> Add a CQ</button>
    </section>
  )
}

// Comma-separated key words, kept as typed while the field has focus.
function Words({ value, onChange, label = 'Accept any of these words', hint, placeholder = 'জড়তা, inertia', sep = ',' }) {
  const [text, setText] = useState(null)
  const type = (e) => { setText(e.target.value); onChange(e.target.value.split(sep).map((w) => w.trim()).filter(Boolean)) }
  return <label>{label}<input maxLength={600} value={text ?? value.join(`${sep} `)} placeholder={placeholder} onBlur={() => setText(null)} onChange={type} />{hint && <small className="muted">{hint}. Separate with “{sep}”.</small>}</label>
}
