import React, { useEffect, useRef, useState } from 'react';
import { Art } from './Art';
import type { Token } from './learning.mts';
import './pairingHint.css';

type Side = 0 | 1;
type Pick = { side: Side; index: number };
type Pair = readonly [number, number];
type Board = { pairs: Pair[]; picked: Pick | null };

export function PairingHint({ groups, labels = ['A', 'B'] }: {
  groups: readonly [readonly Token[], readonly Token[]];
  labels?: readonly string[];
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [board, setBoard] = useState<Board>(() => ({
    pairs: groups[0].length && groups[1].length ? [[0, 0]] : [],
    picked: null,
  }));
  const limit = Math.min(groups[0].length, groups[1].length);
  const allPairs = board.pairs.length >= limit;
  const groupName = (side: Side) => 'Group ' + (labels[side] ?? (side === 0 ? 'A' : 'B'));

  useEffect(() => { heading.current?.focus(); }, []);

  function select(side: Side, index: number) {
    setBoard(state => {
      if (state.pairs.length >= limit || state.pairs.some(pair => pair[side] === index)) return state;
      if (!state.picked || state.picked.side === side) {
        return { ...state, picked: state.picked?.index === index ? null : { side, index } };
      }
      const pair: Pair = side === 0 ? [index, state.picked.index] : [state.picked.index, index];
      return { pairs: [...state.pairs, pair], picked: null };
    });
  }

  const prompt = allPairs ? 'Look for any counters without a partner. Then choose your answer.'
    : board.picked ? 'Now choose one from ' + groupName(board.picked.side === 0 ? 1 : 0) + '.'
    : board.pairs.length === 1 ? 'One pair is already marked. Choose one counter from each group.'
    : 'Pair made. Choose another counter from each group.';

  return <section className="jr-pair-hint" aria-labelledby="jr-pair-hint-title">
    <h2 id="jr-pair-hint-title" ref={heading} tabIndex={-1}>Make pairs</h2>
    <p className="jr-pair-hint-prompt" role="status">{prompt}</p>
    <div className="jr-pair-hint-groups">
      {groups.map((items, groupIndex) => {
        const side = groupIndex as Side;
        return <div key={side} role="group" aria-label={groupName(side)} className="jr-pair-hint-group">
          <strong>{groupName(side)}</strong>
          <div className="jr-pair-counter-list">
            {items.map((token, index) => {
              const pair = board.pairs.findIndex(entry => entry[side] === index) + 1;
              const picked = board.picked?.side === side && board.picked.index === index;
              const unavailable = Boolean(pair || allPairs);
              return <button key={index} type="button" className="jr-pair-counter"
                aria-label={groupName(side) + ', ' + token + ' ' + (index + 1) + (pair ? ', pair ' + pair : '')}
                aria-pressed={picked} aria-disabled={unavailable} tabIndex={unavailable ? -1 : undefined}
                data-pair={pair || undefined} onClick={() => select(side, index)}>
                <span aria-hidden="true"><Art token={token} /></span>
                {pair > 0 && <span className="jr-pair-counter-badge" aria-hidden="true">{pair}</span>}
              </button>;
            })}
          </div>
        </div>;
      })}
    </div>
  </section>;
}
