import {useState} from 'react';
import type {CookieVisual} from './cookies.mts';

function Biscuit({x,y}:{x:number;y:number}){
  return <g transform={'translate('+x+' '+y+')'} fill="#74382c">
    <circle r="12" fill="#ffa94e" stroke="#773b2c" strokeWidth="2"/>
    <path d="M-9 0Q-7-10 3-9" stroke="#ffe694" fill="none" strokeWidth="3"/>
    <circle cx="-5" cy="-3" r="2"/><circle cx="4" cy="5" r="2.5"/><circle cx="5" cy="-5" r="2"/><circle cx="-4" cy="6" r="1.7"/>
  </g>;
}

export function CookieBoard({visual:v,interactive,revealed}:{visual:CookieVisual;interactive:boolean;revealed:boolean}){
  const [packed,setPacked]=useState(0);
  const {total,width,task}=v;
  const single=task==='count';
  const limit=total-total%width;
  const n=revealed?limit:interactive?packed:0;
  const rows=Math.floor(n/width),loose=total-n;
  const status=single?n+' counted':rows+' full rows · '+loose+' loose';
  const size=single?1:width;
  const capacity=Math.floor(limit/width);
  const slots=Math.min(capacity,rows+1);
  const tray=single||task==='pairs'||task==='product'?Array(loose).fill('biscuit').join(', '):loose+' biscuits';
  const label=single?'Counted':'Rows of '+width;
  const spacing=Math.min(35,166/width);
  return <section className="jr-trip jr-cookies">
    <svg role="img" aria-label={(single?n+' counted':rows+' full rows')+'. '+label+'. Tray: '+(tray||'empty')} viewBox="0 0 360 222" fontSize="16" fontWeight="850" textAnchor="middle" fill="#35274f">
      <rect width="360" height="222" rx="18" fill="#ffe4b9"/>
      <rect x="6" y="30" width="156" height="186" rx="16" fill="#773e58"/>
      <rect x="11" y="35" width="146" height="176" rx="13" fill="#fff5d6"/>
      <text x="84" y="21">Tray</text><text x="262" y="21">{label}</text>
      {Array.from({length:loose},(_,i)=><Biscuit key={i} x={28+i%5*28} y={51+Math.floor(i/5)*28}/>)}
      {Array.from({length:slots},(_,r)=>{
        const y=123+(r-(capacity-1)/2)*31;
        return <g key={r}>
          <rect x={262-width*spacing/2-5} y={y-15} width={width*spacing+10} height="30" rx="10" fill={r*width<n?'#70d7bc':'#cee4ff'} stroke="#3e4777" strokeWidth="1.5"/>
          {Array.from({length:width},(_,col)=>{
            const x=262+(col-(width-1)/2)*spacing;
            return r*width+col<n?<Biscuit key={col} x={x} y={y}/>:<circle key={col} cx={x} cy={y} r="11" stroke="#445282" strokeDasharray="3 2" fill="white"/>;
          })}
        </g>;
      })}
    </svg>
    {interactive&&!revealed&&<>
      <output>{status}</output>
      <div>
        <button type="button" disabled={n===limit} onClick={()=>setPacked(n+size)}>{single?'Move one':'Pack '+width}</button>
        <button type="button" disabled={!n} onClick={()=>setPacked(n-size)}>Undo</button>
        <button type="button" onClick={()=>setPacked(0)}>Reset</button>
      </div>
    </>}
  </section>;
}
