import { LEARNING_LESSONS } from '../learning/LessonCatalog';
import { loadLessonProgress, saveLessonProgress } from '../learning/LessonProgress';
import { restoreLessonProgress } from '../learning/LessonSession';
import type { LearningLesson, LessonProgress } from '../learning/LessonSchema';

export interface PracticeQuestion {
  stepIndex: number;
  stepTitle: string;
  correct: boolean;
  prompt: string;
  answer: string;
  explanation: string;
}

export interface PracticeRow {
  lessonId: string;
  title: string;
  domain: LearningLesson['domain'];
  /** Lower-case topic text only; answers and explanations are left out. */
  searchText: string;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETE';
  completedCount: number;
  stepCount: number;
  /** Where LessonRunner will open; equals stepCount on the finished screen. */
  resumeStepIndex: number;
  questions: PracticeQuestion[];
}

function readProgress(lesson: LearningLesson): LessonProgress | null {
  // Progress remains optional when browser storage is unavailable.
  try {
    return loadLessonProgress(lesson.id, lesson.version);
  } catch {
    return null;
  }
}

export function domainLabel(domain: LearningLesson['domain']): string {
  const words = domain.toLowerCase().replace(/_/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function filterPracticeRows(rows: PracticeRow[], query: string, domain: string): PracticeRow[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter((row) => (!domain || row.domain === domain) && words.every((word) => row.searchText.includes(word)));
}

/** Plain-text worksheet: questions and choices only, never answers, hints or explanations. */
export function buildWorksheet(lesson: LearningLesson): string {
  const questions = lesson.steps.flatMap((step) => step.question ? [step.question] : []);
  return [
    lesson.title,
    'Practice worksheet',
    'Name: ____________________',
    ...questions.map((question, index) => [
      `${index + 1}. ${question.prompt}`,
      ...question.choices.map((choice, i) => `   ${String.fromCharCode(65 + i)}) ${choice.text}`),
    ].join('\n')),
  ].join('\n\n') + '\n';
}

export function buildPracticeRows(lessons: LearningLesson[] = LEARNING_LESSONS): PracticeRow[] {
  return lessons.map((lesson) => {
    const progress = restoreLessonProgress(lesson, readProgress(lesson));
    const completed = new Set(progress?.completedStepIds);
    const completedCount = lesson.steps.filter((step) => completed.has(step.id)).length;
    const resumeStepIndex = Math.min(lesson.steps.length, Math.max(0, Math.floor(progress?.currentStepIndex ?? 0)));
    const started = completedCount > 0 || resumeStepIndex > 0 || Object.keys(progress?.answersByQuestionId ?? {}).length > 0;
    return {
      lessonId: lesson.id,
      title: lesson.title,
      domain: lesson.domain,
      searchText: [lesson.title, lesson.summary, domainLabel(lesson.domain), ...lesson.steps.map((step) => step.title)].join(' ').toLowerCase(),
      status: completedCount === lesson.steps.length ? 'COMPLETE' : started ? 'IN_PROGRESS' : 'NOT_STARTED',
      completedCount,
      stepCount: lesson.steps.length,
      resumeStepIndex,
      questions: lesson.steps.flatMap((step, stepIndex) => step.question
        ? [{
          stepIndex,
          stepTitle: step.title,
          correct: progress?.answersByQuestionId[step.question.id] === step.question.correctChoiceId,
          prompt: step.question.prompt,
          answer: step.question.choices.find((choice) => choice.id === step.question!.correctChoiceId)?.text ?? '',
          explanation: step.question.explanation,
        }]
        : []),
    };
  });
}

/** Moves the saved resume point so LessonRunner opens on this step. Completion and answers are kept. */
export function resumeLessonAt(lesson: LearningLesson, stepIndex: number): boolean {
  const progress = readProgress(lesson) ?? {
    lessonId: lesson.id,
    lessonVersion: lesson.version,
    currentStepIndex: 0,
    completedStepIds: [],
    answersByQuestionId: {},
    updatedAt: '',
  };
  try {
    return saveLessonProgress({ ...progress, currentStepIndex: stepIndex });
  } catch {
    return false;
  }
}
