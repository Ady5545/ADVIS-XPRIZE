import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { GeneratedAssemblyPayload } from './GeometryGenerator';
import { measureAssemblyBounds } from './AssemblyBounds';
import { inspectTriangleMesh } from './MeshQuality';
import { buildAdvancedGeometry, isAdvancedShape, parseAdvancedDefinition, type AdvancedShape, type AdvancedDefinition } from './AdvancedGeometry';

type Vector = [number, number, number];
type Shape = 'box' | 'rounded-box' | 'cylinder' | 'sphere' | 'cone' | 'torus' | AdvancedShape;
type Part = {
  id: string;
  name: string;
  shape: Shape;
  size: Vector;
  position: Vector;
  rotation: Vector;
  explode: Vector;
  color: string;
  feature?: AdvancedDefinition;
  finish: { roughness: number; metalness: number; clearcoat: number };
  category: string;
};
export type RequestedDimension = { axis: 0 | 1 | 2; metres: number };
export type LocalAssemblySpec = { name: string; parts: Part[]; units?: 'm' | 'model units'; targetDimension?: RequestedDimension };

const shapes = new Set<Shape>(['box', 'rounded-box', 'cylinder', 'sphere', 'cone', 'torus']);
const prefix = /^(?:build|generate|create)\s+(?:an?\s+)?assembly\s*(?=\{|$)/i;
export const isAssemblySpecCommand = (query: string) => prefix.test(query.trim());

export function getModelRequestTarget(query: string): string | null {
  const request = /^(?:(?:please|can you|could you|would you)\s+)*(?:(?:show|display|open|load|render|build|generate|create|make|visuali[sz]e)\s+(?:me\s+)?(?:(?:a|an|the)\s+)?(?:3d\s+)?model\s+of\s+|show\s+me\s+|(?:visuali[sz]e|render)\s+)(.+)$/i.exec(query.trim());
  return request?.[1].replace(/^(?:a|an|the)\s+/i, '').replace(/[?!.]+$/, '').trim() || null;
}

function vector(value: unknown, field: string, positive = false): Vector {
  if (!Array.isArray(value) || value.length !== 3 || value.some(item =>
    typeof item !== 'number' || !Number.isFinite(item) || Math.abs(item) > 10000 || (positive && item < 0.0001))) {
    throw new Error(`${field} must contain three finite numbers in the supported range.`);
  }
  return [value[0], value[1], value[2]];
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Expected an assembly or part object.');
  return value as Record<string, unknown>;
}

export function parseLocalAssemblySpec(query: string): LocalAssemblySpec {
  const json = query.trim().replace(prefix, '');
  if (!json || json.length > 50000) throw new Error('Provide an assembly JSON object up to 50,000 characters.');
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new Error('The assembly definition must be valid JSON.');
  }
  const spec = record(raw);
  if (typeof spec.name !== 'string' || !spec.name.trim() || spec.name.length > 100) throw new Error('Give the assembly a name.');
  if (!Array.isArray(spec.parts) || spec.parts.length < 1 || spec.parts.length > 128) throw new Error('The assembly needs between 1 and 128 parts.');
  const ids = new Set<string>();
  const parts = spec.parts.map((entry, index): Part => {
    const part = record(entry);
    const label = 'Part ' + (index + 1);
    if (typeof part.id !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(part.id) || ids.has(part.id)) throw new Error(label + ' needs a unique ID.');
    ids.add(part.id);
    if (typeof part.name !== 'string' || !part.name.trim() || part.name.length > 100) throw new Error(label + ' needs a name.');
    if (!shapes.has(part.shape as Shape) && !isAdvancedShape(part.shape)) throw new Error(label + ' has an unsupported shape.');
    const color = part.color === undefined ? '#708294' : part.color;
    if (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) throw new Error(label + ' color must be a six-digit hex value.');
    const finish = part.finish === undefined ? {} : record(part.finish);
    const coefficient = (key: string, fallback: number) => {
      const value = finish[key] ?? fallback;
      if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1)
        throw new Error(label + ' finish ' + key + ' must be between zero and one.');
      return value;
    };
    const category = part.category ?? 'Assembly';
    if (typeof category !== 'string' || !category.trim() || category.length > 60)
      throw new Error(label + ' category must be a short non-empty name.');
    return {
      id: part.id, name: part.name.trim(), shape: part.shape as Shape,
      feature: isAdvancedShape(part.shape) ? parseAdvancedDefinition(part.shape, part, label) : undefined,
      finish: { roughness: coefficient('roughness', .42), metalness: coefficient('metalness', .22), clearcoat: coefficient('clearcoat', 0) },
      category: category.trim(),
      size: vector(part.size, label + ' size', true),
      position: vector(part.position ?? [0, 0, 0], label + ' position'),
      rotation: vector(part.rotation ?? [0, 0, 0], label + ' rotation'),
      explode: vector(part.explode ?? [0, 0, 0], label + ' explode offset'),
      color,
    };
  });
  const units=spec.units??'model units';
  if(units!=='m'&&units!=='model units')throw new Error('Assembly units must be m or model units.');
  let targetDimension: RequestedDimension|undefined;
  if(spec.targetDimension!==undefined) {
    const target=record(spec.targetDimension);
    if((target.axis!==0&&target.axis!==1&&target.axis!==2)||typeof target.metres!=='number'||
      !Number.isFinite(target.metres)||target.metres<.01||target.metres>100)
      throw new Error('Requested physical size must be between 0.01 and 100 metres on one axis.');
    if(units!=='m')throw new Error('A requested physical size requires metre units.');
    targetDimension={axis:target.axis,metres:target.metres};
  }
  return { name: spec.name.trim(), parts,units,targetDimension };
}

