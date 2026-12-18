import { useEffect, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Hud, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import { orbs } from '../navigation'
import { CoreTransfer } from './CoreTransfer'
import { entranceProgress } from './dashboardEntrance'
import { moonPortrait } from './moonPortrait'
import { focusProgress, type Pose } from './layout'
import { placeDashboard, type Dashboard } from './OrbitDashboard'
import { disposeOrb, loadOrb } from './orbModel'

function Bodies({ dashboard }: { dashboard: Dashboard }) {
  const { motion, targets, layout, focused, reduced, menu, paused, tracking } = dashboard
  const [models] = useState(() => new Map<string, THREE.Group>())
  const invalidate = useThree(state => state.invalidate)
  const gl = useThree(state => state.gl)
  const layer = useRef<THREE.Group>(null)
  const pending = useRef(new Set<string>())
  const lastPose = useRef({ angle: NaN, zoom: NaN, layout, targets, count: 0, entering: false })
  const poses = useRef(new Map<string, Pose>())
  const overview = useRef(new Map<string, boolean>())
  const active = useRef(new Set<string>())
  const { guide, arrived } = dashboard
  useEffect(() => {
    lastPose.current.angle = NaN
    invalidate()
  }, [guide, arrived, invalidate])

  useEffect(() => {
    motion.wake = () => invalidate()
    motion.portrait = id => moonPortrait(gl, models.get(id))
    return () => { motion.wake = undefined; motion.portrait = undefined }
  }, [motion, invalidate, models, gl])

  useEffect(() => {
    const parent = layer.current!
    lastPose.current.angle = NaN
    invalidate()
    // Keep the small, bounded set of visited moons until leaving the dashboard.
    // Changing focus mid-load must not restart work on other models.
    for (const [id, model] of models) {
      model.visible = false
      if (!targets.some(target => target.id === id)) model.userData.pose(0,false,false,false,reduced)
    }
    for (const target of targets) {
      const id = target.id
      if (models.has(id) || pending.current.has(id)) continue
      pending.current.add(id)
      loadOrb(target.parent, target.moon ? id : undefined).then(model => {
        if (layer.current !== parent) { disposeOrb(model); return }
        model.visible = false
        models.set(id, model)
        parent.add(model)
        invalidate()
      }).catch(error => console.warn('Using button icon for', id, error))
        .finally(() => pending.current.delete(id))
    }
  }, [models, targets, invalidate])

  useEffect(() => () => {
    models.forEach(disposeOrb)
    models.clear()
  }, [models])

  useFrame((_, delta) => {
    const still = layout.compact || reduced
    const step = Math.min(delta,.05)
    const home = !focused && !motion.zoom && !motion.landing
    if (!guide && !still && home && !motion.hover && !motion.keyboard && !tracking && !paused && !menu && !document.hidden) {
      motion.angle += step * Math.PI / 90
    }
    if (focused) motion.selected = focused
    motion.zoom = reduced ? Number(!!focused)
      : THREE.MathUtils.clamp(motion.zoom + (focused ? 1 : -1)*Math.min(delta,.12)/.80,0,1)

    // Hover and focus levels. Only the home view reacts; a settled focused view stays still.
    const live = !focused && !menu
    const settle = reduced || (!!focused && motion.zoom === 1)
    const ease = (value: number, goal: number, lambda: number) => settle || Math.abs(goal - value) < .004
      ? goal : THREE.MathUtils.damp(value, goal, lambda, step)
    const grace = motion.grace
    const entering = !!motion.entrance
    let moved = entering || lastPose.current.entering
    lastPose.current.entering = entering
    active.current.clear()
    for (const target of targets) {
      if (motion.hover === target.id || (motion.keyboard && motion.buttons.get(target.id) === document.activeElement)) {
        active.current.add(target.id)
        if (live) grace[target.parent] = .35
      }
    }
    const hotMax = {} as Record<string, number>
    for (const target of targets) {
      if (!target.moon) continue
      const before = motion.hot[target.id] ?? 0
      const hot = ease(before, live && active.current.has(target.id) ? 1 : 0, 9)
      motion.hot[target.id] = hot
      hotMax[target.parent] = Math.max(hotMax[target.parent] ?? 0, hot)
      if (hot !== before) moved = true
    }
    const drifting = !guide && home && !tracking && !paused && !menu && !document.hidden && !still
    for (const { id } of orbs) {
      const before = motion.open[id]
      motion.grace[id] = Math.max(0, grace[id] - (live ? step : grace[id]))
      // Pausing holds both the angular position and the current track radius.
      if (paused && home) continue
      motion.open[id] = ease(before, grace[id] > 0 ? 1 : 0, 4.5)
      if (motion.open[id] !== before || grace[id] > 0) moved = true
      if (drifting) {
        // Hovering slows a family; pointing at one of its moons holds it still.
        motion.time[id] += step * (1 - .7*motion.open[id]) * (1 - (hotMax[id] ?? 0))
        moved = true
      }
    }

    const orbiting = !focused && !paused && !menu && !tracking && !document.hidden
    let travelling = moved
    for (const target of targets) {
      const model = models.get(target.id)
      if (!model) continue
      const light = model.userData.coreLight as THREE.Vector4
      const goal = !guide ? 0 : guide.parent !== target.parent ? -.13 :
        target.id === guide.parent ? .42 : arrived && target.id === guide.moon ? 1 : 0
      const intensity = reduced || paused ? goal : ease(light.w, goal, 7)
      if (light.w !== intensity) {
        light.w = intensity
        moved = travelling = true
      }
      const pointed = active.current.has(target.id) && !menu
      let visible = !focused || focused === target.id
      if (target.moon) {
        // Only an inspected moon, or a moon of the focused family, runs its demo.
        visible = pointed || (focused === target.parent && motion.zoom > .9)
        // Tiny home moons use the overview mesh; inspected, expanded or focused ones the full model.
        const tiny = !((motion.hot[target.id] ?? 0) > .02 || motion.open[target.parent] > .3 || focused === target.parent)
        if (overview.current.get(target.id) !== tiny) {
          overview.current.set(target.id, tiny)
          model.userData.setOverview?.(tiny)
        }
      }
      if (model.userData.pose(delta, visible, pointed, target.moon ? false : orbiting, reduced)) travelling = true
    }
    if (travelling) invalidate()
    const last = lastPose.current
    if (!moved && last.angle === motion.angle && last.zoom === motion.zoom && last.layout === layout &&
        last.targets === targets && last.count === models.size) return
    last.angle = motion.angle
    last.zoom = motion.zoom
    last.layout = layout
    last.targets = targets
    last.count = models.size
    const zoom = focusProgress(motion.zoom)
    placeDashboard(dashboard, still ? 0 : motion.angle, zoom, poses.current)
    for (const target of targets) {
      const button = motion.buttons.get(target.id)
      const model = models.get(target.id)
      const point = poses.current.get(target.id)!
      if (button && model && !button.hasAttribute('data-loaded')) button.setAttribute('data-loaded','')
      if (!model) continue
      model.visible = point.size > 1
      // View-space direction to the Core and signed depth, shared by both LODs.
      const dy = point.y + layout.height/2 - layout.centerY
      const falloff = (1 - zoom) / Math.max(layout.coreRadius, Math.hypot(point.x, dy))
      const light = model.userData.coreLight as THREE.Vector4
      light.set(-point.x*falloff, dy*falloff, point.z/(layout.distance*.29), light.w)
      // Undo the shared projection for WebGL. The native buttons use the
      // screen coordinates directly, including during a zoom or resize.
      model.position.set(point.x/point.scale, -point.y/point.scale, point.z)
      const magnification = target.moon && !reduced && !paused ? 1 + .12*Math.max(0, light.w) : 1
      model.scale.setScalar(magnification*point.size/(2*point.scale))
      model.rotation.y = -point.x/layout.distance * .48 - (1 - (point.deployment ?? 1)) * .24
      model.rotation.x = -point.y/layout.distance * .48
    }
  })
  return <group ref={layer} dispose={null}/>
}

// The navigation camera shares the canvas without moving the inspection camera.
export function OrbitScene({ dashboard }: { dashboard: Dashboard }) {
  const { distance, height } = dashboard.layout
  const fov = THREE.MathUtils.radToDeg(2*Math.atan(height/(2*distance)))
  return <Hud>
    <PerspectiveCamera makeDefault position={[0,0,distance]} fov={fov} near={1} far={distance*2}/>
    <hemisphereLight args={['#eaf5ff', '#829ac3', 1.22]} />
    <directionalLight position={[-5, 7, 4]} color="#fff2de" intensity={3.35} />
    <directionalLight position={[3, 2, -4]} color="#a4deff" intensity={1.85} />
    <Bodies dashboard={dashboard}/>
    <CoreTransfer dashboard={dashboard}/>
  </Hud>
}

export function CoreFrame({ dashboard, children }: { dashboard: Dashboard | null; children: React.ReactNode }) {
  const core = useRef<THREE.Group>(null)
  useFrame(({size}) => {
    if (!core.current) return
    const raw = dashboard?.reduced ? Number(!!dashboard.focused) : dashboard?.motion.zoom ?? 0
    const remaining = 1 - THREE.MathUtils.smootherstep(raw,.12,.52)
    const scale = dashboard ? remaining * (1 + .055*Math.sin(Math.PI*Math.min(1,raw/.24))) * dashboard.layout.coreRadius / (size.height*.185) : 1
    const entrance = dashboard?.motion.entrance
    const blend = entrance ? 1 - THREE.MathUtils.smootherstep(entranceProgress(entrance), 0, .32) : 0
    const radius = entrance ? 1 + (entrance.scale - 1)*blend : 1
    const offset = entrance ? entrance.offset * blend : 0
    core.current.visible = scale > .01
    core.current.scale.setScalar(Math.max(.001,scale * radius))
    core.current.position.y = dashboard ? (size.height/2-dashboard.layout.centerY-offset)*12.426/size.height : 0
  })
  return <group ref={core}>{children}</group>
}
