import { useState } from 'react';
import { PHASES, type MoonVisual, type PhaseIdx, type SkyTime } from './moon.mts';

type State = { v: MoonVisual; phase: PhaseIdx; tested: boolean; time: SkyTime };
const init = (v: MoonVisual): State => ({ v, phase: v.start, tested: false, time: v.mode === 'sky' ? v.startTime : 'sunset' });
const stepPhase = (p: PhaseIdx, d: 1 | 7): PhaseIdx => ((p + d) % 8) as PhaseIdx;
const btn = (label: string, click: () => void, on?: boolean) =>
  <button type="button" key={label} aria-pressed={on} onClick={click}>{label}</button>;

const TIMES: readonly [SkyTime, string, number][] = [['sunset', 'Sunset', 0], ['midnight', 'Midnight', 2], ['dawn', 'Dawn', 4]];
const STARS: readonly [number, number][] = [[44, 28], [96, 46], [142, 22], [228, 30], [286, 44], [326, 26], [68, 86], [298, 84]];
const SKY_ARC: readonly [number, number][] = [[64, 112], [116, 66], [180, 64], [244, 66], [296, 112]];
const ORBIT_DIR = ['between Sun & Earth', 'bottom-left', 'bottom', 'bottom-right', 'opposite Sun', 'top-right', 'top', 'top-left'];

function MoonDisc({ cx, cy, r, phase }: { cx: number; cy: number; r: number; phase: PhaseIdx }) {
  const rx = +(r * 0.52).toFixed(1);
  const outer = phase < 4 ? 1 : 0;
  const inner = phase === 3 || phase === 7 ? 1 : 0;
  const lit = phase === 0 ? '' : phase === 2 || phase === 6
    ? `M${cx} ${cy - r}A${r} ${r} 0 0 ${outer} ${cx} ${cy + r}Z`
    : `M${cx} ${cy - r}A${r} ${r} 0 0 ${outer} ${cx} ${cy + r}A${rx} ${r} 0 0 ${inner} ${cx} ${cy - r}Z`;
  return <g>
    <circle cx={cx} cy={cy} r={r} fill="#334155" stroke="#cbd5e1" strokeWidth="1.8" />
    {phase === 4 ? <circle cx={cx} cy={cy} r={r} fill="#fef08a" stroke="#facc15" strokeWidth="1.4" />
      : lit && <path d={lit} fill="#fef08a" />}
    <circle cx={cx - r * 0.28} cy={cy - r * 0.2} r={r * 0.14} fill="#64748b" fillOpacity=".26" />
    <circle cx={cx + r * 0.22} cy={cy + r * 0.25} r={r * 0.18} fill="#64748b" fillOpacity=".22" />
  </g>;
}

