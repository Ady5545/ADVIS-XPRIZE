/**
 * Emulates an Arduino Uno's ATmega328P running a compiled sketch (Intel HEX), using avr8js.
 * Compile in the Arduino IDE (Sketch > Export Compiled Binary) and load the .hex file; nothing is sent
 * anywhere. Emulated: the CPU, timers 0 to 2, digital outputs on pins 0 to 13 and serial output.
 * Not emulated: inputs, ADC, interrupts from pins, I2C, SPI and EEPROM.
 *
 * The chip runs in a Web Worker (avr.worker.ts) so the screen never waits for it. It emulates on demand (a
 * read or readiness check at time t asks for t, plus a lookahead). Results arrive as the emulation advances; callers check program.progress.isReady(t) before trusting a read at time t.
 */
import { AvrHistory, MAX_EMULATED_MS, MAX_HEX_CHARS, loadHexSync, parseHex, type AvrBatch } from './avrCore';
import type { CompiledProgram } from './sketch';

export { MAX_EMULATED_MS, MAX_HEX_CHARS };

/**
 * Which engine the worker emulates with: avr8js ('js', the default) or the Rust/WebAssembly port in rust/advis-avr ('rust').
 * Opt-in only: localStorage['advis_avr_engine'] = 'rust' (read once when this module loads; reload to change it).
 * If the Rust engine cannot load, the worker falls back to avr8js for that program and logs one console message.
 */
export const ADVIS_AVR_ENGINE: 'js' | 'rust' = (() => {
  try {
    return globalThis.localStorage?.getItem('advis_avr_engine') === 'rust' ? 'rust' : 'js';
  } catch {
    return 'js';
  }
})();

export function loadHex(text: string): CompiledProgram {
  let program: Uint16Array;
  try {
    program = parseHex(text);
  } catch (error) {
    return { error: (error as Error).message };
  }
  // Without worker support (or in node tests) fall back to the synchronous core on this thread.
  if (typeof Worker === 'undefined') return loadHexSync(text);
  let worker: Worker | null;
  try {
    worker = new Worker(new URL('./avr.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    return loadHexSync(text);
  }
  const history = new AvrHistory();
  const stop = () => { worker?.terminate(); worker = null; };
  worker.onmessage = (event: MessageEvent<AvrBatch>) => {
    history.apply(event.data);
    if (event.data.done) stop();
  };
  // If the worker dies, keep what arrived and end the simulation there rather than waiting forever.
  worker.onerror = () => {
    history.apply({ times: new Float64Array(0), masks: new Uint16Array(0), lines: [], frontierMs: Math.max(0, history.frontierMs()), done: true, truncated: true });
    stop();
  };
  history.onNeed = (timeMs) => worker?.postMessage({ need: timeMs });
  worker.postMessage({ program, engine: ADVIS_AVR_ENGINE });
  return {
    error: null,
    get limitMs() { return history.limitMs; },
    pinsAt: history.pinsAt,
    serialAt: history.serialAt,
    progress: { frontierMs: history.frontierMs, isReady: history.isReady, subscribe: history.subscribe },
    dispose: stop,
  };
}
