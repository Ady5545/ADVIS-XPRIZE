import { useEffect, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Hud, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import { orbitPoint } from './layout'
import { positionButton, type Dashboard } from './OrbitDashboard'
import { disposeOrb, loadOrb } from './orbModel'

function Bodies({ dashboard }: { dashboard: Dashboard }) {
  const { motion, targets, layout, focused, reduced, menu, paused, tracking } = dashboard
  const [models] = useState(() => new Map<string, THREE.Group>())
  const invalidate = useThree(state => state.invalidate)
  const layer = useRef<THREE.Group>(null)
  const pending = useRef(new Set<string>())
  const lastPose = useRef({ angle: NaN, zoom: NaN, layout, targets, count: 0 })

  useEffect(() => {
    motion.wake = () => invalidate()
    return () => { motion.wake = undefined }
  }, [motion, invalidate])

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
    if (layout.compact || reduced) motion.angle = 0
    else if (!focused && !motion.zoom && !motion.hover && !motion.keyboard && !tracking && !paused && !menu && !document.hidden) {
      motion.angle += Math.min(delta,.05) * Math.PI / 90
    }
    if (focused) motion.selected = focused
    motion.zoom = reduced ? Number(!!focused)
      : THREE.MathUtils.clamp(motion.zoom + (focused ? 1 : -1)*Math.min(delta,.05)/.62,0,1)
    const orbiting = !focused && !paused && !menu && !tracking && !document.hidden
    let travelling = false
    for (const target of targets) {
      const model = models.get(target.id)
      if (!model) continue
      const visible = target.moon ? motion.zoom > .9 : !focused || focused === target.id
      const pointed = motion.hover === target.id || (motion.keyboard && motion.buttons.get(target.id) === document.activeElement)
      if (model.userData.pose(delta, visible, pointed && !menu, orbiting, reduced)) travelling = true
    }
    if (travelling) invalidate()
    const last = lastPose.current
    if (last.angle === motion.angle && last.zoom === motion.zoom && last.layout === layout &&
        last.targets === targets && last.count === models.size) return
    last.angle = motion.angle
    last.zoom = motion.zoom
    last.layout = layout
    last.targets = targets
    last.count = models.size
    const zoom = THREE.MathUtils.smootherstep(motion.zoom,0,1)
    for (const target of targets) {
      const button = motion.buttons.get(target.id)
      const model = models.get(target.id)
      const point = orbitPoint(layout,target,motion.angle,motion.selected,zoom)
      if (button) {
        positionButton(button,point)
        // Keep captions and hit areas apart while the moons emerge.
        button.toggleAttribute('data-entering', target.moon ? zoom < .94 : !focused && zoom > .16)
        if (model && !button.hasAttribute('data-loaded')) button.setAttribute('data-loaded','')
      }
      if (!model) continue
      model.visible = point.size > 1
      // Undo the shared projection for WebGL. The native buttons use the
      // screen coordinates directly, including during a zoom or resize.
      model.position.set(point.x/point.scale, -point.y/point.scale, point.z)
      model.scale.setScalar(point.size/(2*point.scale))
      model.rotation.y = -point.x/layout.distance * .48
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
    <hemisphereLight args={['#eaf5ff', '#7894c2', 1.3]} />
    <directionalLight position={[-4, 7, 5]} color="#fff0d9" intensity={3.15} />
    <directionalLight position={[3, 2, -4]} color="#88dfff" intensity={2.2} />
    <Bodies dashboard={dashboard}/>
  </Hud>
}

export function CoreFrame({ dashboard, children }: { dashboard: Dashboard | null; children: React.ReactNode }) {
  const core = useRef<THREE.Group>(null)
  useFrame(({size},dt) => {
    if (!core.current) return
    const target = !dashboard ? 1 : dashboard.focused ? 0 : dashboard.layout.coreRadius / (size.height*.185)
    const scale = !dashboard || dashboard.reduced ? target : THREE.MathUtils.damp(core.current.scale.x,target,10,dt)
    core.current.visible = scale > .01
    core.current.scale.setScalar(Math.max(.001,scale))
    core.current.position.y = dashboard ? (size.height/2-dashboard.layout.centerY)*12.426/size.height : 0
  })
  return <group ref={core}>{children}</group>
}
