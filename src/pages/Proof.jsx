import { useState } from 'react'
import { BadgeCheck, Copy } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import HunterTabs from '../components/HunterTabs.jsx'
import useUni from '../hooks/useUni.js'
import useMe from '../hooks/useMe.js'
import { nsdaUnits, proofText, proofsOf, showDate } from '../utils/uni.js'

export default function Proof() {
  const uni = useUni()
  const me = useMe()
  const [msg, setMsg] = useState('')
  const proofs = proofsOf(me.id, uni.courses, uni.work)
  const copy = async (p) => {
    try { await navigator.clipboard.writeText(proofText(p, me.fullName)); setMsg(`Copied “${p.course.title}”.`) } catch { setMsg('Copying is blocked here. Select the text instead.') }
  }
  return (
    <>
      <HunterTabs current="proof" />
      <PageHead title={proofs.length ? '“I have already done this job’s work”' : 'Your proof appears here'}>
        {proofs.length ? 'Open this in the interview. Each skill the job asks for has a piece of your work next to it.' : 'Finish a job project and pass its 10-minute live defence. Then you get a page to show companies.'}
      </PageHead>
      {!proofs.length && <a className="btn" href="#courses">Find a job project</a>}
      {proofs.map((p) => (
        <article key={p.course.id} className="card proof">
          <h2>{p.course.title}</h2>
          <p className="muted">Matches: {p.course.job.title}. Skills taken from {p.course.job.posts} job posts.</p>
          <table className="marks-table">
            <thead><tr><th>The job asks for</th><th>What {me.name} did</th></tr></thead>
            <tbody>
              {p.course.milestones.map((m, i) => (
                <tr key={i}><th>{m.proves.length ? m.proves.join(', ') : m.title}</th><td>{p.work[i].note} <a href={p.work[i].link} target="_blank" rel="noreferrer">See the work</a></td></tr>
              ))}
            </tbody>
          </table>
          <p className="checked"><BadgeCheck size={18} aria-hidden="true" /> Final project checked and defended live with {p.work.at(-1).by}, industry expert, {showDate(p.work.at(-1).at)}</p>
          <p className="muted">Surprise change made in the defence: {p.work.at(-1).defence.change}</p>
          {nsdaUnits(p.skills).length > 0 && <>
            <h3>NSDA competency units covered</h3>
            <ul className="list">{nsdaUnits(p.skills).map((u) => <li key={u.code}><span><b>{u.unit}</b><small className="muted">{u.code} · shown by your {u.skill} work</small></span></li>)}</ul>
            <p className="muted">Sample mapping for the prototype. The real units come from the NSDA standard for this role.</p>
          </>}
          <div className="row">
            <button className="btn small" onClick={() => copy(p)}><Copy size={16} aria-hidden="true" /> Copy to send</button>
            <a className="btn small ghost" href="#jobs">Find matching jobs</a>
          </div>
        </article>
      ))}
      <p className="muted" role="status">{msg}</p>
    </>
  )
}
