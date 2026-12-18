import {useState} from 'react';
import {pyramidRows,type PyramidVisual} from './pyramids.mts';

export function PyramidBoard({visual:v,interactive,revealed}:{visual:PyramidVisual;interactive:boolean;revealed:boolean}){
  const [pick,setPick]=useState<number|null>(null);
  const rows=pyramidRows(v.base);
  const trial=revealed?rows.flat()[v.gap]:interactive?pick:null;
  const view=rows.map((row,r)=>row.map((n,i)=>r*v.base.length-r*(r-1)/2+i===v.gap?trial:n));
  const dots=v.base.length===2&&v.base.every(n=>n<=4);
  const label=view.map(row=>row.map(n=>n??'blank').join(', ')).join(' / ');
  const h=rows.length===2?63:41;
  const w=rows.length===2?112:82;
  const top=208-rows.length*h;
  return <section className="jr-trip jr-pyramids">
    <svg viewBox="0 0 360 220" role="img" aria-label={'From the base up: '+label} textAnchor="middle" fontWeight="900">
      <rect width="360" height="220" rx="22" fill="#c7efff"/>
      <path d="M0 160Q60 108 180 181Q275 125 360 155V200Q360 220 340 220H20Q0 220 0 200Z" fill="#85d89b"/>
      <path d={'M180 '+top+'v-34'} stroke="#352853" strokeWidth="4"/>
      <path d={'M180 '+(top-34)+'l35 11-35 11Z'} fill={['#dc335a','#3866db','#ffbc22'][v.flag]} stroke="#352853" strokeWidth="2"/>
      {view.map((row,r)=>row.map((n,i)=>{
        const gap=r*v.base.length-r*(r-1)/2+i===v.gap;
        return <g key={r+'-'+i} transform={'translate('+(180+(i-(row.length-1)/2)*w)+' '+(208-(r+1)*h)+')'}>
          <rect x={2-w/2} y="1" width={w-4} height={h-3} rx="9" fill={gap?'#fffbea':['#ffc96b','#ff9ea4','#c3b0ff','#74ded4'][r]} stroke="#412958" strokeWidth={gap?4:2} strokeDasharray={gap?'7 3':undefined}/>
          <text y={dots&&!r?28:h/2+9} fontSize="27" fill="#382455">{n??'?'}</text>
          {dots&&!r&&Array.from({length:n??0},(_,j)=><circle key={j} cx={(j-((n??0)-1)/2)*20} cy="44" r="7" fill="#583780"/>)}
        </g>;
      }))}
    </svg>
    {interactive&&!revealed&&<>
      <output>{trial===null?'Try a brick':'Brick in place: '+trial}</output>
      <div>{v.tiles.map(n=><button type="button" key={n} aria-pressed={pick===n} onClick={()=>setPick(n)}>{n}</button>)}
        <button type="button" onClick={()=>setPick(null)}>Reset</button></div>
    </>}
  </section>;
}
