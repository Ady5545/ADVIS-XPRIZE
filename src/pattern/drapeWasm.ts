/** One flat cloth surface: xyz triples and triangle indices. */
export interface DrapePatch { positions: ArrayLike<number>; indices: ArrayLike<number> }

/** Exports of the advis-drape wasm module (see rust/advis-drape/src/wasm.rs for the memory layout). */
export interface DrapeWasmExports {
  memory: WebAssembly.Memory;
  advis_alloc(bytes: number): number;
  advis_dealloc(ptr: number, bytes: number): void;
  advis_drape(
    positions: number, indices: number, posLens: number, idxLens: number, patchCount: number,
    pinnedAbove: number, waist: number, hip: number, hipDepth: number, depth: number, steps: number, outInfo: number,
  ): number;
}

export interface DrapeWasmOptions {
  pinnedAbove: number;
  waistRadius: number;
  hipRadius: number;
  hipDepth: number;
  depth: number;
  steps?: number;
}

const ERRORS: Record<number, string> = {
  1: 'invalid drape options', 2: 'positions length is not a multiple of 3', 3: 'indices length is not a multiple of 3',
  4: 'index out of range', 5: 'non-finite position', 6: 'input too large', 7: 'bad arguments',
};

/** Same output shape as `drape()` with the worker's elliptical body profile. Throws on invalid input. */
export function drapeWasm(
  instance: WebAssembly.Instance | DrapeWasmExports,
  patches: DrapePatch[],
  { pinnedAbove, waistRadius, hipRadius, hipDepth, depth, steps = 120 }: DrapeWasmOptions,
): Float32Array[] {
  const wasm = ('exports' in instance ? instance.exports : instance) as unknown as DrapeWasmExports;
  const regions: Array<[number, number]> = [];
  const alloc = (bytes: number): number => {
    const ptr = wasm.advis_alloc(bytes);
    if (!ptr) throw new RangeError('drape wasm: out of memory');
    regions.push([ptr, bytes]);
    return ptr;
  };
  // Same iteration count as the JS `for (step = 0; step < steps; step++)` loop.
  const stepCount = Number.isNaN(Number(steps)) || Number(steps) <= 0 ? 0 : Math.ceil(Number(steps));
  if (stepCount > 0xffffffff) throw new RangeError('drape wasm: steps too large');
  // Indices must be non-negative integers: Uint32Array.set would otherwise truncate 1.5 to 1.
  for (const { indices } of patches) {
    for (let i = 0; i < indices.length; i++) {
      if (!Number.isInteger(indices[i]) || indices[i] < 0) throw new RangeError('index out of range');
    }
  }
  try {
    const posLens = Uint32Array.from(patches, (p) => p.positions.length);
    const idxLens = Uint32Array.from(patches, (p) => p.indices.length);
    const posTotal = posLens.reduce((a, b) => a + b, 0), idxTotal = idxLens.reduce((a, b) => a + b, 0);
    const posPtr = alloc(posTotal * 8), idxPtr = alloc(idxTotal * 4);
    const posLensPtr = alloc(posLens.length * 4), idxLensPtr = alloc(idxLens.length * 4), infoPtr = alloc(4);
    // Memory may grow during alloc, so views are created only after every allocation.
    const buffer = wasm.memory.buffer;
    let po = 0, io = 0;
    for (const { positions, indices } of patches) {
      new Float64Array(buffer, posPtr + po * 8, positions.length).set(positions);
      new Uint32Array(buffer, idxPtr + io * 4, indices.length).set(indices);
      po += positions.length; io += indices.length;
    }
    new Uint32Array(buffer, posLensPtr, posLens.length).set(posLens);
    new Uint32Array(buffer, idxLensPtr, idxLens.length).set(idxLens);
    const out = wasm.advis_drape(posPtr, idxPtr, posLensPtr, idxLensPtr, patches.length,
      pinnedAbove, waistRadius, hipRadius, hipDepth, depth, stepCount, infoPtr);
    const info = new Uint32Array(wasm.memory.buffer, infoPtr, 1)[0];
    if (!out) throw new RangeError(`drape wasm: ${ERRORS[info] ?? `error ${info}`}`);
    regions.push([out, info * 4]);
    const result = new Float32Array(wasm.memory.buffer, out, info).slice(); // copy out of wasm memory
    let offset = 0;
    const parts: Float32Array[] = [];
    for (const len of posLens) { parts.push(result.slice(offset, offset + len)); offset += len; }
    return parts;
  } finally {
    for (const [ptr, bytes] of regions) wasm.advis_dealloc(ptr, bytes);
  }
}
