import wasmUrl from '../../rust/advis-drape/pkg/advis_drape.wasm?url';
import { drapeWasm, type DrapePatch, type DrapeWasmExports } from './drapeWasm';

interface DrapeWorkerRequest {
  patches: DrapePatch[];
  pinnedAbove: number;
  waistRadius: number;
  hipRadius: number;
  hipDepth: number;
  depth: number;
}

interface DrapeWorkerResponse {
  positions?: Float32Array[];
  error?: string;
}

const workerScope = self as unknown as {
  onmessage: ((event: MessageEvent<DrapeWorkerRequest>) => void) | null;
  postMessage: (message: DrapeWorkerResponse, transfer?: Transferable[]) => void;
};

// Loaded once, lazily. A failed load is not cached so the next request can retry (e.g. after going back online).
let wasmPromise: Promise<DrapeWasmExports> | null = null;
function loadWasm(): Promise<DrapeWasmExports> {
  wasmPromise ??= (async () => {
    const response = await fetch(wasmUrl);
    if (!response.ok) throw new Error(`Cloth solver download failed (HTTP ${response.status}).`);
    const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), {});
    return instance.exports as unknown as DrapeWasmExports;
  })().catch((error: unknown) => {
    wasmPromise = null;
    throw new Error(`Cloth solver failed to load: ${error instanceof Error ? error.message : String(error)}`);
  });
  return wasmPromise;
}

workerScope.onmessage = async (event) => {
  try {
    const { patches, pinnedAbove, waistRadius, hipRadius, hipDepth, depth } = event.data;
    if (!Array.isArray(patches) || patches.length > 16) throw new RangeError('Invalid garment surface set.');
    if (![pinnedAbove, waistRadius, hipRadius, hipDepth, depth].every(Number.isFinite) ||
        waistRadius <= 0 || hipRadius <= 0 || hipDepth <= 0 || depth <= 0) {
      throw new RangeError('Invalid body collision profile.');
    }
    const wasm = await loadWasm();
    const positions = drapeWasm(wasm, patches, { pinnedAbove, waistRadius, hipRadius, hipDepth, depth });
    workerScope.postMessage({ positions }, positions.map((position) => position.buffer));
  } catch (error) {
    workerScope.postMessage({
      error: error instanceof Error ? error.message : 'Cloth calculation failed.',
    });
  }
};
