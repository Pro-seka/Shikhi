import { useRef, useState } from 'react'

const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)

// Browser speech-to-text (Chrome supports bn-BD and en-US). Where unsupported, `supported` is false and the mic hides.
export default function useDictation(lang, onText) {
  const [on, setOn] = useState(false)
  const rec = useRef(null)
  const toggle = () => {
    if (on) return rec.current?.stop()
    const r = new SR()
    r.lang = lang
    r.continuous = true
    r.onresult = (e) => onText([...e.results].slice(e.resultIndex).map((x) => x[0].transcript).join(' '))
    r.onend = r.onerror = () => setOn(false)
    rec.current = r
    r.start()
    setOn(true)
  }
  return { supported: !!SR, on, toggle }
}
