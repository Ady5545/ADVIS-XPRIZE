import {useState} from 'react';
import {binaryValue,codeMatch,parityOk,signalLit,type SignalVisual} from './signals.mts';

function Bulb({cx,cy,r,on,check}:{cx:number;cy:number;r:number;on:boolean;check?:boolean}){
  const s=r*1.45,d=r*.45;
  return <g>
    {check&&<path d={`M${cx} ${cy-r-6}L${cx+r+6} ${cy} ${cx} ${cy+r+6} ${cx-r-6} ${cy}Z`} fill="#ede9fe" stroke="#39235e" strokeWidth="1.8"/>}
    {on&&[0,45].map(a=><g key={a} transform={`translate(${cx} ${cy}) rotate(${a})`} stroke="#d97706" strokeWidth="2.2" strokeLinecap="round">
      <line x1={-s} x2={s}/><line y1={-s} y2={s}/></g>)}
    <circle cx={cx} cy={cy} r={r} fill={on?'#ffd84d':'#e2e8f0'} stroke={on?'#2e2152':'#475569'} strokeWidth="2.2"/>
    {on?<path d={`M${cx} ${cy-d}L${cx+d} ${cy} ${cx} ${cy+d} ${cx-d} ${cy}Z`} fill="#fff"/>
      :<circle cx={cx} cy={cy} r={d*.9} fill="none" stroke="#475569" strokeWidth="1.8"/>}
  </g>;
}

