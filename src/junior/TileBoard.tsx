import {useState} from 'react';
import {TILE_LABELS,type TileShape,type TileVisual} from './tiles.mts';

const FILL:Record<TileShape,string>={
  tri:'#36c991',sq:'#ff8f3f',dia:'#479eff',hex:'#ffd24c',trap:'#ff5d78',
  rtri:'#ff5d78',pent:'#a174f2',oct:'#2eb5c7',circ:'#f77bb2',
};
const rad=(d:number)=>d*Math.PI/180;
const polyPts=(pts:readonly [number,number][])=>pts.map(([x,y])=>x.toFixed(1)+','+y.toFixed(1)).join(' ');
const hexPt=(k:number,r=64):[number,number]=>[r*Math.cos(rad(k*60)),r*Math.sin(rad(k*60))];

function vertexPoly(sides:number,len:number,start:number){
  let x=0,y=0,a=start;
  const pts:[number,number][]=[];
  for(let i=0;i<sides;i++){pts.push([x,y]);x+=len*Math.cos(rad(a));y+=len*Math.sin(rad(a));a+=360/sides;}
  return polyPts(pts);
}

function ShapeTile({shape,r=22,dashed=false}:{shape:TileShape;r?:number;dashed?:boolean}){
  const props=dashed?{fill:'#fff9ec',stroke:'#513186',strokeDasharray:'5 4'}:{fill:FILL[shape],stroke:'#39235e'};
  if(shape==='sq')return <rect x={-r*.86} y={-r*.86} width={r*1.72} height={r*1.72} rx="3" {...props}/>;
  if(shape==='tri')return <polygon points={polyPts([[0,-r],[r*.92,r*.86],[-r*.92,r*.86]])} {...props}/>;
  if(shape==='dia')return <polygon points={polyPts([[0,-r],[r*.62,0],[0,r],[-r*.62,0]])} {...props}/>;
  if(shape==='hex')return <polygon points={polyPts([0,1,2,3,4,5].map(k=>hexPt(k,r)))} {...props}/>;
  return <circle r={r*.86} {...props}/>;
}

function FitScene({scene,placed,goal}:{scene:'rocket'|'boat'|'flower';placed:TileShape|null;goal:TileShape}){
  const slot={rocket:[180,52],boat:[152,88],flower:[180,90]}[scene];
  const r=scene==='flower'?26:25;
  return <>
    {scene==='rocket'&&<>
      <rect x="157" y="74" width="46" height="48" rx="3" fill="#ff8f3f"/>
      <polygon points="157,95 133,122 157,122" fill="#2ec4b6"/>
      <polygon points="203,95 227,122 203,122" fill="#2ec4b6"/>
      <polygon points="168,124 192,124 180,150" fill="#ffd24c"/>
    </>}
    {scene==='boat'&&<>
      <path d="M22 145Q100 133 180 145T338 145V168H22Z" fill="#7ed8ef" stroke="none"/>
      <polygon points="116,112 244,112 220,144 140,144" fill="#ff5d78"/>
      <polygon points="184,30 184,108 238,108" fill="#2ec4b6"/>
    </>}
    {scene==='flower'&&[30,90,150,210,270,330].map(a=>
      <g key={a} transform={`translate(${180+42*Math.cos(rad(a))} ${90+42*Math.sin(rad(a))}) rotate(${a+90})`}>
        <polygon points="0,-16 11,0 0,16 -11,0" fill={a%120===30?'#ff5d78':'#2ec4b6'}/>
      </g>)}
    <g transform={`translate(${slot[0]} ${slot[1]})`}>
      <ShapeTile shape={goal} r={r} dashed/>
      {placed?<ShapeTile shape={placed} r={r}/>:<text y="8" fill="#513186" stroke="none" fontSize="22">?</text>}
    </g>
  </>;
}

