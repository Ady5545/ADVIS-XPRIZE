import {useState} from 'react';
import {fairDiffs,windReach,type SailSize,type ShelterKind,type WindDir,type WindPower,type WindState,type WindVisual} from './wind.mts';

function WindLines({x,y,w,power,dir,arch}:{x:number;y:number;w:number;power:WindPower;dir:WindDir;arch?:boolean}){
  if(power==='calm'||dir==='calm')return null;
  const rows=power==='strong'?[0,16,32]:[6,24];
  return <g transform={dir==='left'?`translate(${2*x+w} 0) scale(-1 1)`:undefined} fill="none" stroke="#0284c7" strokeWidth="2.4" strokeLinecap="round">
    {rows.map(dy=>arch?<path key={dy} d={`M${x} ${y+dy}Q${x+w*.5} ${y-28+dy*.4} ${x+w} ${y-10+dy*.3}m-7-4 7 4-6 5`}/>:<path key={dy} d={`M${x} ${y+dy}Q${x+w*.5} ${y+dy-5} ${x+w} ${y+dy}a5 5 0 1 1-4-5`}/>)}
  </g>;
}

function Pinwheel({x,y,speed}:{x:number;y:number;speed:number}){
  return <g>
    <line x1={x} y1={y} x2={x} y2={y+46} stroke="#78350f" strokeWidth="3.5" strokeLinecap="round"/>
    {speed>0&&<circle cx={x} cy={y} r="23" fill="none" stroke="#0284c7" strokeWidth="1.8" strokeDasharray={speed===2?'10 5':'5 9'}/>}
    {speed===2&&<circle cx={x} cy={y} r="28" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="8 6"/>}
    <g transform={`translate(${x} ${y}) rotate(${speed*18})`}>
      {['#ff5a5f','#fbbf24','#10b981','#6366f1'].map((c,i)=><path key={i} d="M0 0L-6-17Q5-21 10-8Z" fill={c} stroke="#39235e" strokeWidth="1.2" transform={`rotate(${i*90})`}/>)}
      <circle r="3.5" fill="#fff" stroke="#39235e" strokeWidth="1.4"/>
    </g>
  </g>;
}

function Boat({x,y,sail,moving,scale=1}:{x:number;y:number;sail:SailSize;moving:boolean;scale?:number}){
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {moving&&<path d="M-34 8h13M-29 13h9" stroke="#e0f2fe" strokeWidth="2.2" strokeLinecap="round"/>}
    <line x1="0" y1="0" x2="0" y2="-36" stroke="#78350f" strokeWidth="2.8" strokeLinecap="round"/>
    {sail==='small'&&<path d="M1-34Q15-20 13-6H1Z" fill="#fb7185" stroke="#881337" strokeWidth="1.6"/>}
    {sail==='wide'&&<path d="M1-35Q30-21 26-5H1Z" fill="#f97316" stroke="#9a3412" strokeWidth="1.6"/>}
    <path d="M-24 0H24L17 11H-17Z" fill="#b45309" stroke="#78350f" strokeWidth="1.8" strokeLinejoin="round"/>
  </g>;
}

function Wall({x,y,kind,h=1}:{x:number;y:number;kind:ShelterKind;h?:number}){
  if(kind==='open')return null;
  if(kind==='low')return <rect x={x} y={y-24*h} width="16" height={24*h} rx="7" fill="#22c55e" stroke="#15803d" strokeWidth="2"/>;
  return <g><rect x={x} y={y-72*h} width="18" height={72*h} rx="3" fill="#c2410c" stroke="#7c2d12" strokeWidth="2"/><path d={`M${x+2} ${y-48*h}h14M${x+2} ${y-24*h}h14`} stroke="#fed7aa" strokeWidth="1.5"/></g>;
}

const btn=(label:string,on:boolean,click:()=>void)=><button type="button" key={label} aria-pressed={on} onClick={click}>{label}</button>;

