import { useState } from 'react';
import type { RainZone, RiverVisual, TraySetup } from './rivers.mts';

type State = { v: RiverVisual; rained: boolean; leaf: boolean; rain: RainZone[]; flow: 'dry' | 'slow' | 'fast'; cover: 'bare' | 'planted'; b: TraySetup; ran: boolean };
const init = (v: RiverVisual): State => ({ v, rained: false, leaf: false, rain: [], flow: 'dry', cover: v.mode === 'cover' ? v.startCover : 'bare', b: v.mode === 'fair' ? v.bStart : { slope: 'gentle', rain: 'light', cover: 'bare' }, ran: false });
const btn = (label: string, on: boolean, click: () => void) => <button type="button" key={label} aria-pressed={on} onClick={click}>{label}</button>;
const drops = (x: number, y: number, n: number) => Array.from({ length: n }, (_, i) => <line key={i} x1={x - (n - 1) * 4 + i * 8} y1={y} x2={x - (n - 1) * 4 + i * 8 - 3} y2={y + 12} stroke="#0284c7" strokeWidth="2.2" strokeLinecap="round" />);
const cloud = (x: number, y: number, on: boolean) => <g transform={`translate(${x} ${y})`}><path d="M-16 4a8 8 0 0 1 6-13a10 10 0 0 1 19-1a7 7 0 0 1 4 14Z" fill="#fff" stroke={on ? '#0284c7' : '#64748b'} strokeWidth="1.8" />{on && drops(0, 8, 4)}</g>;

