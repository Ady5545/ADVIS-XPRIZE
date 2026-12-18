import {useState} from 'react';
import {describeEnding,type EndingVisual,type WoodlandHero} from './endings.mts';

const props:Record<string,string[]>={
  'c1-0':['🪵','🪨','🌿'],'c1-1':['💧','🌾','🪵'],'c1-2':['🏠','🪨','🐜'],
  'c2-0':['💨','🌲','🌿'],'c2-1':['🪨','💧','🪵'],'c2-2':['🌱','🪨','🪵'],
  'c3-0':['🪵','💧','🌿'],'c3-1':['🪨','🌲','🟤'],'c3-2':['🐝','🍀','🌳'],
  'c4-0':['🌲','🪧','🪵'],'c4-1':['🌸','🪨','🪵'],'c4-2':['🪽','🎵','⬇️'],
  'c5-0':['🐦','🦌','💨'],'c5-1':['🌉','☀️','🌾'],'c5-2':['🌳','🏖️','🌲'],
};
const effects={splash:'💦',glow:'🏮',wind:'💨',rain:'🌧️',sparkle:'✨',crack:'💥',cozy:'💛',leaf:'🍃',notes:'🎵',none:''};
const coat={squirrel:'#de8446',fox:'#ff753a',bear:'#ac6a50',owl:'#9974c9',deer:'#d28c51'};

function Hero({animal,worried}:{animal:WoodlandHero;worried:boolean}){
  const fur=coat[animal];
  return <g stroke="#462042" strokeWidth="2.5" fill={fur} strokeLinejoin="round">
    {animal==='squirrel'&&<path d="M-9 17Q-44 22 -43 -11C-43 -38 -16 -27 -25 -13Q-39 -10 -9 17" strokeWidth="4"/>}
    <ellipse rx="17" ry="20" cy="6"/>
    <ellipse rx="10" ry="13" cy="10" stroke="none" fill="#ffeaca"/>
    {[-1,1].map(side=><g key={side} transform={'scale('+side+' 1)'}>
      {animal==='bear'?<circle cx="19" cy="-38" r="10"/>:<path d="M6 -37L25 -54L24 -23Z"/>}
      {animal==='deer'&&<path d="M9 -38L11 -60M10 -48L4 -55" fill="none" strokeWidth="4"/>}
    </g>)}
    <ellipse cy="-21" rx="26" ry="24"/>
    <ellipse cy="-14" rx="19" ry="14" fill="#ffedcf" stroke="none"/>
    {[-10,10].map(x=><g key={x}>
      {animal==='owl'&&<circle cx={x} cy="-25" r="10" fill="#fff"/>}
      <circle cx={x} cy="-25" r="3.4" fill="#392446"/>
    </g>)}
    <path d="M-3 -17H3L0 -14Z" fill="#392446"/>
    <path d={worried?'M-5 -6Q0 -12 5 -6':'M-6 -10Q0 -2 6 -10'} fill="none"/>
  </g>;
}

export function EndingBoard({visual:v,interactive,revealed}:{visual:EndingVisual;interactive:boolean;revealed:boolean}){
  const [choice,setChoice]=useState<number|null>(null);
  const active=revealed?v.answer:interactive?choice:null;
  const branch=active===null?null:v.branches[active];
  const water=['brook','pond','river'].includes(v.backdrop);
  const dark=['twilight','storm'].includes(v.backdrop);
  const winter=['pond','winter'].includes(v.backdrop);
  return <section className="jr-trip jr-endings" aria-label="Woodland paths">
    <strong>{v.setup}</strong>
    <svg viewBox="0 0 360 172" role="img" aria-label={describeEnding(v,active,revealed)} textAnchor="middle">
      <rect width="360" height="172" rx="20" fill={dark?'#65639c':'#adebff'}/>
      <circle cx="312" cy="38" r="23" fill={dark?'#fff8c7':'#ffde63'}/>
      <path d="M0 95Q49 39 137 82T360 72V150H0Z" fill="#59b8aa"/>
      {[21,116,330].map(x=><g key={x} transform={'translate('+x+' 25)'}>
        <path d="M0 49V99" stroke="#8b5547" strokeWidth="11"/>
        <path d="M0 -12L-21 32H-12L-32 68H32L12 32H21Z" fill="#248375"/>
      </g>)}
      <path d="M0 122Q72 92 150 122T360 107V152Q360 172 340 172H20Q0 172 0 152Z" fill={winter?'#fff':water?'#54c4ed':'#b2df6e'}/>
      {v.branches.map((b,i)=><g key={b.label} transform={'translate('+(121+i*91)+' 148)'}>
        <rect x="-34" y="-20" width="68" height="41" rx="15" fill={active===i?'#ffe26c':'#fffaea'} stroke={active===i?'#6c348c':'#927165'} strokeWidth={active===i?4:1}/>
        <text x="-20" y="6" fontSize="18" fill="#392344">{i+1}</text>
        <text x="10" y="9" fontSize="25">{props[v.sceneId][i]}</text>
      </g>)}
      <g transform={'translate('+(active===null?v.startX:121+active*91)+' '+Math.min(99,branch?.y??v.startY)+')'}>
        <Hero animal={v.hero} worried={branch?.pose==='oops'}/>
        {branch&&<text x={active===2?-46:46} y="-31" fontSize="33">{effects[branch.effect]}</text>}
      </g>
    </svg>
    {branch&&<output>{branch.outcome}</output>}
    {interactive&&!revealed&&<div>
      {v.branches.map((b,i)=><button key={b.label} onClick={()=>setChoice(i)} aria-pressed={i===choice}>{i+1}. {b.label}</button>)}
      <button onClick={()=>setChoice(null)}>Reset</button>
    </div>}
  </section>;
}
