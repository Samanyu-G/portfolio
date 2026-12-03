import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { getLenis } from '../lib/motion.js'
import { wandererFrames, drawSprite } from '../lib/sprite.js'

/* ---------------- Nativity: two phones under a spotlight ---------------- */
const REELS = [
  ['#2c3e66', '#9a7bd8', '#e8d6a8'], ['#5a2a22', '#d97b4f', '#f3d29a'], ['#1f4a44', '#6fb59b', '#e4efc9'], ['#3a3046', '#c37aa0', '#f1d6e1'],
]
function Feed({ i }) {
  return (
    <div className="feed" style={{ '--i': i }}>
      {REELS.map((c, k) => (
        <div key={k} className="reel" style={{ '--a': c[0], '--b': c[1], '--c': c[2] }}>
          <div className="reel-sky" /><div className="reel-hill" /><div className="reel-sprite" />
          <div className="reel-ui"><b /><small /></div>
          <div className="reel-side"><i className="h" /><i /><i /></div>
          <span className="reel-play">Tap to play</span>
        </div>
      ))}
    </div>
  )
}
export function NativityStage() {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setI((v) => (v + 1) % REELS.length), 2800)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="stage st-nativity">
      <div className="spot" />
      <div className="phones">
        <div className="device back"><div className="screen"><Feed i={(i + 1) % REELS.length} /></div></div>
        <button className="device front" onClick={() => setI((v) => (v + 1) % REELS.length)} aria-label="Swipe to the next game in the Nativity feed">
          <span className="island" /><div className="screen"><Feed i={i} /></div><span className="glare" />
        </button>
      </div>
      <div className="floor" />
    </div>
  )
}

