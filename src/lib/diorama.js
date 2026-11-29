// A painted mountain diorama rendered once per size into four depth planes, then composited every
// frame with parallax, drifting fog, light shafts, dust, wisps and a pixel-art wanderer.
// Presets: 'dusk' (title screen) and 'night' (closing campfire scene). Canvas 2D only: no WebGL needed.
import { makeNoise, prng, mix, rgb, hex, clamp, lerp } from './noise.js'
import { wandererFrames, fireFrames, drawSprite, LANTERN } from './sprite.js'

const PRESETS = {
  dusk: {
    sky: ['#09080e', '#2a1d2c', '#93503c', '#f2a96a'], sun: [0.56, 0.5], sunCol: '#fff3dc', glow: '#ffa964',
    rock: '#0d0b0f', haze: '#6b4c4d', rim: '#ffc98c', cloudDark: '#110e15', cloudLit: '#e08a5f', fog: '#c78a69',
  },
  night: {
    sky: ['#05070c', '#0b111b', '#16202e', '#2a3443'], sun: [0.8, 0.2], sunCol: '#efe9da', glow: '#6f87a8',
    rock: '#0b0d12', haze: '#2b3647', rim: '#c9d6ea', cloudDark: '#070a10', cloudLit: '#2f3d52', fog: '#3a4658',
  },
}

