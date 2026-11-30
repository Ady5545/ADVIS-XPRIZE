import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const temporaryDirectory = await mkdtemp(join(process.cwd(), '.advis-practice-index-test-'));
const bundledModule = join(temporaryDirectory, 'practice-rows.cjs');
const storage = new Map();
const storeKey = 'advis-ncsc.lesson-progress.v1';

globalThis.window = {
  localStorage: {
    getItem(key) { return storage.has(key) ? storage.get(key) : null; },
    setItem(key, value) { storage.set(key, String(value)); },
  },
};

const lesson = {
  id: 'demo', version: 2, title: 'Demo', domain: 'FLUID_MECHANICS', summary: 'About pumps.',
  steps: [
    { id: 's1', title: 'One' },
    { id: 's2', title: 'Two', question: {
      id: 'q1', prompt: 'Which one?', correctChoiceId: 'a', explanation: 'Because alpha.', hint: 'secret hint',
      choices: [{ id: 'b', text: 'Beta' }, { id: 'a', text: 'Alpha' }],
    } },
    { id: 's3', title: 'Three' },
  ],
};
const entry = (patch) => ({
  lessonId: 'demo', lessonVersion: 2, currentStepIndex: 0,
  completedStepIds: [], answersByQuestionId: {}, updatedAt: 'x', ...patch,
});
const put = (value, key = 'demo@2') => storage.set(storeKey, JSON.stringify({ [key]: value }));

try {
  await build({ entryPoints: [resolve('src/practice/practiceRows.ts')], outfile: bundledModule, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent' });
  const { buildPracticeRows, resumeLessonAt, filterPracticeRows, buildWorksheet, domainLabel } = createRequire(import.meta.url)(bundledModule);
  const row = () => buildPracticeRows([lesson])[0];

  // No progress
  assert.deepEqual(row(), {
    lessonId: 'demo', title: 'Demo', domain: 'FLUID_MECHANICS', searchText: 'demo about pumps. fluid mechanics one two three',
    status: 'NOT_STARTED', completedCount: 0, stepCount: 3, resumeStepIndex: 0,
    questions: [{ stepIndex: 1, stepTitle: 'Two', correct: false, prompt: 'Which one?', answer: 'Alpha', explanation: 'Because alpha.' }],
  });

  // Search and domain filter
  const found = (query, domain = '') => filterPracticeRows([row()], query, domain).length;
  assert.equal(found(''), 1);
  assert.equal(found('  PUMPS '), 1);
  assert.equal(found('mechanics demo'), 1, 'every word must match, in any order');
  assert.equal(found('pumps heart'), 0);
  assert.equal(found('Alpha'), 0, 'search does not reveal answers');
  assert.equal(found('', 'FLUID_MECHANICS'), 1);
  assert.equal(found('', 'CHEMISTRY'), 0);
  assert.equal(found('pumps', 'CHEMISTRY'), 0);
  assert.equal(domainLabel('STRUCTURES_AND_MATERIALS'), 'Structures and materials');

  // Worksheet: questions and choices in authored order, with nothing that gives the answer away
  const worksheet = buildWorksheet(lesson);
  assert.match(worksheet, /Demo[\s\S]*1\. Which one\?[\s\S]*A\) Beta[\s\S]*B\) Alpha/);
  assert.doesNotMatch(worksheet, /Because alpha|secret hint|correct/i);
  put(entry({}));
  assert.equal(row().status, 'NOT_STARTED', 'an opened but untouched lesson is not started');

  // Partial
  put(entry({ currentStepIndex: 2, completedStepIds: ['s1', 's2', 's2', 'removed'], answersByQuestionId: { q1: 'a' } }));
  assert.equal(row().status, 'IN_PROGRESS');
  assert.equal(row().completedCount, 2, 'unknown and duplicate step ids are ignored');
  assert.equal(row().resumeStepIndex, 2);
  assert.equal(row().questions[0].correct, true);
  put(entry({ answersByQuestionId: { q1: 'b' } }));
  assert.equal(row().status, 'IN_PROGRESS');
  assert.equal(row().questions[0].correct, false);

  // Complete
  put(entry({ currentStepIndex: 3, completedStepIds: ['s1', 's2', 's3'] }));
  assert.equal(row().status, 'COMPLETE');
  assert.equal(row().resumeStepIndex, 3);

  // Stale version
  put(entry({ lessonVersion: 1, completedStepIds: ['s1', 's2', 's3'] }), 'demo@1');
  assert.equal(row().status, 'NOT_STARTED');
  assert.equal(row().completedCount, 0);

  // Malformed storage
  for (const raw of ['{bad', 'null', '[]', '{"demo@2":null}', '{"demo@2":7}']) {
    storage.set(storeKey, raw);
    assert.equal(row().status, 'NOT_STARTED', raw);
  }
  put(entry({ currentStepIndex: -4.5, answersByQuestionId: 'junk' }));
  assert.equal(row().resumeStepIndex, 0);
  put(entry({ currentStepIndex: 99.5 }));
  assert.equal(row().resumeStepIndex, 3);
  const blocked = globalThis.window;
  globalThis.window = { get localStorage() { throw new Error('SecurityError'); } };
  assert.equal(row().status, 'NOT_STARTED');
  assert.equal(resumeLessonAt(lesson, 1), false);
  globalThis.window = blocked;

  // Step links: saved to the existing store, so they survive a refresh
  storage.clear();
  assert.equal(resumeLessonAt(lesson, 1), true);
  assert.equal(row().resumeStepIndex, 1);
  put(entry({ currentStepIndex: 3, completedStepIds: ['s1', 's2', 's3'], answersByQuestionId: { q1: 'a' } }));
  assert.equal(resumeLessonAt(lesson, 1), true);
  assert.equal(row().resumeStepIndex, 1);
  assert.equal(row().status, 'COMPLETE', 'jumping to a step keeps completion');
  assert.equal(row().questions[0].correct, true, 'jumping to a step keeps answers');
  assert.deepEqual([...storage.keys()], [storeKey], 'no new storage keys');

  // Real catalogue
  storage.clear();
  const rows = buildPracticeRows();
  assert.ok(rows.length > 0);
  assert.equal(new Set(rows.map((r) => r.lessonId)).size, rows.length);
  assert.ok(rows.every((r) => r.status === 'NOT_STARTED' && r.stepCount > 0));
  assert.ok(rows.flatMap((r) => r.questions).every((q) => q.prompt && q.answer && q.explanation), 'every question has a worked solution');

  console.log('Practice index tests passed: none, partial, complete, stale version, malformed storage, step links, solutions, filters and worksheet.');
} catch (error) {
  console.error('Practice index tests failed:', error);
  process.exitCode = 1;
} finally {
  delete globalThis.window;
  await rm(temporaryDirectory, { recursive: true, force: true });
}