/* ---------------- Ciderlabs: a tilt-shift pixel diorama of the core loop ---------------- */
export function CiderStage() {
  const ref = useRef(null)
  const [hud, setHud] = useState({ t: 120, coins: 0 })
  useEffect(() => {
    const cv = ref.current, g = cv.getContext('2d')
    const Wd = 192, Ht = 108
    cv.width = Wd; cv.height = Ht
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // bake the static ground once
    const base = document.createElement('canvas'); base.width = Wd; base.height = Ht
    const b = base.getContext('2d')
    let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    for (let y = 0; y < Ht; y++) for (let x = 0; x < Wd; x++) {
      const v = rnd()
      b.fillStyle = v < 0.08 ? '#4c6a2f' : v < 0.16 ? '#6f8f42' : v < 0.18 ? '#86a552' : '#5b7b37'
      b.fillRect(x, y, 1, 1)
    }
    // path loop
    const path = [[38, 70], [96, 76], [150, 72], [150, 40], [96, 34], [38, 40]]
    b.strokeStyle = '#a3845a'; b.lineWidth = 7; b.lineJoin = 'round'
    b.beginPath(); path.forEach(([x, y], k) => (k ? b.lineTo(x, y) : b.moveTo(x, y))); b.closePath(); b.stroke()
    b.strokeStyle = '#b9996a'; b.lineWidth = 3; b.stroke()
    // fence along the back
    for (let x = 4; x < Wd; x += 6) { b.fillStyle = '#6b4a2b'; b.fillRect(x, 10, 2, 7); b.fillStyle = '#8a643a'; b.fillRect(x, 10, 2, 1) }
    b.fillStyle = '#7a5532'; b.fillRect(0, 12, Wd, 1); b.fillRect(0, 15, Wd, 1)
    // flowers
    for (let k = 0; k < 40; k++) { b.fillStyle = ['#e9d9a6', '#d97b6a', '#efe6d8'][k % 3]; b.fillRect((rnd() * Wd) | 0, 20 + ((rnd() * 80) | 0), 1, 1) }
    const shadow = (x, y, w, h) => { b.fillStyle = 'rgba(20,30,10,0.35)'; b.beginPath(); b.ellipse(x, y, w, h, 0, 0, 7); b.fill() }
    // apple tree
    shadow(34, 50, 16, 5)
    b.fillStyle = '#5b3a22'; b.fillRect(31, 34, 5, 16)
    const blob = (x, y, r, c) => { b.fillStyle = c; b.beginPath(); b.arc(x, y, r, 0, 7); b.fill() }
    blob(33, 28, 14, '#2f5a26'); blob(29, 25, 11, '#3d7230'); blob(36, 22, 8, '#4f8a3a'); blob(31, 20, 4, '#6aa34a')
    ;[[26, 28], [38, 30], [33, 33], [24, 22], [40, 24], [30, 18]].forEach(([x, y]) => { b.fillStyle = '#c8352a'; b.fillRect(x, y, 2, 2); b.fillStyle = '#f08a70'; b.fillRect(x, y, 1, 1) })
    // brewing vat
    shadow(156, 40, 14, 4)
    b.fillStyle = '#6b4426'; b.fillRect(146, 20, 20, 20); b.fillStyle = '#8a5a33'; b.fillRect(148, 20, 16, 20)
    b.fillStyle = '#3d2a1a'; b.fillRect(146, 24, 20, 2); b.fillRect(146, 34, 20, 2); b.fillStyle = '#c9a46a'; b.fillRect(146, 19, 20, 2)
    // market stall
    shadow(150, 92, 18, 4)
    b.fillStyle = '#6b4a2b'; b.fillRect(136, 78, 28, 12); b.fillStyle = '#8a643a'; b.fillRect(136, 78, 28, 2)
    for (let k = 0; k < 7; k++) { b.fillStyle = k % 2 ? '#efe6d8' : '#b2402c'; b.fillRect(134 + k * 4.4, 68, 4.4, 6) }
    b.fillStyle = '#4b3420'; b.fillRect(136, 74, 2, 6); b.fillRect(162, 74, 2, 6)
    b.fillStyle = '#d8a23a'; b.fillRect(142, 80, 3, 2); b.fillRect(148, 80, 3, 2); b.fillRect(154, 80, 3, 2)

    const stops = [{ x: 46, y: 42, icon: 'apple' }, { x: 138, y: 36, icon: 'brew' }, { x: 126, y: 82, icon: 'coin' }]
    const F = wandererFrames()
    let pos = { x: 60, y: 72 }, target = 0, wait = 0, frame = 0, ft = 0, raf = 0, last = performance.now(), pop = null
    let t = 120, coins = 0, tAcc = 0, running = false
    const draw = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      g.imageSmoothingEnabled = false
      g.drawImage(base, 0, 0)
      // steam from the vat
      for (let k = 0; k < 3; k++) { const yy = 16 - ((now / 120 + k * 5) % 14); g.fillStyle = `rgba(240,235,225,${0.5 - (16 - yy) / 30})`; g.fillRect(152 + k * 3 + Math.round(Math.sin(now / 300 + k)), yy, 2, 2) }
      const s = stops[target], dx = s.x - pos.x, dy = s.y - pos.y, d = Math.hypot(dx, dy)
      if (!reduce) {
        if (wait > 0) { wait -= dt; if (wait <= 0) target = (target + 1) % stops.length }
        else if (d < 1.5) { wait = 0.9; pop = { icon: s.icon, x: s.x, y: s.y - 20, life: 1 }; if (s.icon === 'coin') { coins += 3; setHud((h) => ({ ...h, coins })) } }
        else { pos.x += (dx / d) * 34 * dt; pos.y += (dy / d) * 34 * dt; ft += dt; if (ft > 0.13) { ft = 0; frame = (frame + 1) % 4 } }
        tAcc += dt; if (tAcc >= 1) { tAcc = 0; t = t > 0 ? t - 1 : 120; if (t === 120) { coins = 0 } setHud({ t, coins }) }
      }
      g.fillStyle = 'rgba(20,30,10,0.4)'; g.beginPath(); g.ellipse(pos.x, pos.y + 1, 5, 1.6, 0, 0, 7); g.fill()
      drawSprite(g, wait > 0 || reduce ? F.stand : F.walk[frame], pos.x - 6, pos.y - 15, 1, dx < 0)
      if (pop) {
        pop.life -= dt; pop.y -= dt * 6
        const a = Math.max(0, pop.life)
        g.globalAlpha = a
        if (pop.icon === 'apple') { g.fillStyle = '#c8352a'; g.fillRect(pop.x - 2, pop.y, 4, 4); g.fillStyle = '#4f8a3a'; g.fillRect(pop.x, pop.y - 2, 2, 2) }
        if (pop.icon === 'brew') { g.fillStyle = '#d9a64a'; g.fillRect(pop.x - 2, pop.y, 4, 5); g.fillStyle = '#f3ead8'; g.fillRect(pop.x - 2, pop.y - 1, 4, 2) }
        if (pop.icon === 'coin') { g.fillStyle = '#f2c14e'; g.fillRect(pop.x - 2, pop.y, 4, 4); g.fillStyle = '#a7761c'; g.fillRect(pop.x - 1, pop.y + 1, 2, 2) }
        g.globalAlpha = 1
        if (pop.life <= 0) pop = null
      }
      if (running) raf = requestAnimationFrame(draw)
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(draw) }
      if (!e.isIntersecting) { running = false; cancelAnimationFrame(raf) }
    })
    io.observe(cv)
    draw(performance.now())
    return () => { running = false; cancelAnimationFrame(raf); io.disconnect() }
  }, [])
  const mm = Math.floor(hud.t / 60), ss = String(hud.t % 60).padStart(2, '0')
  return (
    <div className="stage st-cider">
      <div className="diorama-box">
        <canvas ref={ref} className="pixel" aria-label="Pixel-art illustration of the Ciderlabs loop: harvest apples, brew cider, sell it for coins" role="img" />
        <div className="tilt top" /><div className="tilt bottom" /><div className="sunlight" />
        <div className="cider-hud pix"><span>{mm}:{ss}</span><span className="coin">{hud.coins}</span></div>
      </div>
    </div>
  )
}

