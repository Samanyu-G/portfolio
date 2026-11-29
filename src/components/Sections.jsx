import { useEffect, useRef, useState } from 'react'
import OrbField, { ORB_TOTAL } from './OrbField.jsx'
import Cover from './Covers.jsx'
import { links, projects, reel, itchGames, skills, quests } from '../data.js'
import { sfx } from './sound.js'

const Ext = ({ href, children, className = '' }) => (
  <a className={className} href={href} target="_blank" rel="noopener noreferrer">{children}</a>
)

export function Seal({ small }) {
  return <span className={'seal' + (small ? ' sm' : '')} aria-hidden="true"><span>S</span><span>G</span></span>
}

/* ---------- Title screen ---------- */
export function Hero() {
  const [count, setCount] = useState(0)
  const [run, setRun] = useState(0)
  const done = count === ORB_TOTAL
  return (
    <section className="hero" id="top" aria-label="Introduction">
      <OrbField onCollect={setCount} resetKey={run} />
      <div className="hud" aria-live="polite">
        <span className="pix">{count === 0 ? 'Move through the orbs' : done ? 'All orbs collected' : `Orb collected! Total: ${count}/${ORB_TOTAL}`}</span>
        <span className="pips" aria-hidden="true">{Array.from({ length: ORB_TOTAL }, (_, i) => <i key={i} className={i < count ? 'on' : ''} />)}</span>
      </div>
      {done && (
        <div className="win" role="status">
          <p>You just played a web remake of one of my Unity prototypes. The original footage is in the <a href="#games">game dev</a> section.</p>
          <button className="txt" onClick={() => { setCount(0); setRun((r) => r + 1) }}>Play again</button>
        </div>
      )}
      <div className="hero-copy">
        <p className="kicker">Samanyu Gupta · game developer · Bengaluru</p>
        <h1>I make ideas <em>playable</em>.</h1>
        <p className="lede">
          Unity games, AI tools and full-stack products, each taken from a rough prototype to something people can actually use.
          Final-year Information Science student at B.M.S. College of Engineering.
        </p>
        <ul className="primary-skills" aria-label="Primary skills">
          {['Unity & C#', 'Blender', 'React', 'Python & PyTorch', 'Game design'].map((s) => <li key={s}>{s}</li>)}
        </ul>
        <div className="cta">
          <a className="btn primary" href="#work">See the work</a>
          <a className="btn ghost" href={links.resume} download target="_blank" rel="noopener">Download resume</a>
        </div>
      </div>
    </section>
  )
}

/* ---------- Player one ---------- */
export function About() {
  return (
    <section className="band paper about" id="about" aria-labelledby="about-h">
      <div className="wrap about-grid">
        <div className="player-card" aria-hidden="true">
          <div className="pc-top"><span className="pix">Player 1</span><Seal small /></div>
          <div className="pc-name">Sam</div>
          <div className="pc-alias">a.k.a. Lazy Taoist on itch.io</div>
          <dl>
            <div><dt>Class</dt><dd>Developer / game designer</dd></div>
            <div><dt>Guild</dt><dd>BMSCE · ISE · 2027</dd></div>
            <div><dt>Home base</dt><dd>Bengaluru</dd></div>
            <div><dt>Main</dt><dd>Unity · C#</dd></div>
            <div><dt>Off-hand</dt><dd>React · Python · Blender</dd></div>
          </dl>
        </div>
        <div className="about-copy">
          <h2 id="about-h">Engineer by training, game designer by habit.</h2>
          <p>
            I'm Sam. Most of what I make starts as a scrappy prototype and gets pushed until it feels right in someone's hands.
            That might be a jam game built alone in 72 hours, a reels-style platform for new game creators, or a chatbot that
            runs fully offline.
          </p>
          <p>
            I like owning the whole thing: the design, the code, the 3D model, the backend, the deploy. That's where the
            interesting problems are. Knowing how a game should <em>feel</em> makes me fussier about product details, and the engineering
            keeps the game ideas honest.
          </p>
          <p className="about-tags">Building · Game design · Experimenting · Shipping</p>
        </div>
      </div>
    </section>
  )
}

