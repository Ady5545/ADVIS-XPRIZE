import {useState,type ComponentType} from 'react';
import type {PosterVisual} from './posters.mts';
import type {Token} from './learning.mts';
import './posters.css';

export function PosterBoard({visual:v,interactive,revealed,Icon}:{
  visual:PosterVisual;interactive:boolean;revealed:boolean;Icon:ComponentType<{token:Token}>;
}){
  const [trial,set]=useState(['','']);
  const [top,bottom]=revealed?v.solution:trial;
  const line=(top||'…')+' · '+(bottom||'…');
  return <section className="jr-trip jr-posters">
    <strong>{v.brief}</strong>
    <figure role="img" aria-label={v.art+' poster. '+line}>
      <span aria-hidden="true"><Icon token={v.art}/></span>
      <b>{top||'…'}</b><b>{bottom||'…'}</b>
    </figure>
    {interactive&&!revealed&&<>
      <output>{top&&bottom?line:'Pick a strip from each row.'}</output>
      <div>{[v.top,v.bottom].map((row,i)=><span key={i} role="group" aria-label={i?'Bottom strip':'Top strip'}>
        {row.map(word=><button key={word} type="button" aria-pressed={trial[i]===word}
          onClick={()=>set(i?[top,word]:[word,bottom])}>{word}</button>)}
      </span>)}<button type="button" onClick={()=>set(['',''])}>Reset</button></div>
    </>}
  </section>;
}
