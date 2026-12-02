import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const temporaryDirectory = await mkdtemp(join(process.cwd(), '.advis-cad-explosion-test-'));
const bundledModule = join(temporaryDirectory, 'cad-explosion-math.cjs');

try {
  await build({
    entryPoints: [resolve('src/cad/CadExplosionMath.ts')],
    outfile: bundledModule,
    bundle: true,
    platform: 'node',
    format: 'cjs',
    packages: 'external',
    logLevel: 'silent',
  });
  const require = createRequire(import.meta.url);
  const { resolveCadExplosionOffset } = require(bundledModule);

  assert.deepEqual(
    resolveCadExplosionOffset([1, 2, 3], [1, 2, 3], 2, 0, 1, 1),
    [0, 0, 0],
    'A single unsplit mesh must remain assembled.',
  );
  assert.deepEqual(
    resolveCadExplosionOffset([1, 2, 3], [1, 2, 3], 2, 0, 2, 0),
    [0, 0, 0],
    'Explosion factor zero must preserve the original position.',
  );

  const radial = resolveCadExplosionOffset([2, 0, 0], [0, 0, 0], 2, 0, 2, 1);
  assert.ok(Math.abs(radial[0] - 2) < 1e-9 && Math.abs(radial[1]) < 1e-9 && Math.abs(radial[2]) < 1e-9,
    'A component with a clear radial direction should move outward by the requested spread.');

  const centered = resolveCadExplosionOffset([0, 0, 0], [0, 0, 0], 1.5, 1, 3, 1);
  const centeredLength = Math.hypot(...centered);
  assert.ok(Number.isFinite(centeredLength) && Math.abs(centeredLength - 1.5) < 1e-9,
    'Centered components must receive a deterministic, finite fallback direction.');

  const half = resolveCadExplosionOffset([2, 0, 0], [0, 0, 0], 2, 0, 2, 0.5);
  assert.deepEqual(half, [1, 0, 0], 'Explosion slider progress must interpolate linearly.');

  const invalid = resolveCadExplosionOffset([2, 0, 0], [0, 0, 0], 2, 0, 2, Number.NaN);
  assert.deepEqual(invalid, [0, 0, 0], 'Invalid progress must fail closed to the assembled state.');

  console.log('CAD exploded-view tests passed: single-mesh guard, assembled endpoint, radial offsets, centered fallback, interpolation and invalid-input handling.');
} catch (error) {
  console.error('CAD exploded-view tests failed:', error);
  process.exitCode = 1;
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
