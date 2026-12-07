// Synthetic, bounded workload using the real local assembly and mesh inspector.
// Bundle with esbuild before execution; never run fast-anything on the shipping app.
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { generateLocalAssembly, parseLocalAssemblySpec } from '../src/AutonomousModelEngine/LocalAssemblySpec';

const timings = process.argv.slice(2).includes('--timings');
const warmups = 3;
const iterations = 30;
const part = (id, shape, size = [1, 1, 1], extra = {}) => ({ id, name: id, shape, size, ...extra });
const sweep = (id, offset = 0) => part(id, 'sweep', [1, 1, .2], {
  path: [[0, 0, 0], [.8, .2, 0], [1, 1, 0]], radius: .08, position: [offset, 0, 0],
});
const fixtures = [
  { name: 'small', parts: [part('box', 'box', [3, .2, 2]), part('pin', 'cylinder', [.25, 1, .25])] },
  { name: 'mixed', parts: [part('box', 'box'), part('sphere', 'sphere'), part('ring', 'torus'), sweep('tube')] },
  { name: 'large', parts: [
    ...Array.from({ length: 48 }, (_, i) => part('sphere' + i, 'sphere', [1, 1, 1], { position: [i, 0, 0] })),
    ...Array.from({ length: 24 }, (_, i) => part('ring' + i, 'torus', [1, 1, .3], { position: [i, 2, 0] })),
    ...Array.from({ length: 8 }, (_, i) => sweep('tube' + i, i)),
  ] },
];

globalThis.fetch = () => { throw new Error('Unexpected network request in synthetic mesh workload'); };
function sample(fixture) {
  const command = 'build assembly ' + JSON.stringify(fixture);
  const start = performance.now();
  const assembly = generateLocalAssembly(parseLocalAssemblySpec(command));
  const elapsed = performance.now() - start;
  try {
    assert.equal(assembly.components.length, fixture.parts.length);
    let vertices = 0, triangles = 0, degenerate = 0, sweeps = 0;
    for (const item of fixture.parts) {
      const geometry = assembly.geometries['spec_' + item.id];
      assert.ok(geometry, item.id);
      const report = geometry.userData.meshQuality;
      assert.ok(report, item.id);
      assert.deepEqual(report.issues, [], item.id);
      assert.equal(report.vertices, geometry.getAttribute('position').count);
      assert.equal(report.triangles, (geometry.getIndex()?.count ?? report.vertices) / 3);
      if (item.shape === 'box') {
        assert.equal(report.vertices, 24);
        assert.equal(report.triangles, 12);
        assert.equal(report.degenerateTriangles, 0);
      }
      if (item.shape === 'sweep') {
        assert.equal(report.boundaryEdges, 0);
        assert.equal(report.nonManifoldEdges, 0);
        assert.equal(report.inconsistentEdges, 0);
        assert.equal(report.degenerateTriangles, 0);
        assert.ok(Number.isFinite(report.signedVolume) && report.signedVolume > 0);
        sweeps++;
      }
      vertices += report.vertices;
      triangles += report.triangles;
      degenerate += report.degenerateTriangles;
    }
    assert.ok(vertices <= 500000);
    return { elapsed, summary: { parts: fixture.parts.length, vertices, triangles, degenerate, sweeps } };
  } finally {
    for (const geometry of Object.values(assembly.geometries)) geometry.dispose();
  }
}
function percentile(sorted, fraction) {
  return sorted[Math.ceil(sorted.length * fraction) - 1];
}
const output = [];
for (const fixture of fixtures) {
  for (let i = 0; i < warmups; i++) sample(fixture);
  const samples = [];
  let expected;
  for (let i = 0; i < iterations; i++) {
    const { elapsed, summary } = sample(fixture);
    if (!expected) expected = summary;
    else assert.deepEqual(summary, expected, 'Non-deterministic mesh report');
    samples.push(elapsed);
  }
  const row = { fixture: fixture.name, warmups, iterations, ...expected };
  if (timings) {
    samples.sort((a, b) => a - b);
    row.p50Ms = percentile(samples, .5);
    row.p95Ms = percentile(samples, .95);
    row.minMs = samples[0];
    row.maxMs = samples.at(-1);
  }
  output.push(row);
}
console.log(JSON.stringify({ workload: 'advis-local-assembly-v1', cases: output }));
