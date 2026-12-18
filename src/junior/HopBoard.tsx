import { useState, type CSSProperties } from 'react';
import type { HopVisual } from './hops.mts';
import './hops.css';

export function Frog(){
  return <g stroke="#185444" strokeWidth="3" strokeLinejoin="round" fill="#8bdc59">
    <ellipse cx="48" cy="86" rx="40" ry="6" fill="#075a74" opacity=".24" stroke="none"/>
    <ellipse cx="48" cy="62" rx="30" ry="22"/>
    <ellipse cx="48" cy="67" rx="20" ry="16" fill="#fff5ad" stroke="none"/>
    <path d="M25 32C8 9 44 4 43 25H53C52 4 88 9 71 32C103 62 -7 62 25 32Z"/>
    <ellipse cx="48" cy="44" rx="39" ry="21"/>
    {[30,66].map(x=><g key={x}>
      <circle cx={x} cy="27" r="14"/>
      <circle cx={x} cy="27" r="10" fill="white" stroke="none"/>
      <circle cx={x+1} cy="27" r="6" fill="#162a3e" stroke="none"/>
      <circle cx={x+3} cy="24" r="2.5" fill="white" stroke="none"/>
      <ellipse cx={x} cy="46" rx="6" ry="3.5" fill="#ff938c" stroke="none"/>
      <ellipse cx={x} cy="80" rx="14" ry="6"/>
    </g>)}
    <path d="M38 47Q48 59 58 47" fill="none" strokeLinecap="round"/>
  </g>;
}

export function HopBoard({visual,interactive,revealed}:{
  visual:HopVisual;interactive:boolean;revealed:boolean;
}){
  const {labels,start,hops}=visual;
  const [{pad,from},move]=useState({pad:start,from:start});
  const here=revealed?start+hops:interactive?pad:start;
  const x=(i:number)=>26+i*308/(labels.length-1);
  const direction=Math.sign(here-start);
  const explore=interactive&&!revealed;
  return <section className="jr-hops" aria-label="Frog number line">
    <svg viewBox="0 0 360 162" role="img" aria-label={'Frog on '+labels[here]+'. Pads from left to right, '+labels.join(', ')}>
      <rect width="360" height="162" rx="18" fill="#bef2ff"/>
      <circle cx="305" cy="28" r="17" fill="#ffcf50"/>
      <path d="M51 33Q38 25 53 21Q66 -1 81 21Q104 20 94 33Z" fill="white"/>
      <path d="M0 54Q45 12 120 56T247 52Q303 34 360 55V75H0Z" fill="#70cbc1"/>
      <path d="M0 62Q70 72 139 62T280 62T360 62V135H0Z" fill="#42b9d4"/>
      <path d="M8 118Q45 112 80 118T158 118M240 73H279M96 77H130" stroke="#b6eff7" strokeWidth="3" fill="none" strokeLinecap="round"/>
      {labels.map((label,i)=><g key={label} transform={'translate('+x(i)+' 0)'}>
        <path d="M-17 100A17 8 0 1 0 -12 94L0 99Z" fill={i===start?'#ffe783':'#c3f786'} stroke="#175e57" strokeWidth="2"/>
        <path d="M0 114V124" stroke="#124164" strokeWidth="2"/>
        <text y="148" textAnchor="middle" fill="#102c57" fontWeight="850" fontSize="19">{label}</text>
      </g>)}
      <path d="M26 119H334" stroke="#124164" strokeWidth="2"/>
      {Array.from({length:Math.abs(here-start)},(_,i)=>{
        const from=start+i*direction;
        return <path className="jr-hop-arc" key={i} d={'M'+x(from)+' 91 Q'+x(from+direction/2)+' 40 '+x(from+direction)+' 91'}
          stroke="#54277a" strokeWidth="3" strokeDasharray="4 3" fill="none"/>;
      })}
      <g transform={'translate('+(x(here)-24)+' 54) scale(.5)'}>
        <g className={explore&&pad!==from?'jr-hopping':''} key={here}
          style={{'--hop-offset':2*(x(from)-x(here))+'px'} as CSSProperties}><Frog/></g>
      </g>
    </svg>
    {explore&&<>
      <output>On {labels[here]}</output>
      <div className="jr-hop-actions">
        <button type="button" aria-label="Hop left" disabled={!here} onClick={()=>move({pad:here-1,from:here})}>← Hop</button>
        <button type="button" disabled={here===start} onClick={()=>move({pad:start,from:start})}>Reset</button>
        <button type="button" aria-label="Hop right" disabled={here===labels.length-1} onClick={()=>move({pad:here+1,from:here})}>Hop →</button>
      </div>
    </>}
  </section>;
}
