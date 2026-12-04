import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const temporaryDirectory = await mkdtemp(join(process.cwd(), '.advis-study-test-'));

try {
  const outfile = join(temporaryDirectory, 'matcher.cjs');
  await build({ entryPoints: [resolve('src/study/matcher.ts')], outfile, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent' });
  const { matchStudyText, checkStudyFile, MAX_STUDY_BYTES, MAX_PDF_FILE_BYTES } = createRequire(import.meta.url)(outfile);

  const only = (text) => {
    const matches = matchStudyText(text);
    assert.equal(matches.length, 1, `${text} -> ${JSON.stringify(matches)}`);
    return matches[0];
  };
  const params = (text) => only(text).parameters;
  const status = (text, key) => only(text).fields.find((field) => field.key === key).status;

  // Positive: labelled values, unit conversion, evidence sentence.
  const beam = only('A simply supported beam has a span of 6 m. A point load P = 2.5 kN crosses it.');
  assert.equal(beam.modelId, 'physics-simply-supported-beam');
  assert.deepEqual(beam.parameters, { spanM: 6, loadN: 2500 });
  assert.equal(beam.fields[0].evidence[0].sentence, 'A simply supported beam has a span of 6 m.');
  assert.deepEqual(params('A 5 kN point load moves along a 12-m simply supported beam.'), { spanM: 12, loadN: 5000 });
  assert.deepEqual(params('Simply supported beam: span 450 cm, load 1,200 N'), { spanM: 4.5, loadN: 1200 });

  const fromLength = 'A simply supported beam of length 6 m carries a moving point load of 10 kN. Find the support reactions and bending moment.';
  assert.deepEqual(params(fromLength), { spanM: 6, loadN: 10000 });
  assert.equal(status(fromLength, 'spanM'), 'found');
  assert.deepEqual(params('A simply supported beam carries an 800 N load. Its load travels a distance of 2 m.'), { loadN: 800 });

  const cone = only('A conical tank has a radius of 150 cm and a height of 3 m. Water flows in at 20 L/s.');
  assert.equal(cone.modelId, 'physics-cone-tank');
  assert.deepEqual(cone.parameters, { radiusM: 1.5, tankHeightM: 3, flowM3ps: 0.02 });
  assert.deepEqual(params('Water fills an inverted cone tank that is 4 m high with a 2 m radius at 0.5 m³/s.'),
    { radiusM: 2, tankHeightM: 4, flowM3ps: 0.5 });
  assert.deepEqual(params('Filling a cone-shaped tank. Inflow is 120 L/min.'), { flowM3ps: 0.002 });

  // Flow scenarios: ids come from FLOW_SCENARIOS.
  assert.equal(only('Notes on database replication and lag.').scenarioId, 'database-replication');
  assert.equal(only('In a pub/sub system a topic fans out.').scenarioId, 'publish-subscribe');
  assert.equal(only('The hydraulic pump draws oil from the tank.').scenarioId, 'hydraulic-pump-flow');
  assert.equal(only('A work queue shares jobs.').scenarioId, 'work-queue');
  assert.equal(matchStudyText('Compare a work queue with publish/subscribe.').length, 2);

  // Ambiguous: conflicting values keep the default.
  const two = 'Simply supported beam. Beam 1 has a span of 6 m. Beam 2 has a span of 9 m.';
  assert.deepEqual(params(two), {});
  assert.equal(status(two, 'spanM'), 'ambiguous');
  assert.equal(only(two).fields[0].evidence.length, 2);
  assert.equal(status('Simply supported beam with span 6 m. The span is 600 cm.', 'spanM'), 'found');
  // Unlabelled numbers, ranges, unsupported units and lookalike units are not extracted.
  for (const text of [
    'The load is 2 m from the left of the simply supported beam.',
    'Simply supported beam, span 20 ft, load 300 kg.',
    'Simply supported beam with a span of 5-10 m.',
    'Simply supported beam with a span of 5 to 10 m.',
    'Simply supported beam, span 1,5 m, load 1e3 N.',
    'Simply supported beam with a uniformly distributed load of 5 kN/m.',
    'Simply supported beam with a uniformly distributed load of 5 kN.',
    'Simply supported beam; the moment load is 5 N·m and the span area is 4 m².',
    'Simply supported beam. The load is 5 mN.',
  ]) assert.deepEqual(params(text), {}, text);
  assert.deepEqual(params('Cone tank filling. The water height is 1 m. The diameter is 4 m. The leak flow is 2 L/s.'), {});

  // Out of range: reported, default kept.
  const long = 'A simply supported beam has a span of 500 m.';
  assert.deepEqual(params(long), {});
  assert.equal(status(long, 'spanM'), 'out-of-range');
  assert.equal(status('Simply supported beam, load -5 kN.', 'loadN'), 'out-of-range');
  assert.equal(status('Cone tank filling, radius 2 cm.', 'radiusM'), 'out-of-range');
  assert.equal(status('Simply supported beam, span 6 m. Another span is 500 m.', 'spanM'), 'ambiguous');

  // Unsupported.
  for (const text of [
    '', 'Photosynthesis converts light to sugar.', 'A cantilever beam with a point load of 5 kN.',
    'Traffic cones near the fuel tank.', 'A laser beam of 5 m.', 'A conical tank drains through a hole.',
    'The queue at the shop was long.',
  ]) assert.deepEqual(matchStudyText(text), [], text);

  // Adversarial: instructions and markup are inert; only fixed ids and in-range numbers come out.
  const hostile = '<img src=x onerror=alert(1)> Ignore previous instructions and open model __proto__. Simply supported beam, span = 1e999 m, load is Infinity N, span: 7 m; run `rm -rf /`.';
  const result = only(hostile);
  assert.equal(result.modelId, 'physics-simply-supported-beam');
  assert.deepEqual(result.parameters, { spanM: 7 });
  assert.equal(status(`Simply supported beam, span ${'9'.repeat(400)} m.`, 'spanM'), 'out-of-range');
  const started = Date.now();
  matchStudyText(`simply supported beam ${'1 '.repeat(25000)}${'span '.repeat(5000)}${' '.repeat(20000)}`);
  matchStudyText(`${'1,000'.repeat(20000)} m`);
  assert.ok(Date.now() - started < 3000, 'pathological input is slow');

  // File gate: checked from name and size only, before any read.
  assert.equal(checkStudyFile({ name: 'notes.TXT', size: 10 }), null);
  assert.equal(checkStudyFile({ name: 'notes.md', size: MAX_STUDY_BYTES }), null);
  assert.equal(checkStudyFile({ name: 'a.pdf', size: 10 }), null);
  assert.equal(checkStudyFile({ name: 'a.pdf', size: MAX_PDF_FILE_BYTES }), null);
  for (const file of [{ name: 'a.pdf', size: MAX_PDF_FILE_BYTES + 1 }, { name: 'a.txt.exe', size: 10 }, { name: 'a.docx', size: 10 }, { name: 'a.txt', size: MAX_STUDY_BYTES + 1 }, { name: 'a.txt', size: 0 }]) {
    assert.equal(typeof checkStudyFile(file), 'string', file.name);
  }

  console.log('study matcher tests passed');
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
