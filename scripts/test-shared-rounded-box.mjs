// Verifies SharedRoundedBox geometry is element-for-element identical to drei's RoundedBox geometry.
// The reference below is a literal transcription of @react-three/drei/core/RoundedBox.js (v10.7.8).
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as THREE from 'three';
import { toCreasedNormals } from 'three-stdlib';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.join(root, 'node_modules/.cache/shared-rounded-box-test.mjs');
await build({
  entryPoints: [path.join(root, 'src/generators/SharedRoundedBox.tsx')],
  bundle: true, format: 'esm', platform: 'node', outfile: out, jsx: 'automatic',
  external: ['react', 'react/jsx-runtime', '@react-three/fiber'], logLevel: 'silent',
});
const shared = await import(pathToFileURL(out).href);

const eps = 0.00001;
function dreiGeometry({ args: [width = 1, height = 1, depth = 1] = [], radius = 0.05, steps = 1, smoothness = 4, bevelSegments = 4, creaseAngle = 0.4 }) {
  const r = radius - eps;
  const shape = new THREE.Shape();
  shape.absarc(eps, eps, eps, -Math.PI / 2, -Math.PI, true);
  shape.absarc(eps, height - r * 2, eps, Math.PI, Math.PI / 2, true);
  shape.absarc(width - r * 2, height - r * 2, eps, Math.PI / 2, 0, true);
  shape.absarc(width - r * 2, eps, eps, 0, -Math.PI / 2, true);
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: depth - radius * 2, bevelEnabled: true, bevelSegments: bevelSegments * 2, steps,
    bevelSize: radius - eps, bevelThickness: radius, curveSegments: smoothness,
  });
  g.center();
  toCreasedNormals(g, creaseAngle);
  return g;
}

// Combos used in the codebase: literal numeric args/radius/smoothness scraped from the source.
const files = ['V8Precision', 'V12IndustrialCutaway', 'PremiumEngineeringDetails', 'PremiumElectronicsDetails',
  'EngineeringCutawayModels', 'Inline4Precision', 'AdvancedEngineeringModels', 'V12UltimateCutaway'];
const num = '(-?\\d*\\.?\\d+)';
const cases = new Map();
for (const f of files) {
  const src = fs.readFileSync(path.join(root, 'src/generators', f + '.tsx'), 'utf8');
  for (const m of src.matchAll(/<RoundedBox\b([\s\S]{0,300}?)>/g)) {
    const tag = m[1];
    const a = tag.match(new RegExp(`args=\\{\\[\\s*${num}\\s*,\\s*${num}\\s*,\\s*${num}\\s*\\]\\}`));
    if (!a) continue;
    const r = tag.match(new RegExp(`radius=\\{${num}\\}`));
    const s = tag.match(new RegExp(`smoothness=\\{${num}\\}`));
    const p = { args: [+a[1], +a[2], +a[3]] };
    if (r) p.radius = +r[1];
    if (s) p.smoothness = +s[1];
    cases.set(JSON.stringify(p), p);
  }
}
const scraped = cases.size;
// Representative dynamic usages (scale-multiplied radii, variable args) plus every prop drei supports.
const extra = [
  {}, { args: [2, 1, 3] }, { radius: 0.2, args: [1, 1, 1] }, { args: [0.5, 0.7, 0.9], radius: 0.04 * 1.3, smoothness: 4 },
  { args: [1.2, 0.3, 0.8], radius: 0.1, smoothness: 6, bevelSegments: 2 }, { args: [1, 1, 1], steps: 3 },
  { args: [1, 2, 1], creaseAngle: Math.PI / 3 }, { args: [0.3, 0.3, 0.3], radius: 0.01, smoothness: 2, bevelSegments: 8, steps: 2, creaseAngle: 0.1 },
  { args: [0.12, 0.16] }, { args: [] },
];
for (const p of extra) cases.set(JSON.stringify(p), p);

const norm = (p) => { const [width = 1, height = 1, depth = 1] = p.args ?? [];
  return { width, height, depth, radius: p.radius ?? 0.05, steps: p.steps ?? 1, smoothness: p.smoothness ?? 4, bevelSegments: p.bevelSegments ?? 4, creaseAngle: p.creaseAngle ?? 0.4 }; };

let pass = 0, fail = 0, elements = 0;
for (const p of cases.values()) {
  const ref = dreiGeometry(p);
  const got = shared.getSharedRoundedBoxGeometry(norm(p));
  let ok = true;
  for (const name of ['position', 'normal', 'uv']) {
    const A = ref.attributes[name].array, B = got.attributes[name].array;
    if (A.length !== B.length) { ok = false; break; }
    for (let i = 0; i < A.length; i++) if (!Object.is(A[i], B[i])) { ok = false; break; }
    elements += A.length;
  }
  const ia = ref.index?.array, ib = got.index?.array;
  if (!!ia !== !!ib || (ia && (ia.length !== ib.length || ia.some((v, i) => v !== ib[i])))) ok = false;
  if (ok) pass++; else { fail++; console.error('MISMATCH', JSON.stringify(p)); }
}
// Cache identity: same params -> same instance; different -> different.
const a = shared.getSharedRoundedBoxGeometry(norm({ args: [1, 2, 3] }));
const b = shared.getSharedRoundedBoxGeometry(norm({ args: [1, 2, 3] }));
const c = shared.getSharedRoundedBoxGeometry(norm({ args: [1, 2, 3], radius: 0.06 }));
if (a !== b || a === c) { fail++; console.error('cache identity broken'); }
console.log(`combinations: ${cases.size} (${scraped} scraped from source, ${cases.size - scraped} extra); identical: ${pass}; mismatched: ${fail}; attribute elements compared: ${elements}`);
if (fail) process.exit(1);
