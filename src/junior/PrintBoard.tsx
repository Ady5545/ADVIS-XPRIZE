import {useState} from 'react';
import {STENCIL_LABELS,type AlignScene,type LayerScene,type MirrorGlyph,type PrintVisual,type ReliefShape,type StencilGoal,type StencilPick} from './prints.mts';

type State={v:PrintVisual;inked:boolean;printed:boolean;stencil:StencilPick|null;mirror:boolean;dx:number;dy:number;order:'base'|'detail'};
const init=(v:PrintVisual):State=>({v,inked:false,printed:false,stencil:null,mirror:v.mode==='mirror'?v.startMirror:false,dx:v.mode==='align'||v.mode==='layers'?v.dx:0,dy:v.mode==='align'?v.dy:0,order:v.mode==='layers'?v.startOrder:'base'});
const GLYPH:Record<MirrorGlyph,string>={L:'M-14 -24V22H16',R:'M-14 24V-24H6A12 12 0 0 1 6 0H-14M2 0L16 24',P:'M-14 24V-24H6A13 13 0 0 1 6 2H-14'};
const RELIEF_D:Record<ReliefShape,string>={ring:'M0 -35A35 35 0 1 0 0 35A35 35 0 1 0 0 -35ZM0 -16A16 16 0 1 1 0 16A16 16 0 1 1 0 -16Z',frame:'M-33 -33H33V33H-33ZM-17 -17V17H17V-17Z',bars:'M-31 -32H-13V32H-31ZM-9 -32H9V32H-9ZM13 -32H31V32H13Z'};
const STENCIL_D:Record<StencilGoal,string>={leaf:'M0 -28C22 -14 22 14 0 28C-22 14 -22 -14 0 -28Z',moon:'M10 -26A26 26 0 1 0 10 26A20 22 0 1 1 10 -26Z',sun:'M0 -28A28 28 0 1 0 0 28A28 28 0 1 0 0 -28Z'};
const SLOTS=[[-24,36],[-8,54],[8,54],[24,36]] as const;
const Marks=({w,h,c}:{w:number;h:number;c:string})=><g stroke={c} strokeWidth="2" strokeLinecap="round">{[[-w,-h],[w,-h],[-w,h],[w,h]].map(([x,y],i)=><path key={i} d={`M${x-5} ${y}H${x+5}M${x} ${y-5}V${y+5}`}/>)}</g>;
const Target=({children}:{children:React.ReactNode})=><g><rect x="14" y="26" width="84" height="136" rx="10" fill="#fffdf8" stroke="#513186" strokeWidth="2.2"/><rect x="40" y="20" width="32" height="10" rx="2" fill="#ffd66b" stroke="#9c6615" strokeWidth="1.5"/><text x="56" y="44" fontSize="11" fontWeight="900" fill="#513186" textAnchor="middle">TARGET</text><g transform="translate(56 104)">{children}</g></g>;

