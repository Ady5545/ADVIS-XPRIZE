import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { worldMotion } from './worldMotion'
import type { OrbId } from '../navigation'

// Simulate broad studio reflectors on polished parts without a per-world
// environment capture. The atmosphere uses the unperturbed planetary silhouette.
export function finishWorld(scene: THREE.Group, id: OrbId) {
  const glow = { explore: 0x58bbff, learn: 0x71eacf, create: 0xff7032, technology: 0x72eaff }
  scene.traverse(mesh => {
    if (!(mesh instanceof THREE.Mesh)) return
    const material = mesh.material as THREE.MeshStandardMaterial
    const terrain = material.name === 'terrain'
    material.customProgramCacheKey = () => terrain ? 'world-rock' : 'world-studio'
    material.onBeforeCompile = shader => {
      shader.uniforms.limb = { value: new THREE.Color(glow[id]) }
      shader.fragmentShader = 'uniform vec3 limb;\n' + shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        (terrain ? `
          vec3 eye = normalize(vViewPosition);
          float horizon = 1.0 - clamp(dot(normalize(vNormal), eye), 0.0, 1.0);
          outgoingLight += limb * (0.09 * horizon + 0.62 * pow(horizon, 4.0));
          float sea = smoothstep(.11,.31,diffuseColor.b-diffuseColor.r);
          float gleam = max(0., dot(reflect(-eye,normal), normalize(vec3(-.45,.75,.48))));
          outgoingLight += vec3(.48,.78,1.) * sea * pow(gleam, 50.);
          float hot = smoothstep(.7,.99,diffuseColor.r) * (1.-smoothstep(.04,.14,diffuseColor.b));
          outgoingLight += hot * diffuseColor.rgb * .95;
        ` : `
          vec3 reflection = reflect(-normalize(vViewPosition),normal);
          float band = 1. - smoothstep(.015,.15,abs(reflection.y-.42));
          float edge = pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
          outgoingLight += (band*.42 + edge*.58) * (metalnessFactor+.065) * vec3(.76,.91,1.);
          vec3 tint = diffuseColor.rgb;
          float amber = smoothstep(.8,1.,tint.r)*smoothstep(.45,.65,tint.g)*(1.-smoothstep(.18,.36,tint.b));
          float led = smoothstep(.49,.68,min(tint.b,tint.g)) * (1.-smoothstep(.06,.19,tint.r));
          outgoingLight += tint * (amber*.95 + led*.74);
        `) + '\n#include <opaque_fragment>'
      )
    }
  })
}

// The export keeps the landmark's moving assembly separate from the batched scenery.
export async function loadOrb(id: OrbId, moon?: string) {
  const file = moon ? 'moons/' + moon : id === 'technology' ? 'technology-orb' : id
  const { scene } = await new GLTFLoader().loadAsync(import.meta.env.BASE_URL + 'models/solar/' + file + '.glb')
  finishWorld(scene, id)
  const group = new THREE.Group()
  group.userData.pose = worldMotion(scene, moon ?? id, !!moon)
  scene.rotation.x = .245
  scene.rotation.y = id === 'explore' ? -.13 : -.085
  scene.scale.setScalar(id === 'create' && !moon ? .904 : .95)
  group.add(scene)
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
