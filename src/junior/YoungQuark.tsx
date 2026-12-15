import React, { useId } from 'react';
import type { GuideMood } from '../brand/Guide';

const poses = {
  welcome: { tilt: -5, arms: 'M87 125q-23 3-31 19M151 126q23 2 30-20', eyes: 0 },
  ask: { tilt: 7, arms: 'M87 127q-18 7-23 19M151 127q18 4 25-13', eyes: 2 },
  hint: { tilt: -6, arms: 'M87 128q-19 8-25 16M151 128q23-4 24-24', eyes: 3 },
  retry: { tilt: 3, arms: 'M87 127q-21 8-31-4M151 127q22 8 31-4', eyes: 0 },
  explain: { tilt: -2, arms: 'M87 128q-23 2-32-9M151 127q20 6 31 1', eyes: -2 },
  finish: { tilt: -4, arms: 'M87 124q-26-3-36-25M151 124q27-4 36-26', eyes: 0 },
} satisfies Record<GuideMood, { tilt: number; arms: string; eyes: number }>;

/** Quark's visor, temples and orbit sit on a smaller, rounded robot body in Junior. */
export function YoungQuark({ mood = 'welcome', compact = false }: { mood?: GuideMood; compact?: boolean }) {
  const id = useId();
  const paint = id + '-paint';
  const glass = id + '-glass';
  const { tilt, arms, eyes } = poses[mood];
  const happy = mood === 'finish';
  return (
    <svg className="jr-mascot jr-young-quark" data-mascot="quark" data-mood={mood} viewBox={compact ? "45 29 150 112" : "0 0 240 184"} fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={paint} x2="-.16" y2="1">
          <stop stopColor="#f8fdff"/><stop offset=".43" stopColor="#bde9f6"/><stop offset="1" stopColor="#bfb9ec"/>
        </linearGradient>
        <linearGradient id={glass} x2=".24" y2="1">
          <stop stopColor="#385d83"/><stop offset=".49" stopColor="#243e65"/><stop offset="1" stopColor="#192d50"/>
        </linearGradient>
      </defs>
      {!compact && <><ellipse cx="120" cy="166" rx="42" ry="5" fill="#5a77a0" opacity=".18"/>
      <path d="M30 113c10-24 47-48 91-60 46-13 84-9 92 7" stroke="#8f7bca" strokeWidth="2.6" strokeLinecap="round"/>
      <path d="m197 37 3 7.5 7 3-7 3-3 7.5-3-7.5-7-3 7-3Z" fill="#ffaa7d"/>
      <path d="m48 64 2 5.5 5.5 2-5.5 2L48 79l-2-5.5-5.5-2 5.5-2Z" fill="#8cd9b4"/></>}
      <g transform={`rotate(${tilt} 120 110)`}>
        {!compact && <><path d={arms} fill="none" stroke="#48658c" strokeWidth="13" strokeLinecap="round"/>
        <path d={arms} fill="none" stroke="#b8dcf3" strokeWidth="7" strokeLinecap="round"/>
        <path d="M99 142h13v13q0 6-6 6h-11q-7 0-5-6l4-10q1-3 5-3Zm29 0h13q4 0 5 3l4 10q2 6-5 6h-11q-6 0-6-6Z" stroke="#48658c" strokeWidth="2.5" fill="#a698df"/>
        <rect x="96" y="109" width="48" height="42" rx="14" stroke="#4d6d93" strokeWidth="2.8" fill="#c2bbee"/>
        <path d="m120 127 6 6-6 6-6-6Z" fill="#e7fcff" stroke="#638bad" strokeWidth="1.5"/></>}
        <path d="M56 71q-6 0-6 7v20q0 7 6 7h10V71Zm128 0h-10v34h10q6 0 6-7V78q0-7-6-7Z" fill="#b2b4e9" stroke="#4b6c96" strokeWidth="2.8"/>
        <path d="M82 46q7-7 16-7h44q9 0 16 7l13 13q8 8 8 19v18q0 13-10 22l-12 10q-6 5-17 5h-40q-11 0-17-5l-12-10q-10-9-10-22V78q0-11 8-19Z"
          fill={`url(#${paint})`} stroke="#48658c" strokeWidth="3" strokeLinejoin="round"/>
        <path d="M84 65q5-7 14-7h44q9 0 14 7l8 10q3 5 3 11v11q0 8-7 14l-6 5q-4 4-12 4H98q-8 0-12-4l-6-5q-7-6-7-14V86q0-6 3-11Z"
          fill={`url(#${glass})`} stroke="#f3fbff" strokeWidth="2.6"/>
        <path d="M85 77q5-10 15-10h42q8 0 13 5" stroke="#b4e9f7" strokeOpacity=".6" strokeWidth="2.4" strokeLinecap="round"/>
        <path d="M109 46h22m-25 81h28" stroke="#efffff" strokeWidth="2.2" strokeLinecap="round"/>
        <g transform={`translate(${eyes} 0)`} fill="#acfbff">
          {happy ? <path d="M95 90q5-9 10 0m30 0q5-9 10 0" fill="none" stroke="#acfbff" strokeWidth="4" strokeLinecap="round"/> :
            <><rect x="95" y="79" width="10" height="18" rx="5"/><rect x="135" y="79" width="10" height="18" rx="5"/></>}
          <path d={happy ? 'M112 101h16q-8 15-16 0Z' : 'M113 101q7 8 14 0'} fill={happy?'#acfbff':'none'} stroke="#acfbff" strokeWidth="2.2" strokeLinecap="round"/>
        </g>
        <ellipse cx="90" cy="101" rx="4" ry="2" fill="#ffaeab"/>
        <ellipse cx="150" cy="101" rx="4" ry="2" fill="#ffaeab"/>
      </g>
      {!compact && <><path d="M30 113c-8 22 49 27 103 10 43-14 73-36 80-57" stroke="#fff9fa" strokeWidth="5.4" strokeLinecap="round"/>
      <path d="M30 113c-8 22 49 27 103 10 43-14 73-36 80-57" stroke="#9479cc" strokeWidth="2.6" strokeLinecap="round"/>
      <path d="m163 106 3 6 6 3-6 3-3 6-3-6-6-3 6-3Z" fill="#ffdb9b" stroke="#8e71be" strokeWidth="1.2"/></>}
    </svg>
  );
}

export function QuarkBadge() {
  return <svg width="27" height="27" viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">
    <path d="M4 11q0-2 2-2h20q2 0 2 2v11q0 2-2 2H6q-2 0-2-2Z" fill="#c8def0" stroke="#546b8c" strokeWidth="1.5"/>
    <path d="M7 11l5-4h8l5 4v11l-4 4H11l-4-4Z" fill="#e5f1fe" stroke="#546b8c" strokeWidth="1.5" strokeLinejoin="round"/>
    <rect x="9" y="12" width="14" height="10" rx="3" fill="#2d4266"/>
    <path d="M13 15v2m6-2v2m-5 2q2 1.5 4 0" fill="none" stroke="#bdf9ff" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M2 21q8 6 28-5" fill="none" stroke="#9a78c9" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>;
}
