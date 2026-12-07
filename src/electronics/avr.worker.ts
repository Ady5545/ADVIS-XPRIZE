/// <reference lib="webworker" />
/**
 * Runs the ATmega328P emulation off the main thread, on demand. The page posts the parsed program once and then
 * { need: ms } whenever something asks for a time; the worker emulates in 250 ms chunks until it is LOOKAHEAD_MS
 * past the furthest need, posting only the new history of each chunk, then idles. Chunks run one per task so
 * new needs are seen between them. Replacing or closing a program terminates the worker, which cancels the run.
 *
 * The engine is avr8js unless the page asks for { engine: 'rust' } (ADVIS_AVR_ENGINE, off by default); the Rust/WASM
 * engine falls back to avr8js for that program, with one console message, if it cannot load.
 */
import { createRunner, type AvrBatch, type AvrEmulatorFactory } from './avrCore';
import wasmUrl from '../../rust/advis-avr/pkg/advis_avr.wasm?url';
import { createRustEmulator, instantiateAvrWasm, type AvrWasmExports } from './avrRust';

let runner: ReturnType<typeof createRunner> | null = null;
let scheduled = false;
let needMs = 0;
let generation = 0;
let warned = false;

const tick = () => {
  scheduled = false;
  if (!runner?.wantsWork()) return;
  const batch: AvrBatch = runner.step();
  (self as unknown as Worker).postMessage(batch, [batch.times.buffer, batch.masks.buffer]);
  schedule();
};
const schedule = () => {
  if (scheduled || !runner?.wantsWork()) return;
  scheduled = true;
  setTimeout(tick, 0);
};

// Loaded only when the Rust engine is requested; a failed load is not cached.
let wasmPromise: Promise<AvrWasmExports> | null = null;
const loadWasm = (): Promise<AvrWasmExports> => {
  wasmPromise ??= (async () => {
    const response = await fetch(wasmUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return instantiateAvrWasm(await response.arrayBuffer());
  })().catch((error: unknown) => { wasmPromise = null; throw error; });
  return wasmPromise;
};
const warnOnce = (reason: unknown) => {
  if (warned) return;
  warned = true;
  console.warn(`The Rust AVR engine is unavailable (${reason instanceof Error ? reason.message : String(reason)}); using the JavaScript engine for this program.`);
};

const start = (program: Uint16Array, make?: AvrEmulatorFactory) => {
  runner = createRunner(program, undefined, undefined, make);
  runner.need(needMs);
};

self.onmessage = (event: MessageEvent<{ program?: Uint16Array; need?: number; engine?: 'js' | 'rust' }>) => {
  const { program, engine } = event.data;
  if (typeof event.data.need === 'number' && Number.isFinite(event.data.need)) needMs = Math.max(needMs, event.data.need);
  if (program) {
    const mine = ++generation;
    runner = null;
    needMs = typeof event.data.need === 'number' ? event.data.need : 0;
    if (engine === 'rust') {
      // The program is not ready until the wasm is; needs that arrive meanwhile are remembered and applied.
      void loadWasm().then(
        (wasm) => {
          if (mine !== generation) return;
          try {
            // Constructing the emulator is what can fail (the factory runs inside createRunner).
            start(program, (p) => createRustEmulator(wasm, p));
          } catch (error) {
            warnOnce(error);
            start(program);
          }
          schedule();
        },
        (error: unknown) => {
          if (mine !== generation) return;
          warnOnce(error);
          start(program);
          schedule();
        },
      );
      return;
    }
    start(program);
  } else {
    runner?.need(needMs);
  }
  schedule();
};
