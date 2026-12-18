import {useState} from 'react';
import {pours,type JuiceVisual} from './juice.mts';

export function JuiceBoard({visual:v,interactive,revealed}:{visual:JuiceVisual;interactive:boolean;revealed:boolean}){
  const [moves,setMoves]=useState<number[]>([]);
  const live=interactive&&!revealed;
  const simple=v.mode==='level'||v.mode==='count';
  const amount=revealed?v.target:v.start+(live?moves.reduce((a,b)=>a+b,0):0);
  const y=(n:number)=>164-130*n/v.capacity;
  const level=(n:number)=>simple?n+(n===1?' cup':' cups'):n+' mL';
  const marked=['count','mix','difference'].includes(v.mode);
  const label=level(amount)+' in the jug'+(marked?' · Target '+level(v.target):'');
  const cups=v.mode==='mix'?[250,500]:[v.cup];
  const record=(n:number)=>setMoves([...moves,n]);
  const history=revealed&&v.mode==='mix'?pours(v):live?moves:[];
  return <section className="jr-trip jr-juice" aria-label="Juice counter">
    <svg role="img" viewBox="0 0 360 205" aria-label={label} fontWeight="900" fill="#38234c">
      <rect width="360" height="205" rx="20" fill="#ccf6eb"/>
      <path d="M0 154H360V186Q360 205 340 205H20Q0 205 0 185Z" fill="#ffc2ad"/>
      <path d="M239 50H282Q326 50 305 106Q291 137 242 137" stroke="#3f5984" strokeWidth="22" fill="none"/>
      <path d="M239 50H282Q326 50 305 106Q291 137 242 137" stroke="#e4ffff" strokeWidth="13" fill="none"/>
      <path d="M80 19H252V157Q252 175 234 175H124Q106 175 106 157V45Z" stroke="#3f5984" strokeWidth="5" fill="#faffff"/>
      {amount>0&&<g>
        <rect x="110" y={y(amount)} width="138" height={164-y(amount)} fill="#ffad31"/>
        <path d={'M110 '+y(amount)+'h138'} stroke="#a44b06" strokeWidth="4"/>
        {y(amount)<134&&<g transform="translate(0 10)"><path d="M160 137q15 15 30 0" fill="none" stroke="#572342" strokeWidth="4" strokeLinecap="round"/>
        {[151,199].map(x=><circle key={x} cx={x} cy="126" r="5" fill="#572342"/>)}</g>}
      </g>}
      {Array.from({length:v.capacity/v.cup+1},(_,i)=><g key={i}>
        <path d={'M222 '+y(i*v.cup)+'h25'} stroke="#392052" strokeWidth="3"/>
        {(v.mode!=='level')&&<text x="79" y={y(i*v.cup)+5} textAnchor="end" fontSize={v.capacity/v.cup>8?13:16}>{i*v.cup}</text>}
      </g>)}
      {marked&&<g>
        <path d={'M102 '+y(v.target)+'H259'} stroke="#792569" strokeWidth="4" strokeDasharray="7 5"/>
        <path d={'M258 '+y(v.target)+'l19 -10v20Z'} fill="#792569"/>
      </g>}
      <text x="176" y="197" textAnchor="middle" fontSize="18">{simple?'Cups':'Millilitres (mL)'}</text>
      <g transform="translate(29 144) scale(.82) rotate(-18)">
        <circle r="26" fill="#ff9631" stroke="#b95019" strokeWidth="2"/>
        <circle r="21" fill="#ffce4e" stroke="#fff1c1" strokeWidth="3"/>
        {[0,45,90,135].map(a=><path key={a} d="M0 -21V21" transform={'rotate('+a+')'} stroke="#fff1c1" strokeWidth="3"/>)}
      </g>
    </svg>
    {v.mode==='mix'&&history.length>0&&<strong>{history.join(' + ')} mL</strong>}
    {live&&<>
      <output>{level(amount)}{v.mode==='mix'?' · '+moves.length+(moves.length===1?' pour':' pours'):''}{marked&&amount===v.target?' · On the line!':''}</output>
      <div>
        {cups.map(n=><button key={n} disabled={amount+n>v.capacity} onClick={()=>record(n)}>+ {level(n)}</button>)}
        {v.mode==='level'&&<button disabled={!amount} onClick={()=>record(-1)}>− 1 cup</button>}
        <button disabled={!moves.length} onClick={()=>setMoves(moves.slice(0,-1))}>Undo</button>
        <button onClick={()=>setMoves([])}>Reset</button>
      </div>
    </>}
  </section>;
}
