import React, { useState } from 'react';
import Wordmark from '../brand/Wordmark';
import './welcome.css';

type Direction = 'workstation' | 'junior';

const paths = [
  { direction: 'workstation', label: '01 / Model room', name: 'Science Workstation', description: 'Take a 3D model apart. See how it works.', action: 'Enter the lab' },
  { direction: 'junior', label: '02 / Play room', name: 'ADVIS Junior', description: 'Count, match, and tell stories with Quark.', action: 'Start exploring' },
] as const;

function Arrow({ size = 18 }: { size?: number }) {
  return <svg className="qw-arrow" aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 12h15m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

function Quark() {
  return (
    <svg className="qw-quark" viewBox="0 0 400 344" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="qw-halo"><stop stopColor="#298ee2" stopOpacity=".28"/><stop offset="1" stopColor="#235ca0" stopOpacity="0"/></radialGradient>
        <linearGradient id="qw-metal" x2=".8" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#d7faff"/><stop offset=".23" stopColor="#6cb6df"/><stop offset=".51" stopColor="#294a68"/><stop offset="1" stopColor="#101c34"/></linearGradient>
        <linearGradient id="qw-face" x2=".4" y2="1"><stop stopColor="#1c4863"/><stop offset=".5" stopColor="#0b2338"/><stop offset="1" stopColor="#050f25"/></linearGradient>
        <linearGradient id="qw-trim" x2="1" y2="1"><stop stopColor="#71e9f8"/><stop offset="1" stopColor="#2654a0" stopOpacity=".32"/></linearGradient>
      </defs>
      <circle cx="202" cy="163" r="167" fill="url(#qw-halo)" />
      <g className="qw-field" fill="none">
        <path d="M200 18v20m0 234v18M48 153h21m264 0h19M98 51l12 12m177 182 12 12m-201 0 12-12M291 63l12-12" stroke="#76c5e6" opacity=".57"/>
        <circle cx="200" cy="153" r="127" stroke="#6ab6dd" strokeOpacity=".24" strokeDasharray="2 7"/>
        <path d="M73 153a127 127 0 0 1 139-126m115 126a127 127 0 0 1-140 126" stroke="url(#qw-trim)" strokeWidth="1.5"/>
        <path d="M43 95h24l13 11M355 221h-29l-12-10" stroke="#5ca0c4" strokeOpacity=".72"/>
        <path d="M22 153h18m316 0h22M200 3v9m0 289v11" stroke="#427294"/>
      </g>
      <g className="qw-orbit" fill="none">
        <ellipse cx="200" cy="159" rx="161" ry="56" transform="rotate(-17 200 159)" stroke="#84e8ff" strokeOpacity=".48"/>
        <ellipse cx="200" cy="159" rx="150" ry="45" transform="rotate(24 200 159)" stroke="#78b5ef" strokeOpacity=".27" strokeDasharray="6 9"/>
        <path className="qw-spark" d="m344 105 2.6 7.4 7.4 2.6-7.4 2.6-2.6 7.4-2.6-7.4-7.4-2.6 7.4-2.6Z"/>
        <path d="M67 204h-9m4.5-4.5v9M302 64h-13m6.5-6.5v13" stroke="#8ed7f8" strokeWidth="1.5"/>
      </g>
      <g className="qw-dock">
        <g className="qw-float">
        <g className="qw-body">
          <path d="M124 129 105 139v43l22 10m147-63 20 10v43l-23 10" fill="#183e60" stroke="#76b9e2" strokeWidth="2"/>
          <path d="M137 100 161 86h78l26 14 17 38-2 48-20 28-25 12h-70l-24-12-22-28-2-48Z" fill="url(#qw-metal)" stroke="#97d8f1" strokeWidth="1.5"/>
          <path d="m137 129 14-17h98l15 17 3 45-13 24-21 9h-67l-20-9-13-24Z" fill="url(#qw-face)" stroke="#9cd7f1" strokeWidth="1.5"/>
          <path d="M145 136q5-14 21-14h71q14 2 18 11" fill="none" stroke="#aceeff" strokeOpacity=".41" strokeWidth="2" strokeLinecap="round"/>
          <path d="M145 188q9 13 24 13h62q17 0 25-13" fill="none" stroke="#4782a7" strokeOpacity=".65"/>
          <path d="M177 93h46m-43 126h40m-103-70v23m165-23v23" fill="none" stroke="#a0f6ff" strokeWidth="2" strokeLinecap="round" opacity=".7"/>
          <g className="qw-eyes" fill="#9af6ff">
            <rect x="166" y="144" width="13" height="26" rx="6.5"/>
            <rect x="221" y="144" width="13" height="26" rx="6.5"/>
            <path d="M191 178q9 8 18 0" stroke="#9af6ff" strokeWidth="2.8" fill="none" strokeLinecap="round"/>
          </g>
          <path d="M193 234h14l-7 7Z" fill="#83e8f8" opacity=".72"/>
        </g>
        </g>
      </g>
      <g stroke="#5796bf" fill="none" opacity=".75">
        <path d="M156 305h88m-71 7h54m-41 7h28"/><path d="m117 301 5 5-5 5m166-10-5 5 5 5"/>
      </g>
    </svg>
  );
}

// Two original field illustrations: exploded optical lens and counting garden.
function PortalArt({ direction }: { direction: Direction }) {
  return (
    <svg className="qw-portal-art" viewBox="0 0 176 122" fill="none" aria-hidden="true" focusable="false">
      {direction === 'workstation' ? <>
        <path d="M10 103h147M18 111h133M34 87l81 28M38 75l113 37m-21-32-96 31m68-36-89 28" stroke="#89d1db" opacity=".25"/>
        <path d="M47 21v-8h13m69 69v10h-11M22 73v7h8m118-53v-8h-11" stroke="#b7e6e3" opacity=".7"/>
        <g transform="rotate(-24 89 57)" strokeLinejoin="round">
          <path d="M80 15v94" stroke="#f2aa75" strokeDasharray="3 4"/>
          <g stroke="#84cbd2" fill="#1a444c">
            <path d="M48 74c0-6 14-11 32-11s32 5 32 11v11c0 6-14 11-32 11s-32-5-32-11Z"/>
            <ellipse cx="80" cy="74" rx="32" ry="11" fill="#38707a"/><ellipse cx="80" cy="74" rx="19" ry="5" fill="#132e39"/>
            <path d="M51 81c5 5 18 8 28 8m7-1 10-1"/>
          </g>
          <g className="qw-art-piece" stroke="#9ee1e1" fill="#448a93">
            <path d="M53 45c0-5 12-9 27-9s27 4 27 9v8c0 5-12 9-27 9s-27-4-27-9Z"/>
            <ellipse cx="80" cy="45" rx="27" ry="9" fill="#65a7ac"/>
            <ellipse cx="80" cy="45" rx="17" ry="5" fill="#183f4d"/>
            <path d="M58 51v5m6-3v6m6-5v6m25-7v5m6-7v5"/>
          </g>
          <g className="qw-art-cap" fill="#d9ebe0" stroke="#e1fbf1"><path d="M59 23c0-5 9-10 21-12 12 2 21 7 21 12-2 8-38 8-42 0Z"/><ellipse cx="80" cy="23" rx="21" ry="6" fill="#7caeab"/></g>
        </g>
      </> : <>
        <path d="M10 97q32-14 58 0t47-2 48-5" stroke="#59826f" strokeWidth="2.5" strokeLinecap="round"/>
        <g stroke="#475f64" strokeWidth="2.1" strokeLinejoin="round">
          <path d="m28 78 24-10 20 10-23 11Z" fill="#a5dbb9"/><path d="m28 78 21 11v20l-21-11Z" fill="#6db498"/><path d="m49 89 23-11v20l-23 11Z" fill="#abdcc3"/>
          <path d="m61 65 29-12 24 12-29 12Z" fill="#ffc998"/><path d="m61 65 24 12v27L61 93Z" fill="#edab7a"/><path d="m85 77 29-12v27l-29 12Z" fill="#ffd2ac"/>
          <g className="qw-art-piece"><path d="m87 25 29 8-13 29-27-9Z" fill="#b6a5d9"/><path d="m87 25 5-5 28 8-4 5Z" fill="#e2d4f2"/><path d="m116 33 4-5-12 28-5 6Z" fill="#997fbc"/></g>
          <path d="M123 89c0-11 7-18 15-18s14 7 14 18Z" fill="#f3c756"/>
        </g>
        <g fill="none" stroke="#517175" strokeWidth="2.3" strokeLinecap="round"><path d="M48 43v10m-5-5h10M132 33v7m-3.5-3.5h7"/><path d="m72 31-4-5m-3 10-5-1"/></g>
        <g fill="#c97e6c"><circle cx="37" cy="64" r="3"/><circle cx="139" cy="57" r="3"/></g>
      </>}
    </svg>
  );
}

const contour = 'M-49 171C-4 107 119 82 188 28 254-23 327-48 420-15c101 35 66 106 15 159-52 53-126 41-154 119-21 58 50 88 5 142-44 53-160 44-244-8C-37 348-97 244-49 171Z';

function AtlasChart() {
  return (
    <svg className="qw-atlas-chart" viewBox="0 0 900 640" fill="none" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <g stroke="currentColor" strokeWidth="1.15" opacity=".53">
        {[0, 1, 2, 3, 4, 5, 6].map(i => (
          <path key={i} d={contour} transform={`translate(${140 + i * 21} ${12 + i * 20}) scale(${1.2 - i * .13} ${.96 - i * .105})`}/>
        ))}
        {[0, 1, 2, 3, 4, 5, 6].map(i => (
          <path key={i} d={contour} transform={`translate(${922 - i * 25} ${615 - i * 18}) rotate(173) scale(${1.37 - i * .13} ${1.1 - i * .10})`}/>
        ))}
      </g>
      <path className="qw-atlas-route" d="M440 247C575 274 500 322 426 357s-43 81 32 102" strokeWidth="2"/>
      <circle className="qw-atlas-point qw-atlas-point-west" cx="440" cy="247" r="8"/>
      <circle className="qw-atlas-point qw-atlas-point-east" cx="458" cy="459" r="8"/>
    </svg>
  );
}

export default function Welcome({ homeHref, workstationHref, juniorHref }: { homeHref: string; workstationHref: string; juniorHref: string }) {
  const [hovered, setHovered] = useState<Direction | null>(null);
  const [focused, setFocused] = useState<Direction | null>(null);
  const [paused, setPaused] = useState(false);
  const [entrySettled, setEntrySettled] = useState(false);

  function toggleMotion() {
    if (!paused) setEntrySettled(true);
    setPaused(value => !value);
  }

  return (
    <main className="qw-shell" data-direction={focused ?? hovered ?? undefined} data-paused={paused || undefined} data-entry-settled={entrySettled || undefined}>
      <div className="qw-frame">
        <header className="qw-mast">
          <Wordmark />
          <span className="qw-mast-caption" aria-hidden="true">Science observatory</span>
        </header>
        <div className="qw-main">
          <section className="qw-greeting" aria-labelledby="qw-title">
            <p className="qw-kicker"><span aria-hidden="true"/> A welcome from Quark</p>
            <h1 id="qw-title"><span className="qw-sr">Welcome to ADVIS. </span><span className="qw-title-line">Where does</span>{' '}<span className="qw-title-line">curiosity</span>{' '}<span className="qw-title-line qw-heading-accent">lead?</span></h1>
            <p className="qw-intro">Step inside a working model, or play through a story. Pick a door. I’ll meet you there.</p>
          </section>
          <div className="qw-atlas">
            <AtlasChart/>
            <figure className="qw-character">
              <div className="qw-orb-window"><Quark/></div>
              <figcaption><b>Quark</b><span aria-hidden="true"> / </span><span className="qw-role">Your science guide</span></figcaption>
            </figure>
            <nav className="qw-paths" aria-label="Choose an ADVIS workspace">
              {paths.map(({ direction, label, name, description, action }) => (
                <a key={direction} className={'qw-path qw-' + direction} href={direction === 'junior' ? juniorHref : workstationHref}
                  aria-labelledby={'qw-title-' + direction} aria-describedby={'qw-desc-' + direction}
                  onPointerEnter={event => { if (event.pointerType !== 'touch') setHovered(direction); }}
                  onPointerLeave={() => setHovered(null)} onFocus={() => setFocused(direction)} onBlur={() => setFocused(null)}>
                  <div className="qw-card-copy">
                    <span className="qw-card-label">{label}</span>
                    <span className="qw-card-name" id={'qw-title-' + direction}>{name}</span>
                    <span className="qw-card-description" id={'qw-desc-' + direction}>{description}</span>
                    <span className="qw-action" aria-hidden="true">{action} <Arrow size={15}/></span>
                  </div>
                  <div className="qw-portal-tile" aria-hidden="true"><PortalArt direction={direction}/></div>
                </a>
              ))}
            </nav>
          </div>
        </div>
        <a className="qw-home-link" href={homeHref}>Home <Arrow size={14}/></a>
        <footer className="qw-footer">
          <span aria-hidden="true"><i/> ADVIS Observatory</span>
          <button className="qw-pause" type="button" onClick={toggleMotion}>
            <svg aria-hidden="true" width="13" height="13" viewBox="0 0 12 12" fill="currentColor">{paused ? <path d="m3 1 7 5-7 5Z"/> : <path d="M2 1h2v10H2zm6 0h2v10H8z"/>}</svg> {paused ? 'Resume motion' : 'Pause motion'}
          </button>
        </footer>
      </div>
    </main>
  );
}
