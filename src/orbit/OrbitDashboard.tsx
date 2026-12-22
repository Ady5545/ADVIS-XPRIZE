import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, Atom, BookOpen, Box, Cpu, Pause, Play } from 'lucide-react'
import { menuItems, orbs, type OrbId } from '../navigation'
import { focusProgress, moonRadius, orbitLayout, orbitPoses, trackOf, type Pose, type Target } from './layout'
import './orbit.css'
import { entranceProgress, type Entrance } from './dashboardEntrance'
import { MoonPreview, useMoonPreview } from './MoonPreview'
import { useGuidance } from './guidance'

const icons = { explore: Atom, learn: BookOpen, create: Box, technology: Cpu }
const subjects: Record<OrbId, string> = {
  explore: 'Molecules & engineering',
  learn: 'Lessons & practice',
  create: 'CAD & prototyping',
  technology: 'Electronics & robotics',
}
const families = orbs.map(orb => ({ ...orb, moons: menuItems.filter(item => item.orb === orb.id) }))
// Every parent is followed by its moons, so one pass can place a moon on its parent.
const allTargets: Target[] = families.flatMap((orb, index) => [
  { id: orb.id, parent: orb.id, moon: false, index, count: orbs.length },
  ...orb.moons.map(({ id }, i) => ({ id, parent: orb.id, moon: true, index: i, count: orb.moons.length })),
])
// Keep the four primary destinations first in the tab sequence.
const buttonOrder = [...allTargets].sort((a,b) => Number(a.moon) - Number(b.moon))
const byOrb = <T,>(value: T) => Object.fromEntries(orbs.map(({ id }) => [id, value])) as Record<OrbId, T>

// A moon is out of play while its family is hidden or still emerging; its parent is not.
export function entering(target: Target, focused: OrbId | null, zoom: number) {
  if (!target.moon) return !focused && zoom > .16
  return focused ? target.parent !== focused || zoom < .94 : zoom > .16
}

function measureLayout() {
  return orbitLayout(innerWidth, innerHeight, matchMedia('(pointer: coarse)').matches)
}

export function useOrbitDashboard(focused: OrbId | null, reduced: boolean, tracking: boolean, visible = true) {
  const [paused, setPaused] = useState(false)
  const [menu, setMenu] = useState(false)
  const [layout, setLayout] = useState(measureLayout)
  const guidance = useGuidance(visible && !menu, focused, reduced || paused)
  const motion = useRef({
    filament: null as SVGPathElement | null,
    branch: null as SVGPathElement | null,
    energy: [] as Array<SVGGElement | null>,
    buttons: new Map<string, HTMLButtonElement>(),
    angle: 0, zoom: focused ? 1 : 0, selected: focused,
    hover: '', keyboard: false, returnTo: '', wake: undefined as (() => void) | undefined,
    // Live home-moon state: drift clock, family expansion, hover level, hover grace.
    time: byOrb(0), open: byOrb(0), grace: byOrb(0), hot: {} as Record<string, number>,
    landing: false,
    entrance: null as Entrance | null,
    portrait: undefined as ((id: string) => HTMLCanvasElement | undefined) | undefined,
    tracks: new Map<OrbId, HTMLDivElement>(),
    shadows: new Map<string, HTMLSpanElement>(),
  }).current
  useEffect(() => {
    function resize() {
      setLayout(measureLayout())
    }
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])
  const targets = allTargets
  return { motion, layout, targets, focused, menu, setMenu, reduced, paused, setPaused, tracking, ...guidance }
}

export type Dashboard = ReturnType<typeof useOrbitDashboard>

export function motionState(dashboard: Dashboard) {
  const { motion, layout, reduced } = dashboard
  return { time: motion.time, open: motion.open, hot: motion.hot, still: layout.compact || reduced,
    entrance: entranceProgress(motion.entrance) }
}

