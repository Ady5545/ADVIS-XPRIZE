import {useState} from 'react';
import {actions,type ActingVisual} from './acting.mts';

export function ActingBoard({visual:v,interactive,revealed}:{visual:ActingVisual;interactive:boolean;revealed:boolean}){
  const [trial,set]=useState<keyof typeof actions|null>(null);
  const pose=revealed?v.answer:trial;
  const sleepy=pose==='nap', swift=pose==='dash', airborne=pose==='hop'||pose==='fly';
  const x=pose==='hide'?69:swift?249:180;
  const y=pose==='fly'?53:pose==='hop'?79:sleepy?130:113;
  const caption=pose?actions[pose]:'Pip is ready';
  return <section className="jr-trip jr-acting">
    <strong>{v.line}</strong>
    <svg viewBox="0 0 360 184" role="img" aria-label={caption} stroke="#38265e" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <rect width="360" height="184" rx="18" fill="#c7f3ff" stroke="none"/>
      <circle cx="311" cy="38" r="23" fill="#ffce5c" stroke="none"/>
      <path d="M21 44Q12 29 35 27C37 5 74 7 77 30Q98 28 94 44Z" fill="white" stroke="none"/>
      <path d="M2 135Q61 67 158 128Q249 86 358 119V164Q358 182 339 182H20Q2 182 2 164Z" fill="#9cdb90" stroke="none"/>
      {swift&&<path d="M105 105H180M136 119H166M121 132H184" strokeWidth="6" stroke="#83549f"/>}
      <ellipse cx={x} cy="158" rx={airborne?20:40} ry="6" fill="#50886e" stroke="none"/>
      <g transform={'translate('+x+' '+y+') rotate('+(sleepy?-24:swift?15:pose==='creep'?8:0)+')'}>
        {!sleepy&&<path d={swift?'M-9 25L-33 44H-23M10 25L34 33H42':pose==='creep'?'M-9 25V43H0M9 25L21 15L32 18':'M-10 25V42H-2M9 25V42H18'} fill="none" strokeWidth="5"/>}
        <path d="M-23 2L-59 -11L-44 15L-20 21" fill="#6383e9"/>
        <path d="M-19 -24Q-29 -54 -8 -37Q3 -53 4 -27" fill="#ff8582"/>
        <ellipse rx="36" ry="32" fill="#38c4e6"/>
        <ellipse cx="7" cy="11" rx="22" ry="17" fill="#fff5d6" stroke="none"/>
        <path d={pose==='fly'?'M-14 5Q-64 1 -64 -40Q-15 -37 -14 5Z':'M-9 2Q-14 32 -46 12Q-32 -13 -9 2Z'} fill="#5883e6"/>
        {sleepy||pose==='beam'?<path d={sleepy?'M8 -10Q15 -3 23 -10':'M8 -6Q15 -21 23 -6'} fill="none" strokeWidth="4"/>:
          <><circle cx="15" cy="-10" r="9" fill="#fff"/><circle cx="18" cy="-9" r="4" fill="#38265e"/></>}
        <path d={pose==='sing'||pose==='beam'?'M27 0L53 -6L41 11L28 15Z':'M28 -2L49 4L29 10Z'} fill="#ffb53e"/>
        {pose==='beam'&&<path d="M5 6Q14 23 28 6Z" fill="#ed5e78"/>}
        {pose==='cry'&&<path d="M15 0Q0 21 15 22Q30 21 15 0Z" fill="#5999ff"/>}
        {pose==='shake'&&<path d="M-67 -23l-9 14 9 11 -9 13M63 -23l9 14 -9 11 9 13" fill="none" strokeWidth="5"/>}
        {pose==='hop'&&<path d="M-26 52L-30 65M0 54V70M26 52L30 65" stroke="#7042aa"/>}
      </g>
      {sleepy&&<text x="221" y="80" fontSize="28" fill="#473777" stroke="none">Z z z</text>}
      {pose==='sing'&&<path d="M248 86V55L278 47V78M248 86a9 7 0 1 1 -1 -3M278 78a9 7 0 1 1 -1 -3" strokeWidth="5" fill="#974a98"/>}
      <path d="M5 163Q-2 127 25 124Q18 104 43 107Q73 76 91 114Q128 109 118 144Q136 162 112 166Z" fill="#37bb83"/>
      {[21,52,94].map((cx,i)=><circle key={cx} cx={cx} cy={i===1?126:144} r="7" fill="#ffdf6a"/>)}
    </svg>
    {interactive&&!revealed&&<>
      <output>{pose?caption:'Choose an action for Pip.'}</output>
      <div>{v.poses.map(p=><button type="button" key={p} aria-pressed={pose===p} onClick={()=>set(p)}>Try {p}</button>)}
        <button type="button" onClick={()=>set(null)}>Reset</button></div>
    </>}
  </section>;
}
