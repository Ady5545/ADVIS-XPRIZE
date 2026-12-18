import { useState } from 'react';
import { days, type Sky, type WeatherVisual } from './weather.mts';
import './weather.css';

export function SkySymbol({sky}:{sky:Sky}) {
  if(sky==='Sunny') return <g stroke="#b3540d" strokeWidth="4" strokeLinecap="round">
    {Array.from({length:12},(_,i)=><path key={i} transform={'rotate('+i*30+' 48 48)'} d="M48 6v9"/>)}
    <circle cx="48" cy="48" r="25" fill="#ffd133"/>
    <path d="M39 42v4m18-4v4M40 54q8 10 16 0" fill="none"/>
  </g>;
  return <g stroke="#254580" strokeWidth="4" strokeLinecap="round">
    <path d="M23 63C-1 62 3 29 24 30C31 2 67 5 72 32C93 31 98 62 74 63Z" fill="white"/>
    <path d="M22 54h48" stroke="#b8d8fc" strokeWidth="8"/>
    {sky==='Rainy' && <path d="M28 74l-5 10m28-10-5 10m28-10-5 10" stroke="#1562dc" strokeWidth="7"/>}
  </g>;
}

function Gauge({mm}:{mm:number}) {
  return <g>
    <rect x="23" y="5" width="50" height="86" rx="6" fill="white" stroke="#174686" strokeWidth="4"/>
    {mm>0 && <rect x="25" y={88-mm*8} width="46" height={mm*8} rx="2" fill="#36c8fa"/>}
    {Array.from({length:11},(_,i)=><path key={i} d={'M25 '+(88-i*8)+'h'+(i%5?10:20)} stroke="#174686" strokeWidth="2.5"/>)}
  </g>;
}

export function WeatherBoard({visual,interactive,revealed}:{
  visual:WeatherVisual; interactive:boolean; revealed:boolean;
}) {
  const [shared,setShared]=useState(false);
  const [marked,setMarked]=useState<number[]>([]);
  const {readings,highlight}=visual;
  const canMark=interactive&&!revealed;
  const gauges=typeof readings[0]==='number';
  const total=gauges ? marked.reduce((sum,i)=>sum+Number(readings[i]),0) : 0;
  const mean=visual.average && (shared||revealed)
    ? (readings as readonly number[]).reduce((a,b)=>a+b,0)/readings.length : null;
  return <section className="jr-weather" aria-label="Weather diary">
    <div className="jr-weather-days">
      {readings.map((reading,i)=>{
        const value=mean??reading;
        const picked=(revealed?highlight:marked).includes(i);
        const label=typeof value==='number' ? value+' mm' : value;
        const picture=<>
          <b>{days[i].slice(0,3)}</b>
          <svg viewBox="0 0 96 96" aria-hidden="true">
            {typeof value==='number'?<Gauge mm={value}/>:<SkySymbol sky={value}/>}
          </svg>
          <span>{label}</span>
          {picked&&<i aria-hidden="true">✓</i>}
        </>;
        const name=days[i]+', '+label;
        return canMark ? <button key={i} type="button" aria-label={name} aria-pressed={picked}
          onClick={()=>{setShared(false);setMarked(picked?marked.filter(n=>n!==i):[...marked,i]);}}>{picture}</button>
          : <div key={i} role="img" aria-label={name+(picked?', marked':'')} data-picked={picked}>{picture}</div>;
      })}
    </div>
    {canMark && <div className="jr-weather-actions">
      <output>{mean!==null ? mean+' mm each' : marked.length ? marked.length+(marked.length===1?' day':' days')+(gauges?' · '+total+' mm total':' marked') : 'Tap a day to mark it.'}</output>
      <button type="button" disabled={!marked.length} onClick={()=>{setShared(false);setMarked([]);}}>Clear</button>
    </div>}
    {canMark&&visual.average&&<button className="jr-share-rain" type="button" disabled={marked.length!==readings.length}
      onClick={()=>setShared(!shared)}>{shared?'Show original rain':marked.length===readings.length?'Share equally':'Mark all days to share'}</button>}
  </section>;
}
