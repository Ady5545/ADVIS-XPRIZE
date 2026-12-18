import { useState } from 'react';
import {
  cellLabel,
  initialRotations,
  isRotatableCell,
  rotatableCoords,
  rotateTile,
  rotationsEqual,
  simulatePipes,
  solutionRotations,
  type PipeCell,
  type PipeDir,
  type PipeVisual,
  type Rotation,
} from './pipes.mts';
import './pipes.css';

const CELL = 56;
const HALF = CELL / 2;
const PAD_X = 24;
const PAD_Y = 24;
const PAD_END = 10;
const COLS = ['A', 'B', 'C', 'D'] as const;

const LEAK_ROT: Record<PipeDir, number> = { E: 0, S: 90, W: 180, N: 270 };
const LEAK_OFFSET: Record<PipeDir, { readonly dx: number; readonly dy: number }> = {
  N: { dx: 0, dy: -HALF },
  E: { dx: HALF, dy: 0 },
  S: { dx: 0, dy: HALF },
  W: { dx: -HALF, dy: 0 },
};

function cellCenter(row: number, col: number): { x: number; y: number } {
  return { x: PAD_X + col * CELL + HALF, y: PAD_Y + row * CELL + HALF };
}

function PipeArtwork({
  cell,
  rot,
  wet,
  watered,
}: {
  cell: PipeCell;
  rot: Rotation;
  wet: boolean;
  watered: boolean;
}) {
  const channel = wet ? '#0ea5e9' : '#e2e8f0';
  if (cell.shape === 'rock') {
    return (
      <g>
        <path
          d="M-19 10L-15 -11L-2 -18L15 -12L19 9L8 17L-11 16Z"
          fill="#8c7a68"
          stroke="#46392d"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M-10 -8L-2 -2L6 -9M-7 6L4 3L11 9" fill="none" stroke="#46392d" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    );
  }

  if (cell.shape === 'source') {
    return (
      <g transform={`rotate(${rot * 90})`}>
        <rect x="2" y="-8" width="26" height="16" fill="#64748b" stroke="#0f172a" strokeWidth="1.8" />
        <rect x="4" y="-4" width="24" height="8" fill={wet ? '#0ea5e9' : '#bae6fd'} />
        <rect x="23" y="-11" width="5" height="22" rx="1.5" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.6" />
        <rect x="-21" y="-17" width="27" height="34" rx="7" fill="#0284c7" stroke="#0f172a" strokeWidth="2" />
        <path
          d="M-15 -3q4 -4 8 0t8 0M-15 6q4 -4 8 0t8 0"
          fill="none"
          stroke="#e0f2fe"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M12 -3.5L17 0L12 3.5"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }

  if (cell.shape === 'flower') {
    return (
      <g>
        <g transform={`rotate(${rot * 90})`}>
          <rect x="-28" y="-7" width="24" height="14" fill="#94a3b8" stroke="#1e293b" strokeWidth="1.8" />
          <rect x="-28" y="-4" width="22" height="8" fill={watered ? '#0ea5e9' : '#e2e8f0'} />
          <rect x="-28" y="-10" width="5" height="20" rx="1.5" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.5" />
        </g>
        <path d="M-11 6H11L8 20H-8Z" fill="#d97757" stroke="#7c2d12" strokeWidth="1.8" strokeLinejoin="round" />
        <rect x="-13" y="3" width="26" height="5" rx="2" fill="#ea8c6b" stroke="#7c2d12" strokeWidth="1.6" />
        {watered ? (
          <g>
            <path d="M0 3V-11" stroke="#15803d" strokeWidth="3" strokeLinecap="round" />
            <path
              d="M0 -1Q-10 -5 -11 1Q-6 4 0 1M0 -2Q10 -6 11 0Q6 3 0 0"
              fill="#4ade80"
              stroke="#166534"
              strokeWidth="1.3"
            />
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <ellipse
                key={a}
                cx="0"
                cy="-18"
                rx="3.8"
                ry="5.2"
                fill="#fb7185"
                stroke="#9f1239"
                strokeWidth="1.1"
                transform={`rotate(${a} 0 -13)`}
              />
            ))}
            <circle cx="0" cy="-13" r="4.4" fill="#fde047" stroke="#854d0e" strokeWidth="1.2" />
            <circle cx="16" cy="-16" r="7.5" fill="#16a34a" stroke="#ffffff" strokeWidth="1.6" />
            <path
              d="M12.5 -16l2.3 2.4l4.5 -4.6"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ) : (
          <g>
            <path d="M0 3Q-2 -6 -7 -9" fill="none" stroke="#4d7c0f" strokeWidth="2.6" strokeLinecap="round" />
            <path
              d="M-1 -1Q-9 1 -10 5Q-5 5 -1 1"
              fill="#a3e635"
              stroke="#3f6212"
              strokeWidth="1.3"
            />
            <path
              d="M-7 -9Q-14 -13 -11 -18Q-5 -15 -7 -9Z"
              fill="#fbcfe8"
              stroke="#831843"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </g>
        )}
      </g>
    );
  }

  if (cell.shape === 'straight') {
    return (
      <g transform={`rotate(${rot * 90})`}>
        <path d="M-28 0H28" stroke="#1e293b" strokeWidth="20" fill="none" />
        <path d="M-28 0H28" stroke="#94a3b8" strokeWidth="16" fill="none" />
        <path d="M-28 0H28" stroke={channel} strokeWidth="10" fill="none" />
        {wet && (
          <path d="M-22 0H22" stroke="#ffffff" strokeWidth="2.6" strokeDasharray="5 5" strokeLinecap="round" fill="none" />
        )}
        <rect x="-28" y="-11" width="5" height="22" rx="1.5" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.6" />
        <rect x="23" y="-11" width="5" height="22" rx="1.5" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.6" />
      </g>
    );
  }

  if (cell.shape === 'elbow') {
    const d = 'M0 -28L0 -6Q0 0 6 0L28 0';
    return (
      <g transform={`rotate(${rot * 90})`}>
        <path d={d} stroke="#1e293b" strokeWidth="20" fill="none" />
        <path d={d} stroke="#94a3b8" strokeWidth="16" fill="none" />
        <path d={d} stroke={channel} strokeWidth="10" fill="none" />
        {wet && (
          <path d="M0 -22L0 -6Q0 0 6 0L22 0" stroke="#ffffff" strokeWidth="2.6" strokeDasharray="5 5" strokeLinecap="round" fill="none" />
        )}
        <rect x="-11" y="-28" width="22" height="5" rx="1.5" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.6" />
        <rect x="23" y="-11" width="5" height="22" rx="1.5" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.6" />
      </g>
    );
  }

  if (cell.shape === 'tee') {
    return (
      <g transform={`rotate(${rot * 90})`}>
        <path d="M-28 0H28M0 -28V0" stroke="#1e293b" strokeWidth="20" fill="none" />
        <path d="M-28 0H28M0 -28V0" stroke="#94a3b8" strokeWidth="16" fill="none" />
        <path d="M-28 0H28M0 -28V0" stroke={channel} strokeWidth="10" fill="none" />
        {wet && (
          <path
            d="M-22 0H22M0 -22V0"
            stroke="#ffffff"
            strokeWidth="2.6"
            strokeDasharray="5 5"
            strokeLinecap="round"
            fill="none"
          />
        )}
        <rect x="-28" y="-11" width="5" height="22" rx="1.5" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.6" />
        <rect x="23" y="-11" width="5" height="22" rx="1.5" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.6" />
        <rect x="-11" y="-28" width="22" height="5" rx="1.5" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.6" />
      </g>
    );
  }

  return null;
}

