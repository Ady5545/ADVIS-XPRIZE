import { useState } from 'react';
import type { BowId, KiteShape, KiteVisual, MotifCue, MotifId, SkyId, SymCue, SymPose, ToneId } from './kites.mts';

type St = { v: KiteVisual; shape: KiteShape; bow: BowId | null; sym: SymPose; tone: ToneId; motif: MotifId };
const init = (v: KiteVisual): St => ({
  v, shape: v.mode === 'shape' ? v.start : 'diamond', bow: null, sym: 'blank', tone: 'blend', motif: 'empty',
});

const SHAPES: readonly [KiteShape, string][] = [['diamond', 'Diamond'], ['delta', 'Delta'], ['hex', 'Hexagon']];
const BOWS: readonly [BowId, string][] = [['R', 'Coral'], ['G', 'Gold'], ['T', 'Teal']];
const SYM_BTNS: Record<SymCue, readonly [Exclude<SymPose, 'blank'>, string][]> = {
  topCorner: [['altA', 'Low tip'], ['mirror', 'Top corner'], ['altB', 'On spine']],
  outerTip: [['altA', 'Swap shapes'], ['altB', 'Shift height'], ['mirror', 'Mirror tip']],
  inwardFlag: [['altA', 'Outward'], ['mirror', 'Inward'], ['altB', 'Point down']],
};
const CONTRAST_BTNS: Record<SkyId, readonly [ToneId, string][]> = {
  paleSun: [['mid', 'Soft peach'], ['pop', 'Deep crimson'], ['blend', 'Pale cream']],
  nightSky: [['pop', 'Bright gold'], ['mid', 'Dusk purple'], ['blend', 'Dark navy']],
  mistSea: [['mid', 'Cool lilac'], ['blend', 'Sky blue'], ['pop', 'Warm tangerine']],
};
const MOTIF_BTNS: Record<MotifCue, readonly [Exclude<MotifId, 'empty'>, string][]> = {
  center: [['edges', 'Edge dots'], ['centerSun', 'Centre sun'], ['clutter', 'Corner clutter']],
  border: [['blob', 'Corner blob'], ['chevron', 'Even chevron'], ['oneSide', 'Left stripe']],
  frame: [['crooked', 'Crooked stack'], ['speck', 'Tiny speck'], ['framedStar', 'Framed star']],
};
const TONE_HEX: Record<SkyId, Record<ToneId, [string, string]>> = {
  paleSun: { blend: ['#fef9c3', '#fde68a'], mid: ['#fdba74', '#fb923c'], pop: ['#e11d48', '#fbbf24'] },
  nightSky: { blend: ['#312e81', '#4338ca'], mid: ['#7e22ce', '#a855f7'], pop: ['#facc15', '#fb7185'] },
  mistSea: { blend: ['#7dd3fc', '#e0f2fe'], mid: ['#c084fc', '#e9d5ff'], pop: ['#f97316', '#fde047'] },
};
const SKY_INFO: Record<SkyId, [string, string]> = { paleSun: ['#fffbeb', 'sunny sky'], nightSky: ['#1e1b4b', 'night sky'], mistSea: ['#bae6fd', 'misty sky'] };

function KitePoly({ x, y, shape, s = 1, fill, accent = '#fde047', stroke = '#39235e' }: {
  x: number; y: number; shape: KiteShape; s?: number; fill: string; accent?: string; stroke?: string;
}) {
  const pts = shape === 'diamond' ? '0,-54 42,-8 0,58 -42,-8' : shape === 'delta' ? '0,-48 54,40 -54,40' : '0,-50 43,-25 43,25 0,50 -43,25 -43,-25';
  const spars = shape === 'diamond' ? 'M0 -54V58M-42 -8H42' : shape === 'delta' ? 'M0 -48V40M-26 12H26' : 'M0 -50V50M-43 -25L43 25M43 -25L-43 25';
  return <g transform={`translate(${x} ${y}) scale(${s})`} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round">
    <polygon points={pts} fill={fill} /><path d={spars} stroke={accent} strokeWidth="2" opacity=".85" /><polygon points={pts} fill="none" />
  </g>;
}

