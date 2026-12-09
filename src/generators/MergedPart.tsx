import * as React from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { getSharedRoundedBoxGeometry } from './SharedRoundedBox';

/**
 * Draw-call-efficient rendering of static (or rigidly moving) engineering parts.
 *
 * A part that used to be hundreds of <mesh> children, each with its own material, is
 * baked once into a single BufferGeometry. Per-primitive colour is stored in the vertex
 * `color` attribute and per-primitive metalness / roughness / clearcoat in a small `aMat`
 * attribute that a patched MeshPhysicalMaterial reads, so the shading is identical to
 * one material per primitive while the GPU sees one draw call per part.
 *
 * Materials depend only on the four interaction flags, so they are shared module-wide
 * (at most 16 instances ever exist) and are intentionally never disposed.
 * Geometries are owned by the component that builds them and disposed on unmount.
 */

export interface PartMat {
  color: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
}

/** Same defaults as the per-mesh material this replaces. */
export const pm = (color: string, metalness = 0.78, roughness = 0.30, clearcoat = 0.16): PartMat => ({
  color, metalness, roughness, clearcoat,
});

export type V3 = [number, number, number];

export interface PartRenderState {
  isHovered?: boolean;
  isSelected?: boolean;
  xrayEnabled?: boolean;
  blueprintEnabled?: boolean;
}

interface Chunk {
  start: number;
  count: number;
  box: THREE.Box3;
}

export interface MergedPartData {
  geometry: THREE.BufferGeometry;
  chunks: Chunk[];
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _c = new THREE.Color();

export class PartBuilder {
  private parts: THREE.BufferGeometry[] = [];
  private chunks: Chunk[] = [];
  private stack: THREE.Matrix4[] = [new THREE.Matrix4()];
  private vertexCount = 0;

  /** Nest a local transform (position / XYZ euler rotation) for everything added inside `fn`. */
  group(position: V3 | undefined, rotation: V3 | undefined, fn: () => void) {
    const local = new THREE.Matrix4().compose(
      _p.set(...(position ?? [0, 0, 0])),
      _q.setFromEuler(_e.set(...(rotation ?? [0, 0, 0]))),
      _s.set(1, 1, 1),
    );
    this.stack.push(this.stack[this.stack.length - 1].clone().multiply(local));
    fn();
    this.stack.pop();
  }

  add(geometry: THREE.BufferGeometry, mat: PartMat, position?: V3, rotation?: V3, scale?: V3) {
    let g = geometry;
    if (g.index) {
      const flat = g.toNonIndexed();
      g.dispose();
      g = flat;
    }
    for (const name of Object.keys(g.attributes)) {
      if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
    }
    _m.compose(
      _p.set(...(position ?? [0, 0, 0])),
      _q.setFromEuler(_e.set(...(rotation ?? [0, 0, 0]))),
      _s.set(...(scale ?? [1, 1, 1])),
    );
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(this.stack[this.stack.length - 1], _m));
    const n = g.attributes.position.count;
    _c.set(mat.color);
    const color = new Float32Array(n * 3);
    const mr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      color[i * 3] = _c.r; color[i * 3 + 1] = _c.g; color[i * 3 + 2] = _c.b;
      mr[i * 3] = mat.metalness; mr[i * 3 + 1] = mat.roughness; mr[i * 3 + 2] = mat.clearcoat;
    }
    g.setAttribute('color', new THREE.BufferAttribute(color, 3));
    g.setAttribute('aMat', new THREE.BufferAttribute(mr, 3));
    g.computeBoundingBox();
    this.chunks.push({ start: this.vertexCount, count: n, box: g.boundingBox!.clone() });
    this.vertexCount += n;
    this.parts.push(g);
  }

  cyl(args: [number, number, number, number, number?, boolean?], mat: PartMat, position?: V3, rotation?: V3) {
    this.add(new THREE.CylinderGeometry(...args), mat, position, rotation);
  }

  box(args: V3, mat: PartMat, position?: V3, rotation?: V3) {
    this.add(new THREE.BoxGeometry(...args), mat, position, rotation);
  }

  tor(args: [number, number, number, number], mat: PartMat, position?: V3, rotation?: V3) {
    this.add(new THREE.TorusGeometry(...args), mat, position, rotation);
  }

  sph(args: [number, number, number], mat: PartMat, position?: V3, rotation?: V3, scale?: V3) {
    this.add(new THREE.SphereGeometry(...args), mat, position, rotation, scale);
  }

  tube(curve: THREE.Curve<THREE.Vector3>, segments: number, radius: number, radial: number, closed: boolean, mat: PartMat) {
    this.add(new THREE.TubeGeometry(curve, segments, radius, radial, closed), mat);
  }

  /** Same geometry (and cache) as <RoundedBox>; the cached instance is cloned, never mutated. */
  rbox(args: V3, radius: number, smoothness: number, mat: PartMat, position?: V3, rotation?: V3) {
    const shared = getSharedRoundedBoxGeometry({
      width: args[0], height: args[1], depth: args[2], radius, steps: 1, smoothness, bevelSegments: 4, creaseAngle: 0.4,
    });
    this.add(shared.clone(), mat, position, rotation);
  }

  /** Bolt head: matches the old <Bolt> (10-segment cylinder, bright steel). */
  bolt(position: V3, radius = 0.012, length = 0.018) {
    this.cyl([radius, radius, length, 10], pm('#d7dde2', 0.98, 0.10), position);
  }

  build(): MergedPartData {
    const geometry = mergeGeometries(this.parts, false);
    for (const g of this.parts) g.dispose();
    this.parts = [];
    if (!geometry) throw new Error('PartBuilder: nothing to merge');
    geometry.computeBoundingSphere();
    geometry.computeBoundingBox();
    return { geometry, chunks: this.chunks };
  }
}

