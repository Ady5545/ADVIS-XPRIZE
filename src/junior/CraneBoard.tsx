import {useState} from 'react';
import type {CraneCrate,CraneVisual,CratePos} from './cranes.mts';

const H_NAME=['Low','Mid','High'];
const nextH=(h:0|1|2,d:-1|0|1):0|1|2=>d===0?h:d>0?(h===0?1:2):(h===2?1:0);
const CRATE_BG=['#e68a2e','#2f855a'];
const initPos=(v:CraneVisual):CratePos[]=>v.crates.map(c=>c.held?'hook':c.from);

function WoodCrate({c,idx,x,y,done}:{c:CraneCrate;idx:number;x:number;y:number;done?:boolean}){
  return <g transform={`translate(${x-16} ${y})`}>
    <rect width="32" height="24" rx="4" fill={CRATE_BG[idx%2]} stroke="#39235e" strokeWidth="1.8"/>
    <path d="M3 4H29M3 20H29M4 4L28 20M28 4L4 20" stroke="#7c2d12" strokeWidth="1.2" opacity=".45"/>
    <rect x="4" y="6" width="24" height="12" rx="3" fill="#fff8e7" fillOpacity=".9"/>
    <text x="16" y="15.5" fontSize="10.5" fill="#39235e">{done?`${c.id}✓`:`${c.id}→${c.to}`}</text>
  </g>;
}

