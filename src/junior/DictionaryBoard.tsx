import {useState} from 'react';
import {compareClue,diffIndex,isSortedAZ,sortedWords,type DictionaryVisual} from './dictionary.mts';

const LETTERS='abcdefghijklmnopqrstuvwxyz'.split('');
const SORT_COLORS=['#ff9f80','#78dfd5','#ffd66b'];

function Book({x,y,word,fill,mark,prefix,tag,selected}:{
  x:number;y:number;word:string;fill:string;mark:number;prefix:number;tag:string;selected:boolean;
}){
  const gap=word==='?';
  return <g transform={'translate('+x+' '+y+')'}>
    <rect width="96" height="98" rx="10" fill={gap?'#f2ebff':fill} stroke={selected?'#513186':'#39235e'} strokeWidth={selected?4:2.5} strokeDasharray={gap?'6 4':undefined}/>
    {!gap&&<><rect x="6" y="4" width="84" height="7" rx="3" fill="#fffaf0"/><rect x="2" y="11" width="9" height="84" rx="4" fill="#39235e" fillOpacity=".14"/></>}
    <rect x="13" y="21" width="76" height="44" rx="8" fill="#fff" stroke="#39235e" strokeWidth="1.8"/>
    {gap?<text x="51" y="52" fontSize="28" fill="#6b51a3">?</text>:
      <text x="51" y="50" fontSize={word.length>5?18:22} fontWeight="850">
        {prefix>0?<><tspan fill="#087f5b" textDecoration="underline">{word.slice(0,prefix)}</tspan><tspan fill="#39235e">{word.slice(prefix)}</tspan></>
          :mark>=0&&mark<word.length?<><tspan fill="#7a6f96">{word.slice(0,mark)}</tspan><tspan fill="#d9480f">{word[mark]}</tspan><tspan fill="#39235e">{word.slice(mark+1)}</tspan></>
          :<tspan fill="#39235e">{word}</tspan>}
      </text>}
    <text x="51" y="84" fontSize="12" fill={tag.includes('✓')?'#087f5b':'#39235e'}>{tag}</text>
  </g>;
}

