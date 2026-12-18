import { useState } from 'react';
import { clockTime, type ClockVisual } from './time.mts';
import './clock.css';

export function Dial({minutes}:{minutes:number}) {
  return <g>
    <circle cx="48" cy="48" r="46" fill="#1550ae"/>
    <circle cx="48" cy="48" r="42" fill="#fffbea" stroke="#71dbff" strokeWidth="2"/>
    {Array.from({length:60},(_,i)=><path key={i} transform={'rotate('+i*6+' 48 48)'}
      d={i%5 ? 'M48 8v1.5':'M48 8v4'} stroke={i%5?'#697da6':'#17316b'} strokeWidth={i%5 ? 0.65 : 1.6}/>)}
    {Array.from({length:12},(_,i)=>{
      const angle=i*Math.PI/6;
      return <text key={i} x={48+30*Math.sin(angle)} y={51-30*Math.cos(angle)}
        textAnchor="middle" fill="#202050" style={{fontSize:9,fontWeight:800}}>{i||12}</text>;
    })}
    <path d="M48 48V28" stroke="#822aa1" strokeLinecap="round" strokeWidth="5" transform={'rotate('+minutes/2+' 48 48)'}/>
    <path d="M48 51V24 M48 12V10" stroke="#006b73" strokeLinecap="round" strokeWidth="2.5" transform={'rotate('+minutes*6+' 48 48)'}/>
    <circle cx="48" cy="48" r="3.5" fill="#ffce3a" stroke="#252251" strokeWidth="1.5"/>
  </g>;
}

export function ClockBoard({visual,interactive,revealed}:{
  visual:ClockVisual; interactive:boolean; revealed:boolean;
}) {
  const {start,tick,duration}=visual;
  const [elapsed,setElapsed]=useState(0);
  const moved=revealed ? duration : elapsed;
  const time=clockTime(start+moved);
  const unit=tick===60 ? '1 hour' : tick+' min';
  return <div className="jr-clock">
    <svg viewBox="0 0 96 96" role="img" aria-label={'Clock at '+time}><Dial minutes={start+moved}/></svg>
    {(interactive||revealed)&&<div className="jr-clock-readout">
      <output aria-live="polite">{time} · {moved===0 ? 'Start' : (tick===60 ? moved/60+' h' : moved+' min')+' later'}</output>
      {interactive&&!revealed&&<>
        <progress aria-label="Time travelled" value={elapsed} max={duration}/>
        <div>
          <button type="button" disabled={!elapsed} onClick={()=>setElapsed(0)}>Reset</button>
          <button type="button" disabled={!elapsed} aria-label={'Back '+unit} onClick={()=>setElapsed(elapsed-tick)}>− {unit}</button>
          <button type="button" disabled={elapsed===duration} aria-label={'Forward '+unit} onClick={()=>setElapsed(elapsed+tick)}>+ {unit}</button>
        </div>
      </>}
    </div>}
  </div>;
}
