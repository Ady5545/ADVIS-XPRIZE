import {useState} from 'react';
import {houses,type MailVisual} from './mail.mts';

function Stamp({sign}:{sign:string}){
  if(sign==='Star')return <path d="M0 -16L5 -5L16 -5L8 3L11 15L0 9L-11 15L-8 3L-16 -5L-5 -5Z" fill="#ffcc36" stroke="#76402b" strokeWidth="2"/>;
  if(sign==='Leaf')return <g stroke="#14614b" strokeWidth="2"><path d="M-10 10Q-18 -13 13 -14Q14 16 -10 10" fill="#54da95"/><path d="M-14 15L6 -6"/></g>;
  return <g stroke="#85294f" strokeWidth="1.5">
    {[0,60,120,180,240,300].map(a=><ellipse key={a} cy="-8" rx="5" ry="8" transform={'rotate('+a+')'} fill="#ff77a3"/>)}
    <circle r="6" fill="#ffd55f"/>
  </g>;
}

export function MailBoard({visual:v,interactive,revealed}:{visual:MailVisual;interactive:boolean;revealed:boolean}){
  const [choice,setChoice]=useState<number|null>(null);
  const live=interactive&&!revealed;
  const index=revealed?v.recipient:live?choice:null;
  const address=v.grade===2||v.grade===5;
  const label=(h:typeof houses[number])=>v.grade===1?h.sign:address?h.number+' '+h.street:h.role;
  const names=houses.map(h=>h.name+', '+label(h)+(address?' Road':'')).join('. ');
  return <section className="jr-trip jr-mail" aria-label="Post office">
    <strong>{v.note}</strong>
    <svg viewBox="0 0 360 192" role="img" aria-label={names+(index===null?'':'. Letter at '+houses[index].name)} textAnchor="middle" fontWeight="900">
      <rect width="360" height="192" rx="18" fill="#cbf4ff"/>
      <path d="M0 84Q60 42 149 85T360 68V145H0Z" fill="#8dd89b"/>
      {houses.map((h,i)=><g key={h.name} transform={'translate('+(60+i*120)+' 0)'}>
        <rect x="-49" y="44" width="98" height="102" rx="5" fill="#ffedbd" stroke="#62385d" strokeWidth="3"/>
        <path d="M-56 48L0 7L56 48Z" fill={['#ef647c','#8260ce','#24b5b2'][i]} stroke="#463358" strokeWidth="3"/>
        <rect x="-25" y="87" width="50" height="58" rx="8" fill="#fff" stroke="#58376d" strokeWidth="3"/>
        <g transform="translate(0 114)"><Stamp sign={h.sign}/></g>
        <text y="74" fontSize="18" fill="#3c2556">{h.name}</text>
        {v.grade>1&&<text y="169" fontSize="18" fill="#332650">{label(h)}</text>}
      </g>)}
      {(v.grade===1||index!==null)&&<g transform={index===null?'translate(180 165)':'translate('+(60+index*120)+' 30)'}>
        {index===null&&<text x="-79" y="6" fontSize="19" fill="#442053">Stamp</text>}
        <rect x="-35" y="-21" width="70" height="42" rx="4" fill="#fffafa" stroke="#453264" strokeWidth="3"/>
        <path d="M-33 -18L0 6L33 -18" fill="#f6bdd9" stroke="#453264" strokeWidth="2"/>
        {v.grade===1&&<Stamp sign={houses[v.recipient].sign}/>}
      </g>}
    </svg>
    {live&&<>
      <output>{index===null?'Choose a door to try.':houses[index].name+' · '+label(houses[index])}</output>
      <div>
        {houses.map((h,i)=><button key={h.name} aria-label={'Try '+h.name} aria-pressed={choice===i} onClick={()=>setChoice(i)}>{h.name}</button>)}
        <button onClick={()=>setChoice(null)}>Reset</button>
      </div>
    </>}
  </section>;
}
