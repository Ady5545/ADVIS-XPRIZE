import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const dir = await mkdtemp(join(process.cwd(), '.advis-robot-bridge-test-'));
try {
  const outfile = join(dir, 'robotBridge.cjs');
  await build({
    stdin: {
      contents: "export * from './robotBridge'; export * from './BenchSignals';",
      resolveDir: resolve('src/electronics'), loader: 'ts',
    },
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

  const wired = [{ pin: 'D5', hole: 'a1', groundHole: 'a20' }];
  const program = { error: null, limitMs: 250, pinsAt: (time) => ({ D5: time >= 100, D6: true }), serialAt: () => [] };
  let yields = 0;
  const prepared = await bridge.prepareBenchSignals({ components: [], wires: [] }, wired, program, 'Car pulse', {
    yieldControl: async () => { yields++; },
  });
  assert.deepEqual(prepared.frames.map(({ timeMs }) => timeMs), [0, 100, 200, 250]);
  assert.deepEqual(prepared.frames.map(({ pins }) => pins.D5), [false, true, true, true]);
  assert.equal(prepared.frames.every(({ pins }) => pins.D6 === false), true, 'unwired outputs cannot drive a robot');
  assert.equal(prepared.sourceLabel, 'Car pulse');
  assert.deepEqual(prepared.connectedPins, ['D5']);
  assert.equal(yields, 3, 'preparation yields between samples for cancellation and rendering');
  assert.deepEqual(bridge.sanitizeRobotPinHistory(prepared), prepared);
  assert.equal(bridge.sanitizeRobotPinHistory({ ...prepared, connectedPins: ['D99'] }), null);
  assert.equal(bridge.sanitizeRobotPinHistory({ ...prepared, connectedPins: ['D5', 'D5'] }), null);
  assert.equal(bridge.sanitizeRobotPinHistory({ ...prepared, sourceLabel: 'x'.repeat(121) }), null);

  await assert.rejects(bridge.prepareBenchSignals({ components: [], wires: [] }, wired, { error: 'Invalid sketch' }, 'bad'), /Invalid sketch/);
  await assert.rejects(bridge.prepareBenchSignals({ components: [], wires: [] }, [], program, 'bad'), /Connect at least one/);
  const unsafeLater = { components: [{ id: 'D1', type: 'LED', pins: ['b1', 'b20'], forwardVoltageV: 2 }], wires: [] };
  await assert.rejects(bridge.prepareBenchSignals(unsafeLater, wired, program, 'bad', { yieldControl: async () => {} }), /At 0\.10 s:/,
    'a later HIGH state with no current-limiting resistor must fail before publication');

  const cancellation = new AbortController();
  await assert.rejects(bridge.prepareBenchSignals({ components: [], wires: [] }, wired, program, 'cancelled', {
    signal: cancellation.signal,
    onProgress: (time) => { if (time === 100) cancellation.abort(); },
    yieldControl: async () => {},
  }), { name: 'AbortError' });

  console.log('Robot bridge tests passed: bounded timelines, metadata, explicit preparation, wired-output filtering, later electrical failure and cancellation.');
} finally {
  await rm(dir, { recursive: true, force: true });
}
