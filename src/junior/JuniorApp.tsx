import { QuarkTalk } from './QuarkTalk';
import React,{useEffect,useRef,useState} from 'react';
import { flushSync } from 'react-dom';
import { LESSONS, retryHint, STORAGE_KEY, advanceProgress, readProgress, writeProgress } from './learning.mts';
import type { Lesson, Progress } from './learning.mts';
import { Art, Mascot, ActivityVisual } from './Art';
import Wordmark from '../brand/Wordmark';
import { AskQuark, JuniorRobot, QuarkBadge } from './YoungQuark';
import { CountWatch } from './CountWatch';
import { PairingHint } from './PairingHint';
import { StoryOrder } from './StoryOrder';
import { FinishSummary } from './FinishSummary';
import { ClassroomPrep, ClassroomProjection, ProjectorControl } from './ClassroomActivity';
import { DiscoveryDeck, WorldPlate, worlds, type World } from './DiscoveryDeck';
import './junior.css';
import './discovery.css';
import { entryHref } from '../entry/modes';

type Mode='solo'|'classroom';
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
  const pairHint = mode==='solo' && lesson?.id==='compare' && hint && !revealed &&
    current?.visual.kind==='groups' && current.visual.groups.length===2 ? current.visual : null;

  const guide = useRef<HTMLDialogElement>(null);
  const [guideOpen,setGuideOpen] = useState(false);
  function askQuark() {
    flushSync(()=>setGuideOpen(true));
    guide.current?.showModal();
  }
  const firstLesson = LESSONS.find(item => item.world===world && !progress[item.id]?.complete)
    ?? LESSONS.find(item => item.world===world);
  const guideText = finished ? 'You did it! Want to play again?'
    : current ? revealed ? current.explanation : countWatch ? 'Touch one star at a time. Say each number as you go.'
    : selected!==null ? retryHint(current,selected) : hint ? current.hint : 'Look at the picture first. Would you like a clue?'
    : world ? 'Let’s try ' + firstLesson?.title + ' together!'
    : 'I’m Quark! Shall we play with numbers or tell a story?';
  function guideAction(label:string, act:()=>void) {
    return <button type="button" className="jr-primary" onClick={()=>{guide.current?.close();act();}}>{label}</button>;
  }

  return <div className={'junior-root'+(mode==='classroom'?' jr-classroom':'')+ (mode==='classroom'&&lesson&&!finished&&classroomScreen==='project'?' jr-classroom-lesson':'')+(countWatch&&!finished?' jr-count-screen':'')} data-testid="junior-root" ref={root}>
    <header className="jr-header">
      <button type="button" className="jr-brand" onClick={goHome} aria-label="Junior home"><span className="jr-brand-mark" aria-hidden="true"><QuarkBadge/></span><span className="jr-lockup"><Wordmark/><b>junior</b></span></button>
      <nav className="jr-mode" aria-label="Learning mode">
        <button type="button" aria-pressed={mode==='solo'} onClick={()=>changeMode('solo')}>My learning</button>
        <button type="button" aria-pressed={mode==='classroom'} onClick={()=>changeMode('classroom')}>Classroom</button>
      </nav>
      <button type="button" className="jr-secondary jr-exit" onClick={returnToAdvis}>Exit to ADVIS <span aria-hidden="true">↗</span></button>
    </header>
    <main className="jr-main">
      <AskQuark.Provider value={mode==='solo' ? askQuark : null}>
      {!world&&!lesson?<DiscoveryDeck
        classroom={mode==='classroom'} heading={heading} progress={progress} completed={completed}
        onWorld={value=>{setWorld(value);setNotice('');}}
        onResume={value=>{setWorld(value.world);openLesson(value);}}
        onClear={clearProgress}
      />:world&&!lesson?<section className={'jr-world-page jr-library jr-library-'+world}>
        <div className="jr-world-tools">
          <button type="button" className="jr-secondary jr-library-back" onClick={goHome}>← All worlds</button>
          {mode==='solo' && <Mascot/>}
        </div>
        <div className="jr-library-header">
          <div>
            <span className="jr-eyebrow">Grade 1 · {mode==='classroom'?'Classroom':'My learning'}</span>
            <h1 tabIndex={-1} ref={heading}>{worlds.find(w=>w.id===world)?.title}</h1>
            <p>{mode==='classroom'?'Choose an activity to project.':'Choose an activity to get started.'}</p>
          </div>
          <WorldPlate world={world}/>
        </div>
        <ol className="jr-lesson-list" aria-label="Activities">
          {LESSONS.filter(l=>l.world===world).map(l=><li key={l.id}><button type="button" className="jr-lesson" onClick={()=>openLesson(l)}>
            <div className="jr-lesson-art" aria-hidden="true"><Art token={l.art}/></div>
            <div><h2>{l.title}</h2><p>{l.description}</p></div>
            <span className="jr-status">{mode==='classroom'?'3 teaching steps':progress[l.id]?.complete?'Practised · play again':progress[l.id]?.next?'Continue learning':'3 learning steps'}</span>
            <span className="jr-arrow" aria-hidden="true">→</span>
          </button></li>)}
        </ol>
      </section>:mode==='classroom'&&lesson&&classroomScreen==='prep'?<ClassroomPrep lesson={lesson} heading={heading} onProject={showProjection} onChoose={goWorld} finished={finished}/>
      :lesson&&finished?<FinishSummary lesson={lesson} classroom={mode==='classroom'} heading={heading}
        onPrep={showPrep} onChoose={goWorld} onReplay={()=>openLesson(lesson,true)}/>
      :lesson&&current?<section className="jr-activity">
        <div className="jr-activity-top"><button type="button" className="jr-secondary" onClick={goWorld}>← {world==='maths'?'Maths World':'Story World'}</button>{(countWatch||mode==='classroom')&&<><div className="jr-steps" aria-label={'Step '+(index+1)+' of '+lesson.steps.length}>{lesson.steps.map((s,i)=><span key={i} className={i<=index?'jr-dot-active':''} aria-hidden="true"/>)}</div><span className="jr-stage">{current.stage} · {index+1}/{lesson.steps.length}</span></>}{mode==='classroom'&&<><button type="button" className="jr-secondary" onClick={showPrep}>Teacher preparation</button><ProjectorControl/></>}</div>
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
        />:<article className="jr-activity-card jr-solo-bench">
          <header className="jr-bench-head">
            <div>
              <span className="jr-eyebrow">{lesson.title}</span>
              <h1 ref={heading} tabIndex={-1}>{current.prompt}</h1>
            </div>
            <ol className="jr-bench-steps" aria-label="Learning stages">
              {lesson.steps.map((step,i)=><li key={step.stage} aria-current={i===index?'step':undefined}>
                <span aria-hidden="true">{i+1}</span> {i===index ? step.stage+' · '+(i+1)+'/'+lesson.steps.length : step.stage}
              </li>)}
            </ol>
          </header>
          {localVoiceAvailable&&<button type="button" className="jr-secondary" onClick={()=>speak(current.prompt+(current.visual.kind==='story'?' '+current.visual.frames.map(f=>f.caption).join(' '):''))}>Read aloud</button>}
          {voiceNotice&&<p role="status">{voiceNotice}</p>}
          <div className="jr-bench-body">
            <div className="jr-object-tray">
              {pairHint ? <PairingHint key={lesson.id+':'+index} groups={[pairHint.groups[0],pairHint.groups[1]]} labels={pairHint.labels}/>
                : lesson.id==='retell' && current.stage!=='Watch' && current.visual.kind==='story'
                  ? <StoryOrder key={lesson.id+':'+index} frames={current.visual.frames} revealed={revealed}/>
                : <ActivityVisual key={lesson.id+":"+index+":"+mode} visual={current.visual} paired={paired} revealed={revealed} interactive={lesson.world==="maths"}/>}
            </div>
            <div className="jr-bench-response">
          <div className="jr-answers" role="group" aria-label="Answer choices">{current.choices.map((choice,i)=><button type="button" key={choice} className={'jr-answer'+(revealed&&i===current.correct?' jr-correct':selected===i&&!revealed?' jr-incorrect':'')} onClick={()=>choose(i)} disabled={revealed}>{choice}</button>)}</div>
          {!revealed&&current.stage==='Watch'?<div className="jr-actions"><button type="button" className="jr-primary" onClick={()=>setRevealed(true)}>Show me</button></div>:null}
          <div className="jr-bench-guide"><Mascot compact mood={revealed?'explain':selected!==null?'retry':hint?'hint':'ask'}/>
          <div><span className="jr-guide-label">Learning guide</span>
          <div className="jr-feedback" role="status" aria-live="polite">{revealed?<><strong>{selected===null?'Let’s look at why.':'Great work!'}</strong><p>{current.explanation}</p></>:selected!==null?<><strong>Try another answer.</strong><p>{retryHint(current,selected)}</p></>:hint?<p>{current.hint}</p>:<p>Take a moment to look. Then choose an answer.</p>}</div></div></div>
          <div className="jr-actions">{revealed?<button type="button" className="jr-primary" onClick={next}>{index===lesson.steps.length-1?'Finish activity':'Next step →'}</button>:<button type="button" className="jr-secondary" onClick={()=>{setSelected(null);setHint(!hint || selected!==null);}}>{hint && selected===null ? "Hide hint" : "I need a hint"}</button>}</div>
            </div>
          </div>
        </article>}
      </section>:null}
      </AskQuark.Provider>
      {mode==='solo' && guideOpen && <dialog onClose={()=>{window.speechSynthesis?.cancel();setGuideOpen(false);}} className="jr-quark-help" ref={guide} aria-labelledby="jr-help-title" aria-describedby="jr-help-text">
        <JuniorRobot mood={finished?'finish':current?'hint':'welcome'}/>
        <h2 id="jr-help-title">Quark</h2>
        <p id="jr-help-text">{guideText}</p>
        <QuarkTalk hint={!revealed && !countWatch ? current?.hint : undefined}
          explanation={revealed ? current?.explanation : undefined}
          describe={guideText} speak={localVoiceAvailable ? speak : undefined}/>
        {!world ? <>
          {guideAction('Go to Maths World',()=>setWorld('maths'))}
          {guideAction('Go to Story World',()=>setWorld('story'))}
        </> : !lesson ? <>
          {firstLesson && guideAction(firstLesson.title,()=>openLesson(firstLesson))}
          {guideAction('All worlds',goHome)}
        </> : <>
          {finished ? guideAction('Play again',()=>openLesson(lesson,true))
            : !revealed && !countWatch && !hint && guideAction('Show me a hint',()=>{setSelected(null);setHint(true);})}
          {!finished && localVoiceAvailable && current && <button type="button" className="jr-secondary" onClick={()=>speak(current.prompt)}>Read the question</button>}
          {guideAction('Back to activities',goWorld)}
        </>}
        <button type="button" className="jr-secondary" onClick={()=>guide.current?.close()}>Close Quark</button>
      </dialog>}
      {notice&&<p className="jr-notice" role="status">{notice}</p>}
    </main>
  </div>;
}