export function DictionaryBoard({visual:v,interactive,revealed}:{visual:DictionaryVisual;interactive:boolean;revealed:boolean}){
  const [order,setOrder]=useState<string[]>(()=>v.mode==='sort'?[...v.words]:[]);
  const [picked,setPicked]=useState<number|null>(null);
  const [trial,setTrial]=useState<string|null>(null);
  const live=interactive&&!revealed;

  const sortMode=v.mode==='sort';
  const shown=sortMode?(revealed?sortedWords(v.words):order):[];
  const sorted=sortMode&&isSortedAZ(shown);
  const prefix=sortMode&&v.words.some((a,i)=>v.words.some((b,j)=>i!==j&&b.startsWith(a)))?Math.min(...v.words.map(w=>w.length)):0;

  const g0=v.mode==='guide'?v.guides[0]:'';
  const g1=v.mode==='guide'?v.guides[1]:'';
  const active=v.mode==='guide'?(revealed?v.answer:live?trial:null):null;
  const pos=active===null?null:active<g0?'before':active>g1?'after':'fit';
  const shelf=v.mode==='guide'?(active===null?[g0,'?',g1]:active<g0?[active,g0,g1]:active>g1?[g0,g1,active]:[g0,active,g1]):shown;

  const markFor=(w:string)=>{
    if(v.mode==='sort')return prefix?w.length:v.focus;
    if(w==='?')return -1;
    if(w===active)return active>g1?diffIndex(active,g1):diffIndex(active,g0);
    if(active===null)return diffIndex(g0,g1);
    return w===g0?(active<g0?diffIndex(active,g0):diffIndex(g0,active)):active<g0?diffIndex(g0,g1):diffIndex(active,g1);
  };

  const good=sortMode?sorted:pos==='fit';
  const note=v.mode==='sort'?(sorted?(revealed?'Solved A–Z ✓':'Sorted A–Z ✓'):v.clue)
    :active===null?v.clue:active<g0?active+' < '+g0+' ('+compareClue(active,g0)+')':active>g1?active+' > '+g1+' ('+compareClue(active,g1)+')':active+' fits between '+g0+' & '+g1+' ✓';
  const marks=new Set(shelf.filter(w=>w!=='?').map(w=>w[markFor(w)]).filter(Boolean));
  const aria=v.mode==='sort'
    ?'Dictionary bookshelf. '+v.clue+'. Books: '+shown.join(', ')+(picked!==null?'. Selected '+shown[picked]:'')+(sorted?'. Sorted A to Z':'')+'.'
    :'Dictionary guide words '+g0+' to '+g1+'. '+(active?note:'Open middle slot.');
  const status=v.mode==='sort'
    ?(picked!==null?'Selected '+shown[picked]+'. Tap another book to swap.':sorted?'Sorted A–Z: '+shown.join(', ')+' ✓':'Order: '+shown.join(', ')+'. Tap two books to swap.')
    :(active?note:'Pick a book to test between the guide words.');

  const tap=(i:number)=>{
    if(picked===null)setPicked(i);
    else if(picked===i)setPicked(null);
    else{
      const next=[...order];
      next[picked]=order[i];
      next[i]=order[picked];
      setOrder(next);
      setPicked(null);
    }
  };

  return <section className="jr-trip jr-dictionary">
    <svg viewBox="0 0 360 194" role="img" aria-label={aria} textAnchor="middle" fontWeight="800" fill="#39235e">
      <rect width="360" height="194" rx="18" fill="#fdf4e3"/>
      <rect x="10" y="7" width="340" height="180" rx="14" fill="#fffaf0" stroke="#e9d8bc" strokeWidth="2"/>
      <rect x="18" y="13" width="324" height="24" rx="10" fill={good?'#e6fcf5':'#f3f0ff'} stroke={good?'#0ca678':'#d0bfff'} strokeWidth="1.6"/>
      <text x="180" y="29" fontSize="12.5" fill={good?'#087f5b':'#513186'}>{note}</text>
      {LETTERS.map((ch,i)=><g key={ch}>
        {marks.has(ch)&&<circle cx={23+i*12.5} cy="49" r="6.5" fill="#ffd66b" stroke="#513186" strokeWidth="1.4"/>}
        <text x={23+i*12.5} y="53" fontSize="10" fill={marks.has(ch)?'#371760':'#8b7ba8'}>{ch.toUpperCase()}</text>
      </g>)}
      {shelf.map((w,i)=><Book key={w} x={24+i*108} y={sortMode&&picked===i?59:66} word={w}
        fill={v.mode==='sort'?SORT_COLORS[v.words.indexOf(w)]:w===active?(pos==='fit'?'#96f2d7':'#ffb5a7'):'#b197fc'}
        mark={markFor(w)} prefix={prefix} selected={sortMode?picked===i:w===active}
        tag={v.mode==='sort'?(picked===i?'Swap?':sorted?'#'+(i+1)+' ✓':prefix?w.length+' letters':(i+1)+(i===0?'st':i===1?'nd':'rd'))
          :(w==='?'?'On page?':w===active?(pos==='fit'?'On page ✓':pos==='before'?'Before '+g0:'After '+g1):'Guide')}/>)}
      <rect x="16" y="164" width="328" height="16" rx="5" fill="#c67d3b" stroke="#784218" strokeWidth="2"/>
      <line x1="22" y1="168" x2="338" y2="168" stroke="#f0b678" strokeWidth="2"/>
    </svg>
    {live&&<>
      <output>{status}</output>
      <div>
        {v.mode==='sort'
          ?shown.map((w,i)=><button key={w} type="button" aria-pressed={picked===i} onClick={()=>tap(i)}>{w}</button>)
          :v.options.map(w=><button key={w} type="button" aria-pressed={trial===w} onClick={()=>setTrial(w)}>{w}</button>)}
        <button type="button" onClick={()=>{setOrder(v.mode==='sort'?[...v.words]:[]);setPicked(null);setTrial(null);}}>Reset</button>
      </div>
    </>}
  </section>;
}
