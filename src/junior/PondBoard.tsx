import { useState } from 'react';
import type { PondAnimal, PondDiner, PondShift, PondVisual, PondZone, WebFocus } from './pond.mts';

type State = { v: PondVisual; acted: boolean; zone: PondZone; diner: PondDiner; animal: PondAnimal; focus: WebFocus; shift: PondShift };
const init = (v: PondVisual): State => ({
  v, acted: false,
  zone: v.mode === 'zones' ? v.initial : 'surface',
  diner: v.mode === 'food' ? v.initial : 'snail',
  animal: v.mode === 'breathe' ? v.initial : 'fish',
  focus: v.mode === 'web' ? v.initial : 'algae',
  shift: v.mode === 'change' ? v.initial : 'herons',
});
const btn = (label: string, on: boolean, click: () => void) => <button key={label} type="button" aria-pressed={on} onClick={click}>{label}</button>;

const Frog = ({ x, y, swim = false }: { x: number; y: number; swim?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    {swim && <path d="M-12 8L-24 16M-12 8L-20 20M12 8L24 16M12 8L20 20" stroke="#15803d" strokeWidth="3.5" strokeLinecap="round" />}
    <ellipse cx="0" cy="4" rx="14" ry="10" fill="#22c55e" stroke="#14532d" strokeWidth="1.8" />
    <circle cx="-6" cy="-5" r="4" fill="#fff" stroke="#14532d" strokeWidth="1.5" /><circle cx="6" cy="-5" r="4" fill="#fff" stroke="#14532d" strokeWidth="1.5" />
    <circle cx="-6" cy="-5" r="1.8" fill="#1e293b" /><circle cx="6" cy="-5" r="1.8" fill="#1e293b" />
    <path d="M-5 6Q0 10 5 6" fill="none" stroke="#14532d" strokeWidth="1.5" strokeLinecap="round" />
  </g>
);
const Fish = ({ x, y, gills = false }: { x: number; y: number; gills?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-14 0L-25-9V9Z" fill="#fb923c" stroke="#9a3412" strokeWidth="1.6" />
    <ellipse cx="0" cy="0" rx="15" ry="9" fill="#f97316" stroke="#9a3412" strokeWidth="1.8" />
    <circle cx="8" cy="-2" r="2" fill="#1e293b" />
    {gills && <path d="M2-5Q0 0 2 5M-2-4Q-4 0-2 4" fill="none" stroke="#fef08a" strokeWidth="2" strokeLinecap="round" />}
  </g>
);
const Snail = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-12 6H12Q14 2 8 2H-10Z" fill="#fde047" stroke="#854d0e" strokeWidth="1.5" />
    <circle cx="-1" cy="0" r="8" fill="#d97706" stroke="#78350f" strokeWidth="1.7" />
    <path d="M-1-3a3 3 0 1 1-3 3" fill="none" stroke="#fef3c7" strokeWidth="1.5" strokeLinecap="round" />
  </g>
);
const Heron = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-4 8V28M4 8V28" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
    <ellipse cx="0" cy="2" rx="12" ry="8" fill="#e2e8f0" stroke="#475569" strokeWidth="1.6" />
    <path d="M7-3Q16-14 11-24" fill="none" stroke="#e2e8f0" strokeWidth="5" strokeLinecap="round" />
    <circle cx="11" cy="-25" r="5" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
    <path d="M15-26L28-22L15-22Z" fill="#f59e0b" stroke="#92400e" strokeWidth="1.2" />
  </g>
);

