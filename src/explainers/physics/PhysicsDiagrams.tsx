import {
  beamBendingMomentNm,
  calculateConeTankFill,
  calculateSimplySupportedBeam,
  type ConeTankInput,
  type SimplySupportedBeamInput,
} from '../../domains/AnalyticalModels';

export const format = (value: number) =>
  value !== 0 && (Math.abs(value) >= 1e6 || Math.abs(value) < 1e-3) ? value.toExponential(2) : String(Number(value.toPrecision(4)));

const SAMPLES = Array.from({ length: 61 }, (_, i) => i / 60);

const svgClass = 'block w-full h-auto max-h-[46dvh]';
const text = { fill: 'var(--advis-text-secondary)', fontSize: 12 } as const;
const axis = { stroke: 'var(--advis-text-muted)', strokeWidth: 1 } as const;
const curve = { fill: 'none', stroke: 'var(--advis-red-bright)', strokeWidth: 2 } as const;
const guide = { stroke: 'var(--advis-text-muted)', strokeDasharray: '4 4', fill: 'none' } as const;

export function BeamDiagram({ input }: { input: SimplySupportedBeamInput }) {
  const { spanM, loadN, positionM } = input;
  const result = calculateSimplySupportedBeam(input);
  const x = (metres: number) => 30 + (metres / spanM) * 300;
  const peak = loadN * spanM / 4;
  // Sagging moment is plotted downward, the usual structural convention.
  const y = (moment: number) => 160 + (peak > 0 ? (moment / peak) * 100 : 0);
  const bmd = [0, positionM, spanM].map((m) => `${x(m)},${y(beamBendingMomentNm(input, m))}`).join(' ');
  const envelope = SAMPLES.map((f) => {
    const m = f * spanM;
    return `${x(m)},${y(calculateSimplySupportedBeam({ ...input, positionM: m }).momentUnderLoadNm)}`;
  }).join(' ');

  return (
    <svg
      viewBox="0 0 360 290"
      className={svgClass}
      role="img"
      aria-label={`Beam of span ${format(spanM)} m with ${format(loadN)} N at ${format(positionM)} m. Moment under the load ${format(result.momentUnderLoadNm)} N m.`}
    >
      <line x1={x(positionM)} y1={12} x2={x(positionM)} y2={62} stroke="var(--advis-red-bright)" strokeWidth={3} />
      <path d={`M${x(positionM) - 6} 54 L${x(positionM)} 65 L${x(positionM) + 6} 54 Z`} fill="var(--advis-red-bright)" />
      <text {...text} x={x(positionM) + (positionM > spanM / 2 ? -8 : 8)} y={22} textAnchor={positionM > spanM / 2 ? 'end' : 'start'}>P</text>
      <rect x={30} y={66} width={300} height={8} fill="var(--advis-text)" />
      <path d="M30 74 L20 92 L40 92 Z" fill="var(--advis-text-muted)" />
      <circle cx={330} cy={83} r={9} fill="var(--advis-text-muted)" />
      {([result.reaction1N, result.reaction2N] as const).map((reaction, index) => {
        const left = index === 0;
        const supportX = left ? 30 : 330;
        const arrowLength = loadN > 0 ? 32 * reaction / loadN : 0;
        return (
          <g key={supportX}>
            {arrowLength > 0 && (
              <g stroke="var(--advis-text)" fill="none" strokeWidth={2}>
                <line x1={supportX} y1={96} x2={supportX} y2={96 + arrowLength} />
                <path d={`M${supportX - 3} 101 l3 -5 l3 5`} />
              </g>
            )}
            <text {...text} x={left ? 40 : 320} y={114} textAnchor={left ? 'start' : 'end'}>
              R{index + 1} · {format(reaction)} N
            </text>
          </g>
        );
      })}

      <text {...text} x={30} y={140}>Bending moment M(x), N·m</text>
      <line {...axis} x1={30} y1={160} x2={330} y2={160} />
      <polyline {...guide} points={envelope} />
      <polygon points={bmd} fill="var(--advis-red-soft)" stroke="var(--advis-red-bright)" strokeWidth={2} />
      <line {...guide} x1={x(positionM)} y1={74} x2={x(positionM)} y2={y(result.momentUnderLoadNm)} />
      <circle cx={x(positionM)} cy={y(result.momentUnderLoadNm)} r={5} fill="var(--advis-text)" />
      <text {...text} x={30} y={282}>0</text>
      <text {...text} x={330} y={282} textAnchor="end">x = {format(spanM)} m</text>
      <text {...text} x={180} y={282} textAnchor="middle">peak PL/4 = {format(peak)}</text>
    </svg>
  );
}

export function ConeDiagram({ input }: { input: ConeTankInput }) {
  const result = calculateConeTankFill(input);
  const level = result.depthM / input.tankHeightM;
  // The tank is drawn to a fixed shape; labels carry the real dimensions.
  const surfaceY = 170 - level * 150;
  const halfWidth = level * 90;
  const gx = (fraction: number) => 40 + fraction * 300;
  const gy = (fraction: number) => 150 - fraction * 125;
  const history = SAMPLES.map((f) => {
    // Cubed spacing puts more samples near t = 0, where the curve is steepest.
    const timeFraction = f ** 3;
    const depth = calculateConeTankFill({ ...input, timeS: timeFraction * result.fillTimeS }).depthM;
    return `${gx(timeFraction)},${gy(depth / input.tankHeightM)}`;
  }).join(' ');
  const timeFraction = Math.min(1, input.timeS / result.fillTimeS);

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <svg
        viewBox="0 0 360 200"
        className={svgClass}
        role="img"
        aria-label={`Cone tank, apex down, water depth ${format(result.depthM)} m of ${format(input.tankHeightM)} m.`}
      >
        {level > 0 && (
          <polygon points={`180,170 ${180 - halfWidth},${surfaceY} ${180 + halfWidth},${surfaceY}`} fill="var(--advis-red-soft)" stroke="var(--advis-red-bright)" />
        )}
        <polyline points="90,20 180,170 270,20" fill="none" stroke="var(--advis-text)" strokeWidth={2} />
        <line {...guide} x1={90} y1={20} x2={270} y2={20} />
        <text {...text} x={180} y={14} textAnchor="middle">R = {format(input.radiusM)} m</text>
        <text {...text} x={280} y={100}>H = {format(input.tankHeightM)} m</text>
        <text {...text} x={80} y={surfaceY + 4} textAnchor="end">h = {format(result.depthM)} m</text>
        <text {...text} x={180} y={192} textAnchor="middle">inflow Q = {format(input.flowM3ps)} m³/s</text>
      </svg>
      <svg
        viewBox="0 0 360 200"
        className={svgClass}
        role="img"
        aria-label={`Graph of depth against time. At ${format(input.timeS)} s the depth is ${format(result.depthM)} m.`}
      >
        <text {...text} x={40} y={14}>Depth h (m) against time t (s)</text>
        <line {...axis} x1={40} y1={150} x2={340} y2={150} />
        <line {...axis} x1={40} y1={150} x2={40} y2={25} />
        <polyline {...curve} points={history} />
        <line {...guide} x1={gx(timeFraction)} y1={150} x2={gx(timeFraction)} y2={gy(level)} />
        <circle cx={gx(timeFraction)} cy={gy(level)} r={5} fill="var(--advis-text)" />
        <text {...text} x={34} y={29} textAnchor="end">{format(input.tankHeightM)}</text>
        <text {...text} x={34} y={154} textAnchor="end">0</text>
        <text {...text} x={340} y={170} textAnchor="end">full at {format(result.fillTimeS)} s</text>
      </svg>
    </div>
  );
}
