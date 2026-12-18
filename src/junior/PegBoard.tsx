import {useState} from 'react';
import {pegCounts,type PegVisual} from './pegs.mts';

export function PegBoard({visual:v,interactive,revealed}:{visual:PegVisual;interactive:boolean;revealed:boolean}){
  const [step,setStep]=useState(0);
  const {points,mode}=v;
  const counts=pegCounts(v);
  const shown=revealed?counts.length:step;
  const total=counts.slice(0,shown).reduce((a,b)=>a+b,0);
  const width=Math.max(...points.map(([x])=>x));
  const height=Math.max(...points.map(([,y])=>y));
  const action={sides:'Trace side',length:'Mark gap',corners:'Check corner',perimeter:'Measure side',area:'Fill row'}[mode];
  const caption=shown?'Count so far · '+total:'Start at the star';
  return <section className="jr-trip jr-pegs">
    <svg viewBox="0 0 360 190" role="img" aria-label={'Pegboard. '+caption+'. '+points.map(p=>p.join(',')).join(' to ')}>
      <rect x="5" y="5" width="350" height="179" rx="20" fill="#10465e" stroke="#10294a" strokeWidth="5"/>
      <g transform={'translate('+(180-width*17)+' '+(95-height*17)+')'}>
        <polygon points={points.map(([x,y])=>[x*34,y*34].join(',')).join(' ')} fill="#337c8a" stroke="#ffca47" strokeWidth="7" strokeLinejoin="round"/>
        {counts.slice(0,shown).map((n,i)=>{
          if(mode==='area')return <g key={i}>{Array.from({length:n},(_,j)=>
            <rect key={j} x={j*34+3} y={i*34+3} width="28" height="28" fill="#93f3d3" rx="3"/>)}</g>;
          const [x,y]=points[i%points.length];
          const [nx,ny]=points[(i+1)%points.length];
          if(mode==='corners')return n?
            <rect key={i} x={x*34+(x?-19:0)} y={y*34+(y?-19:0)} width="19" height="19" fill="#a6ffe7" stroke="white" strokeWidth="2"/>:
            <circle key={i} cx={x*34} cy={y*34} r="11" stroke="#ffb3ca" strokeWidth="3" fill="none"/>;
          return mode==='length'?<path key={i} d={'M'+i*34+' 0h34'} stroke="white" strokeWidth="9"/>:
            <line key={i} x1={x*34} y1={y*34} x2={nx*34} y2={ny*34} stroke="white" strokeWidth="8"/>;
        })}
        {Array.from({length:(width+1)*(height+1)},(_,i)=><circle key={i} cx={i%(width+1)*34} cy={Math.floor(i/(width+1))*34} r="3.6" fill="#ade6ed"/>)}
        {points.map(([x,y],i)=><circle key={i} cx={x*34} cy={y*34} r="6" stroke="#fff" fill="#e34370" strokeWidth="2"/>)}
        <path transform={'translate('+points[0][0]*34+' '+points[0][1]*34+')'} d="M0 -14L4 -5L14 -4L7 3L9 13L0 8L-9 13L-7 3L-14 -4L-4 -5Z" fill="#ffd45c" stroke="#562866" strokeWidth="2"/>
      </g>
      {shown>0&&<g><circle cx="323" cy="94" r="26" fill="#ffde81"/><text x="323" y="102" fontSize="23" textAnchor="middle" fill="#30215a">{total}</text></g>}
    </svg>
    {interactive&&!revealed&&<>
      <output>{caption}</output>
      <div>
        <button type="button" disabled={step===counts.length} onClick={()=>setStep(step+1)}>{action}</button>
        <button type="button" disabled={!step} onClick={()=>setStep(step-1)}>Undo</button>
        <button type="button" onClick={()=>setStep(0)}>Reset</button>
      </div>
    </>}
  </section>;
}
