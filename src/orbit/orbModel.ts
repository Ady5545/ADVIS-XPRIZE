import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { OrbId } from '../navigation'

const joints = {
  explore: 'scope', learn: 'door', create: 'hoist', technology: 'grip',
}

// The export keeps the landmark's moving assembly separate from the batched scenery.
export async function loadOrb(id: OrbId, moon?: string) {
  const file = moon ? 'moons/' + moon : id === 'technology' ? 'technology-orb' : id
  const { scene } = await new GLTFLoader().loadAsync(import.meta.env.BASE_URL + 'models/solar/' + file + '.glb')
  const group = new THREE.Group()
  scene.rotation.x = .245
  scene.rotation.y = id === 'explore' ? -.13 : -.085
  scene.scale.setScalar(.95)
  group.add(scene)
  const part = !moon && scene.getObjectByName(joints[id])
  if (part) {
    const pivot = new THREE.Group()
    if (id === 'learn') pivot.position.set(-.102, .412, .235)
    scene.add(pivot)
    pivot.attach(part)
    let progress = 0
    group.userData.pose = (hovered: boolean, delta: number, reduced: boolean) => {
      const goal = hovered && !reduced ? 1 : 0
      if (progress === goal) return false
      progress = THREE.MathUtils.damp(progress, goal, 8, Math.min(delta, .05))
      if (Math.abs(progress - goal) < .002) progress = goal
      if (id === 'explore') pivot.rotation.y = .4 * progress
      if (id === 'learn') pivot.rotation.y = -1.27 * progress
      if (id === 'create') pivot.position.y = .062 * progress
      if (id === 'technology') pivot.position.y = -.029 * progress
      return progress !== goal
    }
  }
  return group
}

export function disposeOrb(group: THREE.Group) {
  group.traverse(mesh => {
    if (mesh instanceof THREE.Mesh) {
      mesh.geometry.dispose()
      mesh.material.map?.dispose()
      mesh.material.map?.source.data?.close?.()
      mesh.material.dispose()
    }
  })
}
