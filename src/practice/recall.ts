import { getLessonById } from '../learning/LessonCatalog';
import type { LessonQuestion } from '../learning/LessonSchema';
import type { PracticeRow } from './practiceRows';

export interface RecallItem { lessonId: string; lessonTitle: string; question: LessonQuestion }
export interface RecallRound { items: RecallItem[]; index: number; choice: string; checked: boolean; answers: string[] }
export type RecallAction = { type: 'choose'; choice: string } | { type: 'submit' } | { type: 'next' };

export function buildRecallQueue(rows: PracticeRow[], remainingOnly = true): RecallItem[] {
  return rows.flatMap((row) => {
    const lesson = getLessonById(row.lessonId);
    return row.questions.flatMap(({ stepIndex, correct }) => {
      const question = lesson?.steps[stepIndex]?.question;
      return question && (!remainingOnly || !correct) ? [{ lessonId: row.lessonId, lessonTitle: row.title, question }] : [];
    });
  });
}

export function startRecallRound(items: RecallItem[]): RecallRound {
  return { items: [...items], index: 0, choice: '', checked: false, answers: [] };
}

/** Recall is separate from lesson completion; these transitions never write lesson progress. */
export function updateRecallRound(round: RecallRound, action: RecallAction): RecallRound {
  const item = round.items[round.index];
  if (!item) return round;
  if (action.type === 'choose') {
    return !round.checked && item.question.choices.some((choice) => choice.id === action.choice)
      ? { ...round, choice: action.choice } : round;
  }
  if (action.type === 'submit') {
    return !round.checked && item.question.choices.some((choice) => choice.id === round.choice)
      ? { ...round, checked: true, answers: [...round.answers, round.choice] } : round;
  }
  return round.checked ? { ...round, index: round.index + 1, choice: '', checked: false } : round;
}

export function missedRecallItems(round: RecallRound): RecallItem[] {
  return round.items.filter((item, index) => index < round.answers.length && round.answers[index] !== item.question.correctChoiceId);
}
