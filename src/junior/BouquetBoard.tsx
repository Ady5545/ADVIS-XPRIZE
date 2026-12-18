import { useState } from 'react';
import type { BalCue, BouquetCfg, BouquetVisual, ContrastCue, FocalId, HeightId, PlaceId, ShapeId, ToneId } from './bouquets.mts';

const init = (v: BouquetVisual) => ({ v, cfg: v.start });
const SHAPES: readonly ShapeId[] = ['daisy', 'tulip', 'star', 'bell'];
const HEIGHTS: readonly HeightId[] = ['low', 'mid', 'tall'];
const PLACES: readonly PlaceId[] = ['left', 'both', 'right'];
const FOCALS: readonly FocalId[] = ['small', 'giant', 'back', 'heart'];
const SHAPE_NAME: Record<ShapeId, string> = { daisy: 'Daisy', tulip: 'Tulip', star: 'Star', bell: 'Bell' };
const HEIGHT_NAME: Record<HeightId, string> = { low: 'Short', mid: 'Medium', tall: 'Tall' };
const PLACE_NAME: Record<PlaceId, string> = { left: 'Left side', both: 'Both sides', right: 'Right side' };
const FOCAL_NAME: Record<FocalId, string> = { small: 'All small', giant: 'All giant', back: 'Back edge', heart: 'Front centre' };
const H_LINES: readonly [string, number][] = [['TALL', 46], ['MID', 76], ['LOW', 106]];
const CONTRAST_BTNS: Record<ContrastCue, readonly [ToneId, string][]> = {
  paleWrap: [['blend', 'Cream white'], ['mid', 'Soft yellow'], ['pop', 'Deep berry']],
  darkLeaf: [['blend', 'Dark plum'], ['pop', 'Bright gold'], ['mid', 'Olive green']],
  coolMix: [['pop', 'Warm coral'], ['blend', 'Sky blue'], ['mid', 'Soft lilac']],
};
const TONE_HEX: Record<ContrastCue, Record<ToneId, [string, string]>> = {
  paleWrap: { blend: ['#fffdf5', '#fde68a'], mid: ['#fef08a', '#f59e0b'], pop: ['#be185d', '#fbcfe8'] },
  darkLeaf: { blend: ['#581c87', '#a855f7'], mid: ['#65a30d', '#bef264'], pop: ['#facc15', '#fef08a'] },
  coolMix: { blend: ['#38bdf8', '#e0f2fe'], mid: ['#c084fc', '#f3e8ff'], pop: ['#fb7185', '#fde047'] },
};

function Bloom({ x, y, shape = 'daisy', c, c2 = '#fde047', sc = 1 }: {
  x: number; y: number; shape?: ShapeId; c: string; c2?: string; sc?: number;
}) {
  return <g transform={`translate(${x} ${y}) scale(${sc})`} stroke="#38265e" strokeWidth="1.8" strokeLinejoin="round">
    {shape === 'daisy' && <>{[0, 45, 90, 135].map(a => <ellipse key={a} rx="4.5" ry="13" fill={c} transform={`rotate(${a})`} />)}
      <circle r="5.5" fill={c2} /></>}
    {shape === 'tulip' && <><path d="M-10 -2Q-11 11 0 12Q11 11 10 -2Q5 -11 0 -4Q-5 -11 -10 -2Z" fill={c} />
      <path d="M-5 -2Q0 -13 5 -2Q2 9 0 11Q-2 9 -5 -2Z" fill={c2} opacity=".75" /></>}
    {shape === 'star' && <>{[0, 72, 144, 216, 288].map(a => <path key={a} d="M0 0L-3.5 -7L0 -14L3.5 -7Z" fill={c} transform={`rotate(${a})`} />)}
      <circle r="3.8" fill={c2} /></>}
    {shape === 'bell' && <><circle cy="8" r="2.8" fill={c2} /><path d="M-10 8Q-7 -9 0 -10Q7 -9 10 8Q5 4 0 8Q-5 4 -10 8Z" fill={c} /></>}
  </g>;
}

