// Practice for school students: a hub, a test on your own rules, and a question bank with explanations.
// Structure (quick practice, self-made mock test, question bank, league) studied from chorcha.net; Shikhi's own design and questions.
import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Flame, Library, PenLine, RotateCcw, Timer, Trophy, X, Zap } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import { useSynced } from '../utils/api.js'
import QuickCheck from './QuickCheck.jsx'
import QBank from './QBank.jsx'
import useStored from '../hooks/useStored.js'
import { bank, chaptersOf, league, pickTest, scoreTest, subjects, xpFor } from '../utils/bank.js'
import { student } from '../utils/data.js'
import { tr } from '../utils/lang.js'

const L = 'কখগঘ'
const toggle = (list, x) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x])
const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export default function Practice({ id }) {
  if (id === 'quick') return <QuickCheck />
  if (id === 'test') return <OwnTest />
  if (id === 'bank' || id?.startsWith('bank/')) return <QBank path={id.split('/').slice(1)} />
  return <Hub />
}

const Back = () => <a className="link back" href="#check"><ArrowLeft size={18} aria-hidden="true" /> {tr('All practice')}</a>

function Hub() {
  const [xp] = useSynced('shikhi.xp', 0)
  const me = league(student.name, xp).find((r) => r.me)
  const tiles = [
    ['#check/quick', Zap, tr('Quick practice'), '5 questions, about 3 minutes. Builds tomorrow’s plan.', 'green'],
    ['#check/test', Timer, tr('Make your own test'), tr('Pick subjects, chapters, how many questions and the time.'), 'gold'],
    ['#bank', Library, tr('Question bank'), `${bank.length} SSC and HSC questions, chapter-wise, with admission sets.`, 'blue'],
    ['#cq', PenLine, tr('CQ checker'), tr('Write a creative answer and see the marks it would get.'), 'red'],
  ]
  return (
    <>
      <PageHead kicker="অনুশীলন · Practice" title={<>{tr('Practice your way,')} <span className="gold">{tr('any time')}</span></>}>
        Short sets, your own mock tests and a bank of questions with answers explained.
      </PageHead>
      <a className="card score-strip" href="#progress">
        <span><Zap size={20} aria-hidden="true" /><b className="count">{xp}</b> XP this week</span>
        <span><Trophy size={20} aria-hidden="true" /> Rank <b className="count">{me.rank}</b> in your league</span>
        <span><Flame size={20} aria-hidden="true" /><b className="count">{student.streak}</b> day streak</span>
      </a>
      <div className="tiles">
        {tiles.map(([href, Icon, title, text, tone]) => (
          <a key={href} href={href} className={`card tile ${tone}`}>
            <span className="tile-icon"><Icon size={24} aria-hidden="true" /></span>
            <b>{title}</b>
            <span className="muted">{text}</span>
            <ArrowRight className="tile-go" size={20} aria-hidden="true" />
          </a>
        ))}
      </div>
    </>
  )
}

// A mock test on your own rules: set it up, answer against the clock, then see marks, XP and explanations.
function OwnTest() {
  const [rules, setRules] = useStored('shikhi.testRules', { subjects: [], chapters: [], n: 10, minutes: 10, negative: false })
  const [test, setTest] = useState(null)
  const [, setXp] = useSynced('shikhi.xp', 0)
  const set = (k, v) => setRules((r) => ({ ...r, [k]: v }))
  const chapters = rules.subjects.length ? chaptersOf(rules.subjects) : []
  const pool = pickTest({ ...rules, n: 999 }).length
  const start = () => setTest({ questions: pickTest(rules), answers: [], ends: Date.now() + rules.minutes * 60e3, done: false })

  if (test?.done) return <Result test={test} rules={rules} again={start} reset={() => setTest(null)} />
  // XP is added when the test is handed in (an event, so it counts once)
  const finish = () => { if (test.done) return; setXp((x) => x + xpFor(scoreTest(test.questions, test.answers).right)); setTest({ ...test, done: true }) }
  if (test) return <Run test={test} setTest={setTest} finish={finish} negative={rules.negative} />
  return (
    <>
      <Back />
      <PageHead kicker="নিজের নিয়মে টেস্ট" title={tr('Make your own test')}>{tr('Choose what to practise. Leave subjects empty to mix them all.')}</PageHead>
      <section className="card form builder">
        <fieldset className="choice"><legend>{tr('Subjects')}</legend>
          <div className="chips">{subjects.map((s) => <button type="button" key={s} className="chip btn-chip pick" aria-pressed={rules.subjects.includes(s)} onClick={() => setRules((r) => ({ ...r, subjects: toggle(r.subjects, s), chapters: [] }))}>{s}</button>)}</div>
        </fieldset>
        <fieldset className="choice"><legend>{tr('Chapters')} <small className="muted">(optional)</small></legend>
          {!chapters.length && <p className="muted">{tr('Pick a subject first to choose its chapters.')}</p>}
          <div className="chips">{chapters.map((c) => <button type="button" key={c} className="chip btn-chip pick" aria-pressed={rules.chapters.includes(c)} onClick={() => set('chapters', toggle(rules.chapters, c))}>{c}</button>)}</div>
        </fieldset>
        <div className="form-row">
          <label>{tr('Questions')}<select value={rules.n} onChange={(e) => set('n', Number(e.target.value))}>{[5, 10, 15, 20, 25].map((n) => <option key={n} value={n}>{n} questions</option>)}</select></label>
          <label>{tr('Time')}<select value={rules.minutes} onChange={(e) => set('minutes', Number(e.target.value))}>{[3, 5, 10, 15, 20, 25].map((m) => <option key={m} value={m}>{m} minutes</option>)}</select></label>
        </div>
        <label className="toggle-row"><span><b>{tr('Negative marking')}</b><small>{tr('Take 0.25 off for each wrong answer, like admission tests.')}</small></span><input type="checkbox" checked={rules.negative} onChange={(e) => set('negative', e.target.checked)} /></label>
        <p className="muted">{pool ? `${Math.min(pool, rules.n)} of ${pool} matching questions will be picked at random.` : tr('No questions match. Pick other chapters.')}</p>
        <button className="btn" disabled={!pool} onClick={start}>{tr('Start the test')} <ArrowRight size={18} aria-hidden="true" /></button>
      </section>
    </>
  )
}

