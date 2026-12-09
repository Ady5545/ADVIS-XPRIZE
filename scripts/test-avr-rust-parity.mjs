// Differential test + speed gate: Rust/WASM AVR CPU core (rust/advis-avr) vs avr8js (CPU only, no peripherals).
// Every instruction is single-stepped on both and the whole state is compared: pc, cycles, and the full 8448-byte
// data space (32 registers, SREG, SP, I/O, SRAM) by memcmp, which is stronger than a hash. Usage:
//   node scripts/test-avr-rust-parity.mjs [--parity-only | --bench-only] [--random-only] [--seed N] [--programs N] [--steps N]
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { build } from 'esbuild';

const args = process.argv.slice(2);
const flag = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? Number(args[i + 1]) : fallback; };
const PARITY = !args.includes('--bench-only');
// After a long parity run avr8js's hot function is deoptimised by the random streams (about 40% slower in the same
// process), so a full run measures speed in a fresh child process.
const SPAWN_BENCH = PARITY && !args.includes('--parity-only');
const BENCH = args.includes('--bench-only');
const SEED = flag('--seed', 20260607);
const PROGRAMS = flag('--programs', 700);
const STEPS = flag('--steps', 2500);
const FIXED = !args.includes('--random-only');

if (spawnSync(process.execPath, ['scripts/build-avr-wasm.mjs'], { stdio: 'inherit' }).status !== 0) throw new Error('wasm build failed');