function StencilPrint({pick,goal}:{pick:StencilPick;goal:StencilGoal}){
  if(pick==='mask')return <g><rect x="-42" y="-42" width="84" height="84" rx="4" fill="#e03c68"/><path d={STENCIL_D[goal]} fill="#fffdf8"/></g>;
  if(pick==='grille')return <g fill="#e03c68">{SLOTS.map(([y,w])=><rect key={y} x={-w/2} y={y-5} width={w} height="10" rx="5"/>)}</g>;
  return <path d={STENCIL_D[goal]} fill="#e03c68"/>;
}
function AlignLayer({scene,top}:{scene:AlignScene;top:boolean}){
  if(!top)return scene==='house'?<g fill="#1ea395" stroke="#135d55" strokeWidth="2"><rect x="-32" y="-8" width="64" height="44" rx="3"/><rect x="-10" y="10" width="20" height="26" fill="#fffdf8"/></g>
    :scene==='boat'?<g fill="#1ea395" stroke="#135d55" strokeWidth="2"><polygon points="-44,10 44,10 30,34 -30,34"/><path d="M-52 38Q-26 30 0 38T52 38" fill="none" stroke="#3aa0e8" strokeWidth="3"/></g>
    :<g fill="#1ea395" stroke="#135d55" strokeWidth="2"><path d="M-28 -6H28V20A16 16 0 0 1 12 36H-12A16 16 0 0 1 -28 20Z"/><path d="M28 0A10 10 0 0 1 28 20" fill="none" strokeWidth="5"/></g>;
  return scene==='house'?<g fill="#ff5666" stroke="#8a1c2b" strokeWidth="2"><rect x="12" y="-34" width="10" height="18"/><polygon points="-40,-8 0,-40 40,-8"/></g>
    :scene==='boat'?<g fill="#ff5666" stroke="#8a1c2b" strokeWidth="2"><path d="M-2 10V-40" stroke="#5b2e16" strokeWidth="4"/><polygon points="2,-38 36,6 2,6"/></g>
    :<g fill="#ff5666" stroke="#8a1c2b" strokeWidth="2"><path d="M-32 -6Q-24 -24 -8 -18Q0 -32 8 -18Q24 -24 32 -6Z"/><circle cy="-30" r="6" fill="#ffd24c"/></g>;
}
function LayerArt({scene,part}:{scene:LayerScene;part:'base'|'detail'}){
  if(part==='base')return scene==='leaf'?<path d="M0 -42C30 -22 30 22 0 42C-30 22 -30 -22 0 -42Z" fill="#46c999" stroke="#1b6b50" strokeWidth="2"/>
    :scene==='beetle'?<ellipse cy="4" rx="28" ry="34" fill="#ff9a3c" stroke="#8a440d" strokeWidth="2"/>
    :<g fill="#ff6b8b" stroke="#8f2140" strokeWidth="2">{[0,60,120,180,240,300].map(a=><ellipse key={a} cy="-24" rx="11" ry="18" transform={`rotate(${a})`}/>)}</g>;
  return scene==='leaf'?<path d="M0 -34V46M0 -14L-14 -24M0 4L16 -6M0 18L-14 8" fill="none" stroke="#24194a" strokeWidth="3.2" strokeLinecap="round"/>
    :scene==='beetle'?<g stroke="#24194a" strokeWidth="3" fill="#24194a" strokeLinecap="round"><path d="M0 -30V38M-36 -8L-26 0M36 -8L26 0M-38 12L-26 12M38 12L26 12M-10 -34L-18 -44M10 -34L18 -44" fill="none"/><circle cx="-11" cy="-6" r="4.5"/><circle cx="11" cy="10" r="4.5"/></g>
    :<g stroke="#24194a" strokeWidth="2.8" fill="#ffd24c"><circle r="11"/>{[30,90,150,210,270,330].map(a=><line key={a} x1="0" y1="-11" x2="0" y2="-28" transform={`rotate(${a})`} strokeLinecap="round"/>)}</g>;
}

