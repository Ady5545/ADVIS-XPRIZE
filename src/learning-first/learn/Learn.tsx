import React, { useState } from 'react';
import './learn.css';
import BudgetPractice from './BudgetPractice';
import Wordmark from '../../brand/Wordmark';

type LearnProps = {
  homeHref: string;
  workstationHref: string;
  juniorHref?: string;
};

const lightAngles = [30, 45, 60] as const;
type LightAngle = (typeof lightAngles)[number];

const referenceAngle = 45;
function shadowLength(angle: LightAngle) {
  return 1 / Math.tan(angle * Math.PI / 180);
}

const referenceLength = shadowLength(referenceAngle);
const comparisonScale = 2; // Metres, shared by both bars.

const choices = [
  { id: 'lower', label: 'The post under the lower Sun has a longer shadow.', explanation: 'Exactly. A shallower ray reaches the ground farther from the post, so the shadow is longer.' },
  { id: 'higher', label: 'The post under the higher Sun has a longer shadow.', explanation: 'Try once more. Compare 30° and 60° with the same pole. Which ray meets the ground farther from the pole?' },
  { id: 'same', label: 'Both posts have shadows the same length.', explanation: 'The pole stays the same height, but the light angle changes. Try 30° and 60° and compare the marked lengths.' },
] as const;
type ChoiceId = (typeof choices)[number]['id'];

function ShadowDiagram({ angle }: { angle: LightAngle }) {
  const scale = 60;
  const poleX = 276;
  const floorY = 180;
  const topY = floorY - scale;
  const slope = Math.tan(angle * Math.PI / 180);
  const length = shadowLength(angle);
  const endX = poleX + scale * length;
  const lightX = poleX - 45;
  const lightY = topY - (poleX - lightX) * slope;
  return (
    <svg className="advis-learn__diagram" viewBox="0 0 542 238" role="img" aria-labelledby="advis-shadow-diagram-title">
      <title id="advis-shadow-diagram-title">{angle} degree light angle: a one metre pole casts a {length.toFixed(2)} metre shadow</title>
      <defs>
        <pattern id="advis-learn-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0v24" fill="none" stroke="#e6ded6" />
        </pattern>
      </defs>
      <rect width="542" height="238" fill="url(#advis-learn-grid)" />
      <path d="M40 180h462" fill="none" stroke="#322b31" strokeWidth="2" />
      <path d={`M ${lightX} ${lightY} L ${endX} ${floorY}`} stroke="#a3103b" strokeWidth="2" fill="none" strokeDasharray="6 5" />
      <circle cx={lightX} cy={lightY} r="11" stroke="#a3103b" strokeWidth="2" fill="#f4dbe1" />
      <path d={`M ${poleX} ${floorY} V ${topY}`} fill="none" stroke="#322b31" strokeWidth="6" />
      <path d={`M ${poleX} ${floorY} H ${endX}`} stroke="#a3103b" strokeWidth="6" />
      <path d={`M ${poleX} 198v8m0-4H${endX}m0-4v8`} stroke="#a3103b" fill="none" strokeWidth="1.5" />
      <g fill="#544853" fontSize="13" fontFamily="ui-monospace, monospace">
        <text x="24" y="28">MODEL / SIDE VIEW</text>
        <text x={poleX - 78} y="151">1 m pole</text>
        <text x={poleX} y="222">{length.toFixed(2)} m</text>
      </g>
    </svg>
  );
}

