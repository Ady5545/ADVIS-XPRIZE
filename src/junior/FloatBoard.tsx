import {useState} from 'react';
import type {FloatItemKind,FloatVisual} from './float.mts';

function Sample({id}:{id:FloatItemKind}){
  switch(id){
    case 'coin':return <><circle r="20" fill="#ffcd45"/><circle r="15" fill="none"/><path d="M-3 -5L2 -9V10" fill="none"/></>;
    case 'pebble':return <path d="M-24 10Q-15 -23 5 -18T24 11Q0 25 -24 10" fill="#9d91ad"/>;
    case 'clay-ball':return <circle r="20" fill="#f27a50"/>;
    case 'plastic-cap':return <path d="M-25 10V-8Q0 -16 25 -8V10Z" fill="#ff5a86"/>;
    case 'cork':return <><rect x="-16" y="-20" width="32" height="40" rx="5" fill="#e1a362"/><ellipse cy="-15" rx="16" ry="6" fill="#ffd58c"/></>;
    case 'metal-key':return <path d="M-10 4a10 10 0 1 1 0 -8H22V7H15V3H9V7H3V4Z" fill="#92acbe"/>;
    case 'pine-log':return <><rect x="-58" y="-19" width="116" height="38" rx="12" fill="#b4733d"/><ellipse cx="45" rx="13" ry="19" fill="#ffdb99"/><path d="M-48 0H23M-38 -9H8"/></>;
    case 'wood-spoon':case 'metal-spoon':return <path d="M-6 5C-35 28 -50 -22 -6 -5H32Q42 0 32 5Z" fill={id==='wood-spoon'?'#efad60':'#afbecd'}/>;
    case 'rubber-eraser':return <rect x="-28" y="-13" width="56" height="26" rx="6" fill="#fc94bf"/>;
    default:return <rect x="-20" y="-20" width="40" height="40" rx="3" fill={id==='iron-cube'?'#819aaf':id==='stone-cube'?'#ada4be':'#f7ba65'}/>;
  }
}

export function FloatBoard({visual:v,interactive,revealed}:{visual:FloatVisual;interactive:boolean;revealed:boolean}){
  const [tested,setTested]=useState<number[]>([]);
  const [shape,setShape]=useState<'boat'|'ball'>();
  const [load,setLoad]=useState(v.mode==='load'?v.startLoad:0);
  const live=interactive&&!revealed;
  const blocks=v.mode==='load'?(revealed?v.solutionLoad:load):0;
  const sunk=v.mode==='load'&&blocks>v.maxSafe;
  const clay=v.mode==='shape'?(revealed?v.solutionShape:shape):undefined;
  const water=v.mode==='load'?109-(sunk?1:blocks)*7:clay==='boat'?80:clay==='ball'?97:109;
  const hull=sunk?176:water+(clay?23:10+blocks*8);
  const items=v.mode==='test'?v.items:v.mode==='density'?v.cubes:[];
  const observations:string[]=[];
  const samples=items.map((item,i)=>{
    const wet=revealed||tested.includes(i);
    const depth='massGrams' in item?item.massGrams/100:item.outcome==='sink'?2:item.outcome==='float-high'?0.25:0.5;
    const y=!wet?57:depth>1?156:water+40*(depth-.5);
    const x=(i+.5)*360/items.length;
    if(wet)observations.push(item.label+(depth>1?' sank':depth>.7?' floats low':' floats'));
    return <g key={item.id} transform={'translate('+x+' '+y+')'}>
      {'massGrams' in item?<rect x="-20" y="-20" width="40" height="40" fill={item.fill} stroke={item.stroke}/>:<Sample id={item.id}/>}
      <text y="-27" stroke="#ecfaff" strokeWidth="3" paintOrder="stroke" fill="#162c58" fontSize="15">{item.label}</text>
    </g>;
  });
  const status=items.length?observations.join(' · ')||'Pick an item to test.':v.mode==='shape'?
    clay==='ball'?'Ball on the bottom':clay==='boat'?'Boat floating':'Test the same clay in two shapes.':
    blocks+(blocks===1?' block':' blocks')+(sunk?' · Boat flooded':blocks?' · Water up '+blocks+(blocks===1?' mark':' marks'):' · Start level');
  return <section className="jr-trip jr-float" aria-label="Water tank">
    <strong>{v.assumption}</strong>
    <svg viewBox="0 0 360 186" role="img" aria-label={live||revealed?status:'Water tank. '+(items.map(item=>item.label).join(', ')||v.assumption)} textAnchor="middle" fontWeight="800">
      <rect width="360" height="186" rx="16" fill="#e3f7ff"/>
      <path d={'M4 '+water+'H356V180H4Z'} fill="#7ed8ef"/>
      <path d="M4 12V180H356V12" stroke="#26668d" strokeWidth="6" fill="none"/>
      <g stroke="#482f46" strokeWidth="2" strokeLinejoin="round">
        {samples}
        {v.mode==='shape'&&clay!=='boat'&&<circle cx="180" cy={clay?148:49} r="28" fill="#f27a50"/>}
        {(clay==='boat'||v.mode==='load')&&<g transform={'translate(180 '+hull+')'}>
          <path d="M-86 -42H86L58 0H-58Z" fill={clay?'#f27a50':'#ffe389'}/>
          <path d="M-77 -29H77" stroke="#b34136" strokeWidth="6"/>
          {Array.from({length:blocks},(_,i)=><rect key={i} x={-blocks*15+i*30+1} y="-70" width="28" height="28" rx="4" fill="#a478ed"/>)}
        </g>}
      </g>
      {!items.length&&<>
        <path d="M7 109H353" stroke="#4b3b71" strokeDasharray="5 4" strokeWidth="2"/>
        <text x="37" y="102" fill="#42216b" fontSize="16">Start</text>
        {[0,1,2,3,4].map(n=><path key={n} d={'M319 '+(109-7*n)+'h33'} stroke="#283a73" strokeWidth="2"/>)}
      </>}
      <path d={'M5 '+water+'H355V179H5Z'} fill="#048bd6" fillOpacity=".21"/>
      <path d={'M5 '+water+'H355'} stroke="#005da4" strokeWidth="3"/>
    </svg>
    {live&&<>
      <output>{status}</output>
      <div>
        {items.map((item,i)=><button key={item.id} aria-pressed={tested.includes(i)} onClick={()=>setTested(tested.includes(i)?tested.filter(n=>n!==i):[...tested,i])}>{item.label}</button>)}
        {v.mode==='shape'&&<><button aria-pressed={shape==='ball'} onClick={()=>setShape('ball')}>Solid ball</button><button aria-pressed={shape==='boat'} onClick={()=>setShape('boat')}>Hollow boat</button></>}
        {v.mode==='load'&&<><button disabled={load>=v.maxLoad} onClick={()=>setLoad(load+1)}>Add block</button><button disabled={!load} onClick={()=>setLoad(load-1)}>Remove block</button></>}
        <button onClick={()=>{setTested([]);setShape(undefined);setLoad(v.mode==='load'?v.startLoad:0);}}>Reset</button>
      </div>
    </>}
  </section>;
}
