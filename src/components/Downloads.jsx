import { useState } from 'react'
import { Check, Download } from 'lucide-react'
import { DOWNLOADS, allow, allowed, saveData } from '../utils/downloads.js'

// Lists the one-time downloads a page can use, with their size, and gets each only when asked.
// get: { meaning: () => Promise, reader: () => Promise } starts the download so it is done before the exam clock runs.
export default function Downloads({ which, get = {} }) {
  const [, redraw] = useState(0)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const fetchIt = async (k) => {
    allow(k); setBusy(k); setError('')
    try { await get[k]?.() } catch { setError(`${DOWNLOADS[k].label} could not download. Try again on a better connection.`) }
    setBusy(''); redraw((n) => n + 1)
  }
  return (
    <div className="downloads stack-col">
      <p className="muted">{saveData() ? 'Your phone is saving data. ' : ''}These help Shikhi mark your answers. Each downloads once, then works offline. Wi-Fi is best.</p>
      {which.map((k) => {
        const d = DOWNLOADS[k], ok = allowed(k) && busy !== k
        return (
          <div key={k} className="dl-row">
            <span><b>{d.label}</b> · {d.size}{ok ? '' : <small className="muted"> Without it: {d.without}</small>}</span>
            {ok ? <span className="chip"><Check size={14} aria-hidden="true" /> Ready</span>
              : <button className="btn small ghost" disabled={!!busy} onClick={() => fetchIt(k)}><Download size={16} aria-hidden="true" /> {busy === k ? 'Downloading…' : `Download ${d.size}`}</button>}
          </div>
        )
      })}
      {error && <p className="chip new wrap" role="alert">{error}</p>}
    </div>
  )
}
