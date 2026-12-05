import { useState } from 'react'
import { ArrowRight, Bell, Flame, Target } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import PlanItem from '../components/PlanItem.jsx'
import ProgressRing from '../components/ProgressRing.jsx'
import Img from '../components/Img.jsx'
import { exams, photos, student, todayPlan } from '../utils/data.js'

export default function Today() {
  const [done, setDone] = useState(() => new Set([4]))
  const toggle = (id) => setDone((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })
  const total = todayPlan.reduce((a, p) => a + p.minutes, 0)
  const doneMin = todayPlan.filter((p) => done.has(p.id)).reduce((a, p) => a + p.minutes, 0)
  const next = todayPlan.find((p) => !done.has(p.id))

  return (
    <>
      <PageHead kicker="শুভ সকাল · Saturday, 5 December" title={`Good morning, ${student.name}`}>
        Your plan is ready. Weak topics come first, built toward your Physics class test.
      </PageHead>

      <section className="hero card">
        <div className="hero-ring">
          <ProgressRing value={doneMin} max={total} size={128}>
            <strong>{doneMin}<span>/{total}</span></strong>
            <small>minutes</small>
          </ProgressRing>
          <div>
            <p className="hero-next">{next ? <>Next up: <b>{next.task}</b></> : <b>All done for today. শাবাশ!</b>}</p>
            <div className="chips">
              {exams.map((e) => <span key={e.label} className="chip"><Target size={14} aria-hidden="true" /> {e.label} · {e.days} days</span>)}
            </div>
            {next && <a className="btn small" href="#cq">Start task <ArrowRight size={18} aria-hidden="true" /></a>}
          </div>
        </div>
        <Img src={photos.study} alt="Student writing in a notebook at a desk" className="hero-img" />
      </section>

      <div className="grid-2">
        <section className="card">
          <div className="card-head"><h2>Today’s plan</h2><span className="muted">{todayPlan.length} tasks · {total} min</span></div>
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
          </section>
          <section className="card nudge">
            <Bell size={22} aria-hidden="true" />
            <div>
              <b>Evening check-in · 8:30 PM</b>
              <p>Shikhi will ask about today and run a 3-minute review of your mistakes.</p>
            </div>
          </section>
          <section className="card tip">
            <b>Not sure about a question?</b>
            <p>Ask Shikhi in Bangla, Banglish, by voice or with a photo. You get a hint first.</p>
            <a className="link" href="#ask">Open Ask Shikhi <ArrowRight size={16} aria-hidden="true" /></a>
          </section>
        </aside>
      </div>
    </>
  )
}
