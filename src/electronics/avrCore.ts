/**
 * Synchronous ATmega328P emulation core (avr8js). It runs in the Web Worker (avr.worker.ts) and directly in
 * tests; it never touches the DOM or the worker API. The emulation only moves forward and is deterministic, so
 * pin changes and serial lines are recorded with timestamps and answered later by AvrHistory.
 */
import {
  AVRIOPort, AVRTimer, AVRUSART, CPU, PinState, avrInstruction,
  portBConfig, portDConfig, timer0Config, timer1Config, timer2Config, usart0Config,
} from 'avr8js';
import type { PinStates } from './Sequencer';
import type { CompiledProgram } from './sketch';

export const CLOCK_HZ = 16_000_000;
const FLASH_BYTES = 32 * 1024;
export const MAX_HEX_CHARS = 200_000;
export const MAX_EMULATED_MS = 60_000;
export const MAX_SERIAL_LINES = 500;
export const MAX_SERIAL_LINE_CHARS = 200;
/** A tight toggling loop could record millions of changes a second; stop recording rather than exhaust memory. */
export const MAX_PIN_EVENTS = 4_000_000;
export const CHUNK_MS = 250;

export function parseHex(text: string): Uint16Array {
  if (text.length > MAX_HEX_CHARS) throw new Error('The HEX file is too large.');
  const flash = new Uint8Array(FLASH_BYTES);
  let loaded = 0;
  for (const line of text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    if (!/^:([0-9a-f]{2}){5,}$/i.test(line)) throw new Error('This is not an Intel HEX file.');
    const bytes = line.slice(1).match(/../g)!.map((b) => parseInt(b, 16));
    const [length, high, low, type] = bytes;
    if (bytes.length !== length + 5 || bytes.reduce((a, b) => a + b, 0) % 256 !== 0) throw new Error('A HEX line has a bad length or checksum.');
    if (type === 1) break;
    if (type !== 0) continue;
    const address = (high << 8) | low;
    if (address + length > FLASH_BYTES) throw new Error('The program does not fit in the Uno\'s 32 KB of flash.');
    flash.set(bytes.slice(4, 4 + length), address);
    loaded += length;
  }
  if (!loaded) throw new Error('The HEX file contains no program.');
  return new Uint16Array(flash.buffer);
}

/**
 * Pin states are packed: bits 0 to 13 are D0 to D13, bit 14 means the D0 to D7 keys exist and bit 15 means the
 * D8 to D13 keys exist (a port reports only after its first change, exactly as the unpacked object did).
 */
const PORT_D_SEEN = 1 << 14;
const PORT_B_SEEN = 1 << 15;
export function decodePins(mask: number): PinStates {
  const pins: PinStates = {};
  if (mask & PORT_D_SEEN) for (let i = 0; i < 8; i++) pins[`D${i}`] = (mask & (1 << i)) !== 0;
  if (mask & PORT_B_SEEN) for (let i = 8; i < 14; i++) pins[`D${i}`] = (mask & (1 << i)) !== 0;
  return pins;
}

/** New history entries since the previous batch; frontierMs is how far the emulation has run. */
export interface AvrBatch {
  times: Float64Array;
  masks: Uint16Array;
  lines: Array<{ t: number; text: string }>;
  frontierMs: number;
  done: boolean;
  /** Recording stopped early because of MAX_PIN_EVENTS. */
  truncated: boolean;
}

/** What the runner needs from an emulation engine: the avr8js one below or the Rust/WASM one (avrRust.ts). */
export interface AvrEmulator {
  runTo(timeMs: number): void;
  take(): AvrBatch;
  timeMs(): number;
}
export type AvrEmulatorFactory = (program: Uint16Array) => AvrEmulator;

export function createEmulator(program: Uint16Array): AvrEmulator {
  const cpu = new CPU(program);
  for (const config of [timer0Config, timer1Config, timer2Config]) new AVRTimer(cpu, config);
  const portD = new AVRIOPort(cpu, portDConfig);
  const portB = new AVRIOPort(cpu, portBConfig);
  const usart = new AVRUSART(cpu, usart0Config, CLOCK_HZ);
  const now = () => (cpu.cycles / CLOCK_HZ) * 1000;

  let times: number[] = [];
  let masks: number[] = [];
  let lines: Array<{ t: number; text: string }> = [];
  let mask = 0;
  let partial = '';
  let totalEvents = 0;
  let totalLines = 0;
  let truncated = false;
  const watch = (port: AVRIOPort, first: number, count: number, seen: number) => port.addListener(() => {
    let next = mask | seen;
    for (let bit = 0; bit < count; bit++) {
      const flag = 1 << (first + bit);
      next = port.pinState(bit) === PinState.High ? next | flag : next & ~flag;
    }
    if (next === mask) return;
    mask = next;
    if (totalEvents >= MAX_PIN_EVENTS) { truncated = true; return; }
    totalEvents++;
    times.push(now());
    masks.push(mask);
  });
  watch(portD, 0, 8, PORT_D_SEEN);
  watch(portB, 8, 6, PORT_B_SEEN);
  usart.onByteTransmit = (byte) => {
    if (byte === 10) {
      if (totalLines < MAX_SERIAL_LINES) { totalLines++; lines.push({ t: now(), text: partial }); }
      partial = '';
    } else if (byte !== 13 && partial.length < MAX_SERIAL_LINE_CHARS) partial += String.fromCharCode(byte);
  };

  const runTo = (timeMs: number) => {
    const target = (Math.min(MAX_EMULATED_MS, Math.max(0, timeMs)) / 1000) * CLOCK_HZ;
    while (cpu.cycles < target && !truncated) {
      avrInstruction(cpu);
      cpu.tick();
    }
  };
  const take = (): AvrBatch => {
    const batch: AvrBatch = {
      times: Float64Array.from(times), masks: Uint16Array.from(masks), lines,
      frontierMs: now(), done: truncated || cpu.cycles >= (MAX_EMULATED_MS / 1000) * CLOCK_HZ, truncated,
    };
    times = []; masks = []; lines = [];
    return batch;
  };
  return { runTo, take, timeMs: now };
}

