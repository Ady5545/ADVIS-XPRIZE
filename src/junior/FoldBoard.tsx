import {useId,useState} from 'react';
import {REVERSE_SPOTS,reflectPt,unfoldHoles,type FoldAxis,type FoldVisual,type Motif,type Pt,type Stamp} from './folds.mts';

type FoldKey='V'|'H'|'D'|'VH';
type State={v:FoldVisual;axis:FoldAxis;folded:boolean;printed:boolean;unfoldStep:number;foldKey:FoldKey;punches:Pt[];unfolded:boolean};
const AXES:readonly FoldAxis[]=['V','H','D'];
const KEYS:readonly FoldKey[]=['V','H','D','VH'];
const FOLD_KEY_AXES:Record<FoldKey,readonly FoldAxis[]>={V:['V'],H:['H'],D:['D'],VH:['V','H']};
const AXIS_NAME:Record<FoldAxis,string>={V:'Vertical',H:'Horizontal',D:'Diagonal'};
const init=(v:FoldVisual):State=>({v,axis:v.mode==='fold'||v.mode==='punch1'||v.mode==='mirror'?v.axis:'V',
  folded:v.mode==='punch1'||v.mode==='punch2',printed:false,unfoldStep:0,foldKey:'V',punches:[],unfolded:false});

function MotifGlyph({shape,color,p:[x,y],s,mx=1,my=1,ghost}:{shape:Motif;color:string;p:Pt;s:number;mx?:number;my?:number;ghost?:boolean}){
  const tf=`translate(${x*s} ${y*s}) scale(${mx*s/64} ${my*s/64})`;
  const op=ghost?.32:1;
  if(shape==='dot')return <g transform={tf} opacity={op}><circle r="11" fill={color} stroke="#39235e" strokeWidth="2.4"/><circle r="4" fill="#fffdf8"/></g>;
  if(shape==='tri')return <path transform={tf} opacity={op} d="M0 -13L12 10H-12Z" fill={color} stroke="#39235e" strokeWidth="2.4" strokeLinejoin="round"/>;
  if(shape==='leaf')return <path transform={tf} opacity={op} d="M-11 11V-11L13 -2L-11 6Z" fill={color} stroke="#39235e" strokeWidth="2.4" strokeLinejoin="round"/>;
  return <path transform={tf} opacity={op} d="M0 -13L4 -4L13 -3L6 3L8 12L0 8L-8 12L-6 3L-13 -3L-4 -4Z" fill={color} stroke="#39235e" strokeWidth="2.2" strokeLinejoin="round"/>;
}

function polyFor(folds:readonly FoldAxis[],s:number){
  const hasV=folds.includes('V'),hasH=folds.includes('H'),hasD=folds.includes('D');
  if(hasV&&hasH)return `M${-s} ${-s}H0V0H${-s}Z`;
  if(hasV)return `M${-s} ${-s}H0V${s}H${-s}Z`;
  if(hasH)return `M${-s} ${-s}H${s}V0H${-s}Z`;
  return hasD?`M${-s} ${-s}H${s}L${-s} ${s}Z`:`M${-s} ${-s}H${s}V${s}H${-s}Z`;
}

