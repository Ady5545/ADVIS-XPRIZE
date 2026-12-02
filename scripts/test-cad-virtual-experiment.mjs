import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const temporaryDirectory = await mkdtemp(join(process.cwd(), '.advis-cad-experiment-test-'));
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
  const { SimulationEngine } = await bundle('src/scientific/SimulationEngine.ts', 'simulation-engine.cjs');
  const { FourStrokeEngineModel } = await bundle('src/scientific/FourStrokeEngineModel.ts', 'four-stroke-model.cjs');

  assert.equal(FourStrokeEngineModel.simulation.validation.level, 'KINEMATIC');
  assert.ok(FourStrokeEngineModel.simulation.validation.limitations.some((item) => /not an exact OEM engine/i.test(item)));
  assert.ok(FourStrokeEngineModel.simulation.validation.assumptions.some((item) => /simplified slider-crank/i.test(item)));

  const engine = new SimulationEngine(FourStrokeEngineModel);
  assert.equal(engine.getIsRunning(), false, 'experiment must start paused');
  assert.equal(engine.setParameter('rpm', 2000), true);
  assert.equal(engine.step(0.01), true);
  assert.ok(Math.abs(engine.getVariable('crankAngle') - 120) < 0.001, 'RPM changes should alter the documented kinematic cycle output');

  assert.equal(engine.setParameter('throttle', 0), true);
  const lowThrottleIndex = engine.getVariable('cylinderPressure');
  assert.equal(engine.setParameter('throttle', 100), true);
  const highThrottleIndex = engine.getVariable('cylinderPressure');
  assert.ok(highThrottleIndex > lowThrottleIndex, 'the throttle presentation input changes the illustrative relative index');
  assert.equal(engine.setParameter('rpm', 9000), true);
  assert.equal(engine.getParameter('rpm'), 5000, 'parameter values are clamped to authored bounds');

  engine.reset();
  assert.equal(engine.getVariable('crankAngle'), 0);
  engine.dispose();
  assert.equal(engine.start(), false, 'disposed experiment cannot restart');

  console.log('Virtual experiment contract tests passed: KINEMATIC disclosure, paused start, deterministic stepping, parameter influence, bounds, reset and disposal.');
} catch (error) {
  console.error('Virtual experiment contract tests failed:', error);
  process.exitCode = 1;
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
