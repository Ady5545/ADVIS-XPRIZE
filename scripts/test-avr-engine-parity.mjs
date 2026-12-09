// End-to-end parity of the two emulation engines behind avrCore's runner: the avr8js engine (createEmulator) and the Rust/WASM
// engine (avrRust.ts createRustEmulator). Both are driven through the same chunk loop the worker uses and EVERY AvrBatch
// (times, masks, lines, frontierMs, done, truncated) is compared for equality, chunk by chunk, until the program finishes or the
// horizon is reached. Corpus: BLINK, SERIAL, RAPID (runs into the MAX_PIN_EVENTS cap), a serial line spammer (hits
// MAX_SERIAL_LINES and MAX_SERIAL_LINE_CHARS), a PWM + timer-interrupt program, and seeded random peripheral programs.
//   node scripts/test-avr-engine-parity.mjs [--full] [--seed N] [--random N]
// --full runs BLINK and SERIAL to the real 60 s limit (about a minute); the default horizon is 4 s of emulated time.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { build } from 'esbuild';
import { BLINK, RAPID, SERIAL, ldi, out, pad, randomProgram, rng, sts } from './lib/avr-programs.mjs';

const args = process.argv.slice(2);
const flag = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? Number(args[i + 1]) : fallback; };
const FULL = args.includes('--full');
const SEED = flag('--seed', 424242);
const RANDOM = flag('--random', 8);

if (spawnSync(process.execPath, ['scripts/build-avr-wasm.mjs'], { stdio: 'inherit' }).status !== 0) throw new Error('wasm build failed');
const dir = await mkdtemp(join(process.cwd(), '.advis-avr-engine-parity-'));
try {
  const outfile = join(dir, 'engines.cjs');
  await build({
    stdin: {
      contents: "export * from './src/electronics/avrCore'; export * from './src/electronics/avrRust';",
      resolveDir: process.cwd(), loader: 'ts',
    },
    outfile, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent',
  });
  const core = createRequire(import.meta.url)(outfile);
  const { createEmulator, createRunner, createRustEmulator, instantiateAvrWasm, MAX_PIN_EVENTS, MAX_SERIAL_LINES, MAX_SERIAL_LINE_CHARS, CHUNK_MS, LOOKAHEAD_MS } = core;
  const wasm = await instantiateAvrWasm(await readFile('rust/advis-avr/pkg/advis_avr.wasm'));
  const rustFactory = (program) => createRustEmulator(wasm, program);

  // Serial spammer: 250 'A' then '\n', forever, UBRR0 = 0. Lines are capped at 200 characters; only 500 lines are kept.
  const SPAM = [ldi(16, 8), ...sts(16, 0xc1), ldi(20, 250), ldi(18, 0x41), ...sts(18, 0xc6), 0x944a, 0xf7d9, ldi(18, 10), ...sts(18, 0xc6), 0xcff6];
  // Timer0 fast PWM on OC0A with the overflow interrupt toggling PB5 (ISR at vector 0x20).
  const PWM = pad([0x940c, 0x0040]);
  PWM.set([0x940c, 0x0030], 0x20);
  PWM.set([0xb385 /* in r24,PORTB */, ldi(25, 0x20), 0x2789 /* eor r24,r25 */, out(0x25, 24), 0x9518], 0x30);
  PWM.set([ldi(16, 0x83), out(0x44, 16), ldi(16, 1), out(0x45, 16), ldi(16, 1), ...sts(16, 0x6e), ldi(16, 0x60), out(0x2a, 16),
    ldi(16, 128), out(0x47, 16), ldi(16, 0x20), out(0x24, 16), 0x9478, 0xcfff], 0x40);

  const chunks = (factory, program, horizonMs, chunkMs) => {
    const emulator = factory(program);
    const batches = [];
    for (let target = 0; ;) {
      target = Math.min(60_000, target + chunkMs);
      emulator.runTo(target);
      const batch = emulator.take();
      batches.push(batch);
      if (batch.done || batch.frontierMs >= horizonMs) break;
    }
    emulator.dispose?.();
    return batches;
  };
  const stats = [];
  const compare = (name, program, horizonMs, chunkMs = CHUNK_MS) => {
    const a = chunks(createEmulator, program, horizonMs, chunkMs);
    const b = chunks(rustFactory, program, horizonMs, chunkMs);
    assert.equal(b.length, a.length, `${name}: chunk count`);
    let pins = 0, lines = 0;
    for (let i = 0; i < a.length; i++) {
      assert.deepStrictEqual(b[i], a[i], `${name}: batch ${i} differs`);
      pins += a[i].times.length; lines += a[i].lines.length;
    }
    const last = a[a.length - 1];
    stats.push({ name, chunks: a.length, chunkMs, pinChanges: pins, serialLines: lines, frontierMs: last.frontierMs, done: last.done, truncated: last.truncated });
    return { pins, lines, last };
  };

  const blinkHorizon = FULL ? 60_000 : 4000;
  compare('BLINK', pad(BLINK), blinkHorizon);
  compare('BLINK 40ms chunks', pad(BLINK), 1500, 40);
  const serial = compare('SERIAL', pad(SERIAL), blinkHorizon);
  assert.equal(serial.lines, 1, 'SERIAL sends "H" and a newline');
  const rapid = compare('RAPID (to the pin-event cap)', pad(RAPID), 5000);
  assert.equal(rapid.last.truncated, true, 'RAPID hits MAX_PIN_EVENTS');
  assert.equal(rapid.last.done, true);
  assert.equal(rapid.pins, MAX_PIN_EVENTS, 'exactly MAX_PIN_EVENTS pin changes are recorded');
  const spam = compare('SPAM (serial limits)', pad(SPAM), 400);
  assert.equal(spam.lines, MAX_SERIAL_LINES, 'serial lines capped');
  compare('PWM + overflow interrupt', PWM, 1500);
  const R = rng(SEED);
  for (let i = 0; i < RANDOM; i++) compare(`random #${i}`, randomProgram(R, [512, 2048, 16384][i % 3]), 1000, [250, 100, 37][i % 3]);

  // The runner (what the worker drives), with the Rust factory, must also behave identically, need by need.
  for (const [name, program] of [['BLINK', pad(BLINK)], ['PWM', PWM]]) {
    const a = createRunner(program), b = createRunner(program, CHUNK_MS, LOOKAHEAD_MS, rustFactory);
    for (const need of [0, 500, 3300, 3300, 9000]) {
      a.need(need); b.need(need);
      assert.equal(b.wantsWork(), a.wantsWork());
      while (a.wantsWork()) assert.deepStrictEqual(b.step(), a.step(), `${name}: runner need ${need}`);
    }
  }

  // Limits that live in Rust are the same numbers as avrCore's.
  assert.equal(MAX_SERIAL_LINE_CHARS, 200);
  const longest = Math.max(...chunks(rustFactory, pad(SPAM), 100, 50).flatMap((b) => b.lines.map((l) => l.text.length)));
  assert.equal(longest, MAX_SERIAL_LINE_CHARS, 'long serial lines are cut at MAX_SERIAL_LINE_CHARS');
  for (const s of stats) console.log(JSON.stringify(s));
  console.log(`AVR engine parity passed: ${stats.length} programs, ${stats.reduce((n, s) => n + s.chunks, 0)} batches compared for exact equality.`);
} finally {
  await rm(dir, { recursive: true, force: true });
}
