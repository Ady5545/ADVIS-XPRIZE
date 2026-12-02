export type CadPoint3 = [number, number, number];

export interface CadDistanceMeasurement {
  kind: 'distance';
  value: number;
  units: 'viewer units';
}

export interface CadAngleMeasurement {
  kind: 'angle';
  value: number;
  units: 'degrees';
}

function isFinitePoint(point: CadPoint3): boolean {
  return point.length === 3 && point.every(Number.isFinite);
}

export function measureCadDistance(a: CadPoint3, b: CadPoint3): CadDistanceMeasurement | null {
  if (!isFinitePoint(a) || !isFinitePoint(b)) return null;
  const value = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  return Number.isFinite(value) ? { kind: 'distance', value, units: 'viewer units' } : null;
}

export function measureCadAngle(a: CadPoint3, vertex: CadPoint3, c: CadPoint3): CadAngleMeasurement | null {
  if (!isFinitePoint(a) || !isFinitePoint(vertex) || !isFinitePoint(c)) return null;
  const first = [a[0] - vertex[0], a[1] - vertex[1], a[2] - vertex[2]];
  const second = [c[0] - vertex[0], c[1] - vertex[1], c[2] - vertex[2]];
  const firstLength = Math.hypot(...first);
  const secondLength = Math.hypot(...second);
  if (firstLength <= Number.EPSILON || secondLength <= Number.EPSILON) return null;
  const dot = first[0] * second[0] + first[1] * second[1] + first[2] * second[2];
  const cosine = Math.max(-1, Math.min(1, dot / (firstLength * secondLength)));
  const value = Math.acos(cosine) * (180 / Math.PI);
  return Number.isFinite(value) ? { kind: 'angle', value, units: 'degrees' } : null;
}
