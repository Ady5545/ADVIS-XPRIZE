import {useState} from 'react';
import {evapLoss,type DishSetup,type StateVisual} from './states.mts';

function IceCube({x,y,s=40}:{x:number;y:number;s?:number}){
  const h=s/2;
  return <g transform={`translate(${x} ${y})`}>
    <rect x={-h} y={-h} width={s} height={s} rx="6" fill="#bceeff" stroke="#2c6fa8" strokeWidth="2.4"/>
    <path d={`M${-h+6} ${-h+9}L${-h+14} ${-h+5}M${-h+7} ${-h+18}L${-h+18} ${-h+8}`} stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
  </g>;
}

function Dish({d,x,tag,waited}:{d:DishSetup;x:number;tag:string;waited:boolean}){
  const left=waited?3-evapLoss(d):3,w=d.shape==='wide'?98:44,h=d.shape==='wide'?28:58,y0=138-h,fillH=Math.round((h-8)*left/3);
  return <g>
    {d.place==='sun'?<g transform={`translate(${x} 44)`}><circle r="13" fill="#ffd23f" stroke="#d97706" strokeWidth="2"/>{[0,60,120,180,240,300].map(a=><path key={a} d="M0 -18V-23" stroke="#d97706" strokeWidth="2.4" strokeLinecap="round" transform={`rotate(${a})`}/>)}</g>:<path d={`M${x-42} 52Q${x} 30 ${x+42} 52Z`} fill="#94a3b8" stroke="#475569" strokeWidth="2"/>}
    <path d={`M${x-w/2} ${y0}V138H${x+w/2}V${y0}`} fill="#fff" stroke="#31517d" strokeWidth="3" strokeLinejoin="round"/>
    {fillH>0&&<rect x={x-w/2+3} y={136-fillH} width={w-6} height={fillH} rx="2" fill="#38bdf8"/>}
    {waited&&left<3&&[0,1].map(i=><path key={i} d={`M${x-10+i*20} ${y0-6}q-4-7 0-14`} fill="none" stroke="#0284c7" strokeWidth="2" strokeDasharray="3 2"/>)}
    <text x={x} y="158" fontSize="13" fill="#39235e">{tag}: {d.shape==='wide'?'Wide':'Narrow'} · {d.place==='sun'?'Sunny':'Shade'}</text>
  </g>;
}

const btn=(label:string,pressed:boolean,onClick:()=>void)=><button type="button" key={label} aria-pressed={pressed} onClick={onClick}>{label}</button>;

