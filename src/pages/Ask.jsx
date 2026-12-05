import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { BadgeCheck, BookOpen, Camera, Mic, Send, Sparkles } from 'lucide-react'
import PageHead from '../components/PageHead.jsx'
import { seedChat } from '../utils/data.js'

// shortcut: canned replies stand in for the NCTB search + LLM backend (built Dec 11–20).
function reply(text) {
  if (/periodic|পর্যায়|group|গ্রুপ/i.test(text)) {
    return { from: 'shikhi', hint: 'পর্যায় সারণির শেষ কলামটার কথা ভাবো। ওদের বাইরের শেলে কয়টা ইলেকট্রন?', steps: ['গ্রুপ 18-এর বাইরের শেল পূর্ণ', 'তাই এরা সহজে বিক্রিয়া করে না', 'উত্তর: গ্রুপ 18 — নিষ্ক্রিয় গ্যাস'], source: 'NCTB রসায়ন, নবম–দশম, অধ্যায় ৪, পৃষ্ঠা ৬৮' }
  }
  return { from: 'shikhi', unsure: true, text: 'আমি এটা নিয়ে নিশ্চিত না। তোমার প্রশ্নটা একজন শিক্ষকের কাছে পাঠিয়েছি — আজ সন্ধ্যার মধ্যে উত্তর পাবে।' }
}

function ShikhiMsg({ m }) {
  const [open, setOpen] = useState(false)
  if (m.unsure) return <div className="msg shikhi"><p>{m.text}</p><small className="muted">Sent to a teacher · private to you</small></div>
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
    </div>
  )
}

export default function Ask() {
  const [msgs, setMsgs] = useState(seedChat)
  const [text, setText] = useState('')
  const [toast, setToast] = useState('')
  const end = useRef(null)

  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }, [msgs])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t) }, [toast])

  const send = (e) => {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    setMsgs((m) => [...m, { from: 'me', text: t }])
    setText('')
    setTimeout(() => setMsgs((m) => [...m, reply(t)]), 600)
  }

  const onPhoto = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    setMsgs((m) => [...m, { from: 'me', img: URL.createObjectURL(f) }])
    setTimeout(() => setMsgs((m) => [...m, reply('periodic')]), 700)
    e.target.value = ''
  }

  return (
    <>
      <PageHead kicker="Private · your doubts are never shared" title="Ask Shikhi">
        Type in Bangla or Banglish, speak, or snap a photo. Answers cite the NCTB page.
      </PageHead>
      <section className="card chat">
        <div className="msgs" aria-live="polite">
          {msgs.map((m, k) => (
            <motion.div key={k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`msg-row from-${m.from}`}>
              {m.from === 'me'
                ? <div className="msg me">{m.img ? <img src={m.img} alt="Your photo of a question" /> : m.text}</div>
                : <ShikhiMsg m={m} />}
            </motion.div>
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
