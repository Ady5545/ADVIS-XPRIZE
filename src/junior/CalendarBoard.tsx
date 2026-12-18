import {useState} from 'react';
import {dateAt,dateLabel,week,type CalendarVisual} from './calendar.mts';

export function CalendarBoard({visual,interactive,revealed}:{visual:CalendarVisual;interactive:boolean;revealed:boolean}){
  const {start,days}=visual;
  const [offset,setOffset]=useState(0);
  const first=-14-(dateAt(start,0).getUTCDay()+6)%7;
  const current=revealed?days:interactive?offset:0;
  const here=dateAt(start,current);
  const label=dateLabel(here,true)+' '+dateLabel(here)+' '+here.getUTCFullYear();
  return <section className="jr-calendar jr-trip" aria-label="Calendar trail">
    <strong>{label}</strong>
    <div className="jr-month" role="img" aria-label={'Star on '+dateLabel(dateAt(start,0))+'. Selected '+label}>
      {week.map(day=><b key={day}>{day}</b>)}
      {Array.from({length:35},(_,i)=>{
        const n=first+i,date=dateAt(start,n);
        return <span key={i} data-active={n===current} data-month={date.getUTCMonth()%2}>
          {n===0&&<small>★</small>}{date.getUTCDate()}{date.getUTCDate()===1&&<small>{dateLabel(date).slice(2)}</small>}
        </span>;
      })}
    </div>
    {interactive&&!revealed&&<>
      <output>{offset===0?'★ Start':Math.abs(offset)+(Math.abs(offset)===1?' day':' days')+(offset<0?' back':' ahead')}</output>
      <div>{(Math.abs(days)>=7?[-7,-1,1,7]:[-1,1]).map(n=>
        <button key={n} disabled={offset+n<first||offset+n>=first+35} onClick={()=>setOffset(offset+n)}>{n<0?'−':'+'}{Math.abs(n)} {Math.abs(n)===1?'day':'days'}</button>)}
        <button onClick={()=>setOffset(0)}>Reset</button>
      </div>
    </>}
  </section>;
}
