import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { GeneratedAssemblyPayload } from './GeometryGenerator';

type Vector = [number, number, number];
type Shape = 'box' | 'rounded-box' | 'cylinder' | 'sphere' | 'cone' | 'torus';
type Part = {
  id: string;
  name: string;
  shape: Shape;
  size: Vector;
  position: Vector;
  rotation: Vector;
  explode: Vector;
  color: string;
};
export type LocalAssemblySpec = { name: string; parts: Part[] };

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
    if (!shapes.has(part.shape as Shape)) throw new Error(label + ' has an unsupported shape.');
    const color = part.color === undefined ? '#708294' : part.color;
    if (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) throw new Error(label + ' color must be a six-digit hex value.');
    return {
      id: part.id, name: part.name.trim(), shape: part.shape as Shape,
      size: vector(part.size, label + ' size', true),
      position: vector(part.position ?? [0, 0, 0], label + ' position'),
      rotation: vector(part.rotation ?? [0, 0, 0], label + ' rotation'),
      explode: vector(part.explode ?? [0, 0, 0], label + ' explode offset'),
      color,
    };
  });
  return { name: spec.name.trim(), parts };
}

export function generateLocalAssembly(spec: LocalAssemblySpec): GeneratedAssemblyPayload {
  const result: GeneratedAssemblyPayload = { components: [], geometries: {}, meshSpecs: {} };
  for (const part of spec.parts) {
    let geometry: THREE.BufferGeometry;
    switch (part.shape) {
      case 'box': geometry = new THREE.BoxGeometry(1, 1, 1); break;
      case 'rounded-box': geometry = new RoundedBoxGeometry(1, 1, 1, 2, 0.08); break;
      case 'cylinder': geometry = new THREE.CylinderGeometry(0.5, 0.5, 1, 48); break;
      case 'sphere': geometry = new THREE.SphereGeometry(0.5, 48, 32); break;
      case 'cone': geometry = new THREE.ConeGeometry(0.5, 1, 48); break;
      case 'torus': geometry = new THREE.TorusGeometry(0.36, 0.14, 18, 48); break;
    }
    geometry.computeBoundingBox();
    const extent = geometry.boundingBox!.getSize(new THREE.Vector3());
    geometry.scale(part.size[0] / extent.x, part.size[1] / extent.y, part.size[2] / extent.z);
    const tint = new THREE.Color(part.color);
    const colors = new Float32Array(geometry.getAttribute('position').count * 3);
    for (let i = 0; i < colors.length; i += 3) tint.toArray(colors, i);
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.userData.pbr = { roughness: 0.42, metalness: 0.22 };
    const id = 'spec_' + part.id;
    result.components.push({ id, name: part.name, description: 'User-specified geometry.',
      shape: 'custom', position: part.position, rotation: part.rotation.map(THREE.MathUtils.degToRad) as Vector,
      size: part.size, explodedOffset: part.explode, color: part.color });
    result.geometries[id] = geometry;
    result.meshSpecs[id] = { id, name: part.name, meshType: 'CUSTOM_PRIMITIVE', parameters: {}, color: part.color };
  }
  return result;
}
