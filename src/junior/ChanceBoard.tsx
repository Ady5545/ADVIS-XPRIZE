import {useState} from 'react';
import {shapes,tokens,type ChanceVisual,type Shape} from './chance.mts';

function Chip({shape}:{shape:string}){
  return <g stroke="#443464" strokeWidth="2" strokeLinejoin="round">
    <circle r="16" fill="#fffcf2"/>
    {shape==='star'?<path d="M0 -12L4 -4L12 -4L6 2L8 11L0 7L-8 11L-6 2L-12 -4L-4 -4Z" fill="#ffbc26"/>:
      shape==='heart'?<path d="M0 10C-23 -5 -7 -16 0 -7C7 -16 23 -5 0 10" fill="#ff6689"/>:
      <path d="M4 -11A11 11 0 1 0 10 6Q-4 6 4 -11" fill="#5dcddd"/>}
  </g>;
}

export function ChanceBoard({visual:v,interactive,revealed}:{visual:ChanceVisual;interactive:boolean;revealed:boolean}){
  const [sorted,setSorted]=useState(false);
  const [aside,setAside]=useState(false);
  const [draw,setDraw]=useState<{count:number;shape:Shape}>();
  const live=interactive&&!revealed;
  const out=revealed||(live&&aside)?v.remove:undefined;
  const pool=tokens(v,!!out);
  const rows=revealed||(live&&sorted);
  const order=rows?shapes.map(s=>pool.filter(n=>n===s)):Array.from({length:2},(_,i)=>pool.filter((_,j)=>j%2===i));
  const last=live?draw?.shape:undefined;
  const label=order.filter(row=>row.length).map(row=>row.join(', ')).join('. Next row, ');
  return <section className="jr-trip jr-chance" aria-label="Lucky bag">
    <svg viewBox="0 0 360 200" role="img" aria-label={'In the bag: '+label+(out?'. Set aside: '+v.remove:'')+(last?'. Last pick: '+last:'')}>
      <rect width="360" height="200" rx="20" fill="#e6dcff"/>
      <path d="M68 10Q136 29 212 10L193 39Q282 88 251 165Q238 190 199 190H66Q12 190 13 138Q8 72 85 39Z" fill="#ffb756" stroke="#70345c" strokeWidth="4"/>
      <path d="M74 37H206" stroke="#bc4566" strokeWidth="10" strokeLinecap="round"/>
      <rect x="29" y="52" width="211" height="127" rx="29" fill="#fff0c0"/>
      {order.map((row,r)=>row.map((shape,i)=><g key={r+'-'+i} transform={'translate('+(135+(i-(row.length-1)/2)*38)+' '+(115+(r-(order.length-1)/2)*40)+')'}>
        <Chip shape={shape}/>
        {revealed&&shape===v.target&&<circle r="18" stroke="#663bba" strokeWidth="3" fill="none"/>}
      </g>))}
      {[out,last].map((chip,i)=>(i||v.remove)?<g key={i} transform={'translate(307 '+(54+i*92)+')'}>
        <circle r="25" fill="#fff" stroke="#58367c" strokeDasharray="5 3" strokeWidth="2"/>
        {chip&&<Chip shape={chip}/>}
        <text y="43" fontSize="16" textAnchor="middle" fill="#352455" fontWeight="900">{i?'Pick':'Out'}</text>
      </g>:null)}
    </svg>
    {live&&<>
      <output>{draw?'Pick '+draw.count+' · '+last+' · put back':v.remove&&!aside?'Take one '+v.remove+' out first.':aside?'One '+v.remove+' stays out.':'Each pick goes back in.'}</output>
      <div>
        {v.remove&&<button disabled={aside} onClick={()=>setAside(true)}>Take out {v.remove}</button>}
        <button aria-pressed={sorted} onClick={()=>setSorted(!sorted)}>Sort</button>
        <button disabled={!!v.remove&&!aside} onClick={()=>setDraw({count:(draw?.count??0)+1,shape:pool[Math.floor(Math.random()*pool.length)]})}>Pick one</button>
        <button onClick={()=>{setDraw(undefined);setSorted(false);setAside(false);}}>Reset</button>
      </div>
    </>}
  </section>;
}