export function PondBoard({ visual: v, interactive, revealed }: { visual: PondVisual; interactive: boolean; revealed: boolean }) {
  const [s, setS] = useState(() => init(v));
  if (s.v !== v) setS(init(v));
  const live = interactive && !revealed, acted = revealed || (live && s.acted);
  const zone = v.mode === 'zones' ? (revealed ? v.solution : live ? s.zone : v.initial) : 'surface';
  const diner = v.mode === 'food' ? (revealed ? v.solution : live ? s.diner : v.initial) : 'snail';
  const animal = v.mode === 'breathe' ? (revealed ? v.solution : live ? s.animal : v.initial) : 'fish';
  const focus = v.mode === 'web' ? (revealed ? v.solution : live ? s.focus : v.initial) : 'algae';
  const shift = v.mode === 'change' ? (revealed ? v.solution : live ? s.shift : v.initial) : 'herons';

  const bars = !acted ? [2, 2, 2, 1] : shift === 'herons' ? [2, 3, 1, 2] : shift === 'frogs' ? [2, 3, 1, 1] : [4, 2, 1, 1];
  const [status, aria]: [string, string] = v.mode === 'zones'
    ? [!acted ? `Selected: ${zone} — tap Explore zone` : zone === 'edge' ? 'Reedy edge: dragonfly perches on cattails' : zone === 'surface' ? 'Lily surface: broad lily pads float in sun' : 'Muddy bottom: pond snails graze on soft mud',
       `Pond cross-section showing ${zone}. ${acted ? (zone === 'edge' ? 'Dragonfly perched on reeds at pond edge.' : zone === 'surface' ? 'Broad lily pad floating on pond surface.' : 'Pond snail grazing along muddy bottom.') : 'Tap Explore zone to inspect.'}`]
    : v.mode === 'food'
    ? [!acted ? `Diner: ${diner} — tap Watch feed` : diner === 'snail' ? 'Pond snail nibbles green algae on stems' : diner === 'frog' ? 'Green frog flicks tongue to catch a fly' : 'Grey heron dips beak for a silver minnow',
       `Pond feeding scene with ${diner}. ${acted ? (diner === 'snail' ? 'Snail eats green algae.' : diner === 'frog' ? 'Frog catches pond fly.' : 'Heron catches small fish.') : 'Diner waiting.'}`]
    : v.mode === 'breathe'
    ? [!acted ? `Swimmer: ${animal} — tap Dive & watch` : animal === 'fish' ? 'Pond fish breathes underwater through gills' : animal === 'beetle' ? 'Diving beetle carries a trapped air bubble' : 'Pond frog kicks strongly with webbed feet',
       `Underwater pond view of ${animal}. ${acted ? (animal === 'fish' ? 'Water flows past gills.' : animal === 'beetle' ? 'Beetle carries shiny air bubble.' : 'Frog pushes water with webbed hind feet.') : 'Calm underwater view.'}`]
    : v.mode === 'web'
    ? [!acted ? `Focus: ${focus} — tap Trace web` : focus === 'algae' ? 'Sun feeds algae, starting every pond food link' : focus === 'tadpole' ? 'Tadpole feeds both frogs and pond fish' : 'Heron feeds on both frogs and pond fish',
       `Pond food web focused on ${focus}. ${acted ? (focus === 'algae' ? 'Sun energy enters algae.' : focus === 'tadpole' ? 'Energy branches from tadpole to fish and frog.' : 'Heron connects to fish and frog.') : 'Arrows waiting.'}`]
    : [!acted ? `Baseline pond · test ${shift === 'herons' ? 'More herons' : shift === 'frogs' ? 'Fewer frogs' : 'Extra runoff'}` : shift === 'herons' ? 'More herons → fewer frogs → bugs rise' : shift === 'frogs' ? 'Fewer frogs → pond bugs grow fast' : 'Extra runoff → thick green algae bloom',
       `Pond population balance for ${shift}. ${acted ? `Algae ${bars[0]}, Bugs ${bars[1]}, Frogs ${bars[2]}, Herons ${bars[3]}.` : 'Balanced baseline levels.'}`];

  return <section className="jr-trip jr-pond" aria-label="Pond life lab">
    <svg viewBox="0 0 360 184" role="img" aria-label={aria} textAnchor="middle" fontWeight="800" fontSize="10.5" fill="#1e1b4b">
      <rect width="360" height="184" rx="18" fill="#e0f4ff" /><circle cx="328" cy="24" r="13" fill="#fde047" stroke="#eab308" strokeWidth="2" />
      {(v.mode === 'zones' || v.mode === 'food') && <>
        <path d="M0 78H78Q108 124 148 136H360V184H0Z" fill="#d9a066" stroke="#92400e" strokeWidth="1.5" />
        <path d="M78 78H360V136H148Q108 124 78 78Z" fill="#38bdf8" />
        <path d="M0 78H78" stroke="#22c55e" strokeWidth="8" strokeLinecap="round" />
        {[34, 52].map(x => <g key={x}><path d={`M${x} 76V36`} stroke="#15803d" strokeWidth="3" /><ellipse cx={x} cy="40" rx="4" ry="8" fill="#78350f" /></g>)}
        <ellipse cx="212" cy="78" rx="28" ry="6" fill="#4ade80" stroke="#15803d" strokeWidth="1.8" />
        <path d="M254 136q-6-18 4-34m24 34q6-16-4-32" fill="none" stroke="#15803d" strokeWidth="3.5" strokeLinecap="round" />
      </>}
      {v.mode === 'zones' && <>
        <g transform="translate(64 38)"><line x1="-10" y1="0" x2="10" y2="0" stroke="#0284c7" strokeWidth="2.5" /><ellipse cx="-2" cy="-5" rx="7" ry="3" fill="#bae6fd" stroke="#0284c7" /></g>
        <Frog x={210} y={66} /><Snail x={264} y={136} />
        <circle cx={zone === 'edge' ? 48 : zone === 'surface' ? 212 : 264} cy={zone === 'edge' ? 54 : zone === 'surface' ? 72 : 134} r="32" fill="none" stroke={acted ? '#dc2626' : '#0284c7'} strokeWidth="2.5" strokeDasharray="5 4" />
        {acted && <rect x="128" y="12" width="144" height="22" rx="8" fill="#fff" stroke="#0284c7" strokeWidth="1.8" />}
        {acted && <text x="200" y="27">{zone === 'edge' ? 'Reedy edge · Dragonfly' : zone === 'surface' ? 'Lily surface · Lily pad' : 'Muddy bottom · Snail'}</text>}
        <text x="44" y="168">Reedy edge</text><text x="180" y="168">Lily surface</text><text x="300" y="168">Muddy bottom</text>
      </>}
      {v.mode === 'food' && <>
        <Snail x={262} y={120} /><Frog x={208} y={68} /><Heron x={96} y={58} />
        <circle cx="154" cy="46" r="4" fill="#1e293b" /><ellipse cx="150" cy="42" rx="5" ry="2.5" fill="#fff" stroke="#64748b" />
        <Fish x={156} y={108} />
        {acted && diner === 'snail' && <path d="M254 114Q260 100 268 112" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeDasharray="4 3" />}
        {acted && diner === 'frog' && <path d="M202 64L158 48" stroke="#ec4899" strokeWidth="3" strokeLinecap="round" />}
        {acted && diner === 'heron' && <path d="M122 36Q144 68 156 100" fill="none" stroke="#ea580c" strokeWidth="2.5" strokeDasharray="4 3" />}
        <circle cx={diner === 'snail' ? 262 : diner === 'frog' ? 208 : 104} cy={diner === 'snail' ? 120 : diner === 'frog' ? 66 : 54} r="28" fill="none" stroke="#ca8a04" strokeWidth="2.2" strokeDasharray="5 3" />
        <text x="180" y="168">{acted ? (diner === 'snail' ? 'Snail → Algae on stems' : diner === 'frog' ? 'Frog → Pond fly' : 'Heron → Silver minnow') : 'Algae · Pond fly · Minnow'}</text>
      </>}
      {v.mode === 'breathe' && <>
        <rect x="0" y="48" width="360" height="114" fill="#0ea5e9" /><rect x="0" y="156" width="360" height="28" fill="#c28e5c" />
        <path d="M0 48q20-6 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" fill="none" stroke="#e0f2fe" strokeWidth="3" />
        <text x="58" y="34" fill="#0369a1">Air above</text>
        {animal === 'fish' && <g transform="scale(1.6) translate(-68 -36)"><Fish x={180} y={100} gills={acted} /></g>}
        {animal === 'beetle' && <>
          {acted && <path d="M180 48V92" fill="none" stroke="#e0f2fe" strokeWidth="2.5" strokeDasharray="4 3" />}
          <ellipse cx="180" cy="108" rx="22" ry="15" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
          <path d="M164 108h-12M196 108h12M168 118l-10 8M192 118l10 8" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
          {acted && <circle cx="176" cy="116" r="10" fill="#bae6fd" fillOpacity=".85" stroke="#fff" strokeWidth="1.8" />}
        </>}
        {animal === 'frog' && <g transform="scale(1.5) translate(-60 -34)"><Frog x={180} y={104} swim={acted} /></g>}
        {acted && <rect x="104" y="132" width="152" height="22" rx="8" fill="#fff" stroke="#0369a1" strokeWidth="1.8" />}
        <text x="180" y={acted ? 147 : 174} fill={acted ? '#1e1b4b' : '#fff'}>{acted ? (animal === 'fish' ? 'Gills pull oxygen from water' : animal === 'beetle' ? 'Trapped air bubble under wing' : 'Webbed feet push water back') : 'Below the pond surface'}</text>
      </>}
      {v.mode === 'web' && <>
        <rect x="12" y="18" width="336" height="154" rx="14" fill="#f0fdf4" stroke="#16a34a" strokeWidth="1.8" />
        {[
          ['M78 46L112 72', focus === 'algae'], ['M122 104L88 122', focus === 'algae'], ['M146 104L174 122', focus === 'algae' || focus === 'tadpole'],
          ['M196 126L238 92', focus === 'tadpole'], ['M196 138L238 140', focus === 'tadpole'],
          ['M266 78L296 58', focus === 'heron'], ['M266 136L296 64', focus === 'heron'],
        ].map(([d, on], i) => <path key={i} d={d as string} fill="none" stroke={acted && on ? '#ea580c' : '#94a3b8'} strokeWidth={acted && on ? 3.5 : 2} strokeDasharray={acted && on ? undefined : '4 3'} strokeLinecap="round" />)}
        {([['Sun', 56, 38, '#fef08a'], ['Algae', 130, 86, '#bbf7d0'], ['Snail', 74, 138, '#fde68a'], ['Tadpole', 184, 136, '#bae6fd'], ['Fish', 252, 84, '#fed7aa'], ['Frog', 252, 140, '#bbf7d0'], ['Heron', 306, 46, '#e2e8f0']] as const).map(([label, x, y, fill]) => {
          const hit = label.toLowerCase() === focus;
          return <g key={label}><rect x={x - 30} y={y - 14} width="60" height="28" rx="9" fill={fill} stroke={hit ? '#ea580c' : '#334155'} strokeWidth={hit ? 2.8 : 1.5} /><text x={x} y={y + 4}>{label}</text></g>;
        })}
      </>}
      {v.mode === 'change' && <>
        <rect x="12" y="18" width="166" height="152" rx="12" fill={acted && shift === 'runoff' ? '#4ade80' : '#38bdf8'} stroke="#0369a1" strokeWidth="1.8" />
        <rect x="12" y="142" width="166" height="28" rx="8" fill="#c28e5c" />
        {Array.from({ length: bars[3] }, (_, i) => <Heron key={i} x={48 + i * 38} y={64} s={.75} />)}
        {Array.from({ length: bars[2] }, (_, i) => <g key={i} transform={`translate(${120 + i * 30} 118) scale(.7)`}><Frog x={0} y={0} /></g>)}
        {Array.from({ length: bars[1] }, (_, i) => <circle key={i} cx={44 + i * 26} cy={42 + (i % 2) * 14} r="3.5" fill="#1e293b" />)}
        <rect x="188" y="18" width="160" height="152" rx="12" fill="#fff" stroke="#334155" strokeWidth="1.6" />
        {(['Algae', 'Bugs', 'Frogs', 'Herons'] as const).map((name, i) => {
          const y = 36 + i * 34, val = bars[i], base = [2, 2, 2, 1][i], dir = val > base ? '▲' : val < base ? '▼' : '';
          return <g key={name}>
            <text x="222" y={y + 12} fontSize="10">{name}</text>
            <rect x="254" y={y} width="64" height="16" rx="5" fill="#e2e8f0" />
            <rect x="254" y={y} width={val * 16} height="16" rx="5" fill={i === 0 ? '#22c55e' : i === 1 ? '#f59e0b' : i === 2 ? '#16a34a' : '#0284c7'} />
            <text x="332" y={y + 12} fill={dir === '▲' ? '#dc2626' : dir === '▼' ? '#0284c7' : '#334155'}>{val}{dir}</text>
          </g>;
        })}
      </>}
    </svg>
    {live && <><output>{status}</output><div>
      {v.mode === 'zones' && <>{btn('Explore zone', s.acted, () => setS({ ...s, acted: !s.acted }))}{btn('Reedy edge', s.zone === 'edge', () => setS({ ...s, zone: 'edge' }))}{btn('Lily surface', s.zone === 'surface', () => setS({ ...s, zone: 'surface' }))}{btn('Muddy bottom', s.zone === 'bottom', () => setS({ ...s, zone: 'bottom' }))}</>}
      {v.mode === 'food' && <>{btn('Watch feed', s.acted, () => setS({ ...s, acted: !s.acted }))}{btn('Pond snail', s.diner === 'snail', () => setS({ ...s, diner: 'snail' }))}{btn('Green frog', s.diner === 'frog', () => setS({ ...s, diner: 'frog' }))}{btn('Grey heron', s.diner === 'heron', () => setS({ ...s, diner: 'heron' }))}</>}
      {v.mode === 'breathe' && <>{btn('Dive & watch', s.acted, () => setS({ ...s, acted: !s.acted }))}{btn('Pond fish', s.animal === 'fish', () => setS({ ...s, animal: 'fish' }))}{btn('Diving beetle', s.animal === 'beetle', () => setS({ ...s, animal: 'beetle' }))}{btn('Pond frog', s.animal === 'frog', () => setS({ ...s, animal: 'frog' }))}</>}
      {v.mode === 'web' && <>{btn('Trace web', s.acted, () => setS({ ...s, acted: !s.acted }))}{btn('Algae', s.focus === 'algae', () => setS({ ...s, focus: 'algae' }))}{btn('Tadpole', s.focus === 'tadpole', () => setS({ ...s, focus: 'tadpole' }))}{btn('Heron', s.focus === 'heron', () => setS({ ...s, focus: 'heron' }))}</>}
      {v.mode === 'change' && <>{btn('Test change', s.acted, () => setS({ ...s, acted: !s.acted }))}{btn('More herons', s.shift === 'herons', () => setS({ ...s, shift: 'herons' }))}{btn('Fewer frogs', s.shift === 'frogs', () => setS({ ...s, shift: 'frogs' }))}{btn('Extra runoff', s.shift === 'runoff', () => setS({ ...s, shift: 'runoff' }))}</>}
      <button type="button" onClick={() => setS(init(v))}>Reset</button>
    </div></>}
  </section>;
}
