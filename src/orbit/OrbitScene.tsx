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
  useEffect(() => {
    let cancelled = false
    const parent = layer.current!
    invalidate()
    for (const target of targets) {
      if (models.has(target.id)) continue
      loadOrb(target.parent, target.moon ? target.id : undefined).then(model => {
        if (cancelled) { disposeOrb(model); return }
        model.visible = false
        models.set(target.id, model)
        parent.add(model)
        invalidate()
      }).catch(error => console.warn('Using button icon for', target.id, error))
    }
    return () => {
      cancelled = true
      for (const target of targets) {
        const model = models.get(target.id)
        if (!target.moon || !model) continue
        parent.remove(model)
        models.delete(target.id)
        disposeOrb(model)
      }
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
