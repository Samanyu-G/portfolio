// Project covers drawn in code, each in the visual language of its project.
// Where a real screenshot exists, pass `image` on the project to use it instead.

function Nativity() {
  const cards = [
    { t: 'a', c1: '#3f7bf2', c2: '#9b6cf0' },
    { t: 'b', c1: '#e0402a', c2: '#f2c14e' },
  ]
  return (
    <div className="cv cv-nativity">
      <div className="phone">
        <div className="notch" />
        <div className="feed">
          {cards.map((k, i) => (
            <div key={k.t} className={'reel r' + i} style={{ '--c1': k.c1, '--c2': k.c2 }}>
              <div className="reel-art"><span /><span /><span /></div>
              <div className="reel-meta">
                <b className="bar" />
                <small className="bar short" />
              </div>
              <div className="reel-side"><i className="heart" /><i className="dot" /><i className="dot" /></div>
              {i === 0 && <div className="tap">Tap to play</div>}
            </div>
          ))}
        </div>
      </div>
      <div className="swipe" aria-hidden="true"><span /> swipe</div>
    </div>
  )
}

function Cider() {
  const steps = [
    { l: 'Harvest', a: -90 }, { l: 'Brew', a: 30 }, { l: 'Sell', a: 150 },
  ]
  return (
    <div className="cv cv-cider">
      <svg viewBox="0 0 400 300" role="img" aria-label="The two-minute harvest, brew, sell loop">
        <defs>
          <pattern id="px" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#e8c98a" /><rect width="5" height="5" fill="#dcb873" /></pattern>
        </defs>
        <rect width="400" height="300" fill="url(#px)" />
        <circle cx="200" cy="150" r="96" fill="none" stroke="#5a3a1c" strokeWidth="6" strokeDasharray="14 10" />
        <circle cx="200" cy="150" r="56" fill="#2b1a0e" />
        <circle cx="200" cy="150" r="56" fill="none" stroke="#e0402a" strokeWidth="8" strokeDasharray="351.86" strokeDashoffset="90" transform="rotate(-90 200 150)" strokeLinecap="round" />
        <text x="200" y="158" textAnchor="middle" className="cv-timer">1:34</text>
        {steps.map((s) => {
          const x = 200 + Math.cos((s.a * Math.PI) / 180) * 96
          const y = 150 + Math.sin((s.a * Math.PI) / 180) * 96
          return (
            <g key={s.l} transform={`translate(${x} ${y})`}>
              <rect x="-42" y="-17" width="84" height="34" rx="4" fill="#2b1a0e" />
              <text y="6" textAnchor="middle" className="cv-step">{s.l}</text>
            </g>
          )
        })}
        <g transform="translate(46 238)"><circle r="14" fill="#c8331f" /><rect x="-2" y="-22" width="4" height="9" fill="#5a3a1c" /><ellipse cx="7" cy="-18" rx="6" ry="3" fill="#7fb59a" /></g>
        <g transform="translate(330 46)"><circle r="15" fill="#f2c14e" stroke="#8a5a12" strokeWidth="3" /><text y="6" textAnchor="middle" className="cv-coin">c</text></g>
        <text x="352" y="284" textAnchor="end" className="cv-small">Mini Jam 198 · 72h</text>
      </svg>
    </div>
  )
}

function Bingo() {
  const nums = [7, 19, 33, 48, 61, 3, 22, 'CASE', 52, 70, 11, 27, 40, 55, 64, 14, 30, 44, 59, 72, 9, 24, 37, 50, 68]
  const daub = new Set([0, 6, 7, 12, 18, 24, 3])
  return (
    <div className="cv cv-bingo">
      <div className="bingo-light" />
      <div className="card">
        <div className="card-head">{'BINGO'.split('').map((l) => <span key={l}>{l}</span>)}</div>
        <div className="grid">
          {nums.map((n, i) => (
            <span key={i} className={(daub.has(i) ? 'd ' : '') + (n === 'CASE' ? 'free' : '')}>{n}</span>
          ))}
        </div>
      </div>
      <div className="evidence">Evidence #0{daub.size}</div>
    </div>
  )
}

function DryRun() {
  const rows = [{ n: 'Variant C', v: 82 }, { n: 'Variant A', v: 64 }, { n: 'Variant B', v: 41 }]
  return (
    <div className="cv cv-dry">
      <div className="pipe">
        <div className="stage"><small>FastGAN</small><b>Design variants</b><div className="shoes"><i /><i /><i /></div></div>
        <div className="arrow" />
        <div className="stage"><small>Llama 3.1 8B</small><b>Persona reactions</b><div className="bubbles"><i /><i /><i /></div></div>
        <div className="arrow" />
        <div className="stage"><small>RoBERTa</small><b>Ranked</b>
          <div className="rank">{rows.map((r) => <div key={r.n}><span>{r.n}</span><em style={{ width: r.v + '%' }} /></div>)}</div>
        </div>
      </div>
      <p className="cv-note">Pipeline diagram. Scores are illustrative.</p>
    </div>
  )
}

function Chat() {
  const p = ['Chef', 'Teacher', 'Actor', 'Banker']
  return (
    <div className="cv cv-chat">
      <div className="personas">{p.map((x, i) => <span key={x} className={i === 0 ? 'on' : ''}>{x}</span>)}<em className="offline">Offline</em></div>
      <div className="msgs">
        <div className="m you">Something quick for dinner?</div>
        <div className="m bot">Fold some spinach into eggs, add a pinch of chilli, and cook it low and slow.</div>
      </div>
      <div className="wave" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ '--h': 20 + ((i * 37) % 70) + '%' }} />)}</div>
      <p className="cv-note">Example conversation, written for illustration.</p>
    </div>
  )
}

function Android() {
  return (
    <div className="cv cv-android">
      <div className="phone sm">
        <div className="notch" />
        <div className="ra">
          <b>Resume review</b>
          <small>Level: Fresher</small>
          <div className="lines"><i /><i /><i className="short" /></div>
          <div className="q">Interview question</div>
          <div className="lines"><i /><i className="short" /></div>
        </div>
      </div>
    </div>
  )
}

const MAP = { nativity: Nativity, cider: Cider, bingo: Bingo, dryrun: DryRun, chat: Chat, android: Android }

export default function Cover({ project }) {
  if (project.image) return <img className="cv cv-img" src={project.image} alt={project.title + ' screenshot'} loading="lazy" />
  const C = MAP[project.cover]
  return C ? <C /> : null
}
