import { useState } from 'react';
import { loadRpm, optWatts, type FlowLevel, type HitSpot, type LoadSetup, type OptSetup, type SpoutSide, type WheelVisual } from './wheels.mts';

type St = { v: WheelVisual; flow: FlowLevel; side: SpoutSide; hit: HitSpot; load: LoadSetup; opt: OptSetup };
const init = (v: WheelVisual): St => ({
  v,
  flow: v.mode === 'flow' ? v.initial : 'gentle',
  side: v.mode === 'dir' ? v.initial : 'right',
  hit: v.mode === 'contact' ? v.initial : 'rim',
  load: v.mode === 'load' ? v.initial : { flow: 2, load: 1 },
  opt: v.mode === 'opt' ? v.initial : { flow: 'low', aim: 'hub', blade: 'flat' },
});
const btn = (label: string, on: boolean, click: () => void) =>
  <button key={label} type="button" aria-pressed={on} onClick={click}>{label}</button>;

export function WheelBoard({ visual: v, interactive, revealed }: { visual: WheelVisual; interactive: boolean; revealed: boolean }) {
  const [st, setSt] = useState(() => init(v));
  if (st.v !== v) setSt(init(v));
  const live = interactive && !revealed;
  const flow = v.mode === 'flow' ? (revealed ? v.solution : live ? st.flow : v.initial) : 'gentle';
  const side = v.mode === 'dir' ? (revealed ? v.solution : live ? st.side : v.initial) : 'right';
  const hit = v.mode === 'contact' ? (revealed ? v.solution : live ? st.hit : v.initial) : 'rim';
  const load = v.mode === 'load' ? (revealed ? v.solution : live ? st.load : v.initial) : { flow: 2 as const, load: 1 as const };
  const opt = v.mode === 'opt' ? (revealed ? v.solution : live ? st.opt : v.initial) : { flow: 'low' as const, aim: 'hub' as const, blade: 'flat' as const };

  const rpm = loadRpm(load), watts = optWatts(opt);
  const cx = v.mode === 'load' ? 142 : v.mode === 'opt' ? 150 : 180, cy = 104, R = 44;
  const rot = v.mode === 'flow' ? (flow === 'shut' ? 0 : flow === 'gentle' ? 22 : 48)
    : v.mode === 'dir' ? (side === 'off' ? 0 : side === 'left' ? -28 : 28)
    : v.mode === 'contact' ? (hit === 'hub' ? 10 : hit === 'mid' ? 24 : 42)
    : v.mode === 'load' ? rpm : watts;
  const nx = cx + (v.mode === 'contact' ? (hit === 'hub' ? 6 : hit === 'mid' ? 24 : 42) : opt.aim === 'hub' ? 8 : 42);
  const cupped = v.mode === 'opt' && opt.blade === 'cup';
  const spill = v.mode === 'opt' && opt.flow === 'high' && (opt.aim === 'hub' || opt.blade === 'flat');

  const banner = v.mode === 'flow' ? (flow === 'shut' ? 'Gate shut · 0 rpm' : flow === 'gentle' ? 'Gentle flow · 15 rpm' : 'Fast flow · 35 rpm')
    : v.mode === 'dir' ? (side === 'off' ? 'Gate shut · Still' : side === 'left' ? 'Left stream · ↺ CCW' : 'Right stream · ↻ CW')
    : v.mode === 'contact' ? (hit === 'hub' ? 'Hub hit · 1× Weak' : hit === 'mid' ? 'Middle hit · 2× Medium' : 'Outer rim · 3× Strong')
    : v.mode === 'load' ? `Flow ${load.flow} · Load ${load.load} kg · ${rpm ? `${rpm} rpm` : 'Stalled (0 rpm)'}`
    : `${opt.flow === 'low' ? 'Low 2 L/s' : 'High 4 L/s'} · ${opt.aim === 'rim' ? 'Rim' : 'Hub'} · ${opt.blade === 'cup' ? 'Cup' : 'Flat'} → ${watts} W`;
  const aria = `Waterwheel ${v.mode} lab. ${revealed ? `Revealed: ${banner}` : banner}`;

  return (
    <section className="jr-trip jr-wheels" aria-label="Waterwheel lab">
      <svg viewBox="0 0 360 186" role="img" aria-label={aria} textAnchor="middle" fontWeight="800" fontSize="11" fill="#2d224f">
        <rect width="360" height="186" rx="18" fill="#e0f4ff" />
        <circle cx="330" cy="26" r="13" fill="#fde047" stroke="#eab308" strokeWidth="2" />
        <text x="172" y="18" fontSize="12" fill={revealed ? '#15803d' : '#2d224f'}>{revealed ? `Revealed · ${banner}` : banner}</text>
        <path d="M0 148H360V186H0Z" fill="#38bdf8" />
        <rect x="0" y="142" width="76" height="44" fill="#86efac" stroke="#16a34a" strokeWidth="1.5" />
        <rect x="284" y="142" width="76" height="44" fill="#86efac" stroke="#16a34a" strokeWidth="1.5" />
        <path d="M96 164q18-5 36 0t36 0t36 0t36 0" fill="none" stroke="#e0f2fe" strokeWidth="2" />
        <path d={`M${cx - 32} 152L${cx} ${cy}L${cx + 32} 152`} fill="none" stroke="#78350f" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />

        {(v.mode === 'flow' || v.mode === 'load') && <>
          <path d={`M14 40H${cx + 38}V50H14Z`} fill="#92400e" stroke="#451a03" strokeWidth="1.5" />
          <rect x="16" y="42" width={cx + 20} height="6" fill="#0ea5e9" />
          {v.mode === 'flow' && <rect x="116" y={flow === 'shut' ? 36 : flow === 'gentle' ? 28 : 22} width="7" height="16" rx="2" fill="#f59e0b" stroke="#451a03" strokeWidth="1.5" />}
          {(v.mode === 'load' || flow !== 'shut') && <path d={`M${cx + 42} 46V102`} stroke="#0ea5e9" strokeWidth={v.mode === 'load' ? load.flow * 3.5 : flow === 'fast' ? 10 : 5} strokeLinecap="round" />}
        </>}
        {v.mode === 'dir' && <>
          <rect x="110" y="34" width="140" height="11" rx="3" fill="#92400e" stroke="#451a03" strokeWidth="1.5" />
          <rect x="114" y="37" width="132" height="5" fill="#0ea5e9" />
          {side !== 'off' && <path d={`M${side === 'left' ? cx - 42 : cx + 42} 45V102`} stroke="#0ea5e9" strokeWidth="8" strokeLinecap="round" />}
          {side !== 'off' && <text x={side === 'left' ? 88 : 272} y="106" fontSize="14" fill="#0369a1">{side === 'left' ? '↺ CCW' : '↻ CW'}</text>}
        </>}
        {(v.mode === 'contact' || v.mode === 'opt') && <>
          <path d={`M${cx - 8} 38H${cx + 52}`} stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          <rect x={nx - 7} y="32" width="14" height="13" rx="3" fill="#f97316" stroke="#451a03" strokeWidth="1.5" />
          <path d={`M${nx} 45V102`} stroke="#0ea5e9" strokeWidth={v.mode === 'opt' && opt.flow === 'high' ? 9 : 5} strokeLinecap="round" />
          {v.mode === 'contact' && <line x1={cx} y1={cy} x2={nx} y2={cy} stroke="#d97706" strokeWidth="2.5" strokeDasharray="4 3" />}
        </>}

        <g transform={`translate(${cx} ${cy})`}>
          <g transform={`rotate(${rot})`}>
            {[0, 45, 90, 135, 180, 225, 270, 315].map(a => (
              <g key={a} transform={`rotate(${a})`}>
                <line x1="0" y1="0" x2="0" y2={-R} stroke="#92400e" strokeWidth="3.2" />
                {cupped
                  ? <path d="M-8 -44Q0 -36 8 -44L10 -50Q0 -42 -10 -50Z" fill="#f59e0b" stroke="#78350f" strokeWidth="1.6" />
                  : <rect x="-8" y="-48" width="16" height="6" rx="2" fill="#f59e0b" stroke="#78350f" strokeWidth="1.6" />}
              </g>
            ))}
            <circle r={R - 4} fill="none" stroke="#b45309" strokeWidth="6" />
            <circle r={R - 4} fill="none" stroke="#fde68a" strokeWidth="1.5" strokeDasharray="8 6" />
            <circle cy={-R + 4} r="4.5" fill="#fb7185" stroke="#39235e" strokeWidth="1.5" />
          </g>
          <circle r="10" fill="#fef3c7" stroke="#78350f" strokeWidth="2.5" />
          <circle r="3.5" fill="#78350f" />
        </g>

        {v.mode === 'flow' && flow !== 'shut' && <g fill="#0284c7" fontSize="13">
          <text x={cx + 68} y="92">↻</text>
          {flow === 'fast' && <><text x={cx + 84} y="106">↻</text><circle cx={cx + 54} cy="116" r="3" /><circle cx={cx + 62} cy="124" r="2.5" /></>}
        </g>}
        {v.mode === 'contact' && <text x={cx + 66} y="130" fill="#b45309">{hit === 'hub' ? 'Short arm' : hit === 'mid' ? 'Mid arm' : 'Full arm'}</text>}
        {v.mode === 'load' && <>
          <path d={`M${cx} ${cy}L286 48V${134 - rpm * 1.1}`} fill="none" stroke="#78350f" strokeWidth="2.4" />
          <circle cx="286" cy="48" r="8" fill="#cbd5e1" stroke="#39235e" strokeWidth="2" />
          <g transform={`translate(286 ${142 - rpm * 1.1})`}>
            <rect x={-12 - load.load * 2} y="-8" width={24 + load.load * 4} height="22" rx="6" fill="#eab308" stroke="#713f12" strokeWidth="2" />
            <text y="7" fontSize="10" fill="#422006">{load.load} kg</text>
          </g>
        </>}
        {v.mode === 'opt' && <>
          <line x1={cx} y1={cy} x2="274" y2={cy} stroke="#475569" strokeWidth="4" strokeDasharray="5 3" />
          <rect x="262" y="92" width="26" height="24" rx="5" fill="#94a3b8" stroke="#334155" strokeWidth="2" />
          <line x1="275" y1="92" x2="275" y2="70" stroke="#dc2626" strokeWidth="2.5" />
          <circle cx="275" cy="58" r={10 + watts * 0.35} fill="#fde047" fillOpacity={0.25 + watts * 0.015} />
          <circle cx="275" cy="58" r="11" fill={watts >= 20 ? '#fde047' : '#fef9c3'} stroke="#a16207" strokeWidth="2" />
          <text x="275" y="62" fontSize="9.5" fill="#713f12">{watts}W</text>
          {spill && <text x={cx + 58} y="128" fontSize="10" fill="#0284c7">Splash!</text>}
        </>}
      </svg>
      {live && <>
        <output>{banner}</output>
        <div>
          {v.mode === 'flow' && <>{btn('Shut', flow === 'shut', () => setSt({ ...st, flow: 'shut' }))}{btn('Gentle', flow === 'gentle', () => setSt({ ...st, flow: 'gentle' }))}{btn('Fast', flow === 'fast', () => setSt({ ...st, flow: 'fast' }))}</>}
          {v.mode === 'dir' && <>{btn('Shut', side === 'off', () => setSt({ ...st, side: 'off' }))}{btn('Left side', side === 'left', () => setSt({ ...st, side: 'left' }))}{btn('Right side', side === 'right', () => setSt({ ...st, side: 'right' }))}</>}
          {v.mode === 'contact' && <>{btn('Hub', hit === 'hub', () => setSt({ ...st, hit: 'hub' }))}{btn('Middle', hit === 'mid', () => setSt({ ...st, hit: 'mid' }))}{btn('Outer rim', hit === 'rim', () => setSt({ ...st, hit: 'rim' }))}</>}
          {v.mode === 'load' && <>{([1, 2, 3] as const).map(f => btn(`Flow ${f}`, load.flow === f, () => setSt({ ...st, load: { ...load, flow: f } })))}{([1, 2, 3] as const).map(w => btn(`Load ${w} kg`, load.load === w, () => setSt({ ...st, load: { ...load, load: w } })))}</>}
          {v.mode === 'opt' && <>{btn('Low 2 L/s', opt.flow === 'low', () => setSt({ ...st, opt: { ...opt, flow: 'low' } }))}{btn('High 4 L/s', opt.flow === 'high', () => setSt({ ...st, opt: { ...opt, flow: 'high' } }))}{btn('Hub aim', opt.aim === 'hub', () => setSt({ ...st, opt: { ...opt, aim: 'hub' } }))}{btn('Rim aim', opt.aim === 'rim', () => setSt({ ...st, opt: { ...opt, aim: 'rim' } }))}{btn('Flat blade', opt.blade === 'flat', () => setSt({ ...st, opt: { ...opt, blade: 'flat' } }))}{btn('Cup blade', opt.blade === 'cup', () => setSt({ ...st, opt: { ...opt, blade: 'cup' } }))}</>}
          <button type="button" onClick={() => setSt(init(v))}>Reset</button>
        </div>
      </>}
    </section>
  );
}
