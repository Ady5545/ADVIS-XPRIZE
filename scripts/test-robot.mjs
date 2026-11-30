import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const dir = await mkdtemp(join(process.cwd(), '.advis-robot-test-'));
try {
  const load = async (name) => {
    const outfile = join(dir, `${name}.cjs`);
    await build({ entryPoints: [resolve(`src/electronics/${name}.ts`)], outfile, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent' });
    return createRequire(import.meta.url)(outfile);
  };
  const { ROBOT_TEMPLATES, poseAt } = await load('robot');
  const { parseProgramText } = await load('Sequencer');
  for (const t of ROBOT_TEMPLATES) assert.equal(parseProgramText(t.program).error, null, t.id);
  const run = (text, ms) => poseAt(parseProgramText(text).program, ms);
  // Both motors for 1 s at 1 unit/s: straight ahead.
  const straight = run('HIGH D5\nHIGH D6\nWAIT 5000', 1000);
  assert.ok(Math.abs(straight.x - 1) < 1e-9 && Math.abs(straight.z) < 1e-9);
  assert.ok(run('HIGH D5\nWAIT 5000', 1000).heading < 0);
  assert.equal(run('HIGH D9\nWAIT 60000', 5000).shoulder, 1.4);
  console.log('Robot template tests passed.');
} finally {
  await rm(dir, { recursive: true, force: true });
}
