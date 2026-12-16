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
  const centerY = (height + top - bottom) / 2 - 11
  const space = Math.max(120, height - top - bottom - 30)
  const diameter = Math.max(48, Math.min(narrow ? 86 : 132, width * .19, space * .205))
  const ry = Math.max(40, (space - diameter) / 2 - 6)
  const rx = landscape ? Math.min(width*.39, width/2-60)
    : narrow ? Math.min(width*.35, width/2-58)
    : Math.min(width*.36, height*.83)
  const compact = narrow || landscape || touch
  const coreRadius = Math.min(height*.159, width*.164, ry*.56)
  return { width, height, centerY, diameter, rx, ry, coreRadius, compact, landscape, narrow }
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
  const dx = rx * Math.cos(theta) * expand
  const dy = ry * Math.sin(theta) * expand
  const focusedSize = landscape ? Math.min(diameter*1.45, height*.19)
    : Math.min(diameter*1.72, width*.27, height*.24, ry*.98)
  const size = target.moon ? Math.max(46,diameter*.77)*expand
    : selected ? diameter+(focusedSize-diameter)*zoom : diameter*(1-zoom)
  let x = dx, y = dy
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
  return { x, y: y+centerY-height/2, size }
}
