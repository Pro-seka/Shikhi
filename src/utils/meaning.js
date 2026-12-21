// Meaning check for CQ answers, so a point written in the student's own words still counts.
// A small multilingual model (intfloat/multilingual-e5-small, MIT, Bangla + English) runs on the device: no server, no cost per answer.
// For each marking point it asks: is this sentence closer to answers teachers accepted, or to answers they rejected?
// It gives a mark only when the gap is clear. Close calls go to the teacher, and every teacher mark becomes a new example.
// Numbers and formulas are never judged here: code checks those (grade.js).
// It downloads only after the person agrees (downloads.js): until then it returns no margins and key words decide.
import { allowed } from './downloads.js'

export const MEANING = {
  give: 0.04, // margin at or above this: the point is there in other words
  doubt: -0.03, // margin below this: reads like a rejected answer. In between, the teacher decides
  model: 'Xenova/multilingual-e5-small',
  size: '135 MB',
}

export const isNumeric = (r) => r.any.some((w) => /[\d=+*/^<>]/.test(w))
export const sentences = (text = '') => text.split(/[।.;!?\n]+/).map((s) => s.trim()).filter((s) => s.split(/\s+/).length >= 2)

// Examples for one point: what the teacher wrote, plus answers teachers have marked since.
export function examples(r, bank = {}) {
  const b = bank[r.step] ?? { right: [], wrong: [] }
  return { right: [r.step, ...(r.means ?? []), ...b.right], wrong: [...(r.wrong ?? []), ...b.wrong] }
}

// Teacher-marked parts become examples: full marks → every point was right; zero → every point was wrong.
// Partly-right parts are skipped, since we can't tell which sentence earned which mark.
export function bankFrom(attempts, examOf) {
  const bank = {}
  attempts.filter((a) => a.final).forEach((a) => examOf(a)?.cq.forEach((q, n) => q.parts.forEach((p, i) => {
    const mark = a.override?.[`${n}-${i}`], text = a.answers.cq[n]?.[i]?.trim()
    if (!text || (mark !== 0 && mark !== p.marks)) return
    p.rubric.filter((r) => !isNumeric(r)).forEach((r) => {
      const b = (bank[r.step] ??= { right: [], wrong: [] })
      b[mark ? 'right' : 'wrong'].push(...sentences(text).slice(0, 3))
    })
  })))
  return bank
}

// Status for the screen: off (not downloaded) · idle → loading (pct, first time only) → working → ready, or failed (then key words alone are used).
export const status = { state: 'idle', pct: 0 }
const subs = new Set()
export const onStatus = (f) => { subs.add(f); return () => subs.delete(f) }
const set = (s) => { Object.assign(status, s); subs.forEach((f) => f({ ...status })) }

let model
const load = () => (model ??= (set({ state: 'loading', pct: 0 }), import('@huggingface/transformers').then(({ pipeline }) =>
  pipeline('feature-extraction', MEANING.model, { dtype: 'q8', progress_callback: (e) => { if (e.status === 'progress' && e.file?.endsWith('.onnx')) set({ pct: Math.round(e.progress) }) } }))
  .catch((e) => { model = null; set({ state: 'failed' }); throw e })))

// Unit vectors for texts, or null until the person allows the download. Used by Ask Shikhi's AI search.
export async function embed(texts) {
  if (!allowed('meaning')) return null
  const e = await load()
  set({ state: 'working' })
  const out = (await e(texts.map((t) => 'query: ' + t), { pooling: 'mean', normalize: true })).tolist()
  set({ state: 'ready' })
  return out
}
// Downloads the model now, e.g. before an exam starts.
export const warm = () => load().then(() => set({ state: 'ready' }))

const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0)

// Returns, for each part, a margin per marking point (null when it can't judge: numbers, no rejected examples, blank).
export async function judge(parts, answers, { bank = {} } = {}) {
  const jobs = parts.flatMap((p, i) => p.rubric.map((r, j) => {
    const ex = examples(r, bank), said = sentences(answers[i])
    return isNumeric(r) || !ex.wrong.length || !said.length ? null : { i, j, said, ...ex }
  })).filter(Boolean)
  const out = parts.map((p) => p.rubric.map(() => null))
  if (!jobs.length) return out
  if (!allowed('meaning')) { set({ state: 'off' }); return out }
  const texts = [...new Set(jobs.flatMap((x) => [...x.said, ...x.right, ...x.wrong]))]
  const embed = await load()
  set({ state: 'working' })
  const vecs = (await embed(texts.map((t) => 'query: ' + t), { pooling: 'mean', normalize: true })).tolist()
  const v = Object.fromEntries(texts.map((t, k) => [t, vecs[k]]))
  const best = (s, list) => Math.max(...list.map((t) => dot(v[s], v[t])))
  jobs.forEach(({ i, j, said, right, wrong }) => {
    out[i][j] = Math.max(...said.map((s) => best(s, right) - best(s, wrong)))
  })
  set({ state: 'ready' })
  return out
}
