import {useState,type ComponentType} from 'react';
import {editLine,type EditVisual} from './edits.mts';
import type {Token} from './learning.mts';

export function EditBoard({visual:v,interactive,revealed,Icon}:{
  visual:EditVisual;interactive:boolean;revealed:boolean;Icon:ComponentType<{token:Token}>;
}){
  const [trial,setTrial]=useState<number|null>(null);
  const selected=revealed?v.fix:interactive?trial:null;
  const line=editLine(v,selected);
  return <section className="jr-trip jr-edits">
    <figure role="img" aria-label={line}>
      <span aria-hidden="true"><Icon token={v.icon}/></span>
      <figcaption>{selected===null?'First draft':revealed?'Final copy':'Try this swap'}</figcaption>
      <p>{v.draft.map((word,i)=><span key={i}>{i>0?' ':''}{i===selected?<mark>{v.swaps[i]}</mark>:word}</span>)}.</p>
    </figure>
    {interactive&&!revealed&&<>
      <output>{trial===null?'Tap a part to change it.':v.draft[trial]+' → '+v.swaps[trial]}</output>
      <div>{v.draft.map((word,i)=><button type="button" key={word} aria-pressed={trial===i}
        onClick={()=>setTrial(i===trial?null:i)}>{word}</button>)}
        <button type="button" onClick={()=>setTrial(null)}>Reset</button></div>
    </>}
  </section>;
}