export function positionButton(button: HTMLButtonElement, point: Pose) {
  const transform = `translate3d(${point.x.toFixed(2)}px,${point.y.toFixed(2)}px,0) translate(-50%,-50%)`
  if (button.style.transform !== transform) button.style.transform = transform
  // Avoid relayout for subpixel scale changes as an orb travels in depth.
  const size = Math.round(point.size)+'px'
  if (button.style.width !== size) button.style.width = size
  if (point.base !== undefined) {
    const gap = Math.round(point.captionGap ?? 4) + 'px'
    const shift = Math.round(point.captionShift ?? 0) + 'px'
    if (button.style.getPropertyValue('--label-gap') !== gap) button.style.setProperty('--label-gap', gap)
    if (button.style.getPropertyValue('--label-shift') !== shift) button.style.setProperty('--label-shift', shift)
  }
  button.toggleAttribute('data-behind', !!point.behind)
}

// A family's track is two half ellipses: the far half is masked where the
// planet covers it, the near half passes in front.
function positionTrack(element: HTMLDivElement, orb: OrbId, parent: Pose, open: number, fade: number) {
  const { tilt, roll } = trackOf(orb)
  const radius = moonRadius(parent.base ?? parent.size, open)
  const transform = `translate3d(${parent.x.toFixed(1)}px,${parent.y.toFixed(1)}px,0) translate(-50%,-50%) rotate(${roll}rad)`
  if (element.style.transform !== transform) element.style.transform = transform
  const width = `${(radius*2).toFixed(1)}px`
  if (element.style.width !== width) {
    element.style.width = width
    element.style.height = `${(radius*2*tilt).toFixed(1)}px`
  }
  element.style.setProperty('--hole', `${(parent.size/2 + 3).toFixed(1)}px`)
  element.style.opacity = fade.toFixed(2)
}

// Project onto the drafting field, behind the WebGL layer. A fixed-size
// gradient changes footprint with depth using only transform and opacity.
function positionShadow(node: HTMLSpanElement, point: Pose, distance: number, moon: boolean) {
  const depth = Math.max(-1, Math.min(1, point.z / (distance * .29)))
  const size = point.size
  const x = point.x + size * (.14 - .04*depth)
  const y = point.y + size * (.42 - .025*depth)
  const transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(size*(1.45-.18*depth)/128).toFixed(3)},${(size*(.48-.1*depth)/48).toFixed(3)})`
  if (node.style.transform !== transform) node.style.transform = transform
  const opacity = point.behind ? '0' : String(Math.round((moon ? 55 : 88) + depth*11)/100)
  if (node.style.opacity !== opacity) node.style.opacity = opacity
}

/** One pose pass: places every button and family track, returns the poses. */
export function placeDashboard(dashboard: Dashboard, angle: number, zoom: number, poses?: Map<string, Pose>) {
  const { motion, layout, targets, focused } = dashboard
  poses = orbitPoses(layout, targets, angle, focused ?? motion.selected, zoom, motionState(dashboard), poses)
  // These small tracers ride the same orbit angle as the planet buttons. They
  // therefore pause, settle, and respect compact/reduced-motion layouts with
  // the existing dashboard clock instead of running a second animation.
  for (const [index, node] of motion.energy.entries()) {
    if (!node) continue
    const theta = angle * 2.2 + index * Math.PI / 2
    const x = layout.rx + Math.cos(theta) * layout.rx
    const y = layout.ry + Math.sin(theta) * layout.orbitY
    node.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`)
  }
  const guide = dashboard.guide
  if (guide) {
    const parent = poses.get(guide.parent)!
    const moon = guide.moon && poses.get(guide.moon)
    // Keep the suggested moon reachable even on the far side of its orbit.
    if (moon && moon.behind) {
      moon.z = parent.z + parent.size
      moon.scale = 1 / (1 - moon.z/layout.distance)
      moon.behind = false
    }
    const y = layout.centerY - layout.height/2
    motion.filament?.setAttribute('d', `M0 ${y} Q${parent.x*.45} ${y} ${parent.x} ${parent.y}`)
    if (moon) motion.branch?.setAttribute('d', `M${parent.x} ${parent.y} L${moon.x} ${moon.y}`)
  }
  for (const target of targets) {
    const element = motion.buttons.get(target.id)
    if (!element) continue
    const point = poses.get(target.id)!
    const shadow = motion.shadows.get(target.id)
    if (shadow) positionShadow(shadow, point, layout.distance, target.moon)
    positionButton(element, point)
    element.toggleAttribute('data-forming', !!motion.entrance && point.size < 12)
    element.toggleAttribute('data-entering', entering(target, focused, zoom))
  }
  for (const [orb, element] of motion.tracks) {
    const parent = poses.get(orb)!
    positionTrack(element, orb, parent, motion.open[orb], (1 - zoom) * (parent.deployment ?? 1))
  }
  return poses
}

