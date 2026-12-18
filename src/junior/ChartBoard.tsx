import { useState } from 'react';
import type { ChartVisual } from './charts.mts';
import './charts.css';

function Crop({row}:{row:number}){
  if(row===1)return <>
    <path d="M12 6L12 0M14 8L20 4M16 10L22 10" stroke="#178154" strokeWidth="3" strokeLinecap="round"/>
    <path d="M1 21L8 6Q13 2 18 11L17 14Z" fill="#ff942d" stroke="#ac4812" strokeWidth="1.5"/>
    <path d="M7 10L10 12M5 15L7 16" stroke="#ac4812" strokeWidth="1.8"/>
  </>;
  return <>
    <path d="M11 8L10 1" stroke="#76402a" strokeWidth="2"/>
    <path d="M11 6Q12 0 20 1Q17 7 11 6" fill="#228156"/>
    {row===0
      ? <path d="M11 7C-2 -1 0 23 9 21H13C22 23 25 -1 11 7Z" fill="#fa5262" stroke="#9a2245" strokeWidth="1.6"/>
      : <path d="M11 5C5 5 9 9 4 12C-4 24 26 24 18 12C13 9 17 5 11 5Z" fill="#badb42" stroke="#4b7616" strokeWidth="1.6"/>}
    <ellipse cx="7" cy="14" rx="1.4" ry="2.5" fill="#fff9db"/>
  </>;
}

export function ChartBoard({visual,interactive,revealed}:{
  visual:ChartVisual;interactive:boolean;revealed:boolean;
}){
  const [tick,setTick]=useState(0);
  const {counts,labels,unit,evidence,style}=visual;
  const max=Math.max(...counts);
  const pictures=style==='pictures';
  const start=counts.length===4?108:78;
  const spacing=(304-start)/max;
  const height=counts.length*36+43;
  const explore=interactive&&!revealed;
  const key=pictures?'1 picture = '+unit:'1 step = '+unit;
  const summary=labels.map((label,i)=>label+' '+counts[i]+(pictures?' pictures':' steps')).join(', ');
  return <section className="jr-charts" aria-label="Garden chart">
    <svg viewBox={'0 0 320 '+height} role="img" aria-label={key+'. '+summary}>
      <rect width="320" height={height} rx="14" fill="#fff4d9"/>
      <text x="160" y="20" textAnchor="middle">{key}</text>
      {counts.map((n,i)=>{
        const marked=revealed&&evidence.includes(i);
        return <g key={labels[i]} transform={'translate(0 '+(30+36*i)+')'} data-evidence={marked||undefined}>
          <rect x="4" width="312" height="32" rx="9" fill={marked?'#d4f8dc':'#fffefa'} stroke={marked?'#18714d':'none'} strokeWidth="2"/>
          <text x="9" y="21">{labels[i]}</text>
          {pictures ? Array.from({length:n},(_,j)=>
            <g key={j} transform={'translate('+(start+(j+.5)*spacing-11)+' 5)'}><Crop row={i}/></g>
          ) : <rect x={start} y="5" width={spacing*n} height="22" rx="4" fill={['#cc3267','#067e85','#7548ba','#bc540e'][i]}/>}
        </g>;
      })}
      {Array.from({length:max+1},(_,i)=>
        <g key={i} transform={'translate('+(start+i*spacing)+' 0)'}>
          <path d={'M0 28V'+(height-16)} stroke="#575377" strokeOpacity=".38" strokeDasharray="3 3"/>
          {!pictures&&<text textAnchor="middle" y={height-2} fontSize="15">{i*unit}</text>}
        </g>
      )}
      {explore&&<g transform={'translate('+(start+tick*spacing)+' 0)'}>
        <path d={'M0 27V'+(height-14)} stroke="#31206d" strokeWidth="3"/>
        <path d="M-6 24H6L0 33Z" fill="#31206d"/>
      </g>}
    </svg>
    {explore&&<>
      <div className="jr-chart-guide">
        <button type="button" aria-label="Move guide left" disabled={!tick} onClick={()=>setTick(tick-1)}>←</button>
        <output>{unit===1?'Count '+tick:tick+' × '+unit+' = '+tick*unit}</output>
        <button type="button" aria-label="Move guide right" disabled={tick===max} onClick={()=>setTick(tick+1)}>→</button>
      </div>
      <p>Move the line to the end of a row.</p>
    </>}
  </section>;
}
