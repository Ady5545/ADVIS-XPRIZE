import React,{useEffect,useRef,useState} from 'react';
import { flushSync } from 'react-dom';
import { LESSONS, retryHint, STORAGE_KEY, advanceProgress, readProgress, writeProgress } from './learning.mts';
import type { Lesson, Progress } from './learning.mts';
import { Art, Mascot, ActivityVisual } from './Art';
import { CountWatch } from './CountWatch';
import { ClassroomPrep, ClassroomProjection } from './ClassroomActivity';
import './junior.css';
import { entryHref } from '../entry/modes';

type Mode='solo'|'classroom';
type World='maths'|'story';
const worlds=[{id:'maths' as const,title:'Maths World',subtitle:'Count, compare and spot patterns.',art:'star' as const},{id:'story' as const,title:'Story World',subtitle:'Listen, look and tell stories.',art:'book' as const}];
function load():Progress {try{return readProgress(window.localStorage);}catch{return {};}}
function persist(progress:Progress){try{return writeProgress(window.localStorage,progress);}catch{return false;}}
function returnToAdvis(){
  // Never resume a previously enabled wake word on exit.
  try{localStorage.setItem('advis_wake_word_enabled','false');}catch{}
  window.speechSynthesis?.cancel();
  window.location.replace(entryHref(new URL(window.location.href), 'workstation'));
}
export default function JuniorApp(){
  const [mode,setMode]=useState<Mode>('solo');
  const [classroomScreen,setClassroomScreen]=useState<'project'|'prep'>('project');
  const root=useRef<HTMLDivElement>(null);
  const [world,setWorld]=useState<World|null>(null);
  const [lesson,setLesson]=useState<Lesson|null>(null);
  const [index,setIndex]=useState(0);
  const [selected,setSelected]=useState<number|null>(null);
  const [revealed,setRevealed]=useState(false);
  const [hint,setHint]=useState(false);
  const [finished,setFinished]=useState(false);
  const [progress,setProgress]=useState<Progress>(load);
  const [notice,setNotice]=useState('');
  const [voiceNotice,setVoiceNotice]=useState('');
  const [localVoiceAvailable,setLocalVoiceAvailable]=useState(false);
  const heading=useRef<HTMLHeadingElement>(null);
  const first=useRef(true);
  const current=lesson?.steps[index];
  const countWatch=mode==='solo'&&lesson?.id==='count'&&current?.stage==='Watch';
  useEffect(()=>{
    const old=document.title; document.title='ADVIS Junior — Play, discover, learn';
    const update=()=>setLocalVoiceAvailable(Boolean(window.speechSynthesis?.getVoices().some(v=>v.localService&&/^en\b/i.test(v.lang))));
    update();window.speechSynthesis?.addEventListener('voiceschanged',update);
    return()=>{document.title=old;window.speechSynthesis?.removeEventListener('voiceschanged',update);window.speechSynthesis?.cancel();};
  },[]);
  useEffect(()=>{
    if(first.current){first.current=false;return;}
    if(mode==='classroom'){root.current?.scrollTo({top:0});heading.current?.focus({preventScroll:true});}
    else heading.current?.focus();
    window.speechSynthesis?.cancel(); setVoiceNotice('');
  },[world,lesson,index,finished,mode,classroomScreen]);
  useEffect(()=>{
    if(mode!=='classroom')return;
    // Do not restore prep or a revealed answer from a history document snapshot.
    const element=root.current;
    const conceal=()=>{element?.setAttribute('data-jr-suspended','');window.speechSynthesis?.cancel();};
    const restore=(event:PageTransitionEvent)=>{
      if(!event.persisted)return;
      flushSync(()=>{
        setClassroomScreen('project');setLesson(null);setWorld(null);setIndex(0);
        setRevealed(false);setSelected(null);setHint(false);setFinished(false);setNotice('');
      });
      element?.removeAttribute('data-jr-suspended');
    };
    window.addEventListener('pagehide',conceal);
    window.addEventListener('pageshow',restore);
    return()=>{
      window.removeEventListener('pagehide',conceal);
      window.removeEventListener('pageshow',restore);
      element?.removeAttribute('data-jr-suspended');
    };
  },[mode]);
  function changeMode(next:Mode){if(next===mode)return;setMode(next);setClassroomScreen('project');setLesson(null);setWorld(null);setFinished(false);setNotice('');}
  function showPrep(){
    if(!window.confirm('Teacher preparation will show teaching notes on this screen. Stop sharing or projecting before opening it.'))return;
    setRevealed(false);setClassroomScreen('prep');
  }
  function showProjection(){setRevealed(false);setClassroomScreen('project');}
  function openLesson(l:Lesson,restart=false){
    setClassroomScreen('project');setLesson(l);setIndex(mode==='solo'&&!restart&&!progress[l.id]?.complete?(progress[l.id]?.next??0):0);
    setSelected(null);setRevealed(false);setHint(false);setFinished(false);setNotice('');
  }
  function goWorld(){setClassroomScreen('project');setLesson(null);setFinished(false);setSelected(null);setNotice('');}
  function goHome(){goWorld();setWorld(null);}
  function speak(text:string){
    try{
      const voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&/^en\b/i.test(v.lang));
      if(!voice){setVoiceNotice('On-device English narration is not available here. You can read the words instead.');return;}
      const message=new SpeechSynthesisUtterance(text);message.voice=voice;message.lang=voice.lang;message.rate=.85;
      window.speechSynthesis.cancel();window.speechSynthesis.speak(message);
    }catch{setVoiceNotice('Narration is unavailable. The words are shown on screen.');}
  }
  function next(){
    if(!lesson||!current||!revealed)return;
    if(mode==='solo'){
      const updated=advanceProgress(progress,lesson,index);setProgress(updated);
      if(!persist(updated))setNotice('Progress could not be saved on this device. You can keep learning.');
    }
    if(index===lesson.steps.length-1){setFinished(true);return;}
    setIndex(index+1);setSelected(null);setRevealed(false);setHint(false);
  }
  function choose(choice:number){
    if(revealed||!current)return;
    setSelected(choice);
    if(choice===current.correct)setRevealed(true);
  }
  function clearProgress(){
    if(!window.confirm('Clear Junior learning progress on this device? This does not change other ADVIS data.'))return;
    try{window.localStorage.removeItem(STORAGE_KEY);setProgress({});setNotice('Junior progress cleared.');}
    catch{setNotice('Could not clear saved progress on this device.');}
  }
  const completed=LESSONS.filter(l=>progress[l.id]?.complete).length;
  const paired=Boolean(revealed&&lesson?.id==='compare');
  return <div className={'junior-root'+(mode==='classroom'?' jr-classroom':'')+ (mode==='classroom'&&lesson&&!finished&&classroomScreen==='project'?' jr-classroom-lesson':'')+(countWatch&&!finished?' jr-count-screen':'')} data-testid="junior-root" ref={root}>
    <header className="jr-header">
      <button type="button" className="jr-brand" onClick={goHome} aria-label="Junior home"><span className="jr-brand-mark" aria-hidden="true">✦</span><span>ADVIS <b>junior</b></span></button>
      <nav className="jr-mode" aria-label="Learning mode">
        <button type="button" aria-pressed={mode==='solo'} onClick={()=>changeMode('solo')}>My learning</button>
        <button type="button" aria-pressed={mode==='classroom'} onClick={()=>changeMode('classroom')}>Classroom</button>
      </nav>
      <button type="button" className="jr-secondary jr-exit" onClick={returnToAdvis}>Exit to ADVIS <span aria-hidden="true">↗</span></button>
    </header>
    <main className="jr-main">
      {!world&&!lesson?<><section className="jr-hero">
        <div><span className="jr-eyebrow">ADVIS JUNIOR · GRADE 1</span>
          <h1 tabIndex={-1} ref={heading}>Little discoveries,<br/><em>big ideas!</em></h1>
          <p>{mode==='classroom'?'Choose a lesson to project. Open teacher preparation only when the screen is not being shared.':'Explore numbers and stories through short, hands-on activities.'}</p>
          <span className="jr-chip">{mode==='classroom'?'Teacher-led · shared screen':completed+' of '+LESSONS.length+' activities practised'}</span>
        </div><Mascot/>
      </section>
      <section className="jr-section"><h2>Choose a world</h2><div className="jr-worlds">{worlds.map(w=><button key={w.id} type="button" className={'jr-world jr-world-'+w.id} onClick={()=>{setWorld(w.id);setNotice('');}}>
        <div className="jr-world-art"><Art token={w.art}/><span aria-hidden="true" className="jr-spark">✦</span></div><div><h3>{w.title}</h3><p>{w.subtitle}</p><span className="jr-world-cta">Explore activities <span aria-hidden="true">→</span></span></div>
      </button>)}</div></section>
      {mode==='solo' && <aside className="jr-resume">
        {LESSONS.filter(l=>progress[l.id]?.next && !progress[l.id].complete).map(l=>
          <button key={l.id} className="jr-secondary" onClick={()=>{setWorld(l.world);openLesson(l);}}>
            Continue {l.title} · Step {progress[l.id].next+1}
          </button>)}
      </aside>}
      <footer className="jr-footer"><span>English learning prototype · No account, camera or microphone needed.</span>{mode==='solo'&&<><span>Progress is shared on this browser.</span><button type="button" className="jr-secondary" onClick={clearProgress}>Clear local progress</button></>}</footer>
      </>:world&&!lesson?<section className="jr-section jr-world-page">
        <button type="button" className="jr-secondary" onClick={goHome}>← All worlds</button>
        <span className="jr-eyebrow">GRADE 1 · {mode==='classroom'?'CLASSROOM':'MY LEARNING'}</span>
        <h1 tabIndex={-1} ref={heading}>{worlds.find(w=>w.id===world)?.title}</h1>
        <p>Choose an activity to get started.</p>
        <div className="jr-lessons">{LESSONS.filter(l=>l.world===world).map(l=><button key={l.id} type="button" className="jr-lesson" onClick={()=>openLesson(l)}>
          <div className="jr-lesson-art"><Art token={l.art}/></div><div><h2>{l.title}</h2><p>{l.description}</p><span className="jr-status">{mode==='classroom'?'3 teaching steps':progress[l.id]?.complete?'Practised · play again':progress[l.id]?.next?'Continue learning':'3 learning steps'}</span></div><span className="jr-arrow" aria-hidden="true">→</span>
        </button>)}</div></section>
      :mode==='classroom'&&lesson&&classroomScreen==='prep'?<ClassroomPrep lesson={lesson} heading={heading} onProject={showProjection} onChoose={goWorld} finished={finished}/>
      :lesson&&finished?<section className="jr-finish">
        <Mascot mood="finish"/><span className="jr-eyebrow">{mode==='classroom'?'SESSION COMPLETE':'ACTIVITY COMPLETE'}</span><h1 tabIndex={-1} ref={heading}>Look what you learned!</h1>
        <p>{lesson.competency}</p>
        {mode==='classroom'?<section className="jr-classroom-finish"><h2>Independent classroom check</h2><p>Try this skill again away from the screen.</p><button type="button" className="jr-secondary" onClick={showPrep}>Teacher preparation</button></section>:<p>{lesson.transfer}</p>}
        <div className="jr-actions"><button type="button" className="jr-primary" onClick={goWorld}>Choose another activity</button><button type="button" className="jr-secondary" onClick={()=>openLesson(lesson,true)}>Play again</button></div>
      </section>:lesson&&current?<section className="jr-activity">
        <div className="jr-activity-top"><button type="button" className="jr-secondary" onClick={goWorld}>← {world==='maths'?'Maths World':'Story World'}</button><div className="jr-steps" aria-label={'Step '+(index+1)+' of '+lesson.steps.length}>{lesson.steps.map((s,i)=><span key={i} className={i<=index?'jr-dot-active':''} aria-hidden="true"/>)}</div><span className="jr-stage">{current.stage} · {index+1}/{lesson.steps.length}</span>{mode==='classroom'&&<button type="button" className="jr-secondary" onClick={showPrep}>Teacher preparation</button>}</div>
        {mode==='classroom'?<ClassroomProjection key={lesson.id+':'+index}
          lesson={lesson} step={current} heading={heading} revealed={revealed}
          onReveal={()=>setRevealed(true)} onNext={next} finalStep={index===lesson.steps.length-1}
          readAloud={localVoiceAvailable?()=>speak(current.prompt+(current.visual.kind==='story'?' '+current.visual.frames.map(f=>f.caption).join(' '):'')):undefined}
          voiceNotice={voiceNotice}
        />:countWatch?<CountWatch
          heading={heading}
          prompt={current.prompt}
          voiceNotice={voiceNotice}
          readAloud={localVoiceAvailable?()=>speak(current.prompt+' Count one star at a time.'):undefined}
          explanation={current.explanation}
          revealed={revealed}
          showTotal={()=>setRevealed(true)}
          next={next}
        />:<article className="jr-activity-card">
          <span className="jr-eyebrow">{lesson.title}</span>
          <div className="jr-question">
            <Mascot mood={revealed?'explain':selected!==null?'retry':hint?'hint':'ask'}/>
            <h1 ref={heading} tabIndex={-1}>{current.prompt}</h1>
          </div>
          {localVoiceAvailable&&<button type="button" className="jr-secondary" onClick={()=>speak(current.prompt+(current.visual.kind==='story'?' '+current.visual.frames.map(f=>f.caption).join(' '):''))}>Read aloud</button>}
          {voiceNotice&&<p role="status">{voiceNotice}</p>}
          <ActivityVisual key={lesson.id+":"+index+":"+mode} visual={current.visual} paired={paired} revealed={revealed} interactive={lesson.world==="maths"}/>
          <div className="jr-answers" aria-label="Answer choices">{current.choices.map((choice,i)=><button type="button" key={choice} className={'jr-answer'+(revealed&&i===current.correct?' jr-correct':selected===i&&!revealed?' jr-incorrect':'')} onClick={()=>choose(i)} disabled={revealed}>{choice}</button>)}</div>
          {!revealed&&current.stage==='Watch'?<div className="jr-actions"><button type="button" className="jr-primary" onClick={()=>setRevealed(true)}>Show me</button></div>:null}
          <div className="jr-feedback" role="status" aria-live="polite">{revealed?<><strong>{selected===null?'Let’s look at why.':'Great work!'}</strong><p>{current.explanation}</p></>:selected!==null?<><strong>Try another answer.</strong><p>{retryHint(current,selected)}</p></>:hint?<p>{current.hint}</p>:null}</div>
          <div className="jr-actions">{revealed?<button type="button" className="jr-primary" onClick={next}>{index===lesson.steps.length-1?'Finish activity':'Next step →'}</button>:<button type="button" className="jr-secondary" onClick={()=>{setSelected(null);setHint(!hint || selected!==null);}}>{hint && selected===null ? "Hide hint" : "I need a hint"}</button>}</div>
        </article>}
      </section>:null}
      {notice&&<p className="jr-notice" role="status">{notice}</p>}
    </main>
  </div>;
}
