import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { Bell } from 'lucide-react'
import Nav from './components/Nav.jsx'
import Today from './pages/Today.jsx'
import QuickCheck from './pages/QuickCheck.jsx'
import Ask from './pages/Ask.jsx'
import Progress from './pages/Progress.jsx'
import Parent from './pages/Parent.jsx'
import CQ from './pages/CQ.jsx'
import logo from './assets/logo.svg'
import { student } from './utils/data.js'

const PAGES = { today: Today, check: QuickCheck, cq: CQ, ask: Ask, progress: Progress, parent: Parent }
const fromHash = () => (PAGES[location.hash.slice(1)] ? location.hash.slice(1) : 'today')

export default function App() {
  const [page, setPage] = useState(fromHash)
  const screen = useRef(null)

  useEffect(() => {
    const onHash = () => { setPage(fromHash()); screen.current?.scrollTo(0, 0) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const Page = PAGES[page]
  return (
    <MotionConfig reducedMotion="user">
      <div className="stage">
        <div className="device">
          <div className="statusbar" aria-hidden="true"><span>9:41</span><span>5G ▮▮▮</span></div>
          <header className="appbar">
            <a href="#today" className="brand"><img src={logo} alt="" width="32" height="32" /><span>Shikhi <small>শিখি</small></span></a>
            <div className="appbar-right">
              <button className="icon-btn" aria-label="Notifications"><Bell size={20} aria-hidden="true" /></button>
              <div className="avatar" aria-label={student.fullName}>{student.name[0]}</div>
            </div>
          </header>
          <main className="screen" ref={screen}>
            <AnimatePresence mode="wait">
              <motion.div key={page} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
                <Page />
              </motion.div>
            </AnimatePresence>
            <p className="sample">Prototype with sample data</p>
          </main>
          <Nav current={page === 'cq' ? 'check' : page} />
        </div>
        <aside className="stage-copy">
          <img src={logo} alt="" width="56" height="56" />
          <h1>Shikhi, on the phone in every student’s hand</h1>
          <p>Mobile prototype for Class 9–12 students in Bangladesh. Use the tabs at the bottom of the phone to move between screens.</p>
        </aside>
      </div>
    </MotionConfig>
  )
}