export function PrintBoard({visual:v,interactive,revealed}:{visual:PrintVisual;interactive:boolean;revealed:boolean}){
  const [s,setS]=useState(()=>init(v));
  if(s.v!==v)setS(init(v));
  const live=interactive&&!revealed;
  const cur:State=revealed?{...init(v),inked:true,printed:true,stencil:v.mode==='stencil'?v.goal:null,mirror:v.mode==='mirror'?v.goalMirror:false,dx:0,dy:0,order:'base'}:interactive?s:init(v);
  const aligned=cur.dx===0&&cur.dy===0;
  const offTxt=(n:number,a:string,b:string)=>n===0?'aligned':`${Math.abs(n)} ${n<0?a:b}`;

  let status='',label='';
  if(v.mode==='relief'){
    const out={ring:'hollow ring',bars:'three bars',frame:'square frame'}[v.shape];
    status=cur.printed?`Printed ${out}`:cur.inked?'Block inked · Ready to press':'Block dry · Roll ink first';
    label=`Relief block with ${v.shape}, ${cur.inked?'inked':'dry'}. Paper ${cur.printed?`shows ${out}`:'is blank'}.`;
  }else if(v.mode==='stencil'){
    status=cur.printed?`Dabbed ${STENCIL_LABELS[cur.stencil!]}`:cur.stencil?`${STENCIL_LABELS[cur.stencil]} placed · Dab ink`:'Pick a stencil, then dab ink';
    label=`Stencil studio for ${v.target}. ${cur.stencil?STENCIL_LABELS[cur.stencil]:'No stencil'}. Paper ${cur.printed?'printed':'blank'}.`;
  }else if(v.mode==='mirror'){
    const side=cur.mirror?'backwards':'forwards',out=cur.mirror?'forwards':'backwards';
    status=cur.printed?`Printed ${out} ${v.letter}`:`Carved ${side} · Press to print`;
    label=`Letter ${v.letter} carved ${side}. Paper ${cur.printed?`prints ${out}`:'is blank'}.`;
  }else if(v.mode==='align'){
    status=cur.printed?(aligned?'Layer 2 pressed · Aligned!':'Layer 2 pressed · Off-centre'):aligned?'Corner marks aligned · Press layer':`Offset: ${offTxt(cur.dx,'left','right')}, ${offTxt(cur.dy,'up','down')}`;
    label=`${v.scene} two-plate press. Offset ${offTxt(cur.dx,'left','right')}, ${offTxt(cur.dy,'up','down')}. ${cur.printed?'Pressed':'Hovering'}.`;
  }else{
    const ord=cur.order==='base'?'Base first':'Detail first';
    status=cur.printed?(cur.order==='base'&&aligned?'Sharp centred print!':'Check order or alignment'):`${ord} · ${offTxt(cur.dx,'left','right')}`;
    label=`${v.scene} layers. ${ord}, ${offTxt(cur.dx,'left','right')}. ${cur.printed?'Printed':'Unpressed'}.`;
  }

  return <section className="jr-trip jr-prints" aria-label="Printmaking studio">
    <svg viewBox="0 0 360 190" role="img" aria-label={label}>
      <rect width="360" height="190" rx="18" fill="#fdf2e1"/>
      {v.mode==='relief'&&<>
        <g transform="translate(52 24)"><path d="M-24 0H-10" stroke="#5b2e16" strokeWidth="5" strokeLinecap="round"/><rect x="-10" y="-12" width="38" height="24" rx="5" fill={cur.inked?'#1d5fa7':'#dce6f2'} stroke="#39235e" strokeWidth="2"/></g>
        <g transform="translate(102 108)"><rect x="-52" y="-52" width="104" height="104" rx="10" fill="#d98a4b" stroke="#5b2e16" strokeWidth="2.4"/><rect x="-40" y="-40" width="80" height="80" rx="5" fill="#9c5627"/><path d={RELIEF_D[v.shape]} fillRule="evenodd" fill={cur.inked?'#1d5fa7':'#f7c78e'} stroke="#5b2e16" strokeWidth="2"/></g>
        <g transform="translate(260 108)"><rect x="-52" y="-52" width="104" height="104" rx="6" fill="#fffdf8" stroke="#513186" strokeWidth="2"/><Marks w={44} h={44} c="#9e8ec4"/>{cur.printed&&<path d={RELIEF_D[v.shape]} fillRule="evenodd" fill="#1d5fa7" stroke="#143d6b" strokeWidth="1.5"/>}</g>
      </>}
      {v.mode==='stencil'&&<>
        <Target><StencilPrint pick={v.goal} goal={v.target}/></Target>
        <g transform="translate(232 98)"><rect x="-60" y="-60" width="120" height="120" rx="8" fill="#fffdf8" stroke="#513186" strokeWidth="2.2"/><Marks w={50} h={50} c="#9e8ec4"/>{cur.printed&&cur.stencil&&<StencilPrint pick={cur.stencil} goal={v.target}/>}</g>
        {cur.stencil&&!cur.printed&&<g transform="translate(232 98)">
          {cur.stencil==='cutout'&&<path d={`M-52 -52H52V52H-52Z ${STENCIL_D[v.target]}`} fillRule="evenodd" fill="#ffd86b" stroke="#7c4f13" strokeWidth="2.2"/>}
          {cur.stencil==='mask'&&<><rect x="-52" y="-52" width="104" height="104" rx="4" fill="none" stroke="#7c4f13" strokeWidth="4" strokeDasharray="6 4"/><path d={STENCIL_D[v.target]} fill="#ffd86b" stroke="#7c4f13" strokeWidth="2.2"/></>}
          {cur.stencil==='grille'&&<><rect x="-52" y="-52" width="104" height="104" rx="4" fill="#ffd86b" stroke="#7c4f13" strokeWidth="2.2"/>{SLOTS.map(([y,w])=><rect key={y} x={-w/2} y={y-5} width={w} height="10" rx="5" fill="#fffdf8" stroke="#7c4f13" strokeWidth="1.5" strokeDasharray="4 2"/>)}</>}
        </g>}
      </>}
      {v.mode==='mirror'&&<>
        {v.goalMirror&&<Target><path d={GLYPH[v.letter]} fill="none" stroke="#264896" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/></Target>}
        <g transform={`translate(${v.goalMirror?156:104} 98)`}><rect x="-46" y="-54" width="92" height="108" rx="10" fill="#d98a4b" stroke="#5b2e16" strokeWidth="2.4"/><path d={GLYPH[v.letter]} transform={cur.mirror?'scale(-1 1)':undefined} fill="none" stroke="#6b3518" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"/><text y="46" fontSize="10" fontWeight="900" fill="#5b2e16" textAnchor="middle">BLOCK</text></g>
        <path d={`M${v.goalMirror?208:162} 98H${v.goalMirror?228:196}`} stroke="#513186" strokeWidth="3" strokeLinecap="round"/><polygon points={`${v.goalMirror?232:200},98 ${v.goalMirror?224:192},92 ${v.goalMirror?224:192},104`} fill="#513186"/>
        <g transform={`translate(${v.goalMirror?286:256} 98)`}><rect x="-46" y="-54" width="92" height="108" rx="6" fill="#fffdf8" stroke="#513186" strokeWidth="2"/><Marks w={38} h={45} c="#9e8ec4"/>{cur.printed&&<path d={GLYPH[v.letter]} transform={cur.mirror?undefined:'scale(-1 1)'} fill="none" stroke="#264896" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"/>}</g>
      </>}
      {v.mode==='align'&&<>
        <g transform="translate(180 98)"><rect x="-86" y="-68" width="172" height="136" rx="8" fill="#fffdf8" stroke="#513186" strokeWidth="2.2"/><Marks w={72} h={54} c="#6d529e"/><AlignLayer scene={v.scene} top={false}/></g>
        <g transform={`translate(${180+cur.dx*20} ${98+cur.dy*14})`} opacity={cur.printed?1:.76}>
          {!cur.printed&&<rect x="-82" y="-64" width="164" height="128" rx="6" fill="none" stroke="#ff5666" strokeWidth="2" strokeDasharray="6 4"/>}
          <Marks w={72} h={54} c={aligned?'#1d9b4e':'#ff5666'}/><AlignLayer scene={v.scene} top/>
        </g>
      </>}
      {v.mode==='layers'&&<>
        <Target><g transform="scale(.78)"><LayerArt scene={v.scene} part="base"/><LayerArt scene={v.scene} part="detail"/></g></Target>
        <g transform="translate(232 98)"><rect x="-78" y="-66" width="156" height="132" rx="8" fill="#fffdf8" stroke="#513186" strokeWidth="2.2"/><Marks w={66} h={54} c="#9e8ec4"/>
          {(cur.order==='base'?['base','detail']:['detail','base']).map((p,i)=>
            <g key={p} transform={p==='detail'?`translate(${cur.dx*18} 0)`:undefined} opacity={!cur.printed&&i===1?.78:1}><LayerArt scene={v.scene} part={p as 'base'|'detail'}/></g>)}
        </g>
      </>}
    </svg>
    {live&&<>
      <output>{status}</output>
      <div>
        {v.mode==='relief'&&<><button type="button" disabled={s.inked} onClick={()=>setS({...s,inked:true})}>Roll ink</button><button type="button" disabled={!s.inked||s.printed} onClick={()=>setS({...s,printed:true})}>Press print</button></>}
        {v.mode==='stencil'&&<>{v.options.map(o=><button key={o} type="button" aria-pressed={s.stencil===o} onClick={()=>setS({...s,stencil:o,printed:false})}>{STENCIL_LABELS[o]}</button>)}<button type="button" disabled={!s.stencil||s.printed} onClick={()=>setS({...s,printed:true})}>Dab ink</button></>}
        {v.mode==='mirror'&&<><button type="button" aria-pressed={s.mirror} onClick={()=>setS({...s,mirror:!s.mirror,printed:false})}>Flip block</button><button type="button" disabled={s.printed} onClick={()=>setS({...s,printed:true})}>Press print</button></>}
        {v.mode==='align'&&<><button type="button" disabled={s.dx<=-2} onClick={()=>setS({...s,dx:s.dx-1,printed:false})}>Left</button><button type="button" disabled={s.dx>=2} onClick={()=>setS({...s,dx:s.dx+1,printed:false})}>Right</button><button type="button" disabled={s.dy<=-2} onClick={()=>setS({...s,dy:s.dy-1,printed:false})}>Up</button><button type="button" disabled={s.dy>=2} onClick={()=>setS({...s,dy:s.dy+1,printed:false})}>Down</button><button type="button" disabled={s.printed} onClick={()=>setS({...s,printed:true})}>Press layer</button></>}
        {v.mode==='layers'&&<><button type="button" aria-pressed={s.order==='base'} onClick={()=>setS({...s,order:s.order==='base'?'detail':'base',printed:false})}>Swap order</button><button type="button" disabled={s.dx<=-1} onClick={()=>setS({...s,dx:s.dx-1,printed:false})}>Left</button><button type="button" disabled={s.dx>=1} onClick={()=>setS({...s,dx:s.dx+1,printed:false})}>Right</button><button type="button" disabled={s.printed} onClick={()=>setS({...s,printed:true})}>Press both</button></>}
        <button type="button" onClick={()=>setS(init(v))}>Reset</button>
      </div>
    </>}
  </section>;
}
