/** Thin adapter over the Rust solver (rust/advis-circuit): JSON text in, JSON text out through linear memory. */
import type { Circuit } from './CircuitModel';
import type { CircuitResult } from './CircuitSolver';

/** Exports of advis_circuit.wasm. The `u64` results arrive as BigInt: `(pointer << 32) | length`. */
export interface CircuitWasmExports {
  memory: WebAssembly.Memory;
  alloc(length: number): number;
  dealloc(pointer: number, length: number): void;
  solve_circuit(pointer: number, length: number): bigint;
  solve_circuit_with_limit(pointer: number, length: number, maxIterations: number): bigint;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

/** Same signature and result shape as `solveCircuit` in CircuitSolver.ts. */
export function createSolveCircuitWasm(wasm: CircuitWasmExports): (input: Circuit, maxIterations?: number) => CircuitResult {
  return (input, maxIterations) => {
    // JSON.stringify(undefined) is undefined; the TypeScript solver treats that like any non-object.
    const bytes = encoder.encode(JSON.stringify(input) ?? 'null');
    const pointer = wasm.alloc(bytes.length);
    new Uint8Array(wasm.memory.buffer, pointer, bytes.length).set(bytes); // read the buffer after alloc: it may have grown
    const packed = BigInt.asUintN(64, maxIterations === undefined || maxIterations === null
      ? wasm.solve_circuit(pointer, bytes.length)
      : wasm.solve_circuit_with_limit(pointer, bytes.length, maxIterations));
    wasm.dealloc(pointer, bytes.length);
    const resultPointer = Number(packed >> BigInt(32));
    const resultLength = Number(packed & BigInt(0xffffffff));
    const text = decoder.decode(new Uint8Array(wasm.memory.buffer, resultPointer, resultLength));
    wasm.dealloc(resultPointer, resultLength);
    return JSON.parse(text) as CircuitResult;
  };
}

/** Instantiates the module from `wasm.arrayBuffer()`-style bytes or an already compiled module. */
export async function loadSolveCircuitWasm(source: BufferSource | WebAssembly.Module) {
  const instance = source instanceof WebAssembly.Module
    ? await WebAssembly.instantiate(source, {})
    : (await WebAssembly.instantiate(source, {})).instance;
  return createSolveCircuitWasm(instance.exports as unknown as CircuitWasmExports);
}
