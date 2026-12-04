import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const temporaryDirectory = await mkdtemp(join(process.cwd(), '.advis-bench-test-'));
const outfile = join(temporaryDirectory, 'bench.cjs');

try {
  await build({
    stdin: {
      contents: "export * from './CircuitModel'; export * from './CircuitSolver'; export * from './benchModel';",
      resolveDir: resolve('src/electronics'),
      loader: 'ts',
    },
    outfile, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent',
  });
  const b = createRequire(import.meta.url)(outfile);
  const near = (actual, expected, label) =>
    assert.ok(typeof actual === 'number' && Math.abs(actual - expected) < 1e-9, `${label}: ${actual} != ${expected}`);

  // Every example is valid, survives save/load and solves; only the open button may warn (idle source).
  const solved = (circuit, name, expected = []) => {
    const result = b.solveCircuit(circuit);
    assert.equal(result.solved, true, `${name}: ${JSON.stringify(result.diagnostics)}`);
    assert.deepEqual(result.diagnostics.map((d) => d.code), expected, name);
    return result.componentCurrentsA;
  };
  const [series, parallel, switched] = b.EXAMPLE_CIRCUITS;
  for (const { name, circuit } of b.EXAMPLE_CIRCUITS) {
    assert.equal(b.parseCircuit(b.serializeCircuit(circuit)).ok, true, name);
    solved(circuit, name, name === switched.name ? ['OPEN_CIRCUIT'] : []);
  }
  near(solved(series.circuit).R1, 9 / 3000, 'series R1');
  near(solved(series.circuit).R2, 9 / 3000, 'series R2');
  near(solved(parallel.circuit).R1, 5 / 1000, 'parallel R1');
  near(solved(parallel.circuit).R2, 5 / 2200, 'parallel R2');
  assert.equal(solved(switched.circuit, 'open button', ['OPEN_CIRCUIT']).D1, 0, 'open button: LED dark');
  const pressed = {
    ...switched.circuit,
    components: switched.circuit.components.map((c) => (c.type === 'BUTTON' ? { ...c, closed: true } : c)),
  };
  near(solved(pressed, 'pressed').D1, 3 / 330, 'closed button: LED current');

  // Geometry: every hole exists on the model's board and has its own position inside the drawing.
  assert.equal(b.BOARD_HOLES.length, 14 * 30);
  const positions = new Set();
  for (const hole of b.BOARD_HOLES) {
    assert.ok(b.stripOfHole(hole), hole);
    const { x, y } = b.holePosition(hole);
    assert.ok(x > 0 && x < b.BOARD_WIDTH && y > 0 && y < b.BOARD_HEIGHT, hole);
    positions.add(`${x},${y}`);
  }
  assert.equal(positions.size, b.BOARD_HOLES.length);

  // Keyboard movement: steps, clamping, crossing the channel and rails.
  for (const [from, key, to] of [
    ['a1', 'ArrowRight', 'a2'], ['a1', 'ArrowLeft', 'a1'], ['a30', 'ArrowRight', 'a30'], ['e7', 'ArrowDown', 'f7'],
    ['a7', 'ArrowUp', 'T-7'], ['T+1', 'ArrowUp', 'T+1'], ['j9', 'ArrowDown', 'B+9'], ['B-30', 'ArrowDown', 'B-30'],
    ['c15', 'Home', 'c1'], ['T-4', 'End', 'T-30'],
  ]) assert.equal(b.moveHole(from, key), to, `${from} ${key}`);
  assert.equal(b.moveHole('a1', 'Tab'), null);

  assert.equal(b.describeStrip('c12'), 'column 12, rows a to e');
  assert.equal(b.describeStrip('h3'), 'column 3, rows f to j');
  assert.equal(b.describeStrip('B-8'), 'bottom minus rail');
  assert.equal(b.nextId(series.circuit, 'R'), 'R3');
  assert.equal(b.nextId({ components: [], wires: [{ id: 'R1' }] }, 'R'), 'R2');
  assert.match(b.occupantOf(switched.circuit, 'd15').label, /D1 LED, anode/);
  assert.equal(b.occupantOf(switched.circuit, 'a20').id, 'W2');
  assert.equal(b.occupantOf(switched.circuit, 'j30'), null);

  // A copper trace joins only strips and wires, not the inside of a component.
  const blank = { components: [], wires: [] };
  assert.deepEqual([...b.traceConnectedNet(blank, 'a1').holes], ['a1', 'b1', 'c1', 'd1', 'e1']);
  assert.equal(b.traceConnectedNet(blank, 'T+2').holes.size, 30);
  assert.equal(b.traceConnectedNet(blank, 'missing').holes.size, 0);
  const joined = { components: [], wires: [{ id: 'W1', from: 'a1', to: 'f2' }] };
  const joinedTrace = b.traceConnectedNet(joined, 'c1');
  assert.equal(joinedTrace.holes.size, 10);
  assert.equal(joinedTrace.holes.has('j2'), true);
  assert.equal(joinedTrace.holes.has('f1'), false);
  assert.equal(b.traceConnectedNet(blank, 'a1').holes.size, 5, 'removing/undoing the wire restores separate nets');
  const resistorTrace = b.traceConnectedNet(series.circuit, 'a3');
  assert.equal(resistorTrace.holes.size, 35, 'source rail plus the upper column');
  assert.equal(resistorTrace.holes.has('a9'), false, 'a resistor is not a copper connection');
  assert.deepEqual(resistorTrace.terminals.map(({ componentId, hole }) => [componentId, hole]), [['V1', 'T+1'], ['R1', 'a3']]);

  // Unknown is a dash, never zero.
  assert.equal(b.formatQuantity(undefined, 'V'), '—');
  assert.equal(b.formatQuantity(0, 'A'), '0 mA');
  assert.equal(b.formatQuantity(0.003, 'A'), '3 mA');
  assert.equal(b.formatQuantity(-1e-15, 'V'), '0 V');

  // Rating warnings: 5 V across 10 ohm is 2.5 W; an LED behind 100 ohm draws 30 mA; 220 ohm is fine.
  const withCurrents = (currents) => ({ solved: true, componentCurrentsA: currents });
  const parts = { components: [{ id: 'R1', type: 'RESISTOR', resistanceOhm: 10 }, { id: 'D1', type: 'LED' }], wires: [] };
  const { ratingWarnings } = b;
  assert.equal(ratingWarnings(parts, withCurrents({ R1: 0.5, D1: 0.03 })).length, 2);
  assert.deepEqual(ratingWarnings(parts, withCurrents({ R1: 0.0136, D1: 0.0136 })), []);
  assert.deepEqual(ratingWarnings(parts, { solved: false }), []);

  console.log('Bench examples and helpers: all checks passed.');
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
