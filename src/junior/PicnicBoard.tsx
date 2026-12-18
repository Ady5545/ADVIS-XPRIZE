import {useState,type ComponentType} from 'react';
import type {PicnicVisual,Snack} from './picnic.mts';
import type {Token} from './learning.mts';
import './picnic.css';

export function PicnicBoard({visual:v,interactive,revealed,Icon}:{
  visual:PicnicVisual;interactive:boolean;revealed:boolean;Icon:ComponentType<{token:Token}>;
}){
  const [trial,setTrial]=useState<Snack[]>([]);
  const packed=revealed?v.order:interactive?trial:[];
  const full=packed.length===v.order.length;
  const match=packed.every((n,i)=>v.order[i]===n);
  return <section className="jr-trip jr-picnic" aria-label="Picnic basket">
    <strong>{v.clue}</strong>
    <ol aria-label="Packing order">
      {v.order.map((_,i)=><li key={i}>
        <span>{i+1}</span>
        {packed[i]?<Icon token={packed[i]}/>:<b aria-label="Empty">?</b>}
      </li>)}
    </ol>
    {interactive&&!revealed&&<>
      <output>{!full?'Pick a picture for spot '+(packed.length+1):match?'Your basket fits the note!':'Check the note and try a different order.'}</output>
      <div>
        {v.items.map(item=><button key={item} aria-label={'Pack '+item} aria-pressed={packed.includes(item)}
          disabled={full&&packed.length>1&&!packed.includes(item)} onClick={()=>{
            if(packed.includes(item))setTrial(packed.filter(n=>n!==item));
            else setTrial(full?[item]:[...packed,item]);
          }}><Icon token={item}/>{item}</button>)}
        <button disabled={!packed.length} onClick={()=>setTrial(trial.slice(0,-1))}>Undo</button>
        <button onClick={()=>setTrial([])}>Reset</button>
      </div>
    </>}
  </section>;
}
