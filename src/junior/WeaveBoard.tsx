import { useState } from 'react';
import {
  describeWeave,
  isWeaveInterlocked,
  type WeaveState,
  type WeaveVisual,
} from './weave.mts';
import './weave.css';

function cloneGrid(grid: readonly (readonly WeaveState[])[]): WeaveState[][] {
  return grid.map((row) => [...row]);
}

function gridsEqual(
  a: readonly (readonly WeaveState[])[],
  b: readonly (readonly WeaveState[])[],
): boolean {
  return a.every((row, r) => row.every((cell, c) => cell === b[r]?.[c]));
}

export function WeaveBoard({
  visual,
  interactive,
  revealed,
}: {
  visual: WeaveVisual;
  interactive: boolean;
  revealed: boolean;
}) {
  const {
    rows,
    cols,
    warpColor,
    weftColor,
    warpStroke,
    weftStroke,
    initial,
    solution,
    editable,
    patternName,
  } = visual;

  const [trackedScene, setTrackedScene] = useState(visual.scene);
  const [grid, setGrid] = useState<WeaveState[][]>(() => cloneGrid(initial));

  if (trackedScene !== visual.scene) {
    setTrackedScene(visual.scene);
    setGrid(cloneGrid(initial));
  }

  const showControls = interactive && !revealed;
  const showResult = interactive || revealed;
  const displayedGrid = revealed ? solution : grid;
  const interlocked = isWeaveInterlocked(displayedGrid);
  const isAtInitial = gridsEqual(grid, initial);

  function toggleCell(row: number, col: number) {
    if (!showControls) return;
    setGrid((prev) =>
      prev.map((r, ri) =>
        ri === row ? r.map((cell, ci) => (ci === col ? (cell === 'O' ? 'U' : 'O') : cell)) : r,
      ),
    );
  }

  function handleReset() {
    if (!showControls || isAtInitial) return;
    setGrid(cloneGrid(initial));
  }

  const editableSet = new Set(editable.map(([r, c]) => `${r}:${c}`));

  // Loom geometry inside 360x192 viewBox
  const gridX = 44;
  const gridY = 34;
  const gridW = 172;
  const gridH = 128;
  const cellW = gridW / cols;
  const cellH = gridH / rows;
  const stripW = Math.min(26, cellW * 0.62);
  const stripH = Math.min(20, cellH * 0.62);

  // Mini woven mat preview geometry inside the right panel (x: 244..350)
  const matBox = Math.min(18, Math.floor(76 / Math.max(rows, cols)));
  const matGap = 2;
  const matW = cols * matBox + (cols - 1) * matGap;
  const matH = rows * matBox + (rows - 1) * matGap;
  const matOriginX = 297 - matW / 2;
  const matOriginY = 92 - matH / 2;

  const flat = displayedGrid.flat();
  const overCount = flat.filter((s) => s === 'O').length;
  const underCount = flat.length - overCount;

  const svgLabel = describeWeave(displayedGrid);

  return (
    <section
      className="jr-weave"
      aria-label="Paper weaving loom"
      data-result-revealed={showResult ? 'true' : 'false'}
    >
      <svg className="jr-weave-svg" viewBox="0 0 360 192" role="img" aria-label={svgLabel}>
        <rect width="360" height="192" rx="16" fill="#fff9ef" />

        {/* Column coordinates */}
        {Array.from({ length: cols }, (_, c) => (
          <text
            key={`col-${c}`}
            x={gridX + (c + 0.5) * cellW}
            y="14"
            textAnchor="middle"
            fill="#47337a"
            fontSize="13"
            fontWeight="800"
          >
            C{c + 1}
          </text>
        ))}

        {/* Row coordinates */}
        {Array.from({ length: rows }, (_, r) => (
          <text
            key={`row-${r}`}
            x="13"
            y={gridY + (r + 0.5) * cellH + 3.5}
            textAnchor="middle"
            fill="#47337a"
            fontSize="13"
            fontWeight="800"
          >
            R{r + 1}
          </text>
        ))}

        {/* Wooden / cardboard notched loom frame */}
        <rect
          x="26"
          y="18"
          width="208"
          height="160"
          rx="14"
          fill="#f2ddb4"
          stroke="#8a5d2c"
          strokeWidth="2.4"
        />
        <rect
          x="38"
          y="28"
          width="184"
          height="140"
          rx="8"
          fill="#fffdf8"
          stroke="#b88951"
          strokeWidth="1.8"
        />

        {/* Warp strip ends tucked into top & bottom notches */}
        {Array.from({ length: cols }, (_, c) => {
          const cx = gridX + (c + 0.5) * cellW;
          return (
            <g key={`warp-end-${c}`}>
              <rect
                x={cx - stripW / 2}
                y="20"
                width={stripW}
                height="12"
                rx="3"
                fill={warpColor}
                stroke={warpStroke}
                strokeWidth="1.5"
              />
              <rect
                x={cx - stripW / 2}
                y="164"
                width={stripW}
                height="12"
                rx="3"
                fill={warpColor}
                stroke={warpStroke}
                strokeWidth="1.5"
              />
            </g>
          );
        })}

        {/* Weft strip ends tucked into left & right notches */}
        {Array.from({ length: rows }, (_, r) => {
          const cy = gridY + (r + 0.5) * cellH;
          return (
            <g key={`weft-end-${r}`}>
              <rect
                x="28"
                y={cy - stripH / 2}
                width="14"
                height={stripH}
                rx="3"
                fill={weftColor}
                stroke={weftStroke}
                strokeWidth="1.5"
              />
              <rect
                x="218"
                y={cy - stripH / 2}
                width="14"
                height={stripH}
                rx="3"
                fill={weftColor}
                stroke={weftStroke}
                strokeWidth="1.5"
              />
            </g>
          );
        })}

        {/* Crossings: physical Over / Under layering + non-colour ridge cues */}
        {displayedGrid.map((row, r) =>
          row.map((state, c) => {
            const cx = gridX + (c + 0.5) * cellW;
            const cy = gridY + (r + 0.5) * cellH;
            const isEditable = editableSet.has(`${r}:${c}`);
            const canClick = showControls && isEditable;

            const warpSegment = (
              <g>
                <rect
                  x={cx - stripW / 2}
                  y={cy - cellH / 2}
                  width={stripW}
                  height={cellH}
                  fill={warpColor}
                  stroke={warpStroke}
                  strokeWidth="1.4"
                />
                <line
                  x1={cx - stripW * 0.18}
                  y1={cy - cellH / 2 + 2}
                  x2={cx - stripW * 0.18}
                  y2={cy + cellH / 2 - 2}
                  stroke="#ffffff"
                  strokeWidth="1.4"
                  strokeOpacity="0.65"
                  strokeLinecap="round"
                />
                <line
                  x1={cx + stripW * 0.18}
                  y1={cy - cellH / 2 + 2}
                  x2={cx + stripW * 0.18}
                  y2={cy + cellH / 2 - 2}
                  stroke={warpStroke}
                  strokeWidth="1.2"
                  strokeOpacity="0.35"
                  strokeLinecap="round"
                />
              </g>
            );

            const weftSegment = (
              <g>
                <rect
                  x={cx - cellW / 2}
                  y={cy - stripH / 2}
                  width={cellW}
                  height={stripH}
                  fill={weftColor}
                  stroke={weftStroke}
                  strokeWidth="1.4"
                />
                <line
                  x1={cx - cellW / 2 + 2}
                  y1={cy - stripH * 0.18}
                  x2={cx + cellW / 2 - 2}
                  y2={cy - stripH * 0.18}
                  stroke="#ffffff"
                  strokeWidth="1.4"
                  strokeOpacity="0.7"
                  strokeLinecap="round"
                />
                <line
                  x1={cx - cellW / 2 + 2}
                  y1={cy + stripH * 0.18}
                  x2={cx + cellW / 2 - 2}
                  y2={cy + stripH * 0.18}
                  stroke={weftStroke}
                  strokeWidth="1.2"
                  strokeOpacity="0.35"
                  strokeLinecap="round"
                />
              </g>
            );

            return (
              <g
                key={`${r}:${c}`}
                onClick={canClick ? () => toggleCell(r, c) : undefined}
                style={canClick ? { cursor: 'pointer' } : undefined}
              >
                {state === 'O' ? (
                  <>
                    {warpSegment}
                    {/* Soft drop shadow under weft passing Over */}
                    <rect
                      x={cx - stripW / 2 - 1}
                      y={cy - stripH / 2 - 2.5}
                      width={stripW + 2}
                      height={stripH + 5}
                      fill="#1b263b"
                      opacity="0.16"
                    />
                    {weftSegment}
                  </>
                ) : (
                  <>
                    {weftSegment}
                    {/* Soft drop shadow under warp passing Over (weft goes Under) */}
                    <rect
                      x={cx - stripW / 2 - 2.5}
                      y={cy - stripH / 2 - 1}
                      width={stripW + 5}
                      height={stripH + 2}
                      fill="#1b263b"
                      opacity="0.16"
                    />
                    {warpSegment}
                  </>
                )}

                {isEditable && showControls ? (
                  <rect
                    x={cx - stripW / 2 - 3}
                    y={cy - stripH / 2 - 3}
                    width={stripW + 6}
                    height={stripH + 6}
                    rx="4"
                    fill="transparent"
                    stroke="#3c2278"
                    strokeWidth="2"
                    strokeDasharray="4 2"
                  />
                ) : (
                  !isEditable && (
                    <circle
                      cx={cx + stripW / 2 - 3}
                      cy={cy - stripH / 2 + 3}
                      r="1.5"
                      fill="#233046"
                      opacity="0.3"
                    />
                  )
                )}
              </g>
            );
          }),
        )}

        {/* Right panel: Woven result preview (hidden in Classroom before reveal) */}
        {showResult ? (
          <g data-testid="weave-result-panel">
            <rect
              x="244"
              y="18"
              width="106"
              height="160"
              rx="12"
              fill="#ffffff"
              stroke="#c8b6e2"
              strokeWidth="2"
            />
            <text
              x="297"
              y="36"
              textAnchor="middle"
              fill="#3c257d"
              fontSize="12"
              fontWeight="900"
            >
              Woven result
            </text>

            {/* Mini 2D woven mat */}
            {displayedGrid.map((row, r) =>
              row.map((state, c) => {
                const mx = matOriginX + c * (matBox + matGap);
                const my = matOriginY + r * (matBox + matGap);
                return (
                  <g key={`mat-${r}-${c}`}>
                    <rect
                      x={mx}
                      y={my}
                      width={matBox}
                      height={matBox}
                      rx="3"
                      fill={state === 'O' ? weftColor : warpColor}
                      stroke={state === 'O' ? weftStroke : warpStroke}
                      strokeWidth="1.2"
                    />
                    {state === 'O' ? (
                      <rect
                        x={mx + 3}
                        y={my + matBox / 2 - 1.5}
                        width={matBox - 6}
                        height="3"
                        rx="1.5"
                        fill="#ffffff"
                        opacity="0.88"
                      />
                    ) : (
                      <rect
                        x={mx + matBox / 2 - 1.5}
                        y={my + 3}
                        width="3"
                        height={matBox - 6}
                        rx="1.5"
                        fill="#ffffff"
                        opacity="0.88"
                      />
                    )}
                  </g>
                );
              }),
            )}

            {/* Interlock seal */}
            <rect
              x="253"
              y="140"
              width="88"
              height="24"
              rx="8"
              fill={interlocked ? '#dff6ea' : '#fff0d6'}
              stroke={interlocked ? '#1e784c' : '#9c5a10'}
              strokeWidth="1.5"
            />
            <text
              x="297"
              y="156"
              textAnchor="middle"
              fill={interlocked ? '#155736' : '#733e06'}
              fontSize="13"
              fontWeight="800"
            >
              {revealed ? patternName.slice(0, 15) : interlocked ? 'Interlocked ✓' : 'Loose strip !'}
            </text>
          </g>
        ) : (
          <g data-testid="weave-result-hidden">
            <rect
              x="244"
              y="18"
              width="106"
              height="160"
              rx="12"
              fill="#f4effc"
              stroke="#7e68b5"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <text
              x="297"
              y="42"
              textAnchor="middle"
              fill="#493385"
              fontSize="12"
              fontWeight="900"
            >
              Woven result
            </text>
            <circle
              cx="297"
              cy="94"
              r="22"
              fill="#ffffff"
              stroke="#7e68b5"
              strokeWidth="2"
            />
            <text
              x="297"
              y="103"
              textAnchor="middle"
              fill="#493385"
              fontSize="24"
              fontWeight="900"
            >
              ?
            </text>
            <text
              x="297"
              y="146"
              textAnchor="middle"
              fill="#4e3d7d"
              fontSize="9.5"
              fontWeight="800"
            >
              Hidden until reveal
            </text>
          </g>
        )}
      </svg>

      {showResult && (
        <output className="jr-weave-status" aria-live="polite">
          {revealed
            ? `${patternName} · Strips interlocked`
            : `${interlocked ? 'Strips interlocked' : 'Loose strip'} · ${overCount} Over, ${underCount} Under`}
        </output>
      )}

      {showControls && (
        <div className="jr-weave-controls">
          <div
            className="jr-weave-grid"
            data-cols={editable.length}
            role="group"
            aria-label="Editable loom crossings"
          >
            {editable.map(([r, c]) => {
              const state = grid[r][c];
              const stateWord = state === 'O' ? 'Over' : 'Under';
              return (
                <button
                  key={`${r}:${c}`}
                  type="button"
                  className="jr-weave-cell-btn"
                  aria-pressed={state === 'O'}
                  aria-label={`Row ${r + 1} column ${c + 1}: ${stateWord}`}
                  onClick={() => toggleCell(r, c)}
                >
                  <span className="jr-weave-coord">
                    R{r + 1}·C{c + 1}
                  </span>
                  <span className="jr-weave-state">{state === 'O' ? '▬ Over' : '▮ Under'}</span>
                </button>
              );
            })}
          </div>
          <div className="jr-weave-actions">
            <button
              type="button"
              className="jr-weave-reset"
              disabled={isAtInitial}
              onClick={handleReset}
            >
              Reset
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
