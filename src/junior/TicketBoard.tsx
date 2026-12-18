import {useState} from 'react';
import {fare,type Rides,type TicketVisual} from './tickets.mts';

function Wheel(){
  return <g transform="translate(88 48)" stroke="#493369" strokeWidth="3">
    <path d="M-23 38L0 0L23 38Z" fill="#ffb873"/>
    <circle r="32" fill="none"/>
    {[0,60,120,180,240,300].map((angle,i)=><g key={angle} transform={'rotate('+angle+')'}>
      <path d="M0 0V-32"/>
      <rect x="-10" y="-39" width="20" height="15" rx="6" fill={i%2?'#ff7895':'#ffdd52'} transform={'rotate(-'+angle+' 0 -32)'}/>
    </g>)}
    <circle r="8" fill="#fff"/>
  </g>;
}

export function TicketBoard({visual:v,interactive,revealed}:{visual:TicketVisual;interactive:boolean;revealed:boolean}){
  const [order,set]=useState<Rides>([0,0]);
  const counts=revealed?v.goal:order;
  const cost=fare(v,counts);
  const names=['Wheel','Boat'];
  const rule=v.wallet?'Start with '+v.wallet+' stars':v.triple?'3 wheel rides for '+v.triple+' stars': 'Stars per ride';
  const receipt=counts[0]+counts[1]+' rides · '+cost+' stars'+(v.wallet?' · '+(cost>v.wallet?cost-v.wallet+' over':v.wallet-cost+' left'):'');
  return <section className="jr-trip jr-tickets">
    <svg viewBox="0 0 360 190" role="img" aria-label={rule+'. '+names.map((n,i)=>n+' costs '+v.prices[i]+', selected '+counts[i]).join('. ')} textAnchor="middle" fill="#352359" fontSize="18">
      <rect width="360" height="190" rx="20" fill="#dcf7ff"/>
      <path d="M0 79Q76 60 165 79T360 76V118H0Z" fill="#76d2c4"/>
      <Wheel/>
      <g stroke="#453762" strokeWidth="3" strokeLinejoin="round">
        <path d="M265 9V66H314Z" fill="#ff8d63"/><path d="M258 20V66H226Z" fill="white"/>
        <path d="M214 65H319L304 84H230Z" fill="#ffcd45"/>
      </g>
      {names.map((name,i)=><g key={name} transform={'translate('+(i*174+9)+' 90)'}>
        <rect width="168" height="63" rx="12" fill="#fff"/>
        <text x="84" y="23">{name} · {v.prices[i]} ★</text>
        {Array.from({length:6},(_,j)=><g key={j} transform={'translate('+(10+j*25)+' 31)'}>
          <rect width="22" height="24" rx="4" stroke="#563f7b" strokeDasharray={j<counts[i]?'none':'3 3'} fill={j<counts[i]?'#ffd054':'white'}/>
          {j<counts[i]&&<text x="11" y="19">{j+1}</text>}
        </g>)}
      </g>)}
      <text x="180" y="179">{revealed?receipt:rule}</text>
    </svg>
    {interactive&&!revealed&&<>
      <output>{receipt}</output>
      <div>{names.map((name,i)=><span key={name}>
        {[-1,1].map(delta=><button type="button" key={delta} disabled={delta<0?!counts[i]:counts[i]>=6}
          aria-label={(delta<0?'Remove ':'Add ')+name} onClick={()=>set(i?[counts[0],counts[1]+delta]:[counts[0]+delta,counts[1]])}>
          {delta<0?'−':'+ '+name}
        </button>)}
      </span>)}<button type="button" onClick={()=>set([0,0])}>Reset</button></div>
    </>}
  </section>;
}
