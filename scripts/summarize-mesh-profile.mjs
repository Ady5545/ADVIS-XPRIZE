// Summarize inclusive CPU samples without treating a Node trace as browser evidence.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const [file] = process.argv.slice(2);
assert.ok(file, 'Pass the path of one V8 .cpuprofile');
const profile = JSON.parse(readFileSync(file, 'utf8'));
const nodes = new Map(profile.nodes.map(node => [node.id, node]));
const parents = new Map();
for (const node of profile.nodes) for (const child of node.children ?? []) parents.set(child, node.id);
const samples = profile.samples ?? [];
const deltas = profile.timeDeltas ?? [];
assert.ok(samples.length && samples.length === deltas.length, 'Missing timed CPU samples');
let totalUs = 0, inspectUs = 0, assemblyUs = 0, inspectSamples = 0;
for (let i = 0; i < samples.length; i++) {
  const elapsed = deltas[i];
  assert.ok(Number.isFinite(elapsed) && elapsed >= 0, 'Invalid sample delta');
  totalUs += elapsed;
  let inspect = false, assembly = false;
  for (let id = samples[i]; id !== undefined; id = parents.get(id)) {
    const name = nodes.get(id)?.callFrame?.functionName;
    inspect ||= name === 'inspectTriangleMesh';
    assembly ||= name === 'generateLocalAssembly';
  }
  if (inspect) { inspectSamples++; inspectUs += elapsed; }
  if (assembly) assemblyUs += elapsed;
}
assert.ok(totalUs > 0);
console.log(JSON.stringify({
  sampleCount: samples.length, inspectSamples, totalMs: totalUs / 1000,
  inspectInclusiveMs: inspectUs / 1000, assemblyInclusiveMs: assemblyUs / 1000,
  inspectShareOfAll: inspectUs / totalUs,
  inspectShareOfAssembly: assemblyUs ? inspectUs / assemblyUs : null,
  limitation: 'Node V8 sampling, not browser task time; absent frames may be inlined or unsampled.',
}));
