import {useState} from 'react';
import {busCounts,type BusVisual} from './bus.mts';

const stops='ABCD';
function Passenger({index}:{index:number}){
  return <g>
    <path d="M-11 14Q-11 -2 0 0Q11 -2 11 14Z" fill={['#03797d','#c33966','#5355bf'][index%3]}/>
    <circle cy="-3" r="9" fill={['#ffc597','#bc7444','#e6a269'][index%3]} stroke="#51314d" strokeWidth="1.5"/>
    <path d="M-9 -5Q-10 -15 0 -13Q11 -14 9 -3L4 -8Q0 -4 -9 -5" fill="#422844"/>
    <path d="M-3 -3v1M3 -3v1M-2 1q2 3 4 0" stroke="#382742" fill="none" strokeWidth="1.4" strokeLinecap="round"/>
  </g>;
}

export function BusBoard({visual:v,interactive,revealed}:{visual:BusVisual;interactive:boolean;revealed:boolean}){
  const [step,setStep]=useState(0);
  const [guess,setGuess]=useState<number|null>(null);
  const missing=v.task==='missing';
  const load=revealed?v.changes[0]:guess;
  const at=revealed?v.changes.length:step;
  const end=at===v.changes.length;
  const counts=busCounts(v,load??0);
  const target=busCounts(v)[v.changes.length];
  const riders=counts[at];
  const cols=v.seats/2;
  const pitch=Math.min(36,280/cols);
  const signs=v.changes.map((n,i)=>missing&&!i?load===null?'+ ?':'+'+load:n>0?'+'+n:'−'+Math.abs(n));
  const progress=counts.slice(0,at+1).join(' → ');
  const label=v.seats+' seats · '+riders+' riders';
  return <section className="jr-trip jr-bus">
    <svg viewBox="0 0 360 208" role="img" aria-label={label+'. Stops '+signs.join(', ')+'. Counts '+progress} fontSize="17" fontWeight="850" fill="#332450" textAnchor="middle">
      <rect width="360" height="208" rx="22" fill="#d9f6ff"/>
      <path d="M0 138Q35 97 104 139T239 130Q302 96 360 139V170H0Z" fill="#8ccfa7"/>
      <path d="M0 169H360" stroke="#594c75" strokeWidth="6"/>
      <rect x="19" y="42" width="322" height="108" rx="21" fill="#ffca43" stroke="#3c2b5d" strokeWidth="4"/>
      <path d="M21 131H339" stroke="#fa714d" strokeWidth="9"/>
      {[69,291].map(x=><g key={x}><circle cx={x} cy="148" r="19"/><circle cx={x} cy="148" r="8" fill="#f6f1ff"/></g>)}
      <rect x="324" y="124" width="16" height="12" rx="4" fill="#fff9ca"/>
      {Array.from({length:v.seats},(_,i)=>
        <g key={i} transform={'translate('+(180+(i%cols-(cols-1)/2)*pitch)+' '+(i<cols?68:104)+')'}>
          <rect x="-13" y="-15" width="26" height="30" rx="6" fill="#fffaf0" stroke="#42316c" strokeWidth="2"/>
          {i<riders?<Passenger index={i}/>:<path d="M-6 5H6" stroke="#807896" strokeWidth="3"/>}
        </g>)}
      {signs.map((sign,i)=><g key={i} transform={'translate('+(180+(i-(signs.length-1)/2)*83)+' 20)'}>
        <rect x="-38" y="-16" width="76" height="32" rx="9" fill={i<at?'#97ebbc':'white'} stroke="#493274" strokeWidth={i===at?4:1.5}/>
        <text y="6">{stops[i]} {sign}</text>
      </g>)}
      <text x="180" y="146" fontSize="15">{label}</text>
      <text x="180" y="195">{missing?'Goal '+target+' · ':''}{progress}</text>
    </svg>
    {interactive&&!revealed&&<>
      <output>{missing&&load===null?'Choose the group at A':end?missing&&riders!==target?'Try another group':'End of route':
        'Stop '+stops[at]+' · '+signs[at].slice(1)+(signs[at][0]==='+'?' on':' off')}</output>
      <div>
        {v.loads.map(n=><button type="button" key={n} aria-pressed={load===n} onClick={()=>{setGuess(n);setStep(0)}}>+{n}</button>)}
        <button type="button" disabled={end||(missing&&load===null)} onClick={()=>setStep(at+1)}>Next stop</button>
        <button type="button" disabled={!at} onClick={()=>setStep(at-1)}>Back one</button>
        <button type="button" onClick={()=>{setStep(0);setGuess(null)}}>Reset</button>
      </div>
    </>}
  </section>;
}
