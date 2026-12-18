import {useState} from 'react';
import {POT_LABELS,WIDTH_LABELS,type PotSpec,type PotVisual} from './pots.mts';

const DIMS:Record<PotSpec['shape'],[number,number,number,number,number]>={
  lump:[46,36,40,24,14],bowl:[54,24,52,56,60],jar:[88,28,48,25,29],vase:[108,24,36,17,23],
};
const NECK=[11,24,41],RIM=[14,28,45],BASE=[13,28,46];

function Pot({spec:s,sketch=false}:{spec:PotSpec;sketch?:boolean}){
  const [h,base0,mw,neck0,rim0]=DIMS[s.shape];
  const bw=s.base===1?base0:BASE[s.base],nw=s.neck===1?neck0:NECK[s.neck],rw=s.neck===1?rim0:RIM[s.neck];
  const by=-h*.44,ny=-h*.8,ry=-h,dx=mw*.76;
  const edge=sketch?'#432874':'#5c2818',fill=sketch?'#e7e1ff':'#d96b43',mark=sketch?'#432874':'#fff2d8';
  const body=`M${-bw} 0C${-bw*.9-6} ${by*.4},${-mw} ${by*.72},${-mw} ${by}C${-mw} ${by*1.25},${-nw} ${ny*.92},${-nw} ${ny}Q${-nw} ${(ny+ry)/2},${-rw} ${ry}${s.shape==='lump'?`Q0 ${ry-9},${rw} ${ry}`:`L${rw} ${ry}`}Q${nw} ${(ny+ry)/2},${nw} ${ny}C${nw} ${ny*.92},${mw} ${by*1.25},${mw} ${by}C${mw} ${by*.72},${bw*.9+6} ${by*.4},${bw} 0Q0 7 ${-bw} 0Z`;
  const handlePath=(x:number)=>s.handles==='ears'
    ?`M${x*(nw+2)} ${ny-2}C${x*(nw+19)} ${ny-10},${x*(mw+6)} ${ny+18},${x*(mw-6)} ${ny+14}`
    :s.handles==='loops'
    ?`M${x*(nw+4)} ${ny+4}C${x*(mw+24)} ${ny-4},${x*(mw+24)} ${by+16},${x*(mw-4)} ${by+10}`
    :`M${x*(rw-2)} ${ry+4}C${x*(mw+20)} ${ry-10},${x*(mw+24)} ${ny+6},${x*(mw-2)} ${by+2}`;
  return <g>
    {s.handles!=='none'&&[-1,1].map(x=><g key={x} fill="none" strokeLinecap="round">
      <path d={handlePath(x)} stroke={edge} strokeWidth="10"/>
      <path d={handlePath(x)} stroke={fill} strokeWidth="5.5"/>
    </g>)}
    <path d={body} fill={fill} stroke={edge} strokeWidth="2.4" strokeLinejoin="round"/>
    {!sketch&&<path d={`M${-mw*.55} ${by*.35}Q${-mw*.72} ${by} ${-nw*.55} ${ny*.95}`} fill="none" stroke="#f5ad87" strokeWidth="4" strokeLinecap="round" opacity=".7"/>}
    {s.shape==='lump'
      ?<path d="M-11 -36Q0 -42 11 -36" fill="none" stroke={edge} strokeWidth="2" strokeLinecap="round"/>
      :<ellipse cx="0" cy={ry} rx={rw} ry={Math.max(4,rw*.2)} fill={sketch?'#c8bef7':'#752915'} stroke={edge} strokeWidth="2.2"/>}
    {s.pattern!=='plain'&&<g>
      <path d={`M${-mw*.92} ${by-10}Q0 ${by-5} ${mw*.92} ${by-10}M${-mw*.92} ${by+11}Q0 ${by+16} ${mw*.92} ${by+11}`} fill="none" stroke={sketch?'#7b64b3':'#9c4121'} strokeWidth="1.4"/>
      {s.pattern==='dots'&&[-2,-1,0,1,2].map(i=><circle key={i} cx={i*dx*.42} cy={by+2.5-Math.abs(i)} r="3.4" fill={mark} stroke={edge} strokeWidth="1.2"/>)}
      {s.pattern==='zigzag'&&<path d={`M${-dx} ${by+5}L${-dx*.67} ${by-4}L${-dx*.33} ${by+7}L0 ${by-4}L${dx*.33} ${by+7}L${dx*.67} ${by-4}L${dx} ${by+5}`} fill="none" stroke={mark} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/>}
      {s.pattern==='waves'&&<path d={`M${-dx} ${by+2}Q${-dx*.75} ${by-7} ${-dx*.5} ${by+2}T0 ${by+2}T${dx*.5} ${by+2}T${dx} ${by+2}`} fill="none" stroke={mark} strokeWidth="3" strokeLinecap="round"/>}
    </g>}
  </g>;
}

const describe=(s:PotSpec)=>`${POT_LABELS[s.shape]}, ${WIDTH_LABELS[s.neck].toLowerCase()} neck, ${WIDTH_LABELS[s.base].toLowerCase()} base, ${POT_LABELS[s.handles].toLowerCase()}, ${POT_LABELS[s.pattern].toLowerCase()}`;

