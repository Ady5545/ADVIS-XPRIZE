/**
 * A small deterministic cloth solver (position-based Verlet). Coincident vertices from different
 * pattern patches are welded, which sews the seams. It models gravity, edge length and collision with
 * a simplified body. It has no fabric weight, stiffness, friction or self-collision, so it shows how the
 * shape hangs and folds, not how a particular fabric behaves.
 */
export interface DrapePatch { positions: ArrayLike<number>; indices: ArrayLike<number> }

export interface DrapeOptions {
  /** Vertices at or above this height stay where the pattern puts them. */
  pinnedAbove: number;
  /** Half-width (x) and half-depth (z) of the body at a height. */
  bodyAt: (y: number) => [number, number];
  steps?: number;
}

const WELD = 0.05;
const GRAVITY = 0.06;
const DAMPING = 0.9;
const ITERATIONS = 6;

export function drape(patches: DrapePatch[], { pinnedAbove, bodyAt, steps = 120 }: DrapeOptions): Float32Array[] {
  const ids = new Map<string, number>();
  const start: number[] = [];
  const maps = patches.map(({ positions }) => {
    const map: number[] = [];
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i], y = positions[i + 1], z = positions[i + 2];
      const key = `${Math.round(x / WELD)},${Math.round(y / WELD)},${Math.round(z / WELD)}`;
      let id = ids.get(key);
      if (id === undefined) {
        id = start.length / 3;
        ids.set(key, id);
        start.push(x, y, z);
      }
      map.push(id);
    }
    return map;
  });

  const count = start.length / 3;
  const seen = new Set<number>();
  const edges: number[] = [];
  const rest: number[] = [];
  patches.forEach(({ indices }, p) => {
    for (let i = 0; i < indices.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        const a = maps[p][indices[i + k]];
        const b = maps[p][indices[i + ((k + 1) % 3)]];
        if (a === b) continue;
        const key = Math.min(a, b) * count + Math.max(a, b);
        if (seen.has(key)) continue;
        seen.add(key);
        edges.push(a, b);
        rest.push(Math.hypot(start[3 * a] - start[3 * b], start[3 * a + 1] - start[3 * b + 1], start[3 * a + 2] - start[3 * b + 2]));
      }
    }
  });

  const pos = Float64Array.from(start);
  const pinned = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    if (start[3 * i + 1] >= pinnedAbove) { pinned[i] = 1; continue; }
    // A fixed ripple that grows towards the hem gives gravity somewhere to start folds.
    const angle = Math.atan2(start[3 * i + 2], start[3 * i]);
    const ripple = 1 + 0.05 * Math.min(1, (pinnedAbove - start[3 * i + 1]) / 40) * Math.sin(angle * 11);
    pos[3 * i] *= ripple;
    pos[3 * i + 2] *= ripple;
  }
  const previous = Float64Array.from(pos);

  for (let step = 0; step < steps; step++) {
    for (let i = 0; i < count; i++) {
      if (pinned[i]) continue;
      for (let axis = 0; axis < 3; axis++) {
        const j = 3 * i + axis;
        const velocity = (pos[j] - previous[j]) * DAMPING;
        previous[j] = pos[j];
        pos[j] += velocity - (axis === 1 ? GRAVITY : 0);
      }
    }
    for (let iteration = 0; iteration < ITERATIONS; iteration++) {
      for (let e = 0; e < rest.length; e++) {
        const a = edges[2 * e], b = edges[2 * e + 1];
        const wa = pinned[a] ? 0 : 1, wb = pinned[b] ? 0 : 1;
        if (!wa && !wb) continue;
        const dx = pos[3 * b] - pos[3 * a], dy = pos[3 * b + 1] - pos[3 * a + 1], dz = pos[3 * b + 2] - pos[3 * a + 2];
        const length = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9; // much faster than Math.hypot here
        const k = (length - rest[e]) / length / (wa + wb);
        pos[3 * a] += dx * k * wa; pos[3 * a + 1] += dy * k * wa; pos[3 * a + 2] += dz * k * wa;
        pos[3 * b] -= dx * k * wb; pos[3 * b + 1] -= dy * k * wb; pos[3 * b + 2] -= dz * k * wb;
      }
      // Collision last in each pass, so cloth never ends inside the body.
      for (let i = 0; i < count; i++) {
        if (pinned[i]) continue;
        const [a, b] = bodyAt(pos[3 * i + 1]);
        const nx = pos[3 * i] / a, nz = pos[3 * i + 2] / b;
        const d = Math.sqrt(nx * nx + nz * nz);
        if (d < 1 && d > 1e-6) { pos[3 * i] /= d; pos[3 * i + 2] /= d; }
      }
    }
  }

  return maps.map((map) => {
    const out = new Float32Array(map.length * 3);
    map.forEach((id, i) => out.set([pos[3 * id], pos[3 * id + 1], pos[3 * id + 2]], 3 * i));
    return out;
  });
}
