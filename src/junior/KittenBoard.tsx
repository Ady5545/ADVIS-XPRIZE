import {useState} from 'react';
import {kittenTrail,places,type KittenVisual} from './kitten.mts';

function Scene({place}:{place:KittenVisual['trail'][number]}){
  const x=place==='tree'?37:54,y=place==='bench'?52:place==='table'?85:65;
  return <g stroke="#4b3058" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
    <rect x="1.5" y="1.5" width="105" height="116" rx="14" fill="#c3ecff"/>
    <path d="M3 89Q55 72 105 89V103Q105 116 92 116H16Q3 116 3 103Z" fill="#9ee2a2" stroke="none"/>
    {place==='tree'&&<><path d="M73 97V42H86V97Z" fill="#a96646"/><path d="M65 58C43 54 50 32 59 32C59 9 93 9 93 31Q113 53 91 59Z" fill="#43bc83"/></>}
    {place==='bench'&&<><path d="M21 78V99M87 78V99" strokeWidth="7"/><rect x="10" y="71" width="88" height="12" rx="4" fill="#fb9e42"/></>}
    {place==='table'&&<><path d="M17 43V106M91 43V106" strokeWidth="7"/><rect x="7" y="34" width="94" height="12" rx="4" fill="#b785ed"/></>}
    <g transform={'translate('+x+' '+y+')'}>
      <path d="M10 16Q29 15 23 1" fill="none" strokeWidth="6"/>
      <ellipse cy="8" rx="15" ry="12" fill="#ff962e"/>
      <path d="M-19-8L-18-27L-8-20Q0-22 8-20L18-27L19-8C19 9-19 9-19-8Z" fill="#ffb14a"/>
      <path d="M-7-10V-8M7-10V-8M-2-4L0-2L2-4M-12-4L-24-6M12-4L24-6M0-20V-16" fill="none"/>
      <path d="M-10 6H10" stroke="#b41953" strokeWidth="4"/>
    </g>
    {place==='basket'&&<><path d="M15 69L23 101H85L93 69Z" fill="#ffcf53"/><path d="M18 80H90M21 91H87M36 69L40 101M54 69V101M72 69L68 101" stroke="#9d5422"/></>}
    {place==='pot'&&<><path d="M26 62L34 103H74L82 62Z" fill="#ff7762"/><rect x="19" y="57" width="70" height="13" rx="4" fill="#ef535d"/><circle cx="54" cy="85" r="7" fill="#fff4b2"/></>}
  </g>;
}

export function KittenBoard({visual:v,interactive,revealed}:{visual:KittenVisual;interactive:boolean;revealed:boolean}){
  const [pick,setPick]=useState<number|null>(null);
  const selection=revealed?v.focus:interactive?pick:null;
  const caption=selection===null?'Tap a picture or its number':(selection+1)+'. '+places[v.trail[selection]];
  return <section className="jr-trip jr-kitten">
    <svg viewBox="0 0 360 170" role="img" aria-label={kittenTrail(v)+(selection===null?'':' Selected '+caption)}>
      {v.trail.map((place,i)=><g key={place} onClick={interactive&&!revealed?()=>setPick(i):undefined}
        style={{cursor:interactive&&!revealed?'pointer':undefined}} transform={'translate('+(6+120*i)+' 6)'}>
        <Scene place={place}/>
        {selection===i&&<rect x="-3" y="-3" width="114" height="125" rx="18" stroke="#b92c73" strokeWidth="5" fill="none"/>}
        <circle cx="54" cy="144" r="17" fill={i===selection?'#b92c73':'#4d3975'}/>
        <text x="54" y="151" textAnchor="middle" fontSize="21" fontWeight="900" fill="#fff">{i+1}</text>
      </g>)}
    </svg>
    {interactive&&!revealed&&<>
      <output>{caption}</output>
      <div>{v.trail.map((p,i)=><button key={p} type="button" aria-label={'Picture '+(i+1)}
        aria-pressed={selection===i} onClick={()=>setPick(i)}>{i+1}</button>)}
        <button type="button" onClick={()=>setPick(null)}>Reset</button></div>
    </>}
  </section>;
}
