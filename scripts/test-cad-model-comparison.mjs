import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const temporaryDirectory = await mkdtemp(join(process.cwd(), '.advis-cad-comparison-test-'));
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
  const {
    summarizeCadModelComparison,
    getCadModelUnits,
    areCadComparisonUnitsCompatible,
    getCadModelSizeDelta,
    getCadComparisonReferenceDimension,
  } = await bundle('src/cad/CadModelComparison.ts', 'cad-comparison.cjs');

  const row = (name, componentId) => ({
    itemNumber: 1,
    componentId,
    name,
    sourceName: name,
    category: 'Other',
    identificationConfidence: 'source-name',
    segmentation: 'scene-object',
    geometryConfidence: 'source-defined',
    vertices: 8,
    triangles: 12,
    bounds: [1, 1, 1],
    units: 'source units (unverified)',
  });

  const result = summarizeCadModelComparison(
    [row('Front Left Wheel', 'a'), row('Crankshaft', 'b'), row('Wheel', 'c'), row('Wheel', 'd'), row('Only Original', 'e')],
    [row('front_left_wheel', 'x'), row('Crankshaft', 'y'), row('Wheel', 'z'), row('Only Comparison', 'w')],
  );

  assert.deepEqual(result, {
    uniqueNameMatches: 2,
    ambiguousNameGroups: 1,
    onlyInPrimary: 1,
    onlyInSecondary: 1,
  });
  assert.equal(getCadModelUnits('STEP'), 'mm');
  assert.equal(getCadModelUnits('GLB'), 'source units (unverified)');

  const cadModel = { format: 'STEP' };
  const meshModel = { format: 'GLB' };
  assert.equal(areCadComparisonUnitsCompatible(cadModel, { format: 'STP' }), true);
  assert.equal(areCadComparisonUnitsCompatible(cadModel, meshModel), false);
  assert.equal(areCadComparisonUnitsCompatible(meshModel, { format: 'GLB' }), false, 'matching unverified mesh formats do not establish matching physical units');
  assert.deepEqual(
    getCadModelSizeDelta(
      { format: 'STEP', bounds: { size: [10, 20, 30] } },
      { format: 'STP', bounds: { size: [12, 18, 35] } },
    ),
    [2, -2, 5],
  );
  assert.equal(
    getCadModelSizeDelta(
      { format: 'GLB', bounds: { size: [10, 20, 30] } },
      { format: 'GLB', bounds: { size: [12, 18, 35] } },
    ),
    null,
    'size deltas are not produced for unverified mesh units',
  );

  assert.equal(
    getCadComparisonReferenceDimension(
      { format: 'GLB', bounds: { size: [10, 20, 30] } },
      { format: 'GLB', bounds: { size: [12, 18, 35] } },
    ),
    35,
    'overlay reference scale must use one shared maximum dimension so relative size differences remain visible',
  );
  assert.equal(
    getCadComparisonReferenceDimension(
      { format: 'GLB', bounds: null },
      { format: 'GLB', bounds: { size: [12, 18, 35] } },
    ),
    null,
    'overlay must be unavailable when either model lacks reliable bounds',
  );

  console.log('CAD comparison contract tests passed: unique-name match, ambiguous duplicates, one-sided parts and unit compatibility.');
} catch (error) {
  console.error('CAD comparison contract tests failed:', error);
  process.exitCode = 1;
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
