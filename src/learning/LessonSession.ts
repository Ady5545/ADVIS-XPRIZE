import type { LearningLesson, LessonAction, LessonProgress, LessonStep } from './LessonSchema';

export function createLessonProgress(lesson: LearningLesson): LessonProgress {
  return {
    lessonId: lesson.id,
    lessonVersion: lesson.version,
    currentStepIndex: 0,
    completedStepIds: [],
    answersByQuestionId: {},
    updatedAt: new Date().toISOString(),
  };
}

/** Reconcile saved identifiers with the current authored lesson, without inventing completion. */
export function restoreLessonProgress(lesson: LearningLesson, saved: LessonProgress | null): LessonProgress {
  if (!saved || saved.lessonId !== lesson.id || saved.lessonVersion !== lesson.version) return createLessonProgress(lesson);
  const answersByQuestionId: Record<string, string> = {};
  for (const step of lesson.steps) {
    const question = step.question;
    if (!question) continue;
    const answer = saved.answersByQuestionId[question.id];
    if (question.choices.some((choice) => choice.id === answer)) answersByQuestionId[question.id] = answer;
  }
  const completedStepIds = lesson.steps.filter((step) => saved.completedStepIds.includes(step.id)
    && (!step.question || answersByQuestionId[step.question.id] === step.question.correctChoiceId)).map((step) => step.id);
  const firstIncomplete = lesson.steps.findIndex((step) => !completedStepIds.includes(step.id));
  const requested = Math.max(0, Math.floor(saved.currentStepIndex));
  const currentStepIndex = requested >= lesson.steps.length && firstIncomplete >= 0
    ? firstIncomplete : Math.min(lesson.steps.length, requested);
  return { ...saved, currentStepIndex, completedStepIds, answersByQuestionId };
}

/** An authored selection task must be performed by the learner, not by its setup action. */
export function lessonSetupAction(step: LessonStep): LessonAction | undefined {
  if (step.action?.type === 'SELECT_COMPONENT' && step.completionRule.type === 'SELECT_COMPONENT') return undefined;
  return step.action;
}

export function canAdvanceLessonStep(step: LessonStep, progress: LessonProgress, selectedComponentId?: string | null): boolean {
  const answered = Boolean(step.question && progress.answersByQuestionId[step.question.id] === step.question.correctChoiceId);
  if (step.question && !answered) return false;
  if (progress.completedStepIds.includes(step.id)) return true;
  if (step.completionRule.type === 'SELECT_COMPONENT') return selectedComponentId === step.completionRule.componentId;
  if (step.completionRule.type === 'ANSWER_QUESTION') return answered;
  return answered;
}
