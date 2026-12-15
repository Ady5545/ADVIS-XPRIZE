import React, { useState } from 'react';
import './welcome.css';

type Direction = 'workstation' | 'junior';

const paths = [
  { direction: 'workstation', index: '01', name: 'Science Workstation', description: 'Investigate scientific questions, run simulations, and explore 3D models.' },
  { direction: 'junior', index: '02', name: 'ADVIS Junior', description: 'Play, count, and discover through stories and small challenges.' },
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
        <circle cx="344" cy="115" r="4" fill="#b6f6ff"/>
        <path d="M67 204h-9m4.5-4.5v9M302 64h-13m6.5-6.5v13" stroke="#8ed7f8" strokeWidth="1.5"/>
      </g>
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
      <g stroke="#5796bf" fill="none" opacity=".75">
        <path d="M156 305h88m-71 7h54m-41 7h28"/><path d="m117 301 5 5-5 5m166-10-5 5 5 5"/>
      </g>
    </svg>
  );
}

export default function Welcome({ workstationHref, juniorHref }: { workstationHref: string; juniorHref: string }) {
  const [hovered, setHovered] = useState<Direction | null>(null);
  const [focused, setFocused] = useState<Direction | null>(null);
  const reactTo = focused ?? hovered;
  return (
    <main className="qw-shell" data-direction={reactTo ?? undefined}>
      <div className="qw-frame">
        <header className="qw-mast">
          <span className="qw-brand"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M12 2.5 20.5 7.5v9L12 21.5l-8.5-5v-9Z" stroke="currentColor"/><path d="M4 8l8 4.5L20 8m-8 4.5v8.4" stroke="currentColor"/></svg> ADVIS <small>NCSC</small></span>
          <span className="qw-mast-caption">Explore · Experiment · Learn</span>
        </header>
        <div className="qw-main">
          <section className="qw-greeting" aria-labelledby="qw-title">
            <p className="qw-kicker">A welcome from Quark</p>
            <h1 id="qw-title">Welcome to ADVIS.<br/><span>What are we exploring today?</span></h1>
            <p className="qw-intro">A science lab for big questions. A Junior world for curious beginners.</p>
          </section>
          <figure className="qw-character">
            <Quark />
            <figcaption><span/> QUARK <i/> <span className="qw-role">YOUR SCIENCE GUIDE</span></figcaption>
          </figure>
          <nav className="qw-paths" aria-label="Choose an ADVIS workspace">
            {paths.map(({ direction, index, name, description }) => (
              <a key={direction} className={'qw-path qw-' + direction} href={direction === 'junior' ? juniorHref : workstationHref}
                onPointerEnter={event => { if (event.pointerType !== 'touch') setHovered(direction); }}
                onPointerLeave={() => setHovered(null)} onFocus={() => setFocused(direction)} onBlur={() => setFocused(null)}>
                <span className="qw-card-label">{index}<span>{direction === 'junior' ? 'PLAY & LEARN' : 'MODEL & SIMULATE'}</span></span>
                <span className="qw-card-name">{name}</span>
                <span className="qw-card-description">{description}</span>
                <svg className="qw-arrow" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 12h13m-5-5 5 5-5 5"/></svg>
              </a>
            ))}
          </nav>
        </div>
      </div>
    </main>
  );
}