export function OrbitPath({ dashboard, showFallbackCore }: { dashboard: Dashboard; showFallbackCore: boolean }) {
  const { layout, focused, motion, targets } = dashboard
  return <>
    <div className="orb-environment" aria-hidden="true">
      {dashboard.guide && !dashboard.reduced && !dashboard.paused &&
        <svg className="orb-guide" width="100%" height="100%" key={dashboard.guide.moon ?? dashboard.guide.parent}>
          <g transform={`translate(${layout.width/2} ${layout.height/2})`}>
            {!focused && <path pathLength="1" ref={node => { motion.filament = node }} />}
            {dashboard.guide.moon && <path pathLength="1" ref={node => { motion.branch = node }} />}
          </g>
        </svg>}
      <div className="orb-core-light" style={{ top: layout.centerY, width: layout.coreRadius * 4.6, opacity: focused ? 0 : 1 }} />
      {targets.map(({ id }) => <span key={id} data-shadow={id} className="orb-shadow" ref={node => {
        if (node) motion.shadows.set(id, node)
        else motion.shadows.delete(id)
      }} />)}
    </div>
    <svg className="orb-path" aria-hidden="true" width={layout.rx*2} height={layout.ry*2}
      style={{ top: layout.centerY, transform: `translate(-50%, calc(-50% - ${focused ? 0 : layout.lift}px)) rotate(${focused ? 0 : layout.bank}rad)` }}>
      <ellipse cx={layout.rx} cy={layout.ry} rx={layout.rx} ry={focused ? layout.ry : layout.orbitY}
        fill="none" stroke="currentColor" strokeWidth="1" />
      {!layout.compact && !dashboard.reduced && !focused && Array.from({ length: 4 }, (_, index) =>
        <g key={index} className="orb-energy" ref={node => { motion.energy[index] = node }}>
          <circle r="4.1" fill="#f8fdff" stroke="#7dbbd8" strokeWidth="1.2"/>
          <circle r="1.45" fill="#60b9e6"/>
        </g>)}
    </svg>
    {showFallbackCore && <div className="orb-fallback-core" aria-hidden="true"
      style={{ top: layout.centerY, width: layout.coreRadius*2 }} />}
  </>
}

