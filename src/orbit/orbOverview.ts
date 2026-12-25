import * as THREE from 'three'
import type { OrbId } from '../navigation'

// Mineral hues are used on terrain only. Leave the landmark materials intact.
export const ORB_PIGMENTS: Record<OrbId, number> = {
  explore: 0x398edd,
  learn: 0x229773,
  create: 0xdc7339,
  technology: 0x7974c3,
}

// Use identical lighting at both detail levels so inspection preserves the palette.
export const worldFinish = `
  vec3 eye = normalize(vViewPosition);
  float lightness = dot(outgoingLight, vec3(.2126, .7152, .0722));
  vec3 lit = outgoingLight * (1. + .105 / (.17 + lightness));
  vec3 mineral = pigment * (lightness * 1.6 + .10);
  vec3 color = mix(lit, mineral, .35 * terrainWeight);
  outgoingLight = mix(vec3(lightness), color, .91) + vec3(.009,.012,.016);
  float horizon = 1. - clamp(dot(normalize(vNormal), eye), 0., 1.);
  vec3 rim = mix(vec3(.83,.88,.93), pigment, .48);
  outgoingLight += rim * (.035 * horizon + .21 * pow(horizon, 4.)) * terrainWeight;
  float edge = pow(1. - abs(dot(eye, normal)), 3.);
  outgoingLight += vec3(.83,.87,.91) * edge * (.06 + metalnessFactor * .43) * (1. - terrainWeight);
  // A broad, low-energy studio reflection gives the existing sculpted surfaces depth.
  vec3 studioLight = normalize(vec3(-.38,.54,.74));
  vec3 reflected = reflect(-studioLight, normalize(vNormal));
  float softSpecular = pow(max(dot(reflected, eye), 0.), 18.);
  outgoingLight += vec3(.052,.086,.11) * softSpecular * (.55 + .45 * terrainWeight);
  float mineralSheen = pow(max(dot(normalize(vNormal), studioLight), 0.), 5.);
  outgoingLight += pigment * (.018 * mineralSheen) * terrainWeight;
  // The transition portrait uses an orthographic camera and its own studio.
  if (!isOrthographic) {
    float inward = max(0., dot(normal.xy, coreLight.xy));
    outgoingLight += vec3(.026,.098,.16) * inward * (.25 + horizon*horizon);
    float air = smoothstep(.0, 1., -coreLight.z);
    outgoingLight = mix(outgoingLight, vec3(.53,.72,.84), .047 * air);
    outgoingLight *= 1. + coreLight.w;
    outgoingLight += max(coreLight.w, 0.) * vec3(.045,.11,.14) * (.25 + edge);
  }
  #include <opaque_fragment>
`

export function createOverviewMaterial(id: OrbId, coreLight: THREE.Vector4): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.22,
    roughness: 0.52,
  })
  material.customProgramCacheKey = () => 'orb-overview'
  material.onBeforeCompile = shader => {
    shader.uniforms.pigment = { value: new THREE.Color(ORB_PIGMENTS[id]) }
    shader.uniforms.coreLight = { value: coreLight }
    shader.vertexShader = 'attribute float _surface;\nvarying float vSurface;\n' + shader.vertexShader.replace(
      '#include <color_vertex>',
      '#include <color_vertex>\nvSurface = _surface;\n'
    )
    shader.fragmentShader = 'uniform vec3 pigment; uniform vec4 coreLight;\nvarying float vSurface;\n' + shader.fragmentShader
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
          float terrainWeight = ovTerrain;
          ${worldFinish}
        `
      )
  }
  return material
}
