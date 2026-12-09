// Lockstep differential test of the FULL Rust/WASM Uno emulator (CPU + clock events + interrupts + timers 0-2 + ports D/B +
// USART0, rust/advis-avr `advis_avr_new_uno`) against avr8js wired exactly like src/electronics/avrCore.ts.
// After EVERY instruction (`avrInstruction; tick`) it compares: pc, cycles, the whole 8448-byte data space, the pending
// interrupt queue (next/max interrupt, every pending address and its `constant`), the clock-event queue (cycle and kind, in
// order), every timer field avr8js exposes, the GPIO port internals and external-clock listeners, and the recorded pin
// changes and serial lines emitted by that instruction. Corpus: BLINK, SERIAL, RAPID (scripts/test-avr-worker-parity.mjs) and
// seeded random programs with a valid vector table (ISRs that RETI) that write random TCCR/OCR/TCNT/TIMSK/TIFR/UBRR/UCSR/UDR/
// DDR/PORT/PIN/EIMSK/PCMSK values at random times, enable interrupts and sometimes jump the cycle counter forward.
//   node scripts/test-avr-rust-peripherals-parity.mjs [--random-only | --fixed-only] [--seed N] [--programs N] [--steps N]
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { build } from 'esbuild';
import { BLINK, RAPID, SERIAL, VECTORS, classify, pad, randomProgram, rng, CLASSES } from './lib/avr-programs.mjs';

const args = process.argv.slice(2);
const flag = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? Number(args[i + 1]) : fallback; };
const SEED = flag('--seed', 20260608);
const PROGRAMS = flag('--programs', 800);
const STEPS = flag('--steps', 2600);
const FIXED = !args.includes('--random-only');
const RANDOM = !args.includes('--fixed-only');
const CLOCK_HZ = 16_000_000;