export function StateBoard({visual:v,interactive,revealed}:{visual:StateVisual;interactive:boolean;revealed:boolean}){
  const [ice,setIce]=useState(v.mode==='ice'?v.initial:{matter:'ice' as const,tilted:false});
  const [shape,setShape]=useState(v.mode==='shape'?v.initial:{vessel:'cup' as const,matter:'liquid' as const});
  const [cycle,setCycle]=useState<'cold'|'warm'>(v.mode==='cycle'?v.initial:'cold');
  const [air,setAir]=useState(v.mode==='air'?v.initial:false);
  const [fairB,setFairB]=useState(v.mode==='fair'?v.initial:{shape:'narrow' as const,place:'sun' as const});
  const [waited,setWaited]=useState(false);

  const live=interactive&&!revealed;
  const reset=()=>{
    if(v.mode==='ice')setIce(v.initial);
    if(v.mode==='shape')setShape(v.initial);
    if(v.mode==='cycle')setCycle(v.initial);
    if(v.mode==='air')setAir(v.initial);
    if(v.mode==='fair'){setFairB(v.initial);setWaited(false);}
  };

  let status='',aria='Water states lab',bg='#eef9ff',scene=<></>;
  if(v.mode==='ice'){
    const s=revealed?v.solution:live?ice:v.initial;
    status=(s.matter==='ice'?'Solid ice holds its cube shape':'Liquid water spreads flat')+(s.tilted?' · tray tilted':' · tray flat');
    aria=live||revealed?status:'Tray with '+(v.initial.matter==='ice'?'solid ice cube':'liquid water puddle');
    scene=<>
      <rect y="138" width="360" height="42" fill="#d7ebf7"/>
      <text x="180" y="24" fontSize="14" fill="#23456b">{s.matter==='ice'?'Solid ice':'Liquid water'}</text>
      <g transform={`rotate(${s.tilted?11:0} 180 124)`}>
        <path d="M74 106H286L275 132H85Z" fill="#ffe099" stroke="#7c5124" strokeWidth="3" strokeLinejoin="round"/>
        {s.matter==='ice'?<IceCube x={s.tilted?196:180} y={92} s={42}/>:<path d={s.tilted?'M156 129Q216 112 272 110L269 129Z':'M92 118Q180 113 268 118L265 129H95Z'} fill="#38bdf8" stroke="#0369a1" strokeWidth="2"/>}
      </g>
    </>;
  }else if(v.mode==='shape'){
    const s=revealed?v.solution:live?shape:v.initial,vName=s.vessel==='bowl'?'wide bowl':s.vessel==='jar'?'tall jar':'cup';
    bg='#f5f0ff';
    status=(s.matter==='ice'?'Solid ice keeps cube shape in ':'Liquid water takes shape of ')+vName+' (same amount)';
    aria=live||revealed?status:'Container lab with '+vName;
    const path=s.vessel==='bowl'?'M78 92Q84 148 180 148Q276 148 282 92Z':s.vessel==='jar'?'M152 40H208V148H152Z':'M136 62H224L214 148H146Z';
    const liq=s.vessel==='bowl'?'M96 120Q180 125 264 120Q252 146 180 146Q108 146 96 120Z':s.vessel==='jar'?'M155 62H205V145H155Z':'M142 96H218L211 145H149Z';
    scene=<>
      <rect y="148" width="360" height="32" fill="#dfd5f7"/><text x="180" y="24" fontSize="14" fill="#39235e">Same amount · {vName}</text>
      <path d={path} fill="#fff" stroke="#31517d" strokeWidth="3.5" strokeLinejoin="round"/>
      {s.matter==='liquid'?<path d={liq} fill="#38bdf8" stroke="#0369a1" strokeWidth="2"/>:<IceCube x={180} y={123} s={42}/>}
    </>;
  }else if(v.mode==='cycle'){
    const s=revealed?v.solution:live?cycle:v.initial;
    bg=s==='cold'?'#e0f4ff':'#fff5d6';
    status=s==='cold'?'Cooled in freezer → Solid ice':'Warmed in room → Liquid water';
    aria=live||revealed?status:'Reversible cycle station';
    scene=<>
      <text x="180" y="24" fontSize="14" fill="#39235e">Water in a tray</text>
      <rect x="34" y="46" width="18" height="92" rx="9" fill="#fff" stroke="#475569" strokeWidth="2.5"/>
      <rect x="38" y={s==='cold'?102:62} width="10" height={s==='cold'?32:72} rx="5" fill={s==='cold'?'#38bdf8':'#f59e0b'}/>
      <path d="M100 120H260L250 142H110Z" fill="#e2e8f0" stroke="#475569" strokeWidth="3" strokeLinejoin="round"/>
      {s==='cold'?<IceCube x={180} y={102} s={42}/>:<path d="M112 128Q180 121 248 128L244 139H116Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="2"/>}
      <text x="180" y="164" fontSize="13" fill="#39235e">{s==='cold'?'Cold freezer · Solid ice':'Warm room · Liquid water'}</text>
    </>;
  }else if(v.mode==='air'){
    const on=revealed?v.solution:live?air:v.initial;
    status=v.scene==='puddle'?(on?'Sun warmed puddle → evaporated into invisible vapour':'Wet puddle on stone')
      :(on?`Sealed chilled ${v.scene} → outside droplets condensed from air`:`Sealed room-warm ${v.scene} → outside stays dry`);
    aria=live||revealed?status:'Water and air experiment';
    scene=v.scene==='puddle'?<>
      <circle cx="304" cy="42" r="20" fill="#ffd23f" stroke="#d97706" strokeWidth="2.5"/>
      <rect x="52" y="126" width="256" height="24" rx="8" fill="#cbd5e1" stroke="#64748b" strokeWidth="2.5"/>
      {on?<>{[136,180,224].map(x=><path key={x} d={`M${x} 118q-6-16 0-32t0-24M${x-5} 68l5-8 5 8`} fill="none" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="4 3"/>)}<text x="180" y="34" fontSize="13" fill="#0369a1">Invisible vapour in air</text></>
        :<ellipse cx="180" cy="126" rx="76" ry="12" fill="#38bdf8" stroke="#0369a1" strokeWidth="2"/>}
    </>:<>
      <rect y="146" width="360" height="34" fill="#d7ebf7"/><rect x="148" y="36" width="64" height="14" rx="4" fill="#64748b"/>
      <rect x="134" y="50" width="92" height="96" rx={v.scene==='bottle'?18:8} fill={on?'#bae6fd':'#fff7ed'} stroke="#31517d" strokeWidth="3"/>
      {on&&<>{v.scene==='glass'&&<IceCube x={180} y={108} s={32}/>}{[[130,72],[130,104],[130,130],[230,74],[230,106],[230,130],[162,92],[198,118]].map(([dx,dy],i)=><circle key={i} cx={dx} cy={dy} r="4.5" fill="#0284c7" stroke="#fff" strokeWidth="1.2"/>)}</>}
      <text x="180" y="24" fontSize="14" fill="#23456b">{on?'Chilled · drops outside':'Room-warm · dry outside'}</text>
    </>;
  }else{
    const b=revealed?v.solution:live?fairB:v.initial,run=revealed||(live&&waited);
    const diff=(v.a.shape!==b.shape?1:0)+(v.a.place!==b.place?1:0),lossA=evapLoss(v.a),lossB=evapLoss(b);
    status=!run?'Adjust dish B, then wait and compare.'
      :diff>1?'Unfair test: both width & sun changed':lossB>lossA?'Dish B dried faster!':lossB<lossA?'Dish A dried faster!':'Both dried at the same pace';
    aria='A: '+v.a.shape+' in '+v.a.place+'. B: '+b.shape+' in '+b.place+'. '+(live||revealed?status:'');
    scene=<>
      <rect y="138" width="360" height="42" fill="#d7ebf7"/>
      <text x="180" y="20" fontSize="13" fill="#23456b">Equal starting amounts{run?(lossB>lossA?' · B dried faster':lossB<lossA?' · A dried faster':' · Equal'):''}</text>
      <Dish d={v.a} x={96} tag="A" waited={run}/><Dish d={b} x={264} tag="B" waited={run}/>
    </>;
  }

  return <section className="jr-trip jr-states" aria-label="Water states lab">
    <svg viewBox="0 0 360 180" role="img" aria-label={aria} textAnchor="middle" fontWeight="800"><rect width="360" height="180" rx="16" fill={bg}/>{scene}</svg>
    {live&&<><output>{status}</output><div>
      {v.mode==='ice'&&<>{btn('Solid ice',ice.matter==='ice',()=>setIce({...ice,matter:'ice'}))}{btn('Liquid water',ice.matter==='liquid',()=>setIce({...ice,matter:'liquid'}))}{btn('Tilt tray',ice.tilted,()=>setIce({...ice,tilted:!ice.tilted}))}</>}
      {v.mode==='shape'&&<>{(['cup','bowl','jar'] as const).map(vessel=>btn(vessel==='bowl'?'Wide bowl':vessel==='jar'?'Tall jar':'Cup',shape.vessel===vessel,()=>setShape({...shape,vessel})))}{v.allowMatter&&<>{btn('Ice cube',shape.matter==='ice',()=>setShape({...shape,matter:'ice'}))}{btn('Liquid water',shape.matter==='liquid',()=>setShape({...shape,matter:'liquid'}))}</>}</>}
      {v.mode==='cycle'&&<>{btn('Cool (freezer)',cycle==='cold',()=>setCycle('cold'))}{btn('Warm (room)',cycle==='warm',()=>setCycle('warm'))}</>}
      {v.mode==='air'&&<>{btn(v.scene==='puddle'?'Start puddle':'Room-warm',!air,()=>setAir(false))}{btn(v.scene==='puddle'?'Wait in sun':v.scene==='bottle'?'Chilled':'Chilled jar',air,()=>setAir(true))}</>}
      {v.mode==='fair'&&<>{btn('Narrow cup',fairB.shape==='narrow',()=>{setFairB({...fairB,shape:'narrow'});setWaited(false);})}{btn('Wide plate',fairB.shape==='wide',()=>{setFairB({...fairB,shape:'wide'});setWaited(false);})}{btn('Shade',fairB.place==='shade',()=>{setFairB({...fairB,place:'shade'});setWaited(false);})}{btn('Sunny',fairB.place==='sun',()=>{setFairB({...fairB,place:'sun'});setWaited(false);})}{btn('Wait & compare',waited,()=>setWaited(true))}</>}
      <button type="button" onClick={reset}>Reset</button>
    </div></>}
  </section>;
}