function Vase({ x = 180, y = 138, fill = '#7dd3fc', band = '#0284c7' }: { x?: number; y?: number; fill?: string; band?: string }) {
  return <g transform={`translate(${x} ${y})`} stroke="#38265e" strokeWidth="2.1" strokeLinejoin="round">
    <path d="M-18 -14H18L24 10Q24 22 0 22Q-24 22 -24 10Z" fill={fill} /><rect x="-20" y="-17" width="40" height="5" rx="2.5" fill={band} />
    <path d="M-14 0Q-14 13 -6 16" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".7" />
  </g>;
}

function Stem({ x1, y1, x2, y2, leaf = true }: { x1: number; y1: number; x2: number; y2: number; leaf?: boolean }) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return <g><path d={`M${x1} ${y1}Q${mx} ${my + 6} ${x2} ${y2}`} fill="none" stroke="#15803d" strokeWidth="3.2" strokeLinecap="round" />
    {leaf && <path d={`M${mx} ${my + 3}Q${mx + 12} ${my - 4} ${mx + 11} ${my + 6}Q${mx + 4} ${my + 8} ${mx} ${my + 3}Z`} fill="#4ade80" stroke="#166534" strokeWidth="1.4" />}</g>;
}

export function BouquetBoard({ visual: v, interactive, revealed }: { visual: BouquetVisual; interactive: boolean; revealed: boolean }) {
  const [st, setSt] = useState(() => init(v));
  if (st.v !== v) setSt(init(v));
  const live = interactive && !revealed, cur = revealed ? v.solved : live ? st.cfg : v.start;
  const setCfg = (patch: Partial<BouquetCfg>) => setSt({ ...st, cfg: { ...st.cfg, ...patch } });
  const matched = v.mode === 'shape' ? cur.shape === v.solved.shape : v.mode === 'height' ? cur.height === v.solved.height
    : v.mode === 'balance' ? cur.place === v.solved.place : v.mode === 'contrast' ? cur.tone === v.solved.tone : cur.focal === v.solved.focal;

  const hY = (h: HeightId) => (h === 'tall' ? 46 : h === 'mid' ? 76 : 106);
  const bCue: BalCue = v.balCue ?? 'needRight', cCue: ContrastCue = v.contrastCue ?? 'paleWrap';
  const balCounts: Record<BalCue, Record<PlaceId, [number, number]>> = {
    needRight: { left: [4, 0], both: [3, 1], right: [2, 2] },
    needLeft: { left: [2, 2], both: [1, 3], right: [0, 4] },
    needSplit: { left: [2, 0], both: [1, 1], right: [0, 2] },
  };
  const [cntL, cntR] = balCounts[bCue][cur.place];
  const tilt = (cntR - cntL) * 3;
  const cLabel = CONTRAST_BTNS[cCue].find(([t]) => t === cur.tone)?.[1] ?? '';

  const ev = v.mode === 'shape' ? (matched ? `Matches ${SHAPE_NAME[cur.shape]} goal ✓` : `Shape: ${SHAPE_NAME[cur.shape]} — compare petals`)
    : v.mode === 'height' ? `Centre stem: ${HEIGHT_NAME[cur.height]}${matched ? ' ✓' : ''}`
    : v.mode === 'balance' ? (tilt === 0 ? `Level: ${cntL} left, ${cntR} right ✓` : `Tips ${tilt < 0 ? 'left' : 'right'} (${cntL}L · ${cntR}R)`)
    : v.mode === 'contrast' ? (matched ? `${cLabel} stands out ✓` : `${cLabel} — blends in`)
    : cur.focal === 'heart' ? 'One big bloom in front ✓' : cur.focal === 'small' ? 'Five small buds'
    : cur.focal === 'giant' ? 'Five large blooms' : 'Large bloom at the back';
  const aria = `Bouquet studio, ${v.mode}. ${revealed ? `Solved: ${ev}` : live ? ev : 'Ready to arrange flowers.'}`;

  const [flankL, flankR] = v.flank ?? ['mid', 'mid'];
  const [hex1, hex2] = TONE_HEX[cCue][cur.tone];
  const fShape = v.focalFlower ?? 'daisy';
  const fCol = fShape === 'tulip' ? '#fb7185' : fShape === 'star' ? '#c084fc' : '#facc15';
  const fCol2 = fShape === 'star' ? '#fde047' : '#f97316';
  const wrapBg = cCue === 'paleWrap' ? '#fffdf5' : cCue === 'darkLeaf' ? '#14532d' : '#bae6fd';
  const wrapSub = cCue === 'paleWrap' ? '#e2e8f0' : cCue === 'darkLeaf' ? '#3b0764' : '#93c5fd';

  return <section className="jr-trip jr-bouquets">
    <svg viewBox="0 0 360 190" role="img" aria-label={aria} fontWeight="800" fontSize="11" fill="#39235e" textAnchor="middle">
      <rect width="360" height="190" rx="18" fill="#fef6e4" stroke={revealed ? '#16a34a' : '#513186'} strokeWidth="2.5" />
      <rect x="14" y="24" width="332" height="138" rx="14" fill="#f3e8ff" />
      {v.mode === 'shape' && <><text x="98" y="42">Goal ★</text><text x="256" y="42">Your Vase ●</text>
        <rect x="52" y="48" width="92" height="102" rx="14" fill="#fff" stroke="#7c3aed" strokeWidth="2" />
        <Stem x1={98} y1={134} x2={98} y2={92} /><Bloom x={98} y={88} shape={v.targetShape ?? 'tulip'} c="#fb7185" sc={1.65} />
        <Stem x1={256} y1={124} x2={224} y2={88} leaf={false} /><Stem x1={256} y1={124} x2={288} y2={88} leaf={false} />
        <circle cx="224" cy="86" r="5.5" fill="#fff" stroke="#38265e" strokeWidth="1.5" /><circle cx="288" cy="86" r="5.5" fill="#fff" stroke="#38265e" strokeWidth="1.5" />
        <Stem x1={256} y1={124} x2={256} y2={76} /><Bloom x={256} y={74} shape={cur.shape} c="#38bdf8" sc={1.6} />
        <Vase x={256} y={138} /></>}
      {v.mode === 'height' && <>{H_LINES.map(([lbl, y]) => <g key={lbl}><line x1="26" y1={y} x2="314" y2={y} stroke="#7c3aed" strokeDasharray="5 4" strokeOpacity=".55" /><text x="42" y={y - 4} fontSize="9">{lbl}</text></g>)}
        <rect x="322" y="38" width="10" height="80" rx="5" fill="#ddd6fe" /><circle cx="327" cy={hY(cur.height)} r="7" fill="#facc15" stroke="#38265e" strokeWidth="2" />
        <Stem x1={180} y1={126} x2={122} y2={hY(flankL)} /><Stem x1={180} y1={126} x2={238} y2={hY(flankR)} /><Stem x1={180} y1={126} x2={180} y2={hY(cur.height)} leaf={false} />
        <Bloom x={122} y={hY(flankL)} shape="tulip" c="#fb7185" sc={1.15} /><Bloom x={238} y={hY(flankR)} shape="tulip" c="#c084fc" sc={1.15} />
        <Bloom x={180} y={hY(cur.height)} shape="daisy" c="#facc15" c2="#f97316" sc={1.25} /><Vase x={180} y={138} /></>}
      {v.mode === 'balance' && <><line x1="180" y1="28" x2="180" y2="146" stroke="#7c3aed" strokeWidth="2" strokeDasharray="5 4" /><text x="180" y="38" fontSize="10">Balance |</text>
        <g transform={`rotate(${tilt} 180 144)`}>
          {bCue === 'needSplit' && <><Stem x1={180} y1={120} x2={180} y2={62} /><Bloom x={180} y={60} shape="daisy" c="#fb7185" sc={1.35} /></>}
          {Array.from({ length: cntL }, (_, i) => {
            const x = 148 - i * 18, y = 78 + (i % 2) * 18;
            return <g key={`l${i}`}><Stem x1={180} y1={120} x2={x} y2={y} leaf={i === 0} /><Bloom x={x} y={y} shape={bCue === 'needLeft' ? 'tulip' : 'daisy'} c={bCue === 'needLeft' ? '#fb7185' : '#facc15'} sc={1.08} /></g>;
          })}
          {Array.from({ length: cntR }, (_, i) => {
            const x = 212 + i * 18, y = 78 + (i % 2) * 18;
            return <g key={`r${i}`}><Stem x1={180} y1={120} x2={x} y2={y} leaf={i === 0} /><Bloom x={x} y={y} shape={bCue === 'needLeft' ? 'tulip' : 'daisy'} c={bCue === 'needLeft' ? '#fb7185' : '#facc15'} sc={1.08} /></g>;
          })}
          <Vase x={180} y={134} fill="#a7f3d0" band="#059669" />
        </g>
        <rect x="140" y="149" width="80" height="9" rx="4.5" fill="#fff" stroke="#38265e" strokeWidth="1.5" />
        <circle cx={180 + Math.max(-30, Math.min(30, tilt * 2.4))} cy="153.5" r="4" fill={tilt === 0 ? '#16a34a' : '#f59e0b'} /></>}
      {v.mode === 'contrast' && <><path d="M126 112L180 144L234 112Q252 60 180 42Q108 60 126 112Z" fill={wrapBg} stroke="#38265e" strokeWidth="2.2" />
        {[-38, 0, 38].map(dx => <circle key={dx} cx={180 + dx} cy={dx === 0 ? 58 : 74} r={cCue === 'paleWrap' ? 11 : 14} fill={wrapSub} stroke="#38265e" strokeWidth="1.3" />)}
        <Stem x1={180} y1={128} x2={144} y2={82} leaf={false} /><Stem x1={180} y1={128} x2={216} y2={82} leaf={false} /><Stem x1={180} y1={128} x2={180} y2={72} leaf={false} />
        <Bloom x={144} y={82} shape="daisy" c={hex1} c2={hex2} sc={1.25} /><Bloom x={216} y={82} shape="daisy" c={hex1} c2={hex2} sc={1.25} />
        <Bloom x={180} y={70} shape="tulip" c={hex1} c2={hex2} sc={1.4} /><Vase x={180} y={138} fill="#fde68a" band="#d97706" /></>}
      {v.mode === 'focal' && <>{[[146, 64], [214, 64], [132, 98], [228, 98]].map(([bx, by], i) => <Stem key={i} x1={180} y1={126} x2={bx} y2={by} leaf={i < 2} />)}
        {cur.focal === 'back' && <><Stem x1={180} y1={126} x2={180} y2={50} leaf={false} /><Bloom x={180} y={50} shape={fShape} c={fCol} c2={fCol2} sc={1.38} /></>}
        {[[146, 64], [214, 64], [132, 98], [228, 98]].map(([bx, by], i) =>
          <Bloom key={i} x={bx} y={by} shape={fShape} c={fCol} c2={fCol2} sc={cur.focal === 'giant' ? 1.2 : 0.64} />)}
        {cur.focal !== 'back' && <><Stem x1={180} y1={126} x2={180} y2={82} leaf={false} />
          {cur.focal === 'heart' && <circle cx="180" cy="82" r="24" fill="#fde047" opacity=".32" />}
          <Bloom x={180} y={82} shape={fShape} c={fCol} c2={fCol2} sc={cur.focal === 'small' ? 0.64 : cur.focal === 'giant' ? 1.2 : 1.52} /></>}
        <Vase x={180} y={138} fill="#fca5a5" band="#e11d48" /></>}
      <text x="180" y="179" fill={revealed ? '#15803d' : '#39235e'}>{revealed ? `Solved · ${ev}` : interactive ? ev : 'Inspect the bouquet studio'}</text>
    </svg>
    {live && <><output>{ev}</output><div>
      {v.mode === 'shape' && SHAPES.map(s => <button key={s} type="button" aria-pressed={cur.shape === s} onClick={() => setCfg({ shape: s })}>{SHAPE_NAME[s]}</button>)}
      {v.mode === 'height' && HEIGHTS.map(h => <button key={h} type="button" aria-pressed={cur.height === h} onClick={() => setCfg({ height: h })}>{HEIGHT_NAME[h]}</button>)}
      {v.mode === 'balance' && PLACES.map(p => <button key={p} type="button" aria-pressed={cur.place === p} onClick={() => setCfg({ place: p })}>{PLACE_NAME[p]}</button>)}
      {v.mode === 'contrast' && CONTRAST_BTNS[cCue].map(([t, lbl]) => <button key={t} type="button" aria-pressed={cur.tone === t} onClick={() => setCfg({ tone: t })}>{lbl}</button>)}
      {v.mode === 'focal' && FOCALS.map(f => <button key={f} type="button" aria-pressed={cur.focal === f} onClick={() => setCfg({ focal: f })}>{FOCAL_NAME[f]}</button>)}
      <button type="button" onClick={() => setSt(init(v))}>Reset</button>
    </div></>}
  </section>;
}
