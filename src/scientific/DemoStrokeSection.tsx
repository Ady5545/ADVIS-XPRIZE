import React from 'react';

/** Dimensionless slider-crank illustration: crank radius 1, connecting rod 4. */
export function illustrativeCycle(value: number) {
  const angle = Number.isFinite(value) ? Math.max(0, Math.min(720, value)) : 0;
  const radians = angle * Math.PI / 180;
  const crankX = Math.sin(radians);
  const crankY = 5 - Math.cos(radians);
  const pistonY = crankY - Math.sqrt(16 - crankX * crankX);
  const phase = Math.min(3, Math.floor(angle / 180));
  return {
    angle, phase, crankX, crankY, pistonY,
    travel: Math.max(0, Math.min(1, pistonY / 2)),
    intakeOpen: phase === 0,
    exhaustOpen: phase === 3 && angle < 720,
  };
}

export function DemoStrokeSection({ angle, onSeek }: { angle: number; onSeek: (angle: number) => void }) {
  const cycle = illustrativeCycle(angle);
  const pistonY = 50 + cycle.pistonY * 23;
  const crankX = 76 + cycle.crankX * 23;
  const crankY = 50 + cycle.crankY * 23;
  const color = ['#67e8f9', '#c4b5fd', '#fb923c', '#fbbf24'][cycle.phase];
  return (
    <figure className="grid items-center gap-3 rounded-xl bg-slate-950 p-3 text-slate-100 sm:grid-cols-[150px_1fr]">
      <svg viewBox="0 0 152 195" className="mx-auto h-36 sm:h-40" role="img" aria-label="Illustrative piston, connecting rod and crank cross-section">
        <path d="M49 110V24H103V110" fill="none" stroke="#879ab0" strokeWidth="5" />
        <rect x="51" y="27" width="50" height={Math.max(1, pistonY - 39)} fill={color} opacity=".32" />
        {([[61, cycle.intakeOpen], [91, cycle.exhaustOpen]] as const).map(([x, open]) => (
          <g key={x} transform={`translate(0 ${open ? 6 : 0})`} stroke={open ? '#67e8f9' : '#cad6e4'}>
            <path d={`M${x} 9v18m-6 0h12`} strokeWidth="3" />
          </g>
        ))}
        <circle cx="76" cy="165" r="24" fill="#233449" stroke="#6c839d" />
        <path d={`M76 165L${crankX} ${crankY}`} stroke={color} strokeWidth="9" strokeLinecap="round" />
        <path d={`M${crankX} ${crankY}L76 ${pistonY}`} stroke="#aebed0" strokeWidth="6" strokeLinecap="round" />
        <rect x="52" y={pistonY - 12} width="48" height="23" rx="3" fill="#cbd5e1" />
        <path d={`M53 ${pistonY - 7}h46m-46 4h46`} stroke="#45566a" strokeWidth="2" />
        <circle cx="76" cy={pistonY} r="4" fill="#45566a" /><circle cx={crankX} cy={crankY} r="4" fill="#45566a" />
      </svg>
      <figcaption className="min-w-0 space-y-2">
        <div className="text-xs text-slate-300">Illustrative single-cylinder cycle</div>
        <div className="text-lg font-semibold" style={{ color }}>{['Intake', 'Compression', 'Power', 'Exhaust'][cycle.phase]} · {Math.round(cycle.angle)}°</div>
        <div className="text-xs text-slate-200">Travel from top dead center · {(cycle.travel * 100).toFixed(0)}% of stroke</div>
        <div className="text-xs text-slate-200">Intake {cycle.intakeOpen ? 'open' : 'closed'} · Exhaust {cycle.exhaustOpen ? 'open' : 'closed'}</div>
        <label className="block text-xs">Crank angle
          <input type="range" className="mt-2 block w-full accent-cyan-300" min="0" max="720" step="1" value={Math.round(cycle.angle)}
            onChange={event => onSeek(Number(event.target.value))} />
        </label>
        <div className="flex justify-between text-xs text-slate-300"><span>0°</span><span>720°</span></div>
        <p className="text-[11px] text-slate-300">Normalized geometry and idealized valve timing. This diagram does not simulate combustion or use dimensions from the projected engine.</p>
      </figcaption>
    </figure>
  );
}
