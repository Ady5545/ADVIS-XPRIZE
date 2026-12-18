import {useState} from 'react';
import {fanOutput,fmtTurns,type BeltVisual,type DriveState,type WheelSize} from './belts.mts';

const SIZES=['S','M','L'] as const;
const BELT_LABEL={off:'No belt',straight:'Straight',crossed:'Crossed'} as const;
const nextSize=(s:WheelSize):WheelSize=>s===1?2:s===2?3:1;
const turnTag=(t:number)=>Math.abs(t)<1e-6?'0 · Still':`${fmtTurns(t)} ${t>0?'↻':'↺'}`;

export function BeltBoard({visual:v,interactive,revealed}:{visual:BeltVisual;interactive:boolean;revealed:boolean}){
  const init=():DriveState=>({belt:v.belt,drive:v.drive,fan:v.fan,turns:v.turns});
  const [st,set]=useState<DriveState>(init);
  const live=interactive&&!revealed;
  const cur:DriveState=revealed?v.solved:live?st:v;
  const {belt,drive,fan,turns}=cur;
  const fanTurns=fanOutput(cur);
  const r1=14*drive,r2=14*fan,cy=93,dx=176;
  const s=(belt==='crossed'?r1+r2:r1-r2)/dx,c=Math.sqrt(1-s*s);
  const x1=92+r1*s,x2=268+(belt==='crossed'?-r2:r2)*s,y1=r1*c,y2=r2*c;
  const crossX=92+dx*(r1/(r1+r2));
  const spin=Math.abs(fanTurns)>1e-6;
  const status=`Handle ${turnTag(turns)} · Belt ${BELT_LABEL[belt]} · Fan ${turnTag(fanTurns)}`;
  const aria=`Belt drive. ${BELT_LABEL[belt]}, driver ${SIZES[drive-1]}, fan ${SIZES[fan-1]}. Handle ${turnTag(turns)}. Fan ${turnTag(fanTurns)}.${revealed?' Solved.':''}`;

  return <section className="jr-trip jr-belts" aria-label="Belt drive">
    <svg viewBox="0 0 360 196" role="img" aria-label={aria} textAnchor="middle" fontWeight="800">
      <rect width="360" height="196" rx="18" fill="#fef6e4"/>
      <path d="M0 154H360V196H0Z" fill="#e2d4f0"/><path d="M0 154H360" stroke="#513186" strokeWidth="2"/>
      <text x="180" y="19" fontSize="14" fill="#39235e">
        {revealed?`Solved · Fan ${turnTag(fanTurns)}`:`${BELT_LABEL[belt]} · Driver ${SIZES[drive-1]} (${drive}×) · Fan ${SIZES[fan-1]} (${fan}×)`}
      </text>
      {belt==='off'
        ?<g><path d="M92 72H268M92 114H268" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="6 5"/>
          <rect x="148" y="73" width="64" height="22" rx="8" fill="#fff" stroke="#64748b" strokeWidth="1.5"/>
          <text x="180" y="97" fontSize="11" fill="#475569">NO BELT</text></g>
        :<g strokeLinecap="round">
          {belt==='straight'
            ?<><path d={`M${x1} ${cy-y1}L${x2} ${cy-y2}M${x1} ${cy+y1}L${x2} ${cy+y2}`} stroke="#39235e" strokeWidth="6"/>
              <path d={`M${x1} ${cy-y1}L${x2} ${cy-y2}M${x1} ${cy+y1}L${x2} ${cy+y2}`} stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="7 5"/></>
            :<><path d={`M${x1} ${cy-y1}L${x2} ${cy+y2}M${x1} ${cy+y1}L${x2} ${cy-y2}`} stroke="#39235e" strokeWidth="6"/>
              <path d={`M${x1} ${cy-y1}L${x2} ${cy+y2}M${x1} ${cy+y1}L${x2} ${cy-y2}`} stroke="#ec4899" strokeWidth="2.5" strokeDasharray="7 5"/>
              <circle cx={crossX} cy={cy} r="5" fill="#fbbf24" stroke="#39235e" strokeWidth="2"/></>}
          {turns!==0&&<text x="180" y={belt==='straight'?cy-(y1+y2)/2-7:48} fontSize="13" fill="#39235e">{turns>0?'→':'←'}</text>}
        </g>}
      <g transform={`translate(92 ${cy})`}>
        <circle r={r1} fill="#38bdf8" stroke="#39235e" strokeWidth="3"/>
        <circle r={r1-5} fill="#bae6fd" stroke="#0369a1" strokeWidth="1.5"/>
        <g className="jr-turn-wheel" style={{transform:"rotate("+turns*360+"deg)"}}>
        {[0,90,180,270].map(a=><line key={a} y2={-r1+5} stroke="#0369a1" strokeWidth="2.5" transform={`rotate(${a})`}/>)}
        <circle cy={-r1+2} r="4" fill="#ff7847" stroke="#39235e" strokeWidth="2"/>
        </g>
        <circle r={r1===14?7:11} fill="#fff" stroke="#39235e" strokeWidth="2"/>
        <text y="4" fontSize="11" fill="#39235e">{SIZES[drive-1]}</text>
      </g>
      {turns!==0&&<g fill="#39235e">
        <text x="92" y="42" fontSize="12">{turns>0?'↻ CW':'↺ CCW'}</text>
        {Array.from({length:Math.min(4,Math.abs(turns))},(_,i)=><g key={i} transform={`translate(24 ${56+i*18})`}>
          <circle r="7" fill="#ff7847" stroke="#39235e" strokeWidth="1.5"/>
          <text y="3.5" fontSize="9" fill="#fff">{i+1}</text>
        </g>)}
      </g>}
      <g transform={`translate(268 ${cy})`}>
        <circle r={r2} fill="#fbbf24" stroke="#39235e" strokeWidth="3"/>
        <circle r={r2-5} fill="#fef08a" stroke="#b45309" strokeWidth="1.5"/>
        <g className="jr-turn-wheel" style={{transform:"rotate("+fanTurns*360+"deg)"}}>
          {[0,90,180,270].map(a=><g key={a} transform={`rotate(${a}) scale(${r2/28})`}>
            <ellipse cy="-15" rx="6" ry="11" fill={a===0?'#f43f5e':'#14b8a6'} stroke="#39235e" strokeWidth="1.8"/>
            {a===0&&<circle cy="-19" r="2.8" fill="#fff"/>}
          </g>)}
        </g>
        <circle r={r2===14?7:11} fill="#fff" stroke="#39235e" strokeWidth="2"/>
        <text y="4" fontSize="11" fill="#39235e">{SIZES[fan-1]}</text>
      </g>
      {spin&&<g fill="none" stroke="#0284c7" strokeWidth="2.4" strokeLinecap="round">
        <text x="268" y="42" fontSize="12" fill="#39235e" stroke="none">{fanTurns>0?'↻ CW':'↺ CCW'}</text>
        {Array.from({length:Math.min(3,Math.ceil(Math.abs(fanTurns)))},(_,i)=>
          <path key={i} d={`M${312} ${66+i*16}q8 -6 16 0t16 0`}/>)}
      </g>}
      <rect x="10" y="160" width="136" height="28" rx="9" fill="#fff" stroke="#513186" strokeWidth="1.5"/>
      <text x="78" y="179" fontSize="13" fill="#39235e">Handle: {turnTag(turns)}</text>
      <rect x="152" y="160" width="56" height="28" rx="9" fill="#fff" stroke="#513186" strokeWidth="1.5"/>
      <text x="180" y="179" fontSize="12" fill="#39235e">{turns===0?'?':belt==='off'?'Off':belt==='straight'?'= Same':'× Flip'}</text>
      <rect x="214" y="160" width="136" height="28" rx="9" fill="#fff" stroke="#513186" strokeWidth="1.5"/>
      <text x="282" y="179" fontSize="13" fill="#39235e">Fan: {turnTag(fanTurns)}</text>
    </svg>
    {live&&<>
      <output>{status}</output>
      <div>
        <button type="button" disabled={turns>=4} onClick={()=>set({...st,turns:turns+1})}>Turn ↻</button>
        <button type="button" disabled={turns<=-4} onClick={()=>set({...st,turns:turns-1})}>Turn ↺</button>
        <button type="button" aria-pressed={belt==='off'} onClick={()=>set({...st,belt:'off'})}>No belt</button>
        <button type="button" aria-pressed={belt==='straight'} onClick={()=>set({...st,belt:'straight'})}>Straight</button>
        {v.canCross&&<button type="button" aria-pressed={belt==='crossed'} onClick={()=>set({...st,belt:'crossed'})}>Crossed</button>}
        {v.canSize&&<>
          <button type="button" onClick={()=>set({...st,drive:nextSize(drive)})}>Driver {SIZES[drive-1]}</button>
          <button type="button" onClick={()=>set({...st,fan:nextSize(fan)})}>Fan {SIZES[fan-1]}</button>
        </>}
        <button type="button" onClick={()=>set(init())}>Reset</button>
      </div>
    </>}
  </section>;
}
