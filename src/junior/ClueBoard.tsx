import { useState, type ReactNode } from 'react';
import type { CluesVisual } from './clues.mts';
import type { Token } from './learning.mts';
import './clues.css';

type Props = {
  visual:CluesVisual;
  interactive:boolean;
  revealed:boolean;
  picture:(token:Token,text:string)=>ReactNode;
};

export function ClueBoard({visual,interactive,revealed,picture}:Props) {
  const {cards,evidence}=visual;
  const [pins,setPins]=useState<number[]>([]);
  const [checked,setChecked]=useState(false);
  const exploring=interactive&&!revealed;
  const found=pins.filter(i=>evidence.includes(i)).length;
  const message=!checked ? 'Tap a clue to pin it.'
    : found<pins.length ? 'One clue does not fit. Tap to unpin it.'
    : found<evidence.length ? 'Good start! Find another clue.'
    : 'You found the clues!';

  return <section className="jr-clues" aria-label="Picture clues">
    <div className="jr-clue-cards">
      {cards.map(([token,text],i)=>{
        const picked=(revealed?evidence:pins).includes(i);
        const content=<>
          <span aria-hidden="true">{picture(token,text)}</span>
          <span>{text}</span>
          {picked && <b aria-hidden="true">✓</b>}
        </>;
        return exploring ?
          <button key={i} type="button" aria-pressed={picked} onClick={()=>{
            setChecked(false);
            setPins(picked ? pins.filter(n=>n!==i) : [...pins,i]);
          }}>{content}</button>
          : <div key={i} data-pinned={picked}>
            {picked && <span className="jr-clue-sr">Supporting clue. </span>}{content}
          </div>;
      })}
    </div>
    {exploring && <div className="jr-clue-check">
      <output>{message}</output>
      <button type="button" disabled={!pins.length} onClick={()=>setChecked(true)}>Check clues</button>
    </div>}
  </section>;
}