function Run({ test, setTest, finish, negative }) {
  const [now, setNow] = useState(Date.now())
  const left = Math.max(0, Math.round((test.ends - now) / 1000))
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  useEffect(() => { if (!left) finish() }, [left]) // time is up: hand in what is answered
  const answered = test.answers.filter((a) => a != null).length
  const pick = (i, k) => setTest((t) => { const a = [...t.answers]; a[i] = k; return { ...t, answers: a } })
  return (
    <>
      <div className={`clock${left < 60 ? ' low' : ''}`} role="timer" aria-live={left < 60 ? 'polite' : 'off'}><b>{clock(left)}</b><span>{answered} of {test.questions.length} answered{negative ? ' · negative marking' : ''}</span></div>
      {test.questions.map((q, i) => (
        <fieldset key={q.id} className="card mcq">
          <legend><span className="chip">{q.subject} · {q.chapter}</span> {i + 1}. {q.q}</legend>
          <div className="options">
            {q.options.map((o, k) => (
              <label key={k} className="option">
                <input type="radio" className="sr-only" name={q.id} checked={test.answers[i] === k} onChange={() => pick(i, k)} />
                <span className="letter">{L[k]}</span>{o}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <button className="btn start" onClick={finish}>{tr('Hand in')} <Check size={18} aria-hidden="true" /></button>
    </>
  )
}

function Result({ test, rules, again, reset }) {
  const s = scoreTest(test.questions, test.answers, rules.negative)
  const earned = xpFor(s.right)
  return (
    <>
      <Back />
      <PageHead kicker={tr('Test done')} title={`${s.right} of ${test.questions.length} correct`}>
        {rules.negative ? `${s.marks} marks after negative marking. ` : ''}{s.wrong} wrong, {s.skipped} skipped. Read the explanations below, then try again.
      </PageHead>
      <div className="stats">
        <div className="card stat"><Check size={22} aria-hidden="true" /><strong className="count">{s.right}</strong><span>correct</span></div>
        <div className="card stat"><X size={22} aria-hidden="true" /><strong className="count">{s.wrong}</strong><span>wrong</span></div>
        <div className="card stat"><Zap size={22} aria-hidden="true" /><strong>+<span className="count">{earned}</span></strong><span>{tr('XP earned')}</span></div>
      </div>
      <section className="card">
        <ol className="review">
          {test.questions.map((q, i) => {
            const a = test.answers[i]
            const state = a == null ? 'skip' : a === q.answer ? 'ok' : 'bad'
            return (
              <li key={q.id} className={state}>
                <p><b>{i + 1}. {q.q}</b></p>
                <p>{state === 'ok' ? <><Check size={16} aria-hidden="true" /> {L[a]}. {q.options[a]}</> : <>{state === 'bad' ? <><X size={16} aria-hidden="true" /> You: {L[a]}. {q.options[a]} · </> : 'Skipped · '}Right: {L[q.answer]}. {q.options[q.answer]}</>}</p>
                <p className="why">{q.why}</p>
              </li>
            )
          })}
        </ol>
        <div className="row">
          <button className="btn" onClick={again}><RotateCcw size={18} aria-hidden="true" /> Same rules, new questions</button>
          <button className="btn ghost" onClick={reset}>{tr('Change the rules')}</button>
        </div>
      </section>
    </>
  )
}
