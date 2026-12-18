import { useState, type ReactNode } from 'react';
import type { ShelfVisual } from './shelf.mts';
import './shelf.css';

const arrows:Record<number,string>={1:'→','-1':'←',3:'↓','-3':'↑'};

export function ShelfBoard({visual,interactive,revealed,render}:{
  visual:ShelfVisual;interactive:boolean;revealed:boolean;render:(item:ShelfVisual['items'][number])=>ReactNode;
}){
  const [trail,setTrail]=useState<number[]>([]);
  const explore=interactive&&!revealed;
  const path=revealed?visual.route:explore?trail:[];
  const last=path[path.length-1];
  const {items}=visual;
  function visit(pos:number){
    const at=trail.indexOf(pos);
    setTrail(at<0?[...trail,pos]:trail.slice(0,at+1));
  }
  return <section className="jr-shelf" aria-label="Picture shelf">
    {explore&&visual.pictureClue&&<div className="jr-shelf-clue" aria-hidden="true">
      {render(items[visual.route[0]])}
      {visual.route.slice(1).map((pos,i)=><span key={pos}>{arrows[pos-visual.route[i]]}</span>)}
      <span>?</span>
    </div>}
    <div className="jr-shelf-grid">
      {items.map((item,pos)=>{
        const step=path.indexOf(pos);
        const near=last===undefined||Math.abs(Math.floor(last/3)-Math.floor(pos/3))+Math.abs(last%3-pos%3)===1;
        const tile=<>{render(item)}{step>=0&&<b>{step+1}</b>}</>;
        return explore
          ? <button key={item} type="button" aria-label={item} aria-pressed={step>=0} disabled={!near&&step<0}
              onClick={()=>visit(pos)}>{tile}</button>
          : <div key={item}>{tile}</div>;
      })}
    </div>
    {explore&&<>
      <output>{trail.length?trail.map(pos=>items[pos]).join(' → '):'Tap a picture to start. Then tap a neighbour.'}</output>
      <div className="jr-shelf-actions">
        <button type="button" disabled={!trail.length} onClick={()=>setTrail(trail.slice(0,-1))}>Undo</button>
        <button type="button" disabled={!trail.length} onClick={()=>setTrail([])}>Reset</button>
      </div>
    </>}
  </section>;
}