export function useMergedPart(build: (b: PartBuilder) => void, deps: React.DependencyList): MergedPartData {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const data = React.useMemo(() => { const b = new PartBuilder(); build(b); return b.build(); }, deps);
  React.useEffect(() => () => data.geometry.dispose(), [data]);
  return data;
}

const materials = new Map<string, THREE.Material>();

function patchPhysical(material: THREE.MeshPhysicalMaterial, xray: boolean) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = 'attribute vec3 aMat;\nvarying vec3 vAMat;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvAMat = aMat;',
    );
    shader.fragmentShader = 'varying vec3 vAMat;\n' + shader.fragmentShader
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = vAMat.x;')
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor = ${xray ? '0.2' : 'vAMat.y'};`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat = vAMat.z;\n#endif');
  };
  material.customProgramCacheKey = () => (xray ? 'advis-part-x' : 'advis-part');
}

function getPartMaterial(state: PartRenderState): THREE.Material {
  const key = state.blueprintEnabled ? 'bp' : `${state.xrayEnabled ? 1 : 0}${state.isSelected ? 1 : 0}${state.isHovered ? 1 : 0}`;
  let material = materials.get(key);
  if (material) return material;
  if (state.blueprintEnabled) {
    material = new THREE.MeshBasicMaterial({ color: '#7dd3fc', wireframe: true, transparent: true, opacity: 0.48 });
  } else {
    const xray = Boolean(state.xrayEnabled);
    const physical = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      vertexColors: true,
      metalness: 1,
      roughness: 1,
      transparent: xray,
      opacity: xray ? 0.28 : 1,
      transmission: xray ? 0.25 : 0,
      depthWrite: !xray,
      clearcoat: 1,
      clearcoatRoughness: 0.2,
      envMapIntensity: 1.15,
      emissive: state.isSelected ? '#168fd0' : state.isHovered ? '#38bdf8' : '#000000',
      emissiveIntensity: state.isSelected ? 0.13 : state.isHovered ? 0.04 : 0,
    });
    patchPhysical(physical, xray);
    material = physical;
  }
  materials.set(key, material);
  return material;
}

const _ray = new THREE.Ray();
const _inv = new THREE.Matrix4();
const _hit = new THREE.Vector3();

/**
 * Raycast only the primitives whose bounds the ray crosses, so picking a merged part
 * costs about the same as testing the separate meshes it replaced.
 */
function chunkedRaycast(this: THREE.Mesh, data: MergedPartData, raycaster: THREE.Raycaster, intersects: THREE.Intersection[]) {
  const geometry = this.geometry;
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  _inv.copy(this.matrixWorld).invert();
  _ray.copy(raycaster.ray).applyMatrix4(_inv);
  if (!_ray.intersectsSphere(geometry.boundingSphere!)) return;
  const range = geometry.drawRange;
  const { start, count } = range;
  for (const chunk of data.chunks) {
    if (!_ray.intersectBox(chunk.box, _hit)) continue;
    range.start = chunk.start;
    range.count = chunk.count;
    THREE.Mesh.prototype.raycast.call(this, raycaster, intersects);
  }
  range.start = start;
  range.count = count;
}

export function MergedPartMesh({ state, data }: { state: PartRenderState; data: MergedPartData }) {
  const material = getPartMaterial(state);
  const raycast = React.useMemo(
    () => function (this: THREE.Mesh, raycaster: THREE.Raycaster, intersects: THREE.Intersection[]) {
      chunkedRaycast.call(this, data, raycaster, intersects);
    },
    [data],
  );
  return <mesh geometry={data.geometry} material={material} raycast={raycast} />;
}

/** One draw call for N rigidly moving copies of a merged shape (pistons, rods, valves, coils). */
export function InstancedPart({
  state,
  data,
  count,
  update,
}: {
  state: PartRenderState;
  data: MergedPartData;
  count: number;
  update: (setMatrix: (index: number, matrix: THREE.Matrix4) => void) => void;
}) {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const material = getPartMaterial(state);
  const updateRef = React.useRef(update);
  updateRef.current = update;

  const apply = React.useCallback(() => {
    const mesh = ref.current;
    if (!mesh) return;
    updateRef.current((i, m) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  // Place instances before first paint, then follow the crank every frame.
  React.useLayoutEffect(apply, [apply]);
  useFrame(apply);

  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, count]}
      geometry={data.geometry}
      material={material}
      frustumCulled={false}
    />
  );
}
