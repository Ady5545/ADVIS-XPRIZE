import {useState} from 'react';
import type {LockVisual,LockZone} from './locks.mts';

type State={pos:LockZone;chamber:number;gateA:boolean;gateB:boolean;water:number;moves:number};
const ZONE_X:Record<LockZone,number>={left:64,lock:180,right:296};
const waterY=(lvl:number)=>176-lvl*22;

function Gate({x,open,id,match}:{x:number;open:boolean;id:'A'|'B';match:boolean}){
  return <g>
    <rect x={x-1} y="74" width="14" height="102" rx="2" fill={open?'#dcfce7':'#4e3c6b'} stroke="#2a1e47" strokeWidth="1.5"/>
    {open
      ?<><rect x={x} y="46" width="12" height="26" rx="3" fill="#22c55e" stroke="#14532d" strokeWidth="1.5"/>
        <text x={x+6} y="41" fontSize="12" fill="#14532d">{id} OPEN</text></>
      :<><path d={`M${x} 82l12 12m-12 16l12 12m-12 16l12 12m-12 16l12 12`} stroke="#ffd166" strokeWidth="2.5"/>
        <text x={x+6} y="68" fontSize="12" fill="#39235e">{id} {match?'=':'≠'}</text></>}
  </g>;
}

export function LockBoard({visual:v,interactive,revealed}:{visual:LockVisual;interactive:boolean;revealed:boolean}){
  const init=():State=>({pos:v.startPos,chamber:v.startLevel,gateA:!!v.gateA,gateB:!!v.gateB,water:0,moves:0});
  const [st,setSt]=useState<State>(init);
  const live=interactive&&!revealed;
  const pos:LockZone=revealed?v.goal:live?st.pos:v.startPos;
  const chamber=revealed?(v.goal==='left'?v.left:v.right):live?st.chamber:v.startLevel;
  const gateA=revealed?v.goal==='left':live?st.gateA:!!v.gateA;
  const gateB=revealed?v.goal==='right':live?st.gateB:!!v.gateB;
  const water=revealed?v.bestWater:live?st.water:0;
  const moves=live?st.moves:0;
  const done=pos===v.goal;

  const sailNext:LockZone|null=
    pos==='left'&&gateA?'lock':pos==='lock'&&gateA?'left':
    pos==='lock'&&gateB?'right':pos==='right'&&gateB?'lock':null;
  const sailDir=sailNext==='right'||(pos==='left'&&sailNext==='lock')?'→':
    sailNext==='left'||(pos==='right'&&sailNext==='lock')?'←':v.goal==='right'?'→':'←';
  const boatY=waterY(pos==='left'?v.left:pos==='right'?v.right:chamber);
  const needLvl=pos==='left'?v.left:pos==='right'?v.right:v[v.goal];
  const stranded=(v.fault==='noDrain'&&chamber>needLvl)||(v.fault==='noFill'&&chamber<needLvl);

  const status=done
    ?`Docked at ${v.goal==='right'?'Right':'Left'}! ${water} water steps · ${moves} moves`
    :`Lock L${chamber} · Water ${water} · Moves ${moves}${
      stranded?' · Overshot — Reset':
      gateA||gateB?(sailNext&&(sailNext==='lock'||sailNext===v.goal)?' · Path open':` · Gate ${gateA?'A':'B'} is open`):
      v.fault==='noDrain'?' · Drain jammed':v.fault==='noFill'?' · Fill offline':''}`;

  const aria=`Canal lock. Boat at ${pos}, goal ${v.goal}. Left L${v.left}, lock L${chamber}, right L${v.right}. Gate A ${gateA?'open':'shut'}, Gate B ${gateB?'open':'shut'}. ${revealed?`Solved in ${v.bestWater} water steps.`:`${water} water steps, ${moves} moves.`}`;

  const act=(patch:Partial<State>,w=0)=>setSt(s=>({...s,...patch,water:s.water+w,moves:s.moves+1}));
  const goalX=v.goal==='left'?26:334;

  return <section className="jr-trip jr-locks" aria-label="Canal lock">
    <svg viewBox="0 0 360 196" role="img" aria-label={aria} textAnchor="middle" fontWeight="800">
      <rect width="360" height="196" rx="16" fill="#e6f5ff"/>
      <path d="M0 176H360V196H0Z" fill="#594775"/>
      <text x="180" y="17" fontSize="16" fill="#2b2050">{revealed?'Docked · '+water+' water steps':'Left L'+v.left+' · Lock L'+chamber+' · Right L'+v.right}</text>
      {v.fault&&<text x="180" y="31" fontSize="10" fill="#9a2121">⚠ {v.fault==='noDrain'?'Drain jammed':'Fill offline'}</text>}
      {([['left',12,v.left],['lock',128,chamber],['right',244,v.right]] as const).map(([z,x,lvl])=>{
        const wy=waterY(lvl);
        return <g key={z}>
          <rect x={x} y={wy} width="104" height={176-wy} fill={z==='lock'?'#38bdf8':'#60a5fa'} stroke="#1d4ed8" strokeWidth="1.5"/>
          <path d={`M${x} ${wy}q13 -4 26 0t26 0t26 0t26 0`} fill="none" stroke="#0c4a6e" strokeWidth="2.2"/>
          <rect x={x+37} y="157" width="30" height="15" rx="5" fill="#fff" fillOpacity=".9" stroke="#1e3a8a" strokeWidth="1"/>
          <text x={x+52} y="168" fontSize="13" fill="#1e3a8a">L{lvl}</text>
        </g>;
      })}
      {[1,2,3,4].map(l=><g key={l}>
        <line x1="128" y1={waterY(l)} x2="136" y2={waterY(l)} stroke="#1e293b" strokeWidth="1.5"/>
        <text x="142" y={waterY(l)+3} fontSize="11" fill="#1e293b">{l}</text>
      </g>)}
      <Gate x={116} open={gateA} id="A" match={chamber===v.left}/>
      <Gate x={232} open={gateB} id="B" match={chamber===v.right}/>
      <g transform={`translate(${goalX} ${waterY(v[v.goal])-26})`}>
        <line y1="0" y2="26" stroke="#2b2050" strokeWidth="2.5"/>
        <path d="M0 0h22l-5 6l5 6H0Z" transform={v.goal==='right'?'scale(-1 1)':undefined} fill={done?'#22c55e':'#fbbf24'} stroke="#2b2050" strokeWidth="1.5"/>
        <text y="-4" fontSize="12" fill="#2b2050">{done?'✓':'GOAL'}</text>
      </g>
      <g transform={`translate(${ZONE_X[pos]} ${boatY})`}>
        <path d="M-24 -2H24L17 10H-17Z" fill="#ff7847" stroke="#2b2050" strokeWidth="2"/>
        <rect x="-11" y="-13" width="22" height="11" rx="3" fill="#ffe066" stroke="#2b2050" strokeWidth="1.8"/>
        <text y="-4" fontSize="12" fill="#2b2050">{v.goal==='right'?'→':'←'}</text>
      </g>
    </svg>
    {live&&<>
      <output>{status}</output>
      <div>
        <button type="button" disabled={done||gateA||gateB||chamber>=4||v.fault==='noFill'} onClick={()=>act({chamber:chamber+1},1)}>{v.fault==='noFill'?'Fill ✕':'Fill +'}</button>
        <button type="button" disabled={done||gateA||gateB||chamber<=1||v.fault==='noDrain'} onClick={()=>act({chamber:chamber-1},1)}>{v.fault==='noDrain'?'Drain ✕':'Drain −'}</button>
        <button type="button" disabled={done||(!gateA&&(gateB||chamber!==v.left))} onClick={()=>act({gateA:!gateA})}>{gateA?'Shut A':'Open A'}</button>
        <button type="button" disabled={done||(!gateB&&(gateA||chamber!==v.right))} onClick={()=>act({gateB:!gateB})}>{gateB?'Shut B':'Open B'}</button>
        <button type="button" disabled={done||!sailNext} onClick={()=>sailNext&&act({pos:sailNext})}>Sail {sailDir}</button>
        <button type="button" onClick={()=>setSt(init())}>Reset</button>
      </div>
    </>}
  </section>;
}
