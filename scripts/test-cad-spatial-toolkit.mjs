import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const temporaryDirectory = await mkdtemp(join(process.cwd(), '.advis-cad-spatial-test-'));
const require = createRequire(import.meta.url);

async function bundle(source, output) {
  await build({
    entryPoints: [resolve(source)],
    outfile: join(temporaryDirectory, output),
    bundle: true,
    platform: 'node',
    format: 'cjs',
    packages: 'external',
    logLevel: 'silent',
  });
  return require(join(temporaryDirectory, output));
}

try {
  const { identifyCadComponent, buildCadPartsCatalogue, serialiseCadPartsCatalogueCsv, resolveCadComponentQuery } =
    await bundle('src/cad/CadComponentCatalog.ts', 'cad-catalogue.cjs');
  const { measureCadDistance, measureCadAngle } =
    await bundle('src/cad/CadMeasurement.ts', 'cad-measurement.cjs');

  const wheel = {
    id: 'wheel-01',
    name: 'front_left_wheel',
    mesh: {
      positions: new Float32Array([-1, -2, -3, 1, 2, 3]),
      indices: new Uint32Array([0, 1, 0]),
      vertexCount: 2,
      triangleCount: 1,
    },
    segmentation: 'scene-object',
    confidence: 'source-defined',
  };
  const identity = identifyCadComponent(wheel, 0);
  assert.equal(identity.displayName, 'Front Left Wheel');
  assert.equal(identity.category, 'Wheels & Tyres');
  assert.equal(identity.confidence, 'name-derived');

  const generic = identifyCadComponent({ name: 'Mesh_004' }, 3);
  assert.equal(generic.displayName, 'Component 004');
  assert.equal(generic.category, 'Unclassified');
  assert.equal(generic.confidence, 'unknown');

  const userOverride = identifyCadComponent(wheel, 0, 'Front left alloy');
  assert.equal(userOverride.displayName, 'Front left alloy');
  assert.equal(userOverride.confidence, 'user-defined');
  assert.equal(userOverride.sourceName, 'front_left_wheel');

  const catalogue = buildCadPartsCatalogue([wheel], 'GLB', { 'wheel-01': 'Front left alloy' });
  assert.equal(catalogue.length, 1);
  assert.deepEqual(catalogue[0].bounds, [2, 4, 6]);
  assert.equal(catalogue[0].units, 'source units (unverified)');
  assert.equal(catalogue[0].vertices, 2);
  assert.equal(catalogue[0].triangles, 1);
  const csv = serialiseCadPartsCatalogueCsv(catalogue);
  assert.match(csv, /Component ID,Display Name,Source Name/);
  assert.match(csv, /Front left alloy/);
  assert.match(csv, /source units \(unverified\)/);

  const selectable = [
    { id: 'wheel-front-left', name: 'Front Left Wheel', sourceName: 'wheel_front_left', category: 'Wheels & Tyres' },
    { id: 'wheel-rear-left', name: 'Rear Left Wheel', sourceName: 'wheel_rear_left', category: 'Wheels & Tyres' },
    { id: 'crank-main', name: 'Crankshaft', sourceName: 'crankshaft_main', category: 'Powertrain' },
  ];
  assert.deepEqual(resolveCadComponentQuery('select the front left wheel', selectable), {
    status: 'matched', componentId: 'wheel-front-left', componentName: 'Front Left Wheel',
  });
  assert.deepEqual(resolveCadComponentQuery('highlight crank shaft', selectable), {
    status: 'matched', componentId: 'crank-main', componentName: 'Crankshaft',
  });
  assert.deepEqual(resolveCadComponentQuery('show me the front left wheel', selectable), {
    status: 'matched', componentId: 'wheel-front-left', componentName: 'Front Left Wheel',
  }, 'conversational show-me phrasing should resolve to a unique imported component');
  assert.deepEqual(resolveCadComponentQuery('take me to the crankshaft', selectable), {
    status: 'matched', componentId: 'crank-main', componentName: 'Crankshaft',
  }, 'navigation phrasing should resolve to a unique imported component');
  assert.deepEqual(resolveCadComponentQuery('where is the wheel?', selectable).status, 'ambiguous',
    'where-is phrasing must surface ambiguous candidates instead of guessing');
  const ambiguous = resolveCadComponentQuery('select the wheel', selectable);
  assert.equal(ambiguous.status, 'ambiguous', 'ambiguous component names should return choices rather than select arbitrarily');
  assert.equal(ambiguous.status === 'ambiguous' ? ambiguous.candidates.length : 0, 2);
  assert.equal(resolveCadComponentQuery('select the hydraulic pump', selectable).status, 'not-found');
  assert.equal(resolveCadComponentQuery('explain the model', selectable).status, 'not-command');

  const distance = measureCadDistance([0, 0, 0], [3, 4, 0]);
  assert.equal(distance?.kind, 'distance');
  assert.equal(distance?.value, 5);
  assert.equal(distance?.units, 'viewer units');
  assert.equal(measureCadDistance([0, 0, 0], [Number.NaN, 0, 0]), null);

  const rightAngle = measureCadAngle([1, 0, 0], [0, 0, 0], [0, 1, 0]);
  assert.equal(rightAngle?.kind, 'angle');
  assert.equal(rightAngle?.value, 90);
  assert.equal(measureCadAngle([0, 0, 0], [0, 0, 0], [1, 0, 0]), null);

  console.log('CAD spatial toolkit tests passed: source-preserving identity, unknown-name fallback, category inference, catalogue bounds/units, CSV export, distance and angle validation.');
} catch (error) {
  console.error('CAD spatial toolkit tests failed:', error);
  process.exitCode = 1;
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
