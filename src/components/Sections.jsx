import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import Stage, { openTrailer } from './Stages.jsx'
import { links, projects, reel, itchGames, skills, quests } from '../data.js'
import { useReveal } from '../lib/hooks.js'
import { registry, getLenis } from '../lib/motion.js'
import { createDiorama } from '../lib/diorama.js'
import { sfx } from './sound.js'

const ReelGL = lazy(() => import('./ReelGL.jsx'))

const Ext = ({ href, children, className = '' }) => (
  <a className={className} href={href} target="_blank" rel="noopener noreferrer">{children}</a>
)

/* ---------------- About: editorial profile ---------------- */
export function About() {
  const [ref] = useReveal()
  return (
    <section className="about" id="about" aria-labelledby="about-h" ref={ref} data-env="light">
      <div className="wrap">
        <p className="mono kicker reveal">Profile</p>
        <h2 id="about-h" className="statement" data-words>Engineer by training, <em>game designer</em> by habit.</h2>
        <div className="about-grid">
          <figure className="portrait reveal">
            <div className="portrait-img" data-perch="sit" data-px="0.84" data-liquid>
              <img src="/media/bottle.webp" alt="A Blender render of a dark knit-textured bottle labelled Samanyu, with a frosted red cap, on a marble plinth" loading="lazy" width="900" height="900" />
            </div>
            <figcaption className="mono">Product render: modelled, textured and lit in Blender by Samanyu.</figcaption>
          </figure>
          <div className="about-text reveal">
            <p className="dropcap">
              Most of what I make starts as a scrappy prototype and gets pushed until it feels right in someone's hands.
              That might be a jam game built alone in 72 hours, a reels-style platform for new game creators, or a chatbot that
              runs fully offline.
            </p>
            <p>
              I like owning the whole thing: the design, the code, the 3D model, the backend, the deploy. That's where the
              interesting problems are. Knowing how a game should feel makes me fussier about product details, and the engineering
              keeps the game ideas honest.
            </p>
          </div>
          <dl className="facts reveal" data-perch="stand" data-px="0.1" data-px2="0.75">
            <div><dt className="mono">Based in</dt><dd>Bengaluru, India</dd></div>
            <div><dt className="mono">Studying</dt><dd>Information Science &amp; Engineering, B.M.S. College of Engineering, class of 2027</dd></div>
            <div><dt className="mono">Also known as</dt><dd>Lazy Taoist, on itch.io</dd></div>
            <div><dt className="mono">Works in</dt><dd>Unity · C# · React · Python · Blender</dd></div>
            <div><dt className="mono">Open to</dt><dd>Internships in game development, AI and software engineering</dd></div>
          </dl>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Work: a chapter per project ---------------- */
const PERCH = { nativity: ['stand', 0.06, 0.4], 'how-many-days': ['stand', 0.08, 0.6], 'sams-room': ['stand', 0.06, 0.55], ciderlabs: ['stand', 0.05, 0.55], 'detective-bingo': ['lantern', 0.72, 0.72], dryrunai: ['stand', 0.6, 0.92] }
function Specs({ p }) {
  const pr = PERCH[p.id]
  return (
    <dl className="specs" {...(pr ? { 'data-perch': pr[0], 'data-px': pr[1], 'data-px2': pr[2] } : {})}>
      <div><dt className="mono">Role</dt><dd>{p.short}</dd></div>
      <div><dt className="mono">Built with</dt><dd>{p.stack.join(' · ')}</dd></div>
      <div><dt className="mono">Highlight</dt><dd>{p.highlight}</dd></div>
    </dl>
  )
}
function Actions({ p, onOpen }) {
  return (
    <div className="actions">
      <button className="btn" onClick={() => onOpen(p.id)}>Project breakdown</button>
      {p.video ? <button type="button" className="link" onClick={() => openTrailer(p.video, p.title)}>{p.video.label} <span aria-hidden="true">▶</span></button>
        : p.links[0] && <Ext className="link" href={p.links[0].href}>{p.links[0].label} <span aria-hidden="true">↗</span></Ext>}
    </div>
  )
}
function Chapter({ p, onOpen }) {
  const [ref] = useReveal({ threshold: 0.12 })
  return (
    <article className={`chapter t-${p.theme} l-${p.layout}`} id={'work-' + p.id} ref={ref} aria-labelledby={'h-' + p.id} data-env={p.theme === 'paper' ? 'light' : 'dark'}>
      <div className="chapter-inner">
        <header className="chapter-copy">
          <p className="mono kicker reveal">{p.kicker}</p>
          <h3 id={'h-' + p.id} data-speed="1.12">{p.title}</h3>
          <p className="lede reveal">{p.tagline}</p>
          {p.layout !== 'center' && <><Specs p={p} /><Actions p={p} onOpen={onOpen} /></>}
          {p.note && <p className="stage-note inline">{p.note}</p>}
        </header>
        <div className="chapter-stage"><Stage project={p} /></div>
        {p.layout === 'center' && <div className="chapter-foot"><Specs p={p} /><Actions p={p} onOpen={onOpen} /></div>}
      </div>
    </article>
  )
}
export function Work({ onOpen }) {
  const [ref] = useReveal()
  const main = projects.filter((p) => p.theme !== 'duo')
  const duo = projects.filter((p) => p.theme === 'duo')
  return (
    <section className="work" id="work" aria-labelledby="work-h" data-env="dark">
      <header className="work-intro wrap" ref={ref}>
        <p className="mono kicker reveal">Selected work</p>
        <h2 id="work-h"><span className="wl">Eight things I've built.</span><span className="wl"><em>Products, games and AI.</em></span></h2>
      </header>
      {main.map((p) => <Chapter key={p.id} p={p} onOpen={onOpen} />)}
      <div className="duo wrap" data-perch="sit" data-px="0.2">
        {duo.map((p) => (
          <article key={p.id} className="duo-card" aria-labelledby={'h-' + p.id}>
            <div className="duo-stage"><Stage project={p} /></div>
            <p className="mono kicker">{p.kicker}</p>
            <h3 id={'h-' + p.id}>{p.title}</h3>
            <p className="lede">{p.tagline}</p>
            <p className="duo-stack mono">{p.stack.join(' · ')}</p>
            <Actions p={p} onOpen={onOpen} />
          </article>
        ))}
      </div>
    </section>
  )
}

export function ProjectModal({ id, onClose }) {
  const p = projects.find((x) => x.id === id)
  const box = useRef(null)
  useEffect(() => {
    if (!p) return
    const prev = document.activeElement
    box.current?.focus()
    const key = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab') {
        const f = box.current.querySelectorAll('a[href],button')
        if (!f.length) return
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', key)
    document.body.classList.add('lock')
    getLenis()?.stop()
    return () => { document.removeEventListener('keydown', key); document.body.classList.remove('lock'); getLenis()?.start(); prev?.focus?.() }
  }, [p, onClose])
  if (!p) return null
  const next = projects[(projects.indexOf(p) + 1) % projects.length]
  return (
    <div className="modal-wrap" data-lenis-prevent onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal t-${p.theme}`} role="dialog" aria-modal="true" aria-labelledby="m-title" tabIndex={-1} ref={box}>
        <button className="close" onClick={onClose} aria-label="Close project breakdown">×</button>
        <div className="m-art"><Stage project={p} /></div>
        <div className="m-body">
          <p className="mono kicker">{p.kicker}</p>
          <h2 id="m-title">{p.title}</h2>
          <p className="lede">{p.tagline}</p>
          <div className="m-cols">
            <div>
              <h3 className="mono">The idea</h3><p>{p.idea}</p>
              <h3 className="mono">What I did</h3><p>{p.role}</p>
            </div>
            <div>
              <h3 className="mono">How it works</h3>
              <ul className="ticks">{p.details.map((d) => <li key={d}>{d}</li>)}</ul>
            </div>
          </div>
          <p className="m-stack mono">{p.stack.join(' · ')}</p>
          <div className="m-actions">
            {p.links.map((l) => p.video && l.href === p.video.full
              ? <button key={l.href} type="button" className="btn light" onClick={() => openTrailer(p.video, p.title)}>{l.label} ▶</button>
              : <Ext key={l.href} className="btn light" href={l.href}>{l.label} ↗</Ext>)}
            {!p.links.length && <span className="muted">No public build or repo for this one.</span>}
            <a className="link next" href={'#' + next.id}>Next: {next.title} →</a>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------------- Editor reel: trailer-style player (WebGL on desktop) ---------------- */
function canGL() {
  if (typeof window === 'undefined') return false
  if (!window.matchMedia('(min-width: 900px)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false }
}
export function Reel() {
  const [i, setI] = useState(0)
  const [ref] = useReveal()
  const vid = useRef(null)
  const bar = useRef(null)
  const frameRef = useRef(null)
  const [gl] = useState(canGL)
  const [active, setActive] = useState(false)
  const [near, setNear] = useState(false)
  const [paused, setPaused] = useState(false)
  const c = reel[i]
  const setT = (t) => bar.current?.style.setProperty('--t', t.toFixed(3))
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting && !reduce), { threshold: 0.25 })
    io.observe(frameRef.current)
    const io2 = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io2.disconnect() } }, { rootMargin: '800px 0px' })
    io2.observe(frameRef.current)
    return () => { io.disconnect(); io2.disconnect() }
  }, [])
  // plain <video> fallback (mobile, reduced motion, no WebGL)
  useEffect(() => {
    if (gl) return
    const v = vid.current
    const tick = () => { if (v.duration) setT(v.currentTime / v.duration) }
    v.addEventListener('timeupdate', tick)
    return () => v.removeEventListener('timeupdate', tick)
  }, [gl])
  useEffect(() => {
    if (gl) return
    const v = vid.current
    if (active && !paused) v.play().catch(() => {}); else v.pause()
  }, [active, paused, gl, i])
  const pick = (k) => { if (k === i) return; setI(k); sfx.tick(); window.dispatchEvent(new Event('reel:switch')) }
  return (
    <section className="reel-sec" id="reel" aria-labelledby="reel-h" ref={ref} data-env="dark">
      <div className="wrap">
        <p className="mono kicker reveal">Game development</p>
        <h2 id="reel-h" className="reveal">In the editor.</h2>
        <p className="sub reveal">Real captures from my Unity editor, straightened and cleaned up. Gameplay systems, cameras and physics, with nothing mocked up.</p>
      </div>
      <div className="player">
        <div className="frame" ref={frameRef}>
          {gl && !near && <img className="frame-poster" src={reel[0].poster} alt="" />}
          {gl && near
            ? <Suspense fallback={<img className="frame-poster" src={reel[0].poster} alt="" />}><ReelGL clips={reel} index={i} active={active} paused={paused} onTime={setT} /></Suspense>
            : !gl && <video ref={vid} key={c.src} src={c.src} poster={c.poster} muted loop playsInline preload="none" aria-label={c.title} />}
          <div className="frame-grade" aria-hidden="true" />
          <div className="frame-title">
            <p className="mono">Unity editor capture</p>
            <h3 key={c.id} className="swap">{c.title}</h3>
            <p className="frame-note" key={c.id + 'n'}>{c.note}</p>
          </div>
          <button className="pp" onClick={() => setPaused(!paused)} aria-label={(paused ? 'Play ' : 'Pause ') + c.title}>{paused ? 'Play' : 'Pause'}</button>
        </div>
        <div className="thumbs" role="tablist" aria-label="Choose a clip" ref={bar} data-perch="watch" data-px="0.93" data-face="left">
          {reel.map((r, k) => (
            <button key={r.id} role="tab" aria-selected={k === i} className={'thumb' + (k === i ? ' on' : '')} onClick={() => pick(k)}>
              <img src={r.poster} alt="" loading="lazy" data-liquid />
              <span>{r.title}</span>
              <small className="mono">{r.tags.join(' · ')}</small>
              {k === i && <i className="progress" />}
            </button>
          ))}
        </div>
      </div>
      <div className="wrap shipped">
        <div className="shipped-head">
          <p className="mono kicker">Shipped on itch.io as Lazy Taoist</p>
          <ul className="craft">
            {['Gameplay loops tuned for replay', 'Player controllers and physics', 'Enemy AI: NavMesh, state machines', 'Wave spawners and power-ups', 'Cinemachine cameras', 'Level design and pacing', '3D models, rigs, skin weights', 'WebGL builds'].map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>
        <div className="games" data-perch="stand" data-px="0.02" data-px2="0.42">
          {itchGames.map((g) => (
            <Ext key={g.title} className="game" href={g.href}>
              <span className="mono">{g.genre}</span>
              <b>{g.title}</b>
              <span className="game-line">{g.line}</span>
              <span className="game-cta">Play in browser ↗</span>
            </Ext>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Skills: spec sheet ---------------- */
export function Skills() {
  const [ref] = useReveal()
  return (
    <section className="skills" id="skills" aria-labelledby="skills-h" ref={ref} data-env="dark">
      <div className="wrap">
        <p className="mono kicker reveal">Capabilities</p>
        <h2 id="skills-h" className="reveal">Tools I've actually used.</h2>
        <div className="spec-sheet" data-perch="stand" data-px="0.9" data-px2="0.7">
          {skills.map((s) => (
            <div key={s.cat} className="spec-row">
              <i className="rule" aria-hidden="true" />
              <h3>{s.cat}</h3>
              <ul>{s.items.map((it) => <li key={it}>{it}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Beyond the code: a horizontal track on desktop ---------------- */
export function Beyond() {
  const [ref] = useReveal()
  const tags = ['Jam', 'Research', 'Research', 'Course', 'Tool', 'Game']
  return (
    <section className="beyond" id="beyond" aria-labelledby="beyond-h" ref={ref} data-env="light" data-perch="run">
      <div className="beyond-head wrap">
        <p className="mono kicker">Beyond the code</p>
        <h2 id="beyond-h" data-words>Strange briefs, <em>working prototypes.</em></h2>
        <p className="sub">A jam limitation, a research question, a browser that refuses to let you procrastinate. The common thread is turning an unusual idea into something that works, then checking whether it holds up.</p>
      </div>
      <ul className="notes track" data-perch="stand" data-only="mobile" data-px="0.1" data-px2="0.6">
        {quests.map((q, k) => (
          <li key={q.title}>
            <span className="mono tag">{tags[k]}</span>
            <b>{q.title}</b>
            <p>{q.body} {q.href && <Ext className="link" href={q.href}>GitHub ↗</Ext>}</p>
          </li>
        ))}
      </ul>
      <div className="ground" aria-hidden="true" />
    </section>
  )
}

/* ---------------- Contact: the same world, at night ---------------- */
export function Contact() {
  const cv = useRef(null)
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    const s = createDiorama(cv.current, { preset: 'night', wisps: false, externalSitter: true })
    registry.night = s
    return () => { s.destroy(); registry.night = null }
  }, [])
  const copy = async () => {
    try { await navigator.clipboard.writeText(links.email); setCopied(true); sfx.tick(); setTimeout(() => setCopied(false), 1800) } catch { setCopied(false) }
  }
  return (
    <section className="contact" id="contact" aria-labelledby="contact-h" data-env="dark" data-perch="camp">
      <canvas ref={cv} className="diorama" aria-hidden="true" />
      <div className="contact-shade" aria-hidden="true" />
      <div className="contact-copy wrap">
        <p className="mono kicker">Contact</p>
        <h2 id="contact-h" data-words>Let's build<br /><em>the next one.</em></h2>
        <p className="sub">I'm looking for internships in game development, AI and software engineering, in Bengaluru, hybrid or remote.</p>
        <div className="mail">
          <a href={'mailto:' + links.email}>{links.email}</a>
          <button className="btn line" onClick={copy}>{copied ? 'Copied' : 'Copy email'}</button>
        </div>
        <ul className="socials">
          <li><Ext href={links.linkedin}>LinkedIn ↗</Ext></li>
          <li><Ext href={links.github}>GitHub ↗</Ext></li>
          <li><Ext href={links.itch}>itch.io ↗</Ext></li>
          <li><a href={links.resume} download target="_blank" rel="noopener">Résumé (PDF) ↓</a></li>
        </ul>
        <p className="closing">Thanks for playing. The best level is the one we haven't built yet.</p>
      </div>
    </section>
  )
}