export function CraneBoard({visual:v,interactive,revealed}:{visual:CraneVisual;interactive:boolean;revealed:boolean}){
  const [st,setSt]=useState(()=>({v,x:v.startX,h:v.startH,pos:initPos(v),moves:0}));
  if(st.v!==v)setSt({v,x:v.startX,h:v.startH,pos:initPos(v),moves:0});

  const live=interactive&&!revealed;
  const x=revealed?v.endX:live?st.x:v.startX;
  const h=revealed?v.endH:live?st.h:v.startH;
  const pos:readonly CratePos[]=revealed?v.crates.map(c=>c.to):live?st.pos:initPos(v);
  const moves=revealed?v.bestMoves:live?st.moves:0;

  const heldIdx=pos.findIndex(p=>p==='hook');
  const waitIdx=pos.findIndex((p,i)=>p===x&&p!==v.crates[i].to);
  const floorBusy=pos.some(p=>p===x);
  const doneCount=pos.filter((p,i)=>p===v.crates[i].to).length;
  const allDone=doneCount===v.crates.length;

  const canLeft=!allDone&&x>1&&h>=Math.max(1,v.obs[x-2]??0);
  const canRight=!allDone&&x<v.cols&&h>=Math.max(1,v.obs[x]??0);
  const canUp=!allDone&&h<2;
  const canDown=!allDone&&h>(v.obs[x-1]??0)&&!(h===1&&heldIdx>=0&&floorBusy);
  const canGrab=!allDone&&heldIdx<0&&h===0&&waitIdx>=0;
  const canDrop=!allDone&&heldIdx>=0&&h===0&&(v.obs[x-1]??0)===0&&!floorBusy;

  const gap=v.cols===4?72:60;
  const bayX=(b:number)=>180+(b-(v.cols+1)/2)*gap;
  const tx=bayX(x),hookY=134-h*34;
  const status=allDone
    ?`All delivered in ${moves} ${moves===1?'move':'moves'}!`
    :`Bay ${x} · ${H_NAME[h]}${heldIdx>=0?` · Holding ${v.crates[heldIdx].id}`:''} · Moves ${moves}`;
  const manifest=v.crates.map((c,i)=>
    `${c.id} ${pos[i]==='hook'?'on hook':pos[i]===c.to?`at bay ${c.to}`:`waiting at bay ${pos[i]}`} to bay ${c.to}`).join('. ');
  const aria=`Gantry crane, ${v.cols} bays. Trolley at bay ${x}, hook ${H_NAME[h]}, ${doneCount} of ${v.crates.length} delivered, ${moves} moves. ${manifest}.${revealed?' Solved.':''}`;

  const move=(dx:number,dh:-1|0|1)=>setSt(s=>({...s,x:s.x+dx,h:nextH(s.h,dh),moves:s.moves+1}));
  const setCrate=(idx:number,next:CratePos)=>setSt(s=>({...s,pos:s.pos.map((p,i)=>i===idx?next:p)}));
  const reset=()=>setSt({v,x:v.startX,h:v.startH,pos:initPos(v),moves:0});

  return <section className="jr-trip jr-cranes" aria-label="Gantry crane">
    <svg viewBox="0 0 360 192" role="img" aria-label={aria} textAnchor="middle" fontWeight="800">
      <rect width="360" height="192" rx="16" fill="#eaf4ff"/>
      <text x="180" y="16.5" fontSize="12.5" fill="#39235e">
        {revealed?`Solved · ${v.bestMoves} moves`:`${v.cols} bays · Hook ${H_NAME[h]} · ${doneCount}/${v.crates.length} delivered`}
      </text>
      <rect y="158" width="360" height="34" fill="#d8c3a5"/>
      <line x1="0" y1="158" x2="360" y2="158" stroke="#39235e" strokeWidth="2"/>
      {[124,90].map(y=><line key={y} x1="30" y1={y} x2="330" y2={y} stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 4"/>)}
      <path d="M22 158L28 32H38L34 158ZM326 158L322 32H332L338 158Z" fill="#fbbf24" stroke="#39235e" strokeWidth="2"/>
      <rect x="20" y="25" width="320" height="9" rx="4" fill="#f59e0b" stroke="#39235e" strokeWidth="2"/>
      {Array.from({length:v.cols},(_,i)=>{
        const b=i+1,bx=bayX(b),obs=v.obs[i]??0,here=b===x;
        return <g key={b}>
          <rect x={bx-13} y="164" width="26" height="20" rx="6" fill={here?'#ffd66b':'#fff'} stroke="#39235e" strokeWidth="1.6"/>
          <text x={bx} y="178" fontSize="12.5" fill="#39235e">{b}</text>
          {obs===1&&<g transform={`translate(${bx-17} 128)`}>
            <rect width="34" height="30" rx="4" fill="#fb7185" stroke="#39235e" strokeWidth="1.8"/>
            <path d="M4 10H30M4 20H30" stroke="#fff" strokeWidth="3.5" strokeDasharray="6 4"/>
          </g>}
          {obs===2&&<g transform={`translate(${bx-17} 94)`}>
            <rect width="34" height="64" rx="4" fill="#0ea5e9" stroke="#39235e" strokeWidth="1.8"/>
            <path d="M3 16H31M3 32H31M3 48H31M4 4L30 30M30 4L4 30M4 34L30 60M30 34L4 60" stroke="#bae6fd" strokeWidth="1.4"/>
          </g>}
        </g>;
      })}
      {v.crates.map((c,i)=>pos[i]===c.to
        ?<WoodCrate key={c.id} c={c} idx={i} x={bayX(c.to)} y={134} done/>
        :<g key={c.id} transform={`translate(${bayX(c.to)-16} 134)`}>
          <rect width="32" height="24" rx="4" fill="#fff" fillOpacity=".65" stroke={CRATE_BG[i%2]} strokeWidth="2" strokeDasharray="4 2"/>
          <text x="16" y="15.5" fontSize="10.5" fill={CRATE_BG[i%2]}>{c.id}</text>
        </g>)}
      {v.crates.map((c,i)=>{const p=pos[i];return typeof p==='number'&&p!==c.to
        ?<WoodCrate key={c.id} c={c} idx={i} x={bayX(p)} y={134}/>:null;})}
      <line x1={tx} y1="34" x2={tx} y2={hookY-8} stroke="#39235e" strokeWidth="2.4"/>
      <rect x={tx-16} y="19" width="32" height="12" rx="4" fill="#ef4444" stroke="#39235e" strokeWidth="2"/>
      <circle cx={tx-9} cy="25" r="2.6" fill="#fff" stroke="#39235e" strokeWidth="1.2"/>
      <circle cx={tx+9} cy="25" r="2.6" fill="#fff" stroke="#39235e" strokeWidth="1.2"/>
      <path d={`M${tx} ${hookY-8}v5a4 4 0 1 1-4 4`} fill="none" stroke="#39235e" strokeWidth="2.5" strokeLinecap="round"/>
      {heldIdx>=0&&<WoodCrate c={v.crates[heldIdx]} idx={heldIdx} x={tx} y={hookY}/>}
    </svg>
    {live&&<>
      <output>{status}</output>
      <div>
        <button type="button" disabled={!canLeft} onClick={()=>move(-1,0)}>Left</button>
        <button type="button" disabled={!canRight} onClick={()=>move(1,0)}>Right</button>
        <button type="button" disabled={!canUp} onClick={()=>move(0,1)}>Up</button>
        <button type="button" disabled={!canDown} onClick={()=>move(0,-1)}>Down</button>
        <button type="button" disabled={!canGrab} onClick={()=>setCrate(waitIdx,'hook')}>Grab</button>
        <button type="button" disabled={!canDrop} onClick={()=>setCrate(heldIdx,x)}>Drop</button>
        <button type="button" onClick={reset}>Reset</button>
      </div>
    </>}
  </section>;
}
