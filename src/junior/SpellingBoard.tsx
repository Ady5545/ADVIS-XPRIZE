import type {MeaningVisual} from './meaning.mts';
import {useState,type ComponentType} from 'react';
import type {Token} from './learning.mts';
import {spell,type SpellingVisual} from './spelling.mts';

export function SpellingBoard({visual:v,interactive,revealed,Icon}:{
  visual:SpellingVisual|MeaningVisual;interactive:boolean;revealed:boolean;Icon:ComponentType<{token:Token}>;
}){
  const [trial,setTrial]=useState<number|null>(null);
  const index=revealed?v.solution:interactive?trial:null;
  const [left,right]=v.pattern.split('_');
  const word=spell(v,index);
  return <section className={'jr-trip jr-edits jr-'+v.kind}>
    <figure role="img" aria-label={index===null?v.pattern.replace('_',' blank '):word}>
      <span aria-hidden="true"><Icon token={v.icon}/></span>
      <figcaption>{v.kind==='meaning'?'Word clues':'Word tiles'}</figcaption>
      <p>{left}<mark>{index===null?'___':v.tiles[index]}</mark>{right}</p>
    </figure>
    {interactive&&!revealed&&<>
      <output>{index===null?'Try a tile':word}</output>
      <div>{v.tiles.map((tile,i)=><button type="button" aria-pressed={i===trial} key={tile} onClick={()=>setTrial(i)}>{tile}</button>)}
        <button type="button" onClick={()=>setTrial(null)}>Reset</button></div>
    </>}
  </section>;
}
