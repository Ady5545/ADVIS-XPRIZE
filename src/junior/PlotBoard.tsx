import {useState} from 'react';
import {plotGoal,type PlotVisual} from './plots.mts';

function Bloom({original}:{original:boolean}){
  return <g stroke="#673142" strokeWidth="1.2">
    <path d="M0 13V0M0 12Q-10 14 -12 6Q-3 5 0 12M0 12Q11 13 12 4Q2 4 0 12" fill="#8cdd4a"/>
    <g transform="translate(0 -4)">
      {Array.from({length:6},(_,i)=><ellipse key={i} cy="-6" rx="4.5" ry="6" transform={'rotate('+60*i+')'} fill={original?'#fff9cf':'#ff7394'}/>)}
      <circle r="5" fill="#ffd440"/>
    </g>
  </g>;
}

export function PlotBoard({visual:v,interactive,revealed}:{visual:PlotVisual;interactive:boolean;revealed:boolean}){
  const [placed,setPlaced]=useState(0);
  const [history,setHistory]=useState<number[]>([]);
  const {width:w,height:h,pondWidth:pw,pondHeight:ph}=v;
  const limit=plotGoal(v);
  const filled=revealed?limit:interactive?placed:0;
  const fence=v.task==='fence';
  const cell=Math.min(288/w,152/h,65);
  const unit=fence?(filled===1?'fence piece':'fence pieces'):(filled===1?'new flower':'new flowers');
  const description=h+' rows of '+w+' squares. '+(pw?pw+' by '+ph+' pond in the upper right. ':'')+(v.planted?v.planted+' flowers to start. ':'');
  const move=(n:number)=>{
    setHistory([...history,placed]);
    setPlaced(Math.min(limit,placed+n));
  };
  const perRow=(row:number)=>row<ph?w-pw:w;
  const sideSizes=[w,h,w,h];
  let end=0;
  const boundaries=(fence?sideSizes:Array.from({length:h},(_,i)=>perRow(i))).map(n=>end+=n);
  const remaining=(boundaries.find(n=>n>filled)??filled)-filled;
  return <section className="jr-trip jr-plots" aria-label="Garden builder">
    <svg viewBox="0 0 360 207" role="img" aria-label={description+filled+' '+unit+' placed.'}>
      <rect width="360" height="207" rx="20" fill="#b7ebbe"/>
      <path d="M0 146Q70 96 156 158T360 119V184Q360 207 338 207H22Q0 207 0 185Z" fill="#88d499"/>
      <g transform={'translate('+(180-w*cell/2)+' '+(113-h*cell/2)+') scale('+cell/40+')'}>
        <rect x="-6" y="-6" width={40*w+12} height={40*h+12} rx="8" fill="#754132"/>
        {Array.from({length:w*h},(_,i)=>{
          const x=i%w,y=Math.floor(i/w);
          const pond=y<ph&&x>=w-pw;
          const index=i-Math.min(ph,y)*pw;
          return <g key={i} transform={'translate('+(x*40+20)+' '+(y*40+20)+')'}>
            <rect x="-19" y="-19" width="38" height="38" rx="4" fill={pond?'#52cce6':(x+y)%2?'#eeb979':'#ffdb99'}/>
            {pond?<path d="M-14 0q7 -8 14 0t14 0M-10 9q5 -6 10 0t10 0" fill="none" stroke="#164f86" strokeWidth="2.5"/>:
              fence||index<v.planted+filled?<Bloom original={index<v.planted}/>:<circle r="8" fill="#ab6848" stroke="#693c2b" strokeDasharray="4 2" strokeWidth="2"/>}
          </g>;
        })}
        {fence&&sideSizes.map((size,side)=><g key={side} transform={'translate('+(side===1||side===2?40*w:0)+' '+(side>=2?40*h:0)+') rotate('+side*90+')'}>
          {Array.from({length:size},(_,i)=>{
            const built=boundaries[side]-size+i<filled;
            return <rect key={i} x={40*i+2} y="-10" width="36" height="12" rx="3" fill={built?'#ffda36':'white'} stroke="#50295f" strokeWidth="2.5" strokeDasharray={built?undefined:'4 3'}/>;
          })}
        </g>)}
      </g>
      <text x="180" y="21" fontSize="17" fontWeight="900" fill="#283057" textAnchor="middle">{w} across</text>
    </svg>
    {interactive&&!revealed&&<>
      <output>{filled} {unit}</output>
      <div>
        <button disabled={filled===limit} onClick={()=>move(1)}>{fence?'Add edge':'Plant one'}</button>
        {v.task!=='fill'&&<button disabled={filled===limit} onClick={()=>move(remaining)}>{fence?'Add side':'Plant row'}</button>}
        <button disabled={!history.length} onClick={()=>{setPlaced(history[history.length-1]);setHistory(history.slice(0,-1));}}>Undo</button>
        <button onClick={()=>{setPlaced(0);setHistory([]);}}>Reset</button>
      </div>
    </>}
  </section>;
}
