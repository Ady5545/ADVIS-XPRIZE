import * as THREE from 'three'
import type { OrbId } from '../navigation'

export const ORB_EDGE_COLORS: Record<OrbId, number> = {
  explore: 0x8edaff,
  learn: 0xa0e1df,
  create: 0xe5d6bd,
  technology: 0x8ac8fc,
}

export function createOverviewMaterial(id: OrbId): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.22,
    roughness: 0.52,
  })
  material.customProgramCacheKey = () => 'orb-overview'
  material.onBeforeCompile = shader => {
    shader.uniforms.limb = { value: new THREE.Color(ORB_EDGE_COLORS[id]) }
    shader.vertexShader = 'attribute float _surface;\nvarying float vSurface;\n' + shader.vertexShader.replace(
      '#include <color_vertex>',
      '#include <color_vertex>\nvSurface = _surface;\n'
    )
    shader.fragmentShader = 'uniform vec3 limb;\nvarying float vSurface;\n' + shader.fragmentShader
      .replace(
        '#include <roughnessmap_fragment>',
        `
          #include <roughnessmap_fragment>
          float ovTerrain = step(vSurface, 0.25);
          float ovAlloy = step(0.75, vSurface);
          roughnessFactor = mix(mix(0.71, 0.34, ovAlloy), 0.78, ovTerrain);
        `
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `
          #include <metalnessmap_fragment>
          metalnessFactor = mix(0.045, 0.38, ovAlloy) * (1.0 - ovTerrain);
        `
      )
      .replace(
        '#include <opaque_fragment>',
        `
          vec3 eye = normalize(vViewPosition);
          float lightness = dot(outgoingLight, vec3(.2126, .7152, .0722));
          vec3 steel = mix(vec3(.36,.63,.86), vec3(.87,.95,1.), smoothstep(.05,.66,lightness));
          float value = lightness + .21 * lightness / (.2 + lightness);
          vec3 surface = steel * value + vec3(.008,.023,.041);
          outgoingLight = mix(surface, outgoingLight, mix(.36, .27, ovTerrain));
          float horizon = 1. - clamp(dot(normalize(vNormal), eye), 0., 1.);
          float edgeGlow = pow(1. - abs(dot(eye, normal)), 3.);
          vec3 terrainRim = limb * (.04 * horizon + .38 * pow(horizon, 4.));
          vec3 structRim = vec3(.68, .85, 1.) * edgeGlow * (.08 + metalnessFactor * .54);
          outgoingLight += mix(structRim, terrainRim, ovTerrain);
          #include <opaque_fragment>
        `
      )
  }
  return material
}