export default function Learn({ homeHref, workstationHref, juniorHref }: LearnProps) {
  const [angle, setAngle] = useState<LightAngle>(referenceAngle);
  const [comparing, setComparing] = useState(false);
  const length = shadowLength(angle);
  const difference = length - referenceLength;
  const comparison = angle === referenceAngle
    ? 'The shadows are the same length.'
    : `The ${angle}° shadow is ${Math.abs(difference).toFixed(2)} m ${difference > 0 ? 'longer' : 'shorter'} than at 45°.`;
  const [choice, setChoice] = useState<ChoiceId | null>(null);
  const [checked, setChecked] = useState<ChoiceId | null>(null);
  const result = choices.find(item => item.id === checked);
  return (
    <div className="advis-learn">
      <a className="advis-learn__skip" href="#advis-learn-main">Skip to lesson</a>
      <header className="advis-learn__header advis-learn__wrap">
        <a className="advis-learn__brand" href={homeHref} aria-label="ADVIS Home">
          <Wordmark className="advis-learn__wordmark" />
          <small aria-hidden="true">LEARN</small>
        </a>
        <nav aria-label="ADVIS destinations">
          <a href={homeHref}>Home</a>
          <a href={workstationHref}>Spatial Workstation</a>
          {juniorHref && <a href={juniorHref}>Junior</a>}
        </nav>
      </header>
      <main className="advis-learn__wrap advis-learn__workspace" id="advis-learn-main" tabIndex={-1}>
        <div className="advis-learn__main-column">
          <div className="advis-learn__intro">
            <p className="advis-learn__label">GUIDED LESSON / PHYSICS</p>
            <h1>Why do shadows change?</h1>
            <p>A low sun makes a long shadow. Use a simple model to see why.</p>
            <nav className="advis-learn__shortcuts" aria-label="Lesson activities">
              <a href="#advis-learn-observe"><span aria-hidden="true">01</span> Explore shadows</a>
              <a href="#advis-learn-budget"><span aria-hidden="true">02</span> Jump to budgeting practice</a>
            </nav>
          </div>
          <section className="advis-learn__card" aria-labelledby="advis-learn-observe">
            <div className="advis-learn__card-heading">
              <p className="advis-learn__label">01 / EXPLORE</p>
              <h2 id="advis-learn-observe" tabIndex={-1}>Move the light</h2>
              <p>Keep the pole still and change the height of the light in the sky. Notice where the dashed ray meets the ground.</p>
            </div>
            <figure className="advis-learn__model">
              <ShadowDiagram angle={angle} />
              <figcaption aria-live="polite" aria-atomic="true">
                <span>Light angle <strong>{angle}°</strong></span>
                <span>Shadow length <strong>{length.toFixed(2)} m</strong></span>
              </figcaption>
            </figure>
            <fieldset className="advis-learn__angles">
              <legend>Light angle above ground</legend>
              <div>
                {lightAngles.map(value => (
                  <label key={value}>
                    <input type="radio" name="advis-shadow-angle" checked={angle === value} onChange={() => setAngle(value)} />
                    <span>{value}°</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <button type="button" className="advis-learn__compare-toggle"
              aria-expanded={comparing} aria-controls="advis-shadow-comparison" onClick={() => setComparing(value => !value)}>
              Compare with 45° <span aria-hidden="true">{comparing ? '−' : '+'}</span>
            </button>
            <div id="advis-shadow-comparison" className="advis-learn__comparison" hidden={!comparing}>
              <div className="advis-learn__comparison-bars">
                {[{ label: `Your setting · ${angle}°`, metres: length, kind: 'current' },
                  { label: 'Reference · 45°', metres: referenceLength, kind: 'reference' }].map(row => (
                  <div className="advis-learn__comparison-row" key={row.kind}>
                    <span>{row.label}</span><strong>{row.metres.toFixed(2)} m</strong>
                    <div className="advis-learn__comparison-track" aria-hidden="true">
                      <span data-shadow-bar={row.kind} style={{ width: `${row.metres / comparisonScale * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <p>{comparison}</p>
            </div>
          </section>
          <section className="advis-learn__card" aria-labelledby="advis-learn-check">
            <div className="advis-learn__card-heading">
              <p className="advis-learn__label">02 / CHECK YOUR UNDERSTANDING</p>
              <h2 id="advis-learn-check">Try a new example</h2>
              <p>Two equal-height posts stand on flat ground. At one post the Sun is low in the sky; at the other it is high. Which post casts a longer shadow?</p>
            </div>
            <form onSubmit={event => { event.preventDefault(); if (choice) setChecked(choice); }}>
              <fieldset className="advis-learn__options">
                <legend>Choose one answer</legend>
                {choices.map(item => (
                  <label key={item.id}>
                    <input type="radio" name="advis-shadow-practice" checked={choice === item.id} required onChange={() => { setChoice(item.id); setChecked(null); }} />
                    <span>{item.label}</span>
                  </label>
                ))}
              </fieldset>
              <div className="advis-learn__check-actions">
                <button type="submit">Check answer</button>
                {result && <button type="button" className="advis-learn__reset" onClick={event => {
                  const form = event.currentTarget.form;
                  setChoice(null);
                  setChecked(null);
                  form?.querySelector<HTMLInputElement>('input')?.focus();
                }}>Reset answer</button>}
              </div>
              <div className="advis-learn__feedback" role="status" aria-live="polite" aria-atomic="true">
                {result ? <p>{result.explanation}</p> : null}
              </div>
            </form>
          </section>
          <BudgetPractice />
        </div>
        <aside className="advis-learn__aside" aria-label="Lesson context">
          <details>
            <summary>Lesson notes</summary>
            <p>The ground is flat and the pole is upright. The light rays are treated as parallel, as sunlight is in a small area. Nearby lamps may give a different result.</p>
            <p><strong>Worked example:</strong> For horizontal ground, shadow length = pole height ÷ tan(light angle). At 45°, the tangent is 1, so the shadow and the pole have the same length.</p>
          </details>
          <div className="advis-learn__note">
            <p className="advis-learn__label">GROUNDED EXAMPLE</p>
            <p>This is an authored lesson, not a generated answer. Your choices are not saved or sent to a tutor.</p>
          </div>
        </aside>
      </main>
    </div>
  );
}
