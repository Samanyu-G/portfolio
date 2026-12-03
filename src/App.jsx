import { useCallback, useEffect, useState } from 'react'
import Hero from './components/Hero.jsx'
import { About, Work, ProjectModal, Reel, Skills, Beyond, Contact } from './components/Sections.jsx'
import { projects, links } from './data.js'
import { setSound, sfx } from './components/sound.js'
import Wanderer from './components/Wanderer.jsx'
import { TrailerHost } from './components/Stages.jsx'
import { Analytics } from '@vercel/analytics/react'
import { initMotion } from './lib/motion.js'

const NAV = [['work', 'Work'], ['reel', 'Games'], ['skills', 'Skills'], ['about', 'About'], ['contact', 'Contact']]
const ids = new Set(projects.map((p) => p.id))

export default function App() {
  const [open, setOpen] = useState(null)
  const [sound, setS] = useState(false)
  const [menu, setMenu] = useState(false)
  const [solid, setSolid] = useState(false)
  useEffect(() => initMotion(), [])
  useEffect(() => {
    const on = () => setSolid(window.scrollY > window.innerHeight * 0.6)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  // A project's detail view lives at #<project-id>, so it can be linked and the back button closes it.
  useEffect(() => {
    const sync = () => {
      const h = decodeURIComponent(location.hash.slice(1))
      setOpen(ids.has(h) ? h : null)
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  const openProject = useCallback((id) => { sfx.open(); location.hash = id }, [])
  const close = useCallback(() => {
    if (history.length > 1 && ids.has(location.hash.slice(1))) {
      try { history.replaceState(null, '', location.pathname + location.search + '#work') } catch { /* sandboxed frames */ }
    }
    setOpen(null)
  }, [])

  const toggleSound = () => { const n = !sound; setSound(n); setS(n); if (n) sfx.tick() }

  return (
    <>
      <a className="skip" href="#work">Skip to projects</a>
      <header className={"nav" + (solid ? " solid" : "")}>
        <a className="brand" href="#top" aria-label="Samanyu Gupta, back to top">Samanyu Gupta</a>
        <nav aria-label="Sections" className={menu ? 'open' : ''}>
          <ul>
            {NAV.map(([id, label]) => <li key={id}><a href={'#' + id} onClick={() => setMenu(false)}>{label}</a></li>)}
          </ul>
        </nav>
        <div className="nav-tools">
          <button className="sound" onClick={toggleSound} aria-pressed={sound} aria-label={sound ? 'Turn sound off' : 'Turn sound on'}>
            <span className={'spk' + (sound ? ' on' : '')} aria-hidden="true"><i /><i /><i /></span>
            <span className="sound-l">{sound ? 'Sound on' : 'Sound off'}</span>
          </button>
          <a className="btn small primary nav-cv" href={links.resume} download target="_blank" rel="noopener">Resume</a>
          <button className="burger" aria-expanded={menu} aria-label="Menu" onClick={() => setMenu(!menu)}><i /><i /></button>
        </div>
      </header>
      <main>
        <Hero />
        <About />
        <Work onOpen={openProject} />
        <Reel />
        <Skills />
        <Beyond />
        <Contact />
      </main>
      <footer className="foot">
        <span>© 2026 Samanyu Gupta</span>
        <span>Designed and built by hand. The world is drawn in code, and the wanderer is pixel art.</span>
      </footer>
      <Wanderer />
      <TrailerHost />
      <Analytics />
      <svg className="defs" aria-hidden="true" focusable="false">
        <filter id="liquid" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.029" numOctaves="2" seed="3" />
          <feDisplacementMap in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      {open && <ProjectModal id={open} onClose={close} />}
    </>
  )
}
