import { useEffect, useRef, useState } from 'react'
import { createDiorama } from '../lib/diorama.js'
import { sfx } from './sound.js'
import { links } from '../data.js'

export const ORB_TOTAL = 7

export default function Hero() {
  const wrap = useRef(null)
  const cv = useRef(null)
  const scene = useRef(null)
  const [count, setCount] = useState(0)
  const [note, setNote] = useState('')
  const touch = typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches

  useEffect(() => {
    scene.current = createDiorama(cv.current, {
      preset: 'dusk',
      onCollect: (n) => { setCount(n); sfx.collect(n); if (n === ORB_TOTAL) setTimeout(() => sfx.win(), 200) },
      onWanderer: () => { sfx.open(); setNote('The wanderer raises his lantern. Keep going.'); clearTimeout(window.__wn); window.__wn = setTimeout(() => setNote(''), 2600) },
    })
    // scroll drives the camera push-in and the cut to black
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = wrap.current; if (!el) return
        const r = el.getBoundingClientRect(), span = r.height - window.innerHeight
        const p = Math.min(1, Math.max(0, -r.top / Math.max(1, span)))
        el.style.setProperty('--p', p.toFixed(4))
        scene.current?.setProgress(p)
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); scene.current?.destroy() }
  }, [])

  const done = count === ORB_TOTAL
  return (
    <section className="hero" id="top" ref={wrap} aria-label="Introduction">
      <div className="hero-stage">
        <canvas ref={cv} className="diorama" aria-hidden="true" />
        <div className="hero-shade" aria-hidden="true" />
        <div className="bars" aria-hidden="true"><i /><i /></div>

        <div className="hero-copy">
          <p className="eyebrow mono rise" style={{ '--d': '1.1s' }}>Developer &amp; game designer · Bengaluru</p>
          <h1 className="rise" style={{ '--d': '1.3s' }}>Samanyu Gupta</h1>
          <p className="hero-line rise" style={{ '--d': '1.55s' }}>
            I build games, AI tools and software products, and I take each one from first prototype to finished release.
          </p>
          <div className="hero-cta rise" style={{ '--d': '1.8s' }}>
            <a className="btn light" href="#work">View selected work</a>
            <a className="btn line" href={links.resume} download target="_blank" rel="noopener">Résumé <span className="mono">PDF</span></a>
          </div>
        </div>

        <div className="hud rise" style={{ '--d': '2.4s' }} aria-live="polite">
          <span className="pix">{done ? 'All 7 wisps found' : count ? `Wisps ${count}/${ORB_TOTAL}` : touch ? 'Tap the floating lights' : 'Hover the floating lights'}</span>
          <span className="pips" aria-hidden="true">{Array.from({ length: ORB_TOTAL }, (_, i) => <i key={i} className={i < count ? 'on' : ''} />)}</span>
        </div>
        {(done || note) && (
          <div className="hero-note" role="status">
            {done
              ? <>You found the prototype hidden in my title screen. The original Unity orb collector is in the <a href="#reel">editor reel</a>. <button className="txt" onClick={() => { scene.current?.reset(); setCount(0) }}>Reset</button></>
              : note}
          </div>
        )}
        <a className="scroll-cue rise" style={{ '--d': '2.6s' }} href="#about" aria-label="Scroll to about">
          <span className="mono">Scroll</span><i />
        </a>
      </div>
    </section>
  )
}