export function FoldBoard({visual:v,interactive,revealed}:{visual:FoldVisual;interactive:boolean;revealed:boolean}){
  const clipId=useId();
  const [st,setSt]=useState(()=>init(v));
  if(st.v!==v)setSt(init(v));
  const live=interactive&&!revealed;
  const s=v.mode==='reverse'?60:66,cx=v.mode==='reverse'?244:180,cy=92;

  let activeFolds:readonly FoldAxis[]=[];
  let marks:{st:Stamp;mx:number;my:number;ghost?:boolean}[]=[];
  let holes:readonly Pt[]=[],targetHoles:Pt[]=[];
  let folded=false,status='',label='';

  if(v.mode==='fold'){
    const ax=revealed?v.axis:interactive?st.axis:v.axis;
    folded=revealed||interactive&&st.folded;
    activeFolds=folded?[ax]:[];
    marks=v.marks.map(m=>{
      const [x,y]=m.p,onFlap=folded&&((ax==='V'&&x>0)||(ax==='H'&&y>0)||(ax==='D'&&x+y>0));
      return {st:onFlap?{...m,p:reflectPt(m.p,ax)}:m,mx:onFlap&&ax==='V'?-1:1,my:onFlap&&ax==='H'?-1:1};
    });
    const shape=ax==='D'?'triangle':ax==='V'?'tall rectangle':'flat rectangle';
    status=folded?`${AXIS_NAME[ax]} fold · ${shape}`:`Flat square · ${AXIS_NAME[ax]} crease ready`;
    label=`Square paper with ${AXIS_NAME[ax]} crease, ${folded?`folded into a ${shape}`:'unfolded'}.`;
  }else if(v.mode==='mirror'){
    folded=!revealed&&interactive&&st.folded;
    const printed=revealed||interactive&&st.printed;
    activeFolds=folded?[v.axis]:[];
    marks=[...v.stamps.map(m=>({st:m,mx:1,my:1,ghost:folded})),...(printed&&!folded?v.stamps.map(m=>({st:{...m,p:reflectPt(m.p,v.axis)},mx:v.axis==='V'?-1:1,my:v.axis==='H'?-1:1})):[])];
    status=folded?'Card folded & pressed · Open card':printed?'Opened · Mirror print revealed':'Wet paint on one half · Fold & press';
    label=`${AXIS_NAME[v.axis]} mirror card, ${folded?'folded closed':printed?'opened with mirror print':'wet paint on one side'}.`;
  }else if(v.mode==='punch1'){
    folded=revealed?false:interactive?st.folded:true;
    activeFolds=folded?[v.axis]:[];
    holes=folded?[v.spot]:unfoldHoles([v.spot],[v.axis]);
    status=folded?`Folded (${AXIS_NAME[v.axis]}) · 1 punch mark`:`Unfolded · ${holes.length} ${holes.length===1?'hole':'holes'}`;
    label=`${AXIS_NAME[v.axis]} fold punch sheet, ${folded?'folded with 1 punch mark':`unfolded showing ${holes.length} holes`}.`;
  }else if(v.mode==='punch2'){
    const step=revealed?2:interactive?st.unfoldStep:0;
    activeFolds=step===0?['V','H']:step===1?['V']:[];
    folded=step<2;
    holes=unfoldHoles([v.spot],step===0?[]:step===1?['H']:['V','H']);
    status=step===0?'Quarter-folded · 1 punch':step===1?`Half-unfolded · ${holes.length} holes`:`Fully open · ${holes.length} ${holes.length===1?'hole':'holes'}`;
    label=`Quarter-folded paper, ${status}.`;
  }else{
    const fk:FoldKey=revealed?(v.targetFolds.length===2?'VH':v.targetFolds[0]):interactive?st.foldKey:'V';
    const fAxes=FOLD_KEY_AXES[fk],pts=revealed?v.targetPunches:interactive?st.punches:[];
    const open=revealed||!interactive||st.unfolded;
    activeFolds=open?[]:fAxes;
    folded=!open;
    holes=open?unfoldHoles(pts,fAxes):pts;
    targetHoles=unfoldHoles(v.targetPunches,v.targetFolds);
    const match=open&&holes.length===targetHoles.length&&targetHoles.every(([tx,ty])=>holes.some(([hx,hy])=>Math.abs(hx-tx)<0.02&&Math.abs(hy-ty)<0.02));
    status=pts.length===0?'Pick a fold and punch spot':open?`${fAxes.join('+')} → ${holes.length} holes${match?' · Matches target!':''}`:`Folded (${fAxes.join('+')}) · ${pts.length} punch`;
    label=`Reverse design: target has ${targetHoles.length} holes; workspace ${status}.`;
  }

  const sheetPoly=polyFor(activeFolds,s);
  const creaseList=v.mode==='fold'?[revealed?v.axis:interactive?st.axis:v.axis]:v.mode==='mirror'?[v.axis]:v.mode==='punch1'?[v.axis]:v.mode==='punch2'?v.folds:FOLD_KEY_AXES[revealed?(v.targetFolds.length===2?'VH':v.targetFolds[0]):st.foldKey];

  return <section className="jr-trip jr-folds">
    <svg viewBox="0 0 360 190" role="img" aria-label={label} textAnchor="middle" fill="#39235e" fontSize="13" fontWeight="800">
      <defs><clipPath id={clipId}><path d={sheetPoly}/></clipPath></defs>
      <rect width="360" height="190" rx="18" fill="#fdf4e4"/>
      {v.mode==='reverse'&&<g>
        <rect x="14" y="22" width="102" height="142" rx="10" fill="#fffdf8" stroke="#513186" strokeWidth="2.2"/>
        <rect x="48" y="16" width="34" height="10" rx="3" fill="#ffd65a" stroke="#9c6615" strokeWidth="1.5"/>
        <text x="65" y="42" fontSize="11">TARGET</text>
        <g transform="translate(65 102)"><rect x="-40" y="-40" width="80" height="80" rx="4" fill="#ff9e7a" stroke="#39235e" strokeWidth="2"/>
          {targetHoles.map(([hx,hy],i)=><circle key={i} cx={hx*40} cy={hy*40} r="7.5" fill="#fffdf8" stroke="#39235e" strokeWidth="1.8"/>)}
        </g>
      </g>}
      <g transform={`translate(${cx} ${cy})`}>
        {folded&&<rect x={-s} y={-s} width={s*2} height={s*2} rx="4" fill="#fffdf8" fillOpacity=".45" stroke="#a695c7" strokeWidth="1.8" strokeDasharray="5 4"/>}
        <path d={sheetPoly} fill={folded?'#ffd65a':'#ff9e7a'} stroke="#39235e" strokeWidth="2.5" strokeLinejoin="round"/>
        {(v.mode==='fold'||v.mode==='mirror'||!folded)&&creaseList.map(ax=><path key={ax} d={ax==='V'?`M0 ${-s}V${s}`:ax==='H'?`M${-s} 0H${s}`:`M${-s} ${s}L${s} ${-s}`} stroke={folded?'#513186':'#7b5eb0'} strokeWidth={folded?3:2.2} strokeDasharray="6 4"/>)}
        {marks.map((m,i)=><MotifGlyph key={i} shape={m.st.shape} color={m.st.color} p={m.st.p} s={s} mx={m.mx} my={m.my} ghost={m.ghost}/>)}
        <g clipPath={`url(#${clipId})`}>
          {holes.map(([hx,hy],i)=><circle key={i} cx={hx*s} cy={hy*s} r={11} fill="#fdf4e4" stroke="#39235e" strokeWidth="2.2"/>)}
        </g>
      </g>
      <text x="180" y="180">{revealed?status:v.mode==='reverse'?'Match the target holes':'Paper workshop'}</text>
    </svg>
    {live&&<>
      <output>{status}</output>
      <div>
        {v.mode==='fold'&&<>{AXES.map(ax=><button key={ax} type="button" aria-pressed={st.axis===ax} onClick={()=>setSt({...st,axis:ax})}>{AXIS_NAME[ax]}</button>)}<button type="button" aria-pressed={st.folded} onClick={()=>setSt({...st,folded:!st.folded})}>{st.folded?'Unfold':'Fold'}</button></>}
        {v.mode==='mirror'&&<><button type="button" disabled={st.folded} onClick={()=>setSt({...st,folded:true,printed:true})}>Fold &amp; press</button><button type="button" disabled={!st.folded} onClick={()=>setSt({...st,folded:false})}>Open card</button></>}
        {v.mode==='punch1'&&<button type="button" aria-pressed={!st.folded} onClick={()=>setSt({...st,folded:!st.folded})}>{st.folded?'Unfold':'Fold'}</button>}
        {v.mode==='punch2'&&<><button type="button" disabled={st.unfoldStep>=2} onClick={()=>setSt({...st,unfoldStep:st.unfoldStep+1})}>Unfold</button><button type="button" disabled={st.unfoldStep<=0} onClick={()=>setSt({...st,unfoldStep:st.unfoldStep-1})}>Fold</button></>}
        {v.mode==='reverse'&&<>
          {KEYS.map(k=><button key={k} type="button" aria-pressed={st.foldKey===k} onClick={()=>setSt({...st,foldKey:k,unfolded:false})}>{k==='VH'?'2 folds':`1 fold ${k}`}</button>)}
          {REVERSE_SPOTS.map(sp=>{const on=st.punches.some(([x,y])=>Math.abs(x-sp.p[0])<0.02&&Math.abs(y-sp.p[1])<0.02);
            return <button key={sp.id} type="button" aria-pressed={on} onClick={()=>setSt({...st,punches:on?st.punches.filter(([x,y])=>Math.abs(x-sp.p[0])>=0.02||Math.abs(y-sp.p[1])>=0.02):[...st.punches.slice(-1),sp.p]})}>{sp.label}</button>;})}
          <button type="button" aria-pressed={st.unfolded} onClick={()=>setSt({...st,unfolded:!st.unfolded})}>{st.unfolded?'Fold':'Unfold'}</button>
        </>}
        <button type="button" onClick={()=>setSt(init(v))}>Reset</button>
      </div>
    </>}
  </section>;
}
