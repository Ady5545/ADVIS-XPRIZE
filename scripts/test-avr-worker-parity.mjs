import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const require = createRequire(import.meta.url);
const {
  AVRIOPort, AVRTimer, AVRUSART, CPU, PinState, avrInstruction,
  portBConfig, portDConfig, timer0Config, timer1Config, timer2Config, usart0Config,
} = require('avr8js');

const dir = await mkdtemp(join(process.cwd(), '.advis-avr-parity-'));
const record = (address, words) => {
  const data = words.flatMap((w) => [w & 0xff, w >> 8]);
  const bytes = [data.length, address >> 8, address & 0xff, 0, ...data];
  bytes.push((-bytes.reduce((a, b) => a + b, 0)) & 0xff);
  return `:${bytes.map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
};
const hex = (words) => `${record(0, words)}\n:00000001FF\n`;
const wait = [0xe024, 0xee32, 0xe040, 0x5041, 0x4030, 0x4020, 0xf7e1];
const BLINK = [0x9a25, 0x9a2d, ...wait, 0x982d, ...wait, 0xcfef];
const SERIAL = [0xe008, 0x9300, 0x00c1, 0xe408, 0x9300, 0x00c6, ...wait, 0xe00a, 0x9300, 0x00c6, 0xcfff];
// DDRB5 and DDRD2 outputs; forever: set PB5, set PD2, clear PB5, clear PD2 (6 clock cycles per pin pair).
const RAPID = [0x9a25, 0x9a52, 0x9a2d, 0x9a5a, 0x982d, 0x985a, 0xcffb];

// The original synchronous loadHex, kept verbatim as the independent reference.
function legacyLoad(program) {
  const CLOCK_HZ = 16_000_000, MAX_EMULATED_MS = 60_000;
  const cpu = new CPU(program);
  for (const config of [timer0Config, timer1Config, timer2Config]) new AVRTimer(cpu, config);
  const portD = new AVRIOPort(cpu, portDConfig);
  const portB = new AVRIOPort(cpu, portBConfig);
  const usart = new AVRUSART(cpu, usart0Config, CLOCK_HZ);
  const now = () => (cpu.cycles / CLOCK_HZ) * 1000;
  const events = [], lines = [];
  let pins = {}, partial = '';
  const watch = (port, first, count) => port.addListener(() => {
    const next = { ...pins };
    for (let bit = 0; bit < count; bit++) next[`D${first + bit}`] = port.pinState(bit) === PinState.High;
    if (Object.keys(next).every((key) => next[key] === pins[key])) return;
    pins = next;
    events.push({ t: now(), pins });
  });
  watch(portD, 0, 8);
  watch(portB, 8, 6);
  usart.onByteTransmit = (byte) => {
    if (byte === 10) { if (lines.length < 500) lines.push({ t: now(), text: partial }); partial = ''; }
    else if (byte !== 13 && partial.length < 200) partial += String.fromCharCode(byte);
  };
  const runTo = (timeMs) => {
    const target = (Math.min(MAX_EMULATED_MS, Math.max(0, timeMs)) / 1000) * CLOCK_HZ;
    while (cpu.cycles < target) { avrInstruction(cpu); cpu.tick(); }
  };
  return {
    pinsAt: (timeMs) => {
      runTo(timeMs);
      let low = 0, high = events.length;
      while (low < high) { const middle = (low + high) >> 1; if (events[middle].t <= timeMs) low = middle + 1; else high = middle; }
      return low ? events[low - 1].pins : {};
    },
    serialAt: (timeMs) => { runTo(timeMs); return lines.filter((line) => line.t <= timeMs).map((line) => line.text); },
    events: () => events.length,
  };
}

let comparisons = 0;
const counts = {};
try {
  const outfile = join(dir, 'core.cjs');
  await build({ entryPoints: [resolve('src/electronics/avrCore.ts')], outfile, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent' });
  const core = require(outfile);
  const { parseHex, runChunked, createRunner, AvrHistory, loadHexSync, CHUNK_MS, LOOKAHEAD_MS } = core;

  const check = async (name, words, horizonMs, times, chunkMs = CHUNK_MS, alsoSync = true) => {
    const flash = parseHex(hex(words));
    // Quirk of the original: a cold first read at t = 0 runs no instruction, so it misses the pin events the
    // first instruction records at t = 0 and returns {}; any later read (and the new history) includes them.
    // Both are warmed with a read at t = 1 ms so the comparison is order independent.
    const cold = legacyLoad(flash).pinsAt(0);
    const legacy = legacyLoad(flash);
    // The original is order dependent for a change stamped exactly at the time read (the instruction that makes it
    // has not run yet on a cold read), so the reference is read warm: emulated past every time first.
    legacy.pinsAt(horizonMs + 1);
    const warmZero = legacy.pinsAt(0);
    if (Object.keys(cold).length === 0 && Object.keys(warmZero).length > 0) counts[name + ' cold t=0 quirk'] = 'original returned {} on a cold first read';
    const expected = new Map(times.map((t) => [t, { pins: legacy.pinsAt(t), serial: legacy.serialAt(t) }]));
    const sync = loadHexSync(hex(words));
    assert.equal(sync.error, null);
    if (alsoSync) sync.pinsAt(horizonMs + 1);
    let n = 0;
    for (const t of alsoSync ? times : []) {
      assert.deepEqual(sync.pinsAt(t), expected.get(t).pins, `${name}: sync core pinsAt(${t})`);
      assert.deepEqual(sync.serialAt(t), expected.get(t).serial, `${name}: sync core serialAt(${t})`);
      n += 2;
    }

    // The worker path: chunked batches applied to a history, checked while the frontier advances.
    const history = new AvrHistory();
    assert.equal(history.isReady(0), false, `${name}: nothing is ready before the first batch`);
    let batches = 0, midChecks = 0, maxFrontier = -1;
    runChunked(flash, (batch) => {
      assert.ok(batch.frontierMs >= maxFrontier, `${name}: frontier never goes backwards`);
      maxFrontier = batch.frontierMs;
      history.apply(batch);
      batches++;
      assert.equal(history.isReady(history.frontierMs() - 0.001), true);
      if (!history.done) assert.equal(history.isReady(history.frontierMs()), false, `${name}: the frontier itself and beyond are pending`);
      for (const t of times) {
        if (!history.isReady(t)) continue;
        assert.deepEqual(history.pinsAt(t), expected.get(t).pins, `${name}: partial pinsAt(${t}) at frontier ${history.frontierMs()}`);
        assert.deepEqual(history.serialAt(t), expected.get(t).serial, `${name}: partial serialAt(${t})`);
        midChecks += 2;
      }
    }, () => history.frontierMs() >= horizonMs && !history.done, chunkMs);
    for (const t of times) {
      if (history.isReady(t)) {
        assert.deepEqual(history.pinsAt(t), expected.get(t).pins, `${name}: final pinsAt(${t})`);
        assert.deepEqual(history.serialAt(t), expected.get(t).serial, `${name}: final serialAt(${t})`);
        n += 2;
      }
    }
    counts[name] = { times: times.length, finalComparisons: n, whileAdvancing: midChecks, batches, events: legacy.events() };
    comparisons += n + midChecks;
    return history;
  };

  // Times around every 250 ms chunk boundary, plus off-grid and out-of-order reads.
  const around = (horizon, step = CHUNK_MS) => {
    const times = [0];
    for (let b = step; b <= horizon; b += step) times.push(b - 0.001, b, b + 0.001, b + 1);
    for (let i = 0; i < 60; i++) times.push(((i * 7919) % (horizon * 100)) / 100);
    times.push(horizon / 2, 1, 150, 50, 250, 350, 50, 0, horizon);
    return times.filter((t) => t <= horizon);
  };

  await check('BLINK', BLINK, 3000, around(3000));
  // About 8 million pin changes a second, so a short horizon (the recording cap is 4 million) and small chunks.
  await check('RAPID', RAPID, 300, around(300, 50), 50);
  // Demand-driven partial runs, as the worker does them: emulate only until the frontier is LOOKAHEAD_MS past the
  // furthest need, idle, then continue when more is requested. Reads below the frontier must match the original.
  {
    const flash = parseHex(hex(BLINK));
    const legacy = legacyLoad(flash);
    legacy.pinsAt(9000);
    const history = new AvrHistory();
    const asked = [];
    history.onNeed = (t) => asked.push(t);
    const runner = createRunner(flash);
    const pump = () => { let chunks = 0; while (runner.wantsWork()) { history.apply(runner.step()); chunks++; } return chunks; };
    let demandChecks = 0;
    const verify = (label) => {
      for (let t = 0; t < history.frontierMs(); t += 37.3) {
        assert.equal(history.isReady(t), true);
        assert.deepEqual(history.pinsAt(t), legacy.pinsAt(t), `demand ${label}: pinsAt(${t})`);
        demandChecks++;
      }
    };
    assert.equal(history.isReady(0), false, 'nothing is ready before the first chunk');
    const first = pump(); // initial need is 0, so only the lookahead is emulated
    assert.ok(history.frontierMs() > LOOKAHEAD_MS && history.frontierMs() <= LOOKAHEAD_MS + CHUNK_MS + 1, `initial frontier ${history.frontierMs()} stops just past the lookahead`);
    assert.equal(history.done, false);
    assert.equal(pump(), 0, 'idle once the lookahead is satisfied');
    history.pinsAt(100); history.isReady(100); history.isReady(50);
    assert.deepEqual(asked, [0, 100], 'needs are deduplicated and only ever rise');
    verify('initial');
    assert.equal(history.isReady(history.frontierMs()), false, 'the frontier itself is pending');
    runner.need(0);
    assert.equal(runner.wantsWork(), false, 'a need inside the lookahead causes no more work');
    runner.need(3200);
    const second = pump();
    assert.ok(second > 0 && history.frontierMs() > 3200 + LOOKAHEAD_MS && history.frontierMs() <= 3200 + LOOKAHEAD_MS + CHUNK_MS + 1, `second frontier ${history.frontierMs()}`);
    verify('second');
    runner.need(7000);
    pump();
    assert.equal(history.done, false, 'a bounded need does not run to the 60 s limit');
    verify('third');
    comparisons += demandChecks;
    counts.DEMAND = { firstRunChunks: first, secondRunChunks: second, comparisons: demandChecks };
  }

  // SERIAL runs to the real limit: t = 60 s, beyond the limit, and a read far past it.
  const full = [...around(2000), 59_999.999, 60_000, 60_001, 90_000, 1e9];
  const history = await check('SERIAL', SERIAL, 60_000, full, CHUNK_MS, false);
  assert.equal(history.done, true);
  assert.equal(history.isReady(1e9), true, 'a finished emulation never reports pending');
  assert.equal(history.limitMs, 60_000);
  assert.deepEqual(history.serialAt(500), ['H']);

  const total = Object.values(counts).reduce((sum, c) => sum + (c.times ?? 0), 0);
  assert.ok(total >= 200, `needs at least 200 read times, got ${total}`);
  console.log(JSON.stringify(counts));
  console.log(`AVR worker parity passed: ${total} read times, ${comparisons} deep-equal comparisons against the original synchronous implementation.`);
} finally {
  await rm(dir, { recursive: true, force: true });
}
