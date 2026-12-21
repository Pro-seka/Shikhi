// The app's copy of what the server keeps. A change shows at once, then goes to the server; changes go one at a time, in order.
// The server's answer replaces the copy once nothing else is waiting. If the server says no, the copy is reloaded and the reason shown.
import { useSyncExternalStore } from 'react'
import { setPeople } from './uniData.js'
import useStored from '../hooks/useStored.js'

let snap = { loading: true }
let offset = 0 // server clock minus this phone's clock: exam times come from the server
let pending = 0
let chain = Promise.resolve()
const subs = new Set()
const emit = () => subs.forEach((f) => f())
const apply = (s) => { if (s.people) setPeople(s.people); offset = s.now - Date.now(); snap = { ...s, error: snap.error }; emit() }
export const setError = (error) => { snap = { ...snap, error }; emit() }
export const serverNow = () => Date.now() + offset

async function call(path, body) {
  let r
  try {
    r = await fetch(`/api/${path}`, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  } catch { throw new Error('No connection to Shikhi. Check your internet, then try again.') }
  const data = await r.json().catch(() => ({ error: 'Shikhi isn’t answering right now. Try again in a minute.' }))
  if (!r.ok) throw Object.assign(new Error(data.error ?? 'Something went wrong.'), { status: r.status })
  return data
}

export const refresh = () => (pending ? Promise.resolve() : call('state').then(apply, (e) => setError(e.message)))
// Sign in, register, sign out. Throws the server's reason so the form can show it.
// Signing out also drops the offline copy of this person's data (public/sw.js), so the next person on a shared phone can't see it.
export const auth = (path, body) => call(path, body).then(() => (path === 'logout' && typeof caches !== 'undefined' ? caches.delete('shikhi-state') : null)).then(refresh)
export const sheetsOf = (id) => call(`scan/${encodeURIComponent(id)}`).then((r) => r.pages)

// One action. local(copy) changes the copy at once. Resolves with the server's reply; rejects with its reason (already shown).
// silent: the caller shows the reason itself (next to the button), so it isn't shown twice.
export function act(type, body = {}, local, { silent = false } = {}) {
  if (local && snap.uni) { snap = local(snap); emit() }
  pending++
  const run = chain.then(() => call('act', { type, ...body }))
  chain = run.catch(() => {})
  return run.then(
    (r) => { pending--; if (!silent) snap = { ...snap, error: null }; if (!pending) apply(r.state); else emit(); return r }, // done: an old error no longer applies
    (e) => { pending--; if (!silent) setError(e.message); refresh(); throw e },
  )
}

export const useServer = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => snap)

// A small per-person setting kept on the server (useState-like).
export function useKv(key, initial) {
  const v = useServer().kv?.[key] ?? initial
  const set = (next) => {
    const value = typeof next === 'function' ? next(v) : next
    act('kv', { key, value }, (s) => ({ ...s, kv: { ...s.kv, [key]: value } })).catch(() => {})
  }
  return [v, set]
}

// Practice progress (XP, bank answers, saved questions): kept on the server so it follows the person to a new phone,
// and mirrored in this browser per person so it still works offline. The two copies are merged, never overwritten.
// shortcut: merge is union/max, so something removed on one phone can come back from another phone's copy; fine for practice data.
export const merge = (mine, theirs) => theirs === undefined || theirs === null ? mine
  : typeof mine === 'number' ? Math.max(mine, theirs)
  : Array.isArray(mine) ? [...new Set([...theirs, ...mine])]
  : mine && typeof mine === 'object' ? { ...theirs, ...mine } : mine
export function useSynced(key, initial) {
  const s = useServer()
  const [local, setLocal] = useStored(`${key}:${s.me?.id ?? 'guest'}`, initial) // per person: a shared phone never mixes two students
  const value = merge(local, s.kv?.[key])
  const set = (next) => {
    const v = typeof next === 'function' ? next(value) : next
    setLocal(v)
    if (s.me) act('kv', { key, value: v }, (x) => ({ ...x, kv: { ...x.kv, [key]: v } }), { silent: true }).catch(() => {}) // offline: kept here, sent with the next change
  }
  return [value, set]
}

if (typeof window !== 'undefined') {
  refresh()
  window.addEventListener('focus', refresh) // see what others changed (marks released, offers) when you come back
}
