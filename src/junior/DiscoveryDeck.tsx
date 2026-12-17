import React, { type RefObject } from 'react';
import { Art, Mascot } from './Art';
import './returnFinish.css';
import { LESSONS, type Lesson, type Progress } from './learning.mts';
import type { Token } from './learning.mts';

export type World = 'maths' | 'story';
export const worlds = [
  { id: 'maths', title: 'Maths World', subtitle: 'Count, compare and spot patterns.', art: 'star', label: 'Numbers & patterns' },
  { id: 'story', title: 'Story World', subtitle: 'Listen, look and tell stories.', art: 'book', label: 'Pictures & words' },
] as const satisfies readonly { id: World; title: string; subtitle: string; art: Token; label: string }[];

// Original decorative art. Never embedded in a count, comparison or classroom question.
export function WorldPlate({ world }: { world: World }) {
  return <svg className="jr-plate" viewBox="0 0 460 230" fill="none" aria-hidden="true" focusable="false">
    {world === 'maths' ? <>
      <path d="M20 198c93-40 237-37 423 1v31H20z" fill="#add9ec"/>
      <path d="M41 75h95M32 98h67m-48 26h44m244 55h71m-53 20h62" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M82 177 224 87l155 58-143 64z" fill="#b4d7ed" stroke="#568aab" strokeWidth="2"/>
      <path d="m85 161 69-38 53 24-73 40z" fill="#fff8dd" stroke="#34546d" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M85 161v17l49 26 73-41v-16l-73 40z" fill="#f5b85e" stroke="#34546d" strokeWidth="3" strokeLinejoin="round"/>
      <path d="m179 133 67-40 49 22-69 42z" fill="#fff5df" stroke="#34546d" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M179 133v18l47 23 69-42v-17l-69 42z" fill="#f29983" stroke="#34546d" strokeWidth="3" strokeLinejoin="round"/>
      <path d="m272 106 63-38 47 21-64 38z" fill="#e5fff1" stroke="#34546d" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M272 106v17l46 23 64-39V89l-64 38z" fill="#84caaa" stroke="#34546d" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M117 104C164 75 253 38 340 47" stroke="#335a7c" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 10"/>
      <circle cx="206" cy="72" r="17" fill="#f9c971" stroke="#795626" strokeWidth="3"/>
      <circle cx="260" cy="55" r="16" fill="#ee9686" stroke="#8f4f4c" strokeWidth="3"/>
      <circle cx="316" cy="48" r="15" fill="#92d8b2" stroke="#3b7967" strokeWidth="3"/>
      <path d="m388 36 3 9 9 3-9 3-3 9-3-9-9-3 9-3zM115 37l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fff9e9"/>
    </> : <>
      <circle cx="330" cy="55" r="40" fill="#f8c88f"/>
      <path d="M0 176c124-14 202-65 310-22 63 25 112 19 150 3v73H0z" fill="#e4aec9"/>
      <path d="M30 192c117-9 176-30 250-13 61 14 121 14 160 1" stroke="#a571a4" strokeOpacity=".57" strokeWidth="2"/>
      <path d="m86 173 137 32 150-36-132-40z" fill="#ae83c0" opacity=".45"/>
      <path d="M92 128q80-18 138 29 56-47 137-29v48q-72-8-137 36-65-40-138-29z" fill="#91549c" stroke="#553762" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M97 118q68-21 133 28 62-46 132-27v47q-73-10-132 35-63-37-133-30z" fill="#fff5dc" stroke="#553762" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M230 147v53m-114-63q55-9 96 21m-96-8q52-7 94 20m43-13q40-27 88-22m-88 34q46-26 88-20" stroke="#b58a8d" strokeWidth="2.7" strokeLinecap="round"/>
      <path d="M231 139V76m0 42q-14-28-41-29m41 28q18-23 44-30" stroke="#4b7759" strokeWidth="4" strokeLinecap="round"/>
      <path d="M229 100c-39-4-50-32-30-45 13-7 24 0 31 10 12-34 47-35 50-12 3 25-30 48-51 47z" fill="#a6c79a" stroke="#4b7759" strokeWidth="3"/>
      <path d="m143 59 3 10 10 3-10 3-3 10-3-10-10-3 10-3zM317 97l2 7 8 3-8 2-2 8-3-8-7-2 7-3z" fill="#fff9e9"/>
    </>}
  </svg>;
}

type Props = {
  classroom: boolean;
  heading: RefObject<HTMLHeadingElement | null>;
  progress: Progress;
  completed: number;
  onWorld: (world: World) => void;
  onResume: (lesson: Lesson) => void;
  onClear: () => void;
};

export function DiscoveryDeck({ classroom, heading, progress, completed, onWorld, onResume, onClear }: Props) {
  const [first, ...others] = classroom ? [] : LESSONS.filter(lesson => progress[lesson.id]?.next && !progress[lesson.id].complete);
  const practiceCount = <p>{completed} of {LESSONS.length} activities practised</p>;
  const resume = (lesson: Lesson) => (
    <button key={lesson.id} type="button" className={lesson === first ? 'jr-primary' : 'jr-secondary'} onClick={() => onResume(lesson)}>
      <span aria-hidden="true"><Art token={lesson.art}/></span>
      <span>Continue {lesson.title} · Step {progress[lesson.id].next + 1}</span>
    </button>
  );
  return <div className="jr-deck">
    <div className="jr-deck-heading">
      <div>
        <span className="jr-eyebrow">{classroom ? 'Classroom · Teacher-led' : 'My learning · Grade 1'}</span>
        <h1 tabIndex={-1} ref={heading}>Little discoveries, <em>big ideas!</em></h1>
        <p>{classroom ? 'Choose an activity to teach on a shared screen.' : first ? 'Carry on or choose a new world.' : 'Choose a world and try one small thing today.'}</p>
      </div>
      <figure className="jr-deck-guide"><Mascot />{classroom && <figcaption>Quark</figcaption>}</figure>
    </div>
    {first && <section className="jr-practice-note jr-continue" aria-label="Local practice">
      <div><h2>Pick up where you left off</h2>{practiceCount}</div>
      {resume(first)}
      {others.length > 0 && <details>
        <summary>More activities to continue ({others.length})</summary>
        <div className="jr-resume-list">{others.map(resume)}</div>
      </details>}
    </section>}
    <section aria-labelledby="jr-choose-world">
      <h2 id="jr-choose-world" className="jr-deck-label">Choose a world</h2>
      <div className="jr-destinations">
        {worlds.map(({ id, title, subtitle, label }) => <button
          key={id} type="button" className={'jr-destination jr-destination-' + id} onClick={() => onWorld(id)}
          aria-labelledby={'jr-destination-' + id} aria-describedby={'jr-destination-copy-' + id}>
          <div className="jr-destination-scene" aria-hidden="true"><WorldPlate world={id}/><span>{label}</span></div>
          <div className="jr-destination-copy">
            <div><h3 id={'jr-destination-' + id}>{title}</h3><p id={'jr-destination-copy-' + id}>{subtitle}</p></div>
            <span className="jr-destination-arrow" aria-hidden="true">→</span>
          </div>
        </button>)}
      </div>
    </section>
    {!classroom && !first && <section className="jr-practice-note" aria-label="Local practice">
      <div><h2>Your practice</h2>{practiceCount}</div>
    </section>}
    <footer className="jr-footer jr-deck-footer">
      <span>Grade 1 English prototype · No account, camera or microphone needed.</span>
      {!classroom && <><span>Progress is shared on this browser.</span><button type="button" className="jr-secondary" onClick={onClear}>Clear local progress</button></>}
    </footer>
  </div>;
}
