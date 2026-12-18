import { useState } from 'react';
import type { MaterialVisual, TowelSetup } from './materials.mts';

type State = { v: MaterialVisual; tested: number[]; picked: number; pressed: boolean; dropped: boolean; phase: 'start' | 'pull' | 'release'; b: TowelSetup; ran: boolean };
const init = (v: MaterialVisual): State => ({ v, tested: [], picked: 0, pressed: false, dropped: false, phase: 'start', b: v.mode === 'towel' ? v.bStart : { sheets: 1, water: 20 }, ran: false });
const btn = (label: string, on: boolean, click: () => void) => <button type="button" key={label} aria-pressed={on} onClick={click}>{label}</button>;

export function MaterialBoard({ visual: v, interactive, revealed }: { visual: MaterialVisual; interactive: boolean; revealed: boolean }) {
  const [s, setS] = useState(() => init(v));
  if (s.v !== v) setS(init(v));
  const live = interactive && !revealed;
  const shown = v.mode === 'surface' ? (revealed ? v.samples.map((_, i) => i) : live ? s.tested : []) : [];
  const pick = v.mode !== 'surface' && v.mode !== 'towel' ? (revealed ? v.solution : live ? s.picked : 0) : 0;
  const on = revealed ? true : live ? (v.mode === 'bend' ? s.pressed : s.dropped) : false;
  const ph = v.mode === 'stretch' ? (revealed ? v.revealPhase : live ? s.phase : 'start') : 'start';
  const b = v.mode === 'towel' ? (revealed ? v.bSolution : live ? s.b : v.bStart) : { sheets: 1, water: 20 };
  const ran = v.mode === 'towel' ? (revealed || (live && s.ran)) : false;
  const diffs = v.mode === 'towel' ? [...(b.sheets !== v.a.sheets ? ['sheets'] : []), ...(b.water !== v.a.water ? ['water'] : [])] : [];
  const fair = diffs.length === 0;
  const [status, aria]: [string, string] = v.mode === 'surface'
    ? [shown.length ? shown.map(i => `${v.samples[i].label} ${v.samples[i].marks} ${v.samples[i].marks===1?'mark':'marks'}`).join(' · ') : 'Pick a surface to test',
       `Surface bench. ${shown.length ? shown.map(i => `${v.samples[i].label} slid ${v.samples[i].marks} marks`).join(', ') : `Samples: ${v.samples.map(x => x.label).join(', ')}. Untested`}.${revealed ? ` Answer: ${v.samples[v.solution].label}.` : ''}`]
    : v.mode === 'bend' ? (() => { const c = v.samples[pick], d = !on ? 'unpressed' : c.flex === 'rigid' ? 'stays rigid' : c.flex === 'mid' ? 'sags slightly' : 'bends down'; return [`${c.label} · ${on ? d : 'ready — press tip'}`, `Bend clamp with ${c.label}. ${d}.`]; })()
    : v.mode === 'soak' ? (() => { const c = v.samples[pick]; return [`${c.label} · ${on ? `${c.soaked}/4 soaked, ${4 - c.soaked} on top` : 'dry — drop water'}`, `Absorbency pad for ${c.label}. ${on ? `${c.soaked} of 4 drops soaked, ${4 - c.soaked} beaded on top` : 'Dry pad, 0 drops'}.`]; })()
    : v.mode === 'stretch' ? (() => { const c = v.samples[pick], cm = ph === 'pull' ? c.pullCm : ph === 'release' ? c.releaseCm : 2; return [`${c.label} · ${ph === 'start' ? '2 cm start' : ph === 'pull' ? `pulled to ${cm} cm` : `released: ${cm} cm`}`, `Stretch ruler with ${c.label} at ${cm} cm (${ph}).`]; })()
    : [!ran ? `A: ${v.a.sheets} sheet, ${v.a.water} mL · B: ${b.sheets} ${b.sheets===1?'sheet':'sheets'}, ${b.water} mL` : fair ? `Fair test · A ${v.soakA} mL vs B ${v.soakB} mL` : `Unfair · ${diffs.join(' & ')} differ`,
       `Paper towel test. A ${v.a.sheets} sheet ${v.a.water} mL, B ${b.sheets} sheet ${b.water} mL. ${ran ? (fair ? `Fair test: A soaked ${v.soakA} mL, B soaked ${v.soakB} mL` : `Unfair: ${diffs.join(' and ')} differ`) : 'Not tested'}.`];

  return <section className="jr-trip jr-materials" aria-label="Material lab">
    <svg viewBox="0 0 360 184" role="img" aria-label={aria} textAnchor="middle" fontWeight="800" fontSize="11" fill="#281847">
      <rect width="360" height="184" rx="18" fill="#eef7ff" />
      {v.mode === 'surface' && <>
        <text x="180" y="18" fontSize="13">{revealed ? 'Slide results' : 'Push block on each strip'}</text>
        <line x1="88" y1="28" x2="88" y2="162" stroke="#475569" strokeWidth="2" strokeDasharray="4 3" />
        {[1, 2, 3, 4].map(m => <g key={m}><line x1={88 + m * 48} y1="28" x2={88 + m * 48} y2="162" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 3" /><text x={88 + m * 48} y="175" fontSize="10">{m}</text></g>)}
        {v.samples.map((sp, i) => {
          const y = 48 + i * 44, slid = shown.includes(i), bx = slid ? 88 + sp.marks * 48 - 13 : 88;
          const texD = sp.tex === 'rough' ? Array.from({ length: 18 }, (_, k) => `M${92 + k * 12} ${y - 4}l6 -5l6 5`).join('') : sp.tex === 'mid' ? Array.from({ length: 11 }, (_, k) => `M${92 + k * 20} ${y - 4}q5 -4 10 0`).join('') : `M94 ${y + 1}H316`;
          return <g key={sp.label}><text x="44" y={y + 4} fontSize="10">{sp.label}</text>
            <rect x="88" y={y - 4} width="234" height="14" rx="4" fill={sp.fill} stroke="#334155" strokeWidth="1.6" />
            <path d={texD} fill="none" stroke={sp.tex === 'smooth' ? '#fff' : '#334155'} strokeWidth="1.6" strokeLinecap="round" />
            {slid && <line x1="88" y1={y - 12} x2={bx} y2={y - 12} stroke="#ea580c" strokeWidth="2.4" strokeDasharray="4 3" />}
            <rect x={bx} y={y - 20} width="26" height="16" rx="3" fill="#ff9f43" stroke="#5b2e16" strokeWidth="1.8" />
            {revealed && i === v.solution && <text x="342" y={y + 4} fontSize="15" fill="#15803d">✓</text>}</g>;
        })}
      </>}
      {v.mode === 'bend' && (() => {
        const cur = v.samples[pick], d = !on || cur.flex === 'rigid' ? 'M92 84H290' : cur.flex === 'mid' ? 'M92 84Q191 89 290 114' : 'M92 84Q191 95 290 148';
        return <><text x="180" y="22" fontSize="13">{cur.label} · {!on ? 'Unpressed' : cur.flex === 'rigid' ? 'Stays rigid' : cur.flex === 'mid' ? 'Sags slightly' : 'Bends down'}</text>
          <rect x="16" y="88" width="76" height="78" rx="8" fill="#cbd5e1" stroke="#334155" strokeWidth="2" /><rect x="50" y="64" width="42" height="24" rx="5" fill="#475569" stroke="#1e293b" strokeWidth="2" />
          <line x1="92" y1="84" x2="316" y2="84" stroke="#475569" strokeWidth="2" strokeDasharray="5 4" /><text x="336" y="88">Flat</text>
          <path d={d} fill="none" stroke="#334155" strokeWidth="14" strokeLinecap="round" /><path d={d} fill="none" stroke={cur.fill} strokeWidth="10" strokeLinecap="round" />
          {on && <path d="M290 48V74M284 68l6 7l6-7" fill="none" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" />}
          {on && cur.flex === 'rigid' && <text x="290" y="108" fill="#15803d">RIGID =</text>}</>;
      })()}
      {v.mode === 'soak' && (() => {
        const cur = v.samples[pick];
        return <><text x="150" y="20" fontSize="13">{cur.label} · {on ? `${cur.soaked}/4 soaked` : 'Dry pad'}</text>
          <path d="M144 28h12v14l-6 10l-6-10Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.8" />
          <rect x="44" y="140" width="212" height="16" rx="5" fill="#94a3b8" stroke="#334155" strokeWidth="2" /><rect x="66" y="92" width="168" height="48" rx="9" fill={cur.fill} stroke="#334155" strokeWidth="2.2" />
          {on && Array.from({ length: cur.soaked }, (_, k) => <circle key={k} cx={cur.soaked === 1 ? 150 : 96 + k * 36} cy="116" r="12" fill="#0284c7" fillOpacity=".42" stroke="#0369a1" strokeWidth="1.6" strokeDasharray="3 2" />)}
          {on && Array.from({ length: 4 - cur.soaked }, (_, k) => <g key={k} transform={`translate(${cur.soaked === 1 ? 105 + k * 45 : 96 + k * 36} 92)`}><path d="M-9 0A9 11 0 0 1 9 0Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.8" /><circle cx="-3" cy="-5" r="2" fill="#fff" /></g>)}
          <rect x="272" y="54" width="76" height="86" rx="10" fill="#fff" stroke="#334155" strokeWidth="1.8" />
          <text x="310" y="78">Soaked</text><text x="310" y="94" fontSize="14" fill="#0369a1">{on ? cur.soaked : 0}/4</text>
          <text x="310" y="116">On top</text><text x="310" y="132" fontSize="14" fill="#0369a1">{on ? 4 - cur.soaked : 0}/4</text></>;
      })()}
      {v.mode === 'stretch' && (() => {
        const cur = v.samples[pick], cm = ph === 'pull' ? cur.pullCm : ph === 'release' ? cur.releaseCm : 2, yEnd = 32 + cm * 15;
        return <><path d="M126 24H226" stroke="#334155" strokeWidth="5" strokeLinecap="round" /><text x="44" y="65" fontSize="10">Start</text>
          <line x1="76" y1="62" x2="244" y2="62" stroke="#475569" strokeWidth="1.8" strokeDasharray="4 3" />
          {[0, 2, 4, 6, 8].map(n => <g key={n}><line x1="68" y1={32 + n * 15} x2="78" y2={32 + n * 15} stroke="#334155" strokeWidth="1.8" /><text x="58" y={36 + n * 15} fontSize="10">{n}</text></g>)}
          <line x1="176" y1="32" x2="176" y2={yEnd} stroke="#334155" strokeWidth={cm > 2 ? 9 : 13} strokeLinecap="round" /><line x1="176" y1="32" x2="176" y2={yEnd} stroke={cur.fill} strokeWidth={cm > 2 ? 6 : 10} strokeLinecap="round" />
          <circle cx="176" cy={yEnd + 6} r="6" fill="none" stroke="#334155" strokeWidth="2.4" />
          {ph === 'pull' && <path d={`M176 ${yEnd + 14}v18m-5-6l5 6l5-6`} fill="none" stroke="#dc2626" strokeWidth="2.4" strokeLinecap="round" />}
          {ph === 'release' && cur.pullCm > cur.releaseCm && <><path d="M202 118V66m-5 6l5-6l5 6" fill="none" stroke="#15803d" strokeWidth="2.4" strokeLinecap="round" /><text x="224" y="96" fontSize="10" fill="#15803d">Back!</text></>}
          <rect x="250" y="54" width="96" height="72" rx="10" fill="#fff" stroke="#334155" strokeWidth="1.8" />
          <text x="298" y="75">{cur.label}</text><text x="298" y="98" fontSize="16" fill="#0369a1">{cm} cm</text><text x="298" y="116" fontSize="10">{ph}</text></>;
      })()}
      {v.mode === 'towel' && <>
        <text x="180" y="20" fontSize="13" fill={ran ? (fair ? '#15803d' : '#dc2626') : '#281847'}>{!ran ? 'Compare A and B' : fair ? '✓ FAIR TEST' : `✕ UNFAIR (${diffs.join(' & ')})`}</text>
        {[{ name: 'Brand A', x: 18, setup: v.a, soak: v.soakA, i: 0 }, { name: 'Brand B', x: 194, setup: b, soak: v.soakB, i: 1 }].map(({ name, x, setup, soak, i }) => <g key={name}>
          <rect x={x} y="32" width="148" height="140" rx="12" fill="#fff" stroke={i && ran && !fair ? '#dc2626' : '#334155'} strokeWidth="2" /><text x={x + 74} y="49" fontSize="13">{name}</text>
          {setup.sheets === 2 && <rect x={x + 30} y="56" width="24" height="18" rx="2" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />}
          <rect x={x + 25} y="60" width="24" height="18" rx="2" fill="#f8fafc" stroke="#334155" strokeWidth="1.6" /><text x={x + 98} y="67">{setup.sheets} {setup.sheets===1?'sheet':'sheets'}</text><text x={x+98} y="81">{setup.water} mL</text>
          <rect x={x + 52} y="92" width="44" height="58" rx="4" fill="#f1f5f9" stroke="#334155" strokeWidth="1.8" />
          {ran && fair && <rect x={x + 53} y={149 - soak * 1.4} width="42" height={soak * 1.4} rx="2" fill="#38bdf8" />}
          <text x={x + 74} y={ran && fair ? 165 : 125} fontSize={ran && !fair ? 12 : 11} fill={ran && !fair ? '#dc2626' : '#1e293b'}>{ran ? (fair ? `${soak} mL` : i ? '≠ A' : 'Ref') : 'Ready'}</text>
        </g>)}
      </>}
    </svg>
    {live && <><output>{status}</output><div>
      {v.mode === 'surface' && v.samples.map((sp, i) => btn(sp.label, s.tested.includes(i), () => setS({ ...s, tested: s.tested.includes(i) ? s.tested.filter(n => n !== i) : [...s.tested, i] })))}
      {(v.mode === 'bend' || v.mode === 'soak') && <>{v.samples.map((sp, i) => btn(sp.label, s.picked === i, () => setS({ ...s, picked: i })))}
        {v.mode === 'bend' ? btn('Press tip', s.pressed, () => setS({ ...s, pressed: !s.pressed })) : btn('Drop water', s.dropped, () => setS({ ...s, dropped: !s.dropped }))}</>}
      {v.mode === 'stretch' && <>{v.samples.map((sp, i) => btn(sp.label, s.picked === i, () => setS({ ...s, picked: i, phase: 'start' })))}
        <button type="button" disabled={s.phase === 'pull'} onClick={() => setS({ ...s, phase: 'pull' })}>Pull</button>
        <button type="button" disabled={s.phase !== 'pull'} onClick={() => setS({ ...s, phase: 'release' })}>Release</button></>}
      {v.mode === 'towel' && <>{btn('1 sheet', s.b.sheets === 1, () => setS({ ...s, b: { ...s.b, sheets: 1 }, ran: false }))}{btn('2 sheets', s.b.sheets === 2, () => setS({ ...s, b: { ...s.b, sheets: 2 }, ran: false }))}
        {btn('20 mL', s.b.water === 20, () => setS({ ...s, b: { ...s.b, water: 20 }, ran: false }))}{btn('40 mL', s.b.water === 40, () => setS({ ...s, b: { ...s.b, water: 40 }, ran: false }))}
        <button type="button" disabled={s.ran} onClick={() => setS({ ...s, ran: true })}>Test both</button></>}
      <button type="button" onClick={() => setS(init(v))}>Reset</button>
    </div></>}
  </section>;
}