/** Main-thread view of everything recorded so far. Answers with the binary-search semantics of the old loadHex. */
export class AvrHistory {
  // Growable typed arrays (capacity doubling): 10 bytes per pin change instead of boxed numbers in two arrays.
  private times = new Float64Array(1024);
  private masks = new Uint16Array(1024);
  private count = 0;
  private lines: Array<{ t: number; text: string }> = [];
  private frontier = -1;
  private finished = false;
  private cut = false;
  private requested = -1;
  private listeners = new Set<() => void>();
  private cached: { index: number; pins: PinStates } | null = null;
  /** Called (deduplicated, only with a new maximum) when something asks for a time the emulation may not have reached. */
  onNeed: ((timeMs: number) => void) | null = null;

  apply(batch: AvrBatch) {
    const needed = this.count + batch.times.length;
    if (needed > this.times.length) {
      let capacity = this.times.length;
      while (capacity < needed) capacity *= 2;
      const times = new Float64Array(capacity);
      const masks = new Uint16Array(capacity);
      times.set(this.times.subarray(0, this.count));
      masks.set(this.masks.subarray(0, this.count));
      this.times = times;
      this.masks = masks;
    }
    this.times.set(batch.times, this.count);
    this.masks.set(batch.masks, this.count);
    this.count = needed;
    this.lines.push(...batch.lines);
    this.frontier = Math.max(this.frontier, batch.frontierMs);
    this.finished = batch.done;
    this.cut = batch.truncated;
    this.listeners.forEach((listener) => listener());
  }

  get done() { return this.finished; }
  get events() { return this.count; }
  /** The emulation ends early only when MAX_PIN_EVENTS was reached; the last state then holds. */
  get limitMs() { return this.cut ? Math.floor(this.frontier) : MAX_EMULATED_MS; }
  frontierMs = () => this.frontier;
  private want(timeMs: number) {
    if (this.finished || timeMs <= this.requested) return;
    this.requested = timeMs;
    this.onNeed?.(timeMs);
  }
  /**
   * Strictly before the frontier: an instruction that has not run yet may still record a change stamped exactly at
   * the frontier, so a read at the frontier itself could otherwise change later. Asking also tells the emulation
   * how far it is needed.
   */
  isReady = (timeMs: number) => {
    this.want(timeMs);
    return this.finished || timeMs < this.frontier;
  };
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };

  pinsAt = (timeMs: number): PinStates => {
    this.want(timeMs);
    let low = 0, high = this.count;
    while (low < high) { const middle = (low + high) >> 1; if (this.times[middle] <= timeMs) low = middle + 1; else high = middle; }
    if (!low) return {};
    if (this.cached?.index !== low) this.cached = { index: low, pins: decodePins(this.masks[low - 1]) };
    return this.cached.pins;
  };
  serialAt = (timeMs: number): string[] => {
    this.want(timeMs);
    return this.lines.filter((line) => line.t <= timeMs).map((line) => line.text);
  };
}

/**
 * Demand-driven emulation for the worker: it runs chunk by chunk only until the frontier is LOOKAHEAD_MS past the
 * furthest time anyone has asked for, then idles until need() raises that.
 */
export const LOOKAHEAD_MS = 2000;
export function createRunner(program: Uint16Array, chunkMs = CHUNK_MS, lookaheadMs = LOOKAHEAD_MS, make: AvrEmulatorFactory = createEmulator) {
  const emulator = make(program);
  let target = 0, needMs = 0, frontier = -1, done = false;
  return {
    need: (timeMs: number) => { if (Number.isFinite(timeMs)) needMs = Math.max(needMs, Math.min(MAX_EMULATED_MS, timeMs)); },
    wantsWork: () => !done && frontier <= needMs + lookaheadMs,
    /** Emulates one chunk and returns what is new. */
    step: (): AvrBatch => {
      target = Math.min(MAX_EMULATED_MS, target + chunkMs);
      emulator.runTo(target);
      const batch = emulator.take();
      frontier = batch.frontierMs;
      done = batch.done;
      return batch;
    },
  };
}

/** The loop the worker runs: emulate CHUNK_MS at a time and hand each batch over. Also used directly by tests. */
export function runChunked(program: Uint16Array, onBatch: (batch: AvrBatch) => void, shouldStop: () => boolean = () => false, chunkMs = CHUNK_MS, make: AvrEmulatorFactory = createEmulator) {
  const emulator = make(program);
  for (let target = 0; !shouldStop(); ) {
    target = Math.min(MAX_EMULATED_MS, target + chunkMs);
    emulator.runTo(target);
    const batch = emulator.take();
    onBatch(batch);
    if (batch.done) return;
  }
}

/** Synchronous reference implementation: runs the chip lazily on the calling thread, like the original loadHex. */
export function loadHexSync(text: string): CompiledProgram {
  let program: Uint16Array;
  try {
    program = parseHex(text);
  } catch (error) {
    return { error: (error as Error).message };
  }
  const emulator = createEmulator(program);
  const history = new AvrHistory();
  const advance = (timeMs: number) => {
    emulator.runTo(timeMs);
    history.apply(emulator.take());
  };
  return {
    error: null,
    get limitMs() { return history.limitMs; },
    pinsAt: (timeMs) => { advance(timeMs); return history.pinsAt(timeMs); },
    serialAt: (timeMs) => { advance(timeMs); return history.serialAt(timeMs); },
  };
}