/* ---------------- Detective Bingo: a card on a desk under a lamp ---------------- */
const NUMS = [7, 19, 33, 48, 61, 3, 22, 'CASE', 52, 70, 11, 27, 40, 55, 64, 14, 30, 44, 59, 72, 9, 24, 37, 50, 68]
const DAUB = [0, 6, 12, 18, 24, 3, 7]
export function BingoStage() {
  return (
    <div className="stage st-bingo">
      <div className="lamp" />
      <div className="desk">
        <div className="folder"><span className="mono">Case file 07</span></div>
        <div className="card3d">
          <div className="card-head">{'BINGO'.split('').map((l) => <span key={l}>{l}</span>)}</div>
          <div className="grid">
            {NUMS.map((n, i) => {
              const d = DAUB.indexOf(i)
              return <span key={i} className={(n === 'CASE' ? 'free ' : '') + (d >= 0 ? 'd' : '')} style={d >= 0 ? { '--k': d } : undefined}>{n}</span>
            })}
          </div>
        </div>
        <div className="chip c1" /><div className="chip c2" /><div className="chip c3" />
      </div>
    </div>
  )
}

/* ---------------- DryRunAI: a product interface in daylight ---------------- */
const Shoe = ({ c1, c2 }) => (
  <svg viewBox="0 0 120 72" aria-hidden="true">
    <path d="M8 58c0-9 9-13 19-15l23-15c6-4 14-2 18 4l8 11c13 2 28 6 36 12 4 3 4 10-3 11H15c-5 0-7-3-7-8z" fill={c1} />
    <path d="M8 60h103c0 4-2 7-6 7H14c-4 0-6-3-6-7z" fill={c2} />
    <path d="M44 36l6 9M52 31l6 9M60 28l5 8" stroke="#fff" strokeOpacity=".6" strokeWidth="2" strokeLinecap="round" />
  </svg>
)
export function DryRunStage() {
  const rows = [{ n: 'Variant C', v: 82 }, { n: 'Variant A', v: 64 }, { n: 'Variant B', v: 41 }]
  return (
    <div className="stage st-dry">
      <div className="app">
        <div className="app-bar"><span className="mono">DryRunAI</span><span className="crumb">Footwear study · Run 1</span></div>
        <div className="app-body">
          <div className="col">
            <p className="mono lbl">Generated · FastGAN</p>
            <div className="variants">
              <div className="var"><Shoe c1="#2f3a4a" c2="#e9e4da" /><span>A</span></div>
              <div className="var"><Shoe c1="#b8553a" c2="#2a2622" /><span>B</span></div>
              <div className="var hi"><Shoe c1="#6f8a6a" c2="#f2ede4" /><span>C</span></div>
            </div>
          </div>
          <div className="col">
            <p className="mono lbl">Personas · Llama 3.1 8B</p>
            <ul className="voices">
              <li><i>AR</i><span /><em className="pos">positive</em></li>
              <li><i>MK</i><span className="s" /><em className="neu">neutral</em></li>
              <li><i>JS</i><span /><em className="pos">positive</em></li>
              <li><i>DP</i><span className="s" /><em className="neg">negative</em></li>
            </ul>
          </div>
          <div className="col">
            <p className="mono lbl">Ranked · RoBERTa</p>
            <div className="rank">{rows.map((r, k) => <div key={r.n} style={{ '--w': r.v + '%', '--k': k }}><span>{r.n}</span><em /></div>)}</div>
          </div>
        </div>
      </div>
      <p className="stage-note">Interface concept. Personas and scores are illustrative.</p>
    </div>
  )
}

