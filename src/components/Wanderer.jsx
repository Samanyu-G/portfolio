import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { wandererFrames } from '../lib/sprite.js'
import { registry } from '../lib/motion.js'
import { sfx } from './sound.js'

/*
  The wanderer travels down the page with the visitor.
  Elements marked [data-perch] are places he stands, sits or walks on. Each perch "holds" him while its top edge
  passes between 74% and 50% of the viewport; between perches he floats down with his hat held overhead.
  During the horizontal "Beyond the code" track he becomes a side-scroller and runs in place while the world moves.
  He keeps his lantern lit only in dark sections, reacts to project imagery under the cursor, watches the reel,
  and ends the journey sitting by the campfire in the closing scene.
*/
// pixel scale: 12×16 sprite → 36×48 px (24×32 on phones, where he keeps to the right margin)
const S = typeof window !== 'undefined' && window.innerWidth < 700 ? 2 : 3
const SW = 12 * S, SH = 16 * S
const narrow = () => window.innerWidth < 700
const smooth = (t) => t * t * (3 - 2 * t)
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

function docTop(el) { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent } return y }
function docLeft(el) { let x = 0; while (el) { x += el.offsetLeft; el = el.offsetParent } return x }

export default function Wanderer() {
  const box = useRef(null), cv = useRef(null), glow = useRef(null), bub = useRef(null)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const F = wandererFrames()
    const g = cv.current.getContext('2d')
    let perches = [], envs = [], vh = window.innerHeight, vw = window.innerWidth
    let lastX = 0, lastSY = 0, lastScroll = window.scrollY, dir = 1, still = 0, walkDist = 0
    let shown = false, frameKey = '', notice = null, jump = { y: 0 }, mouse = { x: -999, y: -999 }

    const compute = () => {
      vh = window.innerHeight; vw = window.innerWidth
      const D = vh * 0.12
      const list = []
      document.querySelectorAll('[data-perch]').forEach((el) => {
        if (!el.offsetParent && el.tagName !== 'BODY') return
        const kind = el.dataset.perch
        if (kind === 'run' && !registry.beyond) return
        if (el.dataset.only === 'mobile' && registry.beyond) return
        const top = docTop(el), left = docLeft(el), w = el.offsetWidth
        if (kind === 'run') {
          const st = registry.beyond, gy = vh - 64 - SH
          list.push({ kind, a: st.start, b: st.end, xA: vw * 0.12, xB: vw * 0.12, yA: st.start + gy, yB: st.end + gy, screenY: gy })
          return
        }
        if (kind === 'camp') { list.push({ kind, el, top, a: top + el.offsetHeight * 0.18 - vh * 0.6, b: Infinity, dynamic: true }); return }
        const px = parseFloat(el.dataset.px ?? 0.5), px2 = parseFloat(el.dataset.px2 ?? px)
        const s = top - vh * 0.62
        const edge = vw - SW - 6
        const xA = narrow() ? edge : left + w * px - SW / 2, xB = narrow() ? edge - (px2 !== px ? 30 : 0) : left + w * px2 - SW / 2
        list.push({ kind, el, a: s - D, b: s + D, xA, xB, yA: top - SH + S, yB: top - SH + S, face: el.dataset.face })
      })
      perches = list.sort((p, q) => p.a - q.a)
      envs = [...document.querySelectorAll('[data-env]')].map((el) => ({ t: docTop(el), b: docTop(el) + el.offsetHeight, dark: el.dataset.env === 'dark' }))
    }

    const campPos = (p) => {
      const pt = registry.night?.sitPoint?.()
      if (!pt) return { x: vw * 0.7, y: p.top + p.el.offsetHeight * 0.75 - SH }
      return { x: docLeft(p.el) + pt.x, y: p.top + pt.y - SH }
    }
    const envDark = (y) => { let d = true; for (const e of envs) if (y >= e.t && y < e.b) d = e.dark; return d }

    const draw = (frame, flip, lit, raise) => {
      const key = frame === F.float ? 'f' : frame === F.sit ? 's' : frame === F.raise ? 'r' : frame === F.stand ? 'st' : 'w' + F.walk.indexOf(frame)
      if (key !== frameKey) { g.clearRect(0, 0, 12, 16); g.drawImage(frame, 0, 0); frameKey = key }
      cv.current.style.transform = flip ? 'scaleX(-1)' : 'none'
      glow.current.style.opacity = lit ? '1' : '0'
      glow.current.style.transform = `translate(${flip ? (12 - (raise ? 10.5 : 10.5)) * S : 10.5 * S}px, ${(raise ? 0.5 : 11) * S}px)`
    }

    const update = () => {
      const sc = window.scrollY
      const ds = sc - lastScroll; lastScroll = sc
      if (Math.abs(ds) > 0.5) still = 0; else still += gsap.ticker.deltaRatio() / 60
      if (!perches.length || document.body.classList.contains('lock')) { box.current.style.opacity = '0'; return }

      // where are we on the journey?
      let x, y, mode = 'hold', p = null, prev = null, next = null, u = 0
      const first = perches[0]
      if (sc < first.a) {
        const span = vh * 0.5
        if (sc < first.a - span) { if (shown) { box.current.style.opacity = '0'; shown = false } return }
        u = smooth(clamp((sc - (first.a - span)) / span))
        // drop in from above the viewport onto the first perch
        x = first.xA
        y = sc + (-SH - 10) * (1 - u) + (first.yA - first.a) * u
        mode = 'fall'
      } else {
        for (let i = 0; i < perches.length; i++) {
          const q = perches[i]
          if (sc >= q.a && sc <= q.b) { p = q; break }
          if (sc > q.b && (!perches[i + 1] || sc < perches[i + 1].a)) { prev = q; next = perches[i + 1]; break }
        }
        if (p) {
          if (p.dynamic) { const c = campPos(p); x = c.x; y = c.y; mode = 'camp' }
          else {
            const t = p.b === p.a ? 0 : clamp((sc - p.a) / (p.b - p.a))
            x = p.xA + (p.xB - p.xA) * t
            y = p.yA + (p.yB - p.yA) * t
            mode = p.kind === 'run' ? 'run' : 'hold'
          }
        } else if (prev && next) {
          u = clamp((sc - prev.b) / Math.max(1, next.a - prev.b))
          const end = next.dynamic ? campPos(next) : { x: next.xA, y: next.yA }
          const k = smooth(u)
          x = prev.xB + (end.x - prev.xB) * k
          y = prev.yB + (end.y - prev.yB) * k
          mode = Math.abs(end.y - prev.yB) > 60 ? 'fall' : 'walk'
        } else if (prev) { x = prev.xB; y = prev.yB; mode = 'hold'; p = prev }
      }
      if (x == null) return
      if (reduce && mode === 'fall') { box.current.style.opacity = '0'; shown = false; return }

      // pose
      const sy = y - sc
      const vx = x - lastX
      lastX = x; lastSY = sy
      if (Math.abs(vx) > 0.4) dir = vx > 0 ? 1 : -1
      walkDist += Math.abs(vx) + (mode === 'run' ? Math.abs(ds) * 0.5 : 0)
      const wf = F.walk[Math.floor(walkDist / 7) % 4]
      const dark = envDark(y + SH / 2)
      let frame = F.stand, flip = dir < 0, lit = dark, raise = false, bob = 0
      const kind = p?.kind
      if (mode === 'fall') { frame = F.float; lit = false; bob = Math.sin(performance.now() / 260) * 1.5 }
      else if (mode === 'run') { frame = Math.abs(ds) > 0.3 ? wf : F.stand; flip = ds < 0 }
      else if (mode === 'walk') frame = wf
      else if (mode === 'camp') { frame = F.sit; flip = false; lit = false }
      else if (kind === 'sit' || kind === 'watch') { frame = F.sit; lit = false; if (p.face) flip = p.face === 'left' }
      else if (kind === 'lantern' && still > 0.4) { frame = F.raise; raise = true }
      else if (Math.abs(vx) > 0.15) frame = wf
      else {
        frame = F.stand
        // idle: breathe, and glance around now and then
        bob = Math.floor(performance.now() / 700) % 2
        if (still > 3 && Math.floor(performance.now() / 2600) % 3 === 0) flip = !flip
      }
      // look at a nearby cursor, or at whatever the visitor is hovering
      if (mode === 'hold' && frame !== F.sit) {
        const mx = mouse.x - (x + SW / 2), my = mouse.y - (sy + SH / 2)
        if (Math.hypot(mx, my) < 140) flip = mx < 0
        if (notice && performance.now() < notice.until) flip = notice.x < x + SW / 2 - window.scrollX
      }
      draw(frame, flip, lit && !reduce, raise)
      if (!shown) { box.current.style.opacity = '1'; shown = true }
      box.current.style.transform = `translate3d(${Math.round(x - window.scrollX)}px, ${Math.round(sy + jump.y - bob)}px, 0)`
      bub.current.style.opacity = notice && performance.now() < notice.until ? '1' : '0'
    }

    // reactions
    const onMove = (e) => { mouse.x = e.clientX; mouse.y = e.clientY }
    const onNotice = (e) => {
      const r = e.currentTarget.getBoundingClientRect()
      notice = { x: r.left + r.width / 2, until: performance.now() + 1400 }
    }
    const targets = [...document.querySelectorAll('.chapter-stage, .duo-stage, .frame, .portrait-img')]
    targets.forEach((t) => t.addEventListener('pointerenter', onNotice))
    const hop = () => {
      if (reduce) return
      gsap.timeline().to(jump, { y: -16, duration: 0.16, ease: 'power2.out' }).to(jump, { y: 0, duration: 0.24, ease: 'bounce.out' })
    }
    const onClick = () => { hop(); sfx.collect(3); notice = { x: lastX + SW / 2 + 1, until: performance.now() + 1200 } }
    const onClip = () => hop()
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('reel:switch', onClip)
    box.current.addEventListener('click', onClick)

    compute()
    ScrollTrigger.addEventListener('refresh', compute)
    let rt = 0
    const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 250) })
    ro.observe(document.body)
    gsap.ticker.add(update)
    const boxEl = box.current
    return () => {
      gsap.ticker.remove(update)
      ScrollTrigger.removeEventListener('refresh', compute)
      ro.disconnect()
      targets.forEach((t) => t.removeEventListener('pointerenter', onNotice))
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('reel:switch', onClip)
      boxEl?.removeEventListener('click', onClick)
    }
  }, [])

  return (
    <div className="wanderer" ref={box} aria-hidden="true">
      <span className="w-glow" ref={glow} />
      <canvas ref={cv} width="12" height="16" style={{ width: SW, height: SH }} />
      <span className="w-bubble pix" ref={bub}>!</span>
    </div>
  )
}
