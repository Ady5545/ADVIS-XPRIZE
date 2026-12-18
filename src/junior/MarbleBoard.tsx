import {useState} from 'react';
import {marbleLoads,marbleTrail,ruleName,type MarbleVisual} from './marbles.mts';

function Tray({x,n,title}:{x:number;n?:number;title:string}){
  return <g transform={'translate('+x+' 40)'}>
    <rect width="94" height="120" rx="14" fill="#fff" stroke="#47336c" strokeWidth="3"/>
    <text x="47" y="21" fontSize="15">{title}</text>
    {n===undefined?<text x="47" y="82" fontSize="49">?</text>:<>
      {Array.from({length:n},(_,i)=><g key={i} transform={'translate('+(12+i%6*14)+' '+(37+Math.floor(i/6)*15)+')'}>
        <circle r="6" fill={i%2?'#27cbb2':'#ff8e6d'} stroke="#483367" strokeWidth="1.6"/>
        <circle cx="-2" cy="-2" r="1.8" fill="#fff"/>
      </g>)}
      <text x="47" y="111" fontSize="21">{n}</text>
    </>}
  </g>;
}

export function MarbleBoard({visual:v,interactive,revealed}:{visual:MarbleVisual;interactive:boolean;revealed:boolean}){
  const [trial,setTrial]=useState<number|null>(null);
  const [step,setStep]=useState(0);
  const start=revealed||!v.missing?v.input:trial;
  const stage=revealed?v.rules.length:step;
  const goal=marbleTrail(v,v.input)[v.rules.length];
  const trail=start===null?[]:marbleTrail(v,start);
  const running=stage<v.rules.length;
  const state=start===null?'Pick a starting number':running?'Next wheel '+ruleName(v.rules[stage]):
    v.missing&&trail[stage]!==goal?'Try another start':'Out come '+trail[stage]+' marbles';
  const caption=v.missing?'Target '+goal:'Follow the arrows';
  const reset=()=>{setStep(0);setTrial(null)};
  return <section className="jr-trip jr-marbles">
    <svg viewBox="0 0 360 170" role="img" textAnchor="middle" fontWeight="850" fontSize="18" fill="#382557"
      aria-label={caption+'. Start '+(start??'unknown')+'. '+v.rules.map(ruleName).join(' then ')+'. '+(stage?'Counts '+trail.slice(0,stage+1).join(', '):'')}>
      <rect width="360" height="170" rx="21" fill="#daf4fe"/>
      <text x="180" y="25">{caption}</text>
      <path d="M95 100H246" stroke="#503371" strokeWidth="8"/>
      <path d="M239 87L257 100L239 113Z" fill="#503371"/>
      <Tray x={6} n={trail[0]} title="Start"/>
      {v.rules.map((rule,i)=><g key={i} transform={'translate('+(v.rules.length===1?178:134+i*66)+' 100)'}>
        <circle r="26" stroke="#593566" strokeWidth="10" strokeDasharray="12 5" fill="#fff"/>
        <circle r="24" fill={i<stage?'#a1f2c0':'#ffd56c'} stroke="#593566" strokeWidth="3"/>
        <text y="6">{ruleName(rule)}</text>
        {stage>i&&<text y="52">✓ {trail[i+1]}</text>}
      </g>)}
      <Tray x={260} n={running?undefined:trail[stage]} title="Finish"/>
    </svg>
    {interactive&&!revealed&&<>
      <output>{state}</output>
      <div>
        {v.missing&&marbleLoads(v).map(n=><button key={n} type="button" aria-pressed={trial===n}
          onClick={()=>{setTrial(n);setStep(0)}}>{n}</button>)}
        <button type="button" disabled={start===null||!running} onClick={()=>setStep(stage+1)}>Turn wheel</button>
        <button type="button" onClick={reset}>Reset</button>
      </div>
    </>}
  </section>;
}
