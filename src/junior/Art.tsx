import React, { useState } from 'react';
import type { Token, Visual } from './learning.mts';

const names: Record<Token,string> = {mango:'mango',apple:'apple',star:'star',circle:'circle',triangle:'triangle',leaf:'leaf',seed:'seed',water:'watering can',sprout:'sprout',flower:'flower',bird:'bird',sun:'sun',book:'book'};
export function Art({token}: {token:Token}) {
  let shape: React.ReactNode;
  switch(token) {
    case 'mango': shape=<><path d="M42 17C65 13 79 33 70 54 63 74 41 84 26 69 9 52 20 23 42 17Z" fill="#ffb52f" stroke="#b85b24" strokeWidth="3"/><path d="M45 19Q48 5 66 7Q63 20 45 19" fill="#359465"/><path d="M32 29Q20 45 28 55" stroke="#ffe39e" strokeWidth="5" strokeLinecap="round" fill="none"/></>;break;
    case 'apple': shape=<><path d="M44 22C20 7 9 35 19 59 27 78 40 77 48 70 62 82 80 62 79 40 78 20 61 11 48 22Z" fill="#ef655d" stroke="#b84045" strokeWidth="3"/><path d="M48 23Q43 8 55 6" fill="none" stroke="#74483c" strokeWidth="5"/><path d="M50 16Q59 1 74 10Q65 23 50 16" fill="#39936b"/></>;break;
    case 'star': shape=<path d="M48 9 60 34 87 38 67 58 72 85 48 72 24 85 29 58 9 38 36 34Z" fill="#ffcb55" stroke="#bf7827" strokeWidth="3" strokeLinejoin="round"/>;break;
    case 'circle': shape=<circle cx="48" cy="48" r="34" fill="#80c9f4" stroke="#3375ae" strokeWidth="4"/>;break;
    case 'triangle': shape=<path d="M48 11 86 80 10 80Z" fill="#bd9df5" stroke="#7557b5" strokeWidth="4" strokeLinejoin="round"/>;break;
    case 'leaf': shape=<><path d="M14 69Q10 11 83 12Q88 81 25 79Z" fill="#74c99b" stroke="#277c55" strokeWidth="3"/><path d="M15 88Q38 59 67 29M37 62 32 38M51 47 70 48" stroke="#277c55" strokeWidth="4" fill="none" strokeLinecap="round"/></>;break;
    case 'seed':shape=<><path d="M10 70Q48 46 86 70V84H10Z" fill="#d9a474"/><ellipse cx="48" cy="55" rx="17" ry="11" transform="rotate(-27 48 55)" fill="#a35c39"/><path d="M44 50 55 58" stroke="#f0c49b" strokeWidth="3"/></>;break;
    case 'water':shape=<><path d="M32 35H68V74H32Z" fill="#7bc8e8" stroke="#397ca7" strokeWidth="3"/><path d="M68 42Q94 42 82 63L68 63M32 57 9 39 15 30 35 47" fill="none" stroke="#397ca7" strokeWidth="6" strokeLinejoin="round"/><path d="M10 20 6 13M19 19 20 10M28 25 34 18" stroke="#45aee0" strokeWidth="4" strokeLinecap="round"/></>;break;
    case 'sprout':shape=<><path d="M10 73Q48 53 86 73V86H10Z" fill="#d9a474"/><path d="M48 73V34" stroke="#32845b" strokeWidth="5" strokeLinecap="round"/><path d="M48 49Q18 51 14 22Q43 19 48 49M48 37Q51 8 82 13Q79 42 48 37" fill="#69c68c" stroke="#32845b" strokeWidth="2"/></>;break;
    case 'flower':shape=<><path d="M48 87V44M48 70Q32 51 19 64Q28 79 48 75M48 65Q67 46 78 58Q68 77 48 73" fill="#75c795" stroke="#35835c" strokeWidth="4"/>{[0,60,120,180,240,300].map(a=><ellipse key={a} cx="48" cy="17" rx="11" ry="15" fill="#f38db8" transform={'rotate('+a+' 48 37)'}/>)}<circle cx="48" cy="37" r="13" fill="#ffd660"/></>;break;
    case 'bird':shape=<><path d="M16 53 5 42 25 43Q36 21 59 30Q70 14 84 27Q92 42 77 49Q78 72 48 74 26 72 16 53" fill="#83b5ef" stroke="#4d76b0" strokeWidth="3"/><path d="M38 48Q63 43 59 61Q41 70 38 48" fill="#4d76b0"/><circle cx="77" cy="34" r="3" fill="#223249"/><path d="M85 38 95 44 84 45" fill="#ffb954"/><path d="M43 74V84M57 74V84" stroke="#b97836" strokeWidth="3"/></>;break;
    case 'sun':shape=<><circle cx="48" cy="48" r="25" fill="#ffd260" stroke="#db9539" strokeWidth="3"/>{[0,45,90,135,180,225,270,315].map(a=><path key={a} d="M48 7V16" stroke="#db9539" strokeWidth="5" strokeLinecap="round" transform={'rotate('+a+' 48 48)'}/>)}</>;break;
    case 'book':shape=<><path d="M8 22Q29 16 48 29Q67 16 88 22V75Q66 69 48 83Q29 69 8 75Z" fill="#fff8dd" stroke="#8161b3" strokeWidth="4" strokeLinejoin="round"/><path d="M48 29V83M19 37Q31 35 39 42M19 49Q31 47 39 54M57 42Q66 35 78 37M57 54Q66 47 78 49" stroke="#8161b3" strokeWidth="3" fill="none" strokeLinecap="round"/></>;break;
  }
  return <svg className="jr-art" viewBox="0 0 96 96" role="img" aria-label={names[token]}>{shape}</svg>;
}
export function Mascot() {
  return <svg className="jr-mascot" viewBox="0 0 260 230" aria-hidden="true">
    <ellipse cx="131" cy="211" rx="80" ry="12" fill="#d4e5c5"/>
    <path d="M90 183 78 207H110L119 186M144 184 153 207H184L171 182" fill="#795ac5" stroke="#514287" strokeWidth="4" strokeLinejoin="round"/>
    <path d="M60 107Q20 105 30 143Q40 163 68 151M196 107Q237 105 227 142Q218 162 189 151" fill="#f9c85b" stroke="#c88933" strokeWidth="4"/>
    <path d="M130 32Q120 11 145 4Q165 4 160 20Q155 32 130 32" fill="#5ab889" stroke="#348360" strokeWidth="3"/>
    <rect x="56" y="36" width="148" height="155" rx="66" fill="#ffdf80" stroke="#b97f32" strokeWidth="4"/>
    <rect x="69" y="65" width="122" height="84" rx="33" fill="#fff9e8" stroke="#e6b755" strokeWidth="3"/>
    <ellipse cx="101" cy="104" rx="8" ry="12" fill="#37466d"/><ellipse cx="159" cy="104" rx="8" ry="12" fill="#37466d"/>
    <circle cx="98" cy="100" r="2.5" fill="white"/><circle cx="156" cy="100" r="2.5" fill="white"/>
    <path d="M121 122Q130 132 139 122" stroke="#37466d" strokeWidth="4" strokeLinecap="round" fill="none"/>
    <ellipse cx="84" cy="122" rx="9" ry="5" fill="#f9a0a0"/><ellipse cx="176" cy="122" rx="9" ry="5" fill="#f9a0a0"/>
    <path d="M120 165 130 153 140 165 130 177Z" fill="#795ac5"/>
    <path d="M26 39 35 24 44 39 35 54Z" fill="#ffcf58"/><path d="M220 31 226 20 232 31 226 42Z" fill="#9a82d8"/>
    <circle cx="19" cy="79" r="5" fill="#89cbb0"/><circle cx="240" cy="75" r="5" fill="#e99eb1"/>
  </svg>;
}
export function ActivityVisual({visual,paired,revealed,interactive}: {visual:Visual;paired:boolean;revealed:boolean;interactive:boolean}) {
  const [marked,setMarked]=useState<string[]>([]);
  function toggle(id:string){setMarked(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
  if(visual.kind==='story') return <ol className="jr-story">{visual.frames.map((frame,i)=><li key={i}><span className="jr-frame-number">{i+1}</span><Art token={frame.token}/><span>{frame.caption}</span></li>)}</ol>;
  if(visual.kind==='sequence') return <div className="jr-sequence" aria-label="Sequence">{visual.items.map((item,i)=><div key={i} className="jr-sequence-item">{typeof item==='number'||item==='?'?<span className="jr-number">{item}</span>:<Art token={item}/>}</div>)}</div>;
  if(paired && visual.groups.length===2){
    const [a,b]=visual.groups;
    return <div className="jr-pairs" aria-label="One-to-one matching">
      <div className="jr-pair-heading"><span>Group A</span><span>Group B</span></div>
      {Array.from({length:Math.max(a.length,b.length)},(_,i)=><div className="jr-pair" key={i}><div>{a[i]?<Art token={a[i]}/>:<span aria-label="No partner">—</span>}</div><span aria-hidden="true" className={a[i]&&b[i]?'jr-link':'jr-unpaired'}>{a[i]&&b[i]?'':'extra'}</span><div>{b[i]?<Art token={b[i]}/>:<span aria-label="No partner">—</span>}</div></div>)}
    </div>;
  }
  return <div className={'jr-groups'+(visual.groups.length===1?' jr-single':'')}>{visual.groups.map((items,i)=><div key={i} className={'jr-group'+(visual.spread&&i===1?' jr-spread':'')} role="group" aria-label={visual.labels?('Group '+visual.labels[i]):'Objects to count'}>{visual.labels&&<strong>Group {visual.labels[i]}</strong>}<div className="jr-objects">{items.map((token,j)=>{
    const id=i+':'+j, removed=Boolean(revealed&&visual.takeAway&&j>=items.length-visual.takeAway);
    const isMarked=marked.includes(id);
    return interactive&&!revealed?<button type="button" key={id} className={'jr-counter'+(isMarked?' jr-marked':'')} aria-label={'Mark '+token+' '+(j+1)+(visual.labels?' in group '+visual.labels[i]:'')} aria-pressed={isMarked} onClick={()=>toggle(id)}><Art token={token}/></button>:<div key={id} className={'jr-counter-static'+(removed?' jr-removed':'')} aria-label={removed?'Taken away':undefined}><Art token={token}/>{removed&&<span aria-hidden="true" className="jr-cross">×</span>}</div>;
  })}</div></div>)}</div>;
}
