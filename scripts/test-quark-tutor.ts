import assert from 'node:assert/strict';
import { tutorTurn } from '../src/companion/tutorGuide';
import { LEARNING_LESSONS } from '../src/learning/LessonCatalog';

for (const lesson of LEARNING_LESSONS) {
  const snapshot = JSON.stringify(lesson);
  for (const step of lesson.steps) {
    const q = step.question;
    const live = { lesson, step };
    assert.ok(tutorTurn('Explain this step', lesson.modelId, 'home', live)?.reply);
    if (!q) continue;
    const quiz = tutorTurn('quiz me', lesson.modelId, 'home', live)!;
    assert.ok(quiz.reply.includes(q.prompt));
    assert.ok(!quiz.reply.includes(q.explanation));
    for (const choice of q.choices) {
      const check = tutorTurn('check my reasoning', lesson.modelId, 'home', { ...live, choice: choice.id })!;
      assert.ok(check.reply.includes('progress is unchanged'));
      assert.ok(!check.reply.includes(q.explanation));
      if (choice.id === q.correctChoiceId) assert.match(check.reply, /fits/);
      else {
        assert.match(check.reply, /Try again/);
        const adjusted = tutorTurn('hint', lesson.modelId, 'home', live, check.recall)!;
        assert.notEqual(adjusted.reply, tutorTurn('hint', lesson.modelId, 'home', live)?.reply);
      }
    }
    const reveal = tutorTurn('reveal the answer', lesson.modelId, 'home', live)!;
    assert.ok(reveal.reply.includes(q.explanation));
  }
  assert.equal(snapshot, JSON.stringify(lesson));
}
const quiz = tutorTurn('quiz me on circuits', '', 'home')!;
assert.match(quiz.reply, /10 Ω/);
assert.match(tutorTurn('B', '', 'home', undefined, quiz.recall)!.reply, /units/);
assert.match(tutorTurn('check my reasoning: I = V / R', '', 'home', undefined, quiz.recall)!.reply, /setup fits/);
assert.match(tutorTurn('A because 5 × 10', '', 'home', undefined, quiz.recall)!.reply, /Revisit/);
assert.equal(tutorTurn('B', '', 'study', undefined, quiz.recall), null);
assert.match(tutorTurn('suggest a lesson', 'v12_engine', 'home')!.reply, /V8/);
assert.match(tutorTurn('show the beam equation', '', 'home')!.reply, /Physics Explainers/);
assert.equal(tutorTurn('show the V12 engine', '', 'home'), null);
console.log('Quark tutor checks passed for lesson feedback, hints, model suggestions and recall isolation.');
