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
  const { compileProgram } = await load('sketch');
  const { playbackLimitMs, clampPlaybackMs } = await load('playback');
  for (const t of ROBOT_TEMPLATES) assert.equal(compileProgram(t.program).error, null, t.id);
  const run = (text, ms) => poseAt(compileProgram(text).pinsAt, ms);
  // Both motors for 1 s at 1 unit/s: straight ahead.
  const straight = run('HIGH D5\nHIGH D6\nWAIT 5000', 1000);
  assert.ok(Math.abs(straight.x - 1) < 1e-9 && Math.abs(straight.z) < 1e-9);
  assert.ok(run('HIGH D5\nWAIT 5000', 1000).heading < 0);
  assert.equal(run('HIGH D9\nWAIT 60000', 5000).shoulder, 1.4);
  assert.ok(Math.abs(run('HIGH D5\nHIGH D6\nWAIT 5000', 25).x - 0.025) < 1e-9, 'partial replay steps must not advance an extra 25 ms');
  assert.equal(playbackLimitMs({ error: 'Invalid sketch' }), null);
  const finite = { error: null, limitMs: 750, pinsAt: () => ({}), serialAt: () => [] };
  assert.equal(playbackLimitMs(finite), 750, 'a short interpreted program owns the playback boundary');
  assert.equal(playbackLimitMs({ ...finite, limitMs: null }), 60000);
  assert.equal(playbackLimitMs({ ...finite, limitMs: 60000 }, 10000), 10000);
  assert.equal(clampPlaybackMs(800, 750), 750);
  assert.equal(clampPlaybackMs(-1, 750), 0);
  assert.equal(clampPlaybackMs(NaN, 750), 0);
  console.log('Robot template tests passed.');
} finally {
  await rm(dir, { recursive: true, force: true });
}
