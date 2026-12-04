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
  put(entry({ currentStepIndex: 3, completedStepIds: ['s1', 's2', 's3'], answersByQuestionId: { q1: 'a' } }));
  assert.equal(row().status, 'COMPLETE');
  assert.equal(row().resumeStepIndex, 3);

  // Catalog labels and resume points must agree with the runner's recovery of corrupt completion.
  for (const answersByQuestionId of [{}, { q1: 'b' }, { q1: 'removed-choice', removed: 'a' }]) {
    put(entry({ currentStepIndex: 99, completedStepIds: ['s1', 's2', 's3', 'removed'], answersByQuestionId }));
    const stored = storage.get(storeKey);
    const recovered = row();
    assert.equal(recovered.status, 'IN_PROGRESS', 'unanswered or incorrect assessment cannot label a lesson complete');
    assert.equal(recovered.completedCount, 2);
    assert.equal(recovered.resumeStepIndex, 1, 'resume at the first unfinished authored step');
    assert.equal(recovered.questions[0].correct, false);
    assert.equal(storage.get(storeKey), stored, 'reading catalog status must not write lesson progress');
  }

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
  assert.equal(row().resumeStepIndex, 0, 'an invalid end index does not invent completion');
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

  const recallModule = join(temporaryDirectory, 'recall.cjs');
  await build({ entryPoints: [resolve('src/practice/recall.ts')], outfile: recallModule, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent' });
  const { buildRecallQueue, startRecallRound, updateRecallRound, missedRecallItems } = createRequire(import.meta.url)(recallModule);
  const selectedRows = rows.filter((item) => item.lessonId === 'beam-moving-load');
  const queue = buildRecallQueue(selectedRows);
  assert.equal(queue.length, 2, 'a filtered beam round contains only its two authored questions');
  assert.ok(queue.every((item) => item.lessonId === 'beam-moving-load'));
  assert.equal(buildRecallQueue(selectedRows.map((item) => ({ ...item, questions: item.questions.map((q) => ({ ...q, correct: true })) }))).length, 0);
  assert.equal(buildRecallQueue(selectedRows.map((item) => ({ ...item, questions: item.questions.map((q) => ({ ...q, correct: true })) })), false).length, 2, 'completed questions can still be revised');
  const storedBeforeRecall = JSON.stringify([...storage]);
  let round = startRecallRound(queue);
  assert.equal(updateRecallRound(round, { type: 'submit' }), round, 'empty responses are not submitted');
  assert.equal(updateRecallRound(round, { type: 'next' }), round, 'questions cannot be skipped before feedback');
  const wrong = queue[0].question.choices.find((choice) => choice.id !== queue[0].question.correctChoiceId).id;
  round = updateRecallRound(round, { type: 'choose', choice: wrong });
  round = updateRecallRound(round, { type: 'submit' });
  assert.equal(updateRecallRound(round, { type: 'submit' }), round, 'a double submission must not score twice');
  assert.equal(updateRecallRound(round, { type: 'choose', choice: queue[0].question.correctChoiceId }), round, 'submitted choices stay fixed');
  round = updateRecallRound(round, { type: 'next' });
  round = updateRecallRound(round, { type: 'choose', choice: queue[1].question.correctChoiceId });
  round = updateRecallRound(round, { type: 'submit' });
  round = updateRecallRound(round, { type: 'next' });
  assert.equal(round.index, 2);
  assert.equal(round.answers.length, 2);
  assert.deepEqual(missedRecallItems(round).map((item) => item.question.id), [queue[0].question.id]);
  const retry = startRecallRound(missedRecallItems(round));
  assert.equal(retry.items.length, 1);
  assert.deepEqual(retry.answers, []);
  assert.equal(JSON.stringify([...storage]), storedBeforeRecall, 'recall must not complete interactive lesson tasks or alter resume points');

  console.log('Practice index tests passed: progress, filters, worksheet and filtered recall with single scoring, missed-only retry and no lesson writes.');
} catch (error) {
  console.error('Practice index tests failed:', error);
  process.exitCode = 1;
} finally {
  delete globalThis.window;
  await rm(temporaryDirectory, { recursive: true, force: true });
}
