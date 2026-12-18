import { useEffect, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { OrbId } from '../navigation'
import { focusProgress, orbitPoint, type Layout } from './layout'
import type { Dashboard } from './OrbitDashboard'

// A few fine threads carry energy from the Core to the chosen planet, then drain back
// on exit. Everything is a pure function of the raw zoom (0..1), so reversing the zoom
// replays the same motion backwards. Nothing draws, or requests frames, outside the
// transfer window.
const SEG = 48
const START = .02, PEAK = .24, END = .52
const { smootherstep } = THREE.MathUtils

// Cyan base with a small pigment of each family's hue; saturated enough for pale backdrops.
const cyan = new THREE.Color('#0a9fd0')
const family: Record<OrbId, THREE.Color> = {
  explore: new THREE.Color('#2a8fd8'),
  learn: new THREE.Color('#14a98a'),
  create: new THREE.Color('#d9803a'),
  technology: new THREE.Color('#7667dc'),
}

// Lateral bow of the two control points (fraction of length), depth lift, half-width in px, bead offset.
const threads = [
  { lane: -.6, bend: .17, bend2: .08, lift: .05, width: 1.7, seed: 0 },
  { lane: -.2, bend: -.13, bend2: -.1, lift: -.04, width: 1.1, seed: .27 },
  { lane: .2, bend: .3, bend2: .02, lift: .03, width: 1.4, seed: .55 },
  { lane: .6, bend: -.24, bend2: .13, lift: -.05, width: 1.0, seed: .81 },
]

const vertex = /* glsl */ `
  attribute float along, side, seed;
  varying float vU, vSide, vSeed;
  void main() {
    vU = along; vSide = side; vSeed = seed;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

const fragment = /* glsl */ `
  varying float vU, vSide, vSeed;
  uniform float reach, tail, envelope, phase;
  uniform vec3 tint;
  void main() {
    // The lit window grows out of the Core, then its tail drains into the planet.
    float window = smoothstep(tail, tail + .14, vU) * (1. - smoothstep(reach - .14, reach, vU));
    float d = fract(vU - fract(vSeed + phase) + .5) - .5;
    float bead = exp(-d*d*260.);
    float soft = smoothstep(0., .6, 1. - vSide*vSide);
    vec3 col = mix(tint, mix(tint, vec3(.8,.98,1.), .55), bead);
    gl_FragColor = vec4(col, envelope * window * soft * (.46 + .54*bead));
  }
`

function createGeometry() {
  const vertices = threads.length * (SEG + 1) * 2
  const geometry = new THREE.BufferGeometry()
  const position = new THREE.BufferAttribute(new Float32Array(vertices*3), 3)
  position.setUsage(THREE.DynamicDrawUsage)
  const along = new Float32Array(vertices), side = new Float32Array(vertices), seed = new Float32Array(vertices)
  const index: number[] = []
  threads.forEach((thread, i) => {
    for (let j = 0; j <= SEG; j++) {
      const v = (i*(SEG + 1) + j) * 2
      for (let s = 0; s < 2; s++) {
        along[v+s] = j / SEG
        side[v+s] = s*2 - 1
        seed[v+s] = thread.seed
      }
      // The first vertex is on the right of the tangent. Wind toward the HUD camera.
      if (j < SEG) index.push(v, v+2, v+1, v+1, v+2, v+3)
    }
  })
  geometry.setAttribute('position', position)
  geometry.setAttribute('along', new THREE.BufferAttribute(along, 1))
  geometry.setAttribute('side', new THREE.BufferAttribute(side, 1))
  geometry.setAttribute('seed', new THREE.BufferAttribute(seed, 1))
  geometry.setIndex(index)
  return geometry
}

function createMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      reach: { value: 0 }, tail: { value: 0 }, envelope: { value: 0 }, phase: { value: 0 },
      tint: { value: new THREE.Color() },
    },
    transparent: true,
    depthWrite: false,
  })
}

export function CoreTransfer({ dashboard }: { dashboard: Dashboard }) {
  const invalidate = useThree(state => state.invalidate)
  const [geometry] = useState(createGeometry)
  const [material] = useState(createMaterial)
  const mesh = useRef<THREE.Mesh>(null)
  const last = useRef({ raw: NaN, angle: NaN, layout: null as Layout | null, id: '' })
  const [p0, p1, p2, p3] = useState(() => [0, 0, 0, 0].map(() => new THREE.Vector3()))[0]

  useEffect(() => () => { geometry.dispose(); material.dispose() }, [geometry, material])

  useFrame(() => {
    const { motion, layout, targets, focused, reduced } = dashboard
    const raw = motion.zoom
    const id = focused ?? motion.selected
    const envelope = smootherstep(raw, START, PEAK) * (1 - smootherstep(raw, PEAK, END))
    const target = id && targets.find(t => t.id === id && !t.moon)
    const show = !reduced && !!target && envelope > .002
    if (mesh.current!.visible !== show) mesh.current!.visible = show
    if (!show) { last.current.raw = NaN; return }

    // Raw zoom is the only clock: the same raw value always draws the same frame.
    const uniforms = material.uniforms
    uniforms.envelope.value = envelope
    // Carry the full fade window past the tip so the strand meets the surface.
    uniforms.reach.value = 1.14 * smootherstep(raw, START, PEAK)
    uniforms.tail.value = smootherstep(raw, .26, END)
    uniforms.phase.value = raw * 3.2
    const key = last.current
    if (key.raw === raw && key.angle === motion.angle && key.layout === layout && key.id === id) return
    key.raw = raw; key.angle = motion.angle; key.layout = layout; key.id = id!
    uniforms.tint.value.copy(cyan).lerp(family[id!], .4)

    // Same projection undo as Bodies: world = projected point / perspective scale.
    const planet = orbitPoint(layout, target as NonNullable<typeof target>, layout.compact ? 0 : motion.angle, id, focusProgress(raw))
    const px = planet.x / planet.scale, py = -planet.y / planet.scale
    const radius = planet.size / (2*planet.scale)
    const cx = 0, cy = layout.height/2 - layout.centerY, core = layout.coreRadius
    let ux = px - cx, uy = py - cy
    const span = Math.hypot(ux, uy) || 1
    ux /= span; uy /= span
    const nx = -uy, ny = ux
    const array = geometry.getAttribute('position').array as Float32Array
    const scale = layout.narrow ? .8 : 1

    threads.forEach((thread, i) => {
      // Leave the Core's rim and land on the planet's near face, depth-tested against it.
      p0.set(cx + ux*core*.55 + nx*thread.lane*core*.34, cy + uy*core*.55 + ny*thread.lane*core*.34, core*.35)
      p3.set(px - ux*radius*.48 + nx*thread.lane*radius*.45, py - uy*radius*.48 + ny*thread.lane*radius*.45, planet.z + radius*.3)
      const length = Math.max(1, Math.hypot(p3.x - p0.x, p3.y - p0.y))
      const breath = 1 + .1*Math.sin(raw*7 + i*1.7)
      const bow1 = thread.bend*breath*length, bow2 = thread.bend2*breath*length, lift = thread.lift*length
      p1.set(p0.x + (p3.x - p0.x)*.3 + nx*bow1, p0.y + (p3.y - p0.y)*.3 + ny*bow1, p0.z + (p3.z - p0.z)*.3 + lift)
      p2.set(p0.x + (p3.x - p0.x)*.7 + nx*bow2, p0.y + (p3.y - p0.y)*.7 + ny*bow2, p0.z + (p3.z - p0.z)*.7 + lift)
      for (let j = 0; j <= SEG; j++) {
        const t = j / SEG, m = 1 - t
        const a = m*m*m, b = 3*m*m*t, c = 3*m*t*t, d = t*t*t
        const x = a*p0.x + b*p1.x + c*p2.x + d*p3.x
        const y = a*p0.y + b*p1.y + c*p2.y + d*p3.y
        const z = a*p0.z + b*p1.z + c*p2.z + d*p3.z
        const tx = 3*(m*m*(p1.x - p0.x) + 2*m*t*(p2.x - p1.x) + t*t*(p3.x - p2.x))
        const ty = 3*(m*m*(p1.y - p0.y) + 2*m*t*(p2.y - p1.y) + t*t*(p3.y - p2.y))
        const tangent = Math.hypot(tx, ty) || 1
        // Half-width tapers to a point at both tips.
        const half = thread.width * scale * Math.pow(Math.sin(Math.PI*t), .8)
        const ox = -ty/tangent*half, oy = tx/tangent*half
        const v = (i*(SEG + 1) + j) * 6
        array[v] = x - ox; array[v+1] = y - oy; array[v+2] = z
        array[v+3] = x + ox; array[v+4] = y + oy; array[v+5] = z
      }
    })
    geometry.getAttribute('position').needsUpdate = true
  })

  // Frames are demand-driven; keep them coming only while a transfer is on screen.
  useFrame(() => { if (mesh.current!.visible) invalidate() })

  return <mesh ref={mesh} geometry={geometry} material={material} visible={false}
    frustumCulled={false} renderOrder={4} dispose={null}/>
}