export function MoonBoard({ visual: v, interactive, revealed }: { visual: MoonVisual; interactive: boolean; revealed: boolean }) {
  const [s, setS] = useState(() => init(v));
  if (s.v !== v) setS(init(v));
  const live = interactive && !revealed;
  const phase: PhaseIdx = revealed ? v.solve : live ? s.phase : v.start;
  const time: SkyTime = v.mode === 'sky' ? (revealed ? v.solveTime : live ? s.time : v.startTime) : 'sunset';
  const shownGap = revealed || (live && s.tested);

  const timeMeta = TIMES.find(t => t[0] === time)!;
  const skyDiff = (() => {
    const d = ((timeMeta[2] + 2 - phase) % 8 + 8) % 8;
    return d > 4 ? d - 8 : d;
  })();
  const skyUp = Math.abs(skyDiff) <= 2;

  const [status, aria]: [string, string] = v.mode === 'shapes'
    ? [`Day ${PHASES[phase].day} · ${PHASES[phase].desc}`, `Night sky on Day ${PHASES[phase].day}: ${PHASES[phase].name}, ${PHASES[phase].desc}.`]
    : v.mode === 'sequence'
    ? [s.tested ? `Testing Day ${v.days[v.gap]}: ${PHASES[phase].name}` : 'Tap Next phase to test the missing card',
       `Moon sequence: ${v.seq.map((p, i) => i === v.gap ? (revealed ? `${PHASES[v.solve].name} solved` : live && s.tested ? `testing ${PHASES[phase].name}` : 'missing card') : PHASES[p].name).join(', ')}.`]
    : v.mode === 'orbit'
    ? [`Orbit: ${ORBIT_DIR[phase]} · View: ${PHASES[phase].desc}`, `Sun on left; Moon is ${ORBIT_DIR[phase]} around Earth; Earth sky view shows ${PHASES[phase].name}.`]
    : v.mode === 'predict'
    ? [s.tested ? `Day ${v.startDay + v.jump} guess: ${PHASES[phase].name}` : `Step phases to predict Day ${v.startDay + v.jump}`,
       `Day ${v.startDay} ${PHASES[v.startPhase].name} plus ${v.jump} days to Day ${v.startDay + v.jump}: ${revealed ? PHASES[v.solve].name : live && s.tested ? `testing ${PHASES[phase].name}` : 'missing phase'}.`]
    : [`${timeMeta[1]} · ${skyUp ? `${PHASES[phase].name} (${PHASES[phase].desc})` : `${PHASES[phase].name} below horizon`}`,
       `${timeMeta[1]} Northern Hemisphere sky: ${PHASES[phase].name} ${skyUp ? `visible (${PHASES[phase].desc})` : 'below horizon'}.`];

  const turn = (d: 1 | 7) => setS({ ...s, phase: stepPhase(s.phase, d), tested: true });

  return <section className="jr-trip jr-moon" aria-label="Moon observation lab">
    <svg viewBox="0 0 360 184" role="img" aria-label={aria} textAnchor="middle" fontWeight="800" fontSize="11" fill="#f8fafc">
      <rect width="360" height="184" rx="18" fill={v.mode === 'orbit' || time === 'midnight' ? '#172554' : '#1e3a6e'} />
      {STARS.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="#fef08a" fillOpacity=".85" />)}

      {v.mode === 'shapes' && <>
        <path d="M0 148Q92 132 184 146T360 140V184H0Z" fill="#14532d" />
        <MoonDisc cx={180} cy={74} r={38} phase={phase} />
        <rect x="14" y="14" width="66" height="22" rx="11" fill="#0f172a" fillOpacity=".65" stroke="#93c5fd" strokeWidth="1.4" />
        <text x="47" y="29">Day {PHASES[phase].day}</text>
        {revealed && <><rect x="234" y="14" width="112" height="22" rx="11" fill="#14532d" stroke="#4ade80" strokeWidth="1.5" /><text x="290" y="29">✓ {PHASES[phase].name}</text></>}
        {PHASES.map((p, i) => <circle key={p.day} cx={103 + i * 22} cy="166" r={i === phase ? 6 : 4} fill={i === phase ? '#fde047' : '#475569'} stroke="#cbd5e1" strokeWidth="1.2" />)}
      </>}

      {v.mode === 'sequence' && <>
        <text x="180" y="22" fontSize="13">{revealed ? `✓ ${PHASES[v.solve].name}` : 'Moon phases in order'}</text>
        {v.seq.map((p, i) => {
          const x = 14 + i * 86, cx = x + 37, gap = i === v.gap, shown = !gap || shownGap, mp = gap ? phase : p;
          const ok = revealed && gap;
          return <g key={i}>
            {i > 0 && <path d={`M${x - 10} 98h7m-3 -3l4 3l-4 3`} fill="none" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />}
            <rect x={x} y="36" width="74" height="122" rx="12" fill="#0f172a" fillOpacity=".55" stroke={ok ? '#4ade80' : gap ? '#fbbf24' : '#64748b'} strokeWidth={gap ? 2.2 : 1.5} strokeDasharray={gap && !shown ? '5 4' : undefined} />
            <text x={cx} y="54" fontSize="10.5" fill="#bae6fd">{i>0 && v.days[i]<v.days[i-1]?'Next ':''}Day {v.days[i]}</text>
            {shown ? <><MoonDisc cx={cx} cy={95} r={22} phase={mp} /><text x={cx} y="135" fontSize="12">
                {(gap && !ok ? ['Testing'] : PHASES[mp].name.split(' ')).map((word,line)=>
                  <tspan key={line} x={cx} dy={line?14:0}>{word}</tspan>)}
              </text></>
              : <text x={cx} y="108" fontSize="30" fill="#fde047">?</text>}
          </g>;
        })}
      </>}

      {v.mode === 'orbit' && (() => {
        const ang = Math.PI - phase * (Math.PI / 4);
        const mx = +(132 + 54 * Math.cos(ang)).toFixed(1), my = +(96 + 54 * Math.sin(ang)).toFixed(1);
        return <>
          <circle cx="8" cy="96" r="24" fill="#fde047" />
          {[56, 96, 136].map(y => <path key={y} d={`M36 ${y}h22m-5 -4l5 4l-5 4`} fill="none" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />)}
          <text x="36" y="20" fontSize="10" fill="#fde047">Sun rays →</text>
          <circle cx="132" cy="96" r="54" fill="none" stroke="#60a5fa" strokeWidth="1.6" strokeDasharray="4 4" />
          <line x1="132" y1="96" x2={mx} y2={my} stroke="#93c5fd" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx="132" cy="96" r="16" fill="#2563eb" stroke="#93c5fd" strokeWidth="1.8" />
          <path d="M126 86q8 4 6 12q-6 4 -10 -2Z" fill="#22c55e" />
          <text x="132" y="124" fontSize="9.5" fill="#bae6fd">Earth</text>
          <MoonDisc cx={mx} cy={my} r={12} phase={6} />
          <rect x="234" y="22" width="114" height="142" rx="14" fill="#0f172a" fillOpacity=".62" stroke={revealed ? '#4ade80' : '#93c5fd'} strokeWidth="2" />
          <text x="291" y="42" fontSize="10.5" fill="#bae6fd">Sky from Earth</text>
          <MoonDisc cx={291} cy={92} r={30} phase={phase} />
          <text x="291" y="144" fontSize="10" fill={revealed ? '#86efac' : '#f8fafc'}>{revealed ? `✓ ${PHASES[phase].name}` : PHASES[phase].desc}</text>
        </>;
      })()}

      {v.mode === 'predict' && <>
        <text x="180" y="22" fontSize="12.5">~29.5-Day Lunar Pattern (~7 days per quarter)</text>
        <rect x="22" y="38" width="116" height="122" rx="14" fill="#0f172a" fillOpacity=".58" stroke="#60a5fa" strokeWidth="1.8" />
        <text x="80" y="56" fill="#bae6fd">Day {v.startDay}</text>
        <MoonDisc cx={80} cy={96} r={25} phase={v.startPhase} />
        <text x="80" y="142" fontSize="10">{PHASES[v.startPhase].name}</text>
        <rect x="148" y="80" width="64" height="26" rx="13" fill="#2563eb" stroke="#93c5fd" strokeWidth="1.5" />
        <text x="180" y="97">+{v.jump} d →</text>
        <rect x="222" y="38" width="116" height="122" rx="14" fill="#0f172a" fillOpacity=".58" stroke={revealed ? '#4ade80' : '#fbbf24'} strokeWidth="2.2" strokeDasharray={shownGap ? undefined : '5 4'} />
        <text x="280" y="56" fill="#bae6fd">Day {v.startDay + v.jump}</text>
        {shownGap ? <><MoonDisc cx={280} cy={96} r={25} phase={phase} /><text x="280" y="142" fontSize="10" fill={revealed ? '#86efac' : '#fef08a'}>{revealed ? `✓ ${PHASES[phase].name}` : 'Testing'}</text></>
          : <text x="280" y="108" fontSize="32" fill="#fde047">?</text>}
      </>}

      {v.mode === 'sky' && (() => {
        const [mx, my] = skyUp ? SKY_ARC[skyDiff + 2] : [180, 128];
        return <>
          {time !== 'midnight' && <circle cx={time === 'sunset' ? 314 : 46} cy="146" r="24" fill="#fb923c" fillOpacity=".75" />}
          <path d="M0 146Q180 136 360 146V184H0Z" fill="#14532d" />
          <text x="46" y="168" fill="#fde68a">East</text><text x="180" y="168" fill="#bae6fd">South</text><text x="314" y="168" fill="#fde68a">West</text>
          <rect x="92" y="12" width="176" height="22" rx="11" fill="#0f172a" fillOpacity=".65" stroke={revealed ? '#4ade80' : '#93c5fd'} strokeWidth="1.4" />
          <text x="180" y="27">{timeMeta[1]} · {revealed ? `✓ ${PHASES[phase].name}` : skyUp ? PHASES[phase].desc : 'Below horizon'}</text>
          {skyUp ? <MoonDisc cx={mx} cy={my} r={24} phase={phase} />
            : <circle cx={mx} cy={my} r="20" fill="none" stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="4 4" />}
        </>;
      })()}
    </svg>
    {live && <><output>{status}</output><div>
      {v.mode === 'orbit' && <>{btn('Move back', () => turn(7))}{btn('Move ahead', () => turn(1))}</>}
      {(v.mode === 'shapes' || v.mode === 'sequence' || v.mode === 'predict') && <>{btn('Prev phase', () => turn(7))}{btn('Next phase', () => turn(1))}</>}
      {v.mode === 'sky' && <>{TIMES.map(([t, label]) => btn(label, () => setS({ ...s, time: t }), time === t))}{btn('Prev phase', () => turn(7))}{btn('Next phase', () => turn(1))}</>}
      <button type="button" onClick={() => setS(init(v))}>Reset</button>
    </div></>}
  </section>;
}
