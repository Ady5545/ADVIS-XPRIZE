import { QuarkArtwork } from '../../brand/QuarkArtwork';
import Wordmark from '../../brand/Wordmark';
import React, { useState } from 'react';
import './home.css';

type HomeProps = {
  learnHref: string;
  workstationHref: string;
  juniorHref?: string;
};

const sunPositions = [
  { label: 'Low sun', angle: 25, explanation: 'A lower sun casts a longer shadow.' },
  { label: 'High sun', angle: 55, explanation: 'A higher sun casts a shorter shadow.' },
] as const;

function LightPlate() {
  const [position, setPosition] = useState<0 | 1>(0);
  const { angle, explanation } = sunPositions[position];
  const ground = 207;
  const rodX = 251;
  const rodHeight = 66;
  const slope = Math.tan(angle * Math.PI / 180);
  const shadowToRod = 1 / slope;
  const shadowTip = rodX + rodHeight * shadowToRod;
  const sunX = 188;
  const sunY = ground - (shadowTip - sunX) * slope;

  return (
    <figure className="advis-home__plate">
      <div className="advis-home__plate-heading">
        <span className="advis-home__plate-index">FIELD NOTE 01 · LIGHT</span>
        <strong>Why do shadows change?</strong>
      </div>
      <svg className="advis-home__diagram" viewBox="0 0 480 245" aria-hidden="true" focusable="false">
        <defs>
          <pattern id="advis-home-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="#ded3c9" />
          </pattern>
          <pattern id="advis-home-shadow" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0V5" stroke="#9e3652" strokeWidth="1.4" />
          </pattern>
        </defs>
        <rect width="480" height="245" fill="#f8eee6" />
        <rect width="480" height="245" fill="url(#advis-home-grid)" />
        <path d={`M${sunX} ${sunY}L${shadowTip} ${ground}`} stroke="#9b3d56" strokeDasharray="6 5" />
        <g transform={`translate(${sunX} ${sunY})`}>
          <circle r="23" fill="#f4d19c" stroke="#905023" strokeWidth="1.5" />
          <circle r="14" fill="none" stroke="#905023" strokeDasharray="1 4" />
        </g>
        <path d={`M26 ${ground}H454`} stroke="#30212a" strokeWidth="1.5" />
        <path d={`M${rodX} ${ground}v-${rodHeight}`} stroke="#30212a" strokeWidth="5" />
        <circle cx={rodX} cy={ground - rodHeight} r="3" fill="#842445" />
        <rect x={rodX} y={ground + 1} width={shadowTip - rodX} height="9" fill="url(#advis-home-shadow)" data-testid="home-shadow-span" />
        <path d={`M${rodX} 224v7m0-3H${shadowTip}m0-4v7`} stroke="#842445" fill="none" />
        <g fill="#57424b" fontSize="12" fontFamily="ui-monospace, monospace">
          <text x="261" y="153">ROD</text>
          <text x="36" y="195">GROUND</text>
        </g>
      </svg>
      <figcaption>
        <div className="advis-home__sun-controls" role="group" aria-label="Sun position">
          {sunPositions.map(({ label }, index) => (
            <button type="button" key={label} aria-pressed={index === position} onClick={() => setPosition(index === 0 ? 0 : 1)}>{label}</button>
          ))}
        </div>
        <div className="advis-home__light-result" role="status" aria-atomic="true">
          <div className="advis-home__readings">
            <div><span>Sun angle</span><strong>{angle}°</strong></div>
            <div><span>Shadow length</span><strong>{shadowToRod.toFixed(2)}× <small>rod height</small></strong></div>
          </div>
          <p>{explanation}</p>
        </div>
      </figcaption>
    </figure>
  );
}

function ForwardArrow() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true" focusable="false" fill="none">
      <path d="M2.5 8h10.7M8.2 3.2 13 8l-4.8 4.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Home({ learnHref, workstationHref, juniorHref }: HomeProps) {
  return (
    <div className="advis-home">
      <a className="advis-home__skip" href="#advis-home-main">Skip to content</a>
      <header className="advis-home__bar advis-home__wrap">
        <div className="advis-home__brand">
          <Wordmark className="advis-home__wordmark" />
          <span>Learning Desk</span>
        </div>
        <nav aria-label="ADVIS destinations">
          <a href="#advis-home-method">How it works</a>
          <a href={workstationHref}>Spatial Workstation</a>
          {juniorHref && <a href={juniorHref}>Junior</a>}
        </nav>
      </header>
      <main id="advis-home-main" tabIndex={-1}>
        <section className="advis-home__hero advis-home__wrap" aria-labelledby="advis-home-title">
          <div className="advis-home__copy">
            <p className="advis-home__eyebrow"><QuarkArtwork className="desk-guide" /> THE ADVIS LEARNING DESK</p>
            <h1 id="advis-home-title">From a question<br />to <em>understanding.</em></h1>
            <p>Start with a guided lesson. Change one thing, see what happens, and check what you learned. Open the Spatial Workstation when you need a specialist tool.</p>
            <a className="advis-home__cta" href={learnHref}>Start learning <ForwardArrow /></a>
          </div>
          <LightPlate />
        </section>
        <section className="advis-home__method advis-home__wrap" id="advis-home-method" aria-labelledby="advis-home-method-title">
          <p className="advis-home__eyebrow">THE LEARNING LOOP</p>
          <h2 id="advis-home-method-title">See it. Try it. Explain it.</h2>
          <ol>
            <li><span>01 / READ</span><strong>Start with one idea</strong><p>Use a short, authored lesson with a concrete example.</p></li>
            <li><span>02 / TRY</span><strong>Change one thing</strong><p>Use a small model to see how one variable affects another.</p></li>
            <li><span>03 / CHECK</span><strong>Test your explanation</strong><p>Answer a practice question and see the reasoning, not just a score.</p></li>
          </ol>
        </section>
        <section className="advis-home__more advis-home__wrap" aria-label="Other ways to use ADVIS">
          <div><strong>Spatial Workstation</strong><p>Open the existing modelling, simulation and scientific tools.</p><a href={workstationHref}>Open Spatial Workstation <ForwardArrow /></a></div>
          {juniorHref && <div><strong>ADVIS Junior</strong><p>Explore five learning worlds for Classes 1–5, with teacher tools.</p><a href={juniorHref}>Open ADVIS Junior <ForwardArrow /></a></div>}
        </section>
      </main>
      <footer className="advis-home__footer advis-home__wrap"><span>ADVIS · Created by Aadyant Bansal</span><span>Guided lessons do not send a prompt to an AI service.</span></footer>
    </div>
  );
}