function describe(v:WindVisual,a:WindState,showResult:boolean):[string,string]{
  if(v.mode==='sock')return a.dir==='calm'?['Calm air · sock hangs down','Calm air. Windsock hangs straight down and leaves rest still.']:a.dir==='right'?['Wind from left → points right','Wind blows from left. Windsock points right and leaves drift right.']:['← Wind from right · points left','Wind blows from right. Windsock points left and leaves drift left.'];
  if(v.mode==='push')return a.power==='calm'?['Calm air · cart stays at start','Calm air. Pinwheel is still and cart rests at start.']:a.power==='gentle'?['Gentle breeze · rolls to near mark','Gentle breeze. Pinwheel turns slowly and cart rolls to near mark.']:['Strong gust · spins fast to far mark','Strong gust. Pinwheel spins fast and cart rolls to far mark.'];
  if(v.mode==='sail')return a.sail==='none'?['No sail · bare mast barely drifts','Steady breeze with no sail. Boat stays near start.']:a.sail==='small'?['Small sail · catches some wind','Steady breeze with small sail. Boat glides partway across pond.']:['Wide sail · catches more wind','Steady breeze with wide sail. Boat glides far across pond.'];
  if(v.mode==='shelter')return a.shelter==='open'?['Open path · full breeze spins fast','Open path. Full breeze spins the pinwheel fast.']:a.shelter==='low'?['Low hedge · breeze passes over top','Low hedge blocks ground air; upper breeze turns pinwheel slowly.']:['Tall wall · calm shelter behind wall','Tall wall deflects wind upward. Pinwheel in shelter stays still.'];
  const d=fairDiffs(v.compare!,a),fair=d.length===0?'Same setup on both tracks':d.length===1?`Fair test · only ${d[0]} differs`:`Unfair · ${d.length} changes (${d.join(', ')})`;
  return [showResult?fair:'Compare tracks A and B',`Track A: ${v.compare!.sail} sail, ${v.compare!.power} wind, ${v.compare!.shelter}. Track B: ${a.sail} sail, ${a.power} wind, ${a.shelter}.${showResult?' '+fair:''}`];
}

