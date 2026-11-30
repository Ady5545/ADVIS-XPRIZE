import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const dir = await mkdtemp(join(process.cwd(), '.advis-drape-test-'));
try {
  const outfile = join(dir, 'drape.cjs');
  await build({ entryPoints: [resolve('src/pattern/drape.ts')], outfile, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent' });
  const { drape } = createRequire(import.meta.url)(outfile);

  // Two half cones (front and back) that share their side seams: a flared skirt.
  const ROWS = 20, COLS = 30;
  const half = (side) => {
    const positions = [], indices = [];
    for (let r = 0; r <= ROWS; r++) for (let c = 0; c <= COLS; c++) {
      const angle = side * Math.PI * (c / COLS), radius = 14 + (30 * r) / ROWS;
      positions.push(radius * Math.cos(angle), -(60 * r) / ROWS, radius * Math.sin(angle));
    }
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const a = r * (COLS + 1) + c, b = a + COLS + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
    return { positions, indices };
  };
  const options = { pinnedAbove: -0.1, bodyAt: () => [12, 12] };
  const [front, back] = drape([half(1), half(-1)], options);
  const at = (p, r, c) => Array.from(p.slice(3 * (r * (COLS + 1) + c), 3 * (r * (COLS + 1) + c) + 3));
  const hemRadius = Array.from({ length: COLS + 1 }, (_, c) => Math.hypot(at(front, ROWS, c)[0], at(front, ROWS, c)[2]));
  assert.ok(Array.from(front).every(Number.isFinite));
  assert.ok(Math.abs(at(front, 0, 10)[1]) < 1e-6, 'waist stays pinned');
  // Seams stay sewn.
  for (let r = 0; r <= ROWS; r++) assert.deepEqual(at(front, r, 0), at(back, r, 0));
  // Gravity draws the flare in, and folds make the hem radius uneven.
  const mean = hemRadius.reduce((a, b) => a + b) / hemRadius.length;
  assert.ok(mean < 40, `hem should hang inward, got ${mean}`);
  assert.ok(Math.max(...hemRadius) - Math.min(...hemRadius) > 1, 'hem should fold');
  for (let i = 0; i < front.length; i += 3) if (front[i + 1] < -0.1) assert.ok(Math.hypot(front[i], front[i + 2]) >= 11.99, 'outside the body');
  // Cloth does not stretch much.
  let worst = 0;
  for (let r = 0; r < ROWS; r++) worst = Math.max(worst, Math.hypot(...at(front, r, 5).map((v, k) => v - at(front, r + 1, 5)[k])));
  assert.ok(worst < Math.hypot(3, 1.5) * 1.15, `stretch ${worst}`);
  assert.deepEqual(drape([half(1), half(-1)], options)[0], front);
  console.log('Cloth drape tests passed.');
} finally {
  await rm(dir, { recursive: true, force: true });
}
