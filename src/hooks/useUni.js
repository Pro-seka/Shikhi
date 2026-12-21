import { act, useServer } from '../utils/api.js'

const put = (list, item) => [item, ...list.filter((x) => x.id !== item.id)]
const local = (kind, f) => (s) => ({ ...s, uni: { ...s.uni, [kind]: f(s.uni[kind]) } })
const quiet = (p) => p.catch(() => {}) // the reason is already on screen

// Everything the university keeps, from the server. The server checks every change (who may change what).
export default function useUni() {
  const { uni } = useServer()
  return {
    ...uni,
    save: (kind, item) => quiet(act('save', { kind, item }, local(kind, (l) => put(l, item)))),
    drop: (kind, id) => quiet(act('drop', { kind, id }, local(kind, (l) => l.filter((x) => x.id !== id)))),
    add: (kind, id) => quiet(act('add', { kind, id }, local(kind, (l) => [...new Set([...l, id])]))),
  }
}
