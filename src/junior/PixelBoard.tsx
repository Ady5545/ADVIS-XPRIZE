import {useState} from 'react';
import {pixelGoal,type PixelVisual} from './pixels.mts';
import './pixels.css';

export function PixelBoard({visual,interactive,revealed}:{
  visual:PixelVisual;interactive:boolean;revealed:boolean;
}){
  const {source,row,move}=visual;
  const size=source.length;
  const [paint,setPaint]=useState<Set<number>>(new Set());
  const [checked,setChecked]=useState(false);
  const goal=pixelGoal(visual);
  const match=goal.join('').split('').every((bit,i)=>paint.has(i)===(bit==='1'));
  function toggle(i:number){
    const next=new Set(paint);
    if(next.has(i))next.delete(i);else next.add(i);
    setChecked(false);
    setPaint(next);
  }
  function picture(grid:string[],label:string){
    return <figure>
      <figcaption>{label}</figcaption>
      <div className="jr-pixel-grid" role="img" aria-label={grid.map((line,r)=>
        'Row '+(r+1)+' '+[...line].map(bit=>bit==='1'?'filled':'empty').join(', ')).join('. ')}>
        {[...grid.join('')].map((bit,i)=><i key={i} data-ink={bit==='1'}/>)}
      </div>
    </figure>;
  }
  return <section className="jr-pixels" aria-label="Pixel studio" data-size={size}>
    <div className="jr-pixel-examples">
      {picture(source,'Start')}
      {revealed&&picture(goal,'Result')}
    </div>
    {interactive&&!revealed&&<div className="jr-pixel-editor">
      <strong>{move}</strong>
      <div className="jr-pixel-grid">
        {Array.from({length:size*size},(_,i)=>{
          const r=Math.floor(i/size);
          return <button key={i} type="button" aria-pressed={paint.has(i)} data-row={r===row}
            aria-label={'Row '+(r+1)+' column '+(i%size+1)} onClick={()=>toggle(i)}/>;
        })}
      </div>
      <output>{checked?(match?'Your design matches!':'Try again. Check each row.'):'Tap to paint or erase. Count the outlined row.'}</output>
      <div className="jr-pixel-tools">
        <button type="button" onClick={()=>setChecked(true)}>Check art</button>
        <button type="button" disabled={!paint.size&&!checked} onClick={()=>{setPaint(new Set());setChecked(false);}}>Clear</button>
      </div>
    </div>}
  </section>;
}
