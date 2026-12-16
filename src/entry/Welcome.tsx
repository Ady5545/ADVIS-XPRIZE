import React, { useState } from 'react';
import Wordmark from '../brand/Wordmark';
import './welcome.css';

type Direction = 'workstation' | 'junior';

const paths = [
  { direction: 'workstation', label: 'The science lab', name: 'Science Workstation', description: 'Simulate and inspect 3D models.', action: 'Enter the lab' },
  { direction: 'junior', label: 'The playground', name: 'ADVIS Junior', description: 'Explore maths and stories through play.', action: 'Start exploring' },
] as const;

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

function PortalArt({ direction }: { direction: Direction }) {
  return (
    <svg className="qw-portal-art" viewBox="0 0 210 146" fill="none" aria-hidden="true" focusable="false">
      {direction === 'workstation' ? <>
        <path d="M17 117h176M31 126h148M50 135h110M24 125l62-32m-41 37 58-35m-33 40 53-38m-29 42 47-40m-23 40 38-39m-14 35 29-31m-6 24 19-24" stroke="currentColor" opacity=".27"/>
        <g stroke="currentColor" strokeLinejoin="round">
          <path d="M58 60l43-25 43 25-43 26Z" fill="#123b55" strokeWidth="1.3"/>
          <path d="M58 60v27l43 26 43-26V60m-43 26v27" fill="#15334a"/>
          <path className="qw-art-piece" d="M66 34l35-20 35 20-35 21Z M66 34v7l35 21 35-21v-7m-35 21v7" fill="#2d6a87" strokeWidth="1.4"/>
          <path d="M43 47V35h13m102 49v17h-15M43 87v14h13m102-54V35h-13" opacity=".66"/>
          <path d="M169 35v64m-5-64h10m-10 64h10m-8-42h7m-7 20h7" opacity=".56"/>
        </g>
      </> : <>
        <path d="M23 119c31 17 127 23 163-6M34 110c27 19 111 22 152 0" stroke="currentColor" opacity=".22"/>
        <path d="M52 70q27-10 53 9 25-19 53-9v37q-28-4-53 11-27-14-53-11Z" fill="#593c35" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
        <path d="M105 80v38m-44-36q21-3 36 7m-36 3q21-2 36 6m16-9q14-10 35-7m-35 16q17-8 35-6" stroke="currentColor" opacity=".76" strokeLinecap="round"/>
        <path className="qw-art-piece" d="m104 19 5 14 14 5-14 5-5 14-5-14-14-5 14-5Z" fill="currentColor"/>
        <path d="m144 31 3 7 7 3-7 3-3 7-3-7-7-3 7-3Zm-76 4 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z" fill="currentColor" opacity=".66"/>
        <circle cx="167" cy="60" r="2.5" fill="currentColor"/><circle cx="51" cy="56" r="2.5" fill="currentColor" opacity=".73"/>
      </>}
    </svg>
  );
}

export default function Welcome({ homeHref, workstationHref, juniorHref }: { homeHref: string; workstationHref: string; juniorHref: string }) {
  const [hovered, setHovered] = useState<Direction | null>(null);
  const [focused, setFocused] = useState<Direction | null>(null);
  const [paused, setPaused] = useState(false);

  return (
    <main className="qw-shell" data-direction={focused ?? hovered ?? undefined} data-paused={paused || undefined}>
      <div className="qw-frame">
        <header className="qw-mast">
          <Wordmark />
          <div className="qw-mast-actions">
            <span className="qw-mast-caption">Explore · Experiment · Learn</span>
            <a className="qw-home-link" href={homeHref}>Home</a>
          </div>
        </header>
        <div className="qw-main">
          <section className="qw-greeting" aria-labelledby="qw-title">
            <p className="qw-kicker">A welcome from Quark</p>
            <h1 id="qw-title">Welcome to ADVIS.<br/><span>What are we exploring today?</span></h1>
            <p className="qw-intro">Two worlds. Pick where you’d like to start.</p>
          </section>
          <figure className="qw-character">
            <Quark />
            <figcaption><span/> Quark <i/> <span className="qw-role">Your science guide</span></figcaption>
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
                  <span className="qw-action" aria-hidden="true">{action}
                    <svg className="qw-arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M5 12h13m-5-5 5 5-5 5"/></svg>
                  </span>
                </div>
                <div className="qw-portal-tile" aria-hidden="true"><PortalArt direction={direction} /></div>
              </a>
            ))}
          </nav>
        </div>
        <footer className="qw-footer">
          <button className="qw-pause" type="button" onClick={() => setPaused(value => !value)}>
            {paused ? 'Resume motion' : 'Pause motion'}
          </button>
        </footer>
      </div>
    </main>
  );
}
