import { useState } from 'react';
import type { NoteSequence } from './sequences';

export function StudySequence({ sequence }: { sequence: NoteSequence }) {
  const [steps, setSteps] = useState(sequence.steps);
  const [selected, setSelected] = useState(0);
  const edited = steps.some((step, index) => step !== sequence.steps[index]);
  const move = (by: number) => {
    const nextIndex = selected + by;
    if (nextIndex < 0 || nextIndex >= steps.length) return;
    const next = [...steps];
    [next[selected], next[nextIndex]] = [next[nextIndex], next[selected]];
    setSteps(next);
    setSelected(nextIndex);
  };
  return (
    <article aria-label="Sequence from your notes" className="advis-panel-subtle space-y-3 p-4">
      <h3 className="font-semibold">Sequence from your notes</h3>
      <p className="text-xs text-[var(--advis-text-muted)]">{edited ? 'Edited diagram. The original note below is unchanged.' : 'Arrows and labels come directly from your note; no additional relationships were inferred.'}</p>
      <ol className="flex flex-wrap items-center gap-2" aria-label="Sequence steps">
        {steps.map((step, index) => <li key={index} className="flex min-w-0 items-center gap-2">
          {index > 0 && <span aria-hidden="true">→</span>}
          <button type="button" className={`advis-button min-w-0 break-words ${index === selected ? 'advis-button-primary' : ''}`}
            aria-pressed={index === selected} onClick={() => setSelected(index)}>{step || `Step ${index + 1}`}</button>
        </li>)}
      </ol>
      <label className="block text-sm">Label for step {selected + 1}
        <input className="advis-field mt-1 w-full p-2" maxLength={120} value={steps[selected]}
          onChange={(event) => setSteps(steps.map((step, index) => index === selected ? event.target.value : step))} />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="advis-button" disabled={selected === 0} onClick={() => move(-1)}>Move earlier</button>
        <button type="button" className="advis-button" disabled={selected === steps.length - 1} onClick={() => move(1)}>Move later</button>
        <button type="button" className="advis-button" disabled={!edited} onClick={() => { setSteps(sequence.steps); setSelected(0); }}>Reset to source</button>
      </div>
      <div className="text-sm"><p className="text-xs text-[var(--advis-text-muted)]">Original note</p><blockquote className="break-words border-l-2 pl-3">{sequence.source}</blockquote></div>
    </article>
  );
}
