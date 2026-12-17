import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createOverviewMaterial, ORB_EDGE_COLORS } from './orbOverview'
import { worldMotion } from './worldMotion'
import type { OrbId } from '../navigation'

// Grade the lit surfaces in linear space. A shared graphite-to-ice range
// preserves relief at navigation scale, with a little of each material's hue.
export function finishWorld(scene: THREE.Group, id: OrbId) {
  scene.traverse(mesh => {
    if (!(mesh instanceof THREE.Mesh)) return
    const material = mesh.material as THREE.MeshStandardMaterial
    const terrain = material.name === 'terrain'
    if (terrain) material.normalScale.setScalar(.68)
    material.customProgramCacheKey = () => terrain ? 'orb-surface' : 'orb-structure'
    material.onBeforeCompile = shader => {
      shader.uniforms.limb = { value: new THREE.Color(ORB_EDGE_COLORS[id]) }
      shader.fragmentShader = 'uniform vec3 limb;\n' + shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
          vec3 eye = normalize(vViewPosition);
          float lightness = dot(outgoingLight, vec3(.2126, .7152, .0722));
          vec3 steel = mix(vec3(.36,.63,.86), vec3(.87,.95,1.), smoothstep(.05,.66,lightness));
          float value = lightness + .21 * lightness / (.2 + lightness);
          vec3 surface = steel * value + vec3(.008,.023,.041);
          outgoingLight = mix(surface, outgoingLight, ${terrain ? '.27' : '.36'});
          ${terrain ? `
            float horizon = 1. - clamp(dot(normalize(vNormal),eye),0.,1.);
            outgoingLight += limb * (.04 * horizon + .38 * pow(horizon,4.));
          ` : `
            float edge = pow(1.-abs(dot(eye,normal)),3.);
            outgoingLight += vec3(.68,.85,1.) * edge * (.08 + metalnessFactor * .54);
          `}
          #include <opaque_fragment>
        `
      )
    }
  })
}

// The export keeps the landmark's moving assembly separate from the batched scenery.
export async function loadOrb(id: OrbId, moon?: string) {
  const file = moon ? 'moons/' + moon : id === 'technology' ? 'technology-orb' : id
  const { scene, scenes } = await new GLTFLoader().loadAsync(import.meta.env.BASE_URL + 'models/solar/' + file + '.glb')
  finishWorld(scene, id)
  const group = new THREE.Group()
  scene.rotation.x = .245
  scene.rotation.y = id === 'explore' ? -.13 : -.085
  scene.scale.setScalar(id === 'create' && !moon ? .904 : .95)
  group.add(scene)
  const overview = scenes[1]?.getObjectByName('moon-overview')
  if (moon && overview instanceof THREE.Mesh) {
    overview.material.dispose()
    overview.material = createOverviewMaterial(id)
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
