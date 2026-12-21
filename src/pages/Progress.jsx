import { Flame, Clock, Trophy, Zap } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import { useSynced } from '../utils/api.js'
import { mastery, mistakes, student, weekMinutes } from '../utils/data.js'
import { league } from '../utils/bank.js'
import { tr } from '../utils/lang.js'

function Stat({ icon: Icon, value, suffix, label }) {
  return (
    <div className="card stat">
      <Icon size={22} aria-hidden="true" />
      <strong>{value}{suffix}</strong>
      <span>{label}</span>
    </div>
  )
}

export default function Progress() {
  const weekTotal = weekMinutes.reduce((a, d) => a + d.min, 0)
  const peak = Math.max(...weekMinutes.map((d) => d.min))
  const [xp] = useSynced('shikhi.xp', 0)
  const table = league(student.name, xp)
  return (
    <>
      <PageHead kicker={tr('This week')} title={tr('Physics up 9 points since the quick check')}>
        Weak topics are shrinking. Chemistry needs the most attention before the class test.
      </PageHead>
      <div className="stats">
        <Stat icon={Clock} value={weekTotal} suffix=" min" label="studied this week" />
        <Stat icon={Flame} value={student.streak} suffix=" days" label="current streak" />
        <Stat icon={Trophy} value={7} suffix="" label="weak topics mastered" />
      </div>
      <section className="card">
        <div className="card-head"><h2><Trophy size={20} aria-hidden="true" /> {tr('This week’s league')}</h2><span className="muted">{tr('Top 3 move up a league on Saturday')}</span></div>
        <ol className="league">
          {table.map((r) => (
            <li key={r.name} className={r.me ? 'me' : r.rank <= 3 ? 'top' : ''}>
              <span className="rank">{r.rank}</span>
              <span className="avatar" aria-hidden="true">{r.name[0]}</span>
              <span>{r.me ? `${r.name} (you)` : r.name}{r.sample && <small className="muted"> · sample</small>}</span>
              <b><Zap size={16} aria-hidden="true" /> {r.xp} XP</b>
            </li>
          ))}
        </ol>
        <a className="link" href="#check">{tr('Earn XP: 10 for each right answer, 20 for each set you finish')}</a>
      </section>
      <div className="grid-2">
        <section className="card">
          <div className="card-head"><h2>{tr('Mastery by subject')}</h2><span className="muted">{tr('vs last week')}</span></div>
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
          <div className="card-head"><h2>{tr('Minutes per day')}</h2><span className="muted">{tr('goal 25')}</span></div>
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
        <div className="card-head"><h2>{tr('Mistakes to revisit')}</h2><span className="muted">{tr('Shikhi makes new versions of each')}</span></div>
        <ul className="mistakes">
          {mistakes.map((m) => <li key={m.topic}><b>{m.topic}</b><span>{m.note}</span><small>{m.when}</small></li>)}
        </ul>
      </section>
      <a className="link" href="#parent">{tr('Weekly report for parents')}</a>
    </>
  )
}
