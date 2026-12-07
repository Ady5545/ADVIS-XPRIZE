// Parity test: the Rust/WASM drape vs the frozen TypeScript reference (SHA-256 of Float32 output per patch).
// `--record` regenerates the fixture from src/pattern/drape.ts (only possible in a checkout that still has it).
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { build } from 'esbuild';

const built = spawnSync(process.execPath, ['scripts/build-drape-wasm.mjs'], { stdio: 'inherit' });
if (built.status !== 0) throw new Error('wasm build failed');

const dir = await mkdtemp(join(process.cwd(), '.advis-drape-parity-'));
try {
  const load = async (entry, name) => {
    const outfile = join(dir, `${name}.cjs`);
    await build({ entryPoints: [resolve(entry)], outfile, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent' });
    return createRequire(import.meta.url)(outfile);
  };
  const RECORD = process.argv.includes('--record');
  const { drape } = RECORD ? await load('src/pattern/drape.ts', 'drape') : {};
  const { drapeWasm } = await load('src/pattern/drapeWasm.ts', 'drapeWasm');
  const { instance } = await WebAssembly.instantiate(await readFile('rust/advis-drape/pkg/advis_drape.wasm'), {});

  // Seeded PRNG (mulberry32).
  const rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const body = (o = {}) => ({ pinnedAbove: -0.1, waistRadius: 12, hipRadius: 12, hipDepth: 1, depth: 1, ...o });

  const half = (side, ROWS = 20, COLS = 30) => {
    const positions = [], indices = [];
    for (let r = 0; r <= ROWS; r++) for (let c = 0; c <= COLS; c++) {
      const angle = side * Math.PI * (c / COLS), radius = 14 + (30 * r) / ROWS;
      positions.push(radius * Math.cos(angle), -(60 * r) / ROWS, radius * Math.sin(angle));
    }
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const a = r * (COLS + 1) + c, b = a + COLS + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
    return { positions, indices };
  };
  const grid = (cols, rows, x0, y0, step, z = 0) => {
    const positions = [], indices = [];
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) positions.push(x0 + c * step, y0 - r * step, z);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c, b = a + cols + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
    return { positions, indices };
  };
  const randomMesh = (seed, nVerts, nTris, spread, yRange) => {
    const R = rng(seed), positions = [], indices = [];
    for (let i = 0; i < nVerts; i++) positions.push((R() - 0.5) * spread, -R() * yRange, (R() - 0.5) * spread);
    for (let i = 0; i < nTris * 3; i++) indices.push(Math.floor(R() * nVerts));
    return { positions, indices };
  };
  const jitteredGrid = (seed, cols, rows, jitter) => {
    const R = rng(seed), g = grid(cols, rows, -10, 0, 20 / cols);
    g.positions = g.positions.map((v, i) => (i % 3 === 2 ? (R() - 0.5) * 30 : v + (R() - 0.5) * jitter));
    return g;
  };

  const corpus = [];
  const add = (name, patches, opts = body()) => corpus.push({ name, patches, opts });

  add('skirt', [half(1), half(-1)], body({ pinnedAbove: -0.1 }));
  add('skirt steps 0', [half(1), half(-1)], body({ steps: 0 }));
  add('skirt steps 1', [half(1), half(-1)], body({ steps: 1 }));
  add('skirt steps 300', [half(1), half(-1)], body({ steps: 300 }));
  const tiny = () => [half(1, 6, 8), half(-1, 6, 8)];
  for (const st of [1.5, 0.2, -1, NaN, 2.0000001, 0]) add(`steps ${st}`, tiny(), body({ steps: st }));
  add('skirt sloped body', [half(1), half(-1)], body({ waistRadius: 10, hipRadius: 16, hipDepth: 25, depth: 0.8 }));
  add('skirt tiny hipDepth', [half(1), half(-1)], body({ waistRadius: 9, hipRadius: 14, hipDepth: 1e-3, depth: 1.3 }));
  add('skirt small hipDepth 0.3', [half(1), half(-1)], body({ waistRadius: 11, hipRadius: 13, hipDepth: 0.3, depth: 0.6 }));
  add('skirt high pin', [half(1), half(-1)], body({ pinnedAbove: -20 }));
  add('skirt pinned above all', [half(1), half(-1)], body({ pinnedAbove: 1 }));
  add('skirt small wide body', [half(1), half(-1)], body({ waistRadius: 30, hipRadius: 40, hipDepth: 60, depth: 0.5 }));
  add('single half skirt', [half(1)]);
  add('three-fold skirt', [half(1, 8, 12), half(-1, 8, 12), half(1, 8, 12)]);
  for (let s = 1; s <= 8; s++) {
    add(`random mesh ${s}`, [randomMesh(s, 40 + s * 7, 60 + s * 9, 40, 50 + s * 5)], body({ pinnedAbove: -5 * s, waistRadius: 8 + s, hipRadius: 10 + 2 * s, hipDepth: 5 + 3 * s, depth: 0.7 + 0.05 * s, steps: 40 + 10 * s }));
  }
  for (let s = 1; s <= 4; s++) add(`jittered grid ${s}`, [jitteredGrid(100 + s, 12 + s, 14, 0.4 * s)], body({ pinnedAbove: -1, steps: 80 }));
  for (let s = 1; s <= 3; s++) add(`multi random patches ${s}`, [randomMesh(200 + s, 30, 40, 30, 40), randomMesh(300 + s, 30, 40, 30, 40), randomMesh(400 + s, 20, 20, 30, 40)], body({ pinnedAbove: -3 }));

  // Two grid patches sharing a seam column; weld tolerance (coordinates within 0.05 weld together).
  add('shared seam grids', [grid(6, 8, -6, 0, 2), grid(6, 8, 0, 0, 2)], body({ pinnedAbove: -1 }));
  add('seam within weld tolerance', [grid(6, 8, -6, 0, 2), (() => { const g = grid(6, 8, 0, 0, 2); g.positions = g.positions.map((v, i) => (i % 3 === 0 && v === 0 ? 0.012 : v + (i % 3 === 1 ? 0.01 : 0))); return g; })()], body({ pinnedAbove: -1 }));
  add('seam three patches ring', [grid(4, 6, -8, 0, 2), grid(4, 6, 0, 0, 2), grid(4, 6, -8, 0, 2)], body({ pinnedAbove: -1 }));

  // Coordinates exactly on weld half-boundaries (x / 0.05 = k + 0.5), including negatives and nearby ulps.
  const nextUp = (v) => { const f = new Float64Array([v]), u = new BigInt64Array(f.buffer); u[0] += v >= 0 ? 1n : -1n; return f[0]; };
  const nextDown = (v) => { const f = new Float64Array([v]), u = new BigInt64Array(f.buffer); u[0] += v >= 0 ? -1n : 1n; return f[0]; };
  const halves = [-0.075, -0.025, 0.025, 0.075, 0.125, -0.125, 0.5 * 0.05 * 7, -0.5 * 0.05 * 9];
  const halfVals = halves.flatMap((v) => [v, nextUp(v), nextDown(v)]);
  const halfMesh = (seed) => {
    const R = rng(seed), positions = [], indices = [];
    for (let i = 0; i < 48; i++) positions.push(halfVals[Math.floor(R() * halfVals.length)], -Math.abs(halfVals[Math.floor(R() * halfVals.length)]) * (1 + 10 * (i % 3)), halfVals[Math.floor(R() * halfVals.length)] * 100);
    for (let i = 0; i < 90; i++) indices.push(Math.floor(R() * 48));
    return { positions, indices };
  };
  add('weld half-boundaries explicit', [{ positions: [-0.025, -0.075, 0.025, -0.075, 0.025, -0.025, 0.025, -0.025, -0.075, -0.025, -0.075, 0.025, 0.075, -0.025, -0.025], indices: [0, 1, 2, 3, 4, 0, 1, 3, 2] }], body({ pinnedAbove: -0.05 }));
  for (let s = 1; s <= 3; s++) add(`weld half-boundaries random ${s}`, [halfMesh(500 + s), halfMesh(600 + s)], body({ pinnedAbove: -0.05 * s, steps: 60 }));
  add('negative zero vs zero weld', [{ positions: [0, -3, 0, -0, -3, -0, 20, -3, 0, 0, -9, 20, -0.02, -9, 20.01], indices: [0, 2, 3, 3, 4, 1, 1, 2, 4] }]);

  // Pinning: vertices exactly at pinnedAbove, all pinned.
  add('vertices exactly at pinnedAbove', [grid(5, 5, -5, 0, 2)], body({ pinnedAbove: -4 }));
  add('all pinned', [grid(5, 5, -5, 0, 2)], body({ pinnedAbove: -100 }));
  add('pinnedAbove exactly on weld-half y', [{ positions: [20, -0.025, 0, 20, -3, 0, 15, -3, 10, 15, -0.025, 10], indices: [0, 1, 2, 0, 2, 3] }], body({ pinnedAbove: -0.025 }));

  // Degenerate geometry.
  add('degenerate triangles (repeated index)', [{ positions: [20, 0, 0, 20, -5, 0, 14, -5, 14, 14, -10, 14], indices: [0, 0, 1, 1, 2, 2, 0, 1, 2, 2, 3, 3, 1, 2, 3] }]);
  add('zero-length edges (coincident vertices, separate indices)', [{ positions: [20, 0, 0, 20, -5, 0, 20, -5, 0, 14, -9, 14, 14, -9, 14], indices: [0, 1, 3, 2, 4, 3, 1, 2, 4] }]);
  add('zero-length via weld tolerance', [{ positions: [20, 0, 0, 20.01, -5.01, 0.01, 20, -5, 0, 10, -9, 10], indices: [0, 1, 3, 0, 2, 3] }]);
  add('all vertices on y axis (atan2(0,0), d=0 collision)', [{ positions: [0, 0, 0, 0, -5, 0, 0, -10, 0, 0, -15, 0], indices: [0, 1, 2, 1, 2, 3] }]);
  add('vertices inside body', [grid(4, 6, -3, 0, 1, 1)], body({ pinnedAbove: -0.5 }));
  add('large coordinates', [grid(4, 6, -3000, 0, 1000, 500)], body({ pinnedAbove: -500, steps: 30 }));
  add('single vertex', [{ positions: [20, -5, 3], indices: [] }]);
  add('unreferenced vertices only', [{ positions: [20, -5, 3, 1, -9, 1], indices: [] }], body({ steps: 10 }));

  // Empty cases.
  add('empty patch list', []);
  add('patch with empty indices', [{ positions: [20, -1, 0, 20, -9, 3, 14, -9, 14], indices: [] }]);
  add('empty positions and indices', [{ positions: [], indices: [] }, grid(3, 3, -3, 0, 2)]);

  // Input as typed arrays (ArrayLike<number>).
  const g = grid(5, 7, -5, 0, 2);
  add('typed array input', [{ positions: Float64Array.from(g.positions), indices: Uint32Array.from(g.indices) }], body({ pinnedAbove: -1 }));

  // Reference implementation uses the worker's body profile.
  const reference = (patches, o) => {
    const { waistRadius, hipRadius, hipDepth, depth, pinnedAbove, steps } = o;
    return drape(patches, {
      pinnedAbove,
      steps,
      bodyAt: (y) => {
        const t = Math.max(0, Math.min(1, -y / hipDepth));
        const radius = waistRadius + (hipRadius - waistRadius) * t;
        return [radius, depth * radius];
      },
    });
  };

  // Frozen oracle: SHA-256 of the raw little-endian Float32 bytes of each patch output, produced by the
  // (now deleted) TypeScript solver. Regenerate only from a checkout that still has src/pattern/drape.ts.
  const FIXTURE = resolve('scripts/fixtures/drape-reference.json');
  const sha = (f) => createHash('sha256').update(Buffer.from(f.buffer, f.byteOffset, f.byteLength)).digest('hex');
  const digest = (out) => ({ patches: out.map((f) => sha(Float32Array.from(f))), elements: out.reduce((n, f) => n + f.length, 0) });

  if (RECORD) {
    const inputs = corpus.map(({ name, patches, opts }, i) => ({ id: `${String(i).padStart(2, '0')} ${name}`, ...digest(reference(patches, opts)) }));
    await mkdir(dirname(FIXTURE), { recursive: true });
    await writeFile(FIXTURE, `${JSON.stringify({ source: 'TypeScript drape() at cut-over', hash: 'sha256 of little-endian Float32 bytes per patch', inputs }, null, 1)}\n`);
    console.log(`Recorded ${inputs.length} inputs to ${FIXTURE}`);
    await rm(dir, { recursive: true, force: true });
    process.exit(0);
  }

  const fixture = JSON.parse(await readFile(FIXTURE, 'utf8')).inputs;
  let elements = 0, shapeMismatch = 0;
  const mismatching = [];
  if (fixture.length !== corpus.length) { shapeMismatch++; console.error(`Corpus has ${corpus.length} inputs, fixture ${fixture.length}`); }
  corpus.forEach(({ name, patches, opts }, i) => {
    const want = fixture[i], id = `${String(i).padStart(2, '0')} ${name}`;
    if (!want || want.id !== id) { mismatching.push(`${id} (id changed)`); return; }
    const got = digest(drapeWasm(instance, patches, opts));
    elements += got.elements;
    if (got.elements !== want.elements || got.patches.length !== want.patches.length || got.patches.some((h, p) => h !== want.patches[p])) mismatching.push(id);
  });
  const differing = mismatching.length;
  for (const id of mismatching) console.error(`DIFF: ${id}`);

  // Error handling stays an error in Rust (JS silently yields NaN garbage).
  const throws = (patches, o = body()) => { try { drapeWasm(instance, patches, o); return false; } catch { return true; } };
  const infRejected = throws(tiny(), body({ steps: Infinity })) && throws(tiny(), body({ steps: 4294967296 })) &&
    throws([{ positions: [0, 0, 0, 1, 1, 1, 2, 2, 2], indices: [0, 1, 1.5] }]) && throws([{ positions: [0, 0, 0], indices: [-1, 0, 0] }]);
  const errorsOk = infRejected && throws([{ positions: [0, 0, 0], indices: [0, 0, 1] }]) && throws([{ positions: [0, 0], indices: [] }]) &&
    throws([{ positions: [NaN, 0, 0], indices: [] }]) && throws([], body({ hipDepth: 0 }));

  console.log(`Inputs compared: ${corpus.length}`);
  console.log(`Float elements compared: ${elements}`);
  console.log(`Mismatching inputs (SHA-256 vs frozen TypeScript reference): ${differing}`);
  console.log(`Shape mismatches: ${shapeMismatch}`);
  console.log(`Error cases rejected by wasm: ${errorsOk ? 'ok' : 'FAILED'}`);
  if (corpus.length < 30 || differing || shapeMismatch || !errorsOk) { process.exitCode = 1; console.error('Parity FAILED'); }
  else console.log('Drape wasm parity passed.');

} finally {
  await rm(dir, { recursive: true, force: true });
}