if (spawnSync(process.execPath, ['scripts/build-avr-wasm.mjs'], { stdio: 'inherit' }).status !== 0) throw new Error('wasm build failed');
const dir = await mkdtemp(join(process.cwd(), '.advis-avr-periph-parity-'));
try {
  const outfile = join(dir, 'avr8js.cjs');
  await build({
    stdin: {
      contents: "export { CPU, AVRTimer, AVRIOPort, AVRUSART, PinState, avrInstruction, portBConfig, portDConfig, timer0Config, timer1Config, timer2Config, usart0Config } from 'avr8js';",
      resolveDir: process.cwd(), loader: 'js',
    },
    outfile, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent',
  });
  const A = createRequire(import.meta.url)(outfile);
  const { instance } = await WebAssembly.instantiate(await readFile('rust/advis-avr/pkg/advis_avr.wasm'), {});
  const rx = instance.exports;
  const DATA_LEN = rx.advis_avr_data_len();
  const PC_NAN = -2147483648;
  const dbgPtr = rx.advis_alloc(8 * 4096);

  // ---------------- the avr8js machine, wired as avrCore.createEmulator ----------------
  const makeJs = (flash) => {
    const cpu = new A.CPU(flash);
    const timers = [A.timer0Config, A.timer1Config, A.timer2Config].map((config) => new A.AVRTimer(cpu, config));
    const portD = new A.AVRIOPort(cpu, A.portDConfig);
    const portB = new A.AVRIOPort(cpu, A.portBConfig);
    const usart = new A.AVRUSART(cpu, A.usart0Config, CLOCK_HZ);
    const now = () => (cpu.cycles / CLOCK_HZ) * 1000;
    const rec = { times: [], masks: [], lines: [], mask: 0, partial: '', totalEvents: 0, totalLines: 0, truncated: false, bytes: 0 };
    const MAX_PIN_EVENTS = 4_000_000;
    const watch = (port, first, count, seen) => port.addListener(() => {
      let next = rec.mask | seen;
      for (let bit = 0; bit < count; bit++) {
        const f = 1 << (first + bit);
        next = port.pinState(bit) === A.PinState.High ? next | f : next & ~f;
      }
      if (next === rec.mask) return;
      rec.mask = next;
      if (rec.totalEvents >= MAX_PIN_EVENTS) { rec.truncated = true; return; }
      rec.totalEvents++;
      rec.times.push(now());
      rec.masks.push(rec.mask);
    });
    watch(portD, 0, 8, 1 << 14);
    watch(portB, 8, 6, 1 << 15);
    usart.onByteTransmit = (byte) => {
      rec.bytes++;
      if (byte === 10) {
        if (rec.totalLines < 500) { rec.totalLines++; rec.lines.push({ t: now(), text: rec.partial }); }
        rec.partial = '';
      } else if (byte !== 13 && rec.partial.length < 200) rec.partial += String.fromCharCode(byte);
    };
    return { cpu, timers, portD, portB, usart, rec };
  };
  const ARRAY_INT = (n) => (n === undefined || n === null ? 0 : n ? 1 : 0);
  /** Flattened internal state; the layout mirrors `Cpu::debug_state` in rust/advis-avr/src/periph.rs. */
  const jsState = ({ cpu, timers, portD, portB, rec }) => {
    const v = [cpu.nextInterrupt, cpu.maxInterrupt];
    const pending = [];
    for (let a = 0; a <= cpu.maxInterrupt; a++) { const i = cpu.pendingInterrupts[a]; if (i) pending.push(a, i.constant ? 1 : 0); }
    v.push(pending.length / 2, ...pending);
    const events = [];
    for (let e = cpu.nextClockEvent; e; e = e.next) { const k = timers.findIndex((t) => t.count === e.callback); events.push(e.cycles, k >= 0 ? k : 3); }
    v.push(events.length / 2, ...events);
    for (const t of timers) {
      v.push(t.lastCycle, t.ocrA, t.nextOcrA, t.ocrB, t.nextOcrB, t.icr, t.tcnt, t.tcntNext, +t.tcntUpdated, +t.updateDivider, +t.countingUp,
        t.divider, t.ocrUpdateMode, t.tovUpdateMode, t.timerMode, t.topValue, t.compA, t.compB, t.highByteTemp, +t.externalClockRisingEdge);
    }
    for (const p of [portD, portB]) {
      v.push(p.pinValue, p.overrideMask, p.overrideValue, p.lastValue, p.lastDdr, p.lastPin);
      for (let i = 0; i < 8; i++) { const l = p.externalClockListeners[i]; v.push(l ? timers.findIndex((t) => t.externalClockCallback === l) : -1); }
    }
    v.push(ARRAY_INT(portD.externalInts[2].constant), ARRAY_INT(portD.externalInts[3].constant));
    v.push(rec.mask, rec.totalEvents, +rec.truncated, rec.partial.length, rec.totalLines);
    return v;
  };

  // ---------------- the Rust machine ----------------
  const makeRust = (flash) => {
    const bytes = flash.length * 2;
    const ptr = rx.advis_alloc(bytes);
    new Uint16Array(rx.memory.buffer, ptr, flash.length).set(flash);
    const handle = rx.advis_avr_new_uno(ptr, flash.length);
    rx.advis_dealloc(ptr, bytes);
    if (!handle) throw new Error('advis_avr_new_uno failed');
    const dataPtr = rx.advis_avr_data(handle);
    let view = new Uint8Array(rx.memory.buffer, dataPtr, DATA_LEN);
    return {
      handle,
      get data() { if (view.buffer !== rx.memory.buffer) view = new Uint8Array(rx.memory.buffer, dataPtr, DATA_LEN); return view; },
      step: () => rx.advis_avr_step_tick(handle),
      get pc() { return rx.advis_avr_pc(handle); },
      get cycles() { return rx.advis_avr_cycles(handle); },
      state: () => { const n = rx.advis_avr_debug(handle, dbgPtr, 4096); return Array.from(new Float64Array(rx.memory.buffer, dbgPtr, n)); },
      /** Pin changes and lines recorded since the last call (then forgotten on the Rust side). */
      takeRecords: () => {
        const n = rx.advis_avr_pin_len(handle);
        const times = Array.from(new Float64Array(rx.memory.buffer, rx.advis_avr_pin_times(handle), n));
        const masks = Array.from(new Uint16Array(rx.memory.buffer, rx.advis_avr_pin_masks(handle), n));
        const len = rx.advis_avr_lines_len(handle);
        const raw = new Uint8Array(rx.memory.buffer, rx.advis_avr_lines(handle), len);
        const dv = new DataView(raw.buffer, raw.byteOffset, len);
        const lines = [];
        for (let o = 0; o < len;) { const t = dv.getFloat64(o, true), l = dv.getUint16(o + 8, true); lines.push({ t, text: String.fromCharCode(...raw.subarray(o + 10, o + 10 + l)) }); o += 10 + l; }
        rx.advis_avr_drain(handle);
        return { times, masks, lines };
      },
      free: () => rx.advis_avr_free(handle),
    };
  };

  // ---------------- lockstep ----------------
  const cov = { opcodes: new Map(), modes: [new Map(), new Map(), new Map()], cs: [new Map(), new Map(), new Map()], active: [0, 0, 0], vectors: new Map(), bytes: 0, lines: 0, pinEvents: 0, ovrSteps: 0, extClock: 0, warps: 0 };
  const bump = (m, k, n = 1) => m.set(k, (m.get(k) ?? 0) + n);
  const programs = [];
  let compared = 0, mismatchedPrograms = 0, first = null;
  const eqArr = (a, b) => a.length === b.length && a.every((x, i) => Object.is(x, b[i]) || x === b[i]);
  const vectorSet = new Set(VECTORS);

  const lockstep = (name, flash, init, steps, { warp = false, stop = () => false, R = null } = {}) => {
    const js = makeJs(flash), jc = js.cpu;
    const rs = makeRust(flash);
    if (init) { init(jc.data); init(rs.data); }
    let n = 0, failed = false;
    const check = (context, opcode) => {
      let reason = null;
      const jpc = Number.isNaN(jc.pc) ? PC_NAN : jc.pc;
      if (jpc !== rs.pc) reason = `pc js=${jpc} rust=${rs.pc}`;
      else if (jc.cycles !== rs.cycles) reason = `cycles js=${jc.cycles} rust=${rs.cycles}`;
      else if (Buffer.compare(Buffer.from(jc.data.buffer, jc.data.byteOffset, DATA_LEN), Buffer.from(rs.data.buffer, rs.data.byteOffset, DATA_LEN)) !== 0) {
        const b = rs.data; let k = 0; while (jc.data[k] === b[k]) k++;
        reason = `data[0x${k.toString(16)}] js=0x${jc.data[k].toString(16)} rust=0x${b[k].toString(16)}`;
      }
      let jsv = null, rv = null;
      if (!reason) {
        jsv = jsState(js); rv = rs.state();
        if (!eqArr(jsv, rv)) { let k = 0; while (Object.is(jsv[k], rv[k])) k++; reason = `state[${k}] js=${jsv[k]} rust=${rv[k]}`; }
      }
      const recs = rs.takeRecords();
      if (!reason) {
        const jr = { times: js.rec.times, masks: js.rec.masks, lines: js.rec.lines };
        if (!eqArr(jr.times, recs.times) || !eqArr(jr.masks, recs.masks)) reason = `pin events js=${JSON.stringify([jr.times, jr.masks])} rust=${JSON.stringify([recs.times, recs.masks])}`;
        else if (JSON.stringify(jr.lines) !== JSON.stringify(recs.lines)) reason = `serial lines js=${JSON.stringify(jr.lines)} rust=${JSON.stringify(recs.lines)}`;
      }
      cov.pinEvents += recs.times.length;
      cov.lines += recs.lines.length;
      js.rec.times = []; js.rec.masks = []; js.rec.lines = [];
      if (reason) {
        failed = true;
        first ??= { program: name, instruction: n, opcode: opcode === undefined ? 'undefined' : `0x${opcode.toString(16)} (${classify(opcode)})`, context, reason, jsState: jsv?.slice(0, 80), rustState: rv?.slice(0, 80) };
      }
    };
    check('initial', undefined);
    for (; n < steps && !failed; n++) {
      const pc = jc.pc, opcode = flash[pc];
      const sp = jc.data[93] | (jc.data[94] << 8);
      const cls = opcode === undefined ? 'UNDEFINED_PC' : classify(opcode);
      A.avrInstruction(jc);
      jc.tick();
      rs.step();
      bump(cov.opcodes, cls);
      // Interrupt dispatch (approximate: SP dropped by 2 and pc is a vector).
      if (vectorSet.has(jc.pc) && (jc.data[93] | (jc.data[94] << 8)) === sp - 2) bump(cov.vectors, jc.pc);
      for (let t = 0; t < 3; t++) {
        const tm = js.timers[t];
        if (tm.divider) { bump(cov.modes[t], tm.WGM); bump(cov.cs[t], tm.CS); cov.active[t]++; }
        else if (tm.CS === 6 || tm.CS === 7) { if (t < 2) cov.extClock++; }
      }
      if ((js.portD.overrideMask & 0xff) !== 0xff || (js.portB.overrideMask & 0xff) !== 0xff) cov.ovrSteps++;
      compared++;
      check(`after ${cls}`, opcode);
      if (!failed && warp && R() < 1 / 350) {
        // Jump the clock forward (as a long busy loop would) on both machines, then compare again.
        const d = [40, 400, 3000, 20000, 150000][Math.floor(R() * 5)];
        jc.cycles += d; rx.advis_avr_set_cycles(rs.handle, jc.cycles); cov.warps++;
        check('after clock warp', undefined);
      }
      if (!failed && stop(jc)) { n++; break; }
    }
    cov.bytes += js.rec.bytes;
    rs.free();
    if (failed) mismatchedPrograms++;
    programs.push({ name, instructions: n, failed });
  };

  if (FIXED) {
    lockstep('BLINK', pad(BLINK), null, 450_000);
    lockstep('SERIAL (to the halt loop)', pad(SERIAL), null, 1_300_000, { stop: (c) => c.cycles > 1_700_000 && c.pc === 12 });
    lockstep('RAPID', pad(RAPID), null, 300_000);
  }
  if (RANDOM) {
    const R = rng(SEED);
    for (let p = 0; p < PROGRAMS; p++) {
      const length = [512, 2048, 16384][Math.floor(R() * 3)];
      const flash = randomProgram(R, length);
      const wild = R() < 0.1;
      const state = Array.from({ length: DATA_LEN }, () => Math.floor(R() * 256));
      const set16 = (lo, v) => { state[lo] = v & 255; state[lo + 1] = (v >> 8) & 255; };
      const ptr = () => (wild ? Math.floor(R() * 0x10000) : (R() < 0.3 ? 0x20 + Math.floor(R() * 0xe0) : 0x100 + Math.floor(R() * (0x2100 - 0x100 - 70))));
      set16(26, ptr()); set16(28, ptr()); set16(30, ptr());
      set16(93, 0x400 + Math.floor(R() * (0x2100 - 0x400)));
      state[95] &= 0x7f; // SREG: interrupts get enabled by the program's SEI
      const ioRandom = R() < 0.15;
      const init = (data) => { for (let k = 0; k < DATA_LEN; k++) if (k < 32 || k >= 0x100 || k === 93 || k === 94 || k === 95 || ioRandom) { if (!(k >= 0xc0 && k <= 0xc6) || ioRandom) data[k] = state[k]; } };
      lockstep(`random #${p} seed=${SEED} flashWords=${length}${wild ? ' wild' : ''}${ioRandom ? ' ioRandom' : ''}`, flash, init, STEPS, { warp: true, R });
    }
  }

  console.log('--- peripheral lockstep parity (avr8js as wired by avrCore vs Rust/WASM advis_avr_new_uno) ---');
  console.log(`programs: ${programs.length} (${FIXED ? 'BLINK, SERIAL, RAPID + ' : ''}${RANDOM ? PROGRAMS : 0} seeded random, seed ${SEED}, up to ${STEPS} instructions)`);
  console.log(`instructions compared (pc, cycles, 8448-byte data space, interrupt queue, clock-event queue, timer/port internals, emitted pins and lines after EACH): ${compared}`);
  console.log(`clock warps applied to both: ${cov.warps}; pin changes compared: ${cov.pinEvents}; serial lines compared: ${cov.lines}; UDR bytes written: ${cov.bytes}`);
  const names = [...cov.opcodes.keys()].sort();
  console.log(`opcode classes executed: ${names.filter((n) => n !== 'UNDEFINED_PC' && n !== 'UNMATCHED').length} of ${CLASSES.length}`);
  const WGM8 = ['Normal', 'PWM-PC 0xff', 'CTC OCRA', 'FastPWM 0xff', 'reserved4', 'PWM-PC OCRA', 'reserved6', 'FastPWM OCRA'];
  for (let t = 0; t < 3; t++) {
    const bits = t === 1 ? 16 : 8;
    const modes = Array.from({ length: bits === 16 ? 16 : 8 }, (_, w) => `${w}=${cov.modes[t].get(w) ?? 0}`).join(' ');
    const cs = Array.from({ length: 8 }, (_, c) => `${c}=${cov.cs[t].get(c) ?? 0}`).join(' ');
    console.log(`timer${t} (${bits}-bit) steps running by WGM: ${modes}\n         by CS: ${cs}   (running steps ${cov.active[t]})`);
  }
  void WGM8;
  console.log(`interrupt dispatches by vector address (approx.): ${[...cov.vectors].sort((a, b) => a[0] - b[0]).map(([a, c]) => `0x${a.toString(16)}=${c}`).join(' ')}`);
  console.log(`steps with a timer overriding a pin: ${cov.ovrSteps}; steps with an external-clock CS selected: ${cov.extClock}`);
  const missWgm = [];
  for (let t = 0; t < 3; t++) for (let w = 0; w < (t === 1 ? 16 : 8); w++) if (!(cov.modes[t].get(w) > 0)) missWgm.push(`timer${t}.WGM${w}`);
  const missCs = [];
  for (let t = 0; t < 3; t++) for (let c = 1; c < 8; c++) if (!(cov.cs[t].get(c) > 0)) missCs.push(`timer${t}.CS${c}`);
  console.log(`uncovered running WGM modes: ${missWgm.join(', ') || 'none'}; uncovered running prescaler selections: ${missCs.join(', ') || 'none'}`);
  if (first) {
    console.log(`MISMATCHES: ${mismatchedPrograms} program(s). First: ${JSON.stringify(first, null, 1)}`);
    process.exitCode = 1;
  } else console.log('mismatches: 0');
  if (FIXED && RANDOM && compared < 2_000_000) { console.log('FAIL: fewer than 2,000,000 compared instructions'); process.exitCode = 1; }
} finally {
  await rm(dir, { recursive: true, force: true });
}