export function RiverBoard({ visual: v, interactive, revealed }: { visual: RiverVisual; interactive: boolean; revealed: boolean }) {
  const [s, setS] = useState(() => init(v));
  if (s.v !== v) setS(init(v));
  const live = interactive && !revealed;
  const rained = v.mode === 'slope' && (revealed || (live && s.rained));
  const leaf = v.mode === 'slope' && (revealed || (live && s.leaf));
  const rain = v.mode === 'watershed' ? (revealed ? v.revealRain : live ? s.rain : []) : [];
  const flowA = v.mode === 'watershed' ? (rain.includes('L') ? 1 : 0) + (v.midTo === 'A' && rain.includes('M') ? 1 : 0) : 0;
  const flowB = v.mode === 'watershed' ? (rain.includes('R') ? 1 : 0) + (v.midTo === 'B' && rain.includes('M') ? 1 : 0) : 0;
  const flow = v.mode === 'erosion' ? (revealed ? v.revealFlow : live ? s.flow : 'dry') : 'dry';
  const cover = v.mode === 'cover' ? (revealed ? v.revealCover : live ? s.cover : v.startCover) : 'bare';
  const covRain = v.mode === 'cover' && (revealed || (live && s.rained));
  const b = v.mode === 'fair' ? (revealed ? v.bSolution : live ? s.b : v.bStart) : s.b;
  const ran = v.mode === 'fair' && (revealed || (live && s.ran));
  const diffs = v.mode === 'fair' ? [...(b.slope !== v.a.slope ? ['Slope'] : []), ...(b.rain !== v.a.rain ? ['Rain'] : [])] : [];
  const fair = diffs.length === 0;
  const [status, aria]: [string, string] = v.mode === 'slope'
    ? [!rained ? 'Tap Pour rain to test the slope' : v.high === 'center' ? 'Flows down both sides to LOW' : `Flows HIGH to LOW${leaf ? ' · Leaf at LOW' : ''}`,
       `Hillside with ${v.high} peak. ${rained ? (v.high === 'center' ? 'Water flows downhill to left and right basins.' : `Water flows downhill to ${v.high === 'left' ? 'right' : 'left'} basin.`) : 'Dry slope.'}${leaf ? (rained ? ' Leaf at low basin.' : ' Leaf on peak.') : ''}`]
    : v.mode === 'watershed'
    ? [rain.length ? `River A ${flowA}x · River B ${flowB}x` : 'Tap rain clouds around the ridge',
       `Watershed divide, Mid drains to River ${v.midTo}. Rain: ${rain.length ? rain.join(', ') : 'none'}. River A ${flowA}x, River B ${flowB}x.`]
    : v.mode === 'erosion'
    ? [flow === 'dry' ? 'Pick Slow flow or Fast flow' : flow === 'slow' ? 'Slow flow > · gentle trickle' : 'Fast flow >>> · carves bank, piles bar',
       `River bank to flat mouth. ${flow === 'dry' ? 'Dry channel.' : flow === 'slow' ? 'Slow flow leaves bank whole.' : 'Fast flow erodes upper bank and deposits sandbar at mouth.'}`]
    : v.mode === 'cover'
    ? [`${cover === 'bare' ? 'Bare soil' : 'Planted'} · ${covRain ? (cover === 'bare' ? 'Muddy runoff' : 'Clear runoff') : 'ready — pour rain'}`,
       `Hillside with ${cover} cover. ${covRain ? (cover === 'bare' ? 'Rain washes muddy silt into jar.' : 'Roots hold soil; jar stays clear.') : 'Dry slope, empty jar.'}`]
    : [!ran ? `A: ${v.a.slope}, ${v.a.rain} · B: ${b.slope}, ${b.rain}` : fair ? `Fair test · Planted ${v.siltA} vs Bare ${v.siltB} spoons` : `Unfair · ${diffs.join(' & ')} differ`,
       `Fair runoff test. Tray A planted ${v.a.slope} ${v.a.rain}, Tray B bare ${b.slope} ${b.rain}. ${ran ? (fair ? `Fair: A ${v.siltA} spoons silt, B ${v.siltB} spoons silt.` : `Unfair: ${diffs.join(' and ')} differ.`) : 'Not tested.'}`];
  const toggleRain = (z: RainZone) => setS({ ...s, rain: s.rain.includes(z) ? s.rain.filter(x => x !== z) : [...s.rain, z] });

  return <section className="jr-trip jr-rivers" aria-label="River landscape lab">
    <svg viewBox="0 0 360 184" role="img" aria-label={aria} textAnchor="middle" fontWeight="800" fontSize="11" fill="#281847">
      <rect width="360" height="184" rx="18" fill="#e6f6ff" /><circle cx="28" cy="24" r="12" fill="#fde047" stroke="#eab308" strokeWidth="2" />
      {v.mode === 'slope' && (() => {
        const px = v.high === 'left' ? 70 : v.high === 'right' ? 290 : 180;
        const hill = v.high === 'left' ? 'M8 174V58H106L242 146H352V174Z' : v.high === 'right' ? 'M8 174V146H118L254 58H352V174Z' : 'M8 174V146H74L180 56L286 146H352V174Z';
        const grass = v.high === 'left' ? 'M8 58H106L242 146H352' : v.high === 'right' ? 'M8 146H118L254 58H352' : 'M8 146H74L180 56L286 146H352';
        const stream = v.high === 'left' ? 'M82 58L242 144H342' : v.high === 'right' ? 'M278 58L118 144H18' : 'M18 144H74L180 56L286 144H342';
        const lx = !rained ? px : v.high === 'right' ? 62 : 298;
        return <><path d={hill} fill="#d9a066" stroke="#78350f" strokeWidth="2" /><path d={grass} fill="none" stroke="#16a34a" strokeWidth="6" strokeLinecap="round" />
          {cloud(px, 26, rained)}
          <path d={stream} fill="none" stroke={rained ? '#38bdf8' : '#94a3b8'} strokeWidth={rained ? 8 : 3} strokeDasharray={rained ? undefined : '5 4'} strokeLinecap="round" />
          {rained && v.high !== 'right' && <rect x="242" y="136" width="110" height="14" rx="4" fill="#0284c7" />}
          {rained && v.high !== 'left' && <rect x="8" y="136" width="110" height="14" rx="4" fill="#0284c7" />}
          {rained && (v.high === 'center' ? <><text x="112" y="88" fontSize="15" fill="#0369a1">↙</text><text x="248" y="88" fontSize="15" fill="#0369a1">↘</text></> : <text x="180" y="94" fontSize="15" fill="#0369a1">{v.high === 'left' ? '↘ →' : '← ↙'}</text>)}
          {leaf && <ellipse cx={lx} cy={rained ? 136 : 50} rx="10" ry="5" fill="#22c55e" stroke="#14532d" strokeWidth="1.8" />}
          <text x={px} y="78" fill="#fff">HIGH</text>{v.high !== 'left' && <text x="58" y="166" fill="#fff">LOW</text>}{v.high !== 'right' && <text x="302" y="166" fill="#fff">LOW</text>}</>;
      })()}
      {v.mode === 'watershed' && (() => {
        const rx = v.midTo === 'A' ? 234 : 124;
        const st = (on: boolean, w = 7): { fill: string; stroke: string; strokeWidth: number; strokeDasharray?: string; strokeLinecap: 'round' } =>
          ({ fill: 'none', stroke: on ? '#0284c7' : '#94a3b8', strokeWidth: on ? w : 3, strokeDasharray: on ? undefined : '4 4', strokeLinecap: 'round' });
        return <><path d="M8 174V84Q92 114 176 72Q264 114 352 84V174Z" fill="#bbf7d0" stroke="#15803d" strokeWidth="2" />
          <path d={`M${rx} 68L${rx - 12} 174`} stroke="#9a3412" strokeWidth="3" strokeDasharray="6 4" /><rect x={rx - 22} y="54" width="44" height="15" rx="4" fill="#fed7aa" stroke="#9a3412" /><text x={rx} y="65" fontSize="9">RIDGE</text>
          {cloud(62, 34, rain.includes('L'))}{cloud(176, 34, rain.includes('M'))}{cloud(298, 34, rain.includes('R'))}
          <text x="62" y="15" fontSize="10">West</text><text x="176" y="15" fontSize="10">Mid</text><text x="298" y="15" fontSize="10">East</text>
          <path d="M62 82Q82 112 104 128" {...st(rain.includes('L'))} />
          <path d={v.midTo === 'A' ? 'M176 82Q138 110 104 128' : 'M176 82Q218 110 258 128'} {...st(rain.includes('M'))} />
          <path d="M298 82Q278 112 258 128" {...st(rain.includes('R'))} />
          <path d="M104 128L94 156" {...st(flowA > 0, flowA === 2 ? 14 : 7)} /><path d="M258 128L268 156" {...st(flowB > 0, flowB === 2 ? 14 : 7)} />
          {flowA === 2 && <text x="104" y="121" fontSize="10" fill="#0c4a6e">Join ▼</text>}{flowB === 2 && <text x="258" y="121" fontSize="10" fill="#0c4a6e">Join ▼</text>}
          <text x="62" y="168">River A: {flowA}x</text><text x="298" y="168">River B: {flowB}x</text></>;
      })()}
      {v.mode === 'erosion' && <>
        <path d="M8 174V56H122L194 124H352V174Z" fill="#d9a066" stroke="#78350f" strokeWidth="2" />
        <text x="64" y="48">Steep bank</text><text x="282" y="160" fill="#fff">Flat mouth</text>
        {flow === 'fast' && <path d="M100 56Q114 82 142 82L122 56Z" fill="#e6f6ff" stroke="#78350f" strokeWidth="1.6" strokeDasharray="3 2" />}
        {flow !== 'dry' && <><path d="M16 58H116L194 122H344" fill="none" stroke="#38bdf8" strokeWidth={flow === 'fast' ? 12 : 6} strokeLinecap="round" /><text x="148" y="76" fontSize="13" fill="#0369a1">{flow === 'fast' ? '>>>' : '>'}</text><text x="242" y="114" fontSize="12" fill="#0369a1">{'>'}</text></>}
        {(flow === 'dry' ? [112, 120, 126] : flow === 'slow' ? [112, 122] : []).map((x, i) => <circle key={x} cx={x} cy={60 + i * 5} r="4" fill="#78350f" />)}
        {flow === 'slow' && <ellipse cx="274" cy="123" rx="12" ry="4" fill="#fde68a" stroke="#92400e" />}
        {flow === 'fast' && <><path d="M248 124Q282 104 316 124Z" fill="#fde68a" stroke="#92400e" strokeWidth="1.5" />{[266, 280, 294, 274, 288].map((x, i) => <circle key={x} cx={x} cy={120 - (i > 2 ? 6 : 0)} r="3.5" fill="#78350f" />)}</>}
        {v.focus !== 'compare' && <ellipse cx={v.focus === 'upper' ? 122 : 282} cy={v.focus === 'upper' ? 68 : 118} rx="32" ry="18" fill="none" stroke="#dc2626" strokeWidth="2" strokeDasharray="4 3" />}
        {revealed && <><text x="122" y="34" fill="#9a3412">ERODE ↙</text><text x="282" y="96" fill="#0369a1">DEPOSIT ▾</text></>}
      </>}
      {v.mode === 'cover' && <>
        <path d="M16 164V66L228 144V164Z" fill="#b47b48" stroke="#78350f" strokeWidth="2" />
        {cover === 'planted'
          ? <><path d="M16 66L228 144" stroke="#16a34a" strokeWidth="8" strokeLinecap="round" />{[62, 128].map((x, i) => <g key={x} transform={`translate(${x} ${82 + i * 24})`}><rect x="-3" y="-18" width="6" height="18" fill="#78350f" /><circle cx="0" cy="-24" r="14" fill="#22c55e" stroke="#15803d" strokeWidth="2" /><path d="M0 4l-8 12M0 4l7 13" stroke="#fef08a" strokeWidth="2" /></g>)}</>
          : [48, 86, 124, 166, 200].map((x, i) => <circle key={x} cx={x} cy={80 + i * 14} r="3.5" fill="#78350f" />)}
        {cloud(112, 28, covRain)}
        {covRain && <path d="M140 104L248 144" fill="none" stroke={cover === 'bare' ? '#a16207' : '#38bdf8'} strokeWidth={cover === 'bare' ? 8 : 4} strokeDasharray="6 4" strokeLinecap="round" />}
        <rect x="262" y="66" width="70" height="92" rx="8" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
        {covRain && <rect x="264" y={cover === 'bare' ? 84 : 114} width="66" height={cover === 'bare' ? 72 : 42} rx="4" fill={cover === 'bare' ? '#ca8a04' : '#38bdf8'} fillOpacity=".78" />}
        {covRain && Array.from({ length: cover === 'bare' ? 6 : 1 }, (_, i) => <circle key={i} cx={278 + (i % 3) * 18} cy={146 - Math.floor(i / 3) * 12} r="3.5" fill="#78350f" />)}
        <text x="297" y="56">Runoff jar</text><text x="297" y="174">{covRain ? (cover === 'bare' ? 'Muddy · 6 silt' : 'Clear · 1 silt') : 'Empty jar'}</text>
      </>}
      {v.mode === 'fair' && <>
        <text x="180" y="20" fontSize="12" fill={ran ? (fair ? '#15803d' : '#dc2626') : '#281847'}>{!ran ? 'Compare Tray A and Tray B' : fair ? '✓ FAIR TEST' : `✕ UNFAIR (${diffs.join(' & ')} differ)`}</text>
        {[{ name: 'Tray A · Planted', x: 14, stp: v.a, silt: v.siltA, i: 0 }, { name: 'Tray B · Bare', x: 188, stp: b, silt: v.siltB, i: 1 }].map(({ name, x, stp, silt, i }) => <g key={name}>
          <rect x={x} y="30" width="158" height="142" rx="12" fill="#fff" stroke={i && ran && !fair ? '#dc2626' : '#334155'} strokeWidth="2" /><text x={x + 79} y="46">{name}</text>
          <path d={`M${x + 12} 106V${stp.slope === 'steep' ? 66 : 86}L${x + 92} 106Z`} fill={stp.cover === 'planted' ? '#86efac' : '#d9a066'} stroke="#78350f" strokeWidth="1.8" />
          {stp.cover === 'planted' && <path d={`M${x + 12} ${stp.slope === 'steep' ? 66 : 86}L${x + 92} 106`} stroke="#16a34a" strokeWidth="5" strokeLinecap="round" />}
          {drops(x + 52, 54, stp.rain === 'heavy' ? 5 : 2)}<text x={x + 52} y="124" fontSize="10">{stp.slope} · {stp.rain}</text>
          <rect x={x + 106} y="66" width="40" height="62" rx="5" fill="#f1f5f9" stroke="#334155" strokeWidth="1.8" />
          {ran && fair && <><rect x={x + 108} y={126 - silt * 10} width="36" height={silt * 10} rx="2" fill={i ? '#ca8a04' : '#38bdf8'} />{Array.from({ length: silt }, (_, k) => <circle key={k} cx={x + 115 + (k % 2) * 14} cy={120 - Math.floor(k / 2) * 9} r="3" fill="#78350f" />)}</>}
          <text x={x + 126} y={ran && fair ? 144 : 100} fontSize="10" fill={ran && !fair ? '#dc2626' : '#1e293b'}>{ran ? (fair ? `${silt} ${silt === 1 ? 'spoon' : 'spoons'}` : i ? '≠ A' : 'Ref') : 'Ready'}</text>
        </g>)}
      </>}
    </svg>
    {live && <><output>{status}</output><div>
      {v.mode === 'slope' && <>{btn('Pour rain', s.rained, () => setS({ ...s, rained: !s.rained }))}{btn('Float leaf', s.leaf, () => setS({ ...s, leaf: !s.leaf }))}</>}
      {v.mode === 'watershed' && <>{btn('Rain West', s.rain.includes('L'), () => toggleRain('L'))}{btn('Rain Mid', s.rain.includes('M'), () => toggleRain('M'))}{btn('Rain East', s.rain.includes('R'), () => toggleRain('R'))}</>}
      {v.mode === 'erosion' && <>{btn('Slow flow', s.flow === 'slow', () => setS({ ...s, flow: 'slow' }))}{btn('Fast flow', s.flow === 'fast', () => setS({ ...s, flow: 'fast' }))}</>}
      {v.mode === 'cover' && <>{btn('Bare soil', s.cover === 'bare', () => setS({ ...s, cover: 'bare' }))}{btn('Planted', s.cover === 'planted', () => setS({ ...s, cover: 'planted' }))}{btn('Pour rain', s.rained, () => setS({ ...s, rained: !s.rained }))}</>}
      {v.mode === 'fair' && <>{btn('B: Gentle', b.slope === 'gentle', () => setS({ ...s, b: { ...b, slope: 'gentle' }, ran: false }))}{btn('B: Steep', b.slope === 'steep', () => setS({ ...s, b: { ...b, slope: 'steep' }, ran: false }))}{btn('B: Light', b.rain === 'light', () => setS({ ...s, b: { ...b, rain: 'light' }, ran: false }))}{btn('B: Heavy', b.rain === 'heavy', () => setS({ ...s, b: { ...b, rain: 'heavy' }, ran: false }))}<button type="button" disabled={s.ran} onClick={() => setS({ ...s, ran: true })}>Test both</button></>}
      <button type="button" onClick={() => setS(init(v))}>Reset</button>
    </div></>}
  </section>;
}
