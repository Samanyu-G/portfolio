// Motion layer: Lenis smooth scrolling + GSAP ScrollTrigger as the single scroll-animation engine.
// Everything is created inside a gsap.matchMedia() context so it is rebuilt per breakpoint and fully
// reverted on cleanup (no leaked triggers or listeners).
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, SplitText)

let lenis = null
export const getLenis = () => lenis
// live handles other modules need (scenes, the horizontal track)
export const registry = { hero: null, night: null, beyond: null }

export function scrollToTarget(el) {
  if (lenis) lenis.scrollTo(el, { offset: -58, duration: 1.4 })
  else el.scrollIntoView({ behavior: 'auto', block: 'start' })
}

export function initMotion() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let tick = null
  if (!reduce) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, autoRaf: false })
    lenis.on('scroll', ScrollTrigger.update)
    tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
  }

  // in-page anchors glide with Lenis; project hashes (#nativity…) are left to the router
  const onClick = (e) => {
    const a = e.target.closest('a[href^="#"]')
    if (!a) return
    const id = a.getAttribute('href').slice(1)
    const el = id && document.getElementById(id)
    if (!el) return
    e.preventDefault()
    scrollToTarget(el)
    history.replaceState(null, '', '#' + id)
  }
  document.addEventListener('click', onClick)

  const mm = gsap.matchMedia()
  mm.add({ desktop: '(min-width: 900px)', mobile: '(max-width: 899px)', reduce: '(prefers-reduced-motion: reduce)' }, (ctx) => {
    const { desktop, reduce: rm } = ctx.conditions
    const q = (s) => gsap.utils.toArray(s)

    /* ---------- hero: scroll drives the camera, letterbox and title dissolve ---------- */
    const hero = document.querySelector('.hero')
    if (hero) {
      ScrollTrigger.create({
        trigger: hero, start: 'top top', end: 'bottom bottom',
        onUpdate: (s) => { hero.style.setProperty('--p', s.progress.toFixed(4)); registry.hero?.setProgress(s.progress) },
      })
      const h1 = hero.querySelector('h1')
      if (h1 && !rm) {
        // words keep each name intact when the line wraps; chars carry the animation
        const split = SplitText.create(h1, { type: 'words,chars', wordsClass: 'wd', charsClass: 'ch' })
        gsap.fromTo(split.chars, { yPercent: 70, opacity: 0, filter: 'blur(14px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 1.6, ease: 'expo.out', stagger: 0.045, delay: 1.05 })
        // explicit start values + no immediate render, so the dissolve never inherits the intro's hidden state
        gsap.fromTo(split.chars, { x: 0, opacity: 1, filter: 'blur(0px)' }, {
          x: (i, _el, arr) => (i - (arr.length - 1) / 2) * (desktop ? 16 : 7), opacity: 0, filter: 'blur(10px)', ease: 'none',
          immediateRender: false, stagger: { each: 0.015, from: 'center' },
          scrollTrigger: { trigger: hero, start: 'top top', end: '38% top', scrub: 0.4 },
        })
      }
    }
    if (rm) return

    /* ---------- generic: entrance reveals tied to scroll ---------- */
    q('.reveal').forEach((el) => {
      if (el.closest('.hero')) return
      gsap.fromTo(el, { y: 46, opacity: 0 }, { y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 96%', end: 'top 66%', scrub: 0.6 } })
    })

    /* ---------- progressive word reveals (big statements) ---------- */
    q('[data-words]').forEach((el) => {
      const split = SplitText.create(el, { type: 'words', wordsClass: 'w' })
      gsap.fromTo(split.words, { opacity: 0.12, y: 10 }, {
        opacity: 1, y: 0, ease: 'none', stagger: 0.12,
        scrollTrigger: { trigger: el, start: 'top 88%', end: 'bottom 52%', scrub: 0.5 },
      })
    })

    /* ---------- depth parallax: [data-speed] drifts against the scroll ---------- */
    q('[data-speed]').forEach((el) => {
      const sp = parseFloat(el.dataset.speed) || 1
      gsap.fromTo(el, { y: (sp - 1) * 160 }, { y: (1 - sp) * 160, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
    })

    /* ---------- about: masked portrait reveal with inner scale ---------- */
    const pimg = document.querySelector('.portrait-img')
    if (pimg) {
      const tl = gsap.timeline({ scrollTrigger: { trigger: pimg, start: 'top 92%', end: 'top 30%', scrub: 0.6 } })
      tl.fromTo(pimg, { clipPath: 'inset(22% 16% 22% 16% round 10px)' }, { clipPath: 'inset(0% 0% 0% 0% round 4px)', ease: 'none' }, 0)
        .fromTo(pimg.querySelector('img'), { scale: 1.4 }, { scale: 1, ease: 'none' }, 0)
    }

    /* ---------- section sheets: dark worlds slide over the paper with a rounded edge ---------- */
    const sheet = (el, r = 40) => gsap.fromTo(el, { clipPath: `inset(0% ${desktop ? 3 : 2}% 0% ${desktop ? 3 : 2}% round ${r}px ${r}px 0px 0px)` },
      { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 35%', scrub: true } })
    q('.work-intro, .contact').forEach((el) => sheet(el))

    /* ---------- work intro: the two headline lines slide past each other ---------- */
    const wl = q('.work-intro .wl')
    if (wl.length === 2) {
      gsap.fromTo(wl[0], { xPercent: desktop ? 14 : 4 }, { xPercent: desktop ? -6 : -2, ease: 'none', scrollTrigger: { trigger: '.work-intro', start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.fromTo(wl[1], { xPercent: desktop ? -14 : -4 }, { xPercent: desktop ? 6 : 2, ease: 'none', scrollTrigger: { trigger: '.work-intro', start: 'top bottom', end: 'bottom top', scrub: true } })
    }

    /* ---------- project chapters ---------- */
    q('.chapter').forEach((ch) => {
      // arrive as a sheet, leave with a dissolve
      gsap.fromTo(ch, { clipPath: `inset(${desktop ? 6 : 3}% ${desktop ? 3.5 : 2}% 0% ${desktop ? 3.5 : 2}% round ${desktop ? 36 : 22}px)` },
        { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: ch, start: 'top bottom', end: 'top 20%', scrub: true } })
      const inner = ch.querySelector('.chapter-inner')
      gsap.to(inner, { opacity: 0.25, scale: 0.95, y: -50, ease: 'none', scrollTrigger: { trigger: ch, start: 'bottom 55%', end: 'bottom top', scrub: true } })
      // the stage rises and scales into place; --v feeds each stage's own 3D move
      const st = ch.querySelector('.chapter-stage')
      if (st) {
        gsap.fromTo(st, { y: 140, scale: 0.84, opacity: 0.2 }, { y: 0, scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: st, start: 'top bottom', end: 'top 42%', scrub: 0.5 } })
        ScrollTrigger.create({ trigger: st, start: 'top bottom', end: 'center center', onUpdate: (s) => st.style.setProperty('--v', s.progress.toFixed(3)) })
      }
    })

    /* ---------- smaller builds: cards tip up into place ---------- */
    q('.duo-card').forEach((c, i) => {
      gsap.fromTo(c, { y: 120, rotateX: 14, opacity: 0.2, transformPerspective: 1200 }, { y: 0, rotateX: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top 55%', scrub: 0.5 }, delay: i * 0.1 })
    })

    /* ---------- editor reel: the frame grows from a card to full bleed ---------- */
    const frame = document.querySelector('.frame')
    if (frame) {
      gsap.fromTo(frame, { scale: desktop ? 0.8 : 0.92, borderRadius: 28 }, { scale: 1, borderRadius: 0, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'top 18%', scrub: true } })
      gsap.fromTo('.frame-title', { y: 60, opacity: 0 }, { y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: frame, start: 'top 70%', end: 'top 25%', scrub: true } })
    }
    q('.game').forEach((g) => gsap.fromTo(g, { x: 80, opacity: 0 }, { x: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: g, start: 'top 95%', end: 'top 70%', scrub: 0.5 } }))
    q('.craft li').forEach((li, i) => gsap.fromTo(li, { x: -30, opacity: 0 }, { x: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: li, start: 'top 96%', end: 'top 80%', scrub: 0.5 } }))

    /* ---------- skills: rules draw, titles slide, items settle ---------- */
    q('.spec-row').forEach((row) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 92%', end: 'top 55%', scrub: 0.5 } })
      tl.fromTo(row.querySelector('.rule'), { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0)
        .fromTo(row.querySelector('h3'), { x: -60, opacity: 0 }, { x: 0, opacity: 1, ease: 'none' }, 0)
        .fromTo(row.querySelectorAll('li'), { y: 22, opacity: 0 }, { y: 0, opacity: 1, ease: 'none', stagger: 0.05 }, 0.1)
    })

    /* ---------- beyond the code: horizontal track (desktop) ---------- */
    const track = document.querySelector('.track')
    if (track && desktop) {
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 40)
      const tween = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: '.beyond', pin: true, start: 'top top', end: () => '+=' + dist(), scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
      })
      registry.beyond = tween.scrollTrigger
      q('.track li').forEach((card) => {
        gsap.fromTo(card, { opacity: 0.25, y: 60, rotate: 2 }, { opacity: 1, y: 0, rotate: 0, ease: 'none', scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 100%', end: 'left 62%', scrub: true } })
      })
      gsap.fromTo('.beyond-head', { opacity: 1 }, { opacity: 0.25, ease: 'none', scrollTrigger: { trigger: '.beyond', start: () => 'top+=' + dist() * 0.55 + ' top', end: () => 'top+=' + dist() + ' top', scrub: true } })
    } else registry.beyond = null

    /* ---------- contact: the camera settles on the campfire as you arrive ---------- */
    const contact = document.querySelector('.contact')
    if (contact) {
      ScrollTrigger.create({ trigger: contact, start: 'top bottom', end: 'top top', onUpdate: (s) => registry.night?.setProgress(0.5 * (1 - s.progress)) })
      gsap.fromTo('.socials li', { y: 30, opacity: 0 }, { y: 0, opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: '.socials', start: 'top 98%', end: 'top 75%', scrub: 0.5 } })
    }

    /* ---------- pointer: stages tilt toward the cursor (desktop only) ---------- */
    const cleanups = []
    if (desktop) {
      q('.chapter-stage > .stage, .duo-stage > .stage').forEach((el) => {
        gsap.set(el, { transformPerspective: 1300 })
        const rx = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'power3.out' })
        const ry = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'power3.out' })
        const move = (e) => { const r = el.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 8); rx(-((e.clientY - r.top) / r.height - 0.5) * 6) }
        const leave = () => { rx(0); ry(0) }
        el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave)
        cleanups.push(() => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) })
      })
      // liquid distortion on hover for photographic images (SVG displacement, animated by GSAP)
      const disp = document.querySelector('#liquid feDisplacementMap'), turb = document.querySelector('#liquid feTurbulence')
      if (disp && turb) {
        const st = { s: 0, f: 0.012 }
        const apply = () => { disp.setAttribute('scale', st.s.toFixed(2)); turb.setAttribute('baseFrequency', `${st.f.toFixed(4)} ${(st.f * 2.4).toFixed(4)}`) }
        q('[data-liquid]').forEach((el) => {
          const on = () => { el.classList.add('liquid'); gsap.to(st, { s: 26, f: 0.02, duration: 0.5, ease: 'power2.out', onUpdate: apply, onComplete: () => gsap.to(st, { s: 0, f: 0.012, duration: 1.1, ease: 'power3.out', onUpdate: apply, onComplete: () => el.classList.remove('liquid') }) }) }
          el.addEventListener('pointerenter', on)
          cleanups.push(() => el.removeEventListener('pointerenter', on))
        })
      }
    }
    return () => cleanups.forEach((f) => f())
  })

  // fonts change line lengths: re-measure once they're in
  document.fonts?.ready.then(() => ScrollTrigger.refresh())

  return () => {
    mm.revert()
    document.removeEventListener('click', onClick)
    if (tick) gsap.ticker.remove(tick)
    lenis?.destroy(); lenis = null
  }
}