function TurnScene({scene,turns}:{scene:'roof'|'square'|'arch';turns:number}){
  const deg=(turns%4)*90;
  if(scene==='roof')return <>
    <rect x="148" y="96" width="64" height="64" rx="3" fill="#ff8f3f"/>
    <polygon points="180,32 212,96 148,96" fill="#fff9ec" strokeDasharray="5 4"/>
    <g transform={`translate(180 64) rotate(${deg})`}><polygon points="0,-32 32,32 -32,32" fill="#36c991"/></g>
  </>;
  if(scene==='square')return <>
    <polygon points="138,48 138,132 222,132" fill="#2ec4b6"/>
    <polygon points="138,48 222,48 222,132" fill="#fff9ec" strokeDasharray="5 4"/>
    <g transform={`translate(180 90) rotate(${deg})`}><polygon points="-42,-42 42,-42 42,42" fill="#ff5d78"/></g>
  </>;
  return <>
    <polygon points="126,90 234,90 207,137 153,137" fill="#ffd24c"/>
    <polygon points="126,90 153,43 207,43 234,90" fill="#fff9ec" strokeDasharray="5 4"/>
    <g transform={`translate(180 90) rotate(${deg})`}><polygon points="-54,0 -27,-47 27,-47 54,0" fill="#ff5d78"/></g>
  </>;
}

function FillScene({piece,preset,count,goal}:{piece:'trap'|'dia'|'tri';preset:number;count:number;goal:number}){
  const pts=(k:number[])=>polyPts([[0,0],...k.map(i=>hexPt(i))]);
  const traps=[[3,4,5,0],[0,1,2,3]],dias=[[4,5,0],[0,1,2],[2,3,4]],tris=[[0,1],[1,2],[2,3]];
  const list=piece==='trap'?traps:piece==='dia'?dias:tris;
  return <g transform="translate(180 90)">
    <polygon points={polyPts([0,1,2,3,4,5].map(k=>hexPt(k)))} fill="#fff9ec" strokeDasharray="5 4"/>
    {preset>0&&<polygon points={pts(traps[0])} fill="#ff5d78"/>}
    {Array.from({length:Math.min(count,goal)},(_,i)=><polygon key={i} points={pts(list[i])} fill={FILL[piece]}/>)}
    {count>goal&&<g transform="translate(114 14) scale(.75)">
      <polygon points={pts(list[0])} fill={FILL[piece]} stroke="#b82525" strokeDasharray="4 3"/>
      <text x="16" y="42" fill="#b82525" stroke="none" fontSize="20">Extra!</text>
    </g>}
  </g>;
}

function TessScene({shape}:{shape:TileShape|null}){
  const specs:Record<string,[number,number,number[],number]>={
    tri:[3,52,[0,60,120,180,240,300],0],sq:[4,46,[0,90,180,270],0],
    hex:[6,33,[0,120,240],0],pent:[5,36,[0,108,216],324],oct:[8,25,[0,135],270],
  };
  if(!shape)return <circle cx="180" cy="90" r="56" fill="#fff9ec" stroke="#513186" strokeDasharray="6 5"/>;
  if(shape==='circ')return <g transform="translate(180 90)">
    {[[-24,-24],[24,-24],[-24,24],[24,24]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="24" fill={i%2?'#ff9ec7':'#f77bb2'}/>)}
    <circle r="11" fill="#ff4a4a" fillOpacity=".4" stroke="#b82525" strokeDasharray="3 2"/>
  </g>;
  const [sides,len,angles,gapStart]=specs[shape];
  return <g transform="translate(180 90)">
    {angles.map((a,i)=><polygon key={a} points={vertexPoly(sides,len,a)} fill={i%2?'#ffd24c':FILL[shape]}/>)}
    {gapStart>0&&<path d={`M0 0L${44*Math.cos(rad(gapStart))} ${44*Math.sin(rad(gapStart))}A44 44 0 0 1 44 0Z`}
      fill="#ff4a4a" fillOpacity=".45" stroke="#b82525" strokeDasharray="4 3"/>}
  </g>;
}

