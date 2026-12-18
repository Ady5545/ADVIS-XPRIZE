import { useState } from 'react';
import type { BridgeVisual } from './bridges.mts';

type State = { v: BridgeVisual; lift: 0 | 1 | 2; roadShut: boolean; boatAcross: boolean; carAcross: boolean; moves: number };
const LIFT_NAME = ['Closed', 'Half', 'Full'] as const;
const CLEARANCE = [0, 4, 8] as const;
const ANGLE = [0, 26, 60] as const;
const init = (v: BridgeVisual): State => ({
  v, lift: v.startLift, roadShut: v.gateControl ? v.startRoadShut : v.startLift > 0,
  boatAcross: v.boat?.start === 'across', carAcross: v.car?.start === 'across', moves: 0,
});

export function BridgeBoard({ visual: v, interactive, revealed }: { visual: BridgeVisual; interactive: boolean; revealed: boolean }) {
  const [st, setSt] = useState<State>(() => init(v));
  if (st.v !== v) setSt(init(v));
  const live = interactive && !revealed;
  const lift: 0 | 1 | 2 = revealed ? v.bestLift : live ? st.lift : v.startLift;
  const roadShut = revealed ? v.bestRoadShut : live ? st.roadShut : (v.gateControl ? v.startRoadShut : v.startLift > 0);
  const boatAcross = revealed ? !!v.boat : live ? st.boatAcross : v.boat?.start === 'across';
  const carAcross = revealed ? !!v.car : live ? st.carAcross : v.car?.start === 'across';
  const moves = revealed ? v.bestMoves : live ? st.moves : 0;
  const done = (!v.boat || boatAcross) && (!v.car || carAcross) && (!v.closeAtEnd || lift === 0);

  const canGate = !!v.gateControl && !done && (!roadShut || lift === 0);
  const canLift = !done && lift < 2 && (!v.gateControl || roadShut);
  const canLower = !done && lift > 0;
  const canSail = !!v.boat && !done && !boatAcross && lift >= v.boat.need;
  const canDrive = !!v.car && !done && !carAcross && lift === 0 && !roadShut;
  const act = (patch: Partial<State>) => setSt(s => ({ ...s, ...patch, moves: s.moves + 1 }));
  const stepLift = (d: -1 | 1) => {
    const next = (lift + d) as 0 | 1 | 2;
    act({ lift: next, roadShut: v.gateControl ? roadShut : next > 0 });
  };

  const boatX = v.boat ? (v.boat.dir === 'right' ? (boatAcross ? 222 : 154) : (boatAcross ? 154 : 222)) : 0;
  const status = done ? `Crossed in ${moves} ${moves === 1 ? 'move' : 'moves'}!`
    : `${LIFT_NAME[lift]} (${CLEARANCE[lift]} m) · Road ${roadShut ? 'shut' : 'open'}${
        v.gateControl && !roadShut && lift === 0 && v.boat && !boatAcross ? ' · Shut road to lift'
          : v.gateControl && roadShut && lift > 0 && v.car && !carAcross && (!v.boat || boatAcross) ? ' · Lower to 0 m to open road' : ''
      } · Moves ${moves}`;
  const aria = `Drawbridge ${LIFT_NAME[lift]}, ${CLEARANCE[lift]} m clearance, road ${roadShut ? 'shut' : 'open'}.${
    v.boat ? ` ${v.boat.need === 2 ? '8 m sailboat' : '4 m tugboat'} ${boatAcross ? 'across' : 'waiting'}.` : ''
  }${v.car ? ` Car ${carAcross ? 'across' : 'waiting'}.` : ''} ${moves} moves.`;

  return (
    <section className="jr-trip jr-bridges" aria-label="Drawbridge">
      <svg viewBox="0 0 360 198" role="img" aria-label={aria} textAnchor="middle" fontWeight="800">
        <rect width="360" height="198" rx="16" fill="#e0f4ff" /><circle cx="326" cy="34" r="13" fill="#fde047" />
        <text x="180" y="17" fontSize="13" fill="#2b2050">
          {revealed ? `Complete · ${moves} ${moves === 1 ? 'move' : 'moves'}` : `${LIFT_NAME[lift]} (${CLEARANCE[lift]} m) · Road ${roadShut ? 'shut' : 'open'}`}
        </text>
        <rect x="92" y="156" width="176" height="42" fill="#38bdf8" />
        <path d="M92 156q22-5 44 0t44 0t44 0t44 0" fill="none" stroke="#0369a1" strokeWidth="2.4" />
        <rect y="126" width="108" height="72" fill="#c09369" /><rect x="252" y="126" width="108" height="72" fill="#c09369" />
        <rect y="126" width="96" height="8" fill="#86efac" /><rect x="264" y="126" width="96" height="8" fill="#86efac" />
        <rect x="94" y="118" width="16" height="80" rx="2" fill="#94a3b8" stroke="#39235e" strokeWidth="1.6" />
        <rect x="250" y="118" width="16" height="80" rx="2" fill="#94a3b8" stroke="#39235e" strokeWidth="1.6" />
        <rect y="116" width="108" height="10" fill="#475569" /><rect x="252" y="116" width="108" height="10" fill="#475569" />
        <path d="M6 121H102M258 121H354" stroke="#fde047" strokeWidth="1.8" strokeDasharray="8 6" />
        <rect x="81" y="76" width="22" height="40" rx="4" fill="#fff8e7" stroke="#39235e" strokeWidth="1.8" />
        <rect x="85" y="92" width="14" height="12" rx="2" fill="#7dd3fc" stroke="#39235e" strokeWidth="1.2" />
        <circle cx="92" cy="83" r="4" fill={roadShut ? '#ef4444' : '#22c55e'} stroke="#39235e" strokeWidth="1.2" />
        <line x1="258" y1="38" x2="258" y2="118" stroke="#39235e" strokeWidth="2.2" />
        {([[84, '4m'], [44, '8m']] as const).map(([y, lbl]) => <g key={lbl}>
          <line x1="252" y1={y} x2="264" y2={y} stroke="#39235e" strokeWidth="2" />
          <rect x="266" y={y - 8} width="24" height="15" rx="4" fill="#fff" stroke="#39235e" strokeWidth="1.2" />
          <text x="278" y={y + 3} fontSize="10" fill="#2b2050">{lbl}</text>
        </g>)}
        {lift > 0 && <line x1="112" y1={lift === 1 ? 84 : 44} x2="252" y2={lift === 1 ? 84 : 44} stroke="#0d9488" strokeWidth="1.8" strokeDasharray="5 4" />}
        <g transform={`translate(108 121) rotate(${-ANGLE[lift]})`}>
          <rect x="0" y="-5" width="144" height="10" rx="3" fill="#f59e0b" stroke="#39235e" strokeWidth="1.8" />
          <path d="M8 -4l16 8l16 -8l16 8l16 -8l16 8l16 -8l16 8l16 -8" fill="none" stroke="#78350f" strokeWidth="1.6" />
          <circle r="8" fill="#ef4444" stroke="#39235e" strokeWidth="1.8" /><path d="M-5 0H5M0 -5V5" stroke="#fff" strokeWidth="1.6" />
        </g>
        {[70, 290].map((gx, i) => <g key={gx} transform={`translate(${gx} 116)`}>
          <rect x="-3" y="-14" width="6" height="14" rx="2" fill="#334155" />
          <g transform={`rotate(${roadShut ? 0 : i ? 82 : -82})`}>
            <rect x={i ? -28 : 0} y="-12" width="28" height="5" rx="2" fill="#ef4444" stroke="#39235e" strokeWidth="1.2" />
            <path d={i ? 'M-22 -12v5M-12 -12v5' : 'M6 -12v5M16 -12v5'} stroke="#fff" strokeWidth="3" />
          </g>
        </g>)}
        {v.boat && <g transform={`translate(${boatX} 156) scale(${v.boat.dir === 'left' ? -1 : 1} 1)`}>
          {v.boat.need === 2
            ? <><path d="M-6 -6V-78L17 -18H-6" fill="#fff" stroke="#39235e" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M-8 -6V-66L-21 -18H-8" fill="#fb7185" stroke="#39235e" strokeWidth="1.5" strokeLinejoin="round" /></>
            : <><rect x="-13" y="-26" width="24" height="20" rx="3" fill="#fde047" stroke="#39235e" strokeWidth="1.8" />
              <rect x="-3" y="-46" width="7" height="20" rx="1.5" fill="#fb7185" stroke="#39235e" strokeWidth="1.5" /></>}
          <path d="M-24 -6H24L17 8H-17Z" fill="#0d9488" stroke="#2b2050" strokeWidth="1.8" />
          <text y="4" fontSize="10" fill="#fff" transform={v.boat.dir === 'left' ? 'scale(-1 1)' : undefined}>{v.boat.need === 2 ? '8m' : '4m'}</text>
        </g>}
        {v.car && <g transform={`translate(${carAcross ? 324 : 36} 116)`}>
          <path d="M-16 -2v-8l5-8h18l6 8v8Z" fill="#fb7185" stroke="#39235e" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="-8" y="-15" width="14" height="6" rx="1.5" fill="#e0f2fe" stroke="#39235e" strokeWidth="1" />
          <circle cx="-9" cy="-1" r="4" fill="#1e293b" /><circle cx="9" cy="-1" r="4" fill="#1e293b" />
        </g>}
      </svg>
      {live && <>
        <output>{status}</output>
        <div>
          {v.gateControl && <button type="button" disabled={!canGate} onClick={() => act({ roadShut: !roadShut })}>{roadShut ? 'Open road' : 'Shut road'}</button>}
          <button type="button" disabled={!canLift} onClick={() => stepLift(1)}>Lift +</button>
          <button type="button" disabled={!canLower} onClick={() => stepLift(-1)}>Lower −</button>
          {v.boat && <button type="button" disabled={!canSail} onClick={() => act({ boatAcross: true })}>Sail {v.boat.dir === 'right' ? '→' : '←'}</button>}
          {v.car && <button type="button" disabled={!canDrive} onClick={() => act({ carAcross: true })}>Drive →</button>}
          <button type="button" onClick={() => setSt(init(v))}>Reset</button>
        </div>
      </>}
    </section>
  );
}
