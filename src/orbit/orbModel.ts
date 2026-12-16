import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { OrbId } from '../navigation'

// Match the four Sculta previews. Glass uses view-space normals, so the light
// stays in the same place as an orb moves across the dashboard.
export const palettes = {
  explore: ['#071947', '#1477ff', '#56faff'],
  learn: ['#012e31', '#00ad83', '#73ffe2'],
  create: ['#562009', '#f88914', '#fff185'],
  technology: ['#210a51', '#893dff', '#f2a0ff'],
} satisfies Record<OrbId, string[]>

function glass(id: OrbId, front: boolean) {
  const [deep, body, rim] = palettes[id].map(hex => new THREE.Color(hex).convertLinearToSRGB())
  return new THREE.ShaderMaterial({
    uniforms: { deep: { value: deep }, body: { value: body }, rim: { value: rim } },
    transparent: front, depthWrite: !front, side: front ? THREE.FrontSide : THREE.BackSide,
    vertexShader: `
      varying vec3 n;
      varying vec3 eye;
      void main(){
        n = normalMatrix * normal;
        eye = -(modelViewMatrix * vec4(position,1.)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      uniform vec3 deep, body, rim;
      varying vec3 n;
      varying vec3 eye;
      void main(){
        vec3 view = normalize(eye);
        vec3 normal = normalize(n);
        vec3 right = normalize(cross(vec3(0.,1.,0.),view));
        vec3 a = vec3(dot(normal,right),dot(normal,cross(view,right)),dot(normal,view));
        float edge = pow(1.-abs(a.z),2.);
        float arc = exp(-abs(length(a.xy-vec2(.12,-.23))-1.04)*52.)*smoothstep(.2,.82,a.y);
        float highlight = exp(-length((a.xy-vec2(-.33,.69))*vec2(5.,12.)));
        vec3 color = mix(deep,body,smoothstep(.28,1.,length(a.xy)));
        color = mix(color,rim,.60*smoothstep(.35,.96,-a.y)+.52*smoothstep(.65,.98,a.y));
        color += rim*edge*.6;
        gl_FragColor = ${front ? 'vec4(.86,.99,1.,min(1.,.02+.65*edge+highlight+.54*arc))' : 'vec4(color,1.)'};
      }`,
  })
}

// Bake the static symbol pieces (including Sculta's reused nodes) into one
// vertex-coloured mesh. Retain only the two glass surfaces and the symbol.
export async function loadOrb(id: OrbId, moon?: string) {
  const file = moon ? 'moons/' + moon : id === 'technology' ? 'technology-orb' : id
  const { scene } = await new GLTFLoader().loadAsync(import.meta.env.BASE_URL + 'models/solar/' + file + '.glb')
  const shell = scene.getObjectByName('glass') as THREE.Mesh
  const pieces: THREE.BufferGeometry[] = []
  scene.updateMatrixWorld()
  scene.traverse(mesh => {
    if (!(mesh instanceof THREE.Mesh) || mesh === shell) return
    const geom = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
    const color = new THREE.Color(palettes[id][2])
    if (mesh.name === 'pivot') color.set('#061939')
    else if (!['accent','ticks','line','south','die','rim'].includes(mesh.material.name)) color.set('#f5ffff')
    const colors = new Float32Array(geom.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i)
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    pieces.push(geom)
  })
  const symbol = mergeGeometries(pieces)
  // The exported glass is a unit sphere. At dashboard sizes a smooth
  // 36-segment shell has <0.5px silhouette error, even at maximum zoom.
  const globe = new THREE.SphereGeometry(1, moon ? 24 : 36, moon ? 16 : 24).applyMatrix4(shell.matrixWorld)
  pieces.forEach(piece => piece.dispose())
  disposeOrb(scene)
  const group = new THREE.Group()
  group.add(new THREE.Mesh(globe, glass(id,false)), new THREE.Mesh(globe, glass(id,true)))
  group.add(new THREE.Mesh(symbol, new THREE.MeshBasicMaterial({ vertexColors:true })))
  return group
}

export function disposeOrb(group: THREE.Group) {
  group.traverse(mesh => {
    if (mesh instanceof THREE.Mesh) {
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
  })
}