export function PipeBoard({
  visual,
  interactive,
  revealed,
}: {
  visual: PipeVisual;
  interactive: boolean;
  revealed: boolean;
}) {
  const visualKey = `${visual.lessonId}:${visual.stageIndex}`;
  const rotatables = rotatableCoords(visual);
  const [trackedKey, setTrackedKey] = useState(visualKey);
  const [rotations, setRotations] = useState<Rotation[][]>(() => initialRotations(visual));
  const [selected, setSelected] = useState<[number, number] | null>(() => rotatables[0] ?? null);
  const [tested, setTested] = useState(false);

  if (trackedKey !== visualKey) {
    setTrackedKey(visualKey);
    setRotations(initialRotations(visual));
    setSelected(rotatables[0] ?? null);
    setTested(false);
  }

  const initialRots = initialRotations(visual);
  const activeRotations = revealed
    ? solutionRotations(visual)
    : interactive
      ? rotations
      : initialRots;

  const showWater = revealed || (interactive && tested);
  const sim = showWater ? simulatePipes(visual, activeRotations) : null;

  const totalFlowers = visual.grid.flat().filter((cell) => cell.shape === 'flower').length;
  const canEdit = interactive && !revealed;
  const isResetDisabled = !tested && rotationsEqual(rotations, initialRots);

  function selectTile(r: number, c: number) {
    if (!canEdit) return;
    setSelected([r, c]);
  }

  function handleSvgTileClick(r: number, c: number) {
    if (!canEdit || !isRotatableCell(visual.grid[r][c])) return;
    if (selected && selected[0] === r && selected[1] === c) {
      setRotations(rotateTile(rotations, r, c));
      setTested(false);
    } else {
      setSelected([r, c]);
    }
  }

  function handleRotate() {
    if (!canEdit || !selected) return;
    const [r, c] = selected;
    if (!isRotatableCell(visual.grid[r][c])) return;
    setRotations(rotateTile(rotations, r, c));
    setTested(false);
  }

  function handleTestWater() {
    if (!canEdit) return;
    setTested(true);
  }

  function handleReset() {
    if (!canEdit) return;
    setRotations(initialRots);
    setTested(false);
    setSelected(rotatables[0] ?? null);
  }

  const width = PAD_X + visual.cols * CELL + PAD_END;
  const height = PAD_Y + visual.rows * CELL + PAD_END;
  const leakLabels = sim?.leaks.map((lk) => cellLabel(lk.row, lk.col)) ?? [];
  const uniqueLeakLabels = [...new Set(leakLabels)];

  const svgLabel = revealed
    ? `Solved pipe network: water reaches ${totalFlowers === 1 ? 'the flower' : `all ${totalFlowers} flowers`} with no leaks.`
    : sim
      ? sim.solved
        ? `Water reaches ${totalFlowers === 1 ? 'the flower' : `all ${totalFlowers} flowers`} with no leaks.`
        : `Water tested: ${sim.wateredFlowers} of ${totalFlowers} ${totalFlowers === 1 ? 'flower' : 'flowers'} watered, leak at ${uniqueLeakLabels.join(', ')}.`
      : `Pipe grid with ${visual.cols} columns and ${visual.rows} rows, ${totalFlowers} ${totalFlowers === 1 ? 'flower' : 'flowers'} to water.`;

  const statusText = revealed
    ? `Solved: water reaches ${totalFlowers === 1 ? 'the flower' : 'every flower'} with no leaks.`
    : sim
      ? sim.solved
        ? `${totalFlowers === 1 ? 'Flower' : `All ${totalFlowers} flowers`} watered with no leaks!`
        : sim.wateredFlowers > 0
          ? `${sim.wateredFlowers} of ${totalFlowers} flowers watered, but water leaked at ${uniqueLeakLabels[0]}!`
          : `Water leaked at ${uniqueLeakLabels[0]}! Rotate a pipe to seal the path.`
      : selected
        ? `Selected ${cellLabel(selected[0], selected[1])}. Tap Rotate, then Test water.`
        : 'Select a tile to rotate, then press Test water.';

  return (
    <div className="jr-pipes" data-revealed={revealed ? 'true' : undefined}>
      <svg
        className="jr-pipes-svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={svgLabel}
      >
        <rect x="2" y="2" width={width - 4} height={height - 4} rx="16" fill="#eff8f1" stroke="#b6d8c0" strokeWidth="2.5" />

        <g fontFamily="system-ui, sans-serif" fontSize="11.5" fontWeight="900" fill="#1e4631">
          {Array.from({ length: visual.cols }, (_, c) => (
            <text key={c} x={PAD_X + c * CELL + HALF} y="16" textAnchor="middle">
              {COLS[c]}
            </text>
          ))}
          {Array.from({ length: visual.rows }, (_, r) => (
            <text key={r} x="12" y={PAD_Y + r * CELL + HALF + 4} textAnchor="middle">
              {r + 1}
            </text>
          ))}
        </g>

        {visual.grid.map((row, r) =>
          row.map((cell, c) => {
            const tileX = PAD_X + c * CELL + 2;
            const tileY = PAD_Y + r * CELL + 2;
            const center = cellCenter(r, c);
            const rotatable = isRotatableCell(cell);
            const isSel = canEdit && selected?.[0] === r && selected?.[1] === c;
            const isWet = Boolean(sim?.wet[r][c]);
            const isWatered = cell.shape === 'flower' && isWet;
            const rot = activeRotations[r][c];
            const fill = isSel
              ? '#dbeafe'
              : rotatable && canEdit
                ? '#fefce8'
                : (r + c) % 2 === 0
                  ? '#ffffff'
                  : '#e5f2e9';

            return (
              <g
                key={`${r}-${c}`}
                className={canEdit && rotatable ? 'jr-pipes-cell-interactive' : undefined}
                onClick={canEdit && rotatable ? () => handleSvgTileClick(r, c) : undefined}
              >
                <rect
                  x={tileX}
                  y={tileY}
                  width={CELL - 4}
                  height={CELL - 4}
                  rx="9"
                  fill={fill}
                  stroke={isSel ? '#1d4ed8' : rotatable && canEdit ? '#475569' : '#bfd8c6'}
                  strokeWidth={isSel ? 2.6 : rotatable && canEdit ? 1.8 : 1.3}
                  strokeDasharray={!isSel && rotatable && canEdit ? '4 3' : undefined}
                />

                {cell.locked && (cell.shape === 'straight' || cell.shape === 'elbow' || cell.shape === 'tee') && (
                  <g fill="#64748b" opacity="0.7">
                    <circle cx={tileX + 6} cy={tileY + 6} r="1.5" />
                    <circle cx={tileX + CELL - 10} cy={tileY + 6} r="1.5" />
                    <circle cx={tileX + 6} cy={tileY + CELL - 10} r="1.5" />
                    <circle cx={tileX + CELL - 10} cy={tileY + CELL - 10} r="1.5" />
                  </g>
                )}

                <g transform={`translate(${center.x} ${center.y})`}>
                  <PipeArtwork cell={cell} rot={rot} wet={isWet} watered={isWatered} />
                </g>
              </g>
            );
          }),
        )}

        {sim?.leaks.map((leak, idx) => {
          const c = cellCenter(leak.row, leak.col);
          const off = LEAK_OFFSET[leak.dir];
          return (
            <g
              key={`leak-${idx}`}
              transform={`translate(${c.x + off.dx} ${c.y + off.dy}) rotate(${LEAK_ROT[leak.dir]})`}
              pointerEvents="none"
            >
              <circle cx="0" cy="0" r="6" fill="none" stroke="#d97706" strokeWidth="2" strokeDasharray="3 2" />
              <path d="M5 -5L11 -8Q13 -5 9 -2Z" fill="#0ea5e9" stroke="#0f172a" strokeWidth="1.2" />
              <path d="M7 0L14 0Q14 3 10 3Z" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.2" />
              <path d="M5 5L11 8Q9 11 5 7Z" fill="#0ea5e9" stroke="#0f172a" strokeWidth="1.2" />
            </g>
          );
        })}
      </svg>

      {(interactive || revealed) && (
        <output className="jr-pipes-status" aria-live="polite">
          {statusText}
        </output>
      )}

      {canEdit && (
        <div className="jr-pipes-controls">
          <div className="jr-pipes-tiles" role="group" aria-label="Select pipe tile">
            {rotatables.map(([r, c]) => {
              const label = cellLabel(r, c);
              const isSel = selected?.[0] === r && selected?.[1] === c;
              return (
                <button
                  key={label}
                  type="button"
                  className="jr-pipes-tile-btn"
                  aria-pressed={isSel}
                  onClick={() => selectTile(r, c)}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="jr-pipes-actions" role="group" aria-label="Pipe controls">
            <button type="button" disabled={!selected} onClick={handleRotate}>
              Rotate <span aria-hidden="true">↻</span>
            </button>
            <button type="button" className="jr-pipes-test" onClick={handleTestWater}>
              Test water
            </button>
            <button type="button" disabled={isResetDisabled} onClick={handleReset}>
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
