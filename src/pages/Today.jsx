import useMe from '../hooks/useMe.js'
import { useState } from 'react'
import { ArrowRight, Bell, Flame, Target } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import PlanItem from '../components/PlanItem.jsx'
import ProgressRing from '../components/ProgressRing.jsx'
import { exams, student, todayPlan, friendStreak } from '../utils/data.js'
import { dateLocale, tr } from '../utils/lang.js'

export default function Today() {
  const me = useMe()
  const [done, setDone] = useState(() => new Set([4]))
  const toggle = (id) => setDone((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })
  const total = todayPlan.reduce((a, p) => a + p.minutes, 0)
  const doneMin = todayPlan.filter((p) => done.has(p.id)).reduce((a, p) => a + p.minutes, 0)
  const next = todayPlan.find((p) => !done.has(p.id))

  return (
    <>
      <PageHead kicker={tr('Today')} title={new Date().toLocaleDateString(dateLocale(), { weekday: 'long', day: 'numeric', month: 'long' })}>
        Your plan is ready. Weak topics come first, built toward your Physics class test.
      </PageHead>

      <section className="hero card">
        <div className="hero-ring">
          <ProgressRing value={doneMin} max={total} size={128}>
            <strong>{doneMin}<span>/{total}</span></strong>
            <small>minutes</small>
          </ProgressRing>
          <div>
            <p className="hero-next">{next ? <>{tr('Next up:')} <b>{next.task}</b></> : <b>{tr('All done for today')}</b>}</p>
            <div className="chips">
              {exams.map((e) => <span key={e.label} className="chip"><Target size={14} aria-hidden="true" /> {e.label} · {e.days} days</span>)}
            </div>
            {next && <a className="btn small" href="#cq">{tr('Start task')} <ArrowRight size={18} aria-hidden="true" /></a>}
          </div>
        </div>
      </section>

      <div className="grid-2">
        <section className="card">
          <div className="card-head"><h2>{tr('Today’s plan')}</h2><span className="muted">{todayPlan.length} tasks · {total} min</span></div>
          <ul className="plan">
            {todayPlan.map((p, i) => <PlanItem key={p.id} item={p} index={i} done={done.has(p.id)} onToggle={() => toggle(p.id)} />)}
          </ul>
        </section>

        <aside className="stack-col">
          <section className="card streak">
            <Flame size={32} aria-hidden="true" />
            <div><strong>{student.streak} days</strong><span>study streak — your best yet</span></div>
            <ol className="dots" aria-label="Last 7 days, all studied">
              {Array.from({ length: 7 }, (_, i) => <li key={i} />)}
            </ol>
            <p className="freeze">❄ {student.freezes} streak freezes saved: used automatically on power-cut or exam days.</p>
            <p className="friends">Friend streak with {friendStreak.map((f) => `${f.name} (${f.days})`).join(', ')}</p>
          </section>
          <section className="card nudge">
            <Bell size={22} aria-hidden="true" />
            <div>
              <b>{tr('Evening check-in · 8:30 PM')}</b>
              <p>{tr('Shikhi will ask about today and run a 3-minute review of your mistakes.')}</p>
            </div>
          </section>
          <section className="card tip">
            <b>{tr('Stuck?')}</b>
            <p>{tr('Every practice question has a Hint button. For a homework photo or voice question, ask Shikhi.')}</p>
            <a className="link" href="#ask">{tr('Ask with a photo')} <ArrowRight size={16} aria-hidden="true" /></a>
          </section>
        </aside>
      </div>
    </>
  )
}