export function createDiorama(canvas, { preset = 'dusk', onCollect, onWanderer, wisps = preset === 'dusk', externalSitter = false } = {}) {
  const P = PRESETS[preset]
  const ctx = canvas.getContext('2d')
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const N = makeNoise(preset === 'dusk' ? 11 : 11) // same world, different hour
  let W = 0, H = 0, dpr = 1, ov = 0, planes = [], ledge = null, temple = null, fog = null, grain = null, stars = []
  let raf = 0, running = false, t0 = performance.now(), last = t0, progress = 0
  const ptr = { x: 0, y: 0, tx: 0, ty: 0, px: -999, py: -999, inside: false }
  let orbs = [], sparks = [], dust = [], flies = [], smoke = [], count = 0
  const hero = { x: 0, dir: 1, frame: 0, ft: 0, pause: 0, raise: 0 }

  const C = { sky: P.sky.map(hex), sunCol: hex(P.sunCol), glow: hex(P.glow), rock: hex(P.rock), haze: hex(P.haze), rim: hex(P.rim), cd: hex(P.cloudDark), cl: hex(P.cloudLit), fog: hex(P.fog) }
  const sun = () => ({ x: P.sun[0] * W, y: P.sun[1] * H })

  const off = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c }

  // ---------- terrain ----------
  function ridge(cfg, OW) {
    const step = 2, n = Math.ceil(OW / step) + 2, ys = new Float32Array(n)
    const r = prng(cfg.seed)
    const spires = Array.from({ length: cfg.spires || 0 }, (_, i) => {
      const w = (0.016 + r() * 0.03) * OW * (cfg.spireW || 1)
      return { cx: (cfg.spireAt?.[i] ?? r()) * OW, wl: w * (0.6 + r() * 0.9), wr: w * (0.6 + r() * 0.9), p: 1.15 + r() * 1.5,
        h: (cfg.spireH || 0.1) * H * (0.55 + r() * 0.6), sh: r() * 0.5, so: (r() - 0.5) * 0.9, w }
    })
    for (let i = 0; i < n; i++) {
      const x = i * step, u = x / OW
      let y = cfg.base * H - cfg.amp * H * N.fbm1(u * cfg.freq + cfg.seed * 3.1, cfg.oct || 5)
      for (const s of spires) {
        const dx = x - s.cx, d = Math.abs(dx) / (dx < 0 ? s.wl : s.wr)
        if (d < 1) {
          // main column + a broken shoulder, with erosion noise scaled to the spire
          let k = Math.pow(1 - d, s.p)
          const sd = Math.abs(dx - s.so * s.w) / (s.w * 0.9)
          if (sd < 1) k = Math.max(k, s.sh * Math.pow(1 - sd, 1.3))
          y -= s.h * k * (0.86 + 0.28 * N.fbm1(x * 0.05 + s.cx, 4)) + s.h * 0.05 * k * (N.n1(x * 0.4 + s.cx) - 0.5)
        }
      }
      y -= (N.n1(x * 0.11 + cfg.seed * 9) - 0.5) * H * (cfg.jag ?? 0.006)
      ys[i] = y
    }
    return { ys, step, spires, at: (x) => { const f = x / step, i = Math.max(0, Math.min(n - 2, f | 0)); return lerp(ys[i], ys[i + 1], f - i) } }
  }

  function strata(size, tone) {
    const c = off(size, size), x = c.getContext('2d'), img = x.createImageData(size, size)
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      const v = N.fbm2(i * 0.045, j * 0.22, 4) * 0.8 + N.n2(i * 0.6, j * 0.6) * 0.2
      const k = (j * size + i) * 4, l = v * 255
      img.data[k] = img.data[k + 1] = img.data[k + 2] = l; img.data[k + 3] = tone
    }
    x.putImageData(img, 0, 0); return c
  }

  function drawLayer(g, cfg, rg, OW, depth, sc) {
    const { ys, step } = rg
    const top = mix(C.rock, C.haze, Math.pow(depth, 1.35)), bottom = mix(C.rock, C.haze, Math.pow(Math.max(0, depth - 0.3), 1.6))
    g.save(); g.scale(sc, sc)
    g.beginPath(); g.moveTo(0, H + 2)
    for (let i = 0; i < ys.length; i++) g.lineTo(i * step, ys[i])
    g.lineTo(OW, H + 2); g.closePath()
    const minY = Math.min(...ys)
    const grad = g.createLinearGradient(0, minY, 0, H)
    grad.addColorStop(0, rgb(top)); grad.addColorStop(1, rgb(bottom))
    g.fillStyle = grad; g.fill()
    // rock texture, stronger on nearer layers
    if (depth < 0.7) {
      g.save(); g.clip()
      g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.5 - depth * 0.5
      g.fillStyle = g.createPattern(strata(180, 255), 'repeat'); g.fillRect(0, minY - 10, OW, H)
      // light falling on faces toward the sun
      g.globalCompositeOperation = 'soft-light'; g.globalAlpha = 0.55
      const s = sun(), lg = g.createRadialGradient(s.x + ov, s.y, 0, s.x + ov, s.y, W * 0.9)
      lg.addColorStop(0, rgb(C.rim, 0.9)); lg.addColorStop(1, 'rgba(0,0,0,0)')
      g.fillStyle = lg; g.fillRect(0, minY - 10, OW, H)
      g.restore()
    }
    // rim light along the silhouette, brightest near the light source
    const s = sun()
    const rim = g.createLinearGradient(0, 0, OW, 0)
    const sx = clamp((s.x + ov) / OW)
    const rimA = (cfg.rim ?? 0.5) * (preset === 'night' ? 0.35 : 1)
    rim.addColorStop(0, rgb(C.rim, 0)); rim.addColorStop(Math.max(0, sx - 0.2), rgb(C.rim, 0))
    rim.addColorStop(Math.max(0, sx - 0.07), rgb(C.rim, rimA * 0.55)); rim.addColorStop(sx, rgb(C.rim, rimA))
    rim.addColorStop(Math.min(1, sx + 0.07), rgb(C.rim, rimA * 0.55)); rim.addColorStop(Math.min(1, sx + 0.2), rgb(C.rim, 0)); rim.addColorStop(1, rgb(C.rim, 0))
    g.beginPath(); for (let i = 0; i < ys.length; i++) i ? g.lineTo(i * step, ys[i] + 0.6) : g.moveTo(0, ys[i] + 0.6)
    g.strokeStyle = rim; g.lineWidth = cfg.rimW ?? 1.1; g.globalCompositeOperation = 'lighter'; g.stroke()
    g.globalCompositeOperation = 'source-over'
    // ground haze at the foot of the layer
    if (cfg.mist !== 0) {
      const fb = g.createLinearGradient(0, cfg.base * H - H * 0.12, 0, cfg.base * H + H * 0.12)
      fb.addColorStop(0, rgb(C.fog, 0)); fb.addColorStop(0.6, rgb(C.fog, (cfg.mist ?? 0.4) * (1 - depth * 0.2))); fb.addColorStop(1, rgb(C.fog, 0))
      g.fillStyle = fb; g.fillRect(0, cfg.base * H - H * 0.12, OW, H * 0.24)
      g.globalCompositeOperation = 'screen'
      const mg = g.createRadialGradient(s.x + ov, cfg.base * H, 0, s.x + ov, cfg.base * H, W * 0.45)
      mg.addColorStop(0, rgb(C.glow, 0.32 * (cfg.mist ?? 0.4))); mg.addColorStop(1, rgb(C.glow, 0))
      g.fillStyle = mg; g.fillRect(0, cfg.base * H - H * 0.2, OW, H * 0.4)
      g.globalCompositeOperation = 'source-over'
    }
    g.restore()
  }

  function drawTemple(g, x, y, s, sc) {
    // a small mountain temple: three tiers with upturned eaves, on the tallest spire
    g.save(); g.scale(sc, sc); g.fillStyle = rgb(mix(C.rock, C.haze, 0.45))
    const tier = (cy, w, h) => {
      g.beginPath(); g.moveTo(x - w * 0.62, cy); g.quadraticCurveTo(x - w * 0.4, cy - h * 0.15, x - w * 0.3, cy - h * 0.55)
      g.lineTo(x + w * 0.3, cy - h * 0.55); g.quadraticCurveTo(x + w * 0.4, cy - h * 0.15, x + w * 0.62, cy); g.closePath(); g.fill()
      g.fillRect(x - w * 0.24, cy, w * 0.48, h * 0.55)
    }
    tier(y - s * 0.2, s * 1.5, s * 0.7); tier(y - s * 0.95, s * 1.15, s * 0.6); tier(y - s * 1.6, s * 0.8, s * 0.5)
    g.fillRect(x - s * 0.03, y - s * 2.3, s * 0.06, s * 0.45)
    g.restore()
    temple = { x, y: y - s * 0.05, s }
  }

  function build() {
    const r = canvas.getBoundingClientRect()
    W = Math.max(320, r.width); H = Math.max(360, r.height)
    dpr = Math.min(window.devicePixelRatio || 1, W < 700 ? 1.25 : 1.5)
    canvas.width = W * dpr; canvas.height = H * dpr
    ov = W * 0.06
    const OW = W + ov * 2
    const s = sun()

    // ---- back plane: sky, clouds, light, far ranges (soft, lower resolution) ----
    const bs = dpr * 0.6, back = off(OW * bs, H * bs), b = back.getContext('2d')
    const sg = b.createLinearGradient(0, 0, 0, H * bs * 0.72)
    sg.addColorStop(0, rgb(C.sky[0])); sg.addColorStop(0.45, rgb(C.sky[1])); sg.addColorStop(0.8, rgb(C.sky[2])); sg.addColorStop(1, rgb(C.sky[3]))
    b.fillStyle = sg; b.fillRect(0, 0, back.width, back.height)
    // clouds, lit from beneath near the light
    const cw = 220, ch = Math.round(220 * (H / OW) * 0.75), cl = off(cw, ch), cx = cl.getContext('2d'), img = cx.createImageData(cw, ch)
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
      const u = i / cw, v = j / ch
      let d = N.fbm2(u * 4.2 + 3, v * 7 + 1, 6) - 0.33 - v * 0.34 + (preset === 'night' ? -0.06 : 0)
      d = clamp(d * 2.6)
      const lit = clamp(1 - Math.hypot((u * OW - s.x - ov) / OW, (v * H * 0.75 - s.y) / H) * 2.2) * clamp(v * 1.6)
      const col = mix(C.cd, C.cl, Math.min(1, lit * 1.25))
      const k = (j * cw + i) * 4
      img.data[k] = col[0]; img.data[k + 1] = col[1]; img.data[k + 2] = col[2]; img.data[k + 3] = d * 235
    }
    cx.putImageData(img, 0, 0)
    b.imageSmoothingQuality = 'high'; b.drawImage(cl, 0, 0, back.width, back.height * 0.75)
    // light source bloom
    b.save(); b.scale(bs, bs); b.globalCompositeOperation = 'lighter'
    const glow = b.createRadialGradient(s.x + ov, s.y, 0, s.x + ov, s.y, W * 0.55)
    glow.addColorStop(0, rgb(C.glow, preset === 'night' ? 0.22 : 0.85)); glow.addColorStop(0.22, rgb(C.glow, preset === 'night' ? 0.08 : 0.32)); glow.addColorStop(1, rgb(C.glow, 0))
    b.fillStyle = glow; b.fillRect(0, 0, OW, H)
    const core = b.createRadialGradient(s.x + ov, s.y, 0, s.x + ov, s.y, preset === 'night' ? 26 : 70)
    core.addColorStop(0, rgb(C.sunCol, 1)); core.addColorStop(preset === 'night' ? 0.6 : 0.25, rgb(C.sunCol, preset === 'night' ? 0.95 : 0.7)); core.addColorStop(1, rgb(C.sunCol, 0))
    b.fillStyle = core; b.beginPath(); b.arc(s.x + ov, s.y, preset === 'night' ? 26 : 70, 0, 7); b.fill()
    b.restore()
    if (preset === 'night') {
      const rr = prng(4); stars = Array.from({ length: Math.round(W * H / 5200) }, () => ({ x: rr() * OW, y: rr() * H * 0.6, a: 0.25 + rr() * 0.7, s: rr() < 0.08 ? 1.6 : 0.9, tw: rr() * 6 }))
      b.save(); b.scale(bs, bs)
      for (const st of stars) { b.fillStyle = `rgba(230,236,245,${st.a * 0.8})`; b.fillRect(st.x, st.y, st.s, st.s) }
      b.restore()
    }
    const L = [
      { seed: 8, base: 0.64, amp: 0.15, freq: 2.3, oct: 5, spires: 3, spireH: 0.06, rim: 0.3, depth: 0.92, mist: 0.5, jag: 0.008 },
      { seed: 1, base: 0.66, amp: 0.1, freq: 2.6, spires: 6, spireH: 0.12, rim: 0.45, depth: 0.76, mist: 0.45, jag: 0.012 },
      { seed: 2, base: 0.69, amp: 0.11, freq: 3.4, spires: 5, spireH: 0.15, rim: 0.55, depth: 0.58, mist: 0.4, jag: 0.014 },
    ]
    for (const cfg of L) drawLayer(b, cfg, ridge(cfg, OW), OW, cfg.depth, bs)
    b.filter = 'none'

    // ---- mid plane: the spires and the temple ----
    const ms = dpr, mid = off(OW * ms, H * ms), m = mid.getContext('2d')
    const c2 = { seed: 3, base: 0.74, amp: 0.1, freq: 2.8, spires: 4, spireAt: [0.27, 0.1, 0.8, 0.95], spireH: 0.3, spireW: 1.15, rim: 0.75, depth: 0.4, mist: 0.38, jag: 0.016 }
    const r2 = ridge(c2, OW)
    drawLayer(m, c2, r2, OW, c2.depth, ms)
    const tallest = r2.spires[0]
    drawTemple(m, tallest.cx, r2.at(tallest.cx) + 2, Math.max(10, H * 0.019), ms)
    const c3 = { seed: 4, base: 0.8, amp: 0.08, freq: 3.8, spires: 5, spireH: 0.12, rim: 0.65, depth: 0.2, mist: 0.3, jag: 0.02 }
    drawLayer(m, c3, ridge(c3, OW), OW, c3.depth, ms)

    // ---- front plane: the ledge the wanderer walks on (sharp) ----
    const front = off(OW * ms, H * ms), f = front.getContext('2d')
    const c4 = { seed: 5, base: 0.95, amp: 0.02, freq: 1.3, oct: 3, jag: 0.002, rim: 0.9, rimW: 1.4, depth: 0.05, mist: 0 }
    ledge = ridge(c4, OW)
    {
      const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
      for (let i = 0; i < ledge.ys.length; i++) {
        const x = i * ledge.step - ov
        const lift = sm(W * 0.44, W * 0.62, x) * (1 - sm(W * 0.97, W * 1.08, x))
        ledge.ys[i] -= lift * H * (W < 700 && preset === 'dusk' ? 0.36 : 0.2) + lift * H * 0.012 * (N.fbm1(x * 0.02, 3) - 0.5)
      }
    }
    drawLayer(f, c4, ledge, OW, c4.depth, ms)

    // ---- framing plane: out-of-focus rocks in the corners (depth of field) ----
    const fs = dpr * 0.5, frame = off(OW * fs, H * fs), q = frame.getContext('2d')
    q.filter = `blur(${Math.round(7 * fs)}px)`
    const rock = (pts) => { q.beginPath(); pts.forEach(([x, y], i) => (i ? q.lineTo(x * fs, y * fs) : q.moveTo(x * fs, y * fs))); q.closePath(); q.fill() }
    q.fillStyle = rgb(mix(C.rock, [0, 0, 0], 0.4))
    rock([[0, H * 0.7], [W * 0.05, H * 0.74], [W * 0.13, H * 0.86], [W * 0.21, H * 0.94], [W * 0.26, H + 40], [0, H + 40]])
    rock([[OW, H * 0.76], [OW - W * 0.06, H * 0.8], [OW - W * 0.16, H * 0.93], [OW - W * 0.2, H + 40], [OW, H + 40]])
    q.filter = 'none'

    planes = [
      { c: back, k: 0.15, z: 0.04, s: bs },
      { c: mid, k: 0.4, z: 0.1, s: ms },
      { c: front, k: 0.75, z: 0.22, s: ms },
      { c: frame, k: 1.25, z: 0.5, s: fs },
    ]

    // drifting fog, generated once and tiled
    const fw = 256, fh = 64; fog = off(fw, fh); const fx = fog.getContext('2d'), fi = fx.createImageData(fw, fh)
    for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++) {
      const tile = N.fbm2(i / fw * 4, j / fh * 2, 5) * (1 - Math.abs(j / fh - 0.5) * 2)
      const k = (j * fw + i) * 4; fi.data[k] = C.fog[0]; fi.data[k + 1] = C.fog[1]; fi.data[k + 2] = C.fog[2]; fi.data[k + 3] = clamp(tile * 1.6 - 0.25) * 255
    }
    fx.putImageData(fi, 0, 0)
    grain = off(160, 160); const gx = grain.getContext('2d'), gi = gx.createImageData(160, 160), gr = prng(9)
    for (let k = 0; k < gi.data.length; k += 4) { const v = gr() * 255; gi.data[k] = gi.data[k + 1] = gi.data[k + 2] = v; gi.data[k + 3] = 255 }
    gx.putImageData(gi, 0, 0)

    const dr = prng(21)
    dust = Array.from({ length: W < 700 ? 40 : 80 }, () => ({ x: dr() * W, y: H * (0.3 + dr() * 0.7), z: dr(), v: 4 + dr() * 10 }))
    if (preset === 'night') flies = Array.from({ length: W < 700 ? 10 : 18 }, () => ({ x: W * (0.3 + dr() * 0.65), y: H * (0.62 + dr() * 0.25), ph: dr() * 9 }))
    if (wisps && !orbs.length) spawnOrbs()
    if (!hero.x) hero.x = preset === 'night' ? W * 0.74 : W * 0.86
    if (preset === 'dusk') hero.dir = -1
  }

  const ORB_COLS = ['#f2d49b', '#cfe0c3', '#f0a47e', '#bcd3e8', '#e9c6d8', '#d8c7a0', '#a9d4cf']
  function spawnOrbs() {
    const r = prng(33)
    count = 0
    orbs = ORB_COLS.map((col, i) => ({
      col: hex(col), alive: true, hx: W * (0.12 + (i / ORB_COLS.length) * 0.78 + (r() - 0.5) * 0.06), hy: H * (0.48 + r() * 0.26),
      ph: r() * 9, plane: r() < 0.5 ? 1 : 2, r: 5 + r() * 4,
    }))
  }

  // ---------- frame ----------
  function planeTransform(p, i) {
    const pl = planes[i], k = pl.k
    const sc = 1 + progress * pl.z
    const ox = -ov - ptr.x * 26 * k, oy = -ptr.y * 14 * k + progress * H * pl.z * 0.55
    const cx = W * 0.55, cy = H * 0.72
    return { sc, ox, oy, cx, cy }
  }
  function applyT(t) { ctx.translate(t.cx, t.cy); ctx.scale(t.sc, t.sc); ctx.translate(-t.cx + t.ox, -t.cy + t.oy) }

  function render(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now
    const time = (now - t0) / 1000
    ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 3); ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 3)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, W, H)

    const tf = planes.map((p, i) => planeTransform(p, i))
    const s = sun()
    // back + mid
    for (let i = 0; i < 2; i++) { ctx.save(); applyT(tf[i]); ctx.drawImage(planes[i].c, 0, 0, planes[i].c.width / planes[i].s, planes[i].c.height / planes[i].s); ctx.restore() }

    // temple lamp
    if (temple) {
      ctx.save(); applyT(tf[1]); ctx.globalCompositeOperation = 'lighter'
      const fl = 0.85 + Math.sin(time * 3.1) * 0.08 + Math.sin(time * 7.3) * 0.05
      const tg = ctx.createRadialGradient(temple.x, temple.y - temple.s * 0.5, 0, temple.x, temple.y - temple.s * 0.5, temple.s * 3)
      tg.addColorStop(0, `rgba(255,196,120,${0.9 * fl})`); tg.addColorStop(0.15, `rgba(255,160,90,${0.35 * fl})`); tg.addColorStop(1, 'rgba(255,150,80,0)')
      ctx.fillStyle = tg; ctx.fillRect(temple.x - temple.s * 3, temple.y - temple.s * 3.5, temple.s * 6, temple.s * 6)
      ctx.restore()
    }

    // light shafts through the haze
    if (preset === 'dusk') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (0.32 + i * 0.07) + Math.sin(time * 0.15 + i) * 0.015
        const len = H * 1.1, w = 0.018 + (i % 3) * 0.012
        const al = (0.045 + 0.03 * Math.sin(time * 0.4 + i * 1.7)) * (1 - progress * 0.6)
        const g = ctx.createLinearGradient(s.x, s.y, s.x + Math.cos(a) * len, s.y + Math.sin(a) * len)
        g.addColorStop(0, `rgba(255,205,150,${al})`); g.addColorStop(1, 'rgba(255,205,150,0)')
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(s.x, s.y)
        ctx.lineTo(s.x + Math.cos(a - w) * len, s.y + Math.sin(a - w) * len); ctx.lineTo(s.x + Math.cos(a + w) * len, s.y + Math.sin(a + w) * len)
        ctx.closePath(); ctx.fill()
      }
      ctx.restore()
    } else {
      // twinkling stars on top of the baked ones
      ctx.save(); applyT(tf[0])
      for (let i = 0; i < stars.length; i += 7) { const st = stars[i]; const tw = 0.5 + 0.5 * Math.sin(time * 1.3 + st.tw); ctx.fillStyle = `rgba(240,244,255,${st.a * tw * 0.7})`; ctx.fillRect(st.x, st.y, 1.4, 1.4) }
      ctx.restore()
    }

    // fog band between the spires and the ledge
    if (fog) {
      ctx.save(); applyT(tf[1]); ctx.globalAlpha = preset === 'dusk' ? 0.55 : 0.4
      const fw = W * 1.4, fh = H * 0.2, sx = (time * (reduce ? 0 : 6)) % fw
      for (let k = -1; k < 2; k++) ctx.drawImage(fog, k * fw - sx, H * 0.66, fw, fh)
      ctx.globalAlpha = 0.35
      const sx2 = (time * (reduce ? 0 : 10) + fw * 0.4) % fw
      for (let k = -1; k < 2; k++) ctx.drawImage(fog, k * fw - sx2, H * 0.74, fw, fh * 0.8)
      ctx.restore()
    }

    // wisps that sit behind the ledge
    drawOrbs(tf, 1, time)

    // front plane + wanderer
    ctx.save(); applyT(tf[2]); ctx.drawImage(planes[2].c, 0, 0, planes[2].c.width / planes[2].s, planes[2].c.height / planes[2].s)
    drawWanderer(dt, time)
    ctx.restore()

    drawOrbs(tf, 2, time)

    // dust in the light
    ctx.save(); ctx.globalCompositeOperation = 'lighter'
    for (const d of dust) {
      if (!reduce) { d.y -= d.v * dt * 0.4; d.x += d.v * dt * 0.6; if (d.y < H * 0.28) d.y = H + 5; if (d.x > W + 5) d.x = -5 }
      const near = clamp(1 - Math.hypot(d.x - s.x, d.y - s.y) / (W * 0.7))
      ctx.fillStyle = preset === 'dusk' ? `rgba(255,214,170,${0.06 + near * 0.45 * d.z})` : `rgba(200,215,235,${0.04 + d.z * 0.12})`
      const sz = 0.6 + d.z * 1.6; ctx.fillRect(d.x - ptr.x * 30 * d.z, d.y - ptr.y * 16 * d.z, sz, sz)
    }
    for (const fl of flies) {
      const a = 0.5 + 0.5 * Math.sin(time * 2 + fl.ph)
      const x = fl.x + Math.sin(time * 0.4 + fl.ph) * 30, y = fl.y + Math.cos(time * 0.5 + fl.ph * 2) * 14
      const g = ctx.createRadialGradient(x, y, 0, x, y, 7); g.addColorStop(0, `rgba(220,240,160,${0.8 * a})`); g.addColorStop(1, 'rgba(220,240,160,0)')
      ctx.fillStyle = g; ctx.fillRect(x - 7, y - 7, 14, 14)
    }
    ctx.restore()

    // sparks from collected wisps
    for (const p of sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.93; p.vy *= 0.93; p.vy -= 8 * dt; p.life -= dt * 1.2 }
    sparks = sparks.filter((p) => p.life > 0)
    ctx.save(); ctx.globalCompositeOperation = 'lighter'
    for (const p of sparks) { ctx.fillStyle = rgb(p.col, p.life); ctx.fillRect(p.x, p.y, 2, 2) }
    ctx.restore()

    // out-of-focus foreground rocks
    ctx.save(); applyT(tf[3]); ctx.drawImage(planes[3].c, 0, 0, planes[3].c.width / planes[3].s, planes[3].c.height / planes[3].s); ctx.restore()

    // film grain
    if (grain) {
      ctx.save(); ctx.globalAlpha = 0.05; ctx.globalCompositeOperation = 'overlay'
      ctx.fillStyle = ctx.createPattern(grain, 'repeat')
      const gx = (Math.random() * 160) | 0, gy = (Math.random() * 160) | 0
      ctx.translate(-gx, -gy); ctx.fillRect(0, 0, W + 160, H + 160); ctx.restore()
    }

    // intro: rise from black
    const intro = reduce ? 1 : clamp((now - t0) / 2200)
    if (intro < 1) { ctx.fillStyle = `rgba(8,7,9,${1 - intro * intro * (3 - 2 * intro)})`; ctx.fillRect(0, 0, W, H) }

    if (running) raf = requestAnimationFrame(render)
  }

  function drawOrbs(tf, plane, time) {
    if (!orbs.length) return
    ctx.save(); applyT(tf[plane]); ctx.globalCompositeOperation = 'lighter'
    for (const o of orbs) {
      if (!o.alive || o.plane !== plane) continue
      o.x = o.hx + (reduce ? 0 : Math.sin(time * 0.35 + o.ph) * 22)
      o.y = o.hy + (reduce ? 0 : Math.cos(time * 0.5 + o.ph * 1.3) * 9)
      const pulse = 1 + Math.sin(time * 2 + o.ph) * 0.12
      const R = o.r * 4.5 * pulse
      const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, R)
      g.addColorStop(0, rgb([255, 250, 240], 0.95)); g.addColorStop(0.12, rgb(o.col, 0.8)); g.addColorStop(0.45, rgb(o.col, 0.16)); g.addColorStop(1, rgb(o.col, 0))
      ctx.fillStyle = g; ctx.fillRect(o.x - R, o.y - R, R * 2, R * 2)
      // screen-space position for hit testing
      const t = tf[plane]
      o.sx = (o.x - t.cx + t.ox) * t.sc + t.cx; o.sy = (o.y - t.cy + t.oy) * t.sc + t.cy
    }
    ctx.restore()
  }

  function drawWanderer(dt, time) {
    if (!ledge) return
    const F = wandererFrames(), px = Math.max(2, Math.round(H / 270))
    const fw = 12 * px, fh = 16 * px
    if (preset === 'night') {
      // camp: fire and the wanderer resting beside it
      const fx = hero.x + fw * 1.2, fy = ledge.at(fx + ov) - 9 * px + px
      const fl = 0.8 + Math.sin(time * 9) * 0.1 + Math.sin(time * 23) * 0.07
      ctx.save(); ctx.globalCompositeOperation = 'lighter'
      const lg = ctx.createRadialGradient(fx + ov + 3.5 * px, fy + 6 * px, 0, fx + ov + 3.5 * px, fy + 6 * px, 46 * px)
      lg.addColorStop(0, `rgba(255,170,90,${0.55 * fl})`); lg.addColorStop(0.3, `rgba(255,130,60,${0.16 * fl})`); lg.addColorStop(1, 'rgba(255,120,60,0)')
      ctx.fillStyle = lg; ctx.fillRect(fx + ov - 46 * px, fy - 40 * px, 92 * px, 92 * px); ctx.restore()
      // smoke
      if (!reduce && Math.random() < dt * 6) smoke.push({ x: fx + ov + 3.5 * px, y: fy, life: 1, vx: 4 + Math.random() * 6 })
      for (const m of smoke) { m.y -= 14 * dt; m.x += m.vx * dt; m.life -= dt * 0.25 }
      smoke = smoke.filter((m) => m.life > 0)
      for (const m of smoke) { ctx.fillStyle = `rgba(150,160,175,${m.life * 0.12})`; ctx.fillRect(m.x, m.y, px * (3 - m.life * 1.5), px * (3 - m.life * 1.5)) }
      drawSprite(ctx, fireFrames()[Math.floor(time * 8) % 3], fx + ov, fy, px)
      const hy = ledge.at(hero.x + ov + fw / 2) - fh + px
      if (!externalSitter) drawSprite(ctx, F.sit, hero.x + ov, hy, px)
      hero.sx = hero.x + ov; hero.sy = hy; hero.w = fw; hero.h = fh; hero.feet = ledge.at(hero.x + ov + fw / 2) + px
      return
    }
    // walk the ridge, pausing now and then to look at the view
    if (!reduce) {
      if (hero.pause > 0) hero.pause -= dt
      else {
        hero.x += hero.dir * px * 5.5 * dt
        hero.ft += dt; if (hero.ft > 0.14) { hero.ft = 0; hero.frame = (hero.frame + 1) % 4 }
        if (Math.random() < dt * 0.05) hero.pause = 2.5 + Math.random() * 2
        if (hero.x > W * 0.9 && hero.dir > 0) { hero.dir = -1; hero.pause = 1.5 }
        if (hero.x < W * 0.64 && hero.dir < 0) { hero.dir = 1; hero.pause = 3 }
      }
    } else hero.x = Math.min(Math.max(hero.x, W * 0.66), W * 0.84)
    if (hero.raise > 0) hero.raise -= dt
    const frame = hero.raise > 0 ? F.raise : hero.pause > 0 || reduce ? F.stand : F.walk[hero.frame]
    const bob = hero.pause > 0 || reduce ? 0 : (hero.frame % 2) * -px * 0.5
    const hx = hero.x + ov, hy = ledge.at(hx + fw / 2) - fh + px + bob
    // lantern light on the ledge
    const lx = hero.dir > 0 ? hx + LANTERN.x * px : hx + (12 - LANTERN.x) * px
    const ly = hero.raise > 0 ? hy + 1 * px : hy + LANTERN.y * px
    const fl = 0.85 + Math.sin(time * 11) * 0.06 + Math.sin(time * 17) * 0.05
    ctx.save(); ctx.globalCompositeOperation = 'lighter'
    const lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, 34 * px)
    lg.addColorStop(0, `rgba(255,205,120,${0.5 * fl})`); lg.addColorStop(0.2, `rgba(255,170,90,${0.16 * fl})`); lg.addColorStop(1, 'rgba(255,160,80,0)')
    ctx.fillStyle = lg; ctx.fillRect(lx - 34 * px, ly - 34 * px, 68 * px, 68 * px); ctx.restore()
    // soft contact shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(hx + fw / 2, hy + fh - px * 0.5, fw * 0.36, px * 0.9, 0, 0, 7); ctx.fill()
    drawSprite(ctx, frame, hx, hy, px, hero.dir < 0)
    hero.sx = hx; hero.sy = hy; hero.w = fw; hero.h = fh
  }

  // ---------- input ----------
  function toScreenHero() {
    const t = planeTransform(null, 2)
    return { x: (hero.sx - t.cx + t.ox) * t.sc + t.cx, y: (hero.sy - t.cy + t.oy) * t.sc + t.cy, w: hero.w * t.sc, h: hero.h * t.sc }
  }
  function hitOrbs(x, y, radius) {
    for (const o of orbs) {
      if (!o.alive || o.sx == null) continue
      if (Math.hypot(o.sx - x, o.sy - y) < radius) {
        o.alive = false; count++
        for (let i = 0; i < 26; i++) { const a = Math.random() * 7, v = 30 + Math.random() * 120; sparks.push({ x: o.sx, y: o.sy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, col: o.col }) }
        onCollect?.(count)
      }
    }
  }
  const move = (e) => {
    const r = canvas.getBoundingClientRect()
    const x = e.clientX - r.left, y = e.clientY - r.top
    ptr.tx = (x / r.width - 0.5) * 2; ptr.ty = (y / r.height - 0.5) * 2
    if (e.pointerType === 'mouse') hitOrbs(x, y, 30)
  }
  const down = (e) => {
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
    hitOrbs(x, y, 44)
    const h = toScreenHero()
    if (x > h.x - 12 && x < h.x + h.w + 12 && y > h.y - 12 && y < h.y + h.h + 12) { hero.raise = 1.6; hero.pause = Math.max(hero.pause, 1.6); onWanderer?.() }
  }

  // ---------- lifecycle ----------
  build()
  const start = () => { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(render) }
  const stop = () => { running = false; cancelAnimationFrame(raf) }
  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0 })
  io.observe(canvas)
  let lastW = W, lastH = H
  const ro = new ResizeObserver(() => {
    const r = canvas.getBoundingClientRect()
    if (Math.abs(r.width - lastW) > 40 || Math.abs(r.height - lastH) > lastH * 0.25) {
      lastW = r.width; lastH = r.height
      const fx = hero.x / W; build(); hero.x = fx * W
      if (wisps) { const done = count; spawnOrbs(); orbs.forEach((o, i) => { if (i < done) o.alive = false }); count = done }
    }
  })
  ro.observe(canvas)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerdown', down)

  return {
    setProgress(p) { progress = clamp(p) },
    reset() { spawnOrbs(); sparks = [] },
    // where a visitor-facing sprite should sit (canvas CSS px): left edge x and feet y, after camera transform
    sitPoint() {
      if (hero.sx == null) return null
      const t = planeTransform(null, 2)
      return { x: (hero.sx - t.cx + t.ox) * t.sc + t.cx, y: (hero.feet - t.cy + t.oy) * t.sc + t.cy, w: hero.w * t.sc }
    },
    destroy() { stop(); io.disconnect(); ro.disconnect(); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerdown', down) },
  }
}
