import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './projector.css';
import type { RefObject } from 'react';
import { ActivityVisual, Art, Mascot } from './Art';
import './classroomGuide.css';
import type { Lesson, Step } from './learning.mts';

type Heading = RefObject<HTMLHeadingElement | null>;

type ProjectionProps = {
  lesson: Lesson;
  step: Step;
  order: readonly number[];
  revealed: boolean;
  heading: Heading;
  onReveal: () => void;
  onNext: () => void;
  finalStep: boolean;
  readAloud?: () => void;
  voiceNotice: string;
};

// The activity stays mounted between questions. Neither the Junior header nor
// the separate teacher-preparation screen belongs to this fullscreen target.
export function ProjectorControl() {
  const button = useRef<HTMLButtonElement>(null);
  const [mode, setMode] = useState<'screen' | 'window' | null>(null);

  useLayoutEffect(() => {
    // React can reuse this section for the summary. Exit before it changes roles.
    const activity = button.current?.closest('.jr-activity');
    return () => {
      if (activity && document.fullscreenElement === activity) void document.exitFullscreen().catch(() => {});
    };
  }, []);

  useEffect(() => {
    const activity = button.current?.closest<HTMLElement>('.jr-activity');
    if (!activity) return;
    const change = () => {
      if (document.fullscreenElement === activity) setMode('screen');
      else if (mode === 'screen') {
        setMode(null);
        button.current?.focus();
      }
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && mode && !event.repeat) button.current?.click();
    };
    document.addEventListener('fullscreenchange', change);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('fullscreenchange', change);
      document.removeEventListener('keydown', escape);
    };
  }, [mode]);

  async function toggle() {
    const activity = button.current?.closest<HTMLElement>('.jr-activity');
    if (!activity) return;
    if (document.fullscreenElement === activity) {
      await document.exitFullscreen().catch(() => {}); // Browser Escape can win this race.
      return;
    }
    if (mode) {
      setMode(null);
      button.current?.focus();
      return;
    }
    try {
      if (!document.fullscreenElement && document.fullscreenEnabled && activity.requestFullscreen) {
        await activity.requestFullscreen();
        return;
      }
    } catch { /* Embedded browsers can disallow fullscreen. Keep the lesson in this window. */ }
    setMode('window');
  }

  return <button type="button" className="jr-secondary jr-projector-switch" ref={button}
    data-jr-projector={mode ?? undefined} onClick={toggle}>
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={mode ? 'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6' : 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6'}/>
    </svg>
    {mode === 'screen' ? 'Exit full screen' : mode === 'window' ? 'Exit full window' : 'Full screen'}
  </button>;
}

export function ClassroomProjection({
  lesson, step, order, revealed, heading, onReveal, onNext, finalStep, readAloud, voiceNotice,
}: ProjectionProps) {
  const feedback = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => { heading.current?.closest('.jr-activity')?.scrollTo(0, 0); }, [heading, step]);
  useEffect(() => { if (revealed) feedback.current?.focus({preventScroll:true}); }, [revealed]);

  return <article className="jr-activity-card jr-projection" aria-label="Classroom projection">
    <span className="jr-eyebrow jr-projection-title">
      <span className="jr-projection-guide" aria-hidden="true">
        <Mascot compact mood={revealed ? 'explain' : 'ask'}/>
      </span>
      {lesson.title}
    </span>
    <h1 ref={heading} tabIndex={-1}>{step.prompt}</h1>
    {readAloud && <button type="button" className="jr-secondary" onClick={readAloud}>Read aloud</button>}
    {voiceNotice && <p role="status">{voiceNotice}</p>}
    <ActivityVisual visual={step.visual} paired={revealed && lesson.id === 'compare'} revealed={revealed} interactive={false}/>
    <div className="jr-answers" role="group" aria-label="Answer choices">
      {order.map(i => {
        const choice=step.choices[i];
        const correct = revealed && i === step.correct;
        return <button type="button" key={choice} className={'jr-answer'+(correct?' jr-correct':'')} disabled>
          {choice}{correct && <span className="jr-correct-label">Answer</span>}
        </button>;
      })}
    </div>
    {revealed ? <>
      <div className="jr-feedback jr-projection-feedback">
        <h2 ref={feedback} tabIndex={-1}>Let’s look at why.</h2>
        <p>{step.explanation}</p>
      </div>
      <div className="jr-actions"><button type="button" className="jr-primary" onClick={onNext}>{finalStep ? 'Finish activity' : 'Next step →'}</button></div>
    </> : <>
      <p className="jr-projection-cue">Think about your answer. Share your reasoning with the class.</p>
      <div className="jr-actions"><button type="button" className="jr-primary" onClick={onReveal}>Reveal answer</button></div>
    </>}
  </article>;
}

type PrepProps = {
  lesson: Lesson;
  heading: Heading;
  onProject: () => void;
  onChoose: () => void;
  finished: boolean;
};

export function ClassroomPrep({ lesson, heading, onProject, onChoose, finished }: PrepProps) {
  return <section className="jr-prep" aria-labelledby="jr-prep-title">
    <div className="jr-prep-header">
      <div>
        <span className="jr-eyebrow">Class {lesson.grade} · Not for projection</span>
        <h1 id="jr-prep-title" ref={heading} tabIndex={-1}>Teacher preparation</h1>
        <p role="note"><strong>Keep screen sharing off.</strong> Return to the projection before sharing with the class.</p>
      </div>
      <div className="jr-prep-lesson">
        <Art token={lesson.art}/>
        <div><h2>{lesson.title}</h2><p>{lesson.competency}</p></div>
      </div>
    </div>
    <div className="jr-prep-body">
      <section className="jr-teacher" aria-labelledby="jr-prep-notes">
        <h2 id="jr-prep-notes">Teacher notes</h2>
        <p>{lesson.teacher}</p>
        <p className="jr-prep-discussion"><strong>Before you reveal</strong>
          Give everyone time to think. Invite a learner to point or show their idea, then ask “How do you know?”
        </p>
      </section>
      <section className="jr-teacher" aria-labelledby="jr-prep-plan">
        <h2 id="jr-prep-plan">Three teaching steps</h2>
        <ol>{lesson.steps.map(step => <li key={step.stage}><strong>{step.stage}</strong><span>{step.prompt}</span></li>)}</ol>
      </section>
    </div>
    <section className="jr-transfer" aria-label={finished?'Session recap and transfer':'Off-screen practice'}>
      <h2>{finished?'Session recap and transfer':'Off-screen practice'}</h2>
      {finished && <p>Revisit this idea: {lesson.competency}</p>}
      <p>{lesson.transfer}</p>
    </section>
    <div className="jr-actions jr-prep-actions">
      <button type="button" className="jr-primary" onClick={onProject}>{finished?'Back to session summary':'Show projection'}</button>
      <button type="button" className="jr-secondary" onClick={onChoose}>Choose another activity</button>
    </div>
  </section>;
}

