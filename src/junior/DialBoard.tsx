import {useState} from 'react';
import type {DialVisual} from './dials.mts';

export function DialBoard({visual:v,interactive,revealed}:{visual:DialVisual;interactive:boolean;revealed:boolean}){
  const [trial,setTrial]=useState(v.digits);
  const code=revealed?v.answer:interactive?trial:v.digits;
  const single=v.task==='next';
  function swap(i:number){
    const digits=[...code];
    [digits[i],digits[i+1]]=[digits[i+1],digits[i]];
    setTrial(digits.join(''));
  }
  return <section className="jr-trip jr-dials">
    <svg viewBox="0 0 360 178" role="img" aria-label={'Code '+code+(v.task==='near'?'. Target '+v.target:'')} textAnchor="middle" fontWeight="900">
      <rect width="360" height="178" rx="20" fill="#e1d6ff"/>
      <path d="M126 75V49C126 2 234 2 234 49V75" stroke="#403366" strokeWidth="24" fill="none"/>
      <path d="M126 75V49C126 2 234 2 234 49V75" stroke="#75cee9" strokeWidth="13" fill="none"/>
      <rect x="38" y="52" width="284" height="118" rx="23" fill="#feba49" stroke="#493166" strokeWidth="5"/>
      {[56,304].map(x=><g key={x} fill="#614175"><circle cx={x} cy="72" r="5"/><circle cx={x} cy="150" r="5"/></g>)}
      {[...code].map((d,i)=><g key={i} transform={'translate('+(180+(i-(code.length-1)/2)*72)+' 111)'}>
        <rect x="-31" y="-44" width="62" height="88" rx="10" fill="#403366"/>
        <rect x="-29" y="-31" width="58" height="62" rx="7" fill={['#ffecf0','#c8f7e7','#c7efff'][i]}/>
        <text y="18" fontSize="52" fill="#382853">{d}</text>
      </g>)}
    </svg>
    {interactive&&!revealed&&<>
      <output>{v.task==='near'?Math.abs(v.target-Number(code))+' away from '+v.target:'Code '+code}</output>
      <div>{single?<><button type="button" disabled={code==='9'} onClick={()=>setTrial(String(Number(code)+1))}>+1</button>
        <button type="button" disabled={code==='0'} onClick={()=>setTrial(String(Number(code)-1))}>−1</button></>:
        [...code.slice(1)].map((_,i)=><button type="button" key={i} onClick={()=>swap(i)}>Swap {i+1} ↔ {i+2}</button>)}
        <button type="button" onClick={()=>setTrial(v.digits)}>Reset</button></div>
    </>}
  </section>;
}
