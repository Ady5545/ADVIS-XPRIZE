import {useState} from 'react';
import {SURFACES,rollDistance,type RampSetup,type RampVisual} from './ramps.mts';

function Lane({s,y,bh,rolled,car,tag,target,wall,ruler}:{s:RampSetup;y:number;bh:number;rolled:boolean;car:string;tag?:string;target?:readonly [number,number];wall?:number;ruler?:boolean}){
  const h=s.height*bh,yTop=y-h,surf=SURFACES.find(x=>x.id===s.surface)!,{dist,crashed}=rollDistance(s,wall);
  const t=s.start==='mid'?0.52:0.18,cx=rolled?112+dist*22:24+88*t,cy=rolled?y:yTop+h*t;
  const rot=rolled?0:Math.atan2(h,88)*180/Math.PI;
  return <g>
    {tag&&<text x="11" y={y-8} fontSize="17" fill="#432874">{tag}</text>}
    {Array.from({length:s.height},(_,i)=><rect key={i} x="22" y={y-(i+1)*bh} width="22" height={bh-1} rx="2" fill="#e6aa5c" stroke="#7d4a18" strokeWidth="1.2"/>)}
    <line x1="22" y1={yTop} x2="112" y2={y} stroke="#a66932" strokeWidth="5" strokeLinecap="round"/>
    <circle cx="68" cy={(yTop+y)/2} r="2.2" fill="#6b4018"/>
    <rect x="112" y={y} width="224" height="9" rx="2" fill={surf.fill} stroke={surf.stripe} strokeWidth="1.4"/>
    {s.surface==='tile'&&<path d={[0,1,2,3,4,5,6,7,8,9].map(i=>`M${134+i*22} ${y}v9`).join('')} stroke={surf.stripe} strokeWidth="1"/>}
    {s.surface==='wood'&&<line x1="116" y1={y+4.5} x2="332" y2={y+4.5} stroke={surf.stripe} strokeWidth="1" strokeDasharray="16 8"/>}
    {s.surface==='rug'&&<line x1="114" y1={y} x2="334" y2={y} stroke={surf.stripe} strokeWidth="2.5" strokeDasharray="3 3"/>}
    {target&&<rect x={112+(target[0]-0.4)*22} y={y-4} width={(target[1]-target[0]+0.8)*22} height="13" rx="3" fill="#22c55e" fillOpacity=".28" stroke="#15803d" strokeWidth="1.5" strokeDasharray="3 2"/>}
    {wall!==undefined&&<rect x={112+wall*22-4} y={y-16} width="8" height="16" rx="2" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.3"/>}
    {rolled&&<path d={`M${cx-35} ${cy-9}h9M${cx-32} ${cy-5}h6`} stroke="#7c5fb5" strokeWidth="1.6" strokeLinecap="round"/>}
    {rolled&&crashed&&<text x={cx+13} y={cy-13} fontSize="12" fill="#b91c1c">!</text>}
    <g transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${tag?1.3:1.6})`}>
      <path d="M-13 -4H13L9 -12H-6Z" fill={car} stroke="#361c54" strokeWidth="1.4"/>
      <path d="M-4 -10H7L9 -5H-5Z" fill="#d9f4ff"/>
      <circle cx="-7" cy="-3" r="3.4" fill="#2d2044"/><circle cx="7" cy="-3" r="3.4" fill="#2d2044"/>
    </g>
    {ruler&&[0,2,4,6,8,10].map(m=><text key={m} x={112+m*22} y={y+25} fontSize="14" fill="#52377d">{m}m</text>)}
  </g>;
}

export function RampBoard({visual:v,interactive,revealed}:{visual:RampVisual;interactive:boolean;revealed:boolean}){

  const [setup,setSetup]=useState(v.initial);
  const [rolled,setRolled]=useState(!!v.startRolled);
  const live=interactive&&!revealed;
  const active=revealed?v.solution:live?setup:v.initial;
  const showRoll=revealed||(live?rolled:!!v.startRolled);
  const {dist,crashed}=rollDistance(active,v.wall);
  const surfLabel=SURFACES.find(x=>x.id===active.surface)!.label;
  const inTarget=v.target&&dist>=v.target[0]&&dist<=v.target[1]&&!crashed;
  const status=v.compare
    ?showRoll
      ?`Lane A rolled ${rollDistance(v.compare,v.wall).dist} m · Lane B rolled ${dist} m`
      :`A: ${v.compare.height} blk, ${v.compare.surface}, ${v.compare.start} · Tune B & roll`
    :showRoll
      ?crashed?`Hit bumper at ${dist} m!`:inTarget?`${dist} m · Inside target!`:`Rolled ${dist} m (${active.height} ${active.height===1?'block':'blocks'}, ${surfLabel})`
      :`${active.height} ${active.height===1?'block':'blocks'} · ${surfLabel} · Press Roll car`;
  const tune=(next:RampSetup)=>{setSetup(next);setRolled(false);};
  const maxB=v.maxBlocks??3;
  return <section className="jr-trip jr-ramps" aria-label="Ramp lab">
    <strong>Toy track model</strong>
    <svg viewBox="0 0 360 180" role="img" aria-label={live||revealed?status:`Ramp track. ${v.label}`} textAnchor="middle" fontWeight="800">
      <rect width="360" height="180" rx="16" fill="#f7f4ff"/>
      <text x="180" y="16" fontSize="15" fill="#432874">{v.label}</text>
      {v.compare
        ?<><Lane s={v.compare} y={76} bh={11} rolled={showRoll} car="#3b82f6" tag="A" wall={v.wall}/><Lane s={active} y={148} bh={11} rolled={showRoll} car="#ff5a5f" tag="B" target={v.target} wall={v.wall} ruler/></>
        :<Lane s={active} y={148} bh={22} rolled={showRoll} car="#ff5a5f" target={v.target} wall={v.wall} ruler/>}
    </svg>
    {live&&<>
      <output>{status}</output>
      <div>
        {v.controls.includes('height')&&<>
          <button disabled={setup.height<=1} onClick={()=>tune({...setup,height:setup.height===3?2:1})}>− Block</button>
          <button disabled={setup.height>=maxB} onClick={()=>tune({...setup,height:setup.height===1?2:3})}>+ Block</button>
        </>}
        {v.controls.includes('surface')&&SURFACES.map(s=>
          <button key={s.id} aria-pressed={setup.surface===s.id} disabled={v.banned===s.id} onClick={()=>tune({...setup,surface:s.id})}>{s.label}</button>)}
        {v.controls.includes('start')&&<>
          <button aria-pressed={setup.start==='top'} onClick={()=>tune({...setup,start:'top'})}>Top start</button>
          <button aria-pressed={setup.start==='mid'} onClick={()=>tune({...setup,start:'mid'})}>Mid start</button>
        </>}
        <button aria-pressed={rolled} onClick={()=>setRolled(true)}>{v.compare?'Roll cars':'Roll car'}</button>
        <button onClick={()=>{setSetup(v.initial);setRolled(!!v.startRolled);}}>Reset</button>
      </div>
    </>}
  </section>;
}
