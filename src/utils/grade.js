// shortcut: keyword/number rubric stands in for the real checker (SymPy for math + model feedback), built Dec 11–20.
export function gradePart(part, answer = '') {
  const steps = part.rubric.map((r) => ({ step: r.step, ok: r.re.test(answer) }))
  const hits = steps.filter((s) => s.ok).length
  return { steps, score: Math.round((hits / steps.length) * part.marks) }
}
