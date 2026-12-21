import { useEffect, useRef, useState } from 'react'
import { ChevronRight, LogOut, X } from 'lucide-react'
import Nav, { L, navFor } from './components/Nav.jsx'
import Today from './pages/Today.jsx'
import Practice from './pages/Practice.jsx'
import QBank from './pages/QBank.jsx'
import CV from './pages/CV.jsx'
import Skills from './pages/Skills.jsx'
import Ask from './pages/Ask.jsx'
import Progress from './pages/Progress.jsx'
import Parent from './pages/Parent.jsx'
import CQ from './pages/CQ.jsx'
import Hunt from './pages/Hunt.jsx'
import Jobs from './pages/Jobs.jsx'
import Courses from './pages/Courses.jsx'
import Exam from './pages/Exam.jsx'
import Proof from './pages/Proof.jsx'
import Studio from './pages/Studio.jsx'
import Marking from './pages/Marking.jsx'
import Admin from './pages/Admin.jsx'
import SignIn from './pages/SignIn.jsx'
import ParentCode from './components/ParentCode.jsx'
import logo from './assets/logo.svg'
import { Me } from './hooks/useMe.js'
import { auth, setError, useServer } from './utils/api.js'
import { tr, useLang } from './utils/lang.js'
import LangToggle from './components/LangToggle.jsx'

// The question bank has its own tab; old #check/bank links still open it inside Practice.
const Bank = ({ id }) => <QBank path={id ? id.split('/') : []} />
const PAGES = { today: Today, check: Practice, bank: Bank, cv: CV, skills: Skills, cq: CQ, ask: Ask, progress: Progress, parent: Parent, hunt: Hunt, jobs: Jobs, courses: Courses, exam: Exam, proof: Proof, studio: Studio, marking: Marking, admin: Admin }
// Which tab a page sits under. A page opens only for people who have that tab.
const TAB = { cq: 'check', ask: 'today', parent: 'progress', hunt: 'courses', exam: 'courses' }
// #page/id; deeper paths (#bank/phy/3) keep the rest in id for the page to split
const read = () => { const [page, ...rest] = location.hash.slice(1).split('/'); return { page, id: rest.join('/') || undefined } }

export default function App() {
  const [route, setRoute] = useState(read)
  const server = useServer()
  const screen = useRef(null)
  const me = server.me
  const tabs = me ? navFor(me) : []
  const tabOf = (p) => (p === 'proof' && !tabs.includes('proof') ? 'courses' : TAB[p] ?? p)
  const allowed = PAGES[route.page] && tabs.includes(tabOf(route.page))
  const page = allowed ? route.page : tabs[0]
  const id = allowed ? route.id : undefined

  useEffect(() => {
    const onHash = () => { setRoute(read()); screen.current?.scrollTo(0, 0) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const viewKey = `${me?.id}/${page}/${id ?? ''}`
  useLang() // redraw every screen when the language changes
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => { const on = () => setOnline(true), off = () => setOnline(false); addEventListener('online', on); addEventListener('offline', off); return () => { removeEventListener('online', on); removeEventListener('offline', off) } }, [])

  if (server.loading) return <p className="loading" role="status">{server.error ?? tr('Loading Shikhi…')}</p>
  if (!me) return <SignIn demo={server.demo} />
  const Page = PAGES[page]
  return (
      <Me.Provider value={me}>
        <div className="shell">
          <header className="appbar">
            <a href={`#${tabs[0]}`} className="brand top-brand"><img src={logo} alt="" width="28" height="28" /><span>Shikhi <small>শিখি</small></span></a>
            <ol className="crumbs" aria-label="You are here">
              <li><a href={`#${tabs[0]}`}>Shikhi</a></li>
              <li aria-hidden="true"><ChevronRight size={14} /></li>
              <li aria-current="page">{tr(L[tabOf(page)][0])}</li>
            </ol>
            <div className="who">
              <LangToggle />
              <span className="avatar" aria-hidden="true">{me.name[0]}</span>
              <span className="who-label">{me.fullName}<small>{me.about}</small></span>
              <button className="btn small ghost" onClick={() => { location.hash = ''; auth('logout', {}) }}><LogOut size={16} aria-hidden="true" /> {tr('Sign out')}</button>
            </div>
          </header>
          <Nav me={me} current={tabOf(page)} />
          <main className="screen" ref={screen}>
            {!online && <p className="note offline" role="status">{tr('You’re offline. Practice and the question bank still work, and your progress is sent when you’re back. Exams and payments need the internet.')}</p>}
            {server.error && <p className="alert" role="alert">{server.error}<button className="link plain" aria-label="Close" onClick={() => setError(null)}><X size={16} aria-hidden="true" /></button></p>}
            {me.minor && !me.parentOk && <ParentCode />}
            <div key={viewKey}><Page id={id} /></div>
            <p className="sample">{tr('Payments are in test mode (no real money). Sample people, courses and companies are marked as samples.')}</p>
          </main>
        </div>
      </Me.Provider>
  )
}