/* ---------------- AI ChatBuddy ---------------- */
export function ChatStage() {
  return (
    <div className="stage st-chat">
      <div className="term">
        <div className="term-bar"><span className="dot" /> <span className="mono">ChatBuddy · offline</span></div>
        <div className="personas">{['Chef', 'Teacher', 'Actor', 'Banker'].map((p, i) => <span key={p} className={i === 0 ? 'on' : ''}>{p}</span>)}</div>
        <div className="msgs">
          <p className="m you">Something quick for dinner?</p>
          <p className="m bot">Fold some spinach into eggs, add a pinch of chilli and cook it low and slow.</p>
        </div>
        <div className="wave" aria-hidden="true">{Array.from({ length: 36 }, (_, i) => <i key={i} style={{ '--h': 18 + ((i * 37) % 70) + '%', '--k': i }} />)}</div>
      </div>
      <p className="stage-note">Example exchange, written for illustration.</p>
    </div>
  )
}

/* ---------------- AI Resume Analyzer ---------------- */
export function AndroidStage() {
  return (
    <div className="stage st-android">
      <div className="device solo">
        <span className="island" />
        <div className="screen ra">
          <b>Resume review</b>
          <small>Experience level · Fresher</small>
          <div className="meter"><i /></div>
          <div className="lines"><i /><i /><i className="short" /></div>
          <div className="q">Interview question</div>
          <div className="lines"><i /><i className="short" /></div>
        </div>
      </div>
    </div>
  )
}

/* ---------------- How many days?: real screenshots in a slow cinematic crossfade ---------------- */
export function ShotsStage({ project }) {
  const shots = project.shots || []
  const [k, setK] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || shots.length < 2) return
    const t = setInterval(() => setK((v) => (v + 1) % shots.length), 4200)
    return () => clearInterval(t)
  }, [shots.length])
  const play = project.links?.[0]
  return (
    <div className="stage st-shots">
      <div className="shots-frame">
        {shots.map((src, i) => (
          <img key={src} src={src} alt={i === k ? project.title + ' in-game screenshot' : ''} loading="lazy" className={i === k ? 'on' : ''} />
        ))}
        <div className="shots-grade" aria-hidden="true" />
        {play && <a className="shots-play" href={play.href} target="_blank" rel="noopener"><span aria-hidden="true">▶</span> {play.label}</a>}
        <div className="shots-dots" aria-hidden="true">{shots.map((_, i) => <i key={i} className={i === k ? 'on' : ''} />)}</div>
      </div>
    </div>
  )
}


/* ---------------- Sam's Room: silent in-engine loop, full trailer with sound in an overlay ---------------- */
export const openTrailer = (v, title) => window.dispatchEvent(new CustomEvent('open-trailer', { detail: { ...v, title } }))
export function VideoStage({ project }) {
  const v = project.video
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) el.play().catch(() => {}); else el.pause() }, { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div className="stage st-shots st-video">
      <div className="shots-frame">
        <video ref={ref} src={v.loop} poster={v.poster} muted loop playsInline preload="metadata" aria-label={project.title + ' gameplay, silent loop'} />
        <div className="shots-grade" aria-hidden="true" />
        <button type="button" className="shots-play" onClick={() => openTrailer(v, project.title)}><span aria-hidden="true">▶</span> {v.label} <small>with sound</small></button>
      </div>
    </div>
  )
}
export function TrailerHost() {
  const [t, setT] = useState(null)
  useEffect(() => {
    const on = (e) => setT(e.detail)
    window.addEventListener('open-trailer', on)
    return () => window.removeEventListener('open-trailer', on)
  }, [])
  useEffect(() => {
    if (!t) return
    getLenis()?.stop()
    const key = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); setT(null) } }
    window.addEventListener('keydown', key, true)
    return () => { window.removeEventListener('keydown', key, true); getLenis()?.start() }
  }, [t])
  if (!t) return null
  return createPortal(
    <div className="trailer" role="dialog" aria-modal="true" aria-label={t.title + ' trailer'} onClick={(e) => { if (e.target === e.currentTarget) setT(null) }}>
      <div className="trailer-box">
        <video src={t.full} poster={t.poster} controls autoPlay playsInline />
        <button type="button" className="trailer-x" onClick={() => setT(null)} aria-label="Close trailer">✕</button>
      </div>
    </div>,
    document.body,
  )
}

const MAP = { video: VideoStage, shots: ShotsStage, nativity: NativityStage, cider: CiderStage, bingo: BingoStage, dryrun: DryRunStage, chat: ChatStage, android: AndroidStage }
export default function Stage({ project }) {
  if (project.image) return <img className="stage-img" src={project.image} alt={project.title + ' screenshot'} loading="lazy" />
  const S = MAP[project.cover]
  return S ? <S project={project} /> : null
}
