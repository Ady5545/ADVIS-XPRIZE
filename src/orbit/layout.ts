import type { OrbId } from '../navigation'

export interface Target {
  id: string
  parent: OrbId
  moon: boolean
  index: number
  count: number
}

export function orbitLayout(width: number, height: number, touch = false) {
  const narrow = width < 720
  const landscape = height < 510
  const top = narrow && !landscape ? 93 : 76
  const bottom = landscape ? 139 : narrow ? 115 : 145
  const centerY = Math.max(landscape ? 130 : 0, (height + top - bottom) / 2 - 11)
  const space = Math.max(120, height - top - bottom - 30)
  const diameter = Math.max(48, Math.min(narrow ? 86 : 132, width * (narrow ? .19 : .125), space * .205))
  const ry = Math.max(40, (space - diameter) / 2 - 6)
  const rx = landscape ? Math.min(width*.39, width/2-60)
    : narrow ? Math.min(width*.35, width/2-58)
    : Math.min(width*.36, height*.83, width/2 - diameter*1.24 - 14)
  // Near-square tablet windows lack a clear lane between the upper orbit
  // and the Core for a moving caption. Use the stationary family layout.
  const compact = narrow || landscape || touch || (width < 1320 && width < height * 1.33)
  const coreRadius = Math.min(height*.159, width*.164, ry*(compact ? .56 : .49))
  // Bank the track while keeping its lowest point clear of the command dock.
  const bank = landscape ? 0 : -Math.min(.16, .35*ry/rx, narrow ? .07 : .16)
  const depth = landscape ? 0 : narrow ? .16 : .29
  const verticalRoom = ry - (narrow ? 3 : diameter*.09 + 7)
  const orbitY = Math.sqrt(Math.max(0, verticalRoom**2 - (rx*Math.sin(bank))**2)) / Math.cos(bank)
  // Leave space for captions below the closest orb as it crosses the dock.
  const lift = compact ? 0 : Math.min(diameter*.29, centerY-verticalRoom-diameter*.4-81)
  // Share the upward correction between Core and ellipse. Keeping the Core
  // at its old height puts the nearest moon track across its lower rim.
  const coreLift = lift * .78
  const distance = Math.max(width, height) * 1.25
  return {
    width, height, centerY: centerY - coreLift, diameter, rx, ry, coreRadius, compact, landscape, narrow,
    bank, depth, orbitY, distance, lift: lift - coreLift,
  }
}
export type Layout = ReturnType<typeof orbitLayout>

const landscapeColumns: Record<number, number[]> = {
  2: [-1, 1],
  3: [-1, 1, .6],
  4: [-1, 1, -.6, .6],
  5: [-1, -.36, 1, -.68, .6],
}

export function orbitPoint(layout: Layout, target: Target, angle: number, focus: OrbId | null, zoom: number) {
  const { rx, ry, diameter, centerY, width, height, landscape, narrow } = layout
  const selected = focus === target.id
  // Static touch layouts keep paired rows clear of the Core and the command dock.
  const step = 2 * Math.PI / target.count
  const start = target.count % 2 ? -Math.PI/2 : -Math.PI/2 - step/2
  const theta = start + step * target.index + (target.moon ? 0 : angle)
  const expand = target.moon ? Math.max(0,(zoom-.26)/.74) : selected ? 1-zoom : 1
  // The tilted circle projects to an ellipse. Compensate for the perspective
  // shift of its centre so the projected track stays centred on the Core.
  const sin = Math.sin(theta)
  const k = target.moon ? 0 : layout.depth
  const perspective = 1 / (1 - k*sin)
  const dx = rx * Math.sqrt(1-k*k) * Math.cos(theta) * perspective * expand
  const dy = (target.moon ? ry : layout.orbitY) * (sin-k) * perspective * expand
  const bank = target.moon ? 0 : layout.bank
  const z = layout.distance * k * sin * expand
  const scale = 1 / (1 - z/layout.distance)
  const orbSize = diameter * (1 - .24*k) * perspective
  const focusedSize = landscape ? Math.min(diameter*1.45, height*.19)
    : Math.min(diameter*1.72, width*.27, height*.24, ry*.98)
  const size = target.moon ? Math.max(46,diameter*.77)*expand
    : selected ? orbSize+(focusedSize-orbSize)*zoom : orbSize*(1-zoom)
  let x = dx*Math.cos(bank) - dy*Math.sin(bank)
  let y = dx*Math.sin(bank) + dy*Math.cos(bank) - (target.moon ? 0 : layout.lift*expand)
  if (landscape) {
    // In landscape the dock leaves room for two rows flanking the parent.
    x = (landscapeColumns[target.count]?.[target.index] ?? Math.cos(theta)) * rx * expand
    const row = target.index < Math.ceil(target.count/2) ? -.88 : .7
    y = target.count === 2 ? 0 : row * ry * expand
  } else if (narrow && target.moon && !(target.count % 2 && target.index === 0)) {
    // Long names need clearance from the central Back to Core control.
    x = Math.sign(dx)*rx*expand
    if (target.count === 5) y = (target.index === 1 || target.index === 4 ? -.48 : .8)*ry*expand
  }
  // Odd families have a moon directly above the focused planet. Its long
  // caption needs extra room at laptop zoom levels and on short tablets.
  if (!landscape && target.moon && target.count % 2 && target.index === 0) {
    y = -Math.min(centerY - 78 - size/2, Math.max(ry, focusedSize/2 + size/2 + 48)) * expand
  }
  return { x, y: y+centerY-height/2, z, scale, size }
}

