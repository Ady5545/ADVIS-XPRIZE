import React, { useEffect, useRef, useState } from 'react';
import { Mascot } from './Art';
import type { RefObject } from 'react';

type CountWatchProps = {
  heading: RefObject<HTMLHeadingElement | null>;
  prompt: string;
  voiceNotice: string;
  readAloud?: () => void;
  explanation: string;
  revealed: boolean;
  showTotal: () => void;
  next: () => void;
};

const stars = [1, 2, 3] as const;

export function CountWatch({heading,prompt,voiceNotice,readAloud,explanation,revealed,showTotal,next}: CountWatchProps) {
  const [count,setCount]=useState(0);
  const nextStep=useRef<HTMLButtonElement>(null);
  const shown=revealed?stars.length:count;
  useEffect(()=>{if(revealed)nextStep.current?.focus();},[revealed]);

  function countNext() {
    const value=count+1;
    setCount(value);
    if(value===stars.length)showTotal();
  }

  return <article className="jr-count-card">
    <div className="jr-count-head">
      <span className="jr-count-kicker"><Mascot compact mood={revealed?"explain":"ask"}/>Count with me</span>
      <h1 ref={heading} tabIndex={-1}>{prompt}</h1>
      <p>Count one star at a time.</p>
      {readAloud&&<button type="button" className="jr-secondary jr-count-voice" onClick={readAloud}>
        <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 10h5l6-5v18l-6-5H3zM18 9a7 7 0 0 1 0 10m4-13a11 11 0 0 1 0 16"/>
        </svg>
        Read aloud
      </button>}
    </div>
    {voiceNotice&&<p role="status">{voiceNotice}</p>}
    <div className="jr-count-stars" role="group" aria-label="Stars to count">
      {stars.map(n=><div className="jr-count-star" key={n} role="img" aria-label={n<=shown?`Star ${n}, counted`:'Uncounted star'}>
        <svg viewBox="0 0 200 192" aria-hidden="true">
          <path d="M94 9Q100-2 106 9L132 60L190 69Q199 70 196 78L152 122L165 181Q167 191 157 188L100 158L43 188Q33 191 35 181L48 122L4 78Q1 70 10 69L68 60Z" fill="#ffd431" stroke="#815817" strokeWidth="4.5" strokeLinejoin="round"/>
        </svg>
        {n<=shown&&<span className="jr-count-ordinal" aria-hidden="true">{n}</span>}
      </div>)}
    </div>
    <div className="jr-count-status" role="status" aria-live="polite" aria-atomic="true">
      <strong>{shown} counted</strong>
      {revealed&&<p>{explanation}</p>}
    </div>
    <div className="jr-count-actions">
      {revealed?<button type="button" className="jr-primary" ref={nextStep} onClick={next}>Next step <span aria-hidden="true">→</span></button>:<>
        <button type="button" className="jr-primary" onClick={countNext}>Count next star</button>
        <button type="button" className="jr-secondary" onClick={showTotal}>Show total</button>
      </>}
    </div>
  </article>;
}
