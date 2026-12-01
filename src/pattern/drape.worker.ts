import { drape, type DrapePatch } from './drape';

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

workerScope.onmessage = (event) => {
  try {
    const { patches, pinnedAbove, waistRadius, hipRadius, hipDepth, depth } = event.data;
    if (!Array.isArray(patches) || patches.length > 16) throw new RangeError('Invalid garment surface set.');
    if (![pinnedAbove, waistRadius, hipRadius, hipDepth, depth].every(Number.isFinite) ||
        waistRadius <= 0 || hipRadius <= 0 || hipDepth <= 0 || depth <= 0) {
      throw new RangeError('Invalid body collision profile.');
    }
    const positions = drape(patches, {
      pinnedAbove,
      bodyAt: (y) => {
        const t = Math.max(0, Math.min(1, -y / hipDepth));
        const radius = waistRadius + (hipRadius - waistRadius) * t;
        return [radius, depth * radius];
      },
    });
    workerScope.postMessage({ positions }, positions.map((position) => position.buffer));
  } catch (error) {
    workerScope.postMessage({
      error: error instanceof Error ? error.message : 'Cloth calculation failed.',
    });
  }
};
