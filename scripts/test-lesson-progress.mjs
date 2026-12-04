import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const temporaryDirectory = await mkdtemp(join(process.cwd(), '.advis-lesson-progress-test-'));
const bundledModule = join(temporaryDirectory, 'lesson-progress.cjs');
const storage = new Map();

globalThis.window = {
  localStorage: {
    getItem(key) { return storage.has(key) ? storage.get(key) : null; },
    setItem(key, value) { storage.set(key, String(value)); },
    removeItem(key) { storage.delete(key); },
  },
};

try {
  await build({
    entryPoints: [resolve('src/learning/LessonProgress.ts')],
    outfile: bundledModule,
    bundle: true,
    platform: 'node',
    format: 'cjs',
    packages: 'external',
    logLevel: 'silent',
  });
  const require = createRequire(import.meta.url);
  const { loadLessonProgress, saveLessonProgress, clearLessonProgress } = require(bundledModule);

  const initial = {
    lessonId: 'v8-four-stroke-explorer',
    lessonVersion: 1,
    currentStepIndex: 2,
    completedStepIds: ['orientation', 'identify-block', 'orientation'],
    answersByQuestionId: { 'question-1': 'choice-a' },
    updatedAt: 'old-timestamp',
  };
  assert.equal(saveLessonProgress(initial), true, 'progress should save to available local storage');

  // Reload semantics: read through the module again after the write, as a fresh page load would.
  const restored = loadLessonProgress(initial.lessonId, initial.lessonVersion);
  assert.ok(restored, 'saved lesson progress should resume');
  assert.equal(restored.currentStepIndex, 2);
  assert.deepEqual(restored.completedStepIds, ['orientation', 'identify-block'], 'duplicate completion IDs should be removed');
  assert.deepEqual(restored.answersByQuestionId, { 'question-1': 'choice-a' });
  assert.notEqual(restored.updatedAt, 'old-timestamp', 'save timestamp should be refreshed');

  assert.equal(loadLessonProgress(initial.lessonId, 2), null, 'a different lesson version must not reuse stale progress');
  assert.equal(saveLessonProgress({ ...initial, currentStepIndex: -5 }), true, 'invalid step index should be normalized');
  assert.equal(loadLessonProgress(initial.lessonId, 1).currentStepIndex, 0, 'negative step index should clamp to zero');

  const storeKey = 'advis-ncsc.lesson-progress.v1';
  storage.set(storeKey, '{malformed');
  assert.equal(loadLessonProgress(initial.lessonId, 1), null, 'malformed storage must fail safely');

  storage.set(storeKey, JSON.stringify({ 'v8-four-stroke-explorer@1': { ...initial, lessonId: 'different-lesson' } }));
  assert.equal(loadLessonProgress(initial.lessonId, 1), null, 'mismatched lesson IDs must be rejected');

  storage.clear();
  saveLessonProgress(initial);
  assert.equal(clearLessonProgress(initial.lessonId, 1), true, 'progress should be clearable');
  assert.equal(loadLessonProgress(initial.lessonId, 1), null, 'cleared progress should not resume');

  for (const patch of [
    { currentStepIndex: null }, { currentStepIndex: '2' },
    { completedStepIds: [42] }, { answersByQuestionId: 'junk' },
    { answersByQuestionId: [] }, { answersByQuestionId: { q: 4 } },
  ]) {
    storage.set(storeKey, JSON.stringify({ 'v8-four-stroke-explorer@1': { ...initial, ...patch } }));
    assert.equal(loadLessonProgress(initial.lessonId, 1), null, 'invalid stored shapes must not reach the runner');
  }
  const usableWindow = globalThis.window;
  globalThis.window = { get localStorage() { throw new Error('SecurityError'); } };
  assert.equal(loadLessonProgress(initial.lessonId, 1), null);
  assert.equal(saveLessonProgress(initial), false);
  assert.equal(clearLessonProgress(initial.lessonId, 1), false);
  globalThis.window = usableWindow;

  const sessionModule = join(temporaryDirectory, 'lesson-session.cjs');
  await build({ entryPoints: [resolve('src/learning/LessonSession.ts')], outfile: sessionModule, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent' });
  const { createLessonProgress, restoreLessonProgress, lessonSetupAction, canAdvanceLessonStep } = require(sessionModule);
  const identify = { id: 'identify', action: { type: 'SELECT_COMPONENT', componentId: 'block' }, completionRule: { type: 'SELECT_COMPONENT', componentId: 'block' } };
  const question = { id: 'role', correctChoiceId: 'a', choices: [{ id: 'a' }, { id: 'b' }] };
  const identifyAndAnswer = { ...identify, id: 'both', question };
  const lesson = { id: 'demo', version: 1, steps: [{ id: 'intro', completionRule: { type: 'ACKNOWLEDGE' } }, identify, identifyAndAnswer] };
  const fresh = createLessonProgress(lesson);
  assert.equal(lessonSetupAction(identify), undefined, 'a selection assessment must not auto-select its answer');
  const explanation = { id: 'show', action: identify.action, completionRule: { type: 'ACKNOWLEDGE' } };
  assert.deepEqual(lessonSetupAction(explanation), identify.action, 'authored explanatory highlighting stays available');
  assert.equal(canAdvanceLessonStep(identify, fresh, null), false);
  assert.equal(canAdvanceLessonStep(identify, fresh, 'wrong'), false);
  assert.equal(canAdvanceLessonStep(identify, fresh, 'block'), true);
  assert.equal(canAdvanceLessonStep(identifyAndAnswer, fresh, 'block'), false, 'selection alone does not satisfy a question');
  const answered = { ...fresh, answersByQuestionId: { role: 'a' } };
  assert.equal(canAdvanceLessonStep(identifyAndAnswer, answered, null), false, 'answer alone does not satisfy a selection task');
  assert.equal(canAdvanceLessonStep(identifyAndAnswer, answered, 'block'), true);
  assert.equal(canAdvanceLessonStep(lesson.steps[0], fresh), false, 'acknowledgement must be intentional');
  assert.equal(canAdvanceLessonStep(lesson.steps[0], { ...fresh, completedStepIds: ['intro'] }), true);
  const corrupt = restoreLessonProgress(lesson, { ...fresh, currentStepIndex: 999, completedStepIds: ['intro', 'removed', 'both'], answersByQuestionId: { role: 'b', removed: 'a' } });
  assert.equal(corrupt.currentStepIndex, 1, 'an out-of-range resume point cannot imply completion');
  assert.deepEqual(corrupt.completedStepIds, ['intro']);
  assert.deepEqual(corrupt.answersByQuestionId, { role: 'b' });
  const finished = restoreLessonProgress(lesson, { ...answered, currentStepIndex: 3, completedStepIds: ['intro', 'identify', 'both'] });
  assert.equal(finished.currentStepIndex, 3, 'genuine complete progress remains complete');
  assert.equal(restoreLessonProgress(lesson, { ...finished, lessonVersion: 2 }).currentStepIndex, 0);

  console.log('Lesson progress tests passed: persistence, blocked/corrupt storage, task gating, setup actions and honest resume completion.');
} catch (error) {
  console.error('Lesson progress tests failed:', error);
  process.exitCode = 1;
} finally {
  delete globalThis.window;
  await rm(temporaryDirectory, { recursive: true, force: true });
}
