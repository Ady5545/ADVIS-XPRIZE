import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { build } from 'esbuild';

const dir = await mkdtemp(join(process.cwd(), '.advis-robot-bridge-test-'));
try {
  const outfile = join(dir, 'robotBridge.cjs');
  await build({
    entryPoints: ['src/electronics/robotBridge.ts'],
    outfile,
    bundle: true,
    platform: 'node',
    format: 'cjs',
    logLevel: 'silent',
  });
  const bridge = createRequire(import.meta.url)(outfile);
  const pinsAt = (timeMs) => ({
    D5: timeMs >= 100,
    D6: timeMs >= 200 && timeMs < 400,
    D9: timeMs >= 300,
  });

  const history = bridge.createRobotPinHistory(pinsAt, 450);
  assert.equal(history.source, 'electronics-bench');
  assert.deepEqual(history.frames.map((frame) => frame.timeMs), [0, 100, 200, 300, 400, 450]);
  assert.deepEqual(bridge.robotPinsAt(history, 0), { D0: false, D1: false, D2: false, D3: false, D4: false, D5: false, D6: false, D7: false, D8: false, D9: false, D10: false, D11: false, D12: false, D13: false });
  assert.equal(bridge.robotPinsAt(history, 150).D5, true);
  assert.equal(bridge.robotPinsAt(history, 150).D6, false);
  assert.equal(bridge.robotPinsAt(history, 250).D6, true);
  assert.equal(bridge.robotPinsAt(history, 99999).D9, true);

  const roundTrip = bridge.sanitizeRobotPinHistory(JSON.parse(JSON.stringify(history)));
  assert.deepEqual(roundTrip, history);
  assert.equal(bridge.sanitizeRobotPinHistory({ ...history, source: 'external' }), null);
  assert.equal(bridge.sanitizeRobotPinHistory({ ...history, frames: [{ timeMs: 0, pins: { D99: true } }] }), null);
  assert.equal(bridge.sanitizeRobotPinHistory({ ...history, frames: [{ timeMs: 1, pins: {} }] }), null);
  assert.equal(bridge.sanitizeRobotPinHistory({ ...history, frames: [{ timeMs: 0, pins: {} }, { timeMs: 0, pins: {} }] }), null);
  assert.equal(bridge.sanitizeRobotPinHistory({ ...history, frames: [{ timeMs: 0, pins: {} }] }), null, 'history must end at its declared duration');

  assert.throws(() => bridge.createRobotPinHistory(pinsAt, -1), /invalid duration/);
  assert.throws(() => bridge.createRobotPinHistory(pinsAt, 1000, 10), /invalid duration/);
  assert.throws(() => bridge.createRobotPinHistory(() => ({ D5: 'HIGH' }), 100), /invalid digital pin states/);

  const dense = bridge.createRobotPinHistory(pinsAt, 10_000, 50);
  assert.equal(dense.frames.length, 201);
  assert.deepEqual(bridge.sanitizeRobotPinHistory(dense), dense);

  console.log('Robot bridge tests passed: bounded deterministic pin timelines, interpolation, round-trip validation and invalid-data rejection.');
} finally {
  await rm(dir, { recursive: true, force: true });
}