function Bow({ x, y, id }: { x: number; y: number; id: BowId }) {
  if (id === 'R') return <path transform={`translate(${x} ${y})`} d="M-11 -7L0 0L-11 7ZM11 -7L0 0L11 7Z" fill="#fb7185" stroke="#39235e" strokeWidth="1.8" strokeLinejoin="round" />;
  if (id === 'G') return <polygon transform={`translate(${x} ${y})`} points="0,-10 9,0 0,10 -9,0" fill="#facc15" stroke="#39235e" strokeWidth="1.8" />;
  return <g transform={`translate(${x} ${y})`}><circle r="8.5" fill="#14b8a6" stroke="#39235e" strokeWidth="1.8" /><circle r="3" fill="#fff" /></g>;
}

export function KiteBoard({ visual: v, interactive, revealed }: { visual: KiteVisual; interactive: boolean; revealed: boolean }) {
  const [st, setSt] = useState(() => init(v));
  if (st.v !== v) setSt(init(v));
  const live = interactive && !revealed;
  const shape = revealed && v.mode === 'shape' ? v.solved : live ? st.shape : v.mode === 'shape' ? v.start : 'diamond';
  const bow = revealed && v.mode === 'tail' ? v.solved : live ? st.bow : null;
  const sym: SymPose = revealed && v.mode === 'symmetry' ? 'mirror' : live ? st.sym : 'blank';
  const tone: ToneId = revealed && v.mode === 'contrast' ? 'pop' : live ? st.tone : 'blend';
  const motif: MotifId = revealed && v.mode === 'motif' ? v.solved : live ? st.motif : 'empty';

  const labelOf = <T extends string>(arr: readonly [T, string][], k: T) => arr.find(([id]) => id === k)?.[1] ?? '';
  const ev = v.mode === 'shape' ? `Frame: ${labelOf(SHAPES, shape)}${shape === v.goal ? ' · Matches Goal' : ''}`
    : v.mode === 'tail' ? `Tail end: ${bow ? `${labelOf(BOWS, bow)} bow` : 'empty slot'}`
    : v.mode === 'symmetry' ? (sym === 'blank' ? 'Right wing: blank' : `Right wing: ${labelOf(SYM_BTNS[v.cue], sym)}`)
    : v.mode === 'contrast' ? `${labelOf(CONTRAST_BTNS[v.sky], tone)} on ${SKY_INFO[v.sky][1]}`
    : motif === 'empty' ? 'Sail: plain canvas' : `Sail: ${labelOf(MOTIF_BTNS[v.motifCue], motif)}`;
  const aria = `Kite studio, ${v.mode}. ${revealed ? `Revealed: ${ev}` : live ? ev : 'Ready to design.'}`;
  const [skyBg] = v.mode === 'contrast' ? SKY_INFO[v.sky] : ['#e0f2fe', ''];

  return <section className="jr-trip jr-kites">
    <svg viewBox="0 0 360 190" role="img" aria-label={aria} fontWeight="800" fontSize="11" fill="#39235e" textAnchor="middle">
      <rect width="360" height="190" rx="18" fill="#fef6e4" stroke={revealed ? '#16a34a' : '#513186'} strokeWidth="2.5" />
      <rect x="14" y="22" width="332" height="142" rx="14" fill={skyBg} />
      {v.mode === 'contrast' && v.sky === 'nightSky'
        ? <>{[[64, 48], [116, 66], [284, 52], [308, 108]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r="2.2" fill="#fde68a" />)}<circle cx="68" cy="52" r="13" fill="#fde68a" /></>
        : <><ellipse cx="72" cy="50" rx="22" ry="10" fill="#fff" opacity=".82" /><ellipse cx="294" cy="56" rx="25" ry="10" fill="#fff" opacity=".82" /></>}

      {v.mode === 'shape' && <><text x="95" y="42">Goal</text><text x="252" y="42">Your Kite</text>
        <rect x="48" y="48" width="94" height="104" rx="14" fill="#fff" stroke="#7c3aed" strokeWidth="2" />
        <KitePoly x={95} y={100} shape={v.goal} s={0.72} fill="#fb7185" />
        <path d="M252 130Q244 146 258 158" fill="none" stroke="#7c3aed" strokeWidth="2.2" strokeLinecap="round" />
        <KitePoly x={252} y={92} shape={shape} s={0.84} fill="#38bdf8" /></>}

      {v.mode === 'tail' && <><g transform="translate(86 68) rotate(-20)"><KitePoly x={0} y={0} shape="diamond" s={0.62} fill="#38bdf8" /></g>
        <path d="M108 104Q182 146 314 96" fill="none" stroke="#513186" strokeWidth="2.4" strokeLinecap="round" />
        {v.seq.map((b, i) => <Bow key={i} x={136 + i * 33} y={118 - (i % 2) * 5} id={b} />)}
        {bow ? <Bow x={136 + v.seq.length * 33} y={108} id={bow} />
          : <g transform={`translate(${136 + v.seq.length * 33} 108)`}><circle r="11" fill="#fff" stroke="#7c3aed" strokeWidth="2" strokeDasharray="3 2" /><text y="4">?</text></g>}</>}

      {v.mode === 'symmetry' && <><KitePoly x={180} y={92} shape="diamond" s={1.08} fill="#fffbeb" accent="#cbd5e1" />
        <line x1="180" y1="30" x2="180" y2="156" stroke="#7c3aed" strokeWidth="2.4" strokeDasharray="5 4" />
        {v.cue === 'topCorner' && <><polygon points="180,38 152,68 180,68" fill="#fb7185" stroke="#39235e" strokeWidth="1.8" />
          {sym === 'mirror' && <polygon points="180,38 208,68 180,68" fill="#fb7185" stroke="#39235e" strokeWidth="1.8" />}
          {sym === 'altA' && <polygon points="180,148 208,118 180,118" fill="#fb7185" stroke="#39235e" strokeWidth="1.8" />}
          {sym === 'altB' && <circle cx="180" cy="84" r="10" fill="#fb7185" stroke="#39235e" strokeWidth="1.8" />}</>}
        {v.cue === 'outerTip' && <><polygon points="142,76 146,84 154,85 148,91 149,99 142,95 135,99 136,91 130,85 138,84" fill="#facc15" stroke="#39235e" strokeWidth="1.6" />
          <circle cx="164" cy="92" r="7" fill="#14b8a6" stroke="#39235e" strokeWidth="1.8" />
          {sym === 'mirror' && <><polygon points="218,76 222,84 230,85 224,91 225,99 218,95 211,99 212,91 206,85 214,84" fill="#facc15" stroke="#39235e" strokeWidth="1.6" /><circle cx="196" cy="92" r="7" fill="#14b8a6" stroke="#39235e" strokeWidth="1.8" /></>}
          {sym === 'altA' && <><polygon points="196,76 200,84 208,85 202,91 203,99 196,95 189,99 190,91 184,85 192,84" fill="#facc15" stroke="#39235e" strokeWidth="1.6" /><circle cx="218" cy="92" r="7" fill="#14b8a6" stroke="#39235e" strokeWidth="1.8" /></>}
          {sym === 'altB' && <><polygon points="204,54 208,62 216,63 210,69 211,77 204,73 197,77 198,69 192,63 200,62" fill="#facc15" stroke="#39235e" strokeWidth="1.6" /><circle cx="206" cy="116" r="7" fill="#14b8a6" stroke="#39235e" strokeWidth="1.8" /></>}</>}
        {v.cue === 'inwardFlag' && <><path d="M142 78L162 88L142 98Z" fill="#fb7185" stroke="#39235e" strokeWidth="1.8" />
          {sym === 'mirror' && <path d="M218 78L198 88L218 98Z" fill="#fb7185" stroke="#39235e" strokeWidth="1.8" />}
          {sym === 'altA' && <path d="M198 78L218 88L198 98Z" fill="#fb7185" stroke="#39235e" strokeWidth="1.8" />}
          {sym === 'altB' && <path d="M196 78H216L206 98Z" fill="#fb7185" stroke="#39235e" strokeWidth="1.8" />}</>}
        {sym === 'blank' && <circle cx="204" cy="88" r="10" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3 3" />}</>}

      {v.mode === 'contrast' && <><path d="M180 140Q166 154 188 162" fill="none" stroke="#94a3b8" strokeWidth="2.2" strokeLinecap="round" />
        <KitePoly x={180} y={88} shape="diamond" s={0.95} fill={TONE_HEX[v.sky][tone][0]} accent={TONE_HEX[v.sky][tone][1]} stroke={v.sky === 'nightSky' && tone === 'blend' ? '#4f46e5' : '#39235e'} /></>}

      {v.mode === 'motif' && <><KitePoly x={180} y={92} shape="diamond" s={1.08} fill="#fffbeb" accent="#cbd5e1" />
        {motif === 'centerSun' && <g transform="translate(180 84)">{[0, 45, 90, 135].map(a => <line key={a} y1="-22" y2="22" stroke="#f59e0b" strokeWidth="3.5" transform={`rotate(${a})`} />)}<circle r="13" fill="#facc15" stroke="#39235e" strokeWidth="2" /></g>}
        {motif === 'edges' && <>{[0, 1, 2].map(i => <circle key={i} cx={152 + i * 10} cy={104 + i * 12} r="3.5" fill="#fb7185" />)}</>}
        {motif === 'clutter' && <g fill="#94a3b8"><circle cx="160" cy="64" r="6" /><rect x="163" y="54" width="12" height="9" /><circle cx="155" cy="75" r="5" /></g>}
        {motif === 'chevron' && <polygon points="180,44 214,84 180,138 146,84" fill="none" stroke="#14b8a6" strokeWidth="5" strokeDasharray="7 5" />}
        {motif === 'blob' && <circle cx="204" cy="84" r="13" fill="#fb7185" stroke="#39235e" strokeWidth="1.8" />}
        {motif === 'oneSide' && <line x1="148" y1="84" x2="176" y2="48" stroke="#fb7185" strokeWidth="5" strokeLinecap="round" />}
        {motif === 'framedStar' && <><path d="M150 74Q158 88 150 102M210 74Q202 88 210 102" fill="none" stroke="#14b8a6" strokeWidth="4" strokeLinecap="round" />
          <polygon points="180,68 185,79 197,80 188,88 190,100 180,94 170,100 172,88 163,80 175,79" fill="#facc15" stroke="#39235e" strokeWidth="1.8" /></>}
        {motif === 'crooked' && <g fill="#a855f7"><rect x="194" y="72" width="10" height="10" /><circle cx="202" cy="94" r="5" /></g>}
        {motif === 'speck' && <circle cx="180" cy="136" r="3.5" fill="#fb7185" />}</>}

      <text x="180" y="180" fill={revealed ? '#15803d' : '#39235e'}>{revealed ? `Revealed · ${ev}` : interactive ? ev : 'Inspect the kite studio'}</text>
    </svg>
    {live && <><output>{ev}</output><div>
      {v.mode === 'shape' && SHAPES.map(([s, lbl]) => <button key={s} type="button" aria-pressed={shape === s} onClick={() => setSt({ ...st, shape: s })}>{lbl}</button>)}
      {v.mode === 'tail' && BOWS.map(([b, lbl]) => <button key={b} type="button" aria-pressed={bow === b} onClick={() => setSt({ ...st, bow: b })}>{lbl}</button>)}
      {v.mode === 'symmetry' && SYM_BTNS[v.cue].map(([s, lbl]) => <button key={s} type="button" aria-pressed={sym === s} onClick={() => setSt({ ...st, sym: s })}>{lbl}</button>)}
      {v.mode === 'contrast' && CONTRAST_BTNS[v.sky].map(([t, lbl]) => <button key={t} type="button" aria-pressed={tone === t} onClick={() => setSt({ ...st, tone: t })}>{lbl}</button>)}
      {v.mode === 'motif' && MOTIF_BTNS[v.motifCue].map(([m, lbl]) => <button key={m} type="button" aria-pressed={motif === m} onClick={() => setSt({ ...st, motif: m })}>{lbl}</button>)}
      <button type="button" onClick={() => setSt(init(v))}>Reset</button>
    </div></>}
  </section>;
}
