import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, Atom, BookOpen, Box, Cpu, Pause, Play } from 'lucide-react'
import { menuItems, orbs, type OrbId } from '../navigation'
import { orbitLayout, orbitPoint } from './layout'
import './orbit.css'

const icons = { explore: Atom, learn: BookOpen, create: Box, technology: Cpu }
const parents = orbs.map(({ id }, index) => ({ id, parent: id, moon: false, index, count: orbs.length }))
const families = orbs.map(orb => {
  const moons = menuItems.filter(item => item.orb === orb.id)
  return { ...orb, moons: moons.map(({id}, index) =>
    ({ id, parent: orb.id, moon: true, index, count: moons.length })) }
})

function measureLayout() {
  return orbitLayout(innerWidth, innerHeight, matchMedia('(pointer: coarse)').matches)
}

export function useOrbitDashboard(focused: OrbId | null, reduced: boolean, tracking: boolean) {
  const [paused, setPaused] = useState(false)
  const [menu, setMenu] = useState(false)
  const [layout, setLayout] = useState(measureLayout)
  const motion = useRef({
    buttons: new Map<string, HTMLButtonElement>(),
    angle: 0, zoom: focused ? 1 : 0, selected: focused,
    hover: '', keyboard: false, returnTo: '', wake: undefined as (() => void) | undefined,
  }).current
  useEffect(() => {
    function resize() {
      setLayout(measureLayout())
    }
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])
  const family = families.find(orb => orb.id === focused)
  const targets = React.useMemo(() => family ? [...parents, ...family.moons] : parents, [family])
  return { motion, layout, targets, focused, menu, setMenu, reduced, paused, setPaused, tracking }
}

export type Dashboard = ReturnType<typeof useOrbitDashboard>
type Point = ReturnType<typeof orbitPoint>

export function positionButton(button: HTMLButtonElement, point: Point) {
  const transform = `translate3d(${point.x.toFixed(2)}px,${point.y.toFixed(2)}px,0) translate(-50%,-50%)`
  if (button.style.transform !== transform) button.style.transform = transform
  // Avoid relayout for subpixel scale changes as an orb travels in depth.
  const size = Math.round(point.size)+'px'
  if (button.style.width !== size) button.style.width = size
}

export function OrbitPath({ layout, focused, showFallbackCore }: { layout: Dashboard['layout']; focused: boolean; showFallbackCore: boolean }) {
  return <>
    <svg className="orb-path" aria-hidden="true" width={layout.rx*2} height={layout.ry*2}
      style={{ top: layout.centerY, transform: `translate(-50%, calc(-50% - ${focused ? 0 : layout.lift}px)) rotate(${focused ? 0 : layout.bank}rad)` }}>
      <defs>
        <linearGradient id="orbit-light" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#3975a8" stopOpacity=".35" />
          <stop offset=".5" stopColor="#ddfaff" stopOpacity=".6" />
          <stop offset="1" stopColor="white" />
        </linearGradient>
      </defs>
      <g transform={`translate(${layout.rx} ${layout.ry})`} fill="none" stroke="url(#orbit-light)">
        <ellipse rx={layout.rx} ry={focused ? layout.ry : layout.orbitY} strokeWidth="1.5" />
        <ellipse rx={layout.rx-6} ry={(focused ? layout.ry : layout.orbitY)-4} strokeDasharray="1 9" />
      </g>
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
  useLayoutEffect(() => {
    // Provides a complete stationary layout before WebGL starts, or if it fails.
    for (const target of targets) {
      const element = motion.buttons.get(target.id)
      if (!element) continue
      // Start transitions at the current pose, without a frame at the end pose.
      const zoom = reduced ? Number(!!focused) : motion.zoom
      positionButton(element, orbitPoint(layout, target, layout.compact ? 0 : motion.angle, focused ?? motion.selected, zoom))
      element.toggleAttribute('data-entering', target.moon && zoom < .94)
    }
    if (motion.returnTo) {
      motion.buttons.get(motion.returnTo)?.focus({ preventScroll: true })
      motion.returnTo = ''
    } else if (previous.current !== focused) {
      motion.buttons.get(focused ?? previous.current!)?.focus({preventScroll:true})
      previous.current = focused
    }
  }, [focused, layout, motion, targets, reduced])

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
    if (!focused || menu) return
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('dialog[open],.quark-panel:not([hidden])')) {
        onFocus(null)
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [focused, menu, onFocus])

  return <section className="orb-workspace" aria-label="ADVIS home workspace" inert={menu}>
    {targets.map(target => {
      const selected = focused === target.id
      const info = target.moon ? menuItems.find(item => item.id === target.id)! : families.find(orb => orb.id === target.id)!
      const Icon = 'icon' in info ? info.icon : icons[target.parent]
      const hidden = !!focused && !target.moon && !selected
      return <button key={target.id} type="button" data-orb={target.parent} data-target={target.id}
        className={`orb-target${target.moon ? ' orb-moon' : ''}${selected ? ' orb-selected' : ''}`}
        aria-label={selected ? 'Back to Core' : info.label}
        aria-expanded={target.moon ? undefined : selected}
        disabled={hidden} aria-hidden={hidden}
        ref={node => {
          if (node) motion.buttons.set(target.id,node)
          else motion.buttons.delete(target.id)
        }}
        onPointerEnter={() => { motion.hover = target.id; motion.wake?.() }}
        onPointerLeave={() => { if (motion.hover === target.id) motion.hover = ''; motion.wake?.() }}
        onFocus={event => { motion.keyboard = event.currentTarget.matches(':focus-visible'); motion.wake?.() }}
        onBlur={() => { motion.keyboard = false; motion.wake?.() }}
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
        <span className="orb-caption">{info.label}
          {selected && <span className="orb-return"><ArrowLeft size={13}/> Back to Core</span>}
        </span>
      </button>
    })}
    {!layout.compact && !reduced && !focused &&
      <button type="button" className="orb-pause" onClick={() => setPaused(!paused)}
        aria-label={paused ? 'Resume orbits' : 'Pause orbits'} title={paused ? 'Resume orbits' : 'Pause orbits'}>
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>}
  </section>
}
