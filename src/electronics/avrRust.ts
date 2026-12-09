/**
 * Rust/WebAssembly engine for the Uno emulation (rust/advis-avr): the same CPU, interrupts, timers 0 to 2, ports D and B and
 * USART0 as avrCore's avr8js engine, behaviour for behaviour (verified instruction by instruction by
 * scripts/test-avr-rust-peripherals-parity.mjs). `createRustEmulator` returns the shape of avrCore's `createEmulator`, so the runner
 * and the worker use either. It is only selected by the explicit flag (see ADVIS_AVR_ENGINE in avr.ts); the default engine is avr8js.
 * The pin-change and serial limits (MAX_PIN_EVENTS, MAX_SERIAL_LINES, MAX_SERIAL_LINE_CHARS, MAX_EMULATED_MS) are enforced inside Rust.
 */
import type { AvrBatch, AvrEmulator } from './avrCore';

/** Exports of advis_avr.wasm (see rust/advis-avr/src/wasm.rs). */
export interface AvrWasmExports {
  memory: WebAssembly.Memory;
  advis_alloc(bytes: number): number;
  advis_dealloc(ptr: number, bytes: number): void;
  advis_avr_new_uno(prog: number, words: number): number;
  advis_avr_free(cpu: number): void;
  advis_avr_run_to_ms(cpu: number, timeMs: number): void;
  advis_avr_time_ms(cpu: number): number;
  advis_avr_done(cpu: number): number;
  advis_avr_truncated(cpu: number): number;
  advis_avr_pin_len(cpu: number): number;
  advis_avr_pin_times(cpu: number): number;
  advis_avr_pin_masks(cpu: number): number;
  advis_avr_lines_len(cpu: number): number;
  advis_avr_lines(cpu: number): number;
  advis_avr_drain(cpu: number): void;
}

/** Instantiates the module from its bytes (the worker fetches them; tests read the file). */
export async function instantiateAvrWasm(bytes: BufferSource): Promise<AvrWasmExports> {
  const { instance } = await WebAssembly.instantiate(bytes, {});
  return instance.exports as unknown as AvrWasmExports;
}

export interface RustEmulator extends AvrEmulator {
  /** Releases the Rust CPU (the worker is terminated instead, so this is for tests). */
  dispose(): void;
}

/** Throws if the program cannot be loaded (callers fall back to avr8js). */
export function createRustEmulator(wasm: AvrWasmExports, program: Uint16Array): RustEmulator {
  const bytes = program.length * 2;
  const ptr = wasm.advis_alloc(bytes);
  if (!ptr) throw new Error('AVR wasm: out of memory');
  let cpu = 0;
  try {
    new Uint16Array(wasm.memory.buffer, ptr, program.length).set(program);
    cpu = wasm.advis_avr_new_uno(ptr, program.length);
  } finally {
    wasm.advis_dealloc(ptr, bytes);
  }
  if (!cpu) throw new Error('AVR wasm: the program was rejected');

  const take = (): AvrBatch => {
    const n = wasm.advis_avr_pin_len(cpu);
    // Copies: the wasm vectors are reused (and may move if memory grows) after the drain.
    const times = new Float64Array(wasm.memory.buffer, wasm.advis_avr_pin_times(cpu), n).slice();
    const masks = new Uint16Array(wasm.memory.buffer, wasm.advis_avr_pin_masks(cpu), n).slice();
    const length = wasm.advis_avr_lines_len(cpu);
    const lines: Array<{ t: number; text: string }> = [];
    if (length) {
      const raw = new Uint8Array(wasm.memory.buffer, wasm.advis_avr_lines(cpu), length).slice();
      const view = new DataView(raw.buffer);
      for (let offset = 0; offset < length; ) {
        const size = view.getUint16(offset + 8, true);
        let text = '';
        for (let i = 0; i < size; i++) text += String.fromCharCode(raw[offset + 10 + i]);
        lines.push({ t: view.getFloat64(offset, true), text });
        offset += 10 + size;
      }
    }
    const batch: AvrBatch = {
      times, masks, lines,
      frontierMs: wasm.advis_avr_time_ms(cpu), done: wasm.advis_avr_done(cpu) !== 0, truncated: wasm.advis_avr_truncated(cpu) !== 0,
    };
    wasm.advis_avr_drain(cpu);
    return batch;
  };
  return {
    runTo: (timeMs) => wasm.advis_avr_run_to_ms(cpu, timeMs),
    take,
    timeMs: () => wasm.advis_avr_time_ms(cpu),
    dispose: () => { if (cpu) wasm.advis_avr_free(cpu); cpu = 0; },
  };
}
