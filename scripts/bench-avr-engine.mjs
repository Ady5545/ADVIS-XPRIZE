// Time to emulate with each engine through the worker's code path (createRunner + step, the loop in avr.worker.ts without
// postMessage), in node. Reports p50/p95 per program and engine and the percentage reduction of Rust/WASM versus avr8js.
//   node scripts/bench-avr-engine.mjs [--iterations N] [--rust-iterations N] [--programs BLINK,SERIAL,RAPID] [--horizon-ms N]
// Workloads: BLINK and SERIAL emulated for the full 60 s limit; RAPID until the MAX_PIN_EVENTS cap ends the run.
import { createRequire } from 'node:module';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { build } from 'esbuild';
import { BLINK, RAPID, SERIAL, pad } from './lib/avr-programs.mjs';

const args = process.argv.slice(2);
const flag = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : fallback; };
const ITER = Number(flag('--iterations', 30));
const RUST_ITER = Number(flag('--rust-iterations', ITER));
const WANT = (flag('--programs', 'BLINK,SERIAL,RAPID')).split(',');
const HORIZON = Number(flag('--horizon-ms', 60_000));

if (spawnSync(process.execPath, ['scripts/build-avr-wasm.mjs'], { stdio: 'ignore' }).status !== 0) throw new Error('wasm build failed');
const dir = await mkdtemp(join(process.cwd(), '.advis-avr-bench-'));
try {
  const outfile = join(dir, 'engines.cjs');
  await build({
    stdin: { contents: "export * from './src/electronics/avrCore'; export * from './src/electronics/avrRust';", resolveDir: process.cwd(), loader: 'ts' },
    outfile, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent',
  });
  const { createRunner, createRustEmulator, instantiateAvrWasm, CHUNK_MS, LOOKAHEAD_MS } = createRequire(import.meta.url)(outfile);
  const wasm = await instantiateAvrWasm(await readFile('rust/advis-avr/pkg/advis_avr.wasm'));
  const rustFactory = (p) => createRustEmulator(wasm, p);
  const programs = { BLINK: pad(BLINK), SERIAL: pad(SERIAL), RAPID: pad(RAPID) };

  /** Same as the worker: need the horizon, then step chunks until the runner has nothing to do or reports done. */
  const run = (program, factory) => {
    const t0 = process.hrtime.bigint();
    const runner = createRunner(program, CHUNK_MS, LOOKAHEAD_MS, factory);
    runner.need(HORIZON);
    let events = 0, last = null;
    while (runner.wantsWork()) { last = runner.step(); events += last.times.length; if (last.done) break; }
    return { ms: Number(process.hrtime.bigint() - t0) / 1e6, events, frontier: last.frontierMs, done: last.done };
  };
  const pct = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)]; };
  const rows = [];
  for (const name of WANT) {
    const program = programs[name];
    // Interleave warm-ups and measurements so both engines see the same machine state.
    const jsT = [], rsT = [];
    let ref = null;
    run(program, undefined); run(program, rustFactory); // warm-up (JIT, wasm tier-up)
    for (let i = 0; i < Math.max(ITER, RUST_ITER); i++) {
      if (i < ITER) { const r = run(program, undefined); jsT.push(r.ms); ref = r; }
      if (i < RUST_ITER) { const r = run(program, rustFactory); rsT.push(r.ms); if (ref && (r.events !== ref.events || r.frontier !== ref.frontier)) throw new Error(`${name}: engines disagree (${r.events}/${r.frontier} vs ${ref.events}/${ref.frontier})`); }
    }
    const row = { program: name, emulatedMs: ref.frontier, pinChanges: ref.events, jsN: jsT.length, rustN: rsT.length,
      js_p50: pct(jsT, 0.5), js_p95: pct(jsT, 0.95), rust_p50: pct(rsT, 0.5), rust_p95: pct(rsT, 0.95) };
    row.reduction_p50 = (1 - row.rust_p50 / row.js_p50) * 100;
    row.reduction_p95 = (1 - row.rust_p95 / row.js_p95) * 100;
    row.speedup_p50 = row.js_p50 / row.rust_p50;
    rows.push(row);
    console.log(JSON.stringify(Object.fromEntries(Object.entries(row).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 100) / 100 : v]))));
  }
} finally {
  await rm(dir, { recursive: true, force: true });
}
