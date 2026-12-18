import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createOverviewMaterial, ORB_PIGMENTS, worldFinish } from './orbOverview'
import { worldMotion } from './worldMotion'
import type { OrbId } from '../navigation'

export function finishWorld(scene: THREE.Group, id: OrbId, coreLight = new THREE.Vector4(0,0,0,0)) {
  scene.traverse(mesh => {
    if (!(mesh instanceof THREE.Mesh)) return
    const material = mesh.material as THREE.MeshStandardMaterial
    const terrain = material.name === 'terrain'
    if (terrain) material.normalScale.setScalar(.68)
    material.customProgramCacheKey = () => terrain ? 'orb-surface' : 'orb-structure'
    material.onBeforeCompile = shader => {
      shader.uniforms.pigment = { value: new THREE.Color(ORB_PIGMENTS[id]) }
      shader.uniforms.coreLight = { value: coreLight }
      shader.fragmentShader = 'uniform vec3 pigment; uniform vec4 coreLight;\n' + shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
          float terrainWeight = ${terrain ? '1.' : '0.'};
          ${worldFinish}
        `
      )
    }
  })
}

// The export keeps the landmark's moving assembly separate from the batched scenery.
export async function loadOrb(id: OrbId, moon?: string) {
  const file = moon ? 'moons/' + moon : id === 'technology' ? 'technology-orb' : id
  const { scene, scenes } = await new GLTFLoader().loadAsync(import.meta.env.BASE_URL + 'models/solar/' + file + '.glb')
  const coreLight = new THREE.Vector4(0,0,0,0)
  finishWorld(scene, id, coreLight)
  const group = new THREE.Group()
  group.userData.coreLight = coreLight
  scene.rotation.x = .245
  scene.rotation.y = id === 'explore' ? -.13 : -.085
  scene.scale.setScalar(id === 'create' && !moon ? .904 : .95)
  group.add(scene)
  const overview = scenes[1]?.getObjectByName('moon-overview')
  if (moon && overview instanceof THREE.Mesh) {
    overview.material.dispose()
    overview.material = createOverviewMaterial(id, coreLight)
    overview.visible = false
    overview.rotation.copy(scene.rotation)
    overview.scale.copy(scene.scale)
    group.add(overview)
    let isOverview = false
    group.userData.setOverview = (next: boolean) => {
      if (next === isOverview) return
      isOverview = next
      scene.visible = !next
      overview.visible = next
    }
  }
  group.userData.pose = worldMotion(scene, moon ?? id, !!moon)
  return group
}

export function disposeOrb(group: THREE.Group) {
  group.traverse(mesh => {
    if (mesh instanceof THREE.Mesh) {
      mesh.geometry.dispose()
      for (const texture of [mesh.material.map, mesh.material.normalMap]) {
        texture?.dispose()
        texture?.source.data?.close?.()
      }
      mesh.material.dispose()
    }
  })
}
