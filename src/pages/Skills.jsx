// Hands-on skills (হাতের কাজ / কারিগরি শিক্ষা): learn a trade from a checked teacher, prove it to a mentor, then earn.
// Two goals: a job (factories, workshops) or "start my own income" (a homestead farm). Courses are SAMPLES.
import { useState } from 'react'
import { BadgeCheck, CircleCheck, Lock, Sprout, Wrench } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import useMe from '../hooks/useMe.js'
import { SUPPORT, TRADES, readiness, tradeOf } from '../utils/skills.js'
import { tr } from '../utils/lang.js'

const GOALS = [['own', 'Start my own income', Sprout], ['job', 'Get a job', Wrench]]

export default function Skills() {
  const me = useMe()
  const [goal, setGoal] = useState('own')
  // shortcut: ticks, skip tests and bookings live in this screen only (sample courses), move them to the server with real courses
  const [state, setState] = useState({ ticked: {}, tests: [], licence: false, booked: [] })
  const tick = (id, i) => setState((s) => { const t = s.ticked[id] ?? []; return { ...s, ticked: { ...s.ticked, [id]: t.includes(i) ? t.filter((x) => x !== i) : [...t, i] } } })
  return (
    <>
      <PageHead kicker="হাতের কাজ / কারিগরি শিক্ষা" title={tr('Learn a trade, then earn')}>{tr('For anyone 18 or over. No degree needed. A mentor from the trade checks your work and stays with you for 12 months.')}</PageHead>
      <div className="lang" role="group" aria-label={tr("Your goal")}>
        {GOALS.map(([id, label, Icon]) => <button key={id} className="chip btn-chip" aria-pressed={goal === id} onClick={() => setGoal(id)}><Icon size={16} aria-hidden="true" /> {tr(label)}</button>)}
      </div>
      {TRADES.filter((t) => t.goal === goal).map((t) => {
        const ticked = state.ticked[t.id] ?? []
        const r = readiness(t, { ticked, done: state.booked, tests: state.tests, licence: state.licence })
        const booked = state.booked.includes(t.id)
        return (
          <section key={t.id} className="card stack-col" aria-labelledby={`h-${t.id}`}>
            <div className="card-head"><h2 id={`h-${t.id}`}>{tr(t.title)}</h2><span className="chip new">{tr('Sample')}</span></div>
            <p className="muted">{tr(`${t.weeks} weeks · Tk ${t.price} in 2 parts · mentor support for ${SUPPORT.months} months`)}<br />{tr(t.mentor)}</p>
            <details open={!booked}>
              <summary><b>{tr('Before you join')}</b></summary>
              <p className="muted">{tr('Tick what you have. You can still join without everything, but you have been told.')}</p>
              <ul className="list">{t.needs.map((n, i) => <li key={n}><label className="consent"><input type="checkbox" checked={ticked.includes(i)} onChange={() => tick(t.id, i)} /> {tr(n)}</label></li>)}</ul>
              <p><b>{tr('Not included')}:</b> {tr(t.notIncluded)}. <b>{tr('Earning')}:</b> {tr(t.income)}.</p>
              {ticked.length > 0 && r.missing.length > 0 && <p className="note" role="status">{tr(`You are missing ${r.missing.length}.`)} {goal === 'own' ? tr('Mushroom growing needs less space and money.') : tr('Ask the mentor about a partner workshop near you.')}</p>}
            </details>
            {t.after.length > 0 && (
              <div className="stack-col">
                <b>{tr('Finish first')}</b>
                <ul className="list">{t.after.map((id) => {
                  const p = tradeOf(id), met = !r.blocked.includes(id)
                  return <li key={id}><span>{met ? <CircleCheck size={16} aria-hidden="true" /> : <Lock size={16} aria-hidden="true" />} {tr(p.title)} <small className="muted">{met ? tr('Done') : p.safety ? tr('Safety: the course itself, or a licence or NSDA certificate') : tr('The course, or pass its skip test')}</small></span>
                    {!met && !p.safety && <button className="btn small ghost" onClick={() => setState((s) => ({ ...s, tests: [...s.tests, id] }))}>{tr('Pass the skip test (sample)')}</button>}</li>
                })}</ul>
                {t.after.some((id) => tradeOf(id).safety) && <label className="consent"><input type="checkbox" checked={state.licence} onChange={(e) => setState((s) => ({ ...s, licence: e.target.checked }))} /> {tr('I have an electrician licence or NSDA certificate')}</label>}
              </div>
            )}
            {booked ? <p className="chip wrap"><BadgeCheck size={16} aria-hidden="true" /> {tr('Seat booked (sample, test mode)')}</p>
              : <button className="btn" disabled={!r.canJoin || me.role !== 'skills'} onClick={() => setState((s) => ({ ...s, booked: [...s.booked, t.id] }))}>{r.canJoin ? tr(`Join · Tk ${t.price}`) : tr('Finish the courses above first')}</button>}
          </section>
        )
      })}
      <section className="card stack-col">
        <h2>{tr('How your mentor supports you')}</h2>
        <ul className="list">
          <li>{tr('Weekly: send photos or a voice note of your work, and the mentor says what to fix.')}</li>
          <li>{tr('Final test: you do the task while the mentor watches, in person or on video. Then you get a skill card.')}</li>
          <li>{tr('For 12 months after: an answer within 48 hours and a monthly check-in. If your mentor misses it, a backup mentor answers after 72 hours.')}</li>
          <li>{tr('Support costs Tk 30 a month, and you can stop any time. Sponsored seats and 3 free seats in every 30 cost nothing.')}</li>
        </ul>
      </section>
      <section className="card stack-col">
        <h2>{goal === 'own' ? tr('Selling what you make') : tr('Who hires from here')}</h2>
        <p>{goal === 'own' ? tr('Local shops, restaurants and wholesalers buy through Shikhi. Women’s groups can sell together for a better price. Record your sales and after 3 months they show your real income, which helps with loans.') : tr('Factories, farms and government offices search skill cards by trade, level and district. Your phone number stays hidden until you say yes.')}</p>
      </section>
    </>
  )
}
