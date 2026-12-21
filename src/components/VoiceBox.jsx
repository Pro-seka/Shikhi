import { Mic, MicOff } from 'lucide-react'
import useDictation from '../hooks/useDictation.js'

// Textarea with optional Bangla/English dictation.
export default function VoiceBox({ label, lang, value, onChange, rows = 4 }) {
  const mic = useDictation(lang, (t) => onChange((v) => `${v}${v ? ' ' : ''}${t}`.slice(0, 1500)))
  return (
    <label className="voicebox">
      <span>{label}</span>
      <textarea rows={rows} maxLength={1500} value={value} onChange={(e) => onChange(() => e.target.value)} />
      {mic.supported && (
        <button type="button" className="btn ghost small" aria-pressed={mic.on} onClick={mic.toggle}>
          {mic.on ? <MicOff size={16} aria-hidden="true" /> : <Mic size={16} aria-hidden="true" />} {mic.on ? 'Stop' : lang === 'bn-BD' ? 'বলে লেখো' : 'Speak'}
        </button>
      )}
    </label>
  )
}
