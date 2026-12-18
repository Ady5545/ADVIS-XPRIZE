import {useState} from 'react';
import {PUPPET_LABELS,type PuppetCue,type PuppetFace,type PuppetPose,type PuppetProp,type PuppetSpot,type PuppetVisual} from './puppets.mts';

const SPOT_X:Record<PuppetSpot,number>={left:108,center:180,right:252};
const SCENE_DESC:Record<string,string>={
  gift:'a wrapped gift',spill:'a dropped ice cream cone',pop:'a star popping from a box',
  welcome:'an open stage doorway',applause:'clapping hands and roses',puddle:'a blue puddle on the floor',
  rain:'rain clouds and falling drops',night:'a dark starry night sky',music:'floating music notes',
  beam:'a center spotlight beam',door:'a castle door on the left',duet:'Buddy Owl on the left',
  sleeper:'a sleeping cat on a cushion',hero:'Pip in a starry hero cape',finale:'a finale celebration banner',
};

function Pip({face,pose,prop,cape}:{face:PuppetFace;pose:PuppetPose;prop:PuppetProp;cape:boolean}){
  const bow=pose==='bow',wave=pose==='wave',jump=pose==='jump';
  const showFace=face==='neutral'&&bow?'happy':face;
  return <g stroke="#3a2054" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
    {cape&&<path d="M-14 -48Q-34 -16 -28 2L0 -6L28 2Q34 -16 14 -48Z" fill="#eb3b60"/>}
    <g transform={bow?'translate(0 7) rotate(13 0 -22)':wave?'rotate(-5 0 -20)':undefined}>
      <path d="M-8 -18V-4M8 -18V-4" stroke="#229e93" strokeWidth="6.5"/>
      <ellipse cx="-10" cy="-2" rx="7" ry="4" fill="#ff665a"/>
      <ellipse cx="10" cy="-2" rx="7" ry="4" fill="#ff665a"/>
      <rect x="-15" y="-50" width="30" height="33" rx="11" fill="#2ec4b6"/>
      <rect x="-8" y="-36" width="16" height="12" rx="4" fill="#ff9f3f"/>
      {cape&&<polygon points="0,-46 3,-39 10,-39 4,-35 6,-28 0,-32 -6,-28 -4,-35 -10,-39 -3,-39" fill="#ffd24c"/>}
      <path d={bow?'M-14 -43L-32 -32':'M-14 -43L-24 '+(jump?-64:-24)} stroke="#2ec4b6" strokeWidth="6.5"/>
      <circle cx={bow?-33:-25} cy={bow?-31:jump?-66:-23} r="5" fill="#ffd1a9"/>
      <path d={wave?'M14 -43L30 -68':bow?'M14 -43L32 -32':prop==='umbrella'||prop==='lantern'?'M14 -43L27 -50':'M14 -43L24 '+(jump?-64:-24)} stroke="#2ec4b6" strokeWidth="6.5"/>
      <circle cx={wave?31:bow?33:prop==='umbrella'||prop==='lantern'?28:25} cy={wave?-70:bow?-31:prop==='umbrella'||prop==='lantern'?-51:jump?-66:-23} r="5" fill="#ffd1a9"/>
      {wave&&<path d="M38 -76Q44 -70 38 -63M43 -80Q51 -70 43 -59" fill="none" stroke="#3fa9f5" strokeWidth="2.5"/>}
      {prop==='umbrella'&&<g transform="translate(28 -51)"><path d="M0 0V-32" stroke="#7c4728" strokeWidth="3"/><path d="M-48 -28A48 24 0 0 1 48 -28Q32 -22 16 -28Q0 -22 -16 -28Q-32 -22 -48 -28Z" fill="#ff5d78"/><path d="M-16 -28A20 24 0 0 1 16 -28Q0 -22 -16 -28Z" fill="#ffd24c"/></g>}
      {prop==='lantern'&&<g transform="translate(35 -48)"><circle cy="10" r="24" fill="#ffe66d" fillOpacity=".35" stroke="none"/><path d="M-7 -6V0H7V-6" fill="none"/><rect x="-7" y="0" width="14" height="18" rx="3" fill="#ffcf33"/><circle cy="9" r="3.5" fill="#fff9d6" stroke="none"/></g>}
      {prop==='drum'&&<g transform="translate(0 -30)"><rect x="-15" y="-6" width="30" height="18" rx="5" fill="#ff5d78"/><path d="M-14 0H14M-14 6H14" stroke="#ffd24c" strokeWidth="2.5"/><path d="M-18 -14L-5 -6M18 -14L5 -6" stroke="#7c4728" strokeWidth="2.5"/><path d="M-24 -18l2 4 4 1-4 1-2 4-1-4-4-1 4-1zM24 -18l2 4 4 1-4 1-2 4-1-4-4-1 4-1z" fill="#ffd24c" stroke="none"/></g>}
      <g transform="translate(0 -68)">
        <path d="M-14 -16Q-6 -29 0 -20Q8 -30 14 -16" fill="#9c4dcc"/>
        <circle cx="-21" cy="1" r="5" fill="#ffd1a9"/><circle cx="21" cy="1" r="5" fill="#ffd1a9"/>
        <circle r="20" fill="#ffd1a9"/>
        {showFace==='happy'&&<><path d="M-10 -3Q-7 -8 -4 -3M4 -3Q7 -8 10 -3" fill="none" strokeWidth="2.6"/><circle cx="-12" cy="4" r="3.5" fill="#ff84a1" stroke="none"/><circle cx="12" cy="4" r="3.5" fill="#ff84a1" stroke="none"/><path d="M-9 5Q0 15 9 5" fill="none" strokeWidth="2.6"/><path d="M24 -16c0-4 6-4 6 0 0 4-6 8-6 8s-6-4-6-8c0-4 6-4 6 0z" fill="#ff5d78" stroke="none"/></>}
        {showFace==='sad'&&<><path d="M-11 -6L-4 -8M11 -6L4 -8" fill="none" strokeWidth="2.2"/><circle cx="-7" cy="-1" r="2.6" fill="#3a2054"/><circle cx="7" cy="-1" r="2.6" fill="#3a2054"/><path d="M-10 3Q-13 9 -10 11Q-7 9 -10 3Z" fill="#4cc4f0" stroke="none"/><path d="M-7 10Q0 3 7 10" fill="none" strokeWidth="2.6"/></>}
        {showFace==='surprised'&&<><path d="M-11 -9Q-7 -13 -3 -9M3 -9Q7 -13 11 -9" fill="none" strokeWidth="2.2"/><circle cx="-7" cy="-2" r="4.3" fill="#fff"/><circle cx="7" cy="-2" r="4.3" fill="#fff"/><circle cx="-7" cy="-2" r="1.8" fill="#3a2054" stroke="none"/><circle cx="7" cy="-2" r="1.8" fill="#3a2054" stroke="none"/><ellipse cy="8" rx="4.5" ry="6" fill="#73264d"/><path d="M-24 -14L-30 -20M24 -14L30 -20M0 -26V-33" stroke="#ffbe2e" strokeWidth="2.6"/></>}
        {showFace==='neutral'&&<><path d="M-10 -6H-4M4 -6H10" fill="none" strokeWidth="2.2"/><circle cx="-7" cy="-1" r="2.5" fill="#3a2054"/><circle cx="7" cy="-1" r="2.5" fill="#3a2054"/><path d="M-6 7H6" fill="none" strokeWidth="2.4"/></>}
      </g>
    </g>
    {jump&&<path d="M-14 6Q0 16 14 6M-9 13Q0 21 9 13" fill="none" stroke="#ff8f3f" strokeWidth="2.6"/>}
  </g>;
}

