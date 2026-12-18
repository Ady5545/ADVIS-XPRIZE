import {useState} from 'react';
import {liftLoad,type Crate,type CrateState,type LiftVisual} from './lifts.mts';

const COLORS:Record<number,string>={1:'#b83936',2:'#955005',3:'#07705d',4:'#3753b6'};

function CrateBox({c,x,y,showWt,done}:{c:Crate;x:number;y:number;showWt:boolean;done?:boolean}){
  return <g transform={`translate(${x} ${y})`}>
    <rect width="27" height="24" rx="4" fill={COLORS[c.to]} stroke="#2e2459" strokeWidth="1.5"/>
    <text x="13.5" y={showWt?10.5:15.5} fontSize={showWt?10:12} fill="#fff">{done?`${c.id}✓`:`${c.id}→${c.to}`}</text>
    {showWt&&<text x="13.5" y="20.5" fontSize="10" fill="#fff7d6">{c.wt}kg</text>}
  </g>;
}

export function LiftBoard({visual:v,interactive,revealed}:{visual:LiftVisual;interactive:boolean;revealed:boolean}){
  const init=():CrateState[]=>v.crates.map(c=>c.loaded?'cab':'wait');
  const [floor,setFloor]=useState(v.start);
  const [states,setStates]=useState<CrateState[]>(init);
  const [moves,setMoves]=useState(0);

  const live=interactive&&!revealed;
  const activeFloor=revealed?v.endFloor:live?floor:v.start;
  const activeStates:readonly CrateState[]=revealed?v.crates.map(()=>'done'):live?states:init();
  const activeMoves=revealed?v.bestMoves:live?moves:0;

  const load=liftLoad(v.crates,activeStates);
  const carried=v.crates.filter((_,i)=>activeStates[i]==='cab');
  const doneCount=activeStates.filter(s=>s==='done').length;
  const allDone=doneCount===v.crates.length;

  const loadIdx=v.crates.findIndex((c,i)=>activeStates[i]==='wait'&&c.from===activeFloor&&load+(c.wt??1)<=v.cap);
  const dropIdx=v.crates.findIndex((c,i)=>activeStates[i]==='cab'&&c.to===activeFloor);
  const waitingHere=v.crates.some((c,i)=>activeStates[i]==='wait'&&c.from===activeFloor);

  const topY=26,fh=156/v.floors,cabY=topY+(v.floors-activeFloor)*fh+3,cabH=fh-6;
  const loadText=v.unit?`${load}/${v.cap} kg`:`${load}/${v.cap}`;
  const status=allDone
    ?`All delivered in ${activeMoves} ${activeMoves===1?'move':'moves'}!`
    :`Floor ${activeFloor} · Load ${loadText} · Moves ${activeMoves}${waitingHere&&loadIdx<0?' · Cab full':''}`;
  const manifest=v.crates.map((c,i)=>c.id+(c.wt?' ('+c.wt+' kg)':'')+' from floor '+c.from+' to '+c.to+', '+activeStates[i]).join('. ');
  const aria=`Warehouse lift, ${v.floors} floors. Cab at floor ${activeFloor}, carrying ${carried.length?carried.map(c=>c.id).join(', '):'none'}, ${doneCount} of ${v.crates.length} delivered, ${activeMoves} moves. ${manifest}`;

  const stepFloor=(d:number)=>{setFloor(f=>f+d);setMoves(m=>m+1);};
  const setAt=(idx:number,next:CrateState)=>setStates(s=>s.map((v,i)=>i===idx?next:v));

  return <section className="jr-trip jr-lifts" aria-label="Cargo lift">
    <svg viewBox="0 0 360 192" role="img" aria-label={aria} textAnchor="middle" fontWeight="800">
      <rect width="360" height="192" rx="16" fill="#eef4ff"/>
      <text x="180" y="17" fontSize="13" fill="#2e2459">{revealed?`${v.label} · Solved (${v.bestMoves} moves)`:v.label}</text>
      <rect x="138" y="24" width="84" height="160" rx="6" fill="#d9e4f5" stroke="#62729e" strokeWidth="1.5"/>
      <line x1="143" y1="26" x2="143" y2="182" stroke="#8b9cc4" strokeWidth="1.5"/>
      <line x1="217" y1="26" x2="217" y2="182" stroke="#8b9cc4" strokeWidth="1.5"/>
      <line x1="180" y1="28" x2="180" y2={cabY} stroke="#4b5880" strokeWidth="2"/>
      <circle cx="180" cy="27" r="4" fill="#4b5880"/>
      {Array.from({length:v.floors},(_,k)=>{
        const f=v.floors-k,yFloor=topY+(k+1)*fh,here=f===activeFloor;
        const waits=v.crates.map((c,i)=>({c,i})).filter(({c,i})=>activeStates[i]==='wait'&&c.from===f);
        const bays=v.crates.map((c,i)=>({c,i})).filter(({c,i})=>c.to===f);
        return <g key={f}>
          <line x1="10" y1={yFloor} x2="138" y2={yFloor} stroke="#7c8ab5" strokeWidth="2"/>
          <line x1="222" y1={yFloor} x2="350" y2={yFloor} stroke="#7c8ab5" strokeWidth="2"/>
          <rect x="10" y={yFloor-26} width="28" height="22" rx="6" fill={here?'#ffd66b':'#fff'} stroke="#39235e" strokeWidth="1.5"/>
          <text x="24" y={yFloor-11} fontSize="14" fill="#2e2459">F{f}</text>
          <rect x="322" y={yFloor-26} width="28" height="22" rx="6" fill={here?'#ffd66b':'#fff'} stroke="#39235e" strokeWidth="1.5"/>
          <text x="336" y={yFloor-11} fontSize="14" fill="#2e2459">F{f}</text>
          {waits.map(({c,i},idx)=><CrateBox key={i} c={c} x={42+idx*30} y={yFloor-26} showWt={!!v.unit}/>)}
          {bays.map(({c,i},idx)=>activeStates[i]==='done'
            ?<CrateBox key={i} c={c} x={230+idx*30} y={yFloor-26} showWt={!!v.unit} done/>
            :<g key={i} transform={`translate(${230+idx*30} ${yFloor-26})`}>
              <rect width="27" height="24" rx="4" fill="#fff" fillOpacity=".6" stroke={COLORS[c.to]} strokeWidth="1.5" strokeDasharray="3 2"/>
              <text x="13.5" y="15.5" fontSize="10" fill={COLORS[c.to]}>{c.id}</text>
            </g>)}
        </g>;
      })}
      <rect x="146" y={cabY} width="68" height={cabH} rx="6" fill="#ffd966" stroke="#39235e" strokeWidth="2"/>
      {!v.unit&&Array.from({length:v.cap},(_,idx)=>
        <rect key={idx} x={150+idx*31} y={cabY+cabH-27} width="27" height="24" rx="4" fill="#fff8d6" stroke="#a67c2e" strokeDasharray="3 2"/>)}
      {carried.map((c,idx)=><CrateBox key={c.id} c={c} x={150+idx*31} y={cabY+cabH-27} showWt={!!v.unit}/>)}
    </svg>
    {live&&<>
      {v.unit&&<div className="jr-cargo-list">{v.crates.map((c,i)=><div key={c.id}>{c.id} · {c.wt} kg · {states[i]==='done'?'Delivered':(states[i]==='cab'?'Lift':'F'+c.from)+' → F'+c.to}</div>)}</div>}
      <output>{status}</output>
      <div>
        <button type="button" disabled={allDone||floor>=v.floors} onClick={()=>stepFloor(1)}>Up</button>
        <button type="button" disabled={allDone||floor<=1} onClick={()=>stepFloor(-1)}>Down</button>
        <button type="button" disabled={loadIdx<0} onClick={()=>setAt(loadIdx,'cab')}>Load</button>
        <button type="button" disabled={dropIdx<0} onClick={()=>setAt(dropIdx,'done')}>Drop</button>
        <button type="button" onClick={()=>{setFloor(v.start);setStates(init());setMoves(0);}}>Reset</button>
      </div>
    </>}
  </section>;
}
