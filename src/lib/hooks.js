import { useEffect, useRef, useState } from 'react'

// Adds `.in` once the element scrolls into view (drives CSS reveals).
export function useReveal(opts = { threshold: 0.18 }) {
  const ref = useRef(null)
  const [inView, setIn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setIn(true); el.classList.add('in'); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setIn(true); el.classList.add('in'); io.disconnect() } }, opts)
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, inView]
}

// Writes --v (0 when the element's top meets the viewport bottom, 1 when its centre reaches the viewport centre).
const tracked = new Set()
let ticking = false
function update() {
  ticking = false
  const vh = window.innerHeight
  for (const el of tracked) {
    const r = el.getBoundingClientRect()
    const v = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.5 + r.height * 0.5)))
    el.style.setProperty('--v', v.toFixed(3))
  }
}
function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update) } }
export function useScrollVar() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el?.style.setProperty('--v', 1); return }
    tracked.add(el)
    if (tracked.size === 1) { window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll) }
    update()
    return () => { tracked.delete(el); if (!tracked.size) { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) } }
  }, [])
  return ref
}
