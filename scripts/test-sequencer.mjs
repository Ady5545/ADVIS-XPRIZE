import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const temporaryDirectory = await mkdtemp(join(process.cwd(), '.advis-sequencer-test-'));
const outfile = join(temporaryDirectory, 'sequencer.cjs');

try {
  await build({
    stdin: {
      contents: "export * from './CircuitModel'; export * from './CircuitSolver'; export * from './Sequencer';",
      resolveDir: resolve('src/electronics'),
      loader: 'ts',
    },
    outfile, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent',
  });
  const e = createRequire(import.meta.url)(outfile);
  const near = (actual, expected, label) =>
    assert.ok(typeof actual === 'number' && Math.abs(actual - expected) < 1e-9, `${label}: ${actual} != ${expected}`);
  const parse = (text) => {
    const r = e.parseProgramText(text);
    assert.equal(r.error, null, r.error);
    return r.program;
  };

  // Text form: parse, format, round trip, line-numbered errors.
  const text = 'LOOP FOREVER\nHIGH D13\nWAIT 500\nLOW D13\nWAIT 500';
  const blink = parse(`# blink\n\n${text.toLowerCase()}  # end`);
  assert.equal(blink.loopForever, true);
  assert.equal(e.formatProgramText(blink), text);
  const nested = 'REPEAT 3\n  HIGH D2\n  REPEAT 2\n    WAIT 10\n  END\nEND';
  assert.equal(e.formatProgramText(parse(nested)), nested);
  for (const [bad, line] of [
    ['HIGH D13\nJUMP 2', 2], ['HIGH D14', 1], ['WAIT -1', 1], ['WAIT 1.5', 1], ['WAIT 60001', 1], ['WAIT', 1],
    ['\nREPEAT 0\nEND', 2], ['REPEAT 1001\nEND', 1], ['END', 1], ['HIGH D1\nREPEAT 2\nWAIT 1', 2],
    ['HIGH D1\nLOOP FOREVER', 2], ['REPEAT 1\nREPEAT 1\nREPEAT 1\nREPEAT 1\nEND\nEND\nEND\nEND', 4],
    [Array(201).fill('WAIT 1').join('\n'), 201], ['HIGH D1 D2', 1],
  ]) {
    const r = e.parseProgramText(bad);
    assert.equal(r.program, null, bad);
    assert.ok(r.error.startsWith(`Line ${line}:`), `${bad} -> ${r.error}`);
  }
  assert.equal(e.parseProgramText('#'.repeat(9000)).program, null);

  // Untrusted objects.
  const cyclic = { op: 'REPEAT', count: 2, steps: [] };
  cyclic.steps.push(cyclic);
  for (const bad of [null, {}, { steps: [] }, { steps: [null], loopForever: false },
    { steps: [{ op: 'EVAL' }], loopForever: false }, { steps: [{ op: 'SET', pin: 'D13', high: 1 }], loopForever: false },
    { steps: [{ op: 'WAIT', ms: NaN }], loopForever: false }, { steps: [cyclic], loopForever: false },
    { steps: Array(201).fill({ op: 'WAIT', ms: 1 }), loopForever: false }]) {
    assert.equal(e.validateProgram(bad).program, null);
  }
  assert.deepEqual(e.validateProgram({ steps: [{ op: 'WAIT', ms: 1, x: 2 }], loopForever: false, y: 1 }).program,
    { steps: [{ op: 'WAIT', ms: 1 }], loopForever: false });
  assert.throws(() => e.formatProgramText({ steps: [{ op: 'EVAL' }], loopForever: false }), RangeError);

  // Interpreter: boundaries, finish, repeats, zero waits, huge repeats.
  const high = (program, t) => e.stateAt(program, t).pins.D13 === true;
  assert.deepEqual([0, 499, 500, 999, 1000, 1e12, 1e12 + 500].map((t) => high(blink, t)),
    [true, true, false, false, true, true, false]);
  const twice = parse('REPEAT 2\nHIGH D13\nWAIT 10\nLOW D13\nWAIT 10\nEND\nHIGH D2');
  assert.deepEqual([0, 10, 20, 30, 39].map((t) => high(twice, t)), [true, false, true, false, false]);
  assert.deepEqual(e.stateAt(twice, 39), { pins: { D13: false }, finished: false });
  assert.deepEqual(e.stateAt(twice, 40), { pins: { D13: false, D2: true }, finished: true });
  assert.deepEqual(e.stateAt(parse('LOOP FOREVER\nHIGH D13\nWAIT 0\nLOW D13'), 5), { pins: { D13: false }, finished: false });
  const huge = parse('REPEAT 1000\nREPEAT 1000\nREPEAT 1000\nHIGH D13\nWAIT 0\nEND\nEND\nEND');
  assert.deepEqual(e.stateAt(huge, 0), { pins: { D13: true }, finished: true });
  const long = parse('REPEAT 1000\nREPEAT 1000\nREPEAT 1000\nHIGH D13\nWAIT 1\nLOW D13\nWAIT 1\nEND\nEND\nEND');
  assert.equal(high(long, 1999999998), true);
  assert.equal(high(long, 1999999999), false);
  assert.throws(() => e.stateAt(blink, -1), RangeError);
  assert.throws(() => e.stateAt(blink, Infinity), RangeError);

  // Blink with LED + 220 ohm. By hand: I = (5 V - 2 V) / 220 ohm when HIGH; 0 A when LOW.
  const circuit = {
    components: [
      { id: 'R1', type: 'RESISTOR', pins: ['b1', 'b5'], resistanceOhm: 220 },
      { id: 'LED1', type: 'LED', pins: ['c5', 'T-5'], forwardVoltageV: 2 },
    ],
    wires: [],
  };
  const connections = [{ pin: 'D13', hole: 'a1', groundHole: 'T-1' }];
  const before = JSON.stringify(circuit);
  const couple = (pins, c = circuit, links = connections) => e.connectPins(c, links, pins);
  const expected = 3 / 220;
  for (const [level, amps, volts] of [[true, expected, 5], [false, 0, 0]]) {
    const coupled = couple({ D13: level });
    assert.ok(coupled.circuit, JSON.stringify(coupled.errors));
    assert.ok(e.validateCircuit(coupled.circuit).circuit);
    const r = e.solveCircuit(coupled.circuit);
    assert.equal(r.solved, true, JSON.stringify(r.diagnostics));
    near(r.componentCurrentsA.LED1, amps, 'LED current');
    near(r.componentCurrentsA.ARDUINO_D13, amps, 'pin current');
    const net = (hole) => r.nodeVoltagesV[e.netAtHole(e.buildNetlist(coupled.circuit), hole)];
    near(net('a1') - net('T-1'), volts, 'pin voltage');
  }
  assert.equal(JSON.stringify(circuit), before, 'input circuit is not modified');

  // A LOW pin sinks current: negative "delivered" current. By hand: 5 V / 1000 ohm.
  const sink = {
    components: [
      { id: 'V1', type: 'SOURCE', pins: ['T+1', 'T-1'], voltageV: 5 },
      { id: 'R1', type: 'RESISTOR', pins: ['T+2', 'b1'], resistanceOhm: 1000 },
    ],
    wires: [],
  };
  const sinkLinks = [{ pin: 'D13', hole: 'a1', groundHole: 'T-2' }];
  near(e.solveCircuit(couple({}, sink, sinkLinks).circuit).componentCurrentsA.ARDUINO_D13, -0.005, 'sinking');

  // Occupancy and connection validation.
  const code = (links) => {
    const r = couple({ D13: true }, circuit, links);
    assert.equal(r.circuit, null);
    return r.errors[0].code;
  };
  assert.equal(code([{ pin: 'D13', hole: 'b1', groundHole: 'T-1' }]), 'OCCUPIED_HOLE');
  assert.equal(code([{ pin: 'D13', hole: 'a1', groundHole: 'T-5' }]), 'OCCUPIED_HOLE');
  assert.equal(code([{ pin: 'D13', hole: 'z1', groundHole: 'T-1' }]), 'INVALID_HOLE');
  assert.equal(code([{ pin: 'D99', hole: 'a1', groundHole: 'T-1' }]), 'INVALID_STRUCTURE');
  assert.equal(code([...connections, { pin: 'D13', hole: 'a2', groundHole: 'T-2' }]), 'INVALID_STRUCTURE');
  assert.equal(code([null]), 'INVALID_STRUCTURE');
  // The LOW stand-in must not borrow a strip used by anything else.
  const busy = { components: circuit.components, wires: [{ id: 'W1', from: 'f30', to: 'a29' }] };
  const low = couple({}, busy).circuit;
  const strips = low.components.filter((c) => c.id.startsWith('ARDUINO')).map((c) => e.stripOfHole(c.pins[1]));
  assert.equal(strips[0], strips[1]);
  assert.ok(!['30B', '29T', '1T', '5T', 'T-'].includes(strips[0]), strips[0]);

  // Traces.
  const trace = (probe, extra = {}) =>
    e.sampleTrace({ circuit, connections, program: blink, probe, durationMs: 1000, stepMs: 250, ...extra });
  const current = trace({ componentId: 'LED1' });
  assert.equal(current.ok, true, current.error);
  assert.deepEqual(current.samples.map((s) => s.timeMs), [0, 250, 500, 750, 1000]);
  [expected, expected, 0, 0, expected].forEach((v, i) => near(current.samples[i].value, v, `sample ${i}`));
  const voltage = trace({ holes: ['d1', 'T-9'] });
  [5, 5, 0, 0, 5].forEach((v, i) => near(voltage.samples[i].value, v, `volts ${i}`));
  // Null: unconnected hole, two separately referenced islands, unknown part, and an unsolvable circuit.
  assert.ok(trace({ holes: ['j20', 'T-9'] }).samples.every((s) => s.value === null));
  assert.ok(trace({ componentId: 'NOPE' }).samples.every((s) => s.value === null));
  const island = { components: [...circuit.components,
    { id: 'V2', type: 'SOURCE', pins: ['f10', 'f11'], voltageV: 9 },
    { id: 'R2', type: 'RESISTOR', pins: ['g10', 'g11'], resistanceOhm: 100 }], wires: [] };
  assert.ok(trace({ holes: ['h10', 'T-9'] }, { circuit: island }).samples.every((s) => s.value === null));
  near(trace({ holes: ['h10', 'h11'] }, { circuit: island }).samples[0].value, 9, 'within one island');
  const noResistor = { components: [{ id: 'LED1', type: 'LED', pins: ['b1', 'T-5'], forwardVoltageV: 2 }], wires: [] };
  const unsafe = trace({ componentId: 'LED1' }, { circuit: noResistor }).samples;
  assert.equal(unsafe[0].value, null);
  near(unsafe[2].value, 0, 'LOW across LED');
  for (const extra of [{ stepMs: 0 }, { durationMs: -1 }, { durationMs: NaN }, { durationMs: 1e9, stepMs: 1 },
    { program: {} }, { connections: [{ pin: 'D13', hole: 'b1', groundHole: 'T-1' }] }, { connections: null }]) {
    assert.equal(trace({ componentId: 'LED1' }, extra).ok, false, JSON.stringify(extra));
  }
  assert.equal(trace({ holes: ['zz', 'a1'] }).ok, false);

  console.log('sequencer tests passed');
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
