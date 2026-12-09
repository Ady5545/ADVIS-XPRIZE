import * as React from 'react';
import { ExtrudeGeometry, Shape, type BufferGeometry, type Mesh } from 'three';
import { toCreasedNormals } from 'three-stdlib';
import type { ThreeElements } from '@react-three/fiber';

/**
 * Drop-in replacement for drei's <RoundedBox> (@react-three/drei 10.7.8) that builds
 * each distinct geometry once and shares it between every mesh that asks for it.
 * Construction below mirrors drei/core/RoundedBox.js exactly (same shape, extrude
 * settings, center() and toCreasedNormals), so the vertex data is identical.
 *
 * Disposal: R3F disposes only an unmounting instance's own object (a Mesh has no
 * dispose()); a geometry passed through the `geometry` prop is never disposed by it.
 * We deliberately do NOT set dispose={null} on the mesh, because that would also stop
 * R3F disposing the mesh's children (materials/geometries supplied as JSX children).
 * The cache is a bounded LRU; evicted geometries are disposed, which is safe even if a
 * mounted mesh still uses one (three re-uploads its buffers on the next render).
 */

const EPS = 0.00001;
const MAX_CACHE = 400;

function createShape(width: number, height: number, radius0: number) {
  const shape = new Shape();
  const radius = radius0 - EPS;
  shape.absarc(EPS, EPS, EPS, -Math.PI / 2, -Math.PI, true);
  shape.absarc(EPS, height - radius * 2, EPS, Math.PI, Math.PI / 2, true);
  shape.absarc(width - radius * 2, height - radius * 2, EPS, Math.PI / 2, 0, true);
  shape.absarc(width - radius * 2, EPS, EPS, 0, -Math.PI / 2, true);
  return shape;
}

export interface RoundedBoxParams {
  width: number;
  height: number;
  depth: number;
  radius: number;
  steps: number;
  smoothness: number;
  bevelSegments: number;
  creaseAngle: number;
}

export function buildRoundedBoxGeometry(p: RoundedBoxParams): BufferGeometry {
  const geometry = new ExtrudeGeometry(createShape(p.width, p.height, p.radius), {
    depth: p.depth - p.radius * 2,
    bevelEnabled: true,
    bevelSegments: p.bevelSegments * 2,
    steps: p.steps,
    bevelSize: p.radius - EPS,
    bevelThickness: p.radius,
    curveSegments: p.smoothness,
  });
  geometry.center();
  return toCreasedNormals(geometry, p.creaseAngle) as BufferGeometry;
}

// Map preserves insertion order; re-inserting on hit makes it an LRU.
const cache = new Map<string, BufferGeometry>();

export function getSharedRoundedBoxGeometry(p: RoundedBoxParams): BufferGeometry {
  const key = `${p.width}|${p.height}|${p.depth}|${p.radius}|${p.steps}|${p.smoothness}|${p.bevelSegments}|${p.creaseAngle}`;
  let geometry = cache.get(key);
  if (geometry) {
    cache.delete(key);
  } else {
    geometry = buildRoundedBoxGeometry(p);
    if (cache.size >= MAX_CACHE) {
      const oldest = cache.keys().next().value as string;
      cache.get(oldest)?.dispose();
      cache.delete(oldest);
    }
  }
  cache.set(key, geometry);
  return geometry;
}

export type SharedRoundedBoxProps = Omit<ThreeElements['mesh'], 'args' | 'ref'> & {
  args?: [width?: number, height?: number, depth?: number];
  radius?: number;
  smoothness?: number;
  bevelSegments?: number;
  steps?: number;
  creaseAngle?: number;
};

export const RoundedBox = React.forwardRef<Mesh, SharedRoundedBoxProps>(function RoundedBox(
  {
    args: [width = 1, height = 1, depth = 1] = [],
    radius = 0.05,
    steps = 1,
    smoothness = 4,
    bevelSegments = 4,
    creaseAngle = 0.4,
    children,
    ...rest
  },
  ref,
) {
  const geometry = React.useMemo(
    () => getSharedRoundedBoxGeometry({ width, height, depth, radius, steps, smoothness, bevelSegments, creaseAngle }),
    [width, height, depth, radius, steps, smoothness, bevelSegments, creaseAngle],
  );
  return (
    <mesh ref={ref} geometry={geometry} {...rest}>
      {children}
    </mesh>
  );
});

export default RoundedBox;
