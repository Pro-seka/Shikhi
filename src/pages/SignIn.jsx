import { useState } from 'react'
import { LogIn, UserPlus, Backpack, GraduationCap, Wrench, Presentation, Factory, Building2, KeyRound, Eye, EyeOff, ArrowLeft } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import HeroBoard from '../components/HeroBoard.jsx'
import { auth } from '../utils/api.js'
import { tr } from '../utils/lang.js'
import { cleanPhone, okPhone, digits } from '../utils/phone.js'
import LangToggle from '../components/LangToggle.jsx'
import logo from '../assets/logo.svg'

const ROLES = [['school', 'Student · school (Class 6–12)'], ['student', 'University student or job seeker (18+)'], ['skills', 'Hands-on skills, no degree needed (18+)'], ['faculty', 'Teacher'], ['industry', 'Industry expert'], ['employer', 'Company']]
const ICONS = { school: Backpack, student: GraduationCap, skills: Wrench, faculty: Presentation, industry: Factory, employer: Building2 }
// Sample people shown for the chosen role. Sample students are stored as role 'student' with a school flag.
const fits = (p, role) => role === 'any' || (role === 'school' ? p.role === 'student' && p.school : role === 'student' ? p.role === 'student' && !p.school : p.role === role)
const YEAR = new Date().getFullYear()
// The last phone that signed in on this device is filled in next time (only the number, never the PIN).
const saved = () => { try { return localStorage.getItem('shikhi.phone') ?? '' } catch { return '' } }
const EMPTY = { fullName: '', phone: saved(), pin: '', born: '', role: 'school', gender: '', parentPhone: '', consent: false }

