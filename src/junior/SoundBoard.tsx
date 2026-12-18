import { useState } from 'react';
import { soundBars, soundDiffs, waveCount, type SoundState, type SoundVisual } from './sound.mts';

function Wave({ x0, x1, y, amp, cycles, dots }: { x0: number; x1: number; y: number; amp: number; cycles: number; dots?: boolean }) {
  const seg = (x1 - x0) / cycles;
  const d = Array.from({ length: cycles }, (_, i) => `M${x0 + i * seg} ${y}Q${x0 + (i + 0.25) * seg} ${y - amp * 2} ${x0 + (i + 0.5) * seg} ${y}T${x0 + (i + 1) * seg} ${y}`).join('');
  return <g>
    <path d={d} fill="none" stroke="#2563eb" strokeWidth="2.8" strokeLinecap="round" />
    {dots && Array.from({ length: cycles }, (_, i) => <circle key={i} cx={x0 + (i + 0.25) * seg} cy={y - amp} r="3.4" fill="#f97316" stroke="#7c2d12" strokeWidth="1.2" />)}
  </g>;
}

const btn = (label: string, on: boolean, click: () => void) => <button type="button" key={label} aria-pressed={on} onClick={click}>{label}</button>;

function describe(v: SoundVisual, a: SoundState, showResult: boolean): [string, string] {
  if (v.mode === 'vibrate') return a.action === 'tap' ? ['Drum tapped · skin shakes, beads jump', 'Drum tapped. Skin vibrates with motion arcs and beads bounce up.']
    : a.action === 'hold' ? ['Held still · shaking and beads stop', 'Hand holds drum still. Zero motion arcs and beads rest on skin.']
    : ['Drum still · beads rest on skin', 'Drum at rest. Flat skin, zero motion arcs, beads sit still.'];
  if (v.mode === 'loud') {
    const b = soundBars(a.pluck);
    return b === 0 ? ['At rest · 0/3 sound bars', 'String at rest. Flat line with zero arcs and 0 of 3 loudness bars.']
      : b === 1 ? ['Soft pluck · small wiggle, 1/3 bar', 'Soft pluck. Small wiggle envelope, 1 sound arc, 1 of 3 loudness bars.']
      : ['Hard pluck · wide wiggle, 3/3 bars', 'Hard pluck. Wide wiggle envelope, 3 sound arcs, 3 of 3 loudness bars.'];
  }
  if (v.mode === 'pitch') { const n = waveCount('pitch', a); return [`${a.pitch[0].toUpperCase() + a.pitch.slice(1)} pitch · ${n} waves`, `${a.pitch} pitch showing ${n} complete waves in the 10 ms window.`]; }
  if (v.mode === 'length') { const n = waveCount('length', a); return [`${a.len[0].toUpperCase() + a.len.slice(1)} string · ${n} waves`, `Bridge set to ${a.len} string, vibrating with ${n} waves in 10 milliseconds.`]; }
  const d = soundDiffs(v.compare!, a), fair = d.length === 0 ? 'Same setup on A and B' : d.length === 1 ? `Fair test · only ${d[0]} differs` : `Unfair · ${d.length} changed (${d.join(', ')})`;
  return [showResult ? fair : 'Compare strings A and B', `String A: ${v.compare!.len}, ${v.compare!.pluck}, ${v.compare!.len==='long'?'lower':'higher'} pitch. String B: ${a.len}, ${a.pluck}, ${a.len==='long'?'lower':'higher'} pitch.${showResult ? ' ' + fair : ''}`];
}

