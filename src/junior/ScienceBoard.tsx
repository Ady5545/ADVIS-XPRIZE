import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import type { ScienceVisual } from './science.mts';
import './science.css';

function GlobeUnavailable({onFallback}:{onFallback:()=>void}) {
  useEffect(onFallback,[onFallback]);
  return <></>;
}

const EarthGlobe = lazy(() => import('./EarthGlobe').catch(() => ({
  default: GlobeUnavailable,
})));

const labels = {
  shadows: ['Low left', 'High left', 'Low right'],
  sprout: ['A bean in damp soil', 'A root grows down', 'A shoot grows up', 'The leaves open'],
  rain: ['The Sun warms the lake', 'Invisible vapour rises', 'Cloud drops form', 'Rain falls'],
  earth: ['Day', 'Sunset', 'Night', 'Sunrise'],
};

function Sun({x,y}: {x:number; y:number}) {
  return <g transform={`translate(${x} ${y})`}>
    {Array.from({length:12},(_,i)=><path key={i} transform={'rotate('+30*i+')'} d="M0 -28v-7" stroke="#e89923" strokeWidth="4" strokeLinecap="round"/>)}
    <circle r="21" fill="#ffce54" stroke="#de8c24" strokeWidth="2"/>
  </g>;
}

function Shadows({frame}: {frame:number}) {
  const [x,y] = [[60,82],[115,38],[300,82]][frame];
  // Extend the ray from the lamp through the top of the post to the tabletop.
  const tip = 180 + (180-x)*42/(128-y);
  const angle = Math.atan2(128-y,180-x)*180/Math.PI;
  return <>
    <path d="M0 170H360V210H0Z" fill="#94cdbd"/>
    <path d={`M${x} ${y}L${tip} 170H${180}Z`} fill="#ffdc72" opacity=".7"/>
    <path d={`M${x} ${y}L${tip} 170`} stroke="#bb7626" strokeWidth="2" strokeDasharray="6 5"/>
    {Array.from({length:17},(_,i)=><path key={i} d={'M'+(i*20+20)+' 186v9'} stroke="#387c76" strokeWidth="2"/>)}
    <path d={'M180 174H'+tip} stroke="#344368" strokeWidth="9" strokeLinecap="round"/>
    <rect x="173" y="128" width="14" height="45" rx="3" fill="#d36c48" stroke="#934e36" strokeWidth="2"/>
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <rect x="-49" y="-9" width="40" height="18" rx="6" fill="#405281"/>
      <path d="M-20 -9L-3 -17V17L-20 9Z" fill="#617db8" stroke="#364866" strokeWidth="2"/>
      <rect x="-5" y="-16" width="7" height="32" rx="3" fill="#ffe184"/>
      <rect x="-37" y="-12" width="10" height="6" rx="2" fill="#dd674a"/>
    </g>
  </>;
}

function Bean({frame}: {frame:number}) {
  return <>
    <Sun x={54} y={43}/>
    <path d="M0 106Q50 94 115 103T240 101T360 106V210H0Z" fill="#af714d"/>
    <path d="M0 136Q70 120 140 133T270 132T360 134V210H0Z" fill="#865238"/>
    {[24,64,95,130,237,277,315,344].map((x,i)=><ellipse key={i} cx={x} cy={119+i%3*32} rx="6" ry="3" fill="#edbf8c" opacity=".62"/>)}
    {frame>0&&<path d={frame===1?'M180 126Q169 146 181 153':'M180 126Q165 154 181 185M174 148L156 161M177 169L198 155'} fill="none" stroke="#fff1cd" strokeWidth="6" strokeLinecap="round"/>}
    {frame>1&&<path d={frame===2?'M184 126Q194 99 180 82Q169 68 161 85':'M184 126Q190 98 180 72V48'} stroke="#277548" strokeWidth="7" strokeLinecap="round" fill="none"/>}
    {frame===3&&<g fill="#51b768" stroke="#267447" strokeWidth="3">
      <path d="M180 70Q133 81 119 31Q166 26 180 70ZM180 53Q184 9 236 17Q220 59 180 53Z"/>
      <path d="M180 70L143 47M180 53L210 32"/>
    </g>}
    <path d="M185 127C180 145 149 132 164 116C179 100 207 111 197 126Q190 135 185 127Z" fill="#facc89" stroke="#68392d" strokeWidth="3"/>
  </>;
}

