import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const temporaryDirectory = await mkdtemp(join(process.cwd(), '.advis-circuit-test-'));
const outfile = join(temporaryDirectory, 'electronics.cjs');

try {
  await build({
    stdin: {
      contents: "export * from './CircuitModel'; export * from './CircuitSolver';",
      resolveDir: resolve('src/electronics'),
      loader: 'ts',
    },
    outfile, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent',
  });
  const e = createRequire(import.meta.url)(outfile);

  const source = (voltageV, a = 'T+1', b = 'T-1', id = 'V1') => ({ id, type: 'SOURCE', pins: [a, b], voltageV });
  const resistor = (id, a, b, resistanceOhm) => ({ id, type: 'RESISTOR', pins: [a, b], resistanceOhm });
  const led = (id, anode, cathode, forwardVoltageV = 2) => ({ id, type: 'LED', pins: [anode, cathode], forwardVoltageV });
  const button = (id, a, b, closed) => ({ id, type: 'BUTTON', pins: [a, b], closed });
  const circuit = (components, ...pairs) => ({ components, wires: pairs.map(([from, to], i) => ({ id: `W${i}`, from, to })) });

  const near = (actual, expected, label) =>
    assert.ok(typeof actual === 'number' && Math.abs(actual - expected) < 1e-9, `${label}: ${actual} != ${expected}`);
  const codes = (r) => r.diagnostics.map((d) => d.code);
  const solved = (c) => {
    const r = e.solveCircuit(c);
    assert.equal(r.solved, true, JSON.stringify(r.diagnostics));
    return r;
  };
  // Invalid results carry a diagnostic and no numeric fields at all.
  const refused = (c, code, ...args) => {
    const r = e.solveCircuit(c, ...args);
    assert.equal(r.solved, false, `expected ${code}`);
    assert.ok(codes(r).includes(code), `expected ${code}, got ${codes(r)}`);
    assert.ok(!('nodeVoltagesV' in r) && !('componentCurrentsA' in r), 'refused result must not carry numbers');
    assert.equal(r.status, 'ANALYTICAL_EDUCATIONAL_APPROXIMATION');
    return r;
  };
  const volts = (r, c, hole) => r.nodeVoltagesV[e.netAtHole(e.buildNetlist(c), hole)];

  // Breadboard: a-e and f-j are separate strips; each rail is one strip.
  assert.equal(e.stripOfHole('a7'), e.stripOfHole('e7'));
  assert.equal(e.stripOfHole('f7'), e.stripOfHole('j7'));
  assert.notEqual(e.stripOfHole('e7'), e.stripOfHole('f7'));
  assert.notEqual(e.stripOfHole('a7'), e.stripOfHole('a8'));
  assert.equal(e.stripOfHole('T+1'), e.stripOfHole('T+30'));
  assert.equal(new Set(['T+1', 'T-1', 'B+1', 'B-1'].map(e.stripOfHole)).size, 4);
  for (const bad of ['k1', 'a0', 'a31', 'a01', 'T1', '', 'A1', '__proto__']) assert.equal(e.stripOfHole(bad), null, bad);

  // SERIES: 9 V, 1k + 2k. I = 9 / (1000 + 2000) = 3 mA. Mid node = 0.003 * 2000 = 6 V.
  const series = circuit([source(9), resistor('R1', 'a1', 'a5', 1000), resistor('R2', 'b5', 'a9', 2000)],
    ['T+2', 'b1'], ['b9', 'T-2']);
  let r = solved(series);
  near(r.componentCurrentsA.R1, 0.003, 'series R1');
  near(r.componentCurrentsA.R2, 0.003, 'series R2');
  near(r.componentCurrentsA.V1, 0.003, 'series source delivers');
  near(volts(r, series, 'c5'), 6, 'series mid');
  near(volts(r, series, 'T+30'), 9, 'series rail');
  near(volts(r, series, 'T-30'), 0, 'series ground');
  assert.deepEqual(r.diagnostics, []);
  assert.ok(r.assumptions.some((a) => /does not confirm.*safe to build/i.test(a)));

  // PARALLEL: 12 V across 600 and 300. I1 = 12/600 = 20 mA, I2 = 12/300 = 40 mA, total 60 mA.
  r = solved(circuit([source(12), resistor('R1', 'a1', 'a5', 600), resistor('R2', 'b1', 'b5', 300)],
    ['T+2', 'c1'], ['c5', 'T-2']));
  near(r.componentCurrentsA.R1, 0.02, 'parallel R1');
  near(r.componentCurrentsA.R2, 0.04, 'parallel R2');
  near(r.componentCurrentsA.V1, 0.06, 'parallel total');

  // LED + RESISTOR: I = (5 - 2) / 330 = 9.0909 mA. LED anode node = 2 V.
  const ledCircuit = circuit([source(5), resistor('R1', 'a1', 'a5', 330), led('D1', 'b5', 'a9')],
    ['T+2', 'b1'], ['b9', 'T-2']);
  r = solved(ledCircuit);
  near(r.componentCurrentsA.D1, 3 / 330, 'led current');
  near(r.componentCurrentsA.R1, 3 / 330, 'led resistor current');
  near(volts(r, ledCircuit, 'c5'), 2, 'led anode');
  assert.deepEqual(r.diagnostics, []);

  // SERIES LEDs: I = (5 - 2 - 2) / 100 = 10 mA.
  r = solved(circuit([source(5), resistor('R1', 'a1', 'a5', 100), led('D1', 'b5', 'a9'), led('D2', 'b9', 'a13')],
    ['T+2', 'b1'], ['b13', 'T-2']));
  near(r.componentCurrentsA.D1, 0.01, 'series led 1');
  near(r.componentCurrentsA.D2, 0.01, 'series led 2');

  // BELOW THRESHOLD: 3 V < 2 V + 2 V, so I = 0 and the node between the LEDs is undetermined.
  const dim = circuit([source(3), resistor('R1', 'a1', 'a5', 100), led('D1', 'b5', 'a9'), led('D2', 'b9', 'a13')],
    ['T+2', 'b1'], ['b13', 'T-2']);
  r = solved(dim);
  near(r.componentCurrentsA.D1, 0, 'below threshold');
  assert.equal(volts(r, dim, 'c9'), undefined, 'no invented voltage on an isolated node');
  assert.ok(codes(r).includes('OPEN_CIRCUIT'));

  // TWO PARALLEL LEDs, own resistors: (5-2)/330 = 9.0909 mA; (5-3)/220 = 9.0909 mA; total is their sum.
  r = solved(circuit([source(5),
    resistor('R1', 'a1', 'a5', 330), led('D1', 'b5', 'a9', 2),
    resistor('R2', 'a13', 'a17', 220), led('D2', 'b17', 'a21', 3)],
  ['T+2', 'b1'], ['b9', 'T-2'], ['T+3', 'b13'], ['b21', 'T-3']));
  near(r.componentCurrentsA.D1, 3 / 330, 'parallel led 1');
  near(r.componentCurrentsA.D2, 2 / 220, 'parallel led 2');
  near(r.componentCurrentsA.V1, 3 / 330 + 2 / 220, 'parallel led total');

  // Shared resistor, Vf 2 V and 3 V: the 2 V LED holds the node at 2 V < 3 V, so D2 is off. I = (5-2)/330.
  const shared = (vf2) => circuit([source(5), resistor('R1', 'a1', 'a5', 330), led('D1', 'b5', 'a9', 2), led('D2', 'c5', 'c9', vf2)],
    ['T+2', 'b1'], ['b9', 'T-2']);
  r = solved(shared(3));
  near(r.componentCurrentsA.D1, 3 / 330, 'clamping led');
  near(r.componentCurrentsA.D2, 0, 'clamped-off led');
  // Identical Vf: I1 + I2 = 3/330 has infinitely many solutions, so no numbers.
  refused(shared(2), 'SINGULAR_SYSTEM');
  // Same ambiguity with two identical two-LED chains.
  refused(circuit([source(5), resistor('R1', 'a1', 'a5', 330),
    led('D1', 'b5', 'a9'), led('D2', 'b9', 'a13'), led('D3', 'c5', 'a17'), led('D4', 'b17', 'c13')],
  ['T+2', 'b1'], ['b13', 'T-2']), 'SINGULAR_SYSTEM');
  // Exactly at threshold through a resistor is determinate: I = (2-2)/330 = 0.
  r = solved(circuit([source(2), resistor('R1', 'a1', 'a5', 330), led('D1', 'b5', 'a9')], ['T+2', 'b1'], ['b9', 'T-2']));
  near(r.componentCurrentsA.D1, 0, 'threshold');

  // REVERSED LED: blocks, I = 0, warned.
  r = solved(circuit([source(5), resistor('R1', 'a1', 'a5', 330), led('D1', 'a9', 'b5')], ['T+2', 'b1'], ['b9', 'T-2']));
  near(r.componentCurrentsA.D1, 0, 'reversed');
  near(r.componentCurrentsA.V1, 0, 'reversed source');
  assert.ok(codes(r).includes('REVERSED_LED') && codes(r).includes('OPEN_CIRCUIT'));
  // Reversed LED in series with a forward one.
  r = solved(circuit([source(5), resistor('R1', 'a1', 'a5', 330), led('D1', 'b5', 'a9'), led('D2', 'a13', 'b9')],
    ['T+2', 'b1'], ['b13', 'T-2']));
  assert.deepEqual(r.diagnostics.find((d) => d.code === 'REVERSED_LED').componentIds, ['D2']);

  // BUTTON: closed I = 5/1000 = 5 mA; open I = 0.
  const pushed = (closed) => circuit([source(5), button('S1', 'a1', 'a3', closed), resistor('R1', 'b3', 'a7', 1000)],
    ['T+2', 'b1'], ['b7', 'T-2']);
  r = solved(pushed(true));
  near(r.componentCurrentsA.R1, 0.005, 'closed');
  near(r.componentCurrentsA.S1, 0.005, 'closed button current');
  r = solved(pushed(false));
  near(r.componentCurrentsA.R1, 0, 'open resistor');
  near(r.componentCurrentsA.S1, 0, 'open button');
  assert.deepEqual(codes(r), ['OPEN_CIRCUIT']);

  // OPEN: resistor with one end unconnected, so the negative rail is bare too: both parts dangle, no currents.
  r = solved(circuit([source(5), resistor('R1', 'a1', 'a5', 330)], ['T+2', 'b1']));
  assert.deepEqual(r.componentCurrentsA, {});
  assert.ok(codes(r).includes('OPEN_CIRCUIT') && codes(r).includes('FLOATING_PART'));
  assert.ok(!('R1' in r.componentCurrentsA));

  // FLOATING part beside the series circuit (still 3 mA).
  const withFloating = circuit([...series.components, resistor('R9', 'f20', 'f25', 100)], ['T+2', 'b1'], ['b9', 'T-2']);
  r = solved(withFloating);
  near(r.componentCurrentsA.R1, 0.003, 'unaffected');
  assert.ok(!('R9' in r.componentCurrentsA));
  assert.equal(volts(r, withFloating, 'g20'), undefined);
  assert.deepEqual(r.diagnostics.find((d) => d.code === 'FLOATING_PART').componentIds, ['R9']);
  // An isolated loop without a source is floating too.
  r = solved(circuit([...series.components, resistor('R8', 'f20', 'f25', 100), resistor('R9', 'g20', 'g25', 100)],
    ['T+2', 'b1'], ['b9', 'T-2']));
  assert.deepEqual(r.diagnostics.find((d) => d.code === 'FLOATING_PART').componentIds, ['R8', 'R9']);
  refused(circuit([]), 'OPEN_CIRCUIT');
  refused(circuit([resistor('R1', 'a1', 'a5', 1)]), 'OPEN_CIRCUIT');

  // SHORTS (I = V/0): by wire, closed button, same strip, conflicting parallel sources.
  refused(circuit([source(5)], ['T+2', 'T-2']), 'SOURCE_SHORT');
  refused(circuit([source(5), button('S1', 'a1', 'a3', true)], ['T+2', 'b1'], ['b3', 'T-2']), 'SOURCE_SHORT');
  refused(circuit([source(5, 'a1', 'b1')]), 'SOURCE_SHORT');
  refused(circuit([source(5), source(9, 'T+2', 'T-2', 'V2')]), 'SOURCE_SHORT');
  // Equal parallel sources: current split undefined.
  refused(circuit([source(5), source(5, 'T+2', 'T-2', 'V2'), resistor('R1', 'T+3', 'T-3', 10)]), 'SINGULAR_SYSTEM');
  // Two closed buttons in parallel: split undefined.
  refused(circuit([source(5), button('S1', 'a1', 'a3', true), button('S2', 'b1', 'b3', true), resistor('R1', 'c3', 'a7', 100)],
    ['T+2', 'c1'], ['b7', 'T-2']), 'SINGULAR_SYSTEM');

  // LED with no current limiting, even if another branch has a resistor.
  refused(circuit([source(5), led('D1', 'T+2', 'T-2'), resistor('R1', 'T+3', 'T-3', 100)]), 'LED_NO_CURRENT_LIMIT');

  // INVALID VALUES.
  for (const value of [0, -1, NaN, Infinity, '100', undefined, 1e12]) {
    refused(circuit([source(5), resistor('R1', 'a1', 'a5', value)]), 'INVALID_VALUE');
  }
  refused(circuit([source(0)]), 'INVALID_VALUE');
  refused(circuit([source(5), led('D1', 'a1', 'a5', -2)]), 'INVALID_VALUE');
  refused(circuit([source(5), button('S1', 'a1', 'a3', 'yes')]), 'INVALID_VALUE');
  // HOLES.
  refused(circuit([source(5), resistor('R1', 'z1', 'a5', 1)]), 'INVALID_HOLE');
  refused(circuit([source(5), resistor('R1', 'T+1', 'a5', 1)]), 'OCCUPIED_HOLE');
  refused(circuit([source(5), resistor('R1', 'a5', 'a5', 1)]), 'OCCUPIED_HOLE');
  refused(circuit([source(5)], ['T+1', 'a1']), 'OCCUPIED_HOLE');
  refused(circuit([source(5), source(5, 'a1', 'a2')]), 'INVALID_STRUCTURE'); // duplicate id
  refused(null, 'INVALID_STRUCTURE');

  // NON-CONVERGENCE: force the limit.
  refused(ledCircuit, 'NOT_CONVERGED', 0);

  // SAVE / LOAD.
  const text = e.serializeCircuit(ledCircuit);
  assert.equal(JSON.parse(text).schemaVersion, 1);
  const loaded = e.parseCircuit(text);
  assert.equal(loaded.ok, true);
  assert.deepEqual(loaded.circuit, ledCircuit);
  const doc = (patch) => JSON.stringify({ schemaVersion: 1, components: [], wires: [], ...patch });
  const malformed = [
    '', '{', 'null', '[]', '42', doc({ schemaVersion: 2 }), doc({ components: {} }), doc({ wires: null }),
    doc({ components: [null] }), doc({ wires: [null] }),
    doc({ components: [{ id: 'X', type: 'CAPACITOR', pins: ['a1', 'a2'] }] }),
    doc({ components: [{ id: 'X', type: 'toString', pins: ['a1', 'a2'] }] }),
    doc({ components: [{ id: 'X', type: 'RESISTOR', pins: ['a1'], resistanceOhm: 1 }] }),
    doc({ components: [resistor('__proto__', 'a1', 'a2', 1)] }),
    doc({ components: [resistor('x'.repeat(65), 'a1', 'a2', 1)] }),
    doc({ components: [resistor('R1', 'a1', 'a2', -5)] }),
    doc({ components: [resistor('R1', ['a1'], 'a2', 5)] }),
    doc({ components: [resistor('R1', 'a1', 'zz', 5)] }),
    doc({ wires: [{ id: 'W1', from: 'a1', to: 5 }] }),
    doc({ components: Array.from({ length: 65 }, (_, i) => resistor(`R${i}`, 'a1', 'a2', 1)) }),
    doc({ wires: Array.from({ length: 129 }, (_, i) => ({ id: `W${i}`, from: 'a1', to: 'a2' })) }),
    ' '.repeat(e.MAX_CIRCUIT_IMPORT_CHARS) + doc({}),
  ];
  for (const bad of malformed) {
    const result = e.parseCircuit(bad);
    assert.equal(result.ok, false, `accepted malformed: ${bad.slice(0, 80)}`);
    assert.ok(result.error && !('circuit' in result));
  }
  const stripped = e.parseCircuit(doc({ extra: 1, components: [{ ...source(5), evil: true }] }));
  assert.deepEqual(stripped.circuit, circuit([source(5)]));
  assert.throws(() => e.serializeCircuit(circuit([source(-1)])), RangeError);

  console.log('Circuit checks passed: breadboard, series, parallel, LEDs, button, open, floating, short, invalid input, singular/non-convergence, save/load.');
} catch (error) {
  console.error('Circuit solver tests failed:', error);
  process.exitCode = 1;
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
