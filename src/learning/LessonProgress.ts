import type { LessonProgress } from './LessonSchema';

const STORAGE_KEY = 'advis-ncsc.lesson-progress.v1';

function hasStorage(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

function validatedProgress(value: unknown): LessonProgress | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const item = value as LessonProgress;
  if (typeof item.lessonId !== 'string' || !item.lessonId
    || !Number.isInteger(item.lessonVersion) || item.lessonVersion < 1
    || !Number.isFinite(item.currentStepIndex)
    || !Array.isArray(item.completedStepIds) || !item.completedStepIds.every((id) => typeof id === 'string')
    || !item.answersByQuestionId || typeof item.answersByQuestionId !== 'object' || Array.isArray(item.answersByQuestionId)
    || !Object.values(item.answersByQuestionId).every((answer) => typeof answer === 'string')) return null;
  return {
    lessonId: item.lessonId,
    lessonVersion: item.lessonVersion,
    currentStepIndex: Math.max(0, Math.floor(item.currentStepIndex)),
    completedStepIds: [...new Set(item.completedStepIds)],
    answersByQuestionId: { ...item.answersByQuestionId },
    updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : '',
  };
}

function readStore(): Record<string, LessonProgress> {
  if (!hasStorage()) return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, LessonProgress>;
  } catch {
    return {};
  }
}

function progressKey(lessonId: string, version: number) {
  return `${lessonId}@${version}`;
}

/** Progress contains only lesson IDs, step IDs and answer choices—never account identity. */
export function loadLessonProgress(lessonId: string, version: number): LessonProgress | null {
  const item = validatedProgress(readStore()[progressKey(lessonId, version)]);
  if (!item || item.lessonId !== lessonId || item.lessonVersion !== version) return null;
  return item;
}

export function saveLessonProgress(progress: LessonProgress): boolean {
  if (!hasStorage()) return false;
  const validated = validatedProgress(progress);
  if (!validated) return false;
  try {
    const store = readStore();
    store[progressKey(progress.lessonId, progress.lessonVersion)] = {
      ...validated,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function clearLessonProgress(lessonId: string, version: number): boolean {
  if (!hasStorage()) return false;
  try {
    const store = readStore();
    delete store[progressKey(lessonId, version)];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}
