import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const temporaryDirectory = await mkdtemp(join(process.cwd(), '.advis-physics-test-'));
const entries = {
  math: 'src/domains/AnalyticalModels.ts',
  models: 'src/explainers/physics/models.ts',
  engine: 'src/scientific/SimulationEngine.ts',
};
const close = (actual, expected, tolerance = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${expected}, got ${actual}`);

try {
  const require = createRequire(import.meta.url);
  const loaded = {};
  for (const [name, entry] of Object.entries(entries)) {
    const outfile = join(temporaryDirectory, `${name}.cjs`);
    await build({ entryPoints: [resolve(entry)], outfile, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent' });
    loaded[name] = require(outfile);
  }
  const { calculateSimplySupportedBeam: beam, beamBendingMomentNm: momentAt, calculateConeTankFill: cone } = loaded.math;

  // Beam: hand case, midspan PL/4, supports, diagram.
  const input = { spanM: 8, loadN: 1000, positionM: 2 };
  const offset = beam(input);
  close(offset.reaction1N, 750);
  close(offset.reaction2N, 250);
  close(offset.momentUnderLoadNm, 1500);
  close(offset.reaction1N + offset.reaction2N, 1000);
  assert.equal(offset.status, 'ANALYTICAL_EDUCATIONAL_APPROXIMATION');
  assert.ok(offset.assumptions.length > 0);
  close(beam({ ...input, positionM: 4 }).momentUnderLoadNm, 1000 * 8 / 4);
  close(beam({ ...input, positionM: 0 }).momentUnderLoadNm, 0);
  close(beam({ ...input, positionM: 8 }).reaction2N, 1000);
  close(momentAt(input, 0), 0);
  close(momentAt(input, 1), 750);
  close(momentAt(input, 2), 1500);
  close(momentAt(input, 5), 750);
  close(momentAt(input, 8), 0);
  for (const bad of [{ spanM: 0 }, { spanM: 101 }, { loadN: -1 }, { loadN: NaN }, { positionM: -0.1 }, { positionM: 8.1 }]) {
    assert.throws(() => beam({ ...input, ...bad }), RangeError, JSON.stringify(bad));
  }
  assert.throws(() => momentAt(input, 9), RangeError);
  assert.throws(() => momentAt(input, NaN), RangeError);

  // Cone: V(h) = Q t, rate matches finite difference, undefined at h=0, stops when full.
  const tank = { radiusM: 1, tankHeightM: 2, flowM3ps: 0.05, timeS: 10 };
  const filling = cone(tank);
  close(Math.PI * (filling.depthM / 2) ** 2 * filling.depthM / 3, 0.05 * 10);
  close(filling.volumeM3, 0.5);
  close(filling.riseRateMps, (cone({ ...tank, timeS: 10.001 }).depthM - cone({ ...tank, timeS: 9.999 }).depthM) / 0.002, 1e-7);
  assert.equal(filling.isFull, false);
  const empty = cone({ ...tank, timeS: 0 });
  assert.equal(empty.depthM, 0);
  assert.equal(empty.riseRateMps, null);
  close(filling.fillTimeS, (Math.PI * 2 / 3) / 0.05);
  const full = cone({ ...tank, timeS: 1000 });
  assert.equal(full.isFull, true);
  close(full.depthM, 2);
  close(full.volumeM3, Math.PI * 2 / 3);
  assert.equal(full.riseRateMps, 0);
  assert.equal(cone({ ...tank, timeS: filling.fillTimeS }).isFull, true);
  for (const bad of [{ radiusM: 0 }, { tankHeightM: -1 }, { flowM3ps: 0 }, { flowM3ps: Infinity }, { timeS: -1 }, { timeS: NaN }]) {
    assert.throws(() => cone({ ...tank, ...bad }), RangeError, JSON.stringify(bad));
  }

  // Models on the shared engine: one clock, clamped at the end, re-clamped when inputs change.
  const { SIMPLY_SUPPORTED_BEAM_MODEL, CONE_TANK_MODEL, clockLimit } = loaded.models;
  for (const [model, clock] of [[SIMPLY_SUPPORTED_BEAM_MODEL, 'positionM'], [CONE_TANK_MODEL, 'timeS']]) {
    assert.equal(model.simulation.validation.level, 'ANALYTICAL');
    assert.ok(model.simulation.validation.limitations.length > 0);
    const engine = new loaded.engine.SimulationEngine(model);
    assert.ok(engine.step(0.1));
    assert.ok(engine.getVariable(clock) > 0);
    assert.ok(engine.setVariable(clock, 1e12));
    close(engine.getVariable(clock), clockLimit[model.id](engine.getParameters()));
    engine.dispose();
  }
  const engine = new loaded.engine.SimulationEngine(SIMPLY_SUPPORTED_BEAM_MODEL);
  engine.setVariable('positionM', 6);
  engine.setParameter('spanM', 4);
  close(engine.getVariable('positionM'), 4);
  engine.dispose();

  console.log('Physics explainer checks passed: simply supported beam, cone tank fill, and both models on SimulationEngine.');
} catch (error) {
  console.error('Physics explainer tests failed:', error);
  process.exitCode = 1;
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
