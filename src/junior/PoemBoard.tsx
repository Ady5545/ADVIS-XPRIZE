import {useState,type ReactNode} from 'react';
import {verseLines,type PoemVisual} from './poems.mts';
import './poems.css';

export function PoemBoard({visual:v,interactive,revealed,speakWord,children}:{
  visual:PoemVisual;interactive:boolean;revealed:boolean;speakWord?:(text:string)=>void;children:ReactNode;
}){
  const [trial,setTrial]=useState<number|null>(null);
  const live=interactive&&!revealed;
  const pick=revealed?v.solution:live?trial:null;
  const lines=verseLines(v,pick);
  return <section className="jr-trip jr-poems" aria-label="Poetry corner">
    <div className="jr-verse" role="img" aria-label={v.picture+'. '+lines.join(' ')}>
      <div aria-hidden="true">{children}</div>
      <div>{v.lines.map((line,i)=>{
        const parts=line.split('_');
        return <div key={i}>{parts[0]}{parts.length>1&&<><mark>{pick===null?'…':v.options[pick]}</mark>{parts[1]}</>}</div>;
      })}</div>
    </div>
    {live&&<>
      <output>{pick===null?'Try a word in the poem.':<>
        {v.options[pick]} → <b>{v.sounds[pick]}</b>
        {v.sounds.some(s=>s.includes('·'))&&<span aria-label="Claps">{' ●'.repeat(v.sounds[pick].split('·').length)}</span>}
      </>}</output>
      <div>
        {v.options.map((word,i)=><button key={word} aria-label={'Try '+word} aria-pressed={pick===i} onClick={()=>setTrial(i)}>{word}</button>)}
        {speakWord&&<button disabled={pick===null} onClick={()=>speakWord(lines.join(' '))}>Hear poem</button>}
        <button onClick={()=>setTrial(null)}>Reset</button>
      </div>
    </>}
  </section>;
}
