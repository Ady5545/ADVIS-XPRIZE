import { useEffect } from 'react';
import { getLessonById } from './LessonCatalog';
import type { LearningLesson, LessonStep } from './LessonSchema';

export type LessonEvidence = { lesson: LearningLesson; step: LessonStep; choice?: string };

// Only the mounted lesson or practice round knows the visible step and draft choice.
// Keep the tutor read-only and discard evidence when the surface closes.
const request = 'advis:read-lesson';
export function useLessonEvidence(lessonId?: string, stepId?: string, choice?: string, questionId?: string) {
  useEffect(() => {
    if (!lessonId) return;
    const lesson = getLessonById(lessonId);
    const step = lesson?.steps.find(item => questionId ? item.question?.id === questionId : item.id === stepId);
    if (!lesson || !step) return;
    const report = (event: Event) => {
      (event as CustomEvent<{ current?: LessonEvidence }>).detail.current = { lesson, step, choice };
    };
    window.addEventListener(request, report);
    return () => window.removeEventListener(request, report);
  }, [lessonId, stepId, choice, questionId]);
}

export function readLessonEvidence() {
  const detail: { current?: LessonEvidence } = {};
  window.dispatchEvent(new CustomEvent(request, { detail }));
  return detail.current;
}
