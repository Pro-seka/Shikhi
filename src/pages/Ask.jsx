import { useEffect, useRef, useState } from 'react'
import { BadgeCheck, BookOpen, Camera, Cpu, Mic, Send, Sparkles } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import { seedChat } from '../utils/data.js'
import { answer } from '../utils/ask.js'
import { MEANING, onStatus, status, warm } from '../utils/meaning.js'
import { allow, allowed } from '../utils/downloads.js'
import { tr } from '../utils/lang.js'

const TEACHER = 'আমি এটা নিয়ে নিশ্চিত না। তোমার প্রশ্নটা একজন শিক্ষকের কাছে পাঠিয়েছি, আজ সন্ধ্যার মধ্যে উত্তর পাবে।'
const reply = (text) => answer(text).then((a) => ({ from: 'shikhi', ...a, ...(a.unsure && { text: TEACHER }) }), () => ({ from: 'shikhi', unsure: true, text: TEACHER }))

// What found the answer, said plainly: the on-device AI with its match score, or plain word matching.
const How = ({ m }) => <small className="muted">{m.how === 'ai' ? tr(`AI search on this phone · ${Math.round(Math.min(m.score, 1) * 100)}% match · sample note`) : m.how === 'words' ? tr('Word match (AI search is off) · sample note') : null}</small>

function ShikhiMsg({ m }) {
  const [open, setOpen] = useState(false)
  if (m.unsure) return <div className="msg shikhi"><p>{m.text}</p><small className="muted">Sent to a teacher · private to you</small></div>
  if (m.thinking) return <div className="msg shikhi"><p className="muted" role="status"><Cpu size={16} aria-hidden="true" /> {tr('AI is searching the notes…')}</p></div>
  return (
    <div className="msg shikhi">
      <p className="hint"><Sparkles size={16} aria-hidden="true" /> {m.hint}</p>
      {open ? (
        <>
          <ol className="steps">{m.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          <div className="cite">
            <span><BookOpen size={15} aria-hidden="true" /> {m.source}</span>
            {m.checked && <span className="ok"><BadgeCheck size={15} aria-hidden="true" /> Math checked by code</span>}
          </div>
        </>
      ) : (
        <button className="btn small ghost" onClick={() => setOpen(true)}>Show full answer</button>
      )}
      <How m={m} />
    </div>
  )
}

export default function Ask() {
  const [msgs, setMsgs] = useState(seedChat)
  const [text, setText] = useState('')
  const [toast, setToast] = useState('')
  const end = useRef(null)
  const [ai, setAi] = useState({ on: allowed('meaning'), ...status })
  useEffect(() => onStatus((s) => setAi((a) => ({ ...a, ...s }))), [])
  const turnOn = () => { allow('meaning'); setAi((a) => ({ ...a, on: true })); warm().catch(() => {}) }

  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }, [msgs])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t) }, [toast])

  const send = (e) => {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    setMsgs((m) => [...m, { from: 'me', text: t }, { from: 'shikhi', thinking: true }])
    setText('')
    reply(t).then((r) => setMsgs((m) => [...m.filter((x) => !x.thinking), r]))
  }

  const onPhoto = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    setMsgs((m) => [...m, { from: 'me', img: URL.createObjectURL(f) }])
    // shortcut: photos go to a teacher; reading the photo needs the sheet reader on the server
    setMsgs((m) => [...m, { from: 'shikhi', unsure: true, text: TEACHER }])
    e.target.value = ''
  }

  return (
    <>
      <PageHead kicker="Private · your doubts are never shared" title="Ask Shikhi">
        Type in Bangla, Banglish or English. An AI on your phone finds the matching teacher note and cites the NCTB chapter. If it isn't sure, a teacher answers.
      </PageHead>
      <section className="card stack-col">
        <p><Cpu size={16} aria-hidden="true" /> <b>{tr('AI search')}</b>: {ai.on ? (ai.state === 'loading' ? tr(`downloading the model · ${ai.pct}%`) : ai.state === 'failed' ? tr('could not load, using word match') : tr('on, runs on this phone')) : tr('off, using word match')}</p>
        {!ai.on && <button className="btn small" onClick={turnOn}>{tr(`Turn on AI search (${MEANING.size}, once)`)}</button>}
        <small className="muted">{tr('Model: multilingual-e5-small (open source). Your questions stay on this phone. Notes here are samples.')}</small>
      </section>
      <section className="card chat">
        <div className="msgs" aria-live="polite">
          {msgs.map((m, k) => (
            <div key={k} className={`msg-row from-${m.from}`}>
              {m.from === 'me'
                ? <div className="msg me">{m.img ? <img src={m.img} alt="Your photo of a question" /> : m.text}</div>
                : <ShikhiMsg m={m} />}
            </div>
          ))}
          <div ref={end} />
        </div>
        <form className="composer" onSubmit={send}>
          <label className="icon-btn" title="Snap a photo of a question">
            <Camera size={20} aria-hidden="true" />
            <input type="file" accept="image/*" onChange={onPhoto} className="sr-only" aria-label="Upload a photo of a question" />
          </label>
          <button type="button" className="icon-btn" aria-label="Ask by voice" onClick={() => setToast('Bangla voice is coming soon in the real app.')}>
            <Mic size={20} aria-hidden="true" />
          </button>
          <label htmlFor="ask" className="sr-only">Your question</label>
          <input id="ask" value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. periodic table group 18 keno nishkriyo?" autoComplete="off" />
          <button className="icon-btn send" aria-label="Send"><Send size={20} aria-hidden="true" /></button>
        </form>
        {toast && <div className="toast" role="status">{toast}</div>}
      </section>
    </>
  )
}
