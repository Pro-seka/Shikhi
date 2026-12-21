import { useState } from 'react'
import { ArrowLeft, ArrowRight, BadgeCheck, BookOpen, Camera, Check, PenLine, RotateCcw, X } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import ModeTabs from '../components/ModeTabs.jsx'
import ProgressRing from '../components/ProgressRing.jsx'
import { cq } from '../utils/data.js'
import { gradePart } from '../utils/grade.js'
import { judge } from '../utils/meaning.js'
import { allowed } from '../utils/downloads.js'
import { act } from '../utils/api.js'
import MeaningStatus from '../components/MeaningStatus.jsx'

const MAX = cq.parts.reduce((a, p) => a + p.marks, 0)
const blank = () => cq.parts.map(() => '')

export default function CQ() {
  const [answers, setAnswers] = useState(blank)
  const [photos, setPhotos] = useState(blank)
  const [idx, setIdx] = useState(0)
  const [checked, setChecked] = useState(false)
  const [sem, setSem] = useState(null)
  const [busy, setBusy] = useState(false)
  const check = async () => {
    setBusy(true)
    // A phone that downloaded the checker judges here (works offline); others ask the server and download nothing.
    try { setSem(allowed('meaning') ? await judge(cq.parts, answers) : (await act('meaning', { answers }, undefined, { silent: true })).sem) } catch { setSem(null) } // offline or no room: key words only
    setBusy(false); setChecked(true)
  }
  const part = cq.parts[idx]

  const setAnswer = (i, v) => setAnswers((a) => a.map((x, k) => (k === i ? v : x)))
  const onPhoto = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    setPhotos((p) => p.map((x, k) => (k === idx ? f.name : x)))
    setAnswer(idx, cq.sample[idx]) // demo: pretend the handwriting was read
    e.target.value = ''
  }

  if (checked) {
    const results = cq.parts.map((p, i) => gradePart(p, answers[i], sem?.[i]))
    const score = results.reduce((a, r) => a + r.score, 0)
    return (
      <>
        <PageHead kicker={cq.subject} title={score >= 8 ? 'Strong answer' : score >= 5 ? 'Good start — a few steps missing' : 'Let’s fix the missing steps'} />
        <section className="card cq-score">
          <ProgressRing value={score} max={MAX} size={112} label={`${score} of ${MAX} marks`}>
            <strong>{score}<span>/{MAX}</span></strong>
          </ProgressRing>
          <p>Shikhi marked each part step by step, like a board examiner. Missed steps go into tomorrow’s plan.</p>
        </section>
        {cq.parts.map((p, i) => (
          <section key={p.key} className="card fb">
            <div className="fb-head">
              <b>{p.key}. {p.level}</b>
              <span className={`marks ${results[i].score === p.marks ? 'full' : 'part'}`}>{results[i].score}/{p.marks}</span>
            </div>
            <ul className="fb-steps">
              {results[i].steps.map((s) => (
                <li key={s.step} className={s.ok ? 'ok' : 'miss'}>
                  {s.ok ? <Check size={16} aria-label="Done" /> : <X size={16} aria-label="Missing" />} {s.step}{s.by === 'meaning' && <span className="chip by-meaning">in your own words</span>}
                </li>
              ))}
            </ul>
            {p.math && <span className="badge-ok"><BadgeCheck size={15} aria-hidden="true" /> Math checked by code</span>}
            <details>
              <summary>Model answer</summary>
              <p>{p.model}</p>
            </details>
          </section>
        ))}
        <p className="cite"><span><BookOpen size={15} aria-hidden="true" /> {cq.source}</span></p>
        <div className="row">
          <button className="btn" onClick={() => setChecked(false)}><PenLine size={18} aria-hidden="true" /> Revise answers</button>
          <button className="btn ghost" onClick={() => { setAnswers(blank()); setPhotos(blank()); setIdx(0); setChecked(false) }}><RotateCcw size={18} aria-hidden="true" /> Start over</button>
        </div>
      </>
    )
  }

  return (
    <>
      <ModeTabs current="cq" />
      <PageHead kicker={cq.subject} title="CQ checker">
        Write each part like in the exam, or snap your khata. Shikhi marks it step by step.
      </PageHead>

      <section className="card stem">
        <small>উদ্দীপক</small>
        <p>{cq.stem}</p>
      </section>

      <div className="stepper" role="tablist" aria-label="Question parts">
        {cq.parts.map((p, i) => (
          <button key={p.key} role="tab" aria-selected={i === idx} className={answers[i].trim() ? 'filled' : ''} onClick={() => setIdx(i)}>
            <b>{p.key}</b><small>{p.marks} mark{p.marks > 1 ? 's' : ''}</small>
          </button>
        ))}
      </div>

      <>
        <section key={idx} className="card part" role="tabpanel">
          <div className="fb-head"><small className="muted">{part.level}</small><span className="marks">{part.marks}</span></div>
          <label htmlFor={`cq-${idx}`} className="part-q">{part.key}. {part.q}</label>
          <textarea id={`cq-${idx}`} rows={part.marks + 3} value={answers[idx]} onChange={(e) => setAnswer(idx, e.target.value)} placeholder="তোমার উত্তর লেখো… (Bangla, English or Banglish)" />
          <div className="part-tools">
            <label className="btn small ghost">
              <Camera size={18} aria-hidden="true" /> {photos[idx] ? 'Photo read' : 'Snap answer'}
              <input type="file" accept="image/*" onChange={onPhoto} className="sr-only" />
            </label>
            <button className="link" onClick={() => setAnswer(idx, cq.sample[idx])}>Fill sample answer</button>
          </div>
          {photos[idx] && <small className="muted">Read from {photos[idx]} (demo text). Edit it if anything looks wrong.</small>}
        </section>
      </>

      <div className="row nav-row">
        <button className="btn ghost small" disabled={idx === 0} onClick={() => setIdx(idx - 1)}><ArrowLeft size={18} aria-hidden="true" /> Back</button>
        {idx < cq.parts.length - 1
          ? <button className="btn small" onClick={() => setIdx(idx + 1)}>Next part <ArrowRight size={18} aria-hidden="true" /></button>
          : <><button className="btn small" disabled={busy || !answers.some((a) => a.trim())} onClick={check}>{busy ? 'Checking…' : 'Check my answers'} <BadgeCheck size={18} aria-hidden="true" /></button><MeaningStatus /></>}
      </div>
    </>
  )
}
