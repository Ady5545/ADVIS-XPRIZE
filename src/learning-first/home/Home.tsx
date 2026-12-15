import { Guide } from '../../brand/Guide';
import React from 'react';
import './home.css';

type HomeProps = {
  learnHref: string;
  workstationHref: string;
  juniorHref?: string;
};

function LightPlate() {
  return (
    <svg className="advis-home__diagram" viewBox="0 0 520 300" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="advis-home-grid" width="26" height="26" patternUnits="userSpaceOnUse">
          <path d="M26 0H0V26" fill="none" stroke="#e4ded5" />
        </pattern>
        <pattern id="advis-home-shadow" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <path d="M0 0V7" stroke="#9e3652" strokeWidth="2" />
        </pattern>
      </defs>
      <rect width="520" height="300" fill="url(#advis-home-grid)" />
      <circle cx="110" cy="65" r="29" fill="#f2dce0" stroke="#ac123d" />
      <path d="M110 49v32M94 65h32" stroke="#ac123d" />
      <path d="M132 84l266 151M143 47l265 151M91 92l143 81" stroke="#b25b71" strokeDasharray="5 8" fill="none" />
      <path d="M34 235H478" stroke="#242129" strokeWidth="2" />
      <path d="M254 235v-67h26v67" fill="#292531" />
      <path d="M280 235h119v11H280z" fill="url(#advis-home-shadow)" />
      <path d="M280 258v7m0-4h119m0-3v7" fill="none" stroke="#973253" />
      <circle cx="399" cy="235" r="4" fill="#ac123d" />
      <g fill="#574b54" fontSize="12" fontFamily="ui-monospace, monospace">
        <text x="38" y="28">01 / LIGHT STUDY</text>
        <text x="372" y="28">NOT TO SCALE</text>
        <text x="298" y="281">SHADOW LENGTH</text>
      </g>
    </svg>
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
        <div className="advis-home__brand" aria-label="ADVIS">
          <span className="advis-home__mark" aria-hidden="true">A</span>
          <span>ADVIS</span>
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
            <p className="advis-home__eyebrow"><Guide variant="advis" mood="welcome" className="desk-guide" /> THE ADVIS LEARNING DESK</p>
            <h1 id="advis-home-title">From a question<br />to <em>understanding.</em></h1>
            <p>Start with a guided lesson. Change one thing, see what happens, and check what you learned. Open the Spatial Workstation when you need a specialist tool.</p>
            <a className="advis-home__cta" href={learnHref}>Start learning <ForwardArrow /></a>
          </div>
          <figure className="advis-home__plate">
            <LightPlate />
            <figcaption>
              <span><strong>Why do shadows change?</strong><small>Guided physics example</small></span>
              <span className="advis-home__plate-index" aria-hidden="true">FIG. 01</span>
            </figcaption>
          </figure>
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
          {juniorHref && <div><strong>ADVIS Junior</strong><p>Find the separate Grade 1 learning space and teacher tools.</p><a href={juniorHref}>Open ADVIS Junior <ForwardArrow /></a></div>}
        </section>
      </main>
      <footer className="advis-home__footer advis-home__wrap"><span>ADVIS · Created by Aadyant Bansal</span><span>Guided lessons do not send a prompt to an AI service.</span></footer>
    </div>
  );
}
