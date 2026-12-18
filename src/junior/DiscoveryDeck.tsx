import { Butterfly } from './Butterfly';
import React, { type RefObject } from 'react';
import { Art, Mascot } from './Art';
import './returnFinish.css';
import { LESSONS, type Lesson, type Progress } from './learning.mts';
import { worlds, type World } from './worlds.mts';
import { WorkshopArt } from './WorkshopArt';

// Original decorative art. Never embedded in a count, comparison or classroom question.
export function WorldPlate({ world }: { world: World }) {
  return <svg className="jr-plate" viewBox="0 0 460 230" fill="none" aria-hidden="true" focusable="false">
    {world === 'invent' || world === 'creative' ? <>
      <path d="M0 178Q114 112 230 169T460 135V230H0Z" fill={world==='invent'?'#ffb74e':'#92a1ff'}/>
      <ellipse cx="230" cy="205" rx="102" ry="12" fill="#322553" opacity=".2"/>
      <g className="jr-bob" transform="translate(126 8) scale(2.15)"><WorkshopArt token={world==='invent'?'tools':'palette'}/></g>
      <path className="jr-flash" d="M117 65l6 15 15 6-15 6-6 15-6-15-15-6 15-6zM348 112l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="#fff"/>
    </> : world === 'science' ? <>
      <circle cx="313" cy="70" r="43" fill="#ffe291"/>
      <path d="M0 152Q89 97 200 153T460 108V230H0Z" fill="#4adf99"/>
      <path d="M0 190Q114 133 229 174T460 151V230H0Z" fill="#00b590"/>
      <ellipse cx="226" cy="208" rx="109" ry="11" fill="#378c77"/>
      <g stroke="#275269" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M208 170L201 198M158 201H243" strokeWidth="12"/>
        <path d="M148 110a76 76 0 1 0 139-61" strokeWidth="9"/>
        <g transform="translate(217 93) rotate(24)">
          <circle r="67" fill="#3fafff"/>
          <path d="M-60-30Q-45-62-15-64L-5-43L-21-33L-14-14L-32-4L-45-13Z M-27 6L-2 8L9 23L-11 36L-17 55L-29 38L-38 19Z M14-63Q45-57 61-25L35-20L27-2L8-11L1-32Z M40 15L60 19Q54 42 30 55L19 36Z" fill="#b0ef45" strokeWidth="3"/>
          <path d="M-65 0H65" strokeDasharray="5 8" strokeWidth="2"/>
        </g>
        <path d="M313 189Q308 155 329 125" fill="none"/>
        <path d="M316 154Q305 117 351 105Q350 148 316 154Z M311 170Q277 172 275 141Q308 138 311 170Z" fill="#b3dc79"/>
        <path d="M282 180H340L332 210H290Z" fill="#fc9b73"/>
      </g>
      <path className="jr-drift" d="M63 91Q52 67 80 66Q98 27 126 64Q155 63 145 91Z" fill="#fffdf5"/>
    </> : world === 'maths' ? <>
      <path d="M20 198c93-40 237-37 423 1v31H20z" fill="#32b7fe"/>
      <path d="M41 75h95M32 98h67m-48 26h44m244 55h71m-53 20h62" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M82 177 224 87l155 58-143 64z" fill="#65caff" stroke="#568aab" strokeWidth="2"/>
      <path d="m85 161 69-38 53 24-73 40z" fill="#ffe661" stroke="#34546d" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M85 161v17l49 26 73-41v-16l-73 40z" fill="#ffa433" stroke="#34546d" strokeWidth="3" strokeLinejoin="round"/>
      <path d="m179 133 67-40 49 22-69 42z" fill="#ffa47c" stroke="#34546d" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M179 133v18l47 23 69-42v-17l-69 42z" fill="#ff6474" stroke="#34546d" strokeWidth="3" strokeLinejoin="round"/>
      <path d="m272 106 63-38 47 21-64 38z" fill="#8df5af" stroke="#34546d" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M272 106v17l46 23 64-39V89l-64 38z" fill="#23c698" stroke="#34546d" strokeWidth="3" strokeLinejoin="round"/>
      <g fontSize="28" fontWeight="900" textAnchor="middle" fill="#273764" >
        <text x="148" y="163">1</text><text x="247" y="132">2</text><text x="339" y="101">3</text>
      </g>
      <path d="M117 104C164 75 253 38 340 47" stroke="#335a7c" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 10"/>
      <circle className="jr-ball" cx="206" cy="72" r="17" fill="#f9c971" stroke="#795626" strokeWidth="3"/>
      <circle className="jr-ball" cx="260" cy="55" r="16" fill="#ee9686" stroke="#8f4f4c" strokeWidth="3"/>
      <circle className="jr-ball" cx="316" cy="48" r="15" fill="#92d8b2" stroke="#3b7967" strokeWidth="3"/>
      <path d="m388 36 3 9 9 3-9 3-3 9-3-9-9-3 9-3zM115 37l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fff9e9"/>
    </> : <>
      <circle cx="330" cy="55" r="40" fill="#ffe270"/>
      <path d="M0 176c124-14 202-65 310-22 63 25 112 19 150 3v73H0z" fill="#ff74b2"/>
      <path d="M30 192c117-9 176-30 250-13 61 14 121 14 160 1" stroke="#a571a4" strokeOpacity=".57" strokeWidth="2"/>
      <path d="m86 173 137 32 150-36-132-40z" fill="#ae83c0" opacity=".45"/>
      <path d="M92 128q80-18 138 29 56-47 137-29v48q-72-8-137 36-65-40-138-29z" fill="#7141bf" stroke="#553762" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M97 118q68-21 133 28 62-46 132-27v47q-73-10-132 35-63-37-133-30z" fill="#fff5dc" stroke="#553762" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M230 147v53m-114-63q55-9 96 21m-96-8q52-7 94 20m43-13q40-27 88-22m-88 34q46-26 88-20" stroke="#b58a8d" strokeWidth="2.7" strokeLinecap="round"/>
      <g stroke="#502a87" strokeWidth="3" strokeLinejoin="round">
        <path d="M180 117V76H281V117Q251 124 230 144Q207 126 180 117Z" fill="#ffce71"/>
        <path d="M210 120V49H250V120L230 143Z" fill="#fff0b5"/>
        <path d="M202 53L230 12L258 53Z" fill="#ff4a87"/>
        <path d="M230 14V3L252 9L230 15" fill="#ffd338"/>
        {[170,265].map(x=><g key={x} transform={'translate('+x+' 0)'}>
          <path d="M0 116V79H25V116Z" fill="#ffac77"/><path d="M-6 80L13 46L31 80Z" fill="#8154f9"/>
          <path d="M10 100V90H16V100Z" fill="#6040a6"/>
        </g>)}
        <path d="M220 133V111Q230 95 240 111V133L230 142Z" fill="#7547bf"/>
        <circle cx="230" cy="74" r="8" fill="#74eaff"/>
      </g>
      <path className="jr-flash" d="m143 59 3 10 10 3-10 3-3 10-3-10-10-3 10-3zM317 97l2 7 8 3-8 2-2 8-3-8-7-2 7-3z" fill="#fff9e9"/>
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
    <svg className="jr-sky" viewBox="0 0 1440 850" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#ffcc36" d="M0 0H325Q245 28 185 24T85 86T0 187Z"/>
      <path fill="#ff825d" d="M0 0H152Q75 15 65 53T0 116Z"/>
      <path fill="#95e9ff" d="M1070 0Q1180 90 1290 90T1440 228V0Z"/>
      <path fill="#48ccf3" d="M1220 0Q1280 60 1350 58T1440 120V0Z"/>
      <path fill="#acec69" d="M0 420Q135 470 220 685Q400 860 770 755T1440 540V850H0Z"/>
      <path fill="#00ceb2" d="M0 485Q110 555 144 690T480 833Q760 797 970 723T1440 616V850H0Z"/>
      <path fill="#16a6fa" d="M0 622Q73 647 126 760T410 850H0Z"/>
      <path fill="#8660ef" d="M1440 465Q1338 462 1306 644T1000 850H1440Z"/>
      <g className="jr-doodles" strokeWidth="9" strokeLinecap="round" fill="none">
        <path stroke="#ff6384" d="M40 331q44-8 12-35t15-30"/>
        <path stroke="#8161ed" d="M1364 270q33-36 29 7t27-4"/>
        <path stroke="#fff" d="M35 573l27-15m-9 40 25-15m1301 95 25 11m-36 13 25 11"/>
      </g>
    </svg>
    <div className="jr-deck-heading">
      <div>
        <span className="jr-eyebrow">{classroom ? 'Classroom · Teacher-led' : 'My learning'}</span>
        <h1 tabIndex={-1} ref={heading}>Little discoveries, <em>big ideas!</em></h1>
        <p>{classroom ? 'Choose an activity to teach on a shared screen.' : first ? 'Carry on or choose a new world.' : 'Pick a picture and let’s explore!'}</p>
      </div>
      <figure className="jr-deck-guide">
        <svg className="jr-garden" viewBox="0 0 340 180" aria-hidden="true">
          <path d="M4 139Q64 151 42 116C28 95 7 124 36 120Q68 116 59 77M335 155Q276 138 289 93" stroke="#90679c" strokeWidth="3" strokeDasharray="4 9" strokeLinecap="round" fill="none"/>
          <g transform="translate(12 3) rotate(-19 44 44) scale(.92)"><Butterfly/></g>
          <g transform="translate(251 26) rotate(23 38 38) scale(.8)"><Butterfly blue/></g>
        </svg>
        <Mascot />{classroom && <figcaption>Quark</figcaption>}</figure>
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
        {worlds.map(({ id, title, subtitle }) => <button
          key={id} type="button" className={'jr-destination jr-destination-' + id} onClick={() => onWorld(id)}
          aria-labelledby={'jr-destination-' + id} aria-describedby={'jr-destination-copy-' + id}>
          <div className="jr-destination-scene" aria-hidden="true"><WorldPlate world={id}/></div>
          <div className="jr-destination-copy">
            <div><h3 id={'jr-destination-' + id}>{title}</h3><p id={'jr-destination-copy-' + id}>{subtitle}</p></div>
            <span className="jr-destination-arrow" aria-hidden="true">→</span>
          </div>
        </button>)}
      </div>
    </section>
    {!classroom && !first && <section className="jr-practice-note" aria-label="Local practice">
      <div><h2>Your practice</h2>{practiceCount}</div>
      <div className="jr-paint-track" aria-hidden="true">{LESSONS.map((l,i)=><i key={l.id} data-filled={i<completed}/>)}</div>
    </section>}
    <footer className="jr-footer jr-deck-footer">
      <span>English learning pilot · No account, camera or microphone needed.</span>
      {!classroom && <><span>Progress is shared on this browser.</span><button type="button" className="jr-secondary" onClick={onClear}>Clear local progress</button></>}
    </footer>
  </div>;
}