export function OrbitDashboard({ dashboard, onFocus, onOpen }: {
  dashboard: Dashboard
  onFocus: (id: OrbId | null) => void
  onOpen: (view: string) => void
}) {
  const { layout, motion, targets, focused, reduced, menu, paused, setPaused, setMenu } = dashboard
  const previous = useRef(focused)
  const { preview, show, dismiss } = useMoonPreview(focused, menu)
  const { guide, arrived, suggest } = dashboard
  const suggested = arrived ? guide?.moon : undefined
  useLayoutEffect(() => {
    // Provides a complete stationary layout before WebGL starts, or if it fails.
    // Start transitions at the current pose, without a frame at the end pose.
    placeDashboard(dashboard, layout.compact || reduced ? 0 : motion.angle, reduced ? Number(!!focused) : focusProgress(motion.zoom))
    if (motion.returnTo) {
      motion.buttons.get(motion.returnTo)?.focus({ preventScroll: true })
      motion.returnTo = ''
    } else if (previous.current !== focused) {
      motion.buttons.get(focused ?? previous.current!)?.focus({preventScroll:true})
      previous.current = focused
    }
  }, [focused, layout, motion, targets, reduced, guide, paused])

  useEffect(() => {
    motion.hover = ''
    motion.keyboard = false
    return () => {
      setMenu(false)
      motion.hover = ''
      motion.keyboard = false
    }
  }, [motion, setMenu])

  useEffect(() => {
    if ((!focused && !preview) || menu) return
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('dialog[open],.quark-panel:not([hidden])')) {
        if (preview) {
          event.preventDefault()
          dismiss()
        } else onFocus(null)
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [focused, menu, onFocus, preview, dismiss])

  const tracked = !layout.compact && !reduced
  return <section className="orb-workspace" aria-label="ADVIS home workspace" inert={menu}
    data-focused={focused ? '' : undefined}>
    <span role="status" className="orb-suggestion-status">{guide && arrived &&
      `Suggested tool: ${menuItems.find(item => item.id === suggested)?.label ?? orbs.find(orb => orb.id === guide.parent)?.label}`}</span>
    {tracked && families.map(orb => <div key={orb.id} className="orb-track" data-family={orb.id} aria-hidden="true"
      ref={node => {
        if (node) motion.tracks.set(orb.id, node)
        else motion.tracks.delete(orb.id)
      }}>
      <svg className="orb-track-far" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M0 50A50 50 0 0 1 100 50" />
      </svg>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M0 50A50 50 0 0 0 100 50" />
      </svg>
    </div>)}
    {buttonOrder.map(target => {
      const selected = focused === target.id
      const info = target.moon ? menuItems.find(item => item.id === target.id)! : families.find(orb => orb.id === target.id)!
      const Icon = 'icon' in info ? info.icon : icons[target.parent]
      const description = 'description' in info ? info.description : undefined
      const hidden = !!focused && (target.moon ? target.parent !== focused : !selected)
      return <button key={target.id} type="button" data-family={target.parent} data-orb={target.parent} data-target={target.id}
        data-guided={guide?.parent === target.id || suggested === target.id ? '' : undefined}
        className={`orb-target${target.moon ? ' orb-moon' : ''}${selected ? ' orb-selected' : ''}`}
        aria-label={selected ? 'Back to Core' : info.label}
        aria-description={target.moon ? description : !selected ? subjects[target.parent] : undefined}
        aria-expanded={target.moon ? undefined : selected}
        disabled={hidden} aria-hidden={hidden}
        ref={node => {
          if (node) motion.buttons.set(target.id,node)
          else motion.buttons.delete(target.id)
        }}
        onPointerEnter={event => {
          if (guide) suggest('')
          motion.hover = target.id
          motion.wake?.()
          if (target.moon && event.pointerType !== 'touch' && !motion.entrance) show(target.id)
        }}
        onPointerLeave={event => {
          if (motion.hover === target.id) motion.hover = ''
          if (!event.currentTarget.matches(':focus-visible')) dismiss()
          motion.wake?.()
        }}
        onFocus={event => {
          if (guide) suggest('')
          motion.keyboard = event.currentTarget.matches(':focus-visible')
          if (target.moon && motion.keyboard && !motion.returnTo) show(target.id, true)
          motion.wake?.()
        }}
        onBlur={() => { motion.keyboard = false; dismiss(); motion.wake?.() }}
        onClick={event => {
          if (event.detail) motion.keyboard = false
          if (target.moon) {
            motion.returnTo = target.id
            onOpen(target.id)
          } else {
            onFocus(selected ? null : target.parent)
          }
        }}>
        <span className="orb-placeholder"><Icon /></span>
        {(preview || suggested) === target.id && description ?
          <MoonPreview name={info.label} description={description} layout={layout}/> :
          <span className="orb-caption">{info.label}
          {!target.moon && !selected && <span className="orb-subject">{subjects[target.parent]}</span>}
          {selected && <span className="orb-return"><ArrowLeft size={13}/> Back to Core</span>}
        </span>}
      </button>
    })}
    {!layout.compact && !reduced && !focused &&
      <button type="button" className="orb-pause" onClick={() => setPaused(!paused)}
        aria-label={paused ? 'Resume orbits' : 'Pause orbits'} title={paused ? 'Resume orbits' : 'Pause orbits'}>
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>}
  </section>
}