function StageProp({scene,umbrella}:{scene:string;umbrella:boolean}){
  if(scene==='gift')return <g transform="translate(262 126)" stroke="#3a2054" strokeWidth="2"><rect x="-18" y="-12" width="36" height="30" rx="4" fill="#ff5d78"/><path d="M0 -12V18M-18 2H18" stroke="#ffd24c" strokeWidth="6"/><path d="M0 -12Q-12 -24 -14 -14Q-5 -10 0 -12Q5 -10 14 -14Q12 -24 0 -12Z" fill="#ffd24c"/></g>;
  if(scene==='spill')return <g transform="translate(258 142)" stroke="#3a2054" strokeWidth="2"><ellipse cy="4" rx="22" ry="6" fill="#ff8fb3"/><circle cx="-4" cy="-3" r="10" fill="#ff8fb3"/><polygon points="2,-4 26,-14 18,4" fill="#f3b664"/></g>;
  if(scene==='pop')return <g transform="translate(264 128)" stroke="#3a2054" strokeWidth="2"><path d="M0 -6Q-7 -12 0 -18Q7 -24 0 -30" fill="none" stroke="#ffd24c" strokeWidth="3"/><polygon points="0,-46 5,-35 16,-34 7,-27 10,-16 0,-22 -10,-16 -7,-27 -16,-34 -5,-35" fill="#ffd24c"/><rect x="-16" y="-6" width="32" height="24" rx="4" fill="#4aa3ff"/><path d="M-16 4H16" stroke="#ffd24c" strokeWidth="5"/></g>;
  if(scene==='welcome')return <g transform="translate(76 106)" stroke="#3a2054" strokeWidth="2"><path d="M-20 42V-12A20 20 0 0 1 20 -12V42Z" fill="#36c991"/><path d="M-14 42V-10A14 14 0 0 1 14 -10V42Z" fill="#fff3c4"/><circle cx="7" cy="12" r="5" fill="#ff9f3f"/><path d="M3 10L-3 2" stroke="#ff9f3f" strokeWidth="4" strokeLinecap="round"/></g>;
  if(scene==='applause')return <g transform="translate(180 162)" stroke="#3a2054" strokeWidth="2"><circle cx="-54" r="9" fill="#ffd1a9"/><circle cx="54" r="9" fill="#ffd1a9"/><path d="M-58 -5L-50 4M58 -5L50 4" stroke="#ff5d78" strokeWidth="3"/><path d="M-26 -11Q-18 -2 -10 -11M10 -11Q18 -2 26 -11" stroke="#36c991" strokeWidth="3" fill="none"/><circle cx="-18" cy="-11" r="6" fill="#ff5d78"/><circle cx="18" cy="-11" r="6" fill="#ff5d78"/></g>;
  if(scene==='puddle')return <ellipse cx="180" cy="154" rx="40" ry="8" fill="#4cc4f0" stroke="#2270a6" strokeWidth="2"/>;
  if(scene==='rain')return <g stroke="#3f9be8" strokeWidth="2.6" strokeLinecap="round">{[88,128,172,212,252].map((x,i)=><path key={x} d={`M${x} ${50+i%2*6}l-3 ${umbrella&&x>=160?3:26}`}/>)}<path d="M74 40A15 12 0 0 1 100 30A18 14 0 0 1 134 34A12 12 0 0 1 142 46H76Z" fill="#7aa4c9" stroke="#3a2054"/><path d="M214 42A14 12 0 0 1 240 31A16 14 0 0 1 272 35A12 12 0 0 1 280 47H216Z" fill="#7aa4c9" stroke="#3a2054"/></g>;
  if(scene==='music')return <g stroke="#3a2054" strokeWidth="2">{[[86,62,'#ff5d78'],[120,44,'#36c991'],[268,58,'#ff9f3f']].map(([x,y,c],i)=><g key={i} transform={`translate(${x} ${y})`}><path d="M6 12V-10L16 -14V6" fill="none" strokeWidth="3"/><circle cx="2" cy="12" r="5" fill={String(c)}/></g>)}</g>;
  if(scene==='door')return <g transform="translate(82 106)" stroke="#3a2054" strokeWidth="2.2"><path d="M-22 42V-14A22 22 0 0 1 22 -14V42Z" fill="#8b4f32"/><path d="M-14 42V-10A14 14 0 0 1 14 -10V42Z" fill="#ff9f3f"/><circle cx="8" cy="16" r="3" fill="#ffd24c"/></g>;
  if(scene==='duet')return <g transform="translate(108 148)" stroke="#3a2054" strokeWidth="2"><path d="M-8 -116V-62M8 -116V-62" stroke="#8b6b4a" strokeWidth="1.2" strokeDasharray="3 2"/><ellipse cy="-26" rx="16" ry="20" fill="#4aa3ff"/><circle cy="-52" r="15" fill="#4aa3ff"/><circle cx="-6" cy="-54" r="5" fill="#fff"/><circle cx="6" cy="-54" r="5" fill="#fff"/><circle cx="-6" cy="-54" r="2" fill="#3a2054"/><circle cx="6" cy="-54" r="2" fill="#3a2054"/><polygon points="0,-51 4,-45 -4,-45" fill="#ffd24c"/></g>;
  if(scene==='sleeper')return <g transform="translate(262 138)" stroke="#3a2054" strokeWidth="2"><ellipse cy="6" rx="26" ry="8" fill="#8a56c2"/><ellipse cy="-2" rx="16" ry="11" fill="#ff9f3f"/><circle cx="-11" cy="-6" r="8" fill="#ff9f3f"/><path d="M-16 -12L-14 -19L-9 -13M-9 -12L-5 -19L-4 -12" fill="#ff9f3f"/><path d="M-14 -6Q-11 -3 -8 -6" fill="none"/><text x="12" y="-16" fill="#fff5b8" stroke="none" fontSize="13" fontWeight="900">z z</text></g>;
  if(scene==='finale')return <g stroke="#3a2054" strokeWidth="1.6"><path d="M38 30Q180 54 322 30" fill="none" stroke="#ffd24c" strokeWidth="4"/>{[[90,38,'#ff5d78'],[135,42,'#36c991'],[180,44,'#ffd24c'],[225,42,'#4aa3ff'],[270,38,'#ff5d78']].map(([x,y,c],i)=><polygon key={i} points={`${Number(x)-10},${Number(y)-2} ${Number(x)+10},${Number(y)-2} ${x},${Number(y)+14}`} fill={String(c)}/>)}</g>;
  return null;
}