function Rain({frame}: {frame:number}) {
  return <>
    <Sun x={54} y={49}/>
    <path d="M0 125L60 78L142 155L276 64L360 132V210H0Z" fill="#70a78e"/>
    <path d="M0 155Q63 109 132 151T287 149T360 140V210H0Z" fill="#96cf8a"/>
    <path d="M0 161Q138 148 198 159T360 158V210H0Z" fill="#4f9dce"/>
    <path d="M56 178h48m23 14h51m31-11h34m30 13h51" stroke="#cffaff" strokeWidth="4" strokeLinecap="round"/>
    {frame===1&&[112,166,220].map(x=><g key={x} transform={'translate('+x+' 0)'} fill="none" stroke="#226492" strokeWidth="4" strokeLinecap="round">
      <path d="M0 157C-24 127 26 110 0 68" strokeDasharray="6 7"/><path d="M-6 82L0 65L16 74"/>
    </g>)}
    {frame>=2&&<path d="M130 83C92 83 94 38 134 43C145 7 193 7 206 36C236 15 272 44 260 62Q280 81 246 83Z" fill={frame===2?'#fff':'#a1afce'} stroke="#547498" strokeWidth="3"/>}
    {frame===3&&Array.from({length:12},(_,i)=><path key={i} d={`M${126+i%6*23} ${94+Math.floor(i/6)*31}l-5 15`} stroke="#225c94" strokeLinecap="round" strokeWidth="5"/>)}
  </>;
}

function Earth({frame}: {frame:number}) {
  const [x,y] = [[168,105],[231,168],[294,105],[231,42]][frame];
  return <>
    <rect width="360" height="210" fill="#203356"/>
    <Sun x={48} y={105}/>
    {[75,105,135].map(y=><path key={y} d={'M90 '+y+'h44l-8 -6m8 6l-8 6'} stroke="#ffdf90" fill="none" strokeWidth="3"/>)}
    <circle cx="231" cy="105" r="90" fill="#6ac7ff"/>
    <g transform={'rotate('+(-90*frame)+' 231 105)'} fill="#70bf7d">
      <path d="M157 98L178 58L218 44L207 82L232 104L196 121L183 153L159 136Z"/>
      <path d="M260 58L293 75L306 114L264 111L276 150L239 182L222 139L246 113Z"/>
    </g>
    <path d="M231 15A90 90 0 0 1 231 195Z" fill="#101931" opacity=".8"/>
    <circle cx="231" cy="105" r="90" stroke="#bce5ff" fill="none" strokeWidth="2"/>
    <g transform={`translate(${x} ${y})`}>
      <circle r="22" fill="white" stroke="#213b68" strokeWidth="2"/>
      <path d="M-11 -2H11V12H-11Z" fill="#ffcd69"/><path d="M-16 0L0 -14L16 0Z" fill="#bc462e"/>
      <path d="M-3 12V3H3V12" fill="#203356"/>
    </g>
  </>;
}

const scenes = {shadows:Shadows, sprout:Bean, rain:Rain, earth:Earth};
export function ScienceBoard({visual,interactive,revealed}: {
  visual:ScienceVisual; interactive:boolean; revealed:boolean;
}) {
  const {experiment,start,result} = visual;
  const [position,setPosition] = useState(start);
  const [globe,setGlobe] = useState(false);
  const [unavailable,setUnavailable] = useState(false);
  const fallback = useCallback(()=>setUnavailable(true),[]);
  const canExplore = interactive && experiment==='earth' && !revealed;
  const frame = revealed ? result : position;
  const Scene = scenes[experiment];
  const caption = labels[experiment][frame];
  const last = labels[experiment].length-1;
  return <div className="jr-science">
    {canExplore && globe && !unavailable ?
      <Suspense fallback={<p role="status">Opening Earth…</p>}>
        <EarthGlobe frame={frame} onFallback={fallback}/>
      </Suspense> :
      <svg role="img" aria-label={caption} viewBox="0 0 360 210"><Scene frame={frame}/></svg>}
    {canExplore && unavailable && <p role="status">Using the 2D view on this device.</p>}
    {interactive && !revealed && <>
      <div role="status">{caption}</div>
      <div className="jr-experiment-controls">
        {canExplore && !unavailable && <button type="button" onClick={()=>setGlobe(!globe)}>
          {globe?'Back to 2D':'Explore in 3D'}
        </button>}
        {experiment==='shadows' ? labels.shadows.map((label,i)=>
          <button type="button" key={label} aria-pressed={frame===i} onClick={()=>setPosition(i)}>{label}</button>
        ) : experiment==='earth' ?
          <button type="button" onClick={()=>setPosition((position+1)%4)}>↺ Turn one quarter</button>
        : <>
          <button type="button" disabled={!frame} onClick={()=>setPosition(frame-1)}>← Back</button>
          <button type="button" disabled={frame===last} onClick={()=>setPosition(frame+1)}>
            {experiment==='sprout'?'Days later':'Next change'} →
          </button>
        </>}
      </div>
    </>}
  </div>;
}
