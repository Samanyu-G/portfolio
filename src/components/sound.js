// Tiny synthesized sound kit. Muted until the visitor turns sound on; no audio files.
let ctx = null
let enabled = false

export function setSound(on) {
  enabled = on
  if (on && !ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)() } catch { ctx = null }
  }
  if (on && ctx && ctx.state === 'suspended') ctx.resume().catch(() => {})
}
export const soundOn = () => enabled

function tone(freq, dur = 0.12, type = 'sine', gain = 0.05, slide = 0) {
  if (!enabled || !ctx) return
  try {
    const t = ctx.currentTime
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(freq, t)
    if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur)
    g.gain.setValueAtTime(gain, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g).connect(ctx.destination)
    o.start(t)
    o.stop(t + dur + 0.02)
  } catch { /* audio is optional */ }
}

export const sfx = {
  collect: (n = 0) => tone(520 + n * 70, 0.16, 'triangle', 0.06, 1.5),
  win: () => [0, 1, 2, 3].forEach((i) => setTimeout(() => tone(440 * 2 ** (i * 4 / 12), 0.22, 'triangle', 0.05), i * 90)),
  tick: () => tone(1400, 0.03, 'square', 0.012),
  open: () => tone(300, 0.14, 'sine', 0.04, 1.8),
}
