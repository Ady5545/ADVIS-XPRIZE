import { useState } from 'react';
import { STAGE_INFO, type CycleVisual, type StageId } from './cycles.mts';

type State = { v: CycleVisual; picked: number | null; test: StageId | null; step: number };
const init = (v: CycleVisual): State => ({ v, picked: null, test: null, step: -1 });
const btn = (label: string, on: boolean, click: () => void) =>
  <button key={label} type="button" aria-pressed={on} onClick={click}>{label}</button>;

function StageArt({ id }: { id: StageId }) {
  switch (id) {
    case 'henEgg': return <><ellipse cy="2" rx="14" ry="18" fill="#fef3c7" stroke="#78350f" strokeWidth="2.2" /><path d="M-16 14Q0 24 16 14" fill="none" stroke="#d97706" strokeWidth="4" strokeLinecap="round" /><circle cx="-4" cy="-4" r="2" fill="#fde68a" /></>;
    case 'chick': return <><circle cy="5" r="13" fill="#fde047" stroke="#854d0e" strokeWidth="2" /><circle cx="7" cy="-8" r="8" fill="#fde047" stroke="#854d0e" strokeWidth="2" /><path d="M14 -10l6 2l-6 3Z" fill="#f97316" stroke="#854d0e" strokeWidth="1.5" /><circle cx="9" cy="-10" r="1.8" fill="#1e293b" /><path d="M-4 18v5M4 18v5" stroke="#f97316" strokeWidth="2.2" strokeLinecap="round" /></>;
    case 'hen': return <><ellipse cx="-2" cy="5" rx="15" ry="11" fill="#f97316" stroke="#7c2d12" strokeWidth="2" /><path d="M-16 -2l-6 -7l8 2l-4 -7l8 4" fill="#ea580c" stroke="#7c2d12" strokeWidth="1.6" /><circle cx="10" cy="-7" r="7" fill="#fb923c" stroke="#7c2d12" strokeWidth="2" /><path d="M7 -16c2-5 7-5 8 0" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.5" /><path d="M16 -8l6 2l-6 3Z" fill="#facc15" stroke="#7c2d12" strokeWidth="1.4" /><circle cx="12" cy="-8" r="1.6" fill="#1e293b" /><path d="M-4 16v6M4 16v6" stroke="#eab308" strokeWidth="2.2" strokeLinecap="round" /></>;
    case 'frogEggs': return <><rect x="-22" y="4" width="44" height="16" rx="8" fill="#bae6fd" /><g fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.4">{[[-9, 4], [1, 0], [10, 6], [-3, 11], [8, 13]].map(([x, y], k) => <g key={k}><circle cx={x} cy={y} r="6" /><circle cx={x} cy={y} r="2.2" fill="#1e293b" /></g>)}</g></>;
    case 'tadpole': return <><rect x="-22" y="6" width="44" height="14" rx="7" fill="#bae6fd" /><path d="M-4 4q-12 -5 -16 4q8 4 16 1" fill="#4d7c0f" stroke="#365314" strokeWidth="1.6" /><ellipse cx="7" cy="4" rx="10" ry="7" fill="#65a30d" stroke="#365314" strokeWidth="1.8" /><circle cx="11" cy="2" r="2" fill="#1e293b" /><path d="M1 -3l-3 -4M3 -3l-1 -5" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" /></>;
    case 'froglet': return <><path d="M-10 8l-10 4l12 2" fill="#65a30d" stroke="#365314" strokeWidth="1.6" /><ellipse cx="3" cy="4" rx="12" ry="9" fill="#84cc16" stroke="#365314" strokeWidth="1.8" /><circle cx="10" cy="-5" r="4" fill="#fef08a" stroke="#365314" strokeWidth="1.5" /><circle cx="11" cy="-5" r="1.6" fill="#1e293b" /><path d="M-4 11l-4 8h6M10 11l3 8" fill="none" stroke="#365314" strokeWidth="2.4" strokeLinecap="round" /></>;
    case 'frog': return <><ellipse cy="4" rx="14" ry="10" fill="#4ade80" stroke="#14532d" strokeWidth="2" /><path d="M-12 8c-8 -4 -10 10 -2 12M12 8c8 -4 10 10 2 12" fill="none" stroke="#14532d" strokeWidth="3" strokeLinecap="round" /><circle cx="-6" cy="-7" r="4.5" fill="#fef08a" stroke="#14532d" strokeWidth="1.6" /><circle cx="6" cy="-7" r="4.5" fill="#fef08a" stroke="#14532d" strokeWidth="1.6" /><circle cx="-6" cy="-7" r="1.8" fill="#1e293b" /><circle cx="6" cy="-7" r="1.8" fill="#1e293b" /></>;
    case 'ladyEgg': return <><ellipse cy="7" rx="21" ry="10" fill="#86efac" stroke="#166534" strokeWidth="1.8" /><path d="M-16 7H16" stroke="#166534" strokeWidth="1.2" />{[-7, 0, 7].map(x => <ellipse key={x} cx={x} cy="2" rx="3" ry="5" fill="#facc15" stroke="#a16207" strokeWidth="1.3" />)}</>;
    case 'larva': return <><ellipse cy="12" rx="21" ry="8" fill="#86efac" stroke="#166534" strokeWidth="1.6" /><path d="M-16 6l6 -9h14l8 5l-4 6h-20Z" fill="#334155" stroke="#0f172a" strokeWidth="1.8" /><circle cx="-4" cy="2" r="2.5" fill="#f97316" /><circle cx="4" cy="2" r="2.5" fill="#f97316" /><path d="M-8 8l-2 5M0 8v5M8 8l2 5" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" /></>;
    case 'pupa': return <><path d="M-18 -8L18 6" stroke="#166534" strokeWidth="2.4" strokeLinecap="round" /><path d="M-5 -2c12 -4 18 14 4 20c-8 2 -14 -12 -4 -20Z" fill="#fb923c" stroke="#7c2d12" strokeWidth="2" /><path d="M-2 5h10M-1 11h8" stroke="#7c2d12" strokeWidth="1.5" /></>;
    case 'ladybird': return <><circle cy="3" r="14" fill="#ef4444" stroke="#1e293b" strokeWidth="2" /><path d="M-8 -8a9 9 0 0 1 16 0Z" fill="#1e293b" /><path d="M0 -8v25" stroke="#1e293b" strokeWidth="2" />{[[-6, 0], [6, 0], [-5, 9], [5, 9]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r="2.5" fill="#1e293b" />)}</>;
    case 'bEgg': return <><ellipse cy="7" rx="20" ry="10" fill="#86efac" stroke="#166534" strokeWidth="1.8" /><circle cy="-2" r="6" fill="#fef9c3" stroke="#ca8a04" strokeWidth="1.8" /></>;
    case 'caterpillar': return <><ellipse cy="12" rx="21" ry="7" fill="#86efac" stroke="#166534" strokeWidth="1.6" />{[-12, -4, 4, 12].map((x, k) => <circle key={x} cx={x} cy={k % 2 ? 2 : 4} r="6.5" fill={k % 2 ? '#fde047' : '#22c55e'} stroke="#14532d" strokeWidth="1.8" />)}<circle cx="14" cy="2" r="1.6" fill="#1e293b" /></>;
    case 'chrysalis': return <><path d="M-16 -12H16" stroke="#78350f" strokeWidth="3" strokeLinecap="round" /><path d="M0 -12v5l-7 8l3 14l4 4l4 -4l3 -14l-7 -8" fill="#34d399" stroke="#065f46" strokeWidth="2" /><path d="M-4 3h8" stroke="#facc15" strokeWidth="2" /></>;
    case 'butterfly': return <><path d="M0 0c-16 -18 -24 2 -8 6c-14 4 -8 18 8 6c16 12 22 -2 8 -6c16 -4 8 -24 -8 -6Z" fill="#fb923c" stroke="#1e293b" strokeWidth="1.8" /><ellipse cy="4" rx="2.5" ry="11" fill="#1e293b" /><path d="M-1 -7l-4 -6M1 -7l4 -6" stroke="#1e293b" strokeWidth="1.5" strokeLinecap="round" /></>;
    case 'hEgg': return <><rect x="-22" y="8" width="44" height="12" rx="5" fill="#d97706" fillOpacity=".35" /><ellipse cy="6" rx="9" ry="12" fill="#fde68a" stroke="#92400e" strokeWidth="1.8" />{[-3, 2].map(x => <circle key={x} cx={x} cy={x + 5} r="2.2" fill="#f59e0b" />)}</>;
    case 'nymph': return <><ellipse cy="4" rx="11" ry="6" fill="#a3e635" stroke="#365314" strokeWidth="1.8" /><circle cx="11" cy="1" r="5" fill="#bef264" stroke="#365314" strokeWidth="1.8" /><path d="M-4 -1l-5 -3M15 -2l6 -5M-6 9l-5 8M6 9l3 7" stroke="#365314" strokeWidth="2" strokeLinecap="round" /></>;
    case 'hopper': return <><ellipse cx="-2" cy="4" rx="15" ry="7" fill="#22c55e" stroke="#14532d" strokeWidth="1.8" /><ellipse cx="-3" cy="1" rx="12" ry="4" fill="#bbf7d0" stroke="#14532d" strokeWidth="1.4" /><circle cx="13" cy="0" r="5.5" fill="#4ade80" stroke="#14532d" strokeWidth="1.8" /><path d="M-4 6l-10 -10l-4 18M17 -3l6 -6M8 10l3 7" fill="none" stroke="#14532d" strokeWidth="2.2" strokeLinecap="round" /></>;
  }
}

