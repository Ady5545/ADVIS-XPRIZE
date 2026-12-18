import React, { type RefObject } from 'react';
import { Art, Mascot } from './Art';
import type { Lesson } from './learning.mts';
import './returnFinish.css';

// A reminder of the method, not an assessment of the learner.
const strategies: Partial<Record<string, string>> = {
  count: 'Point to each thing once. Say one number each time.',
  compare: 'Make pairs. The group with extras has more.',
  match: 'Count the things. Find the number that matches.',
  patterns: 'Find the part that repeats. Say it again.',
  order: 'Count aloud. Listen for the number in the gap.',
  addition: 'Join the two groups. Count them all.',
  subtract: 'Take some away. Count only what is left.',
  pictures: 'Look at each picture. What changed from the one before?',
  words: 'Say what you see. Find the word that matches.',
  retell: 'Tell the story using “first”, “next” and “last”.',
};

type Props = {
  lesson: Lesson;
  classroom: boolean;
  heading: RefObject<HTMLHeadingElement | null>;
  following: Lesson | null | undefined;
  onNext: () => void;
  onPrep: () => void;
  onChoose: () => void;
  onReplay: () => void;
};

export function FinishSummary({ lesson, classroom, heading, following, onNext, onPrep, onChoose, onReplay }: Props) {
  return <section className="jr-finish jr-recap">
    <Mascot mood="finish"/>
    <span className="jr-eyebrow">{classroom ? 'SESSION COMPLETE' : 'ACTIVITY COMPLETE'}</span>
    <h1 tabIndex={-1} ref={heading}>Look what you learned!</h1>
    {classroom ? <>
      <p>{lesson.competency}</p>
      <section className="jr-classroom-finish">
        <h2>Independent classroom check</h2>
        <p>Try this skill again away from the screen.</p>
        <button type="button" className="jr-secondary" onClick={onPrep}>Teacher preparation</button>
      </section>
    </> : <>
      <p className="jr-strategy">{strategies[lesson.id] ?? lesson.description}</p>
      <section className="jr-transfer">
        <h2>Try it away from the screen</h2>
        <p>{lesson.transfer}</p>
      </section>
      <details>
        <summary>Skill practised</summary>
        <p>{lesson.competency}</p>
      </details>
    </>}
    {following&&<button type="button" className="jr-primary jr-up-next" onClick={onNext}
      aria-label="Next activity" aria-description={following.title}>
      <span className="jr-up-art" aria-hidden="true"><Art token={following.art}/></span>
      <span>Next activity<small>{following.title}</small></span>
      <span aria-hidden="true">→</span>
    </button>}
    <div className="jr-actions">
      <button type="button" className={following?'jr-secondary':'jr-primary'} onClick={onChoose}>Choose another activity</button>
      <button type="button" className="jr-secondary" onClick={onReplay}>Play again</button>
    </div>
  </section>;
}
