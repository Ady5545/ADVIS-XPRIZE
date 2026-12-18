import { useState } from 'react';
import { fairDist, type FairSeed, type FairSetup, type FurSeed, type PodKind, type SeedVisual, type WaterSeed, type WindSeed } from './seeds.mts';

type State = { v: SeedVisual; acted: boolean; wind: WindSeed; water: WaterSeed; fur: FurSeed; pod: PodKind; b: FairSetup };
const init = (v: SeedVisual): State => ({
  v, acted: false,
  wind: v.mode === 'wind' ? v.initial : 'fluff',
  water: v.mode === 'water' ? v.initial : 'coconut',
  fur: v.mode === 'fur' ? v.initial : 'burr',
  pod: v.mode === 'pod' ? v.initial : 'dry',
  b: v.mode === 'fair' ? v.bStart : { seed: 'wing', wind: 'gentle', height: 'high' },
});
const btn = (label: string, on: boolean, click: () => void) =>
  <button key={label} type="button" aria-pressed={on} onClick={click}>{label}</button>;

function SeedGlyph({ id, x, y, scale = 1 }: { id: WindSeed | WaterSeed | FurSeed | FairSeed; x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {id === 'fluff' && <g stroke="#475569" strokeWidth="1.6" strokeLinecap="round"><path d="M0 10V-4M-9-8L0-4L9-8M-5-11L0-4L5-11" fill="none" /><circle cx="0" cy="-10" r="8" fill="#fff" fillOpacity=".75" stroke="#94a3b8" strokeDasharray="3 2" /><ellipse cx="0" cy="11" rx="3" ry="4" fill="#78350f" stroke="#451a03" /></g>}
    {id === 'wing' && <g transform="rotate(-18)"><path d="M0 0Q16-12 24-2Q14 8 0 2Z" fill="#fbbf24" stroke="#92400e" strokeWidth="1.6" /><circle cx="-2" cy="1" r="5" fill="#b45309" stroke="#78350f" strokeWidth="1.6" /></g>}
    {id === 'acorn' && <g><ellipse cx="0" cy="4" rx="7" ry="9" fill="#b45309" stroke="#451a03" strokeWidth="1.7" /><path d="M-8-1Q0-9 8-1Z" fill="#78350f" stroke="#451a03" strokeWidth="1.7" /><path d="M0-5V-9" stroke="#451a03" strokeWidth="2" strokeLinecap="round" /></g>}
    {id === 'coconut' && <g><ellipse cx="0" cy="0" rx="14" ry="10" fill="#92400e" stroke="#451a03" strokeWidth="1.8" /><ellipse cx="3" cy="-2" rx="7" ry="4" fill="#fef3c7" stroke="#92400e" strokeWidth="1.2" /><text x="3" y="1" fontSize="6" fill="#78350f">AIR</text></g>}
    {id === 'lotus' && <g><path d="M-12-5H12L7 9H-7Z" fill="#84cc16" stroke="#365314" strokeWidth="1.8" strokeLinejoin="round" />{[-5, 0, 5].map(cx => <circle key={cx} cx={cx} cy="-1" r="2.2" fill="#1e293b" />)}</g>}
    {id === 'stone' && <ellipse cx="0" cy="0" rx="10" ry="7" fill="#64748b" stroke="#1e293b" strokeWidth="1.8" />}
    {id === 'burr' && <g>{[0, 45, 90, 135, 180, 225, 270, 315].map(a => <line key={a} x1="0" y1="0" x2={Math.cos(a * Math.PI / 180) * 10} y2={Math.sin(a * Math.PI / 180) * 10} stroke="#7e22ce" strokeWidth="1.8" strokeLinecap="round" />)}<circle r="6" fill="#c084fc" stroke="#581c87" strokeWidth="1.6" /></g>}
    {id === 'smooth' && <ellipse cx="0" cy="0" rx="8" ry="6" fill="#fde047" stroke="#a16207" strokeWidth="1.7" />}
  </g>;
}

const Fox = ({ x, y, burrs }: { x: number; y: number; burrs: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-28 2Q-44-12-34-18Q-22-14-18 0Z" fill="#f97316" stroke="#7c2d12" strokeWidth="1.8" />
    <ellipse cx="0" cy="0" rx="22" ry="12" fill="#fb923c" stroke="#7c2d12" strokeWidth="1.8" />
    <path d="M-14 10v11M-4 11v10M8 11v10M16 10v11" stroke="#7c2d12" strokeWidth="2.8" strokeLinecap="round" />
    <path d="M16-12L21-24L27-12L33-23L35-10Q38 2 24 4Z" fill="#f97316" stroke="#7c2d12" strokeWidth="1.8" strokeLinejoin="round" />
    <circle cx="29" cy="-6" r="2" fill="#1e293b" /><circle cx="36" cy="-2" r="2.2" fill="#1e293b" />
    {burrs && <><SeedGlyph id="burr" x={-6} y={-9} scale={.65} /><SeedGlyph id="burr" x={7} y={-7} scale={.65} /></>}
  </g>
);

export function SeedBoard({ visual: v, interactive, revealed }: { visual: SeedVisual; interactive: boolean; revealed: boolean }) {
  const [s, setS] = useState(() => init(v));
  if (s.v !== v) setS(init(v));
  const live = interactive && !revealed, acted = revealed || (live && s.acted);
  const wind = v.mode === 'wind' ? (revealed ? v.solution : live ? s.wind : v.initial) : 'fluff';
  const water = v.mode === 'water' ? (revealed ? v.solution : live ? s.water : v.initial) : 'coconut';
  const fur = v.mode === 'fur' ? (revealed ? v.solution : live ? s.fur : v.initial) : 'burr';
  const pod = v.mode === 'pod' ? (revealed ? v.solution : live ? s.pod : v.initial) : 'dry';
  const b = v.mode === 'fair' ? (revealed ? v.bSolution : live ? s.b : v.bStart) : s.b;
  const diffs = v.mode === 'fair' ? [...(b.wind !== v.a.wind ? ['Wind'] : []), ...(b.height !== v.a.height ? ['Height'] : [])] : [];
  const fair = diffs.length === 0;

  const [status, aria]: [string, string] = v.mode === 'wind'
    ? [!acted ? 'Tap Blow breeze to test this seed' : wind === 'fluff' ? 'Fluff floats far across the meadow' : wind === 'wing' ? 'Wing spins partway from the stem' : 'Heavy acorn drops straight down',
       `Wind dispersal with ${wind} seed. ${acted ? (wind === 'fluff' ? 'Breeze blows; fluff floats far across the meadow.' : wind === 'wing' ? 'Breeze blows; wing spins partway.' : 'Breeze blows; heavy acorn drops under stem.') : 'Calm air; seed rests on stem.'}`]
    : v.mode === 'water'
    ? [!acted ? 'Tap Drop in water to test floating' : water === 'stone' ? 'Solid pit sinks to the riverbed' : `${water === 'coconut' ? 'Coconut' : 'Lotus pod'} floats to the far bank`,
       `Water stream with ${water} seed. ${acted ? (water === 'stone' ? 'Dropped in stream; dense pit sinks to riverbed.' : 'Dropped in stream; air spaces keep it floating to far bank.') : 'Seed held above stream.'}`]
    : v.mode === 'fur'
    ? [!acted ? 'Tap Brush past to send the fox by the bush' : fur === 'burr' ? 'Hooked burrs cling to fur and ride far' : 'Smooth beans slip off beside the bush',
       `Meadow with ${fur} bush and fox. ${acted ? (fur === 'burr' ? 'Fox brushed past; burrs stuck to fur and rode to far meadow.' : 'Fox brushed past; smooth beans fell near bush.') : 'Fox waits beside bush.'}`]
    : v.mode === 'pod'
    ? [!acted ? 'Tap Test pod to check bursting tension' : pod === 'dry' ? 'Dry pod snaps! Seeds fling to open soil' : 'Green pod is damp — seeds stay in shade',
       `Parent plant with ${pod} pod. ${acted ? (pod === 'dry' ? 'Dry pod popped open and flung seeds into open soil.' : 'Damp green pod did not snap; seeds stay under shade.') : 'Closed pod hanging on stem.'}`]
    : [!acted ? `A: ${v.a.wind}, ${v.a.height} · B: ${b.wind}, ${b.height}` : fair ? `Fair test · A ${fairDist(v.a)} m vs B ${fairDist(b)} m` : `Unfair · ${diffs.join(' & ')} differ`,
       `Fair wind test. Track A ${v.a.seed} ${v.a.wind} ${v.a.height}; Track B ${b.seed} ${b.wind} ${b.height}. ${acted ? (fair ? `Fair test: Track A ${fairDist(v.a)} m, Track B ${fairDist(b)} m.` : `Unfair: ${diffs.join(' and ')} differ.`) : 'Not tested.'}`];

  return <section className="jr-trip jr-seeds" aria-label="Seed dispersal lab">
    <svg viewBox="0 0 360 184" role="img" aria-label={aria} textAnchor="middle" fontWeight="800" fontSize="11" fill="#2d224f">
      <rect width="360" height="184" rx="18" fill="#e4f5ff" /><circle cx="328" cy="26" r="14" fill="#fde047" stroke="#eab308" strokeWidth="2" />
      {v.mode === 'wind' && <>
        <path d="M0 144Q120 132 240 142T360 138V184H0Z" fill="#86efac" stroke="#16a34a" strokeWidth="1.5" />
        <path d="M56 144V76M56 108L40 94" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
        {acted && [36, 56].map(y => <path key={y} d={`M14 ${y}Q52 ${y - 6} 88 ${y}a5 5 0 1 1-4-5`} fill="none" stroke="#0284c7" strokeWidth="2.4" strokeLinecap="round" />)}
        {acted && wind !== 'acorn' && <path d={wind === 'fluff' ? 'M58 72Q174 36 296 132' : 'M58 72Q126 68 184 134'} fill="none" stroke="#0284c7" strokeWidth="2" strokeDasharray="5 4" />}
        {acted && wind === 'acorn' && <path d="M56 76V132" fill="none" stroke="#9a3412" strokeWidth="2" strokeDasharray="4 3" />}
        <SeedGlyph id={wind} x={acted ? (wind === 'fluff' ? 298 : wind === 'wing' ? 184 : 60) : 56} y={acted ? 136 : 70} scale={1.15} />
        {[['At stem', 56], ['Partway', 184], ['Far meadow', 298]].map(([t, x]) => <text key={t} x={x} y="168">{t}</text>)}
      </>}
      {v.mode === 'water' && <>
        <rect x="0" y="106" width="94" height="78" fill="#86efac" /><rect x="266" y="106" width="94" height="78" fill="#fde68a" />
        <rect x="94" y="106" width="172" height="78" fill="#38bdf8" /><rect x="94" y="164" width="172" height="20" fill="#d97706" fillOpacity=".45" />
        <path d="M114 128q16-5 32 0t32 0m24 12q16-5 32 0" fill="none" stroke="#e0f2fe" strokeWidth="2" />
        <path d="M18 106V52H96" fill="none" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
        {acted && water !== 'stone' && <path d="M104 106H248" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="5 4" />}
        <SeedGlyph id={water} x={acted ? (water === 'stone' ? 110 : 254) : 100} y={acted ? (water === 'stone' ? 156 : 102) : 52} scale={1.15} />
        <text x="48" y="168">Start bank</text><text x="180" y="152" fill="#0c4a6e">Stream →</text><text x="312" y="168">Far shore</text>
      </>}
      {v.mode === 'fur' && <>
        <rect y="138" width="360" height="46" fill="#86efac" />
        <circle cx="96" cy="108" r="28" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
        <circle cx="118" cy="118" r="20" fill="#4ade80" stroke="#15803d" strokeWidth="2" />
        <SeedGlyph id={fur} x={88} y={98} scale={.85} /><SeedGlyph id={fur} x={112} y={114} scale={.85} />
        {!acted && <SeedGlyph id={fur} x={100} y={122} scale={.85} />}
        {acted && fur === 'smooth' && <><SeedGlyph id={fur} x={86} y={146} scale={.85} /><SeedGlyph id={fur} x={108} y={148} scale={.85} /></>}
        {acted && fur === 'burr' && <SeedGlyph id="burr" x={298} y={146} scale={.85} />}
        <Fox x={acted ? 250 : 44} y={122} burrs={acted && fur === 'burr'} />
        <text x="96" y="170">Bush</text><text x="278" y="170">Far meadow</text>
      </>}
      {v.mode === 'pod' && <>
        <rect x="0" y="136" width="154" height="48" fill="#4ade80" /><rect x="154" y="136" width="206" height="48" fill="#d9a066" />
        <path d="M58 136V62Q88 46 122 66" fill="none" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="78" cy="54" rx="44" ry="20" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
        <g transform="translate(92 94)">
          {acted && pod === 'dry' ? <><path d="M0 0Q-14-18-24-8M0 0Q16-14 22-2" fill="none" stroke="#b45309" strokeWidth="4.5" strokeLinecap="round" /><text x="0" y="-20" fontSize="11" fill="#dc2626">SNAP!</text></>
            : <ellipse cx="0" cy={acted ? 10 : 0} rx="9" ry="18" fill={pod === 'dry' ? '#d97706' : '#84cc16'} stroke="#451a03" strokeWidth="2" />}
        </g>
        {acted && pod === 'dry' && [216, 258, 300].map((tx, i) => <g key={tx}><path d={`M96 90Q${148 + i * 24} 38 ${tx} 138`} fill="none" stroke="#f97316" strokeWidth="2" strokeDasharray="4 3" /><circle cx={tx} cy="142" r="5" fill="#78350f" stroke="#451a03" /></g>)}
        {acted && pod === 'green' && [84, 96, 108].map(tx => <circle key={tx} cx={tx} cy="142" r="4.5" fill="#365314" />)}
        <text x="76" y="168">Shade</text><text x="256" y="168" fill="#fff">Open sunlit soil</text>
      </>}
      {v.mode === 'fair' && <>
        <text x="180" y="20" fontSize="12" fill={acted ? (fair ? '#15803d' : '#dc2626') : '#2d224f'}>{!acted ? 'Compare Track A and Track B' : fair ? '✓ FAIR TEST' : `✕ UNFAIR (${diffs.join(' & ')} differ)`}</text>
        {[{ name: 'A', stp: v.a, y: 30 }, { name: 'B', stp: b, y: 102 }].map(({ name, stp, y }, i) => {
          const d = fairDist(stp), sx = 122 + d * 42;
          return <g key={name}>
            <rect x="12" y={y} width="336" height="62" rx="12" fill="#fff" stroke={i && acted && !fair ? '#dc2626' : '#334155'} strokeWidth="2" />
            <text x="62" y={y + 18}>Track {name} · {stp.seed}</text><text x="62" y={y + 34} fontSize="9.5">{stp.wind} wind · {stp.height} drop</text>
            <line x1="122" y1={y + 52} x2="336" y2={y + 52} stroke="#94a3b8" strokeWidth="2" />
            {[1, 2, 3, 4, 5].map(m => <text key={m} x={122 + m * 42} y={y + 48} fontSize="8.5" fill="#64748b">{m}m</text>)}
            {acted && fair && <><path d={`M122 ${y + (stp.height === 'high' ? 14 : 28)}Q${(122 + sx) / 2} ${y + 10} ${sx} ${y + 48}`} fill="none" stroke="#0284c7" strokeWidth="2" strokeDasharray="4 3" /><text x={sx} y={y + 24} fontSize="10" fill="#15803d">{d} m</text></>}
            <SeedGlyph id={stp.seed} x={acted && fair ? sx : 122} y={acted && fair ? y + 48 : y + (stp.height === 'high' ? 14 : 28)} scale={.9} />
            {acted && !fair && i === 1 && <text x="240" y={y + 28} fill="#dc2626">≠ Track A controls</text>}
          </g>;
        })}
      </>}
    </svg>
    {live && <><output>{status}</output><div>
      {v.mode === 'wind' && <>{btn('Blow breeze', s.acted, () => setS({ ...s, acted: !s.acted }))}{btn('Dandelion fluff', s.wind === 'fluff', () => setS({ ...s, wind: 'fluff' }))}{btn('Maple wing', s.wind === 'wing', () => setS({ ...s, wind: 'wing' }))}{btn('Heavy acorn', s.wind === 'acorn', () => setS({ ...s, wind: 'acorn' }))}</>}
      {v.mode === 'water' && <>{btn('Drop in water', s.acted, () => setS({ ...s, acted: !s.acted }))}{btn('Coconut', s.water === 'coconut', () => setS({ ...s, water: 'coconut' }))}{btn('Lotus pod', s.water === 'lotus', () => setS({ ...s, water: 'lotus' }))}{btn('Solid pit', s.water === 'stone', () => setS({ ...s, water: 'stone' }))}</>}
      {v.mode === 'fur' && <>{btn('Brush past', s.acted, () => setS({ ...s, acted: !s.acted }))}{btn('Hooked burr', s.fur === 'burr', () => setS({ ...s, fur: 'burr' }))}{btn('Smooth bean', s.fur === 'smooth', () => setS({ ...s, fur: 'smooth' }))}</>}
      {v.mode === 'pod' && <>{btn('Test pod', s.acted, () => setS({ ...s, acted: !s.acted }))}{btn('Dry pod', s.pod === 'dry', () => setS({ ...s, pod: 'dry', acted: false }))}{btn('Green pod', s.pod === 'green', () => setS({ ...s, pod: 'green', acted: false }))}</>}
      {v.mode === 'fair' && <><button type="button" disabled={s.acted} onClick={() => setS({ ...s, acted: true })}>Test both</button>{btn('B: Gentle', b.wind === 'gentle', () => setS({ ...s, b: { ...b, wind: 'gentle' }, acted: false }))}{btn('B: Strong', b.wind === 'strong', () => setS({ ...s, b: { ...b, wind: 'strong' }, acted: false }))}{btn('B: Low', b.height === 'low', () => setS({ ...s, b: { ...b, height: 'low' }, acted: false }))}{btn('B: High', b.height === 'high', () => setS({ ...s, b: { ...b, height: 'high' }, acted: false }))}</>}
      <button type="button" onClick={() => setS(init(v))}>Reset</button>
    </div></>}
  </section>;
}