export function SoundBoard({ visual: v, interactive, revealed }: { visual: SoundVisual; interactive: boolean; revealed: boolean }) {
  const [st, setSt] = useState(v.initial);
  const live = interactive && !revealed, active = revealed ? v.solution : live ? st : v.initial;
  const [status, aria] = describe(v, active, live || revealed);
  const n = v.mode==='pitch'||v.mode==='length'?waveCount(v.mode,active):0, bars = soundBars(active.pluck);
  const bx = active.len === 'long' ? 316 : active.len === 'medium' ? 180 : 135;

  return <section className="jr-trip jr-sound" aria-label="Sound lab">
    <svg viewBox="0 0 360 184" role="img" aria-label={aria} textAnchor="middle" fontWeight="800" fontSize="13" fill="#283057">
      <rect width="360" height="184" rx="18" fill="#eef6ff" />
      <rect y="144" width="360" height="40" rx="10" fill="#fde68a" />
      <text x="180" y="21">{live?({vibrate:'Watch the beads',loud:'Watch the sound meter',pitch:'Count the peaks',length:'Slide the bridge',fair:'Compare A and B'})[v.mode]:status}</text>
      {v.mode === 'vibrate' && <>
        <path d="M116 86h128l-10 58H126Z" fill="#fb7185" stroke="#881337" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M120 92l24 48 24-48 24 48 24-48 20 48" fill="none" stroke="#fef08a" strokeWidth="2.4" strokeLinejoin="round" />
        <ellipse cx="180" cy="86" rx="64" ry="11" fill="#fffbeb" stroke="#78350f" strokeWidth="2.4" />
        {active.action === 'tap' && <>
          <path d="M116 81q64-12 128 0M116 91q64 12 128 0" fill="none" stroke="#0284c7" strokeWidth="2" strokeDasharray="4 3" />
          {[0, 1, 2].map(i => <g key={i} fill="none" stroke="#0284c7" strokeWidth="2.4" strokeLinecap="round">
            <path d={`M${98 - i * 10} ${74 - i * 4}a18 18 0 0 0 0 28`} /><path d={`M${262 + i * 10} ${74 - i * 4}a18 18 0 0 1 0 28`} />
          </g>)}
        </>}
        {active.action === 'hold' && <><rect x="158" y="54" width="44" height="28" rx="10" fill="#fde047" stroke="#92400e" strokeWidth="2.2" /><text x="180" y="72" fontSize="10" fill="#78350f">HOLD</text></>}
        {[140, 165, 195, 220].map((cx, i) => { const dy = active.action === 'tap' ? 24 + (i % 2) * 10 : 0; return <g key={cx}>{dy > 0 && <line x1={cx} y1="81" x2={cx} y2={86 - dy} stroke="#0284c7" strokeWidth="1.5" strokeDasharray="3 2" />}<circle cx={cx} cy={81 - dy} r="4.8" fill="#f97316" stroke="#7c2d12" strokeWidth="1.5" /></g>; })}
      </>}
      {v.mode === 'loud' && <>
        <rect x="30" y="70" width="222" height="74" rx="12" fill="#f59e0b" stroke="#78350f" strokeWidth="2.4" /><circle cx="141" cy="107" r="24" fill="#78350f" />
        {[50, 232].map(px => <circle key={px} cx={px} cy={107} r="5" fill="#fffbeb" stroke="#39235e" strokeWidth="2" />)}
        {bars === 0 ? <line x1="50" y1="107" x2="232" y2="107" stroke="#fff" strokeWidth="3" /> : <>
          <path d={`M50 107Q141 ${107 - bars * 12} 232 107`} fill="none" stroke="#fff" strokeWidth="3" />
          <path d={`M50 107Q141 ${107 + bars * 12} 232 107`} fill="none" stroke="#e0f2fe" strokeWidth="2" strokeDasharray="5 3" />
          {Array.from({ length: bars }, (_, i) => <path key={i} d={`M${256 + i * 9} ${96 - i * 6}a${14 + i * 8} ${14 + i * 8} 0 0 1 0 ${22 + i * 12}`} fill="none" stroke="#0284c7" strokeWidth="2.4" strokeLinecap="round" />)}
        </>}
        <rect x="292" y="48" width="44" height="96" rx="10" fill="#fff" stroke="#39235e" strokeWidth="2" />
        {[3, 2, 1].map(b => <rect key={b} x="300" y={136 - b * 24} width="28" height="18" rx="4" fill={bars >= b ? ['#22c55e', '#facc15', '#ef4444'][b - 1] : '#e2e8f0'} stroke={bars >= b ? '#39235e' : '#94a3b8'} strokeWidth="1.6" strokeDasharray={bars >= b ? undefined : '3 2'} />)}
        <text x="314" y="61" fontSize="11">{bars}/3</text>
      </>}
      {v.mode === 'pitch' && <>
        <rect x="22" y="126" width="56" height="18" rx="4" fill="#94a3b8" stroke="#334155" strokeWidth="2" />
        {Array.from({ length: n / 2 }, (_, i) => <line key={i} x1="50" y1="126" x2={44 + i * 6} y2="54" stroke="#60a5fa" strokeWidth="2.5" strokeLinecap="round" />)}
        <line x1="50" y1="126" x2="50" y2="52" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
        <rect x="96" y="46" width="244" height="92" rx="12" fill="#fff" stroke="#39235e" strokeWidth="2.2" />
        <line x1="104" y1="92" x2="332" y2="92" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 3" />
        <Wave x0={108} x1={328} y={92} amp={24} cycles={n} dots /><text x="218" y="158" fontSize="12">10 ms window · {n} waves</text>
      </>}
      {v.mode === 'length' && <>
        <rect x="28" y="68" width="304" height="72" rx="10" fill="#fbbf24" stroke="#78350f" strokeWidth="2.4" />
        {[44, 316].map(px => <circle key={px} cx={px} cy="104" r="6" fill="#fffbeb" stroke="#39235e" strokeWidth="2" />)}
        {bx < 316 && <line x1={bx} y1="104" x2="316" y2="104" stroke="#64748b" strokeWidth="2.4" strokeDasharray="5 4" />}
        <path d={'M44 104 Q'+((44+bx)/2)+' 75 '+bx+' 104'} stroke="#253499" strokeWidth="3" fill="none"/>
        <Wave x0={50} x1={173} y={49} amp={12} cycles={n} dots />
        {bx < 316 && <path d={`M${bx - 8} 138h16l-8-20Z`} fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.8" />}
        {[[120, 'Short'], [192, 'Medium'], [312, 'Long']].map(([tx, label]) => <text key={String(label)} x={Number(tx)} y="162" fontSize="11">{label}</text>)}
        <text x="261" y="54" fontSize="15">{n} waves in 10 ms</text>
      </>}
      {v.mode === 'fair' && [v.compare!, active].map((rowSt, row) => {
        const y = row ? 116 : 64, rbx = rowSt.len === 'long' ? 242 : 144, rb = soundBars(rowSt.pluck);
        return <g key={row}>
          <text x="18" y={y + 5} fontSize="15">{row ? 'B' : 'A'}</text>
          <rect x="34" y={y - 20} width="220" height="40" rx="8" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
          <text x="142" y={y-6} fontSize="12">{rowSt.len==='long'?'Lower pitch':'Higher pitch'}</text>
          <circle cx="44" cy={y} r="4.5" fill="#fffbeb" stroke="#39235e" strokeWidth="1.6" />
          {rbx < 242 && <line x1={rbx} y1={y} x2="242" y2={y} stroke="#64748b" strokeWidth="2" strokeDasharray="4 3" />}
          <path d={'M44 '+y+' Q'+((44+rbx)/2)+' '+(y+rb*7)+' '+rbx+' '+y} fill="none" stroke="#253499" strokeWidth="3"/>
          {rbx < 242 && <path d={`M${rbx - 6} ${y + 18}h12l-6-13Z`} fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.5" />}
          <rect x="262" y={y - 18} width="84" height="36" rx="8" fill="#fff" stroke="#39235e" strokeWidth="1.8" />
          <text x="304" y={y - 2} fontSize="11">{rowSt.len === 'long' ? 'Long' : 'Short'} · {rowSt.pluck}</text>
          {[0, 1, 2].map(b => <rect key={b} x={281 + b * 16} y={y + 4} width="12" height="8" rx="2" fill={rb > b ? '#22c55e' : '#e2e8f0'} stroke="#39235e" strokeWidth="1" />)}
        </g>;
      })}
    </svg>
    {live && <><output>{status}</output><div>
      {v.mode === 'vibrate' && <>{btn('Still', st.action === 'still', () => setSt({ ...st, action: 'still' }))}{btn('Tap drum', st.action === 'tap', () => setSt({ ...st, action: 'tap' }))}{btn('Hold still', st.action === 'hold', () => setSt({ ...st, action: 'hold' }))}</>}
      {v.mode === 'loud' && <>{btn('Rest', st.pluck === 'rest', () => setSt({ ...st, pluck: 'rest' }))}{btn('Soft pluck', st.pluck === 'soft', () => setSt({ ...st, pluck: 'soft' }))}{btn('Hard pluck', st.pluck === 'hard', () => setSt({ ...st, pluck: 'hard' }))}</>}
      {v.mode === 'pitch' && <>{btn('Low', st.pitch === 'low', () => setSt({ ...st, pitch: 'low' }))}{btn('Mid', st.pitch === 'mid', () => setSt({ ...st, pitch: 'mid' }))}{btn('High', st.pitch === 'high', () => setSt({ ...st, pitch: 'high' }))}</>}
      {v.mode === 'length' && <>{btn('Long', st.len === 'long', () => setSt({ ...st, len: 'long' }))}{btn('Medium', st.len === 'medium', () => setSt({ ...st, len: 'medium' }))}{btn('Short', st.len === 'short', () => setSt({ ...st, len: 'short' }))}</>}
      {v.mode === 'fair' && <>{btn('Long', st.len === 'long', () => setSt({ ...st, len: 'long' }))}{btn('Short', st.len === 'short', () => setSt({ ...st, len: 'short' }))}{btn('Soft', st.pluck === 'soft', () => setSt({ ...st, pluck: 'soft' }))}{btn('Hard', st.pluck === 'hard', () => setSt({ ...st, pluck: 'hard' }))}</>}
      <button type="button" onClick={() => setSt(v.initial)}>Reset</button>
    </div></>}
  </section>;
}
