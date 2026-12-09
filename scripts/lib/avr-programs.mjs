// Shared AVR test programs and the seeded random program generator used by the Rust/WASM parity tests and benchmarks.
// Random programs have a valid interrupt vector table (every vector jumps to an ISR that ends in RETI), a preamble that
// configures timers/USART/ports, then a soup of random opcodes mixed with more peripheral register writes.

export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};


// ---------------- opcode classes (independent table in avr8js decode order) ----------------
const q = (o) => (o & 7) | ((o & 0xc00) >> 7) | ((o & 0x2000) >> 8);
export const CLASSES = [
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
export const classify = (o) => {
  for (const [name, mask, value, needsQ] of CLASSES) if ((o & mask) === value && (!needsQ || q(o) !== 0)) return name;
  return 'UNMATCHED';
};
export const TEMPLATES = CLASSES.filter(([name]) => !['SLEEP', 'SPM', 'SPM_INC'].includes(name));
export const randomOpcode = (R) => {
  for (;;) {
    const [, mask, value, needsQ] = TEMPLATES[Math.floor(R() * TEMPLATES.length)];
    const o = value | ((Math.floor(R() * 0x10000) & ~mask) & 0xffff);
    if (!needsQ || q(o) !== 0) return o;
  }
};
const TWO_WORD = new Set(['LDS', 'STS', 'CALL', 'JMP']);

// ---------------- program generator with a valid vector table ----------------
export const VECTORS = [0x02, 0x04, 0x06, 0x0a, 0x0e, 0x10, 0x12, 0x16, 0x18, 0x1a, 0x1c, 0x1e, 0x20, 0x24, 0x26, 0x28];
export const ldi = (d, k) => 0xe000 | ((k & 0xf0) << 4) | ((d - 16) << 4) | (k & 0xf);
export const sts = (r, addr) => [0x9200 | (r << 4), addr];
export const out = (addr, r) => 0xb800 | (((addr - 0x20) & 0x30) << 5) | (r << 4) | ((addr - 0x20) & 0xf);
export const inn = (addr, r) => 0xb000 | (((addr - 0x20) & 0x30) << 5) | (r << 4) | ((addr - 0x20) & 0xf);
export const jmp = (k) => [0x940c | (((k >> 16) & 1)) | (((k >> 17) & 0x1f) << 4), k & 0xffff];
const RETI = 0x9518;
export const IO_ADDRS = [0x23, 0x24, 0x25, 0x29, 0x2a, 0x2b, 0x35, 0x36, 0x37, 0x3b, 0x3c, 0x3d, 0x44, 0x45, 0x46, 0x47, 0x48];
export const SBI_ADDRS = [0x23, 0x24, 0x25, 0x29, 0x2a, 0x2b, 0x35, 0x36, 0x37, 0x3b, 0x3c, 0x3d];
export const EXT_ADDRS = [0x68, 0x69, 0x6b, 0x6d, 0x6e, 0x6f, 0x70, 0x80, 0x81, 0x82, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89, 0x8a, 0x8b,
  0xb0, 0xb1, 0xb2, 0xb3, 0xb4, 0xc0, 0xc1, 0xc2, 0xc4, 0xc5, 0xc6];
// [register address, kind] of the values worth writing.
const TIMERS = [
  { tccra: 0x44, tccrb: 0x45, tcnt: 0x46, ocra: 0x47, ocrb: 0x48, timsk: 0x6e, tifr: 0x35, bits: 8 },
  { tccra: 0x80, tccrb: 0x81, tcnt: 0x84, ocra: 0x88, ocrb: 0x8a, timsk: 0x6f, tifr: 0x36, bits: 16, icr: 0x86 },
  { tccra: 0xb0, tccrb: 0xb1, tcnt: 0xb2, ocra: 0xb3, ocrb: 0xb4, timsk: 0x70, tifr: 0x37, bits: 8 },
];
/** One "write a register" action as machine words. */
export const setup = (R) => {
  const r = 16 + Math.floor(R() * 8);
  const pick = (xs) => xs[Math.floor(R() * xs.length)];
  const small = () => (R() < 0.6 ? Math.floor(R() * 24) : Math.floor(R() * 256));
  const near = (max) => (R() < 0.5 ? max - Math.floor(R() * 4) : Math.floor(R() * (max + 1)));
  const kind = R();
  let addr, value;
  if (kind < 0.62) {
    const t = pick(TIMERS);
    const f = R();
    if (f < 0.14) { addr = t.tccra; value = Math.floor(R() * 256); }
    else if (f < 0.34) { addr = t.tccrb; value = (R() < 0.8 ? 0 : Math.floor(R() * 256)) | pick([1, 1, 2, 2, 3, 3, 4, 5, 6, 7, 1, 2]) | (Math.floor(R() * 4) << 3); if (R() < 0.15) value |= 0xc0; }
    else if (f < 0.5) { addr = t.tcnt; value = t.bits === 8 ? near(255) : near(255); }
    else if (f < 0.62) { addr = t.ocra; value = small(); }
    else if (f < 0.72) { addr = t.ocrb; value = small(); }
    else if (f < 0.84) { addr = t.timsk; value = Math.floor(R() * 8); }
    else if (f < 0.92) { addr = t.tifr; value = Math.floor(R() * 8) | (R() < 0.3 ? 0xff : 0); }
    else if (t.bits === 16) { addr = pick([t.icr, t.icr + 1, t.tcnt + 1, t.ocra + 1, t.ocrb + 1, 0x82]); value = pick([0, 1, 2, 3, Math.floor(R() * 256)]); }
    else { addr = t.tccrb; value = pick([1, 2, 3, 4]); }
  } else if (kind < 0.76) {
    addr = pick([0xc0, 0xc1, 0xc1, 0xc2, 0xc4, 0xc4, 0xc5, 0xc6, 0xc6, 0xc6]);
    if (addr === 0xc0) value = pick([0, 2, 0x40, 0xff, Math.floor(R() * 256)]);
    else if (addr === 0xc1) value = R() < 0.7 ? 0x08 | (Math.floor(R() * 4) << 5) | (R() < 0.3 ? 0x10 : 0) | (R() < 0.15 ? 4 : 0) : Math.floor(R() * 256);
    else if (addr === 0xc2) value = pick([6, 0x0e, 0x26, 0x36, 2, Math.floor(R() * 256)]);
    else if (addr === 0xc4) value = pick([0, 0, 1, 2, 3, 8, Math.floor(R() * 256)]);
    else if (addr === 0xc5) value = pick([0, 0, 0, 0, 1, Math.floor(R() * 256)]);
    else value = pick([10, 13, 0x41, 0x42, Math.floor(R() * 256)]);
  } else if (kind < 0.9) {
    addr = pick([0x24, 0x25, 0x23, 0x2a, 0x2b, 0x29, 0x24, 0x2a]);
    value = pick([0xff, 0x00, 0x20, 0x04, 0x08, 0x40, Math.floor(R() * 256)]);
  } else {
    addr = pick([0x3d, 0x69, 0x3c, 0x68, 0x6b, 0x6d, 0x3b]);
    value = pick([0xff, 3, 0, 0x0f, Math.floor(R() * 256)]);
  }
  const words = [ldi(r, value)];
  if (addr <= 0x5f && R() < 0.6) words.push(out(addr, r)); else words.push(...sts(r, addr));
  return words;
};
export const randomProgram = (R, length) => {
  const flash = new Uint16Array(length);
  // Vector table: each vector jumps to one of several ISR bodies, all ending in RETI.
  const isrBase = 0x40;
  const bodies = [
    [RETI],
    [0x94f3, RETI], // inc r15
    [ldi(24, 0x41), ...sts(24, 0xc6), RETI], // refill UDR
    [inn(0x35, 24), out(0x35, 24), RETI], // clear TIFR0
    [0x930f, ldi(16, 0x20), out(0x25, 16), 0x910f, RETI], // push r16; toggle PB5 style write; pop r16
    [ldi(24, 0x08), out(0x29, 24), RETI], // write PIND (toggles PORTD bits)
    [inn(0xc6 > 0x5f ? 0x23 : 0xc6, 24), RETI],
  ];
  flash.set(jmp(0x60), 0);
  let at = isrBase;
  const bodyAddr = bodies.map((b) => { const a = at; flash.set(b, at); at += b.length; return a; });
  for (const v of VECTORS) flash.set(jmp(bodyAddr[Math.floor(R() * bodyAddr.length)]), v);
  // Main: setup writes for every peripheral, SEI, then a soup of random opcodes interleaved with more setup writes.
  let i = 0x60;
  const emit = (words) => { for (const w of words) if (i < length) flash[i++] = w; };
  const initial = 8 + Math.floor(R() * 10);
  for (let k = 0; k < initial; k++) emit(setup(R));
  emit([0x9478]); // sei
  while (i < length - 4) {
    const f = R();
    if (f < 0.13) { emit(setup(R)); continue; }
    if (f < 0.17) { const a = SBI_ADDRS[Math.floor(R() * SBI_ADDRS.length)] - 0x20; emit([[0x9a00, 0x9800, 0x9900, 0x9b00][Math.floor(R() * 4)] | (a << 3) | Math.floor(R() * 8)]); continue; }
    if (f < 0.21) { const a = IO_ADDRS[Math.floor(R() * IO_ADDRS.length)]; emit([(R() < 0.5 ? out : inn)(a, Math.floor(R() * 32))]); continue; }
    if (f < 0.24) { const a = EXT_ADDRS[Math.floor(R() * EXT_ADDRS.length)]; emit(R() < 0.5 ? sts(Math.floor(R() * 32), a) : [0x9000 | (Math.floor(R() * 32) << 4), a]); continue; }
    const o = randomOpcode(R);
    const cls = classify(o);
    // Keep control flow mostly local so the setup code and ISRs actually run: jumps/calls target the first 2K words.
    if (cls === 'JMP' || cls === 'CALL') { emit([o & 0xfe0f | 0, Math.floor(R() * Math.min(length, 0x800))]); continue; }
    if (TWO_WORD.has(cls)) { emit([o, cls === 'LDS' || cls === 'STS' ? (R() < 0.5 ? EXT_ADDRS[Math.floor(R() * EXT_ADDRS.length)] : Math.floor(R() * 0x2200)) : 0]); continue; }
    emit([o]);
  }
  while (['LDS', 'STS'].includes(classify(flash[length - 1]))) flash[length - 1] = randomOpcode(R);
  return flash;
};


// Fixed programs from scripts/test-avr.mjs and scripts/test-avr-worker-parity.mjs.
const wait = [0xe024, 0xee32, 0xe040, 0x5041, 0x4030, 0x4020, 0xf7e1];
export const BLINK = [0x9a25, 0x9a2d, ...wait, 0x982d, ...wait, 0xcfef];
export const SERIAL = [0xe008, 0x9300, 0x00c1, 0xe408, 0x9300, 0x00c6, ...wait, 0xe00a, 0x9300, 0x00c6, 0xcfff];
export const RAPID = [0x9a25, 0x9a52, 0x9a2d, 0x9a5a, 0x982d, 0x985a, 0xcffb];
export const pad = (words, length = 16384) => { const f = new Uint16Array(length); f.set(words); return f; };
/** Intel HEX text of a word list (as the app loads it), in 32-byte records. */
export const hexOf = (words) => {
  const data = words.flatMap((w) => [w & 0xff, w >> 8]);
  const lines = [];
  for (let address = 0; address < data.length; address += 32) {
    const chunk = data.slice(address, address + 32);
    const bytes = [chunk.length, address >> 8, address & 0xff, 0, ...chunk];
    bytes.push((-bytes.reduce((x, y) => x + y, 0)) & 0xff);
    lines.push(`:${bytes.map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase()}`);
  }
  return `${lines.join('\n')}\n:00000001FF\n`;
};
