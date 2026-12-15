import React, { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { ActivityVisual, Art, Mascot } from './Art';
import './classroomGuide.css';
import type { Lesson, Step } from './learning.mts';

type Heading = RefObject<HTMLHeadingElement | null>;

type ProjectionProps = {
  lesson: Lesson;
  step: Step;
  revealed: boolean;
  heading: Heading;
  onReveal: () => void;
  onNext: () => void;
  finalStep: boolean;
  readAloud?: () => void;
  voiceNotice: string;
};

export function ClassroomProjection({
  lesson, step, revealed, heading, onReveal, onNext, finalStep, readAloud, voiceNotice,
}: ProjectionProps) {
  const feedback = useRef<HTMLHeadingElement>(null);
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
      {step.choices.map((choice, i) => {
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
        <span className="jr-eyebrow">Grade 1 · Not for projection</span>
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

