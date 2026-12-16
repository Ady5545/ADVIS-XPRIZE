import React, { useLayoutEffect, useRef, useState } from 'react';
import { ActivityVisual, Art } from './Art';
import type { Visual } from './learning.mts';

type StoryFrames = Extract<Visual, { kind: 'story' }>['frames'];
const places = ['First', 'Next', 'Last'] as const;

/** Solo retell practice only. The existing answer and Next buttons still own lesson progress. */
export function StoryOrder({ frames, revealed }: { frames: StoryFrames; revealed: boolean }) {
  if (revealed || frames.length !== places.length) {
    return <ActivityVisual visual={{ kind: 'story', frames }} paired={false} interactive={false} revealed={revealed}/>;
  }
  return <StoryPractice key={frames.map(frame => frame.token).join(':')} frames={frames}/>;
}

function StoryPractice({ frames }: { frames: StoryFrames }) {
  const [picks, setPicks] = useState<number[]>([]);
  const [shown, setShown] = useState(false);
  const firstCard = useRef<HTMLButtonElement>(null);
  const sourceCards = useRef<Array<HTMLButtonElement | null>>([]);
  const focusAfterRemove = useRef<number | null>(null);
  const focusAfterReset = useRef(false);
  useLayoutEffect(() => {
    if (shown) return;
    if (focusAfterRemove.current !== null) {
      const id = focusAfterRemove.current;
      focusAfterRemove.current = null;
      sourceCards.current[id]?.focus();
      return;
    }
    if (!focusAfterReset.current) return;
    focusAfterReset.current = false;
    firstCard.current?.focus();
  }, [picks, shown]);
  // A non-zero rotation puts every picture out of place. Keep it stable while the child retries.
  const [shift] = useState(() => Math.random() < .5 ? 1 : 2);
  const cards = frames.map((frame, id) => ({ frame, id }));
  const mixed = [...cards.slice(shift), ...cards.slice(0, shift)];
  const full = picks.length === frames.length;
  const correct = full && picks.every((id, place) => id === place);
  const message = shown ? 'Here’s the story. Read it from first to last.'
    : correct ? 'You put the story in order! Now answer the question.'
    : full ? 'Not quite. Tap a picture to take it out, or try again.'
    : picks.length === 0 ? 'Tap the picture that happens first.'
    : picks.length === 1 ? 'What happens next?' : 'What happens last?';

  function toggle(id: number) {
    setPicks(old => old.includes(id) ? old.filter(value => value !== id) : [...old, id]);
  }

  function removeFromStrip(id: number) {
    focusAfterRemove.current = id;
    setPicks(old => old.filter(value => value !== id));
  }

  return <section className="jr-story-order" aria-label="Put the story in order">
    <style>{`
      .jr-story-order{min-width:0;display:grid;gap:10px;line-height:1.35;overflow-wrap:anywhere}
      .jr-story-order [role=status]{font-weight:750;color:#493565}
      .jr-story-order ol{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;padding:0;margin:0;list-style:none}
      .jr-story-order li{display:grid;justify-items:center;align-content:start;gap:3px;padding:6px 3px;color:#563c75;font-size:.94rem;font-weight:750;background:#faf5ff;border:2px dashed #b8a3cf;border-radius:15px;text-align:center}
      .jr-story-order li[data-filled]{background:#dff5e6;border:2px solid #76b695;color:#245c44}
      .jr-story-order .jr-story-slot-content{display:grid;justify-items:center;align-content:start;gap:4px;width:100%;min-width:0;min-height:106px;padding:3px 2px;font-size:.75rem;font-weight:650}
      .jr-story-order .jr-story-slot-art{height:36px;display:grid;place-items:center;font-size:1.35rem}
      .jr-story-order .jr-story-slot-empty{color:#675578}
      .junior-root .jr-story-order button.jr-story-slot-content{border:0;border-radius:10px;background:transparent;color:inherit;box-shadow:none;text-align:center;cursor:pointer}
      .junior-root .jr-story-order button.jr-story-slot-content:hover{background:#c8ecda}
      .junior-root .jr-story-order button.jr-story-slot-content:focus-visible{outline:2px solid #28654c;outline-offset:1px}
      .jr-story-order .jr-story-slot-remove{border-radius:99px;padding:2px 6px;background:#f4fffa;color:#245c44;font-size:.68rem}
      .jr-story-order .jr-art{width:36px;height:36px}
      .junior-root .jr-story-order .jr-picture-pick{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:8px;text-align:left;padding:7px 9px;background:#fff;border:2px solid #e1d5ee;box-shadow:0 2px 0 #dfd5e8;border-radius:15px;font-weight:680}
      .junior-root .jr-picture-pick[aria-pressed=true]{background:#e8f7ef;border-color:#589f7c;box-shadow:none}
      .jr-picture-pick b{border-radius:50%;background:#f0e8fa;color:#62468b;display:grid;place-items:center;width:28px;height:28px}
      .jr-picture-pick[aria-pressed=true] b{background:#28654c;color:white}
      .jr-story-order .jr-order-actions{display:flex;flex-wrap:wrap;gap:8px}
      .jr-story-order .jr-order-actions button{flex:auto;padding:6px 9px;font-size:1rem}
      .jr-story-order button[aria-disabled=true]{opacity:.6;cursor:default}
      @media(prefers-reduced-motion:no-preference){
        .jr-story-order li[data-filled] .jr-art{animation:jr-story-place .24s ease-out}
        @keyframes jr-story-place{from{opacity:.35;transform:translateY(5px) scale(.82)}}
      }
    `}</style>
    <p role="status">{message}</p>
    <ol aria-label={shown ? 'Story order' : 'Your story'}>
      {places.map((place, index) => {
        const id = shown ? index : picks[index];
        const frame = id === undefined ? undefined : frames[id];
        const art = <span className="jr-story-slot-art" key={frame?.token} aria-hidden="true">{frame ? <Art token={frame.token}/> : '?'}</span>;
        return <li key={place} data-filled={frame ? '' : undefined}>
          {place}
          {!shown && frame && id !== undefined ? (
            <button type="button" className="jr-story-slot-content"
              aria-label={`Remove ${frame.caption.replace(/[.!?]+$/, '')} from ${place}`}
              onClick={() => removeFromStrip(id)}>
              {art}
              <span>{frame.caption}</span>
              <span className="jr-story-slot-remove" aria-hidden="true">Remove</span>
            </button>
          ) : (
            <span className="jr-story-slot-content">
              {art}
              <span className={frame ? undefined : 'jr-story-slot-empty'}>{frame?.caption ?? 'Not picked yet'}</span>
            </span>
          )}
        </li>;
      })}
    </ol>
    {!shown && mixed.map(({ frame, id }, cardIndex) => {
        const position = picks.indexOf(id);
        return <button className="jr-picture-pick" type="button" key={id} ref={node => { sourceCards.current[id] = node; if (cardIndex === 0) firstCard.current = node; }} aria-pressed={position >= 0}
          aria-label={position < 0 ? frame.caption : frame.caption + ' ' + places[position] + '. Tap to remove.'}
          onClick={() => toggle(id)}>
          <Art token={frame.token}/><span>{frame.caption}</span>
          <b aria-hidden="true">{position < 0 ? '+' : position + 1}</b>
        </button>;
      })}
    <div className="jr-order-actions">
      {!shown && <button type="button" className="jr-secondary" aria-disabled={!picks.length} onClick={() => { if (picks.length) { focusAfterReset.current = true; setPicks([]); } }}>Try again</button>}
      <button type="button" className="jr-secondary" onClick={() => { focusAfterReset.current = shown; setPicks([]); setShown(!shown); }}>
        {shown ? 'Try it myself' : 'Show order'}
      </button>
    </div>
  </section>;
}
