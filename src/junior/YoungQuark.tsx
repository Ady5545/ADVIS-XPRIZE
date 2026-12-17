import React, { createContext, useContext, useId } from 'react';
import type { GuideMood } from '../brand/Guide';
import './young-quark.css';

export const AskQuark = createContext<(() => void) | null>(null);
const poses = {
  welcome: [-5, 12, -114], ask: [7, 22, -38], hint: [-6, 8, -116],
  retry: [3, 52, -52], explain: [-2, 27, -70], finish: [-4, 119, -119],
} satisfies Record<GuideMood, number[]>;

// A lightweight sibling of the Workstation robot for offline Junior activities.
export function JuniorRobot({mood = 'welcome', compact = false}: {mood?: GuideMood; compact?: boolean}) {
  const id = useId();
  const [tilt, left, right] = poses[mood];
  const ink = '#102436', blue = '#006e92', ice = '#a9cce5';
  const shell = 'url(#' + id + 'shell)';
  const sides = [-1,1];
  return <svg className="jr-mascot jr-young-quark" data-mascot="quark" data-mood={mood}
    viewBox={compact ? '28 7 144 106' : '0 0 200 184'} fill="none" aria-hidden="true" focusable="false"
    strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <linearGradient id={id+'shell'} x2=".25" y2="1">
        <stop stopColor="white"/><stop offset=".5" stopColor="#f7fbff"/>
        <stop offset=".78" stopColor="#dbeaf7"/><stop offset="1" stopColor={ice}/>
      </linearGradient>
      <linearGradient id={id+'glass'} x2=".2" y2="1">
        <stop stopColor="#345977"/><stop offset=".55" stopColor={ink}/><stop offset="1" stopColor="#143c59"/>
      </linearGradient>
    </defs>
    {!compact && <>
      <ellipse cx="100" cy="175" rx="39" ry="4" fill={ink} opacity=".12"/>
      {sides.map(side => <ellipse key={side} cx="100" cy="61" rx="88" ry="34" transform={'rotate('+side*28+' 100 61)'} stroke={blue} strokeWidth="3"/>)}
      <circle cx="166" cy="16" r="5" fill="#ffc952" stroke="#86520a" strokeWidth="1.5"/>
      {sides.map(side => <g key={side} transform={'translate('+(100+side*17)+' 135)'}>
        <rect x="-10" width="20" height="24" rx="7" fill={ink}/>
        <rect x="-13" y="8" width="26" height="18" rx="6" fill={shell} stroke={blue} strokeWidth="2"/>
        <rect x="-15" y="22" width="30" height="13" rx="6" fill={ink}/>
        <path d="M-7 29H7" stroke={ice} strokeWidth="3"/>
      </g>)}
      <rect x="70" y="85" width="60" height="58" rx="19" fill={ink}/>
      <path d="M74 118h52l-6 19H80Z" fill={ice}/>
      <rect x="68" y="94" width="64" height="28" rx="11" fill={shell} stroke={blue} strokeWidth="2"/>
      <rect x="91" y="102" width="18" height="30" rx="7" fill={blue}/>
      <path d="M100 109v13" stroke="#ffdc77" strokeWidth="6"/>
      {sides.map(side => <g key={side} transform={'translate('+(100+side*34)+' 106)'}>
        <g transform={'rotate('+(side<0?left:right)+')'}>
          <rect x="-7" y="-2" width="14" height="34" rx="6" fill={ink}/>
          <circle cy="2" r="12" fill={shell} stroke={blue} strokeWidth="2"/>
          <circle cy="19" r="7" fill={blue}/>
          <g className={side===1 && mood==='welcome'?'jr-quark-wave':''}>
            <rect x="-9" y="32" width="18" height="17" rx="7" fill={ink}/>
            <rect x="-11" y="22" width="22" height="17" rx="6" fill={shell} stroke={blue} strokeWidth="2"/>
            <path d="M-9 40l-3 4" stroke={ink} strokeWidth="7"/>
          </g>
        </g>
      </g>)}
    </>}
    <g transform={'rotate('+tilt+' 100 62)'}>
      <rect x="35" y="47" width="130" height="33" rx="12" fill={blue} stroke={ink} strokeWidth="2.5"/>
      <rect x="44" y="21" width="112" height="77" rx="28" fill={shell} stroke="#365978" strokeWidth="2.8"/>
      <path d="M68 30Q75 25 89 26H120" stroke="white" strokeWidth="4"/>
      <rect x="50" y="36" width="100" height="51" rx="20" fill={'url(#'+id+'glass)'} stroke="white" strokeWidth="2"/>
      <path d="M60 50Q64 42 76 42H115" stroke={ice} strokeWidth="2" opacity=".6"/>
      <g stroke="#d5f1ff" strokeWidth="8">
        {mood==='finish' ? <path d="M71 62q8-12 16 0m26 0q8-12 16 0"/> : <path d="M77 65l4-12m38 12 4-12"/>}
      </g>
      <path d={mood==='finish'?'M91 71q9 13 18 0':'M94 72q6 6 12 0'} stroke="#e7f6ff" strokeWidth="3"/>
      <path d="M67 71h5m56 0h5" stroke="#ffad91" strokeWidth="4"/>
      <path d="M90 92h20" stroke={blue} strokeWidth="3"/>
    </g>
    {!compact && mood==='finish' && <path d="M24 32v18m-9-9h18m143 72v16m-8-8h16" stroke="#ed9426" strokeWidth="5"/>}
  </svg>;
}

export function YoungQuark(props: { mood?: GuideMood; compact?: boolean }) {
  const ask = useContext(AskQuark);
  return ask ? <button type="button" className="jr-ask-quark" aria-haspopup="dialog" aria-label="Ask Quark" onClick={ask}>
    <JuniorRobot {...props}/>{!props.compact && <span>Ask Quark</span>}
  </button> : <JuniorRobot {...props}/>;
}

export function QuarkBadge() {
  return <span style={{width:34, display:'block'}}><JuniorRobot compact/></span>;
}
