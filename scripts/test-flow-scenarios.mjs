import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const temporaryDirectory = await mkdtemp(join(process.cwd(), '.advis-flow-test-'));
const scenarioModule = join(temporaryDirectory, 'flow-scenarios.cjs');

try {
  await build({ entryPoints: [resolve('src/explainers/flow/scenarios.ts')], outfile: scenarioModule, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent' });
  const { FLOW_SCENARIOS, validateFlowScenarios } = createRequire(import.meta.url)(scenarioModule);

  assert.deepEqual(validateFlowScenarios(FLOW_SCENARIOS), []);
  assert.deepEqual(
    FLOW_SCENARIOS.map((scenario) => scenario.id),
    [
      'publish-subscribe', 'work-queue', 'database-replication', 'unique-id-generation',
      'database-sharding', 'media-upload', 'observability', 'hydraulic-pump-flow',
    ],
  );

  // Layout: nodes keep at least the original minimum spacing (2.8) inside the original extents,
  // no link is drawn through a third node, and no two links share the same directed path.
  for (const { id, nodes, links } of FLOW_SCENARIOS) {
    const at = Object.fromEntries(nodes.map((node) => [node.id, node.at]));
    nodes.forEach((a, index) => {
      assert.ok(Math.abs(a.at[0]) <= 3.6 && Math.abs(a.at[1]) <= 2, `${id}: ${a.id} is outside the layout extents`);
      for (const b of nodes.slice(index + 1)) {
        assert.ok(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) >= 2.8 - 1e-9, `${id}: ${a.id} and ${b.id} are too close`);
      }
    });
    assert.equal(new Set(links.map((link) => `${link.from}>${link.to}`)).size, links.length, `${id}: two links overlap`);
    for (const link of links) {
      const [ax, ay] = at[link.from];
      const dx = at[link.to][0] - ax;
      const dy = at[link.to][1] - ay;
      for (const node of nodes) {
        if (node.id === link.from || node.id === link.to) continue;
        const t = Math.max(0, Math.min(1, ((node.at[0] - ax) * dx + (node.at[1] - ay) * dy) / (dx * dx + dy * dy)));
        assert.ok(Math.hypot(node.at[0] - ax - t * dx, node.at[1] - ay - t * dy) >= 1.2, `${id}: ${link.id} crosses ${node.id}`);
      }
    }
  }
  // The workspace keys limitation rows by their text.
  for (const { id, limitations } of FLOW_SCENARIOS) {
    assert.equal(new Set(limitations).size, limitations.length, `${id}: duplicate limitation text`);
  }

  const valid = {
    id: 's', title: 'S', summary: 'S', limitations: ['x'],
    nodes: [{ id: 'a', label: 'A', at: [0, 0] }, { id: 'b', label: 'B', at: [3, 0] }],
    links: [{ id: 'ab', from: 'a', to: 'b' }],
    steps: [{ id: '1', title: 'One', activeNodes: ['a'], activeLinks: ['ab'], explanation: 'A to B.' }],
  };
  assert.deepEqual(validateFlowScenarios([valid]), []);

  // Negative cases: each broken scenario must be reported.
  const expectError = (change, pattern) => {
    const broken = structuredClone(valid);
    change(broken);
    assert.match(validateFlowScenarios([broken]).join('\n'), pattern);
  };
  expectError((s) => s.nodes.push({ ...s.nodes[0] }), /duplicate node id "a"/);
  expectError((s) => s.links.push({ ...s.links[0] }), /duplicate link id "ab"/);
  expectError((s) => s.steps.push({ ...s.steps[0] }), /duplicate step id "1"/);
  expectError((s) => { s.links[0].to = 'ghost'; }, /link "ab" refers to missing node "ghost"/);
  expectError((s) => { s.links[0].from = 'ghost'; }, /link "ab" refers to missing node "ghost"/);
  expectError((s) => { s.steps[0].activeNodes = ['ghost']; }, /step "1" refers to missing node "ghost"/);
  expectError((s) => { s.steps[0].activeLinks = ['ghost']; }, /step "1" refers to missing link "ghost"/);
  expectError((s) => { s.steps = []; }, /has no steps/);
  expectError((s) => { s.steps[0].activeNodes = []; }, /step "1" has no active node/);
  expectError((s) => { s.steps[0].explanation = '  '; }, /step "1" has no explanation/);
  assert.match(validateFlowScenarios([valid, valid]).join('\n'), /duplicate scenario id "s"/);
  assert.match(validateFlowScenarios([]).join('\n'), /no scenarios/);

  console.log(`Flow scenario checks passed: ${FLOW_SCENARIOS.length} scenarios, plus negative cases.`);
} catch (error) {
  console.error('Flow scenario tests failed:', error);
  process.exitCode = 1;
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