export function PuppetBoard({visual:v,interactive,revealed}:{visual:PuppetVisual;interactive:boolean;revealed:boolean}){
  const [prev,setPrev]=useState(v);
  const [pick,setPick]=useState<string|null>(null);
  if(prev!==v){setPrev(v);setPick(null);}
  const live=interactive&&!revealed;
  const chosen=revealed?v.goal:interactive?pick:null;

  const face:PuppetFace=v.mode==='face'?(chosen as PuppetFace|null)??'neutral':'neutral';
  const pose:PuppetPose=v.mode==='pose'?(chosen as PuppetPose|null)??'stand':v.scene==='finale'?'bow':'stand';
  const prop:PuppetProp=v.mode==='prop'?(chosen as PuppetProp|null)??'none':'none';
  const spot:PuppetSpot=v.mode==='spot'?(chosen as PuppetSpot|null)??v.start:'center';
  const cue:PuppetCue=v.mode==='cue'?(chosen as PuppetCue|null)??'plain':'plain';

  const px=v.mode==='spot'?SPOT_X[spot]:v.scene==='gift'||v.scene==='spill'||v.scene==='pop'||v.scene==='sleeper'?154:180;
  const py=pose==='jump'?124:148;
  const options:readonly string[]=v.options;
  const dark=v.scene==='night'||cue==='hush'||cue==='spotlight'||v.scene==='hero';
  const bg=v.scene==='rain'?'#b3dff5':cue==='hush'||v.scene==='night'?'#202b5e':cue==='spotlight'?'#201a44':v.scene==='hero'?'#42346b':cue==='confetti'?'#fff0d6':'#fff6dc';
  const activeKey=chosen??(v.mode==='spot'?v.start:v.mode==='face'?'neutral':v.mode==='pose'?'stand':v.mode==='prop'?'none':'plain');
  const status=(v.mode==='face'?'Expression: ':v.mode==='pose'?'Pose: ':v.mode==='prop'?'Prop: ':v.mode==='spot'?'Stage spot: ':'Stage cue: ')+PUPPET_LABELS[activeKey];
  const ariaLabel=`Puppet stage with ${SCENE_DESC[v.scene]}. ${status}.`;

  return <section className="jr-trip jr-puppets" aria-label="Puppet theatre">
    <svg viewBox="0 0 360 190" role="img" aria-label={ariaLabel}>
      <rect width="360" height="190" rx="18" fill="#46245e"/>
      <rect x="20" y="16" width="320" height="134" fill={bg}/>
      {dark&&<g fill="#ffe878">{[[68,48],[118,38],[244,44],[294,64]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="2.2"/>)}
        {(v.scene==='night'||cue==='hush')&&<path d="M276 38A13 13 0 1 0 292 54A10 10 0 1 1 276 38Z" fill="#ffd95e"/>}</g>}
      {(v.scene==='beam'||cue==='spotlight')&&<><polygon points={`${cue==='spotlight'?px:180},14 ${(cue==='spotlight'?px:180)-50},156 ${(cue==='spotlight'?px:180)+50},156`} fill="#ffe875" fillOpacity=".45"/>
        <ellipse cx={cue==='spotlight'?px:180} cy="153" rx="46" ry="8" fill="#ffd84d" fillOpacity=".8"/></>}
      {cue==='hush'&&<path d="M56 76Q72 68 88 76T120 76M214 66Q230 58 246 66T278 66" fill="none" stroke="#8fd3ff" strokeWidth="2.8" strokeLinecap="round"/>}
      {cue==='confetti'&&[[74,44,'#ff5d78'],[116,66,'#36c991'],[148,42,'#ffd24c'],[212,48,'#4aa3ff'],[246,72,'#ff5d78'],[282,46,'#36c991']].map(([x,y,c],i)=>
        <rect key={i} x={Number(x)} y={Number(y)} width="8" height="8" rx="2" transform={`rotate(${i*28} ${x} ${y})`} fill={String(c)}/>)}
      <rect x="20" y="146" width="320" height="28" fill="#d88446"/>
      <rect x="20" y="170" width="320" height="20" rx="6" fill="#9e5028"/>
      {[92,136,180,224,268].map(x=><circle key={x} cx={x} cy="176" r="4" fill="#ffe57f" stroke="#513186" strokeWidth="1.5"/>)}
      {v.mode==='spot'&&(['left','center','right'] as PuppetSpot[]).map(s=><ellipse key={s} cx={SPOT_X[s]} cy="156" rx="18" ry="4.5" fill="#ffe7a8" fillOpacity=".65" stroke="#8a4d22" strokeDasharray="3 2"/>)}
      <StageProp scene={v.scene} umbrella={prop==='umbrella'}/>
      <path d={`M${px-12} 14L${px-12} ${py-84}M${px+12} 14L${px+12} ${py-84}`} stroke="#9c7a54" strokeWidth="1.4" strokeDasharray="3 2"/>
      <g transform={`translate(${px} ${py})`}><Pip face={face} pose={pose} prop={prop} cape={v.scene==='hero'}/></g>
      <path d="M0 0H46Q32 76 42 156L26 176H0Z M360 0H314Q328 76 318 156L334 176H360Z" fill="#e53e63" stroke="#7d1935" strokeWidth="2"/>
      <path d="M0 108H35M360 108H325" stroke="#ffd24c" strokeWidth="5" strokeLinecap="round"/>
      <path d="M0 0H360V22Q300 32 240 20Q180 32 120 20Q60 32 0 22Z" fill="#d62854" stroke="#7d1935" strokeWidth="2"/>
    </svg>
    {live&&<>
      <output>{status}</output>
      <div>
        {options.map(opt=><button key={opt} type="button" aria-pressed={pick===opt} onClick={()=>setPick(opt)}>{PUPPET_LABELS[opt]}</button>)}
        <button type="button" onClick={()=>setPick(null)}>Reset</button>
      </div>
    </>}
  </section>;
}