export function generateLocalAssembly(spec: LocalAssemblySpec): GeneratedAssemblyPayload {
  const result: GeneratedAssemblyPayload = { components: [], geometries: {}, meshSpecs: {} };
  let totalVertices = 0;
  try {
  for (const part of spec.parts) {
    let geometry: THREE.BufferGeometry;
    if (part.feature) geometry = buildAdvancedGeometry(part.feature);
    else switch (part.shape) {
      case 'box': geometry = new THREE.BoxGeometry(1, 1, 1); break;
      case 'rounded-box': geometry = new RoundedBoxGeometry(1, 1, 1, 2, 0.08); break;
      case 'cylinder': geometry = new THREE.CylinderGeometry(0.5, 0.5, 1, 48); break;
      case 'sphere': geometry = new THREE.SphereGeometry(0.5, 48, 32); break;
      case 'cone': geometry = new THREE.ConeGeometry(0.5, 1, 48); break;
      case 'torus': geometry = new THREE.TorusGeometry(0.36, 0.14, 18, 48); break;
      default: throw new Error('Missing feature definition for ' + part.name);
    }
    const id = 'spec_' + part.id;
    result.geometries[id] = geometry;
    geometry.computeBoundingBox();
    const extent = geometry.boundingBox!.getSize(new THREE.Vector3());
    if (extent.toArray().some(value => !Number.isFinite(value) || value <= 1e-9))
      throw new Error(part.name + ' generated invalid or zero-volume bounds.');
    geometry.center();
    geometry.scale(part.size[0] / extent.x, part.size[1] / extent.y, part.size[2] / extent.z);
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    const position = geometry.getAttribute('position');
    totalVertices += position.count;
    if (totalVertices > 500000) throw new Error('Assembly exceeds the 500,000 vertex local generation budget.');
    const quality=inspectTriangleMesh(geometry,part.shape==='sweep');
    if(quality.issues.length)throw new Error(part.name+' failed mesh integrity: '+quality.issues.join(' '));
    if(part.shape==='sweep'&&(quality.boundaryEdges||quality.nonManifoldEdges||quality.inconsistentEdges||
        quality.degenerateTriangles||!(Number(quality.signedVolume)>0)))
      throw new Error(part.name+' failed closed sweep edge and winding validation.');
    geometry.userData.meshQuality=quality;
    const tint = new THREE.Color(part.color);
    const colors = new Float32Array(geometry.getAttribute('position').count * 3);
    for (let i = 0; i < colors.length; i += 3) tint.toArray(colors, i);
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.userData.pbr = { ...part.finish };
    result.components.push({ id, name: part.name, description: 'Locally generated geometry from the assembly definition.', category: part.category,
      shape: 'custom', position: part.position, rotation: part.rotation.map(THREE.MathUtils.degToRad) as Vector,
      size: part.size, explodedOffset: part.explode, color: part.color });
    result.meshSpecs[id] = { id, name: part.name, meshType: 'CUSTOM_PRIMITIVE', parameters: { shape: part.shape, size: part.size, feature: part.feature }, color: part.color };
  }
  // Scale the entire assembled design uniformly, not individual parts in
  // isolation. Thus handles, seams, rotations and fit relationships survive.
  if(spec.targetDimension) {
    const box=measureAssemblyBounds(result.components.map(part=>({geometry:result.geometries[part.id],position:part.position,rotation:part.rotation})));
    const extent=box.getSize(new THREE.Vector3()).getComponent(spec.targetDimension.axis);
    const factor=spec.targetDimension.metres/extent;
    if(!Number.isFinite(factor)||factor<=0)throw new Error('Cannot fit requested physical size.');
    for(const part of result.components) {
      const g=result.geometries[part.id];
      g.scale(factor,factor,factor);g.computeBoundingBox();g.computeBoundingSphere();
      if(typeof g.userData.meshQuality?.signedVolume==='number')g.userData.meshQuality.signedVolume*=factor**3;
      part.position=part.position.map(v=>v*factor) as Vector;
      part.size=part.size.map(v=>v*factor) as Vector;
      part.explodedOffset=part.explodedOffset.map(v=>v*factor) as Vector;
      result.meshSpecs[part.id].parameters={...result.meshSpecs[part.id].parameters,size:part.size,uniformDesignScale:factor};
    }
  }
  return result;
  } catch (error) {
    for (const geometry of Object.values(result.geometries)) geometry.dispose();
    throw error;
  }
}
