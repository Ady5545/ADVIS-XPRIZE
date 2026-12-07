// Differential test: TypeScript solveCircuit vs the Rust/WASM port (rust/advis-circuit) on the same inputs.
// Build the wasm first: npm run build:circuit-wasm
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const wasmPath = resolve('rust/advis-circuit/pkg/advis_circuit.wasm');
const wasmBytes = await readFile(wasmPath).catch(() => {
  console.error(`Missing ${wasmPath}. Run: npm run build:circuit-wasm`);
  process.exit(1);
});
const temporaryDirectory = await mkdtemp(join(process.cwd(), '.advis-circuit-parity-'));
const outfile = join(temporaryDirectory, 'electronics.cjs');

try {
  await build({
    stdin: {
      contents: "export * from './CircuitModel'; export * from './CircuitSolver'; export * from './circuitWasm';",
      resolveDir: resolve('src/electronics'),
      loader: 'ts',
    },
    outfile, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent',
  });
  const e = createRequire(import.meta.url)(outfile);
  const solveWasm = await e.loadSolveCircuitWasm(wasmBytes);

  // ---- fixtures: every circuit in test-circuit-solver.mjs ----
  const source = (voltageV, a = 'T+1', b = 'T-1', id = 'V1') => ({ id, type: 'SOURCE', pins: [a, b], voltageV });
  const resistor = (id, a, b, resistanceOhm) => ({ id, type: 'RESISTOR', pins: [a, b], resistanceOhm });
  const led = (id, anode, cathode, forwardVoltageV = 2) => ({ id, type: 'LED', pins: [anode, cathode], forwardVoltageV });
  const button = (id, a, b, closed) => ({ id, type: 'BUTTON', pins: [a, b], closed });
  const circuit = (components, ...pairs) => ({ components, wires: pairs.map(([from, to], i) => ({ id: `W${i}`, from, to })) });

  /** @type {Array<{name: string, input: unknown, limit?: number}>} */
  const cases = [];
  const add = (name, input, limit) => cases.push({ name, input, limit });

  const series = circuit([source(9), resistor('R1', 'a1', 'a5', 1000), resistor('R2', 'b5', 'a9', 2000)], ['T+2', 'b1'], ['b9', 'T-2']);
  add('series', series);
  add('parallel', circuit([source(12), resistor('R1', 'a1', 'a5', 600), resistor('R2', 'b1', 'b5', 300)], ['T+2', 'c1'], ['c5', 'T-2']));
  const ledCircuit = circuit([source(5), resistor('R1', 'a1', 'a5', 330), led('D1', 'b5', 'a9')], ['T+2', 'b1'], ['b9', 'T-2']);
  add('led + resistor', ledCircuit);
  add('series leds', circuit([source(5), resistor('R1', 'a1', 'a5', 100), led('D1', 'b5', 'a9'), led('D2', 'b9', 'a13')], ['T+2', 'b1'], ['b13', 'T-2']));
  add('below threshold', circuit([source(3), resistor('R1', 'a1', 'a5', 100), led('D1', 'b5', 'a9'), led('D2', 'b9', 'a13')], ['T+2', 'b1'], ['b13', 'T-2']));
  add('two parallel leds, own resistors', circuit([source(5),
    resistor('R1', 'a1', 'a5', 330), led('D1', 'b5', 'a9', 2), resistor('R2', 'a13', 'a17', 220), led('D2', 'b17', 'a21', 3)],
  ['T+2', 'b1'], ['b9', 'T-2'], ['T+3', 'b13'], ['b21', 'T-3']));
  const shared = (vf2) => circuit([source(5), resistor('R1', 'a1', 'a5', 330), led('D1', 'b5', 'a9', 2), led('D2', 'c5', 'c9', vf2)], ['T+2', 'b1'], ['b9', 'T-2']);
  add('shared resistor, clamping led', shared(3));
  add('shared resistor, identical vf (singular)', shared(2));
  add('two identical led chains (singular)', circuit([source(5), resistor('R1', 'a1', 'a5', 330),
    led('D1', 'b5', 'a9'), led('D2', 'b9', 'a13'), led('D3', 'c5', 'a17'), led('D4', 'b17', 'c13')], ['T+2', 'b1'], ['b13', 'T-2']));
  add('exactly at threshold', circuit([source(2), resistor('R1', 'a1', 'a5', 330), led('D1', 'b5', 'a9')], ['T+2', 'b1'], ['b9', 'T-2']));
  add('reversed led', circuit([source(5), resistor('R1', 'a1', 'a5', 330), led('D1', 'a9', 'b5')], ['T+2', 'b1'], ['b9', 'T-2']));
  add('reversed + forward led', circuit([source(5), resistor('R1', 'a1', 'a5', 330), led('D1', 'b5', 'a9'), led('D2', 'a13', 'b9')], ['T+2', 'b1'], ['b13', 'T-2']));
  const pushed = (closed) => circuit([source(5), button('S1', 'a1', 'a3', closed), resistor('R1', 'b3', 'a7', 1000)], ['T+2', 'b1'], ['b7', 'T-2']);
  add('button closed', pushed(true));
  add('button open', pushed(false));
  add('open resistor', circuit([source(5), resistor('R1', 'a1', 'a5', 330)], ['T+2', 'b1']));
  add('floating part', circuit([...series.components, resistor('R9', 'f20', 'f25', 100)], ['T+2', 'b1'], ['b9', 'T-2']));
  add('floating loop', circuit([...series.components, resistor('R8', 'f20', 'f25', 100), resistor('R9', 'g20', 'g25', 100)], ['T+2', 'b1'], ['b9', 'T-2']));
  add('empty circuit', circuit([]));
  add('no source', circuit([resistor('R1', 'a1', 'a5', 1)]));
  add('short by wire', circuit([source(5)], ['T+2', 'T-2']));
  add('short by closed button', circuit([source(5), button('S1', 'a1', 'a3', true)], ['T+2', 'b1'], ['b3', 'T-2']));
  add('short on same strip', circuit([source(5, 'a1', 'b1')]));
  add('conflicting sources', circuit([source(5), source(9, 'T+2', 'T-2', 'V2')]));
  add('equal parallel sources', circuit([source(5), source(5, 'T+2', 'T-2', 'V2'), resistor('R1', 'T+3', 'T-3', 10)]));
  add('two closed buttons in parallel', circuit([source(5), button('S1', 'a1', 'a3', true), button('S2', 'b1', 'b3', true), resistor('R1', 'c3', 'a7', 100)], ['T+2', 'c1'], ['b7', 'T-2']));
  add('led without current limit', circuit([source(5), led('D1', 'T+2', 'T-2'), resistor('R1', 'T+3', 'T-3', 100)]));
  for (const value of [0, -1, NaN, Infinity, '100', undefined, 1e12, 0.1, 1e7, 0.09999999999999999, 10000001]) {
    add(`resistance ${String(value)}`, circuit([source(5), resistor('R1', 'a1', 'a5', value)]));
  }
  add('source 0 V', circuit([source(0)]));
  add('source 48 V into 0.1 ohm', circuit([source(48), resistor('R1', 'a1', 'a5', 0.1)], ['T+2', 'b1'], ['b5', 'T-2']));
  add('led vf -2', circuit([source(5), led('D1', 'a1', 'a5', -2)]));
  add('led vf 10 and 0.1 edges', circuit([source(48), resistor('R1', 'a1', 'a5', 100), led('D1', 'b5', 'a9', 10), led('D2', 'b9', 'a13', 0.1)], ['T+2', 'b1'], ['b13', 'T-2']));
  add('led vf equals source minus tiny', circuit([source(2.000001), resistor('R1', 'a1', 'a5', 330), led('D1', 'b5', 'a9')], ['T+2', 'b1'], ['b9', 'T-2']));
  add('led vf within voltage epsilon', circuit([source(2.0000005), resistor('R1', 'a1', 'a5', 330), led('D1', 'b5', 'a9')], ['T+2', 'b1'], ['b9', 'T-2']));
  add('tiny resistor current vs epsilon', circuit([source(0.1), resistor('R1', 'a1', 'a5', 1e7)], ['T+2', 'b1'], ['b5', 'T-2']));
  add('button state string', circuit([source(5), button('S1', 'a1', 'a3', 'yes')]));
  add('bad hole z1', circuit([source(5), resistor('R1', 'z1', 'a5', 1)]));
  add('occupied rail hole', circuit([source(5), resistor('R1', 'T+1', 'a5', 1)]));
  add('same hole twice', circuit([source(5), resistor('R1', 'a5', 'a5', 1)]));
  add('wire on occupied hole', circuit([source(5)], ['T+1', 'a1']));
  add('duplicate id', circuit([source(5), source(5, 'a1', 'a2')]));
  add('null input', null);
  add('led search limit 0', ledCircuit, 0);
  add('led search limit 1', ledCircuit, 1);
  add('led search limit 2', ledCircuit, 2);
  add('led search limit NaN', ledCircuit, NaN);
  add('led search limit 1.5', ledCircuit, 1.5);
  add('led search limit Infinity', ledCircuit, Infinity);
  add('led search limit -3', ledCircuit, -3);
  // The malformed documents from the save/load tests, fed to the solver directly.
  const doc = (patch) => ({ components: [], wires: [], ...patch });
  const malformed = [
    '', 42, [], doc({ components: {} }), doc({ wires: null }), doc({ components: [null] }), doc({ wires: [null] }),
    doc({ components: [{ id: 'X', type: 'CAPACITOR', pins: ['a1', 'a2'] }] }),
    doc({ components: [{ id: 'X', type: 'toString', pins: ['a1', 'a2'] }] }),
    doc({ components: [{ id: 'X', type: 'RESISTOR', pins: ['a1'], resistanceOhm: 1 }] }),
    doc({ components: [resistor('__proto__', 'a1', 'a2', 1)] }),
    doc({ components: [resistor('x'.repeat(65), 'a1', 'a2', 1)] }),
    doc({ components: [resistor('x'.repeat(64), 'a1', 'a2', 1)] }),
    doc({ components: [resistor('R1', 'a1', 'a2', -5)] }),
    doc({ components: [resistor('R1', ['a1'], 'a2', 5)] }),
    doc({ components: [resistor('R1', 'a1', 'zz', 5)] }),
    doc({ wires: [{ id: 'W1', from: 'a1', to: 5 }] }),
    doc({ components: Array.from({ length: 65 }, (_, i) => resistor(`R${i}`, 'a1', 'a2', 1)) }),
    doc({ wires: Array.from({ length: 129 }, (_, i) => ({ id: `W${i}`, from: 'a1', to: 'a2' })) }),
    doc({ components: [{ ...source(5), evil: true }], extra: 1 }),
    doc({ components: [source(5), resistor('constructor', 'a1', 'a2', 10), resistor('toString', 'a3', 'a4', 10)], wires: [{ id: 'W1', from: 'T+2', to: 'a1' }, { id: 'W2', from: 'a2', to: 'T-2' }, { id: 'W3', from: 'a3', to: 'T+3' }, { id: 'W4', from: 'a4', to: 'T-3' }] }),
  ];
  malformed.forEach((input, i) => add(`malformed document ${i}`, input));

  // ---- seeded random breadboard circuits ----
  function mulberry32(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rand = mulberry32(0xad715);
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const voltages = [0.1, 1.5, 3, 3.3, 5, 5, 9, 12, 24, 48];
  const resistances = [0.1, 1, 10, 100, 220, 330, 330, 470, 1000, 4700, 1e4, 1e5, 1e6, 1e7];
  const forwards = [0.1, 1.8, 2, 2, 2, 2.1, 3, 3.3, 5, 10];
  const letters = 'abcdefghij';
  const holePool = [];
  for (let col = 1; col <= 7; col++) for (const row of letters) holePool.push(`${row}${col}`);
  for (const rail of ['T+', 'T-', 'B+', 'B-']) for (let n = 1; n <= 8; n++) holePool.push(`${rail}${n}`);
  const randomCircuit = () => {
    const free = holePool.filter((hole) => !/^T[+-][1-9]$/.test(hole) || Number(hole.slice(2)) > 4); // T+1..T-4 hold source leads
    const take = () => {
      const [hole] = free.splice(Math.floor(rand() * free.length), 1);
      return rand() < 0.005 ? pick(['k3', 'a0', 'T1', 'a31', 5]) : rand() < 0.005 ? pick(holePool) : hole;
    };
    const components = [];
    const sources = rand() < 0.93 ? 1 + (rand() < 0.2 ? 1 : 0) : 0;
    const total = sources + 1 + Math.floor(rand() * 9);
    for (let i = 0; i < total; i++) {
      const kind = i < sources ? 'SOURCE' : pick(['RESISTOR', 'RESISTOR', 'RESISTOR', 'LED', 'LED', 'LED', 'BUTTON', 'SOURCE']);
      const id = `${kind[0]}${i}`;
      // Sources prefer opposite rails so that most circuits are powered.
      const pins = kind === 'SOURCE' && i < 4 && rand() < 0.85 ? [`T+${i + 1}`, `T-${i + 1}`] : [take(), take()];
      if (kind === 'SOURCE') components.push({ id, type: kind, pins, voltageV: rand() < 0.02 ? pick([0, 49, -1]) : pick(voltages) });
      else if (kind === 'RESISTOR') components.push({ id, type: kind, pins, resistanceOhm: rand() < 0.02 ? pick([0, -5, 1e8, NaN]) : pick(resistances) });
      else if (kind === 'LED') components.push({ id, type: kind, pins, forwardVoltageV: rand() < 0.02 ? pick([0, 11, -2]) : pick(forwards) });
      else components.push({ id, type: kind, pins, closed: rand() < 0.5 });
    }
    const wires = [];
    const wireCount = Math.floor(rand() * 9);
    for (let i = 0; i < wireCount; i++) {
      // Wires land in columns (mostly), joining parts, and to rails to feed them.
      wires.push({ id: `W${i}`, from: take(), to: take() });
    }
    const invalidId = rand() < 0.01;
    if (invalidId && components.length > 1) components[1].id = components[0].id;
    return { components, wires };
  };
  const RANDOM_CASES = 600;
  for (let i = 0; i < RANDOM_CASES; i++) add(`random #${i}`, randomCircuit(), rand() < 0.05 ? pick([0, 1, 2, 3]) : undefined);

  // ---- comparison ----
  let numbers = 0;
  let differences = 0;
  let jsonDifferences = 0;
  let maxAbsDiff = 0;
  const outcomes = new Map();
  const walk = (a, b) => {
    if (typeof a === 'number' && typeof b === 'number') {
      numbers++;
      const diff = Math.abs(a - b);
      if (diff > maxAbsDiff) maxAbsDiff = diff;
    } else if (a && b && typeof a === 'object' && typeof b === 'object') {
      for (const key of Object.keys(a)) if (key in b) walk(a[key], b[key]);
    }
  };
  const run = (fn, input, limit) => {
    try { return { value: fn(input, limit) }; } catch (error) { return { thrown: String(error) }; }
  };
  for (const { name, input, limit } of cases) {
    const ts = run(e.solveCircuit, input, limit);
    const rust = run(solveWasm, input, limit);
    try {
      assert.deepStrictEqual(rust, ts);
      assert.equal(JSON.stringify(rust), JSON.stringify(ts), 'JSON key order / text');
    } catch (error) {
      if (JSON.stringify(rust) !== JSON.stringify(ts)) jsonDifferences++;
      differences++;
      console.error(`DIFFERENCE in "${name}":\n${String(error.message).slice(0, 1500)}`);
    }
    if (ts.value && rust.value) walk(ts.value, rust.value);
    const invalid = ts.value?.diagnostics.some((d) => /^INVALID_|^OCCUPIED_/.test(d.code));
    const label = ts.thrown ? 'TS threw' : ts.value.solved ? 'solved' : invalid ? 'rejected input' : ts.value.diagnostics[0].code;
    outcomes.set(label, (outcomes.get(label) ?? 0) + 1);
  }

  // ---- representative timing (informational) ----
  const ladder = { components: [source(5)], wires: [] };
  for (let k = 1; k <= 20; k++) {
    ladder.components.push(resistor(`R${k}`, `a${k}`, `f${k}`, 330 + k), led(`D${k}`, `g${k}`, `T-${k + 1}`, 2 + (k % 3) * 0.1));
    ladder.wires.push({ id: `W${k}`, from: `T+${k + 1}`, to: `b${k}` });
  }
  assert.deepStrictEqual(solveWasm(ladder), e.solveCircuit(ladder), 'timing circuit must be in parity');
  assert.equal(e.solveCircuit(ladder).solved, true);
  const time = (fn, rounds) => {
    for (let i = 0; i < 20; i++) fn(ladder);
    const start = process.hrtime.bigint();
    for (let i = 0; i < rounds; i++) fn(ladder);
    return Number(process.hrtime.bigint() - start) / 1e6 / rounds;
  };
  const tsMs = time(e.solveCircuit, 300);
  const wasmMs = time(solveWasm, 300);

  console.log(`circuits compared:      ${cases.length} (${cases.length - RANDOM_CASES} fixed, ${RANDOM_CASES} seeded random)`);
  console.log(`outcomes:               ${[...outcomes].map(([k, v]) => `${k}=${v}`).join(', ')}`);
  console.log(`numeric fields compared: ${numbers}`);
  console.log(`differences:            ${differences} (JSON text differences: ${jsonDifferences})`);
  console.log(`max abs diff:           ${maxAbsDiff}`);
  console.log(`timing (41-part ladder, mean of 300): TypeScript ${tsMs.toFixed(3)} ms, Rust/WASM incl. JSON in/out ${wasmMs.toFixed(3)} ms`);
  if (differences) process.exitCode = 1;
  else console.log('Circuit parity: Rust/WASM matches TypeScript bit-for-bit on every circuit.');
} catch (error) {
  console.error('Circuit parity test failed:', error);
  process.exitCode = 1;
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
