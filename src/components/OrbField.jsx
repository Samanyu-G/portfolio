import { useEffect, useRef } from 'react'
import { sfx } from './sound.js'

// A web remake of Samanyu's Unity orb prototype: the pointer is the core,
// touching an orb collects it. Reports progress through onCollect(count).
const COLORS = ['#e0402a', '#f2c14e', '#7fb59a', '#9b6cf0', '#3f7bf2', '#ff8a3d', '#2fc6c9']
export const ORB_TOTAL = COLORS.length

export default function OrbField({ onCollect, resetKey }) {
  const ref = useRef(null)
  const cb = useRef(onCollect)
  cb.current = onCollect

  useEffect(() => {
    const canvas = ref.current
    const c = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0, dpr = 1, raf = 0, running = true, last = performance.now()
    const core = { x: 0, y: 0, tx: 0, ty: 0, r: 11, active: false }
    let orbs = [], sparks = [], dust = [], count = 0

    const size = () => {
      const r = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = r.width; H = r.height
      canvas.width = W * dpr; canvas.height = H * dpr
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const spawn = () => {
      size()
      orbs = COLORS.map((col, i) => {
        const a = (i / COLORS.length) * Math.PI * 2 + Math.random() * 0.5
        return {
          col, alive: true, r: 9 + Math.random() * 7,
          x: W * (0.55 + Math.cos(a) * 0.3 * (0.6 + Math.random() * 0.5)),
          y: H * (0.42 + Math.sin(a) * 0.32 * (0.6 + Math.random() * 0.5)),
          vx: (Math.random() - 0.5) * 18, vy: (Math.random() - 0.5) * 18, ph: Math.random() * 6,
        }
      })
      dust = Array.from({ length: Math.round((W * H) / 9000) }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random() }))
      core.x = core.tx = W * 0.72; core.y = core.ty = H * 0.5
      count = 0; sparks = []
    }

    const burst = (x, y, col) => {
      for (let i = 0; i < 26; i++) {
        const a = Math.random() * Math.PI * 2, s = 40 + Math.random() * 160
        sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, col })
      }
    }

    const step = (dt, t) => {
      core.x += (core.tx - core.x) * Math.min(1, dt * 9)
      core.y += (core.ty - core.y) * Math.min(1, dt * 9)
      for (const o of orbs) {
        if (!o.alive) continue
        if (!reduce) {
          o.x += o.vx * dt; o.y += o.vy * dt
          if (o.x < 30 || o.x > W - 30) o.vx *= -1
          if (o.y < 30 || o.y > H - 30) o.vy *= -1
          // orbs drift slightly away from the core, like they're shy
          const dx = o.x - core.x, dy = o.y - core.y, d = Math.hypot(dx, dy)
          if (core.active && d < 120 && d > 0) { o.x += (dx / d) * 22 * dt; o.y += (dy / d) * 22 * dt }
        }
        if (core.active && Math.hypot(o.x - core.x, o.y - core.y) < o.r + core.r + 4) {
          o.alive = false; count++; burst(o.x, o.y, o.col); sfx.collect(count)
          cb.current?.(count)
          if (count === ORB_TOTAL) setTimeout(() => sfx.win(), 180)
        }
      }
      for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.94; s.vy *= 0.94; s.life -= dt * 1.4 }
      sparks = sparks.filter((s) => s.life > 0)
    }

    const draw = (t) => {
      c.clearRect(0, 0, W, H)
      for (const d of dust) {
        c.fillStyle = `rgba(239,232,220,${0.08 + d.z * 0.22})`
        const y = reduce ? d.y : (d.y + t * 0.004 * (0.3 + d.z)) % H
        c.fillRect(d.x, y, 1 + d.z, 1 + d.z)
      }
      for (const o of orbs) {
        if (!o.alive) continue
        const pulse = reduce ? 1 : 1 + Math.sin(t / 420 + o.ph) * 0.08
        const g = c.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r * 3.2 * pulse)
        g.addColorStop(0, o.col); g.addColorStop(0.35, o.col + 'aa'); g.addColorStop(1, o.col + '00')
        c.fillStyle = g; c.beginPath(); c.arc(o.x, o.y, o.r * 3.2 * pulse, 0, 7); c.fill()
        c.fillStyle = '#fff6'; c.beginPath(); c.arc(o.x - o.r * 0.3, o.y - o.r * 0.3, o.r * 0.28, 0, 7); c.fill()
      }
      for (const s of sparks) {
        c.globalAlpha = Math.max(0, s.life); c.fillStyle = s.col
        c.fillRect(s.x, s.y, 2.2, 2.2)
      }
      c.globalAlpha = 1
      if (core.active) {
        const g = c.createRadialGradient(core.x, core.y, 0, core.x, core.y, 46)
        g.addColorStop(0, '#ffffffee'); g.addColorStop(0.22, '#ffffffaa'); g.addColorStop(0.5, '#efe8dc22'); g.addColorStop(1, '#efe8dc00')
        c.fillStyle = g; c.beginPath(); c.arc(core.x, core.y, 46, 0, 7); c.fill()
        c.fillStyle = '#fff'; c.beginPath(); c.arc(core.x, core.y, core.r * 0.75, 0, 7); c.fill()
      }
    }

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      step(dt, now); draw(now)
      if (running) raf = requestAnimationFrame(loop)
    }

    const pos = (e) => {
      const r = canvas.getBoundingClientRect()
      core.tx = e.clientX - r.left; core.ty = e.clientY - r.top
      if (!core.active) { core.x = core.tx; core.y = core.ty }
      core.active = true
      if (reduce) { step(0.016, 0); draw(0) }
    }
    const leave = () => { core.active = false; if (reduce) draw(0) }

    spawn()
    const io = new IntersectionObserver(([en]) => {
      const vis = en.isIntersecting
      if (vis && !running && !reduce) { running = true; last = performance.now(); raf = requestAnimationFrame(loop) }
      if (!vis) { running = false; cancelAnimationFrame(raf) }
    })
    io.observe(canvas)
    if (reduce) { running = false; draw(0) } else raf = requestAnimationFrame(loop)

    const ro = new ResizeObserver(() => { const ow = W; size(); if (Math.abs(W - ow) > 80) spawn(); if (reduce) draw(0) })
    ro.observe(canvas)
    canvas.addEventListener('pointermove', pos)
    canvas.addEventListener('pointerdown', pos)
    canvas.addEventListener('pointerleave', leave)
    return () => {
      running = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect()
      canvas.removeEventListener('pointermove', pos)
      canvas.removeEventListener('pointerdown', pos)
      canvas.removeEventListener('pointerleave', leave)
    }
  }, [resetKey])

  return <canvas ref={ref} className="orbfield" aria-hidden="true" />
}
