import PageHead from '../components/PageHead.jsx'
import { act, useServer } from '../utils/api.js'

const tk = (n) => `Tk ${n.toLocaleString('en-IN')}`
const when = (t) => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

// Shikhi staff. shortcut: IDs are checked by a person here; swap for an NID / trade-licence check service when there is a contract.
// Payments in words; refunds and payouts are money going out.
const WHAT = { pack: 'Exam pack', course: 'Course sale', refund: 'Refund', payout: 'Payout to teacher', sponsor: 'Course sponsor', hire: 'Hire fee', work: 'Student work bought' }

export default function Admin() {
  const { admin, uni } = useServer()
  if (!admin) return null
  const verify = (kind, id, ok) => act('verify', { kind, id, ok }).catch(() => {})
  const Row = ({ kind, x, label }) => (
    <li>
      <div><b>{x.name}</b><small className="muted">{label}</small></div>
      <div className="row"><button className="btn small" onClick={() => verify(kind, x.id, true)}>Approve</button><button className="btn small ghost" onClick={() => verify(kind, x.id, false)}>Reject</button></div>
    </li>
  )
  return (
    <>
      <PageHead kicker="Shikhi staff" title="Checks and money">Approve teachers and companies after checking their papers. Payments are in test mode.</PageHead>
      <section className="card">
        <h2>Teachers to check ({admin.teachers.length})</h2>
        {admin.teachers.length ? <ul className="applicants">{admin.teachers.map((t) => <Row key={t.id} kind="teacher" x={t} label={`Teaches at ${t.school}. Check the school ID or MPO list.`} />)}</ul> : <p className="muted">Nobody waiting.</p>}
      </section>
      <section className="card">
        <h2>Companies to check ({admin.employers.length})</h2>
        {admin.employers.length ? <ul className="applicants">{admin.employers.map((e) => <Row key={e.id} kind="employer" x={{ ...e, name: e.fullName }} label={`Trade licence or NID: ${e.licence}`} />)}</ul> : <p className="muted">Nobody waiting.</p>}
      </section>
      <section className="card">
        <h2>Girls among students: {admin.girls.pct}%</h2>
        <p className="muted">Goal: at least 40%. Counted from the {admin.girls.told} of {admin.girls.students} students who said.</p>
        <progress max={100} value={admin.girls.pct} aria-label="Girls among students" />
      </section>
      <section className="card">
        <h2>Re-marks that changed marks ({admin.remarks.length})</h2>
        {admin.remarks.length ? <table className="marks-table"><thead><tr><th>Paper</th><th>First teacher</th><th>Parts changed</th></tr></thead>
          <tbody>{admin.remarks.map((r) => <tr key={r.id}><td>{r.sid} · {r.course}</td><td>{r.teacher}{r.seen ? ' (seen)' : ''}</td><td>{r.changed}</td></tr>)}</tbody></table> : <p className="muted">None yet. A teacher with many changes gets more spot checks.</p>}
      </section>
      <section className="card">
        <h2>Exam centres</h2>
        <table className="marks-table"><thead><tr><th>Centre</th><th>Seats used</th><th>Owed (Tk 20 a seat)</th></tr></thead>
          <tbody>{admin.centres.map((c) => <tr key={c.id}><td>{c.name}</td><td>{c.seats}</td><td>{tk(c.fee)}</td></tr>)}</tbody></table>
      </section>
      <section className="card">
        <h2>Payments (test mode)</h2>
        {admin.payments.length ? <table className="marks-table"><thead><tr><th>When</th><th>What</th><th>Amount</th></tr></thead>
          <tbody>{admin.payments.map((p, i) => <tr key={i}><td>{when(p.at)}</td><td>{WHAT[p.what] ?? p.what}{uni.courses.find((c) => c.id === p.ref) ? ` · ${uni.courses.find((c) => c.id === p.ref).title}` : ''}</td><td>{['refund', 'payout'].includes(p.what) ? '−' : ''}{tk(p.amount)}</td></tr>)}</tbody></table> : <p className="muted">None yet.</p>}
      </section>
      <section className="card">
        <h2>Text messages (test outbox)</h2>
        <p className="muted">A real server sends these by SMS. Here they wait so you can test parent consent.</p>
        {admin.sms.length ? <ul className="mistakes">{admin.sms.map((m, i) => <li key={i}><b>{m.phone}</b><span>{m.text}</span></li>)}</ul> : <p className="muted">None yet.</p>}
        <p className="muted">Exam sheets stored: {admin.sheets}. They are deleted 37 days after the grade.</p>
      </section>
    </>
  )
}