export function CycleBoard({ visual: v, interactive, revealed }: { visual: CycleVisual; interactive: boolean; revealed: boolean }) {
  const [s, setS] = useState(() => init(v));
  if (s.v !== v) setS(init(v));
  const live = interactive && !revealed;
  const step = live ? s.step : -1;
  const cmp = v.compare;

  const status = cmp
    ? step < 0 ? 'Tap Next stage to compare both insects'
      : `Stage ${step + 1}: ${v.stages[step] ? `${STAGE_INFO[v.stages[step]][0]} (${STAGE_INFO[v.stages[step]][1]})` : 'Grasshopper already adult'} vs ${STAGE_INFO[cmp[step]][0]} (${STAGE_INFO[cmp[step]][1]})`
    : v.missing !== undefined
      ? s.test ? `Placed ${STAGE_INFO[s.test][0]}: ${STAGE_INFO[s.test][1]}` : 'Tap a stage to test in the gap'
      : s.picked === null ? 'Tap any stage to inspect its features' : `${STAGE_INFO[v.stages[s.picked]][0]}: ${STAGE_INFO[v.stages[s.picked]][1]}`;

  const aria = cmp
    ? `${v.title}. ${revealed ? 'Incomplete 3 stages without pupa versus complete 4 stages with pupa.' : step >= 0 ? `Comparing stage ${step + 1}: ${v.stages[step] ? STAGE_INFO[v.stages[step]][0] : 'already adult'} and ${STAGE_INFO[cmp[step]][0]}.` : 'Grasshopper and butterfly life cycles.'}`
    : `${v.title}. Stages: ${v.stages.map((id, i) => v.missing === i ? (revealed ? `${STAGE_INFO[id][0]} solved` : live && s.test ? `testing ${STAGE_INFO[s.test][0]}` : 'missing stage') : STAGE_INFO[id][0]).join(', ')}.${live && s.picked !== null ? ` Inspecting ${STAGE_INFO[v.stages[s.picked]][0]}: ${STAGE_INFO[v.stages[s.picked]][1]}.` : ''}`;

  const xs = v.stages.length === 3 ? [68, 180, 292] : [48, 136, 224, 312];
  const w = v.stages.length === 3 ? 88 : 74;
  return <section className="jr-trip jr-cycles">
    <svg viewBox="0 0 360 184" role="img" aria-label={aria} textAnchor="middle" fontWeight="800" fontSize="11" fill="#1e3a2f">
      <rect width="360" height="184" rx="18" fill="#eef9f1" />
      <text x="180" y="19" fontSize="13.5">{v.title}</text>
      {cmp ? <>
        {[v.stages, cmp].map((row, r) => {
          const ry = 32 + r * 68;
          return <g key={r}>
            <rect x="10" y={ry} width="82" height="58" rx="10" fill={r ? '#fef9c3' : '#dcfce7'} stroke="#334155" strokeWidth="1.8" />
            <text x="51" y={ry + 33} fontSize="11">{r ? 'Butterfly' : 'Grasshopper'}</text>
            {row.map((id, i) => {
              const cx = 126 + i * 60, sol = revealed && i === v.answer, act = step === i;
              return <g key={id}>
                {i < row.length - 1 && <path d={`M${cx + 25} ${ry + 29}h5m-3 -3l4 3l-4 3`} fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round" />}
                <rect x={cx - 25} y={ry} width="50" height="58" rx="9" fill={sol ? '#dcfce7' : act ? '#fef3c7' : '#fff'} stroke={sol ? '#15803d' : act ? '#ea580c' : '#334155'} strokeWidth={sol || act ? 2.4 : 1.6} />
                <g transform={`translate(${cx} ${ry + 22}) scale(.72)`}><StageArt id={id} /></g>
                <text x={cx} y={ry + 51} fontSize="9.2">{STAGE_INFO[id][0]}</text>
                {sol && <text x={cx + 16} y={ry + 12} fontSize="12" fill="#15803d">✓</text>}
              </g>;
            })}
            {r === 0 && step === 3 && <g><rect x="281" y={ry} width="50" height="58" rx="9" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" /><text x="306" y={ry + 33} fontSize="9.5" fill="#475569">Adult at 3</text></g>}
          </g>;
        })}
        <text x="180" y="174" fontSize="10.5" fill={revealed ? '#15803d' : '#334155'}>{revealed ? '✓ Incomplete (3, no pupa) vs Complete (4, pupa)' : step >= 0 ? `Comparing stage ${step + 1}` : 'Compare both insect cycles'}</text>
      </> : <>
        {v.stages.map((id, i) => {
          const cx = xs[i], gap = v.missing === i, shown = gap ? (revealed ? id : live ? s.test : null) : id;
          const sol = revealed && (v.missing !== undefined ? gap : v.answer === i);
          const act = !revealed && live && (v.missing !== undefined ? gap && s.test !== null : s.picked === i);
          return <g key={i}>
            {i < xs.length - 1 && <path d={`M${cx + w / 2 + 2} 84H${xs[i + 1] - w / 2 - 4}m-4 -5l6 5l-6 5`} fill="none" stroke="#475569" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />}
            <rect x={cx - w / 2} y="38" width={w} height="92" rx="12" fill={sol ? '#dcfce7' : act ? '#fef3c7' : '#fff'} stroke={sol ? '#15803d' : act ? '#ea580c' : '#334155'} strokeWidth={sol || act ? 2.5 : 1.8} strokeDasharray={gap && !shown ? '5 4' : undefined} />
            {shown ? <><g transform={`translate(${cx} 76)`}><StageArt id={shown} /></g><text x={cx} y="121" fontSize="11">{STAGE_INFO[shown][0]}</text></>
              : <text x={cx} y="93" fontSize="30" fill="#64748b">?</text>}
            {sol && <text x={cx + w / 2 - 11} y="53" fontSize="14" fill="#15803d">✓</text>}
          </g>;
        })}
        <path d={`M${xs[xs.length - 1]} 132Q180 160 ${xs[0]} 132m-5 6l5 -6l5 6`} fill="none" stroke="#15803d" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <text x="180" y="175" fontSize="10.5" fill={revealed ? '#15803d' : '#334155'}>{v.clue ?? (revealed ? '✓ Solved evidence shown' : 'Follow the life cycle loop')}</text>
      </>}
    </svg>
    {live && <><output>{status}</output><div>
      {cmp ? <button type="button" disabled={s.step >= 3} onClick={() => setS({ ...s, step: s.step + 1 })}>Next stage</button>
        : v.pool ? v.pool.map(id => btn(STAGE_INFO[id][0], s.test === id, () => setS({ ...s, test: s.test === id ? null : id })))
          : v.stages.map((id, i) => btn(STAGE_INFO[id][0], s.picked === i, () => setS({ ...s, picked: s.picked === i ? null : i })))}
      <button type="button" onClick={() => setS(init(v))}>Reset</button>
    </div></>}
  </section>;
}
