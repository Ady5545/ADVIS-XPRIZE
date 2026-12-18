import { useLessonEvidence } from '../learning/lessonEvidence';
import { useState } from 'react';
import type { PracticeRow } from './practiceRows';
import { buildRecallQueue, missedRecallItems, startRecallRound, updateRecallRound, type RecallAction, type RecallRound } from './recall';

export function RecallPractice({ rows }: { rows: PracticeRow[] }) {
  const [round, setRound] = useState<RecallRound | null>(null);
  const send = (action: RecallAction) => setRound((current) => current ? updateRecallRound(current, action) : null);

  const current = round?.items[round.index];
  useLessonEvidence(current?.lessonId, undefined, round?.choice, current?.question.id);

  if (!round) {
    const remaining = buildRecallQueue(rows);
    const all = buildRecallQueue(rows, false);
    if (!all.length) return null;
    return <section aria-label="Start recall practice" className="mt-3 space-y-2">
      <div className="flex flex-wrap gap-2">
        {!!remaining.length && <button type="button" className="advis-button min-h-10" onClick={() => setRound(startRecallRound(remaining))}>
          Practise remaining questions ({remaining.length})
        </button>}
        {remaining.length < all.length && <button type="button" className="advis-button min-h-10" onClick={() => setRound(startRecallRound(all))}>
          Practise all filtered questions ({all.length})
        </button>}
      </div>
      <p className="text-xs text-[var(--advis-text-muted)]">Recall rounds use this topic filter. Results stay in this session and do not complete interactive lesson tasks.</p>
    </section>;
  }

  const item = round.items[round.index];
  const missed = missedRecallItems(round);
  return (
    <section aria-label="Recall practice" className="advis-panel-subtle mt-3 space-y-3 p-4">
      {item ? <>
        <p className="text-xs text-[var(--advis-text-muted)]">{item.lessonTitle} · Question {round.index + 1} of {round.items.length}</p>
        <fieldset disabled={round.checked}>
          <legend className="mb-2 font-semibold">{item.question.prompt}</legend>
          {item.question.choices.map((option) => (
            <label key={option.id} className="flex min-h-10 items-center gap-2">
              <input type="radio" name="practice-round-answer" checked={round.choice === option.id} onChange={() => send({ type: 'choose', choice: option.id })} />
              {option.text}
            </label>
          ))}
        </fieldset>
        {round.checked ? <>
          <p role="status" className="text-sm">
            <strong>{round.choice === item.question.correctChoiceId ? 'Correct. ' : 'Review this one. '}</strong>
            {item.question.explanation}
          </p>
          <button type="button" className="advis-button" onClick={() => send({ type: 'next' })}>
            {round.index + 1 === round.items.length ? 'See results' : 'Next question'}
          </button>
        </> : <button type="button" className="advis-button" disabled={!round.choice} onClick={() => send({ type: 'submit' })}>Check response</button>}
      </> : <>
        <h3 role="status" className="font-semibold">{round.items.length - missed.length} of {round.items.length} correct this round</h3>
        {!!missed.length && <button type="button" className="advis-button" onClick={() => setRound(startRecallRound(missed))}>Retry missed questions ({missed.length})</button>}
      </>}
      <button type="button" className="advis-button ml-2" onClick={() => setRound(null)}>{item ? 'End round' : 'Back to index'}</button>
      <p className="text-xs text-[var(--advis-text-muted)]">Changing the topic filter ends this round. Lesson completion is unchanged.</p>
    </section>
  );
}
