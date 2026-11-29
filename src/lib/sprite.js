// The wanderer: an original 12x16 pixel character (straw hat, robe, lantern).
// Frames are drawn once into small canvases and scaled up with smoothing off.
const PAL = {
  H: '#d6b06a', h: '#8f6d38', S: '#e6b48a', E: '#24180f', R: '#3a4656', r: '#252e3b',
  B: '#b0472f', l: '#5a4733', L: '#ffd27a', F: '#1b1714', W: '#f4e6c8',
}

const TOP = [
  '....HHHH....',
  '...HHHHHH...',
  '.hHHHHHHHHh.',
  'hhhhhhhhhhhh',
  '...SSSSE....',
  '...SSSSS....',
  '...RRRRR....',
  '..RRRRRRR...',
  '..RRRRRRRSl.',
  '..RBBBBRR.l.',
  '..RRRRRRR.L.',
  '..RRRRRRR.L.',
]
const LEGS = {
  stand: ['..rRRRRRr...', '..rrRRRrr...', '...F...F....', '...F...F....'],
  a: ['..rRRRRRr...', '..rr...rr...', '..F.....F...', '.FF.....FF..'],
  b: ['..rRRRRRr...', '...rRRRr....', '....F.F.....', '....FFFF....'],
  c: ['..rRRRRRr...', '...rr.rr....', '...F...F....', '..FF...FF...'],
}
// sitting by the fire, facing right, lantern set down
const SIT = [
  '............', '............', '............',
  '....HHHH....', '...HHHHHH...', '.hHHHHHHHHh.', 'hhhhhhhhhhhh',
  '...SSSSE....', '...SSSSS....', '...RRRRR....', '..RRRRRRRS..', '..RBBBBRR...',
  '..RRRRRRRRR.', '.rrRRRRRRRFF', '.rrrrrrrr.FF', '............',
]
// lantern raised (easter egg)
const RAISE = [
  '..........L.', '....HHHH.lL.', '...HHHHHHl..', '.hHHHHHHHSh.', 'hhhhhhhhhhhh',
  '...SSSSE....', '...SSSSS....', '...RRRRR....', '..RRRRRRR...', '..RBBBBRR...', '..RRRRRRR...',
  '..RRRRRRR...', '..rRRRRRr...', '..rrRRRrr...', '...F...F....', '...F...F....',
]

// drifting down with the hat held overhead like a parachute
const FLOAT = [
  '.hHHHHHHHHh.', 'hhHHHHHHHHhh', '.S........S.', '.S..SSSS..S.', '.S..SSSE..S.', '..R.SSSS.R..',
  '...RRRRRR...', '..RRRRRRRR..', '..RBBBBBRR..', '..RRRRRRRR..', '...RRRRRR...', '...rRRRRr...',
  '...rr..rr...', '...F....F...', '..FF....FF..', '............',
]

function paint(rows) {
  const c = document.createElement('canvas'); c.width = 12; c.height = 16
  const x = c.getContext('2d')
  rows.forEach((row, y) => [...row].forEach((ch, i) => { if (PAL[ch]) { x.fillStyle = PAL[ch]; x.fillRect(i, y, 1, 1) } }))
  return c
}

let cache = null
export function wandererFrames() {
  if (cache) return cache
  cache = {
    stand: paint([...TOP, ...LEGS.stand]),
    walk: [paint([...TOP, ...LEGS.a]), paint([...TOP, ...LEGS.b]), paint([...TOP, ...LEGS.c]), paint([...TOP, ...LEGS.b])],
    sit: paint(SIT),
    raise: paint(RAISE),
    float: paint(FLOAT),
  }
  return cache
}
// lantern position inside the 12x16 frame (for the light it casts)
export const LANTERN = { x: 10.5, y: 11 }

// 7x9 campfire, 3 frames
const FIRE = [
  ['...W...', '..WLW..', '..LLL..', '.LLBLL.', '.LBBBL.', 'LBBBBBL', '.BBBBB.', 'l.l.l.l', '.lllll.'],
  ['..W....', '..LW...', '.LLLL..', '.LBLLL.', 'LLBBBL.', 'LBBBBBL', '.BBBBB.', 'l.l.l.l', '.lllll.'],
  ['....W..', '...WL..', '..LLLL.', '.LLLBL.', '.LBBBLL', 'LBBBBBL', '.BBBBB.', 'l.l.l.l', '.lllll.'],
]
let fireCache = null
export function fireFrames() {
  if (fireCache) return fireCache
  fireCache = FIRE.map((rows) => {
    const c = document.createElement('canvas'); c.width = 7; c.height = 9
    const x = c.getContext('2d')
    rows.forEach((row, y) => [...row].forEach((ch, i) => { if (PAL[ch]) { x.fillStyle = PAL[ch]; x.fillRect(i, y, 1, 1) } }))
    return c
  })
  return fireCache
}

// Draw a frame crisply at integer scale, optionally mirrored.
export function drawSprite(ctx, frame, x, y, scale, flip = false) {
  ctx.save()
  ctx.imageSmoothingEnabled = false
  const w = frame.width * scale, h = frame.height * scale
  if (flip) { ctx.translate(Math.round(x + w), Math.round(y)); ctx.scale(-1, 1); ctx.drawImage(frame, 0, 0, w, h) }
  else ctx.drawImage(frame, Math.round(x), Math.round(y), w, h)
  ctx.restore()
}
