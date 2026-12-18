import { useState } from 'react';
import type { BlendGoal, GlassShape, GlassSymCue, GlassSymPose, GlassTint, GlassVisual, PaneCol, RadialCue, RadialId } from './glass.mts';

type St = { v: GlassVisual; shape: GlassShape; col: PaneCol | null; layer: GlassTint | null; sym: GlassSymPose; radial: RadialId };
const init = (v: GlassVisual): St => ({
  v, shape: v.mode === 'shape' ? v.start : 'arch', col: null, layer: null, sym: 'blank', radial: 'empty',
});

const SHAPES: readonly [GlassShape, string][] = [['arch', 'Arch'], ['diamond', 'Diamond'], ['hex', 'Hexagon']];
const COLS: readonly [PaneCol, string][] = [['R', 'Ruby'], ['A', 'Amber'], ['T', 'Teal']];
const TINTS: readonly [GlassTint, string][] = [['R', 'Ruby'], ['A', 'Amber'], ['B', 'Blue']];
const SYM_BTNS: Record<GlassSymCue, readonly [Exclude<GlassSymPose, 'blank'>, string][]> = {
  topLeaf: [['altA', 'Low corner'], ['mirror', 'Top corner'], ['altB', 'On mullion']],
  twinGems: [['altA', 'Swap gems'], ['altB', 'Shift height'], ['mirror', 'Mirror twin']],
  cornerArc: [['mirror', 'Inward'], ['altA', 'Outward'], ['altB', 'Point down']],
};
const RADIAL_BTNS: Record<RadialCue, readonly [Exclude<RadialId, 'empty'>, string][]> = {
  hub: [['sunHub', 'Centre rosette'], ['edgeDots', 'Rim dots'], ['oneQuadrant', 'Top cluster']],
  petals: [['thickBar', 'Thick bar'], ['evenPetals', 'Full petals'], ['halfRing', 'Left half']],
  rim: [['tinyChip', 'Bottom chip'], ['lopsided', 'Offset blob'], ['scallopRim', 'Full rim']],
};
const COL_HEX: Record<PaneCol, string> = { R: '#fb7185', A: '#facc15', T: '#14b8a6' };
const TINT_HEX: Record<GlassTint, string> = { R: '#f43f5e', A: '#facc15', B: '#38bdf8' };
const GOAL_INFO: Record<BlendGoal, [string, string]> = { emerald: ['#10b981', 'Emerald'], tangerine: ['#f97316', 'Tangerine'], violet: ['#8b5cf6', 'Violet'] };
const BLEND: Record<GlassTint, Record<GlassTint, [string, string]>> = {
  R: { R: ['#e11d48', 'Deep ruby'], A: ['#f97316', 'Tangerine'], B: ['#8b5cf6', 'Violet'] },
  A: { R: ['#f97316', 'Tangerine'], A: ['#eab308', 'Deep amber'], B: ['#10b981', 'Emerald'] },
  B: { R: ['#8b5cf6', 'Violet'], A: ['#10b981', 'Emerald'], B: ['#0284c7', 'Deep blue'] },
};

function Pane({ x, y, shape, s = 1, fill }: { x: number; y: number; shape: GlassShape; s?: number; fill: string }) {
  const path = shape === 'arch' ? 'M-34 44V-8A34 34 0 0 1 34 -8V44Z'
    : shape === 'diamond' ? 'M0 -48L38 0L0 48L-38 0Z'
    : 'M0 -46L40 -23V23L0 46L-40 23V-23Z';
  const lead = shape === 'arch' ? 'M0 -42V44M-34 4H34' : shape === 'diamond' ? 'M0 -48V48M-38 0H38' : 'M0 -46V46M-40 -23L40 23M40 -23L-40 23';
  return <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#39235e" strokeWidth="2.4" strokeLinejoin="round">
    <path d={path} fill={fill} /><path d={path} fill="#fff" opacity=".2" stroke="none" transform="scale(.72)" />
    <path d={lead} stroke="#39235e" strokeWidth="1.8" opacity=".65" /><path d={path} fill="none" />
  </g>;
}

