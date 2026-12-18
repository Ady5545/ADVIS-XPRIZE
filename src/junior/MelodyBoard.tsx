import {useEffect,useRef,useState} from 'react';
import {pitchNames,type MelodyVisual} from './melody.mts';
import './melody.css';

const frequencies=[261.63,293.66,329.63,349.23,392];
const beat=480;

function Bird({chosen}:{chosen:boolean}){
  return <g stroke="#322151" strokeWidth="2" strokeLinejoin="round">
    <path d="M-5 -6V0M3 -6V0" strokeWidth="3"/>
    <path d="M-9 -8L-22 -19L-11 -18C-9 -41 19 -34 14 -14Q9 1 -9 -8Z" fill={chosen?'#ffbe34':'#27c4b3'}/>
    <path d="M-14 -14Q-5 -23 2 -14Q-2 -6 -14 -14Z" fill={chosen?'#ed6339':'#2873a8'}/>
    <path d="M14 -24L22 -20L14 -17Z" fill="#ffaf33"/>
    <circle cx="7" cy="-24" r="2.6" fill="#322151" stroke="none"/>
  </g>;
}

export function MelodyBoard({visual,interactive,revealed}:{
  visual:MelodyVisual;interactive:boolean;revealed:boolean;
}){
  const {notes,gap}=visual;
  const [pick,setPick]=useState(0);
  const [cursor,setCursor]=useState(-1);
  const [playing,setPlaying]=useState(false);
  const [silent,setSilent]=useState(false);
  const audio=useRef<AudioContext|null>(null);
  const timer=useRef<number|undefined>(undefined);
  const explore=interactive&&!revealed;
  const tune=notes.map((n,i)=>i===gap&&!revealed?(interactive?pick:0):n);
  const x=(i:number)=>62+i*260/(notes.length-1);
  const y=(n:number)=>185-(n-1)*36;

  function stop(){
    window.clearInterval(timer.current);
    const ctx=audio.current;
    audio.current=null;
    if(ctx)void ctx.close().catch(()=>{});
    setPlaying(false);
    setCursor(-1);
  }
  useEffect(()=>{
    if(!explore)return;
    window.addEventListener('pagehide',stop);
    return ()=>{window.removeEventListener('pagehide',stop);stop();};
  },[explore]);

  function play(){
    if(playing){stop();return;}
    try{
      const ctx=new AudioContext();
      audio.current=ctx;
      const unavailable=()=>{if(audio.current===ctx){stop();setSilent(true);}};
      void ctx.resume().catch(unavailable);
      const start=ctx.currentTime;
      tune.forEach((n,i)=>{
        const at=start+i*beat/1000;
        const tone=ctx.createOscillator(),gain=ctx.createGain();
        tone.frequency.value=frequencies[n-1];
        gain.gain.setValueAtTime(0,at);
        gain.gain.linearRampToValueAtTime(.08,at+.02);
        gain.gain.exponentialRampToValueAtTime(.0001,at+.39);
        tone.connect(gain).connect(ctx.destination);
        tone.start(at);tone.stop(at+.4);
      });
      setPlaying(true);setCursor(0);
      let i=0;
      timer.current=window.setInterval(()=>++i===tune.length?stop():setCursor(i),beat);
    }catch{stop();setSilent(true);}
  }

  return <section className="jr-melody" aria-label="Birdsong studio">
    <svg viewBox="0 0 360 205" role="img" aria-label={'Birds from left to right. '+tune.map(n=>n?'row '+n:'missing note').join(', ')}>
      <rect width="360" height="205" rx="18" fill="#d4f6ff"/>
      <circle cx="278" cy="32" r="22" fill="#ffe388"/>
      <path d="M0 162Q65 124 146 174T360 152V205H0Z" fill="#94e2bc"/>
      {pitchNames.map((name,i)=><g key={name}>
        <path d={'M36 '+y(i+1)+'H348'} stroke="#526684" strokeWidth="2"/>
        <text x="16" y={y(i+1)+6} textAnchor="middle" fill="#322151" fontSize="20" fontWeight="900">{i+1}</text>
      </g>)}
      {notes.length===6&&<path d="M192 7V196" stroke="#665486" strokeWidth="3" strokeDasharray="5 5"/>}
      {tune.map((n,i)=><g key={i} transform={'translate('+x(i)+' '+y(n||3)+')'}>
        {i===gap&&<rect x="-23" y={n?-36:-105} width="46" height={n?41:188} rx="12" fill="#fff9eb" stroke="#663998" strokeWidth="3" strokeDasharray="5 3"/>}
        {n?<Bird chosen={i===gap}/>:<text y="-5" textAnchor="middle" fontWeight="900" fontSize="32" fill="#603588">?</text>}
        {i===cursor&&<path d="M-18 7H18" stroke="#a4155e" strokeWidth="6" strokeLinecap="round"/>}
      </g>)}
    </svg>
    {explore&&<>
      <output>{cursor>=0?'Note '+(cursor+1)+' of '+notes.length+' · Row '+tune[cursor]:pick?'Row '+pick+' · '+pitchNames[pick-1]:'Pick a row for the missing bird.'}</output>
      <div className="jr-perches" role="group" aria-label="Choose a perch">
        {pitchNames.map((name,i)=><button type="button" key={name} aria-label={'Try row '+(i+1)} aria-pressed={pick===i+1}
          onClick={()=>{stop();setPick(i+1);}}>{i+1}</button>)}
      </div>
      <div className="jr-song-actions">
        <button type="button" disabled={!pick||playing} onClick={()=>setCursor((cursor+1)%notes.length)}>Step</button>
        <button type="button" disabled={!pick||silent} onClick={play}>{playing?'Stop':'Hear tune'}</button>
        <button type="button" disabled={!pick} onClick={()=>{stop();setPick(0);}}>Reset</button>
      </div>
      {silent&&<p>Sound unavailable. Use Step to follow the birds.</p>}
    </>}
  </section>;
}
