import { useState, type KeyboardEvent } from 'react';
import { runMaze, sameCell, tiltMaze, type MazeCell, type MazeVisual, type TiltDir } from './mazes.mts';

type TrailStep = { readonly pos: MazeCell; readonly dir: TiltDir };
type State = { readonly v: MazeVisual; readonly trail: readonly TrailStep[] };

const init = (v: MazeVisual): State => ({ v, trail: [] });
const KEY_DIR: Record<string, TiltDir> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
};
const STAR = 'M0 -9.5L2.7 -3.2L9.4 -2.8L4.2 1.7L5.9 8.3L0 4.6L-5.9 8.3L-4.2 1.7L-9.4 -2.8L-2.7 -3.2Z';

export function MazeBoard({ visual: v, interactive, revealed }: { visual: MazeVisual; interactive: boolean; revealed: boolean }) {
  const [st, setSt] = useState<State>(() => init(v));
  if (st.v !== v) setSt(init(v));

  const live = interactive && !revealed;
  const sol = revealed ? runMaze(v, v.bestPath) : null;
  const showTrail: readonly TrailStep[] = revealed
    ? v.bestPath.map((dir, i) => ({ pos: sol!.path[i + 1], dir }))
    : live ? st.trail : [];
  const pos = showTrail.length ? showTrail[showTrail.length - 1].pos : v.start;
  const moves = showTrail.length;
  const lastDir = showTrail.length ? showTrail[showTrail.length - 1].dir : null;
  const solved = sameCell(pos, v.goal);

  const can: Record<TiltDir, boolean> = {
    up: !solved && !sameCell(tiltMaze(v, pos, 'up'), pos),
    down: !solved && !sameCell(tiltMaze(v, pos, 'down'), pos),
    left: !solved && !sameCell(tiltMaze(v, pos, 'left'), pos),
    right: !solved && !sameCell(tiltMaze(v, pos, 'right'), pos),
  };

  const tilt = (dir: TiltDir) => {
    const next = tiltMaze(v, pos, dir);
    if (!solved && !sameCell(next, pos)) setSt(s => ({ ...s, trail: [...s.trail, { pos: next, dir }] }));
  };
  const undo = () => setSt(s => (s.trail.length ? { ...s, trail: s.trail.slice(0, -1) } : s));
  const reset = () => setSt(init(v));
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    const dir = KEY_DIR[e.key];
    if (live && dir && can[dir]) { e.preventDefault(); tilt(dir); }
  };

  const cell = Math.min(34, Math.floor(144 / v.rows), Math.floor(276 / v.cols));
  const bw = v.cols * cell, bh = v.rows * cell;
  const ox = (360 - bw) / 2, oy = 31 + (152 - bh) / 2;
  const cx = (c: number) => ox + (c + 0.5) * cell;
  const cy = (r: number) => oy + (r + 0.5) * cell;
  const pts = [v.start, ...showTrail.map(t => t.pos)].map(([r, c]) => `${cx(c)},${cy(r)}`).join(' ');

  const status = solved
    ? `Goal reached in ${moves} ${moves === 1 ? 'tilt' : 'tilts'}!`
    : moves === 0
      ? 'Tilt Up, Down, Left, or Right to slide'
      : `Tilted ${lastDir} · Row ${pos[0] + 1}, Col ${pos[1] + 1} · ${moves} ${moves === 1 ? 'tilt' : 'tilts'}`;
  const aria = `Marble maze, ${v.rows} by ${v.cols}. Marble at row ${pos[0] + 1} column ${pos[1] + 1}, goal at row ${v.goal[0] + 1} column ${v.goal[1] + 1}, ${moves} ${moves === 1 ? 'tilt' : 'tilts'}${lastDir ? `, last tilt ${lastDir}` : ''}.${solved ? (revealed ? ' Solved.' : ' Reached goal.') : ''}`;

  return (
    <section className="jr-trip jr-mazes" aria-label="Marble maze board" onKeyDown={onKey}>
      <svg viewBox="0 0 360 198" role="img" aria-label={aria} textAnchor="middle" fontWeight="800">
        <rect width="360" height="198" rx="16" fill="#eaf7ff" />
        <text x="180" y="17" fontSize="12.5" fill="#39235e">
          {revealed ? `Solved · ${v.bestPath.length} ${v.bestPath.length === 1 ? 'tilt' : 'tilts'}` : `${v.rows}×${v.cols} maze · Tilts ${moves}${solved ? ' · Goal!' : ''}`}
        </text>
        <rect x={ox - 10} y={oy - 10} width={bw + 20} height={bh + 20} rx="12" fill="#f59e0b" stroke="#39235e" strokeWidth="2.4" />
        {lastDir === 'up' && <path d={`M${ox + 10} ${oy - 5}H${ox + bw - 10}`} stroke="#fef08a" strokeWidth="4" strokeLinecap="round" />}
        {lastDir === 'down' && <path d={`M${ox + 10} ${oy + bh + 5}H${ox + bw - 10}`} stroke="#fef08a" strokeWidth="4" strokeLinecap="round" />}
        {lastDir === 'left' && <path d={`M${ox - 5} ${oy + 10}V${oy + bh - 10}`} stroke="#fef08a" strokeWidth="4" strokeLinecap="round" />}
        {lastDir === 'right' && <path d={`M${ox + bw + 5} ${oy + 10}V${oy + bh - 10}`} stroke="#fef08a" strokeWidth="4" strokeLinecap="round" />}
        <rect x={ox} y={oy} width={bw} height={bh} rx="4" fill="#fffbeb" stroke="#39235e" strokeWidth="2" />
        {Array.from({ length: v.cols - 1 }, (_, i) => (
          <line key={`c${i}`} x1={ox + (i + 1) * cell} y1={oy} x2={ox + (i + 1) * cell} y2={oy + bh} stroke="#fde68a" strokeWidth="1.2" />
        ))}
        {Array.from({ length: v.rows - 1 }, (_, i) => (
          <line key={`r${i}`} x1={ox} y1={oy + (i + 1) * cell} x2={ox + bw} y2={oy + (i + 1) * cell} stroke="#fde68a" strokeWidth="1.2" />
        ))}
        <circle cx={cx(v.start[1])} cy={cy(v.start[0])} r={cell * 0.28} fill="#ccfbf1" stroke="#0d9488" strokeWidth="1.6" strokeDasharray="3 2" />
        <g transform={`translate(${cx(v.goal[1])} ${cy(v.goal[0])}) scale(${cell / 30})`}>
          <circle r="12" fill={solved ? '#86efac' : '#fef08a'} stroke={solved ? '#15803d' : '#d97706'} strokeWidth="2" />
          <path d={STAR} fill="#fbbf24" stroke="#78350f" strokeWidth="1.4" strokeLinejoin="round" />
        </g>
        {v.blocks.map(([r, c], i) => (
          <g key={i} transform={`translate(${ox + c * cell + 2.5} ${oy + r * cell + 2.5})`}>
            <rect width={cell - 5} height={cell - 5} rx="5" fill="#fb7185" stroke="#39235e" strokeWidth="1.8" />
            <circle cx={(cell - 5) / 2} cy={(cell - 5) / 2} r={Math.max(2.5, cell * 0.12)} fill="#fecdd3" />
          </g>
        ))}
        {showTrail.length > 0 && (
          <>
            <polyline points={pts} fill="none" stroke={revealed ? '#16a34a' : '#0284c7'} strokeWidth="3.2" strokeDasharray="5 3" strokeLinecap="round" strokeLinejoin="round" />
            {showTrail.slice(0, -1).map((t, i) => (
              <circle key={i} cx={cx(t.pos[1])} cy={cy(t.pos[0])} r="3.4" fill={revealed ? '#16a34a' : '#0284c7'} stroke="#fff" strokeWidth="1.2" />
            ))}
          </>
        )}
        <g transform={`translate(${cx(pos[1])} ${cy(pos[0])})`}>
          <circle r={cell * 0.34} fill="#2563eb" stroke="#1e1b4b" strokeWidth="2" />
          <circle cx={-cell * 0.1} cy={-cell * 0.1} r={cell * 0.11} fill="#93c5fd" />
          <circle cx={-cell * 0.12} cy={-cell * 0.12} r={cell * 0.045} fill="#fff" />
        </g>
      </svg>
      {live && (
        <>
          <output>{status}</output>
          <div>
            <button type="button" disabled={!can.up} onClick={() => tilt('up')}>Up</button>
            <button type="button" disabled={!can.down} onClick={() => tilt('down')}>Down</button>
            <button type="button" disabled={!can.left} onClick={() => tilt('left')}>Left</button>
            <button type="button" disabled={!can.right} onClick={() => tilt('right')}>Right</button>
            <button type="button" disabled={st.trail.length === 0} onClick={undo}>Undo</button>
            <button type="button" onClick={reset}>Reset</button>
          </div>
        </>
      )}
    </section>
  );
}
