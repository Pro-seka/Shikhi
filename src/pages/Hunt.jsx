import { useMemo, useState } from 'react'
import { Check, FileUp, RefreshCw, Sparkles, TrendingUp } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import Lesson from '../components/Lesson.jsx'
import HunterTabs from '../components/HunterTabs.jsx'
import { useKv } from '../utils/api.js'
import useMe from '../hooks/useMe.js'
import useDailyJobs from '../hooks/useDailyJobs.js'
import { projectTemplates, tracks } from '../utils/data.js'
import { demand, level, parseProjectsCsv, pickProjects } from '../utils/hunter.js'

const LEVELS = ['', 'Starter', 'Builder', 'Pro']

export default function Hunt() {
  const { jobs, date, live, loading, refresh } = useDailyJobs()
  const [portfolio, setPortfolio] = useKv('hunter.portfolio', [])
  const [track, setTrack] = useKv('hunter.track', 'web')
  const [pick, setPick] = useState(null)
  const [msg, setMsg] = useState('')

  const market = useMemo(() => demand(jobs), [jobs])
  const top = Object.entries(market).sort((a, b) => b[1] - a[1]).slice(0, 8)
  const known = [...new Set(portfolio.flatMap((p) => p.skills))]
  const matches = pickProjects(projectTemplates, market, known, { doneIds: portfolio.map((p) => p.id), track })
  const project = matches.find((p) => p.id === pick) ?? matches[0]
  const lvl = level(portfolio.length)

  const finish = () => {
    setPortfolio((all) => [...all, { id: project.id, title: project.title, skills: project.skills, from: 'Shikhi' }])
    setPick(null)
    setMsg(`Added “${project.title}” to your portfolio.`)
  }

  const importCsv = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const rows = parseProjectsCsv(await file.text())
      setPortfolio((all) => [...all, ...rows.filter((r) => !all.some((a) => a.id === r.id))])
      setMsg(`Imported ${rows.length} LinkedIn project${rows.length === 1 ? '' : 's'}.`)
    } catch (err) { setMsg(err.message) }
  }

  return (
    <>
      <HunterTabs current="hunt" />
      <PageHead kicker={`Company simulations · ${date ?? 'today'}`} title="Do real work from real companies">
        Companies sponsor 2–4 hour tasks from their real work. They’re free for you. Shikhi picks the one you can finish next, from today’s most-wanted skills, with a free video course.
      </PageHead>

      <section className="card">
        <div className="card-head">
          <h2><TrendingUp size={20} aria-hidden="true" /> In demand today</h2>
          <button className="link plain" onClick={refresh} disabled={loading}><RefreshCw size={16} className={loading ? 'spin' : ''} aria-hidden="true" /> {loading ? 'Checking…' : 'Refresh'}</button>
        </div>
        <ol className="chips" aria-label="Most requested skills">
          {top.map(([s, n]) => <li key={s} className="chip">{s} · {n}</li>)}
        </ol>
        <p className="muted src">{live ? `${jobs.length} live posts from ${[...new Set(jobs.map((j) => j.source))].join(' & ')}` : 'Job boards unreachable — showing sample posts'}</p>
      </section>

      <nav className="modes tracks" aria-label="Interest">
        {tracks.map((t) => <button key={t.id} aria-pressed={track === t.id} onClick={() => { setTrack(t.id); setPick(null) }}>{t.label}</button>)}
      </nav>

      <>
        {project ? (
          <section key={project.id} className="card project">
            <p className="kicker"><Sparkles size={16} aria-hidden="true" /> Next for you · {LEVELS[project.level]}</p>
            <p className="sponsor">Simulation by <b>{project.sponsor}</b> · about {project.hours} hours · free</p>
            <h2>{project.title}</h2>
            <p className="lede">{project.brief}</p>
            <ul className="chips">
              {project.skills.map((s) => <li key={s} className={project.newSkills.includes(s) ? 'chip new' : 'chip'}>{s}{project.newSkills.includes(s) && ' · new'}</li>)}
            </ul>
            <h3>Course · {project.steps.length} lessons</h3>
            <ol className="plan">{project.steps.map((s, i) => <Lesson key={s.q} step={s} index={i} />)}</ol>
            <button className="btn" onClick={finish}><Check size={18} aria-hidden="true" /> I finished it — add to portfolio (not checked)</button>
            {matches.length > 1 && (
              <div className="others">
                <span className="muted">Other matches</span>
                <div className="chips">{matches.filter((m) => m.id !== project.id).map((m) => <button key={m.id} className="chip btn-chip" onClick={() => setPick(m.id)}>{m.title}</button>)}</div>
              </div>
            )}
          </section>
        ) : (
          <section className="card"><b>You’ve built every {track} project we have.</b><p className="muted">Try another interest above.</p></section>
        )}
      </>

      <section className="card">
        <div className="card-head"><h2>Your portfolio</h2><span className="muted">{LEVELS[lvl]} · {known.length} skills</span></div>
        {portfolio.length
          ? <ul className="mistakes">{portfolio.map((p) => <li key={p.id}><b>{p.title}</b><span>{p.skills.join(', ') || '—'}</span><small>{p.from}</small></li>)}</ul>
          : <p className="muted">No projects yet. Finish one above, or import what you’ve already built.</p>}
        <label className="btn ghost small import">
          <FileUp size={18} aria-hidden="true" /> Import LinkedIn Projects.csv
          <input type="file" accept=".csv,text/csv" className="sr-only" onChange={importCsv} />
        </label>
        <p className="muted">LinkedIn → Settings → Data privacy → Get a copy of your data → Projects.</p>
      </section>
      <p className="muted" role="status">{msg}</p>
    </>
  )
}
