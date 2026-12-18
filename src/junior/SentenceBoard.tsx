import { useState, type ReactNode } from 'react';
import { displayedSentence, type SentenceVisual } from './sentences.mts';
import './sentence.css';

type Props = { visual:SentenceVisual; interactive:boolean; revealed:boolean; children:ReactNode };

export function SentenceBoard({visual, interactive, revealed, children}:Props) {
  const [picks,setPicks]=useState<number[]>([]);
  const {parts,order}=visual;
  const complete=picks.length===parts.length;
  const correct=complete && picks.every((id,i)=>id===i);
  const instruction=correct ? 'It fits! Now answer the question.'
    : complete ? 'Try another order. Tap a tile to take it out.'
    : picks.length ? 'What comes next?' : 'Tap the tiles to make a sentence.';

  return <section className="jr-sentence" aria-label="Sentence puzzle">
    {children}
    {revealed ? <strong>{displayedSentence(visual,true)}</strong>
      : !interactive ? <div className="jr-tiles">
        {order.map(id=><span key={id}>{parts[id]}</span>)}
      </div> : <>
        <div role="status" aria-atomic="true">
          <strong data-complete={correct}>{picks.map(id=>parts[id]).join(' ')}{!complete && ' …'}</strong>
          {instruction}
        </div>
        <div className="jr-tiles">
          {order.map(id=>{
            const position=picks.indexOf(id);
            return <button key={id} type="button" aria-pressed={position>=0}
              onClick={()=>setPicks(position<0 ? [...picks,id] : picks.filter(n=>n!==id))}>
              {position>=0 && <b aria-hidden="true">{position+1}</b>}{parts[id]}
            </button>;
          })}
        </div>
        <button type="button" className="jr-secondary" disabled={!picks.length}
          onClick={()=>setPicks([])}>Clear sentence</button>
      </>}
  </section>;
}
