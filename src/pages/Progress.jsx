import { Flame, Clock, Trophy } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import useCountUp from '../hooks/useCountUp.js'
import { mastery, mistakes, student, weekMinutes } from '../utils/data.js'

function Stat({ icon: Icon, value, suffix, label }) {
  const n = useCountUp(value)
  return (
    <div className="card stat">
      <Icon size={22} aria-hidden="true" />
      <strong>{n}{suffix}</strong>
      <span>{label}</span>
    </div>
  )
}

export default function Progress() {
  const weekTotal = weekMinutes.reduce((a, d) => a + d.min, 0)
  const peak = Math.max(...weekMinutes.map((d) => d.min))
  return (
    <>
      <PageHead kicker="This week" title="Physics up 9 points since the quick check">
        Weak topics are shrinking. Chemistry needs the most attention before the class test.
      </PageHead>
      <div className="stats">
        <Stat icon={Clock} value={weekTotal} suffix=" min" label="studied this week" />
        <Stat icon={Flame} value={student.streak} suffix=" days" label="current streak" />
        <Stat icon={Trophy} value={7} suffix="" label="weak topics mastered" />
      </div>
      <div className="grid-2">
        <section className="card">
          <div className="card-head"><h2>Mastery by subject</h2><span className="muted">vs last week</span></div>
          <ul className="mastery">
            {mastery.map((m) => (
              <li key={m.subject}>
                <span>{m.subject}</span>
                <div className="meter"><span className={m.pct < 55 ? 'low' : ''} style={{ width: `${m.pct}%` }} /></div>
                <b>{m.pct}%</b>
                <em className={m.change < 0 ? 'down' : 'up'}>{m.change > 0 ? '+' : ''}{m.change}</em>
              </li>
            ))}
          </ul>
        </section>
        <section className="card">
          <div className="card-head"><h2>Minutes per day</h2><span className="muted">goal 25</span></div>
          <div className="cols" role="img" aria-label={`Minutes per day: ${weekMinutes.map((d) => `${d.day} ${d.min}`).join(', ')}`}>
            {weekMinutes.map((d) => (
              <div key={d.day} className="col">
                <small>{d.min}</small>
                <span className={d.min >= 25 ? 'hit' : ''} style={{ height: `${(d.min / peak) * 100}%` }} />
                <b>{d.day}</b>
              </div>
            ))}
          </div>
        </section>
      </div>
      <section className="card">
        <div className="card-head"><h2>Mistakes to revisit</h2><span className="muted">Shikhi makes new versions of each</span></div>
        <ul className="mistakes">
          {mistakes.map((m) => <li key={m.topic}><b>{m.topic}</b><span>{m.note}</span><small>{m.when}</small></li>)}
        </ul>
      </section>
    </>
  )
}