// Phone + 6-digit PIN. No email needed: most students here have a phone, not an inbox.
export default function SignIn({ demo }) {
  const [mode, setMode] = useState('in')
  const [f, setF] = useState(EMPTY)
  const [msg, setMsg] = useState('')
  const [who, setWho] = useState(null)
  const [show, setShow] = useState(false)
  const pick = (r) => { setWho(r); setF((x) => ({ ...x, role: ICONS[r] ? r : x.role })); setMode('in'); setMsg('') }
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const minor = f.born && YEAR - Number(f.born) < 18
  const go = (path, body) => { setBusy(true); setMsg(''); auth(path, body).then(() => { if (body.phone) try { localStorage.setItem('shikhi.phone', body.phone) } catch {} }).catch((e) => setMsg(e.message)).finally(() => setBusy(false)) }
  const submit = (e) => {
    e.preventDefault()
    const phone = cleanPhone(f.phone), pin = digits(f.pin), parentPhone = cleanPhone(f.parentPhone)
    if (!okPhone(phone)) return setMsg(tr('Write your 11-digit mobile number, like 01712345678.'))
    if (pin.length !== 6) return setMsg(tr('The PIN is 6 digits.'))
    go(mode === 'in' ? 'login' : 'register', mode === 'in' ? { phone, pin } : { ...f, phone, pin, parentPhone, born: Number(f.born) })
  }
  return (
    <div className="signin-wrap">
    <HeroBoard />
    <main className="signin">
      <a href="#" className="brand signin-brand"><img src={logo} alt="" width="32" height="32" /><span>Shikhi <small>শিখি</small></span></a>
      <LangToggle />
      {!who ? <>
        <PageHead kicker={tr('Start here')} title={tr('Who are you?')}>{tr('Pick one to sign in or make an account.')}</PageHead>
        <ul className="role-pick">
          {ROLES.map(([id, l]) => { const Icon = ICONS[id]; return <li key={id}><button type="button" className="role-btn" onClick={() => pick(id)}><Icon size={24} aria-hidden="true" /><span>{tr(l)}</span></button></li> })}
        </ul>
        <button type="button" className="btn ghost signin-quick" onClick={() => pick('any')}><KeyRound size={18} aria-hidden="true" /> {tr('I have an account: sign in')}</button>
      </> : <>
      <button type="button" className="link plain" onClick={() => setWho(null)}><ArrowLeft size={18} aria-hidden="true" /> {who === 'any' ? tr('Back') : <>{tr(ROLES.find(([id]) => id === who)[1])} · {tr('Change')}</>}</button>
      <PageHead kicker={mode === 'in' ? tr('Welcome back') : tr('Free to join')} title={mode === 'in' ? tr('Sign in') : tr('Make your account')}>
        {mode === 'in' ? tr('Use your phone number and 6-digit PIN.') : tr('Free to join. Exams cost Tk 99 the first month, then Tk 149.')}
      </PageHead>
      <form className="card form" onSubmit={submit}>
        {mode === 'up' && <label>{tr('Full name')}<input required autoComplete="name" maxLength={60} value={f.fullName} onChange={set('fullName')} /></label>}
        <label>{tr('Phone')}<input required type="tel" inputMode="tel" autoComplete="tel" autoFocus={!f.phone} value={f.phone} onChange={set('phone')} placeholder="01712345678" /></label>
        <label>{tr('PIN (6 digits)')}<span className="pin-box"><input required type={show ? 'text' : 'password'} inputMode="numeric" autoComplete={mode === 'in' ? 'current-password' : 'new-password'} maxLength={6} autoFocus={!!f.phone} value={f.pin} onChange={set('pin')} /><button type="button" className="pin-eye" aria-pressed={show} aria-label={tr(show ? 'Hide PIN' : 'Show PIN')} onClick={() => setShow((x) => !x)}>{show ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}</button></span></label>
        {mode === 'up' && <>
          <div className="form-row">
            <label>{tr('Birth year')}<input required type="number" inputMode="numeric" min={YEAR - 90} max={YEAR - 10} value={f.born} onChange={set('born')} /></label>
          </div>
          <label>{tr('Gender (optional)')}<select value={f.gender} onChange={set('gender')}><option value="">Prefer not to say</option><option value="f">Girl / woman</option><option value="m">Boy / man</option><option value="x">Other</option></select><small className="muted">Only counted, to check girls get an equal share of seats.</small></label>
          {minor && <label>{tr('Parent’s phone')}<input required type="tel" inputMode="tel" value={f.parentPhone} onChange={set('parentPhone')} /><small className="muted">Under 18: we text your parent a code. You can study now; exams open once you enter it.</small></label>}
          <label className="consent">
            <input type="checkbox" required checked={f.consent} onChange={set('consent')} />
            <span lang="bn">আমি রাজি: শিখি আমার নাম, ফোন, পড়া ও পরীক্ষার তথ্য রাখবে শুধু শেখা, নম্বর ও কাজের প্রমাণের জন্য। খাতার ছবি ৩৭ দিন পর মুছে যায়। তথ্য বিক্রি হয় না।</span>
            <small>{tr('I agree: Shikhi keeps my name, phone, study and exam data only for learning, marks and job proof. Sheet photos are deleted after 37 days. Data is never sold.')}</small>
          </label>
        </>}
        <button className="btn" disabled={busy}>{mode === 'in' ? <><LogIn size={18} aria-hidden="true" /> {tr('Sign in')}</> : <><UserPlus size={18} aria-hidden="true" /> Make account</>}</button>
        <p className="error" role="alert">{msg}</p>
        {who !== 'any' && <button type="button" className="link plain" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setMsg('') }}>{mode === 'in' ? tr('New here? Make an account') : tr('Have an account? Sign in')}</button>}
      </form>
      {demo?.some((p) => fits(p, who)) && (
        <section className="card">
          <h2>{tr('Try a sample person')}</h2>
          <p className="muted">Demo server only: one tap, no PIN. Turned off on a real server.</p>
          <ul className="demo-people">
            {demo.filter((p) => fits(p, who)).map((p) => <li key={p.id}><button className="chip btn-chip" disabled={busy} onClick={() => go('demo-login', { id: p.id })}>{p.name} <small>{p.about}</small></button></li>)}
          </ul>
        </section>
      )}
      </>}
    </main>
    </div>
  )
}
