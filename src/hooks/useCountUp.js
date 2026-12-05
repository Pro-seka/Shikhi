import { useEffect, useState } from 'react'

// Counts from 0 to `target` once; jumps straight there under reduced motion.
export default function useCountUp(target, ms = 900) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setN(target)
    let raf
    const start = performance.now()
    const tick = (t) => {
      const p = Math.min((t - start) / ms, 1)
      setN(Math.round(target * (1 - (1 - p) ** 3)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, ms])
  return n
}