const dir = await mkdtemp(join(process.cwd(), '.advis-avr-rust-parity-'));
try {
  const outfile = join(dir, 'avr8js.cjs');
  await build({
    stdin: { contents: "export { CPU, avrInstruction } from 'avr8js';", resolveDir: process.cwd(), loader: 'js' },
    outfile, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent',
  });
  const { CPU, avrInstruction } = createRequire(import.meta.url)(outfile);
  const { instance } = await WebAssembly.instantiate(await readFile('rust/advis-avr/pkg/advis_avr.wasm'), {});
  const rx = instance.exports;
  const DATA_LEN = rx.advis_avr_data_len();
  const PC_NAN = -2147483648;

  const rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // ---- Rust CPU wrapper (raw exports) ----
  const makeRust = (words) => {
    const bytes = words.length * 2;
    const ptr = rx.advis_alloc(bytes);
    new Uint16Array(rx.memory.buffer, ptr, words.length).set(words);
    const handle = rx.advis_avr_new(ptr, words.length);
    rx.advis_dealloc(ptr, bytes);
    if (!handle) throw new Error('advis_avr_new failed');
    const dataPtr = rx.advis_avr_data(handle);
    let view = new Uint8Array(rx.memory.buffer, dataPtr, DATA_LEN);
    return {
      handle,
      get data() { if (view.buffer !== rx.memory.buffer) view = new Uint8Array(rx.memory.buffer, dataPtr, DATA_LEN); return view; },
      step: () => rx.advis_avr_step(handle, 1),
      get pc() { return rx.advis_avr_pc(handle); },
      get cycles() { return rx.advis_avr_cycles(handle); },
      free: () => rx.advis_avr_free(handle),
    };
  };

  // ---- opcode classes: an independent table in avr8js's decode order (first match wins) ----
  const q = (o) => (o & 7) | ((o & 0xc00) >> 7) | ((o & 0x2000) >> 8);
  const CLASSES = [
    ['ADC', 0xfc00, 0x1c00], ['ADD', 0xfc00, 0x0c00], ['ADIW', 0xff00, 0x9600], ['AND', 0xfc00, 0x2000], ['ANDI', 0xf000, 0x7000],
    ['ASR', 0xfe0f, 0x9405], ['BCLR', 0xff8f, 0x9488], ['BLD', 0xfe08, 0xf800], ['BRBC', 0xfc00, 0xf400], ['BRBS', 0xfc00, 0xf000],
    ['BSET', 0xff8f, 0x9408], ['BST', 0xfe08, 0xfa00], ['CALL', 0xfe0e, 0x940e], ['CBI', 0xff00, 0x9800], ['COM', 0xfe0f, 0x9400],
    ['CP', 0xfc00, 0x1400], ['CPC', 0xfc00, 0x0400], ['CPI', 0xf000, 0x3000], ['CPSE', 0xfc00, 0x1000], ['DEC', 0xfe0f, 0x940a],
    ['EICALL', 0xffff, 0x9519], ['EIJMP', 0xffff, 0x9419], ['ELPM', 0xffff, 0x95d8], ['ELPM_REG', 0xfe0f, 0x9006], ['ELPM_INC', 0xfe0f, 0x9007],
    ['EOR', 0xfc00, 0x2400], ['FMUL', 0xff88, 0x0308], ['FMULS', 0xff88, 0x0380], ['FMULSU', 0xff88, 0x0388], ['ICALL', 0xffff, 0x9509],
    ['IJMP', 0xffff, 0x9409], ['IN', 0xf800, 0xb000], ['INC', 0xfe0f, 0x9403], ['JMP', 0xfe0e, 0x940c], ['LAC', 0xfe0f, 0x9206],
    ['LAS', 0xfe0f, 0x9205], ['LAT', 0xfe0f, 0x9207], ['LDI', 0xf000, 0xe000], ['LDS', 0xfe0f, 0x9000], ['LDX', 0xfe0f, 0x900c],
    ['LDX_INC', 0xfe0f, 0x900d], ['LDX_DEC', 0xfe0f, 0x900e], ['LDY', 0xfe0f, 0x8008], ['LDY_INC', 0xfe0f, 0x9009], ['LDY_DEC', 0xfe0f, 0x900a],
    ['LDDY', 0xd208, 0x8008, true], ['LDZ', 0xfe0f, 0x8000], ['LDZ_INC', 0xfe0f, 0x9001], ['LDZ_DEC', 0xfe0f, 0x9002], ['LDDZ', 0xd208, 0x8000, true],
    ['LPM', 0xffff, 0x95c8], ['LPM_REG', 0xfe0f, 0x9004], ['LPM_INC', 0xfe0f, 0x9005], ['LSR', 0xfe0f, 0x9406], ['MOV', 0xfc00, 0x2c00],
    ['MOVW', 0xff00, 0x0100], ['MUL', 0xfc00, 0x9c00], ['MULS', 0xff00, 0x0200], ['MULSU', 0xff88, 0x0300], ['NEG', 0xfe0f, 0x9401],
    ['NOP', 0xffff, 0x0000], ['OR', 0xfc00, 0x2800], ['ORI', 0xf000, 0x6000], ['OUT', 0xf800, 0xb800], ['POP', 0xfe0f, 0x900f],
    ['PUSH', 0xfe0f, 0x920f], ['RCALL', 0xf000, 0xd000], ['RET', 0xffff, 0x9508], ['RETI', 0xffff, 0x9518], ['RJMP', 0xf000, 0xc000],
    ['ROR', 0xfe0f, 0x9407], ['SBC', 0xfc00, 0x0800], ['SBCI', 0xf000, 0x4000], ['SBI', 0xff00, 0x9a00], ['SBIC', 0xff00, 0x9900],
    ['SBIS', 0xff00, 0x9b00], ['SBIW', 0xff00, 0x9700], ['SBRC', 0xfe08, 0xfc00], ['SBRS', 0xfe08, 0xfe00], ['SLEEP', 0xffff, 0x9588],
    ['SPM', 0xffff, 0x95e8], ['SPM_INC', 0xffff, 0x95f8], ['STS', 0xfe0f, 0x9200], ['STX', 0xfe0f, 0x920c], ['STX_INC', 0xfe0f, 0x920d],
    ['STX_DEC', 0xfe0f, 0x920e], ['STY', 0xfe0f, 0x8208], ['STY_INC', 0xfe0f, 0x9209], ['STY_DEC', 0xfe0f, 0x920a],
    ['STDY', 0xd208, 0x8208, true], ['STZ', 0xfe0f, 0x8200], ['STZ_INC', 0xfe0f, 0x9201], ['STZ_DEC', 0xfe0f, 0x9202],
    ['STDZ', 0xd208, 0x8200, true], ['SUB', 0xfc00, 0x1800], ['SUBI', 0xf000, 0x5000], ['SWAP', 0xfe0f, 0x9402], ['WDR', 0xffff, 0x95a8],
    ['XCH', 0xfe0f, 0x9204],
  ];
  const classify = (o) => {
    for (const [name, mask, value, needsQ] of CLASSES) if ((o & mask) === value && (!needsQ || q(o) !== 0)) return name;
    return 'UNMATCHED';
  };
  // Generator templates: valid opcodes only. SLEEP/SPM/BREAK/undefined are not generated (a jump into the second word
  // of a two-word instruction can still execute an arbitrary word; those executions are classified and compared too).
  const TEMPLATES = CLASSES.filter(([name]) => !['SLEEP', 'SPM', 'SPM_INC'].includes(name));
  const randomOpcode = (R) => {
    for (;;) {
      const [, mask, value, needsQ] = TEMPLATES[Math.floor(R() * TEMPLATES.length)];
      const o = value | ((Math.floor(R() * 0x10000) & ~mask) & 0xffff);
      if (!needsQ || q(o) !== 0) return o;
    }
  };
  const TWO_WORD = new Set(['LDS', 'STS', 'CALL', 'JMP']);
  const randomFlash = (R, length) => {
    const flash = new Uint16Array(length);
    for (let i = 0; i < length; i++) {
      const o = randomOpcode(R);
      flash[i] = o;
      if (TWO_WORD.has(classify(o)) && i + 1 < length) {
        // Second word: a flash address for JMP/CALL, mostly a data address for LDS/STS; never executed as an opcode on purpose.
        flash[++i] = classify(o) === 'JMP' || classify(o) === 'CALL' ? Math.floor(R() * length) : Math.floor(R() * 0x2200);
      }
    }
    // pc at the last word must not start LDS/STS (reads past the array are undefined in JS; out of scope).
    while (['LDS', 'STS'].includes(classify(flash[length - 1]))) flash[length - 1] = randomOpcode(R);
    return flash;
  };

  // ---- comparison ----
  const REGS = Array.from({ length: 32 }, (_, i) => `r${i}`);
  const jsPc = (cpu) => (Number.isNaN(cpu.pc) ? PC_NAN : cpu.pc);
  const fnv = (bytes) => { let h = 0x811c9dc5; for (const b of bytes) h = Math.imul(h ^ b, 0x01000193) >>> 0; return h.toString(16).padStart(8, '0'); };
  const describe = (cpu) => ({ pc: jsPc(cpu), cycles: cpu.cycles, sreg: cpu.data[95], sp: cpu.data[93] | (cpu.data[94] << 8), regs: Array.from(cpu.data.subarray(0, 32)), hash: fnv(cpu.data) });
  const diff = (js, rs) => {
    const out = [];
    if (jsPc(js) !== rs.pc) out.push(`pc js=${jsPc(js)} rust=${rs.pc}`);
    if (js.cycles !== rs.cycles) out.push(`cycles js=${js.cycles} rust=${rs.cycles}`);
    const a = js.data, b = rs.data;
    for (let i = 0; i < DATA_LEN && out.length < 12; i++) {
      if (a[i] !== b[i]) out.push(`${i < 32 ? REGS[i] : i === 95 ? 'SREG' : i === 93 ? 'SPL' : i === 94 ? 'SPH' : `data[0x${i.toString(16)}]`} js=0x${a[i].toString(16)} rust=0x${b[i].toString(16)}`);
    }
    return out;
  };
  const same = (js, rs) => jsPc(js) === rs.pc && js.cycles === rs.cycles && Buffer.compare(Buffer.from(js.data.buffer, js.data.byteOffset, DATA_LEN), Buffer.from(rs.data.buffer, rs.data.byteOffset, DATA_LEN)) === 0;

  const classCounts = new Map();
  const programs = [];
  let compared = 0, mismatchedPrograms = 0, firstMismatch = null;

  /** Single-step both CPUs for up to `steps` instructions (or until `stop(js)`), comparing everything after each one. */
  const lockstep = (name, flash, init, steps, stop = () => false) => {
    const js = new CPU(flash);
    const rs = makeRust(flash);
    init?.(js.data);
    init?.(rs.data);
    let n = 0, failed = false, nanStop = false;
    if (!same(js, rs)) { failed = true; firstMismatch ??= { program: name, instruction: -1, opcode: null, before: null, diff: diff(js, rs) }; }
    for (; n < steps && !failed; n++) {
      const pc = js.pc, opcode = flash[pc], before = describe(js);
      const cls = Number.isInteger(pc) ? (opcode === undefined ? 'UNDEFINED_PC' : classify(opcode)) : 'UNDEFINED_PC';
      avrInstruction(js);
      js.tick();
      rs.step();
      classCounts.set(cls, (classCounts.get(cls) ?? 0) + 1);
      compared++;
      if (!same(js, rs)) {
        failed = true;
        firstMismatch ??= { program: name, instruction: n, opcode: opcode === undefined ? 'undefined' : `0x${opcode.toString(16)} (${cls})`, before, diff: diff(js, rs) };
      } else if (Number.isNaN(js.pc)) { nanStop = true; n++; break; }
      else if (stop(js)) { n++; break; }
    }
    rs.free();
    if (failed) mismatchedPrograms++;
    programs.push({ name, instructions: n, failed, nanStop });
  };

  if (PARITY) {
    const record = (address, words) => words;
    void record;
    // BLINK and SERIAL exactly as scripts/test-avr.mjs builds them.
    const wait = [0xe024, 0xee32, 0xe040, 0x5041, 0x4030, 0x4020, 0xf7e1];
    const BLINK = [0x9a25, 0x9a2d, ...wait, 0x982d, ...wait, 0xcfef];
    const SERIAL = [0xe008, 0x9300, 0x00c1, 0xe408, 0x9300, 0x00c6, ...wait, 0xe00a, 0x9300, 0x00c6, 0xcfff];
    const pad = (words) => { const f = new Uint16Array(16384); f.set(words); return f; };
    if (FIXED) {
    lockstep('BLINK (to 800k cycles; both pins toggled)', pad(BLINK), null, 400_000, (c) => c.cycles > 3_300_000);
    lockstep('SERIAL (to the halt loop)', pad(SERIAL), null, 1_300_000, (c) => c.cycles > 1_700_000 && c.pc === 12);
    }
    // Seeded random streams over the whole instruction set, random initial registers/SREG/SP/pointers/SRAM.
    const R = rng(SEED);
    for (let p = 0; p < PROGRAMS; p++) {
      const length = [64, 512, 4096, 16384][Math.floor(R() * 4)];
      const flash = randomFlash(R, length);
      const wild = R() < 0.2; // pointers anywhere in 0..0xffff: exercises out-of-range reads/writes and NaN pc
      const state = Array.from({ length: DATA_LEN }, () => Math.floor(R() * 256));
      const set16 = (lo, v) => { state[lo] = v & 255; state[lo + 1] = (v >> 8) & 255; };
      const ptr = () => (wild ? Math.floor(R() * 0x10000) : 0x100 + Math.floor(R() * (0x2100 - 0x100 - 70)));
      set16(26, ptr()); set16(28, ptr()); set16(30, ptr());
      set16(93, R() < 0.06 ? Math.floor(R() * 0x10000) : 0x120 + Math.floor(R() * (0x2100 - 0x120)));
      lockstep(`random #${p} seed=${SEED} flashWords=${length}${wild ? ' wild' : ''}`, flash, (data) => data.set(state), STEPS);
    }
    const covered = new Set(classCounts.keys());
    const missing = TEMPLATES.map(([n]) => n).filter((n) => !covered.has(n));
    console.log('--- parity (avr8js vs Rust/WASM, CPU only) ---');
    console.log(`programs: ${programs.length} (${FIXED ? '2 fixed: BLINK, SERIAL; ' : ''}${PROGRAMS} seeded random, seed ${SEED}, up to ${STEPS} instructions each)`);
    console.log(`instructions compared (full state after each): ${compared}`);
    console.log(`programs stopped early on NaN pc (RET outside data): ${programs.filter((p) => p.nanStop).length}`);
    console.log('per-opcode-class counts:');
    const names = [...classCounts.keys()].sort();
    console.log(names.map((n) => `${n}=${classCounts.get(n)}`).join('  '));
    console.log(`classes executed: ${names.filter((n) => n !== 'UNDEFINED_PC' && n !== 'UNMATCHED').length} of ${CLASSES.length} (SLEEP/SPM/SPM_INC are not generated); uncovered generated classes: ${missing.length ? missing.join(', ') : 'none'}`);
    if (firstMismatch) {
      console.log(`MISMATCHES: ${mismatchedPrograms} program(s). First: ${JSON.stringify(firstMismatch, null, 1)}`);
      process.exitCode = 1;
    } else {
      console.log('mismatches: 0');
    }
    if (compared < 1_000_000 || missing.length) { console.log('FAIL: fewer than 1,000,000 compared instructions or an uncovered class'); process.exitCode = 1; }
  }

  if (SPAWN_BENCH) {
    const child = spawnSync(process.execPath, [process.argv[1], '--bench-only'], { stdio: 'inherit' });
    if (child.status !== 0) process.exitCode = 1;
  }

  if (BENCH) {
    // ---- speed gate: CPU only, 10 s of emulated time at 16 MHz, median of 5 ----
    const wait = [0xe024, 0xee32, 0xe040, 0x5041, 0x4030, 0x4020, 0xf7e1];
    const BLINK = new Uint16Array(16384);
    BLINK.set([0x9a25, 0x9a2d, ...wait, 0x982d, ...wait, 0xcfef]);
    // Secondary, less tight workload: ld X+, andi/ori, add, rcall, push/pop, and, ret, inc, rjmp.
    const MIXED = new Uint16Array(16384);
    MIXED.set([0xe0a0, 0xe0b1, 0x910d, 0x70b7, 0x60b1, 0x0f10, 0xd003, 0x9503, 0xcff9, 0x0000, 0x930f, 0x910f, 0x2311, 0x9508]);
    const TARGET = 16_000_000 * 10;
    const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
    const results = {};
    for (const [name, program] of [['BLINK', BLINK], ['MIXED', MIXED]]) {
      const jsRates = [], rsRates = [];
      for (let run = 0; run < 5; run++) {
        const cpu = new CPU(program);
        const t0 = process.hrtime.bigint();
        while (cpu.cycles < TARGET) { avrInstruction(cpu); cpu.tick(); }
        jsRates.push(cpu.cycles / (Number(process.hrtime.bigint() - t0) / 1e9));
        const rs = makeRust(program);
        const t1 = process.hrtime.bigint();
        rx.advis_avr_run_until(rs.handle, TARGET);
        rsRates.push(rs.cycles / (Number(process.hrtime.bigint() - t1) / 1e9));
        if (run === 0 && (cpu.pc !== rs.pc || cpu.cycles !== rs.cycles || Buffer.compare(Buffer.from(cpu.data), Buffer.from(rs.data)) !== 0)) throw new Error(`${name}: final states differ after the speed run`);
        rs.free();
      }
      results[name] = { js: median(jsRates), rust: median(rsRates), jsRates, rsRates };
    }
    const native = spawnSync('cargo', ['run', '--release', '--quiet', '--example', 'bench'], { cwd: 'rust/advis-avr', encoding: 'utf8' });
    const nativeRate = Number(/: (\d+)/.exec(native.stdout ?? '')?.[1] ?? NaN);
    console.log('--- speed (CPU only, 10 s emulated = 160M cycles, median of 5; final states cross-checked equal) ---');
    for (const [name, r] of Object.entries(results)) {
      console.log(`${name}: avr8js (node ${process.version}) ${(r.js / 1e6).toFixed(1)} M cycles/s [${r.jsRates.map((x) => (x / 1e6).toFixed(0)).join(', ')}]  Rust/WASM ${(r.rust / 1e6).toFixed(1)} M cycles/s [${r.rsRates.map((x) => (x / 1e6).toFixed(0)).join(', ')}]  ratio ${(r.rust / r.js).toFixed(2)}x`);
    }
    console.log(`Rust native (reference, BLINK): ${Number.isFinite(nativeRate) ? (nativeRate / 1e6).toFixed(1) : 'n/a'} M cycles/s`);
    const gate = results.BLINK.rust / results.BLINK.js;
    console.log(`gate (BLINK, Rust/WASM over avr8js >= 2.00x): ${gate.toFixed(2)}x -> ${gate >= 2 ? 'PASS' : 'FAIL'}`);
  }
} finally {
  await rm(dir, { recursive: true, force: true });
}
