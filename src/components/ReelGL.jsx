import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'

const vert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }`

const frag = /* glsl */ `
precision highp float;
uniform sampler2D uA, uB;
uniform vec2 uSizeA, uSizeB, uRes, uMouse;
uniform float uP, uTime, uHover;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * noise(p); p *= 2.02; a *= 0.5; } return s; }
// object-fit: cover
vec2 cover(vec2 uv, vec2 tex) { float rs = uRes.x / uRes.y, rt = tex.x / tex.y;
  vec2 s = rs > rt ? vec2(1.0, rt / rs) : vec2(rs / rt, 1.0); return (uv - 0.5) * s + 0.5; }

void main() {
  vec2 uv = vUv;
  // cursor ripple: a slow ring that bends the image where the visitor points
  vec2 d = uv - uMouse; d.x *= uRes.x / uRes.y;
  float dist = length(d);
  uv += normalize(d + 1e-5) * sin(dist * 36.0 - uTime * 4.0) * exp(-dist * 6.0) * 0.006 * uHover;

  // liquid dissolve between clips: a noise front sweeps across, displacing both images as it passes
  float n = fbm(uv * 3.0 + vec2(uTime * 0.05, 0.0));
  float front = uP * 1.5 - 0.25;
  float k = smoothstep(-0.1, 0.1, front - (n * 0.6 + uv.x * 0.4));
  float wob = sin(3.14159 * uP);
  vec2 disp = vec2(n - 0.5, noise(uv * 4.0 + 7.0) - 0.5) * 0.09 * wob;
  vec3 a = texture2D(uA, cover(uv + disp * (1.0 - k), uSizeA)).rgb;
  vec3 b = texture2D(uB, cover(uv - disp * k, uSizeB)).rgb;
  vec3 col = mix(a, b, k);
  float seam = smoothstep(0.0, 0.5, k) * (1.0 - smoothstep(0.5, 1.0, k));
  col += vec3(1.0, 0.8, 0.55) * seam * 0.45 * wob;

  // grade: gentle contrast, warm shadows, vignette, grain
  col = (col - 0.5) * 1.07 + 0.5;
  col = mix(col, col * vec3(1.03, 0.99, 0.94), 0.6);
  vec2 c = vUv - 0.5;
  col *= 1.0 - dot(c, c) * 0.6;
  col += (hash(vUv * uRes + fract(uTime) * 91.0) - 0.5) * 0.035;
  gl_FragColor = vec4(col, 1.0);
}`

function Screen({ clips, index, paused, active, onTime }) {
  const { size, gl } = useThree()
  const vids = useMemo(() => clips.map((c) => {
    const v = document.createElement('video')
    Object.assign(v, { src: c.src, muted: true, loop: true, playsInline: true, preload: 'auto', crossOrigin: 'anonymous' })
    v.setAttribute('muted', '')
    return v
  }), [clips])
  const texs = useMemo(() => vids.map((v) => {
    const t = new THREE.VideoTexture(v)
    t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false
    return t
  }), [vids])
  const poster = useMemo(() => { const t = new THREE.TextureLoader().load(clips[0].poster); t.colorSpace = THREE.NoColorSpace; return t }, [clips])
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, depthTest: false,
    uniforms: {
      uA: { value: poster }, uB: { value: poster }, uSizeA: { value: new THREE.Vector2(16, 9) }, uSizeB: { value: new THREE.Vector2(16, 9) },
      uRes: { value: new THREE.Vector2(1, 1) }, uMouse: { value: new THREE.Vector2(0.5, 0.5) }, uP: { value: 0 }, uTime: { value: 0 }, uHover: { value: 0 },
    },
  }), [poster])
  const cur = useRef(index)
  const hover = useRef(0)
  const mouse = useRef(new THREE.Vector2(0.5, 0.5))

  // first clip replaces the poster as soon as it is actually playing
  useEffect(() => {
    const v = vids[cur.current]
    const ready = () => { if (cur.current === vids.indexOf(v) && mat.uniforms.uP.value === 0) mat.uniforms.uA.value = texs[cur.current] }
    v.addEventListener('playing', ready, { once: true })
    const el = gl.domElement, host = el.closest('.frame') || el
    const move = (e) => { const r = el.getBoundingClientRect(); mouse.current.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height); hover.current = 1 }
    const leave = () => { hover.current = 0 }
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerleave', leave)
    return () => {
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', leave)
      vids.forEach((x) => { x.pause(); x.removeAttribute('src'); x.load() })
      texs.forEach((t) => t.dispose()); poster.dispose(); mat.dispose()
    }
  }, [])

  // play / pause with visibility and the visitor's control
  useEffect(() => {
    const v = vids[cur.current]
    if (active && !paused) v.play().catch(() => {}); else v.pause()
  }, [active, paused])

  // switching clips runs the liquid transition
  useEffect(() => {
    if (index === cur.current) return
    const from = cur.current
    cur.current = index
    const vb = vids[index]
    vb.currentTime = 0
    vb.play().catch(() => {})
    mat.uniforms.uB.value = texs[index]
    gsap.killTweensOf(mat.uniforms.uP)
    gsap.fromTo(mat.uniforms.uP, { value: 0 }, {
      value: 1, duration: 1.5, ease: 'power2.inOut',
      onComplete: () => { mat.uniforms.uA.value = texs[index]; mat.uniforms.uSizeA.value.copy(mat.uniforms.uSizeB.value); mat.uniforms.uP.value = 0; if (from !== index) vids[from].pause() },
    })
  }, [index])

  useFrame((_, dt) => {
    const u = mat.uniforms
    u.uTime.value += dt
    u.uRes.value.set(size.width, size.height)
    u.uMouse.value.lerp(mouse.current, Math.min(1, dt * 6))
    u.uHover.value += (hover.current - u.uHover.value) * Math.min(1, dt * 3)
    const va = vids[cur.current]
    if (va.videoWidth) {
      if (u.uP.value === 0) u.uSizeA.value.set(va.videoWidth, va.videoHeight)
      u.uSizeB.value.set(va.videoWidth, va.videoHeight)
      if (va.duration) onTime?.(va.currentTime / va.duration)
    }
  })

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <primitive object={mat} attach="material" />
    </mesh>
  )
}

export default function ReelGL(props) {
  return (
    <Canvas className="reel-gl" flat linear dpr={[1, 1.5]} resize={{ offsetSize: true, scroll: false }} frameloop={props.active ? 'always' : 'never'}
      gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }} camera={{ position: [0, 0, 1] }}>
      <Screen {...props} />
    </Canvas>
  )
}
