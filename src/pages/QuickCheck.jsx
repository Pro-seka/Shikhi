import { useState } from 'react'
import { ArrowRight, Lightbulb, RotateCcw } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import { useSynced } from '../utils/api.js'
import ModeTabs from '../components/ModeTabs.jsx'
import { quiz } from '../utils/data.js'
import { xpFor } from '../utils/bank.js'
import { tr } from '../utils/lang.js'

const DONT_KNOW = -1

export default function QuickCheck() {
  const [answers, setAnswers] = useState([])
  const [picked, setPicked] = useState(null)
  const [hinted, setHinted] = useState([])
  const [, setXp] = useSynced('shikhi.xp', 0)
  const i = answers.length
  const finished = i === quiz.length

  const submit = () => {
    const all = [...answers, picked]
    if (all.length === quiz.length) setXp((x) => x + xpFor(all.filter((a, k) => a === quiz[k].answer).length))
    setAnswers(all); setPicked(null)
  }

  if (finished) {
    const right = answers.filter((a, k) => a === quiz[k].answer).length
    return (
      <>
        <PageHead kicker="Quick check · done" title={`${right} of ${quiz.length} correct`}>
          Shikhi updated your weak-topic map. Amber topics move to the top of tomorrow’s plan.
        </PageHead>
        <section className="card">
          <ul className="results">
            {quiz.map((q, k) => {
              const ok = answers[k] === q.answer
              return (
                <li key={k} className={ok ? 'ok' : 'weak'}>
                  <b>{q.topic}</b>
                  <span>{ok && hinted.includes(k) ? 'Got it with a hint — one more practice added' : ok ? tr('Got it') : answers[k] === DONT_KNOW ? 'Said জানি না — added to plan' : 'Needs practice — added to plan'}</span>
                </li>
              )
            })}
          </ul>
          <div className="row">
            <a className="btn" href="#today">{tr('See updated plan')} <ArrowRight size={18} aria-hidden="true" /></a>
            <button className="btn ghost" onClick={() => { setAnswers([]); setHinted([]) }}><RotateCcw size={18} aria-hidden="true" /> {tr('Try again')}</button>
          </div>
        </section>
      </>
    )
  }

  const q = quiz[i]
  return (
    <>
      <ModeTabs current="check" />
      <PageHead kicker={`Question ${i + 1} of ${quiz.length} · ${q.topic}`} title={tr('Quick check')}>
        One question at a time. “জানি না” is a real answer — it helps Shikhi plan better.
      </PageHead>
      <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={quiz.length} aria-valuenow={i}>
        <span style={{ width: `${(i / quiz.length) * 100}%` }} />
      </div>
      <>
        <section key={i} className="card quiz">
          <h2 className="q">{q.q}</h2>
          <div className="options" role="radiogroup" aria-label="Answers">
            {q.options.map((o, k) => (
              <button key={k} role="radio" aria-checked={picked === k} className="option" onClick={() => setPicked(k)}>
                <span className="letter">{'কখগঘ'[k]}</span>{o}
              </button>
            ))}
            <button role="radio" aria-checked={picked === DONT_KNOW} className="option dk" onClick={() => setPicked(DONT_KNOW)}>জানি না · I don’t know</button>
          </div>
          {hinted.includes(i)
            ? <p className="hint"><Lightbulb size={16} aria-hidden="true" /> {q.hint}</p>
            : <button className="link plain" onClick={() => setHinted([...hinted, i])}><Lightbulb size={16} aria-hidden="true" /> Hint</button>}
          <button className="btn" disabled={picked === null} onClick={submit}>
            {i === quiz.length - 1 ? tr('Finish') : tr('Next')} <ArrowRight size={18} aria-hidden="true" />
          </button>
        </section>
      </>
    </>
  )
}