export function TileBoard({visual:v,interactive,revealed}:{visual:TileVisual;interactive:boolean;revealed:boolean}){
  const [pick,setPick]=useState<TileShape|null>(null);
  const [turns,setTurns]=useState(0);
  const [count,setCount]=useState(0);
  const live=interactive&&!revealed;

  const activePick=v.mode==='fit'||v.mode==='border'||v.mode==='tess'?(revealed?v.goal:interactive?pick:null):null;
  const activeTurns=v.mode==='turn'?(revealed?0:v.startTurns+(interactive?turns:0)):0;
  const activeCount=v.mode==='fill'?(revealed?v.goal:interactive?count:0):0;

  let status='',label='';
  if(v.mode==='fit'){
    const ok=activePick===v.goal;
    status=activePick?TILE_LABELS[activePick]+(ok?' · Fits the outline!':' · Does not match outline.'):'Tap a shape tile to test the space.';
    label=revealed?'Completed mosaic with '+TILE_LABELS[v.goal]+'.':activePick?TILE_LABELS[activePick]+' placed in '+v.scene+' mosaic.':'Picture mosaic with an empty tile outline.';
  }else if(v.mode==='border'){
    status=activePick?'Placed '+TILE_LABELS[activePick]+' in the missing space.':'Pick a tile to continue the border.';
    label='Mosaic border: '+v.strip.map(s=>s?TILE_LABELS[s]:activePick?TILE_LABELS[activePick]:'missing').join(', ');
  }else if(v.mode==='turn'){
    const aligned=turns>0&&turns%4===v.goalTurns;
    status=turns===0?'Start position · Tap Turn 90°':turns+' quarter '+(turns===1?'turn':'turns')+' ('+turns*90+'°)'+(aligned?' · Edges match!':'');
    label=revealed?'Tile locked after '+v.goalTurns+' quarter turns.':'Turn tile puzzle at '+(activeTurns%4)*90+' degrees.';
  }else if(v.mode==='fill'){
    status=activeCount===0?'Tap + Add tile to fill the hexagon.':activeCount===v.goal?activeCount+' tiles · Hexagon full!':activeCount>v.goal?activeCount+' tiles · One extra sticks out!':activeCount+(activeCount===1?' tile placed':' tiles placed');
    label=revealed?'Hexagon filled with '+v.goal+' tiles.':(v.preset?'Half-filled ':'Empty ')+'hexagon mosaic frame with '+activeCount+' added tiles.';
  }else{
    const clean=activePick==='tri'||activePick==='sq'||activePick==='hex';
    status=activePick?TILE_LABELS[activePick]+(clean?' · Tiles flat with no gaps!':' · Leaves an open gap!'):'Test a shape around the centre dot.';
    label=activePick?TILE_LABELS[activePick]+' tiles around vertex.':'Tessellation vertex dot ready to test shapes.';
  }

  return <section className="jr-trip jr-tiles" aria-label="Mosaic studio">
    <svg viewBox="0 0 360 180" role="img" aria-label={label} textAnchor="middle" fontWeight="800" stroke="#39235e" strokeWidth="2.5" strokeLinejoin="round">
      <rect width="360" height="180" rx="16" fill="#fff7e8" stroke="none"/>
      {v.mode==='fit'&&<FitScene scene={v.scene} placed={activePick} goal={v.goal}/>}
      {v.mode==='border'&&<>
        <rect x="16" y="54" width="328" height="72" rx="14" fill="#fff" stroke="#6d529e"/>
        {v.strip.map((s,i)=>{
          const shown=s??activePick;
          return <g key={i} transform={`translate(${45+i*54} 90)`}>
            {!s&&<rect x="-23" y="-23" width="46" height="46" rx="8" fill="#fff9ec" stroke="#513186" strokeDasharray="5 4"/>}
            {shown?<ShapeTile shape={shown} r={20}/>:<text y="8" fill="#513186" stroke="none" fontSize="22">?</text>}
          </g>;
        })}
      </>}
      {v.mode==='turn'&&<TurnScene scene={v.scene} turns={activeTurns}/>}
      {v.mode==='fill'&&<FillScene piece={v.piece} preset={v.preset} count={activeCount} goal={v.goal}/>}
      {v.mode==='tess'&&<><TessScene shape={activePick}/><circle cx="180" cy="90" r="4" fill="#39235e" stroke="none"/></>}
    </svg>
    {live&&<>
      <output>{status}</output>
      <div>
        {(v.mode==='fit'||v.mode==='border'||v.mode==='tess')&&v.options.map(s=>
          <button key={s} type="button" aria-pressed={pick===s} onClick={()=>setPick(s)}>{TILE_LABELS[s]}</button>)}
        {v.mode==='turn'&&<button type="button" onClick={()=>setTurns((turns+1)%4)}>Turn 90°</button>}
        {v.mode==='fill'&&<>
          <button type="button" disabled={count>=v.max} onClick={()=>setCount(count+1)}>+ Add tile</button>
          <button type="button" disabled={!count} onClick={()=>setCount(count-1)}>Remove</button>
        </>}
        <button type="button" onClick={()=>{setPick(null);setTurns(0);setCount(0);}}>Reset</button>
      </div>
    </>}
  </section>;
}
