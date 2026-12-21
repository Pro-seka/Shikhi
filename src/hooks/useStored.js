import { useEffect, useState } from 'react'

// useState that survives reloads (localStorage). Storage can throw (private mode, quota), so failures fall back to memory.
export default function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try { const v = localStorage.getItem(key); return v === null ? initial : JSON.parse(v) } catch { return initial }
  })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* memory only */ } }, [key, value])
  return [value, setValue]
}