export function WindBoard({visual:v,interactive,revealed}:{visual:WindVisual;interactive:boolean;revealed:boolean}){
  const [st,setSt]=useState(v.initial);
  const live=interactive&&!revealed,active:WindState=revealed?v.solution:live?st:v.initial,reach=windReach(v.mode,active);
  const [status,aria]=describe(v,active,live||revealed);
  return <section className="jr-trip jr-wind" aria-label="Wind lab">
    {v.mode==='fair'&&v.compare&&<strong> A · {v.compare.sail} sail · {v.compare.power} · {v.compare.shelter}<br/> B · {active.sail} sail · {active.power} · {active.shelter==='tall'?'wall':'open'}</strong>}
    <svg viewBox="0 0 360 184" role="img" aria-label={aria} textAnchor="middle" fontWeight="800" fontSize="13" fill="#283057">
      <rect width="360" height="184" rx="18" fill="#dcf2ff"/>
      <circle cx="326" cy="28" r="14" fill="#ffd94a" stroke="#f59e0b" strokeWidth="2"/>
      <path d="M44 34a11 11 0 0 1 20-4 9 9 0 0 1 15 7H40a7 7 0 0 1 4-3z" fill="#fff" opacity=".9"/>
      <text x="174" y="21" fontSize="13">{v.mode==='sail'?'Steady breeze →':v.mode==='fair'?'Wind tracks':status}</text>
      {v.mode==='sock'&&<>
        <path d="M0 140Q90 128 180 138T360 136V184H0Z" fill="#86efac"/>
        <WindLines x={active.dir==='left'?244:22} y={54} w={92} power={active.power} dir={active.dir}/>
        <line x1="180" y1="50" x2="180" y2="146" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round"/>
        <circle cx="180" cy="48" r="4" fill="#fbbf24" stroke="#78350f" strokeWidth="1.5"/>
        {active.dir==='calm'?<g stroke="#9a3412" strokeWidth="1.4"><path d="M180 56h10l-3 46h-8z" fill="#f97316"/><path d="M180 71h9l-1 14h-8z" fill="#fff"/></g>:
          <g transform={active.dir==='left'?'translate(360 0) scale(-1 1)':undefined} stroke="#9a3412" strokeWidth="1.4"><path d="M180 52l72 7v12l-72 7z" fill="#f97316"/><path d="M200 54l16 2v18l-16 1zM234 57l14 2v12l-14 1z" fill="#fff"/></g>}
        {(active.dir==='calm'?[[128,154,8],[162,158,-12],[228,152,15]]:active.dir==='right'?[[228,108,22],[268,94,35],[302,118,12]]:[[132,108,-22],[92,94,-35],[58,118,-12]]).map(([lx,ly,r],i)=>
          <ellipse key={i} cx={lx} cy={ly} rx="7" ry="4" fill="#f59e0b" stroke="#92400e" strokeWidth="1.2" transform={`rotate(${r} ${lx} ${ly})`}/>)}
      </>}
      {v.mode==='push'&&<>
        <rect y="138" width="360" height="46" fill="#86efac"/><rect x="52" y="138" width="276" height="11" rx="4" fill="#fde68a" stroke="#b45309" strokeWidth="1.5"/>
        {[[82,'Start'],[180,'Near'],[284,'Far']].map(([tx,t])=><text key={t} x={tx} y="166" fontSize="12">{t}</text>)}
        <WindLines x={18} y={52} w={84} power={active.power} dir="right"/><Pinwheel x={48} y={96} speed={reach}/>
        <g transform={`translate(${82+reach*101} 138)`}><path d="M-18-6h36l-4-9h-26z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.6"/><path d="M-2-15V-40L15-17Z" fill="#fde047" stroke="#a16207" strokeWidth="1.5"/><circle cx="-11" cy="-2" r="4.5" fill="#1e293b"/><circle cx="11" cy="-2" r="4.5" fill="#1e293b"/></g>
      </>}
      {v.mode==='sail'&&<>
        <rect y="122" width="360" height="62" fill="#38bdf8"/><path d="M24 148q18-6 36 0t36 0m130 10q18-6 36 0t36 0" fill="none" stroke="#bae6fd" strokeWidth="2"/>
        <WindLines x={18} y={48} w={86} power="gentle" dir="right"/><Boat x={72+reach*96} y={136} sail={active.sail} moving={reach>0}/>
        {[[72,'Start'],[168,'Partway'],[264,'Far']].map(([tx,t])=><text key={t} x={tx} y="172" fontSize="12" fill="#0c4a6e">{t}</text>)}
      </>}
      {v.mode==='shelter'&&<>
        <rect y="142" width="360" height="42" fill="#86efac"/>
        <WindLines x={16} y={62} w={active.shelter==='tall'?160:118} power="strong" dir="right" arch={active.shelter==='tall'}/>
        <Wall x={150} y={142} kind={active.shelter}/>
        {active.shelter==='tall'&&<><rect x="174" y="80" width="108" height="62" rx="10" fill="#e0f2fe" fillOpacity=".55" stroke="#0284c7" strokeDasharray="4 3"/><text x="228" y="73" fontSize="11" fill="#0369a1">Calm pocket</text></>}
        <Pinwheel x={228} y={102} speed={reach}/>
      </>}
      {v.mode==='fair'&&[v.compare!,active].map((stRow,row)=>{
        const y0=row?116:48,r=windReach('fair',stRow);
        return <g key={row}><rect x="28" y={y0+26} width="308" height="22" rx="6" fill="#38bdf8"/><text x="16" y={y0+41} fontSize="14">{row?'B':'A'}</text>
          <WindLines x={34} y={y0+4} w={54} power={stRow.power} dir="right"/><Wall x={100} y={y0+36} kind={stRow.shelter} h={0.62}/><Boat x={144+r*52} y={y0+30} sail={stRow.sail} moving={r>0} scale={0.72}/></g>;
      })}
    </svg>
    {live&&<><output>{status}</output><div>
      {v.mode==='sock'&&<>{btn('From left',st.dir==='right',()=>setSt({...st,dir:'right',power:'gentle'}))}{btn('Calm air',st.dir==='calm',()=>setSt({...st,dir:'calm',power:'calm'}))}{btn('From right',st.dir==='left',()=>setSt({...st,dir:'left',power:'gentle'}))}</>}
      {v.mode==='push'&&<>{btn('Calm',st.power==='calm',()=>setSt({...st,power:'calm'}))}{btn('Gentle breeze',st.power==='gentle',()=>setSt({...st,power:'gentle'}))}{btn('Strong gust',st.power==='strong',()=>setSt({...st,power:'strong'}))}</>}
      {v.mode==='sail'&&<>{btn('No sail',st.sail==='none',()=>setSt({...st,sail:'none'}))}{btn('Small sail',st.sail==='small',()=>setSt({...st,sail:'small'}))}{btn('Wide sail',st.sail==='wide',()=>setSt({...st,sail:'wide'}))}</>}
      {v.mode==='shelter'&&<>{btn('Open path',st.shelter==='open',()=>setSt({...st,shelter:'open'}))}{btn('Low hedge',st.shelter==='low',()=>setSt({...st,shelter:'low'}))}{btn('Tall wall',st.shelter==='tall',()=>setSt({...st,shelter:'tall'}))}</>}
      {v.mode==='fair'&&<>{btn('Small sail',st.sail==='small',()=>setSt({...st,sail:'small'}))}{btn('Wide sail',st.sail==='wide',()=>setSt({...st,sail:'wide'}))}{btn('Gentle',st.power==='gentle',()=>setSt({...st,power:'gentle'}))}{btn('Strong',st.power==='strong',()=>setSt({...st,power:'strong'}))}{btn('Open',st.shelter==='open',()=>setSt({...st,shelter:'open'}))}{btn('Wall',st.shelter==='tall',()=>setSt({...st,shelter:'tall'}))}</>}
      <button type="button" onClick={()=>setSt(v.initial)}>Reset</button>
    </div></>}
  </section>;
}