function Tile({ x, y, id }: { x: number; y: number; id: PaneCol }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect width="42" height="58" rx="7" fill={COL_HEX[id]} stroke="#39235e" strokeWidth="2" />
    <polygon points="6,6 32,6 6,38" fill="#fff" opacity=".32" />
    <line x1="21" y1="0" x2="21" y2="58" stroke="#39235e" strokeWidth="1.2" opacity=".45" />
  </g>;
}

export function GlassBoard({ visual: v, interactive, revealed }: { visual: GlassVisual; interactive: boolean; revealed: boolean }) {
  const [st, setSt] = useState(() => init(v));
  if (st.v !== v) setSt(init(v));
  const live = interactive && !revealed;
  const shape = revealed && v.mode === 'shape' ? v.solved : live ? st.shape : v.mode === 'shape' ? v.start : 'arch';
  const col = revealed && v.mode === 'sequence' ? v.solved : live ? st.col : null;
  const layer = revealed && v.mode === 'layer' ? v.solved : live ? st.layer : null;
  const sym: GlassSymPose = revealed && v.mode === 'symmetry' ? 'mirror' : live ? st.sym : 'blank';
  const radial: RadialId = revealed && v.mode === 'radial' ? v.solved : live ? st.radial : 'empty';

  const labelOf = <T extends string>(arr: readonly [T, string][], k: T) => arr.find(([id]) => id === k)?.[1] ?? '';
  const ev = v.mode === 'shape' ? `Pane: ${labelOf(SHAPES, shape)}${shape === v.goal ? ' · Matches Goal' : ''}`
    : v.mode === 'sequence' ? `End pane: ${col ? `${labelOf(COLS, col)} glass` : 'empty slot'}`
    : v.mode === 'layer' ? (layer ? `${labelOf(TINTS, v.base)} + ${labelOf(TINTS, layer)} → ${BLEND[v.base][layer][1]}` : `${labelOf(TINTS, v.base)} base · choose sheet`)
    : v.mode === 'symmetry' ? (sym === 'blank' ? 'Right arch: clear' : `Right arch: ${labelOf(SYM_BTNS[v.cue], sym)}`)
    : radial === 'empty' ? 'Rose frame: plain glass' : `Rose: ${labelOf(RADIAL_BTNS[v.radialCue], radial)}`;
  const aria = `Stained-glass studio, ${v.mode}. ${revealed ? `Revealed: ${ev}` : live ? ev : 'Ready to design.'}`;

  return <section className="jr-trip jr-glass">
    <svg viewBox="0 0 360 190" role="img" aria-label={aria} fontWeight="800" fontSize="11" fill="#39235e" textAnchor="middle">
      <rect width="360" height="190" rx="18" fill="#fef6e4" stroke={revealed ? '#16a34a' : '#513186'} strokeWidth="2.5" />
      <rect x="14" y="20" width="332" height="146" rx="14" fill="#e0f2fe" />

      {v.mode === 'shape' && <><text x="94" y="38">Goal</text><text x="252" y="38">Your Pane</text>
        <rect x="46" y="44" width="96" height="110" rx="14" fill="#fff" stroke="#7c3aed" strokeWidth="2" />
        <Pane x={94} y={100} shape={v.goal} s={0.74} fill="#fb7185" />
        <rect x="194" y="44" width="116" height="110" rx="14" fill="#fffbeb" stroke="#513186" strokeWidth="2" />
        <Pane x={252} y={100} shape={shape} s={0.82} fill="#38bdf8" /></>}

      {v.mode === 'sequence' && <><rect x="26" y="54" width="308" height="78" rx="12" fill="#fffbeb" stroke="#39235e" strokeWidth="2.8" />
        {v.seq.map((c, i) => <Tile key={i} x={36 + i * 48} y={64} id={c} />)}
        {col ? <Tile x={36 + v.seq.length * 48} y={64} id={col} />
          : <g transform={`translate(${36 + v.seq.length * 48} 64)`}><rect width="42" height="58" rx="7" fill="#fff" stroke="#7c3aed" strokeWidth="2" strokeDasharray="4 3" /><text x="21" y="33">?</text></g>}</>}

      {v.mode === 'layer' && <><text x="86" y="38">Goal Glow</text><text x="242" y="38">Layer Sheet</text>
        <rect x="42" y="44" width="88" height="106" rx="14" fill="#fff" stroke="#7c3aed" strokeWidth="2" />
        <circle cx="86" cy="90" r="28" fill={GOAL_INFO[v.goal][0]} stroke="#39235e" strokeWidth="2.2" />
        <text x="86" y="138">{GOAL_INFO[v.goal][1]}</text>
        <rect x="150" y="44" width="184" height="106" rx="14" fill="#fff" stroke="#513186" strokeWidth="2" />
        <circle cx="215" cy="92" r="34" fill={TINT_HEX[v.base]} fillOpacity=".64" stroke="#39235e" strokeWidth="2.2" />
        {layer ? <><circle cx="269" cy="92" r="34" fill={TINT_HEX[layer]} fillOpacity=".64" stroke="#39235e" strokeWidth="2.2" />
            <path d="M242 71.34A34 34 0 0 0 242 112.66A34 34 0 0 0 242 71.34Z" fill={BLEND[v.base][layer][0]} stroke="#39235e" strokeWidth="1.8" /></>
          : <g><circle cx="269" cy="92" r="34" fill="none" stroke="#7c3aed" strokeWidth="2.2" strokeDasharray="4 3" /><text x="269" y="96">?</text></g>}
        <text x="242" y="140">{layer ? BLEND[v.base][layer][1] : `${labelOf(TINTS, v.base)} + ?`}</text></>}

      {v.mode === 'symmetry' && <><path d="M108 152V84A72 56 0 0 1 252 84V152Z" fill="#fffbeb" stroke="#39235e" strokeWidth="2.8" />
        <line x1="180" y1="28" x2="180" y2="152" stroke="#7c3aed" strokeWidth="2.4" strokeDasharray="5 4" />
        {v.cue === 'topLeaf' && <><polygon points="180,36 146,66 180,66" fill="#fb7185" stroke="#39235e" strokeWidth="1.8" />
          {sym === 'mirror' && <polygon points="180,36 214,66 180,66" fill="#fb7185" stroke="#39235e" strokeWidth="1.8" />}
          {sym === 'altA' && <polygon points="180,146 214,116 180,116" fill="#fb7185" stroke="#39235e" strokeWidth="1.8" />}
          {sym === 'altB' && <rect x="171" y="76" width="18" height="28" rx="6" fill="#fb7185" stroke="#39235e" strokeWidth="1.8" />}</>}
        {v.cue === 'twinGems' && <><polygon points="134,84 146,98 134,112 122,98" fill="#facc15" stroke="#39235e" strokeWidth="1.8" />
          <circle cx="162" cy="98" r="8" fill="#14b8a6" stroke="#39235e" strokeWidth="1.8" />
          {sym === 'mirror' && <><polygon points="226,84 238,98 226,112 214,98" fill="#facc15" stroke="#39235e" strokeWidth="1.8" /><circle cx="198" cy="98" r="8" fill="#14b8a6" stroke="#39235e" strokeWidth="1.8" /></>}
          {sym === 'altA' && <><polygon points="198,84 210,98 198,112 186,98" fill="#facc15" stroke="#39235e" strokeWidth="1.8" /><circle cx="226" cy="98" r="8" fill="#14b8a6" stroke="#39235e" strokeWidth="1.8" /></>}
          {sym === 'altB' && <><polygon points="222,60 234,74 222,88 210,74" fill="#facc15" stroke="#39235e" strokeWidth="1.8" /><circle cx="204" cy="126" r="8" fill="#14b8a6" stroke="#39235e" strokeWidth="1.8" /></>}</>}
        {v.cue === 'cornerArc' && <><path d="M134 84L162 96L134 108Z" fill="#38bdf8" stroke="#39235e" strokeWidth="1.8" />
          {sym === 'mirror' && <path d="M226 84L198 96L226 108Z" fill="#38bdf8" stroke="#39235e" strokeWidth="1.8" />}
          {sym === 'altA' && <path d="M198 84L226 96L198 108Z" fill="#38bdf8" stroke="#39235e" strokeWidth="1.8" />}
          {sym === 'altB' && <path d="M198 84H224L211 110Z" fill="#38bdf8" stroke="#39235e" strokeWidth="1.8" />}</>}
        {sym === 'blank' && <circle cx="212" cy="94" r="11" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3 3" />}</>}

      {v.mode === 'radial' && <g transform="translate(180 92)">
        <circle r="60" fill="#fffbeb" stroke="#39235e" strokeWidth="3" />
        <circle r="33" fill="none" stroke="#cbd5e1" strokeWidth="2" />
        {[0, 45, 90, 135].map(a => <line key={a} y1="-60" y2="60" stroke="#94a3b8" strokeWidth="1.8" transform={`rotate(${a})`} />)}
        {radial === 'sunHub' && <>{[0, 45, 90, 135, 180, 225, 270, 315].map(a => <polygon key={a} points="0,-28 5,-14 -5,-14" fill="#fb7185" stroke="#39235e" strokeWidth="1.4" transform={`rotate(${a})`} />)}<circle r="13" fill="#facc15" stroke="#39235e" strokeWidth="2" /></>}
        {radial === 'edgeDots' && [0, 1, 2].map(i => <circle key={i} cx={-38 + i * 11} cy={22 + i * 9} r="4.5" fill="#fb7185" />)}
        {radial === 'oneQuadrant' && <g fill="#94a3b8"><circle cx="-14" cy="-34" r="7" /><rect x="-4" y="-44" width="12" height="10" /><circle cx="14" cy="-30" r="6" /></g>}
        {radial === 'evenPetals' && [0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => <ellipse key={a} cy="-38" rx="7" ry="15" fill={i % 2 ? '#14b8a6' : '#fb7185'} stroke="#39235e" strokeWidth="1.6" transform={`rotate(${a})`} />)}
        {radial === 'thickBar' && <rect x="-48" y="-8" width="96" height="16" rx="6" fill="#fb7185" stroke="#39235e" strokeWidth="1.8" />}
        {radial === 'halfRing' && [180, 225, 270, 315].map(a => <ellipse key={a} cy="-38" rx="7" ry="15" fill="#14b8a6" stroke="#39235e" strokeWidth="1.6" transform={`rotate(${a})`} />)}
        {radial === 'scallopRim' && <><circle r="50" fill="none" stroke="#14b8a6" strokeWidth="7" strokeDasharray="10 6" />
          {[0, 60, 120, 180, 240, 300].map(a => <circle key={a} cy="-22" r="5.5" fill="#38bdf8" stroke="#39235e" strokeWidth="1.4" transform={`rotate(${a})`} />)}
          <circle r="13" fill="#facc15" stroke="#39235e" strokeWidth="2" /></>}
        {radial === 'lopsided' && <circle cx="24" cy="-12" r="15" fill="#a855f7" stroke="#39235e" strokeWidth="1.8" />}
        {radial === 'tinyChip' && <circle cy="46" r="4.5" fill="#fb7185" />}
      </g>}

      <text x="180" y="180" fill={revealed ? '#15803d' : '#39235e'}>{revealed ? `Revealed · ${ev}` : interactive ? ev : 'Inspect the glass studio'}</text>
    </svg>
    {live && <><output>{ev}</output><div>
      {v.mode === 'shape' && SHAPES.map(([s, lbl]) => <button key={s} type="button" aria-pressed={shape === s} onClick={() => setSt({ ...st, shape: s })}>{lbl}</button>)}
      {v.mode === 'sequence' && COLS.map(([c, lbl]) => <button key={c} type="button" aria-pressed={col === c} onClick={() => setSt({ ...st, col: c })}>{lbl}</button>)}
      {v.mode === 'layer' && TINTS.map(([t, lbl]) => <button key={t} type="button" aria-pressed={layer === t} onClick={() => setSt({ ...st, layer: t })}>{lbl}</button>)}
      {v.mode === 'symmetry' && SYM_BTNS[v.cue].map(([s, lbl]) => <button key={s} type="button" aria-pressed={sym === s} onClick={() => setSt({ ...st, sym: s })}>{lbl}</button>)}
      {v.mode === 'radial' && RADIAL_BTNS[v.radialCue].map(([r, lbl]) => <button key={r} type="button" aria-pressed={radial === r} onClick={() => setSt({ ...st, radial: r })}>{lbl}</button>)}
      <button type="button" onClick={() => setSt(init(v))}>Reset</button>
    </div></>}
  </section>;
}