/* ---------- Levels ---------- */
export function Projects({ onOpen }) {
  return (
    <section className="band work" id="work" aria-labelledby="work-h">
      <div className="wrap">
        <header className="sec-head">
          <p className="pix">Level select</p>
          <h2 id="work-h">Things I've built</h2>
          <p className="sec-sub">Six projects: products, games and AI. Open any one to see the idea behind it, what I built and how it works.</p>
        </header>
        <div className="levels">
          {projects.map((p, i) => (
            <article key={p.id} className={'level w-' + p.world.toLowerCase() + (i % 2 ? ' flip' : '') + (i > 3 ? ' compact' : '')}>
              <button className="level-art" onClick={() => onOpen(p.id)} aria-label={`Open ${p.title} details`}>
                <Cover project={p} />
              </button>
              <div className="level-copy">
                <p className="world"><span className={'dot ' + p.world.toLowerCase()} />{p.world}</p>
                <h3>{p.title}</h3>
                <p className="tagline">{p.tagline}</p>
                <ul className="stack">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
                <div className="level-actions">
                  <button className="btn small" onClick={() => onOpen(p.id)}>Project details</button>
                  {p.links[0] && <Ext className="link-arrow" href={p.links[0].href}>{p.links[0].label}</Ext>}
                </div>
              </div>
            </article>
          ))}
        </div>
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
    return () => { document.removeEventListener('keydown', key); document.body.classList.remove('lock'); prev?.focus?.() }
  }, [p, onClose])
  if (!p) return null
  const idx = projects.indexOf(p)
  const next = projects[(idx + 1) % projects.length]
  return (
    <div className="modal-wrap" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="m-title" tabIndex={-1} ref={box}>
        <button className="close" onClick={onClose} aria-label="Close project details">×</button>
        <div className="m-art"><Cover project={p} /></div>
        <div className="m-body">
          <p className="world"><span className={'dot ' + p.world.toLowerCase()} />{p.world}</p>
          <h2 id="m-title">{p.title}</h2>
          <p className="tagline">{p.tagline}</p>
          <div className="m-cols">
            <div>
              <h3>The idea</h3><p>{p.idea}</p>
              <h3>What I did</h3><p>{p.role}</p>
            </div>
            <div>
              <h3>How it works</h3>
              <ul className="ticks">{p.details.map((d) => <li key={d}>{d}</li>)}</ul>
            </div>
          </div>
          <ul className="stack">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
          <div className="m-actions">
            {p.links.map((l) => <Ext key={l.href} className="btn primary small" href={l.href}>{l.label}</Ext>)}
            {!p.links.length && <span className="muted">No public build or repo for this one.</span>}
            <a className="txt next" href={'#' + next.id}>Next: {next.title} →</a>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------- Game dev ---------- */
function Clip({ c, big }) {
  const v = useRef(null)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    const el = v.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.play().then(() => setPlaying(true)).catch(() => {})
      else { el.pause(); setPlaying(false) }
    }, { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const toggle = () => {
    const el = v.current
    if (el.paused) el.play().then(() => setPlaying(true)).catch(() => {})
    else { el.pause(); setPlaying(false) }
  }
  return (
    <figure className={'clip' + (big ? ' big' : '')}>
      <div className="screen">
        <video ref={v} src={c.src} poster={c.poster} muted loop playsInline preload="none" aria-label={c.title} />
        <button className="playpause" onClick={toggle} aria-label={(playing ? 'Pause ' : 'Play ') + c.title}>{playing ? 'Pause' : 'Play'}</button>
        <span className="rec pix">Unity editor capture</span>
      </div>
      <figcaption>
        <b>{c.title}</b>
        <span>{c.note}</span>
        <ul className="stack mini">{c.tags.map((t) => <li key={t}>{t}</li>)}</ul>
      </figcaption>
    </figure>
  )
}

export function GameDev() {
  return (
    <section className="band red-room" id="games" aria-labelledby="games-h">
      <div className="wrap">
        <header className="sec-head">
          <p className="pix">Playtest reel</p>
          <h2 id="games-h">Game development, straight from the editor</h2>
          <p className="sec-sub">
            Gameplay systems, cameras, physics and 3D work. The clips are real captures from my Unity editor, straightened and cleaned up. Nothing is mocked up.
          </p>
        </header>
        <div className="reel">
          {reel.map((c, i) => <Clip key={c.id} c={c} big={i === 0} />)}
        </div>

        <div className="studio">
          <figure className="render">
            <img src="media/bottle.webp" alt="A Blender render of a dark knit-textured perfume bottle labelled Samanyu, with a frosted red cap, on a marble plinth" loading="lazy" width="900" height="900" />
          </figure>
          <div className="studio-copy">
            <p className="pix">Blender</p>
            <h3>Modelled, textured and lit in Blender</h3>
            <p>
              A product render built to practise materials and lighting: a knit-textured bottle body, a frosted
              cap that catches the red key light, and a marbled plinth. In my game pipeline, Blender handles the modelling, rigging
              and skinning before assets go into Unity.
            </p>
            <h3 className="mt">What I build in games</h3>
            <ul className="ticks two">
              <li>Gameplay loops tuned for replay</li>
              <li>Player controllers and physics</li>
              <li>Enemy AI with NavMesh and state machines</li>
              <li>Wave spawners and power-ups</li>
              <li>Cinemachine cameras</li>
              <li>Level design and pacing</li>
              <li>3D models, rigs and skin weights</li>
              <li>WebGL builds shipped to itch.io</li>
            </ul>
          </div>
        </div>

        <div className="carts">
          <p className="pix">Published on itch.io as Lazy Taoist</p>
          <div className="cart-row">
            {itchGames.map((g) => (
              <Ext key={g.title} className="cart" href={g.href}>
                <span className="cart-label">
                  <small>{g.genre}</small>
                  <b>{g.title}</b>
                  <span>{g.line}</span>
                </span>
                <span className="cart-play">Play in browser →</span>
              </Ext>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- Inventory ---------- */
export function Skills() {
  return (
    <section className="band inventory" id="skills" aria-labelledby="skills-h">
      <div className="wrap">
        <header className="sec-head">
          <p className="pix">Inventory</p>
          <h2 id="skills-h">What's in the bag</h2>
          <p className="sec-sub">No skill bars or percentages, just the tools I've actually used in the projects above.</p>
        </header>
        <div className="bags">
          {skills.map((s) => (
            <div key={s.cat} className="bag">
              <h3>{s.cat}</h3>
              <ul className="slots">{s.items.map((it) => <li key={it}>{it}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- Side quests ---------- */
export function Quests() {
  return (
    <section className="band paper quests" id="beyond" aria-labelledby="beyond-h">
      <div className="wrap quests-grid">
        <header className="sec-head">
          <p className="pix">Side quests</p>
          <h2 id="beyond-h">Beyond the code</h2>
          <p className="sec-sub">
            I like strange briefs: a jam limitation, a research question, a browser that refuses to let you procrastinate.
            The common thread is turning an unusual idea into a working prototype, then checking whether it holds up.
          </p>
        </header>
        <ol className="log">
          {quests.map((q) => (
            <li key={q.title}>
              <span className="check" aria-hidden="true" />
              <div>
                <b>{q.title}</b>
                <p>{q.body} {q.href && <Ext className="link-arrow" href={q.href}>GitHub</Ext>}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ---------- Credits ---------- */
export function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(links.email); setCopied(true); sfx.tick(); setTimeout(() => setCopied(false), 1800) }
    catch { setCopied(false) }
  }
  return (
    <section className="band contact" id="contact" aria-labelledby="contact-h">
      <div className="wrap">
        <p className="pix">Continue?</p>
        <h2 id="contact-h">Let's build the next one together.</h2>
        <p className="contact-sub">I'm looking for internships in game development, AI and software engineering. Bengaluru, hybrid or remote.</p>
        <div className="mail">
          <a href={'mailto:' + links.email}>{links.email}</a>
          <button className="btn small ink" onClick={copy}>{copied ? 'Copied' : 'Copy email'}</button>
        </div>
        <ul className="socials">
          <li><Ext href={links.linkedin}>LinkedIn</Ext></li>
          <li><Ext href={links.github}>GitHub</Ext></li>
          <li><Ext href={links.itch}>itch.io</Ext></li>
          <li><a href={links.resume} download target="_blank" rel="noopener">Resume (PDF)</a></li>
        </ul>
        <p className="closing">Thanks for playing. The best level is the one we haven't built yet.</p>
      </div>
    </section>
  )
}