export type Point = ReturnType<typeof orbitPoint>
export type Pose = Point & { behind?: boolean; base?: number; deployment?: number; captionGap?: number; captionShift?: number }

// Live per-frame state shared by the DOM fallback pass and the WebGL frame loop.
export interface MoonState {
  entrance?: number
  time: Record<OrbId, number>   // seconds of drift per family
  open: Record<OrbId, number>   // 0..1 family expansion
  hot: Record<string, number>   // 0..1 per-moon hover/focus level
  still: boolean                // compact or reduced: no drift, fixed arcs
}

// Each family has its own gently tilted track so the four systems read apart.
const tracks: Record<OrbId, { tilt: number; roll: number; phase: number }> = {
  explore: { tilt: .48, roll: -.2, phase: 0 },
  learn: { tilt: .52, roll: .16, phase: .23 },
  create: { tilt: .45, roll: -.1, phase: .51 },
  technology: { tilt: .46, roll: .2, phase: .77 },
}
export const trackOf = (orb: OrbId) => tracks[orb]

/** Radius of a family's home track, from the parent's resting size. */
export const moonRadius = (parentSize: number, open: number) => Math.max(41, parentSize * .8) * (1 + .2*open)
/** A shared period keeps siblings evenly spaced throughout each revolution. */
export const moonPeriod = (target: Target) =>
  35 + 30 * tracks[target.parent].phase

// The opening beat carries the signal before the planet starts to travel.
export const focusProgress = (raw: number) => smooth((raw - .22) / .78)

const smooth = (t: number) => { const v = Math.min(1, Math.max(0, t)); return v*v*v*(v*(v*6-15)+10) }

// Static layout beside each parent, for compact or reduced layouts. Moons stand in a
// gently bowed column on the outer side, clear of the header, dock and captions.
function moonArc(layout: Layout, target: Target, parent: Point, base: number, size: number) {
  const dir = parent.x < 0 ? 1 : -1
  if (layout.landscape) {
    // Tight rows: a horizontal run toward the Core, level with the parent.
    const gap = base/2 + size/2 + 12
    return { x: parent.x + dir*(gap + target.index*(size + 8)), y: parent.y }
  }
  const gap = size + 6
  const maxX = layout.width/2 - size/2 - 6
  const offset = (target.index - (target.count-1)/2) * gap
  const minY = 78 - layout.height/2 + size/2 + (target.count-1)*gap/2
  const center = Math.max(parent.y, minY)
  const radius = Math.min(maxX - Math.abs(parent.x), base*.83 + 12)
  const bend = Math.min(1, Math.abs(offset) / (2*gap))
  return { x: parent.x - dir*(radius - bend*bend*size*.32), y: center + offset }
}