function targetClue(v:PotVisual){
  switch(v.mode){
    case 'shape':return {lump:'unshaped clay',bowl:'low and broad',jar:'rounded belly',vase:'tall and slender'}[v.goal.shape];
    case 'neck':case 'base':return ['smallest','middle','largest'][v.goal[v.mode]]+' width at the '+v.mode;
    case 'handles':return {none:'bare sides',ears:'small upper tabs',loops:'curves to the belly',wings:'sweeps up to the rim'}[v.goal.handles];
    case 'pattern':return {plain:'bare clay',dots:'a row of circles',zigzag:'pointed peaks',waves:'smooth curves'}[v.goal.pattern];
  }
}

export function PotBoard({visual:v,interactive,revealed}:{visual:PotVisual;interactive:boolean;revealed:boolean}){
  const [pot,setPot]=useState<PotSpec>(v.start);
  const live=interactive&&!revealed;
  const shown=revealed?v.goal:interactive?pot:v.start;
  const matched=shown.shape===v.goal.shape&&shown.neck===v.goal.neck&&shown.base===v.goal.base&&shown.handles===v.goal.handles&&shown.pattern===v.goal.pattern;
  const status=(v.mode==='shape'?POT_LABELS[shown.shape]
    :v.mode==='neck'?WIDTH_LABELS[shown.neck]+' neck'
    :v.mode==='base'?WIDTH_LABELS[shown.base]+' base'
    :v.mode==='handles'?POT_LABELS[shown.handles]
    :POT_LABELS[shown.pattern])+(matched?' · Matches target!':'');

  return <section className="jr-trip jr-pots" aria-label="Pottery wheel">
    <svg viewBox="0 0 360 196" role="img" aria-label={`Pottery wheel: ${describe(shown)}. Target: ${revealed?describe(v.goal):targetClue(v)}.`}>
      <rect width="360" height="196" rx="18" fill="#fdf2e1"/>
      <path d="M148 150V56A80 54 0 0 1 308 56V150Z" fill="#fffaf0"/>
      <path d="M0 150H360V178Q360 196 342 196H18Q0 196 0 178Z" fill="#e5b987"/>
      <path d="M0 150H360" stroke="#995b36" strokeWidth="2.5"/>
      <rect x="14" y="18" width="96" height="118" rx="10" fill="#fffdf8" stroke="#513186" strokeWidth="2.2"/>
      <rect x="46" y="12" width="32" height="10" rx="2" fill="#ffd66b" stroke="#9c6615" strokeWidth="1.5"/>
      <text x="62" y="36" fontSize="11" fontWeight="900" fill="#513186" textAnchor="middle">TARGET</text>
      <g transform="translate(62 122) scale(.54)"><Pot spec={v.goal} sketch/></g>
      <ellipse cx="232" cy="184" rx="46" ry="7" fill="#c28e59"/>
      <rect x="220" y="152" width="24" height="31" fill="#6f7e96" stroke="#39235e" strokeWidth="2"/>
      <ellipse cx="232" cy="152" rx="76" ry="13" fill="#6c7d96" stroke="#39235e" strokeWidth="2"/>
      <ellipse cx="232" cy="146" rx="76" ry="13" fill="#a7b8d1" stroke="#39235e" strokeWidth="2"/>
      <ellipse cx="232" cy="146" rx="52" ry="8.5" fill="none" stroke="#dbe5f4" strokeWidth="1.5"/>
      <path d="M168 152q8 3 16 4M280 156q8 -1 16 -4" fill="none" stroke="#dbe5f4" strokeWidth="2" strokeLinecap="round"/>
      <g transform="translate(232 146)"><Pot spec={shown}/></g>
    </svg>
    {live&&<>
      <output>{status}</output>
      <div>
        {v.mode==='shape'&&v.options.map(s=><button key={s} type="button" aria-pressed={pot.shape===s} onClick={()=>setPot({...pot,shape:s})}>{POT_LABELS[s]}</button>)}
        {v.mode==='neck'&&<>
          <button type="button" disabled={pot.neck===0} onClick={()=>setPot({...pot,neck:(pot.neck-1) as 0|1|2})}>Pinch neck</button>
          <button type="button" disabled={pot.neck===2} onClick={()=>setPot({...pot,neck:(pot.neck+1) as 0|1|2})}>Widen neck</button>
        </>}
        {v.mode==='base'&&<>
          <button type="button" disabled={pot.base===0} onClick={()=>setPot({...pot,base:(pot.base-1) as 0|1|2})}>Slimmer base</button>
          <button type="button" disabled={pot.base===2} onClick={()=>setPot({...pot,base:(pot.base+1) as 0|1|2})}>Wider base</button>
        </>}
        {v.mode==='handles'&&v.options.map(h=><button key={h} type="button" aria-pressed={pot.handles===h} onClick={()=>setPot({...pot,handles:h})}>{POT_LABELS[h]}</button>)}
        {v.mode==='pattern'&&v.options.map(p=><button key={p} type="button" aria-pressed={pot.pattern===p} onClick={()=>setPot({...pot,pattern:p})}>{POT_LABELS[p]}</button>)}
        <button type="button" onClick={()=>setPot(v.start)}>Reset</button>
      </div>
    </>}
  </section>;
}
