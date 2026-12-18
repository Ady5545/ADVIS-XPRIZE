import { useState, type ReactNode } from 'react';
import { joinWord, type WordVisual } from './wordLab.mts';
import './wordLab.css';

export function WordBoard({visual,interactive,revealed,children,speakWord}:{
  speakWord?:(text:string)=>void;
  visual:WordVisual; interactive:boolean; revealed:boolean; children:ReactNode;
}) {
  const [pick,setPick]=useState<number|null>(null);
  const selected=revealed ? visual.answer : pick;
  const {left,right,tiles}=visual;
  return <section className="jr-word" aria-label="Word builder">
    <div className="jr-word-display">
      {children}
      <div role="status">
        <strong aria-label={selected===null ? [left,'blank',right].join(' ') : joinWord(visual,selected)}>
          {left}<mark>{selected===null?'?':tiles[selected][0]}</mark>{right}
        </strong>
        {selected!==null && <span>{tiles[selected][1]}</span>}
      </div>
    </div>
    {interactive&&!revealed && <>
      <p>Tap a tile to try it. Tap again to remove it.</p>
      <div className="jr-word-tiles">
        {tiles.map(([part],i)=><button key={part} type="button" aria-pressed={selected===i}
          onClick={()=>setPick(selected===i?null:i)}>{part}</button>)}
      </div>
      {speakWord && selected!==null && <button type="button" className="jr-word-hear" onClick={()=>speakWord(joinWord(visual,selected))}>Hear word</button>}
    </>}
  </section>;
}
