import {useState} from 'react';
import {runSorter,type SortRule,type SorterVisual,type Toy} from './sorter.mts';

function ToyGlyph({t,x,y}:{t:Toy;x:number;y:number}){
  const s=t.size==='big'?1:0.58;
  return <g transform={`translate(${x} ${y}) scale(${s})`} fill={t.fill} stroke="#2a1e4d" strokeWidth="2.1" strokeLinejoin="round">
    {t.shape==='star'&&<path d="M0 -12 3.5 -4 12 -4 5 2 7.5 11 0 6 -7.5 11 -5 2 -12 -4 -3.5 -4Z"/>}
    {t.shape==='circle'&&<><circle r="11"/><path d="M-5 -5A7 7 0 0 1 4 -6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round"/></>}
    {t.shape==='square'&&<><rect x="-10" y="-10" width="20" height="20" rx="3"/><rect x="-5" y="-5" width="10" height="10" rx="1.5" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.6"/></>}
    {t.shape==='triangle'&&<path d="M0 -11 11 9 -11 9Z"/>}
  </g>;
}

function screenLines(rule?:SortRule){
  if(!rule)return ['?'];
  const m=rule.label.match(/^(\w+) (AND|OR) (\w+)$/);
  return m?[`${m[1]} ${m[2]}`,m[3]]:[rule.label];
}

export function SorterBoard({visual:v,interactive,revealed}:{visual:SorterVisual;interactive:boolean;revealed:boolean}){
  const initId=v.buggy?.id??null;
  const [selectedId,setSelectedId]=useState<string|null>(initId);
  const [tested,setTested]=useState(false);

  const live=interactive&&!revealed;
  const activeRule=revealed?v.solution:live?v.rules.find(r=>r.id===selectedId):v.buggy;
  const isTested=revealed||(live&&tested&&!!activeRule);
  const {binA,binB}=isTested&&activeRule?runSorter(v.toys,activeRule):{binA:[],binB:[]};

  const list=(items:readonly Toy[])=>items.length?items.map(t=>`${t.size} ${t.shape}`).join(', '):'empty';
  const aria=`Toy sorter. ${v.goal}. Rule: ${activeRule?activeRule.label:'none'}. ${isTested?`Bin A (${binA.length}): ${list(binA)}. Bin B (${binB.length}): ${list(binB)}.`:`Belt: ${list(v.toys)}.`}`;
  const status=isTested&&activeRule
    ?`${activeRule.label} → Bin A: ${binA.length} (${list(binA)}) · Bin B: ${binB.length}`
    :activeRule?`Rule: ${activeRule.label} · Press Test`:'Pick a rule, then press Test';
  const lines=screenLines(activeRule);

  return <section className="jr-trip jr-sorter" aria-label="Toy sorter machine">
    <svg viewBox="0 0 360 198" role="img" aria-label={aria} textAnchor="middle" fontWeight="800">
      <rect width="360" height="198" rx="16" fill="#eef6ff"/>
      <text x="180" y="18" fontSize="13.5" fill="#2e2459">{v.goal}</text>
      <path d="M214 82C225 82 224 66 236 66" fill="none" stroke={isTested?'#0ca678':'#9aa8c7'} strokeWidth="8" strokeLinecap="round"/>
      <path d="M214 106C225 106 224 148 236 148" fill="none" stroke={isTested?'#7950f2':'#9aa8c7'} strokeWidth="8" strokeLinecap="round"/>
      <rect x="10" y="94" width="142" height="18" rx="9" fill="#3d346b"/>
      <line x1="20" y1="103" x2="142" y2="103" stroke="#8d84bf" strokeWidth="2.5" strokeDasharray="8 6"/>
      {[22,60,98,136].map(cx=><circle key={cx} cx={cx} cy="103" r="4.5" fill="#ffd166" stroke="#2a1e4d" strokeWidth="1.5"/>)}
      {!isTested&&v.toys.map((t,i)=><ToyGlyph key={i} t={t} x={28+i*32} y={t.size==='big'?81:86}/>)}
      {isTested&&<text x="80" y="83" fontSize="13" fill="#4c6ef5">→ Sorted →</text>}
      <line x1="183" y1="30" x2="183" y2="38" stroke="#263859" strokeWidth="3"/>
      <circle cx="183" cy="28" r="5" fill={isTested?'#06d6a0':activeRule?'#ffd166':'#cbd5e1'} stroke="#263859" strokeWidth="1.8"/>
      <rect x="150" y="36" width="66" height="110" rx="10" fill="#3b6998" stroke="#263859" strokeWidth="2"/>
      <rect x="156" y="43" width="54" height="34" rx="6" fill="#182842" stroke="#64dfdf" strokeWidth="1.5"/>
      {lines.map((ln,i)=><text key={i} x="183" y={lines.length===1?64:57+i*13} fontSize="10.5" fill="#7bf1a8">{ln}</text>)}
      <rect x="158" y="83" width="50" height="32" rx="5" fill="#e0f7fa" stroke="#263859" strokeWidth="1.6"/>
      <line x1="164" y1="99" x2="202" y2="99" stroke={isTested?'#06d6a0':'#94a3b8'} strokeWidth="2.5" strokeDasharray={isTested?undefined:'4 3'}/>
      <circle cx="166" cy="130" r="6" fill="#ffd166" stroke="#263859" strokeWidth="1.5"/>
      <circle cx="200" cy="130" r="6" fill="#4cd4c0" stroke="#263859" strokeWidth="1.5"/>
      <rect x="236" y="32" width="114" height="72" rx="10" fill="#e6fcf5" stroke="#0ca678" strokeWidth="2"/>
      <text x="293" y="47" fontSize="11.5" fill="#087f5b">Bin A · Match {isTested?'('+binA.length+')':''}</text>
      {binA.map((t,i)=><ToyGlyph key={i} t={t} x={252+i*26} y={76}/>)}
      <rect x="236" y="114" width="114" height="72" rx="10" fill="#f3f0ff" stroke="#7950f2" strokeWidth="2"/>
      <text x="293" y="129" fontSize="11.5" fill="#5f3dc4">Bin B · Other {isTested?'('+binB.length+')':''}</text>
      {binB.map((t,i)=><ToyGlyph key={i} t={t} x={252+i*26} y={158}/>)}
      <rect x="12" y="124" width="130" height="62" rx="10" fill="#fff" stroke="#c5d0e6" strokeWidth="1.6"/>
      <circle cx="34" cy="144" r="9.5" fill="#e9ecef" stroke="#2a1e4d" strokeWidth="1.8"/>
      <text x="58" y="148" fontSize="10.5" fill="#343a40">Big</text>
      <circle cx="90" cy="144" r="5.5" fill="#e9ecef" stroke="#2a1e4d" strokeWidth="1.8"/>
      <text x="115" y="148" fontSize="10.5" fill="#343a40">Small</text>
      <text x="77" y="173" fontSize="11" fill={revealed?'#087f5b':isTested?'#364fc7':'#5c528e'}>{revealed?'Solved ✓':isTested?'Tested':'Ready'}</text>
    </svg>
    {live&&<>
      <output>{status}</output>
      <div>
        {v.rules.map(r=><button key={r.id} type="button" aria-pressed={activeRule?.id===r.id} onClick={()=>{setSelectedId(r.id);setTested(false);}}>{r.label}</button>)}
        <button type="button" disabled={!activeRule} onClick={()=>setTested(true)}>Test</button>
        <button type="button" onClick={()=>{setSelectedId(initId);setTested(false);}}>Reset</button>
      </div>
    </>}
  </section>;
}
