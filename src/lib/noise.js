// Deterministic noise so the environment is identical on every visit.
export function prng(seed = 1) {
  let a = seed >>> 0
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function makeNoise(seed = 7) {
  const r = prng(seed)
  const P = new Float32Array(512)
  for (let i = 0; i < 512; i++) P[i] = r()
  const smooth = (t) => t * t * (3 - 2 * t)
  const n1 = (x) => {
    const i = Math.floor(x), f = x - i
    return P[i & 511] + (P[(i + 1) & 511] - P[i & 511]) * smooth(f)
  }
  const h = (x, y) => P[(x + P[y & 511] * 511) & 511]
  const n2 = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi
    const u = smooth(xf), v = smooth(yf)
    const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1)
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
  }
  const fbm1 = (x, oct = 5) => { let s = 0, a = 0.5, f = 1; for (let o = 0; o < oct; o++) { s += a * n1(x * f); f *= 2.03; a *= 0.5 } return s }
  const fbm2 = (x, y, oct = 5) => { let s = 0, a = 0.5, f = 1; for (let o = 0; o < oct; o++) { s += a * n2(x * f, y * f); f *= 2.01; a *= 0.5 } return s }
  return { n1, n2, fbm1, fbm2, r }
}

export const lerp = (a, b, t) => a + (b - a) * t
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export function mix(c1, c2, t) {
  return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)]
}
export const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`
export const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
