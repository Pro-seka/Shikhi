import { useEffect, useState } from 'react'
import { MEANING, onStatus, status } from '../utils/meaning.js'

// Tells the student what the meaning check is doing. Silent once it is ready.
export default function MeaningStatus() {
  const [s, setS] = useState({ ...status })
  useEffect(() => onStatus(setS), [])
  const text = {
    loading: `Getting the meaning checker ready${s.pct ? ` · ${s.pct}%` : ''}. The first time downloads about ${MEANING.size}, then it works offline.`,
    working: 'Reading the meaning of each answer…',
    failed: 'The meaning checker could not load, so only key words were checked. A teacher will look at the rest.',
    off: `Only key words were checked, because the meaning checker (${MEANING.size}) isn’t downloaded. A teacher looks at the rest.`,
  }[s.state]
  return text ? <p className="muted small-note" role="status">{text}</p> : null
}