export function SignalBoard({visual:v,interactive,revealed}:{visual:SignalVisual;interactive:boolean;revealed:boolean}){
  const [st,setSt]=useState(()=>({v,bits:[...v.start]}));
  if(st.v!==v)setSt({v,bits:[...v.start]});
  const cur=st.v===v?st.bits:v.start,live=interactive&&!revealed;
  const bits=revealed?v.solved:live?cur:v.start,showInfo=live||revealed;
  const flip=(i:number)=>setSt({v,bits:bits.map((b,j)=>j===i?Number(!b):b)});
  const reset=()=>setSt({v,bits:[...v.start]});

  const lit=signalLit(v.mode,bits),onCount=bits.filter(Boolean).length;
  const matched=v.mode==='pattern'&&Boolean(v.target?.every((b,i)=>b===bits[i]));
  const decoded=v.mode==='code'?codeMatch(bits,v.codes):undefined;
  const val=v.mode==='binary'?binaryValue(bits):0,even=parityOk(bits);

  const btnLabel=(i:number)=>v.mode==='switch'?`Switch ${i+1}`:v.mode==='binary'?`Lamp ${1<<(bits.length-1-i)}`:v.mode==='parity'&&i===3?'Check':v.mode==='parity'?`Lamp ${['A','B','C'][i]}`:`Lamp ${i+1}`;
  const seq=bits.map(b=>b?'ON':'OFF');
  const out=v.mode==='switch'?`${seq.map((s,i)=>`Switch ${i+1} ${s}`).join(', ')} · Lamp ${lit?'ON':'OFF'}`
    :v.mode==='pattern'?`${seq.join('–')} · ${matched?'Matches target!':`${onCount} of ${bits.length} ON`}`
    :v.mode==='code'?`${seq.join('–')} · ${decoded?`Signal: ${decoded.word}`:'No code'}`
    :v.mode==='binary'?`Lamps ${bits.map((b,i)=>b?1<<(bits.length-1-i):0).join(' + ')} = ${val}${val===v.goal?' · Target!':''}`
    :`${onCount} ON · ${even?'Even OK':'Odd error'}`;
  const aria=v.mode==='switch'?`Lighthouse circuit. ${seq.map((s,i)=>`Switch ${i+1} ${s}`).join(', ')}. Lamp ${lit?'ON':'OFF'}.${revealed?' Solved.':''}`
    :v.mode==='pattern'?`Lighthouse pattern. Target ${(v.target??[]).map(b=>b?'ON':'OFF').join(' ')}. Tower ${seq.join(' ')}.${revealed?' Matched.':''}`
    :v.mode==='code'?`Lighthouse code. Lamps ${seq.join(' ')}.${showInfo&&decoded?` Means ${decoded.word}.`:''}${revealed?' Solved.':''}`
    :v.mode==='binary'?`Lighthouse binary. Target ${v.goal}. Lamps ${bits.join(' ')}.${showInfo?` Total ${val}.`:''}${revealed?' Solved.':''}`
    :`Lighthouse parity. Lamps ${bits.join(' ')}.${showInfo?` ${onCount} ON, ${even?'even OK':'odd error'}.`:''}${revealed?' Solved.':''}`;

  return <section className="jr-trip jr-signals" aria-label="Lighthouse signals">
    <svg viewBox="0 0 360 184" role="img" aria-label={aria} textAnchor="middle" fontWeight="800" fill="#2e2152">
      <rect width="360" height="184" rx="18" fill="#d9f1ff"/><circle cx="118" cy="27" r="10" fill="#ffe484"/>
      <path d="M22 36a9 9 0 0 1 17-3 7 7 0 0 1 12 5 6 6 0 0 1-2 11H24a7 7 0 0 1-2-13Z" fill="#fff"/>
      <rect y="146" width="360" height="38" rx="12" fill="#2c9bd4"/>
      <path d="M0 152q15-6 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0" fill="none" stroke="#c8f1ff" strokeWidth="2.4"/>
      <path d="M16 154q24-18 54-14 26-8 52 14Z" fill="#8b776e" stroke="#2e2152" strokeWidth="2"/>
      {lit&&<><path d="M78 40L148 16V64Z" fill="#ffe678" opacity=".68"/><path d="M58 40L8 22V58Z" fill="#ffe678" opacity=".45"/></>}
      <path d="M46 144L54 56H82L90 144Z" fill="#fff7e8" stroke="#2e2152" strokeWidth="2.4" strokeLinejoin="round"/>
      <path d="M49 116L51 94H85L87 116ZM52 76L54 58H82L84 76Z" fill="#ef5350" stroke="#2e2152" strokeWidth="1.8"/>
      <path d="M62 144V128a6 6 0 0 1 12 0v16Z" fill="#9c5a25" stroke="#2e2152" strokeWidth="2"/>
      <rect x="48" y="51" width="40" height="6" rx="3" fill="#ffd66b" stroke="#2e2152" strokeWidth="2"/>
      <rect x="55" y="29" width="26" height="22" rx="3" fill={lit?'#fff3a1':'#cad7e6'} stroke="#2e2152" strokeWidth="2.2"/>
      <path d="M52 29Q68 11 84 29Z" fill="#ef5350" stroke="#2e2152" strokeWidth="2.2"/><path d="M68 11V17" stroke="#2e2152" strokeWidth="2.5" strokeLinecap="round"/>
      <Bulb cx={68} cy={40} r={6.5} on={lit}/>
      <path d="M90 132H148" stroke={lit?'#f59e0b':'#64748b'} strokeWidth="3.5" strokeDasharray={lit?undefined:'6 4'}/>
      <rect x="148" y="12" width="202" height="134" rx="14" fill="#fffdf7" stroke="#39235e" strokeWidth="2.4"/>
      {v.mode==='switch'&&<g fontSize="12">
        <path d="M174 52V42H324V112H174V92" fill="none" stroke={lit?'#f59e0b':'#64748b'} strokeWidth="3.5" strokeLinejoin="round"/>
        <rect x="160" y="52" width="28" height="40" rx="5" fill="#7dd3fc" stroke="#2e2152" strokeWidth="2"/>
        <text x="174" y="67">+</text><text x="174" y="85">−</text>
        {bits.map((b,i)=>{const cx=bits.length===1?244:218+i*56;return <g key={i}>
          <rect x={cx-16} y="34" width="32" height="16" fill="#fffdf7"/>
          <circle cx={cx-12} cy="42" r="3.5" fill="#2e2152"/><circle cx={cx+12} cy="42" r="3.5" fill="#2e2152"/>
          <line x1={cx-12} y1="42" x2={cx+12} y2={b?42:26} stroke={b?'#f59e0b':'#475569'} strokeWidth="4" strokeLinecap="round"/>
          <text x={cx} y="64" fontSize="11">{`SW${i+1}: ${b?'ON':'OFF'}`}</text></g>;})}
        <Bulb cx={324} cy={76} r={12} on={lit}/><text x="249" y="133">{showInfo?(lit?'✓ Closed loop · Lamp ON':'Open gap · Lamp OFF'):'Switch loop'}</text>
      </g>}
      {v.mode==='pattern'&&<g fontSize="12">
        <text x="182" y="42">TARGET</text>{(v.target??[]).map((b,i)=><Bulb key={i} cx={238+i*38} cy={38} r={9.5} on={Boolean(b)}/>)}
        <line x1="162" y1="58" x2="336" y2="58" stroke="#cbd5e1" strokeWidth="2"/><text x="182" y="92">TOWER</text>
        {bits.map((b,i)=><g key={i}><Bulb cx={238+i*38} cy={88} r={12} on={Boolean(b)}/><text x={238+i*38} y="114" fontSize="11">{i+1}</text></g>)}
        <text x="249" y="135">{showInfo?(matched?'✓ Matches target!':`${onCount} of ${bits.length} ON`):'Copy target pattern'}</text>
      </g>}
      {v.mode==='code'&&<g fontSize="11">
        {(v.codes??[]).map((c,i)=>{const x=158+(i%2)*94,y=20+Math.floor(i/2)*28,hit=showInfo&&decoded===c;return <g key={c.word}>
          <rect x={x} y={y} width="88" height="24" rx="7" fill={hit?'#ffd66b':'#f1ecff'} stroke={hit?'#2e2152':'#c4b5fd'} strokeWidth={hit?2.2:1.5}/>
          {c.bits.map((b,j)=><Bulb key={j} cx={x+14+j*13} cy={y+12} r={4} on={Boolean(b)}/>)}<text x={x+66} y={y+16}>{c.word}</text></g>;})}
        {bits.map((b,i)=>{const cx=bits.length===2?218+i*62:198+i*51;return <g key={i}><Bulb cx={cx} cy={104} r={11.5} on={Boolean(b)}/><text x={cx} y="134">{`L${i+1}`}</text></g>;})}
      </g>}
      {v.mode==='binary'&&<g fontSize="12">
        <text x="249" y="31">{`Target: ${v.goal}${showInfo?` · Now: ${val}${val===v.goal?' ✓':''}`:''}`}</text>
        {bits.map((b,i)=>{const cx=192+i*57,w=1<<(bits.length-1-i);return <g key={i}><Bulb cx={cx} cy={66} r={12.5} on={Boolean(b)}/><text x={cx} y="98" fontSize="15">{w}</text>
          {Array.from({length:w},(_,d)=><circle key={d} cx={cx-(w-1)*4.5+d*9} cy="112" r="2.8" fill={b?'#d97706':'#94a3b8'}/>)}<text x={cx} y="133" fontSize="13">{b?1:0}</text></g>;})}
      </g>}
      {v.mode==='parity'&&<g fontSize="11">
        <text x="249" y="30">Rule: EVEN total ON (0, 2, 4)</text>
        {bits.map((b,i)=><g key={i}><Bulb cx={178+i*46} cy={66} r={11} on={Boolean(b)} check={i===3}/><text x={178+i*46} y="96">{i<3?['A','B','C'][i]:'CHK'}</text></g>)}
        <rect x="174" y="109" width="150" height="24" rx="10" fill={showInfo?(even?'#bff5d4':'#ffd0c7'):'#f1ecff'} stroke="#39235e" strokeWidth="1.8"/>
        <text x="249" y="125" fontSize="12">{showInfo?`${onCount} ON · ${even?'✓ EVEN OK':'! ODD ERROR'}`:'Check: ?'}</text>
      </g>}
    </svg>
    {live&&<><output>{out}</output><div>
      {bits.map((b,i)=><button key={i} type="button" aria-pressed={Boolean(b)} onClick={()=>flip(i)}>{btnLabel(i)}</button>)}
      <button type="button" onClick={reset}>Reset</button>
    </div></>}
  </section>;
}