function planetLabel(layout: Layout, id: OrbId, parent: Point, base: number, state: MoonState) {
  const moon = Math.max(12, base*.145)
  const halfLabel = Math.min(72, layout.width*.14)
  if (state.still) {
    // The bowed column is on the outer side of each stationary planet.
    const inset = layout.landscape ? 0 : Math.max(0, halfLabel + moon - base*.83)
    return { gap: 4, shift: -Math.sign(parent.x)*inset }
  }
  // Reserve the projected ellipse rather than chasing individual moons.
  const { tilt, roll } = tracks[id]
  const radius = moonRadius(base, state.open[id])
  const extent = radius * Math.hypot(Math.sin(roll), tilt*Math.cos(roll))
  const below = Math.max(base/2, extent + moon) + 4
  const height = layout.width >= 1000 && layout.height >= 700 ? 46 : 28
  const above = layout.centerY - layout.height/2 - parent.y
  // Round the corner of the family envelope before the caption reaches
  // the Core. Keep the label on the same side throughout the upper arc.
  if (layout.orbitY > layout.coreRadius + height + layout.diameter*.52 + 12) {
    return { shift: 0, gap: below - base/2 }
  }
  const reach = radius + moon + halfLabel + 8
  const clearance = layout.coreRadius + halfLabel + (parent.x > 0 ? reach : 0)
  const side = smooth((above/layout.orbitY - .24)/.21) *
    smooth((clearance + 58 - Math.abs(parent.x))/45) *
    smooth((layout.width/2 + parent.x - halfLabel - reach - 8)/40)
  return {
    shift: -reach * smooth(side*2),
    gap: below - base/2 - (below + height/2)*smooth(side*2-1),
  }
}

/**
 * Pose of every target. Targets are ordered parent first, then its moons.
 * Moons live on their parent at home and blend into the existing family
 * layout as the parent is focused.
 */
export function orbitPoses(layout: Layout, targets: readonly Target[], angle: number, focus: OrbId | null,
    zoom: number, state: MoonState, out = new Map<string, Pose>()) {
  let parent: Point = { x: 0, y: 0, z: 0, scale: 1, size: 0 }
  let base = 0
  const progress = state.entrance ?? 1
  let deployment = 1
  for (const target of targets) {
    if (!target.moon) {
      const delay = target.index * .06
      const arrival = smooth((progress - .15 - delay) / .4)
      deployment = smooth((progress - .42 - delay) / .30)
      // Approach on the live ellipse so position and velocity match at handoff.
      parent = orbitPoint(layout, target, angle - (1 - arrival)*.28, focus, zoom)
      parent.size *= arrival
      base = orbitPoint(layout, target, angle, null, 0).size
      const label = planetLabel(layout, target.parent, parent, base, state)
      out.set(target.id, { ...parent, base, deployment,
        captionGap: 4 + (label.gap - 4)*(1-zoom), captionShift: label.shift*(1-zoom) })
      continue
    }
    const hot = state.hot[target.id] ?? 0
    const fade = base > 0 ? Math.min(1, parent.size/base) : 0
    const restingSize = Math.max(24, base*.29)
    const size = restingSize * (1 + (state.still ? .35 : 1.1)*hot) * fade
    let x: number, y: number, z = parent.z, behind = false
    if (state.still) {
      ({ x, y } = moonArc(layout, target, parent, base, restingSize))
    } else {
      const { tilt, roll, phase } = tracks[target.parent]
      const theta = (target.index/target.count + phase) * 2*Math.PI
        + state.time[target.parent] * 2*Math.PI / moonPeriod(target)
      const radius = moonRadius(base, state.open[target.parent])
      const lx = radius * Math.cos(theta), ly = radius * Math.sin(theta) * tilt
      x = parent.x + lx*Math.cos(roll) - ly*Math.sin(roll)
      y = parent.y + lx*Math.sin(roll) + ly*Math.cos(roll)
      const depth = radius * Math.sin(theta) * Math.sqrt(1 - tilt*tilt)
      z = parent.z + depth
      // A moon behind its parent can't be reached; let the parent take the pointer.
      behind = depth < 0 && hot < .05 && Math.hypot(x - parent.x, y - parent.y) < parent.size/2 + size*.3
    }
    if (deployment < 1) {
      x = parent.x + (x - parent.x) * deployment
      y = parent.y + (y - parent.y) * deployment
      z = parent.z - base + (z - parent.z + base) * deployment
      behind = z < parent.z && Math.hypot(x-parent.x, y-parent.y) < parent.size/2 + size*.3
    }
    const rest = orbitPoint(layout, target, 0, focus, 1)
    const e = target.parent === focus ? smooth((zoom - .26 - .035*target.index)/(.74 - .035*target.index)) : 0
    const lerp = (a: number, b: number) => a + (b - a)*e
    z = lerp(z, rest.z)
    out.set(target.id, {
      x: lerp(x, rest.x), y: lerp(y, rest.y), z, scale: 1 / (1 - z/layout.distance),
      size: lerp(size * deployment, rest.size), behind: behind && e === 0,
    })
  }
  return out
}
