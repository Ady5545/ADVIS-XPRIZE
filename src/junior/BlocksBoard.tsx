import React, { useState } from 'react';
import {
  cellLabel,
  cloneGrid,
  frontViewHeights,
  frontViewsEqual,
  gridsEqual,
  layerCount,
  stepCube,
  topViewGrid,
  topViewsEqual,
  totalCubes,
  type BlocksVisual,
  type Grid,
} from './blocks.mts';
import './blocks.css';

const HALF_W = 22;
const HALF_H = 11;
const CUBE_H = 22;
const COL_NAMES = ['A', 'B', 'C', 'D'] as const;

const LAYER_PALETTE = [
  { top: '#ffe07d', left: '#f7b733', right: '#d98a16' },
  { top: '#7ce0f5', left: '#38b6dc', right: '#1f8bb4' },
  { top: '#8ee8a7', left: '#46c276', right: '#279453' },
  { top: '#c9b3ff', left: '#9877f0', right: '#6c4bc4' },
] as const;

function diamondPts(cx: number, cy: number, hw = HALF_W, hh = HALF_H): string {
  return `${cx},${cy - hh} ${cx + hw},${cy} ${cx},${cy + hh} ${cx - hw},${cy}`;
}

function Cube({ cx, baseY, z }: { cx: number; baseY: number; z: number }) {
  const palette = LAYER_PALETTE[z % LAYER_PALETTE.length];
  const yt = baseY - (z + 1) * CUBE_H;
  const yb = baseY - z * CUBE_H;
  return (
    <g stroke="#1e3a5f" strokeWidth="1.5" strokeLinejoin="round">
      <polygon points={diamondPts(cx, yt)} fill={palette.top} />
      <polygon
        points={diamondPts(cx, yt, HALF_W * 0.48, HALF_H * 0.48)}
        fill="#ffffff"
        fillOpacity="0.28"
        stroke="none"
      />
      <polygon
        points={`${cx - HALF_W},${yt} ${cx},${yt + HALF_H} ${cx},${yb + HALF_H} ${cx - HALF_W},${yb}`}
        fill={palette.left}
      />
      <polygon
        points={`${cx},${yt + HALF_H} ${cx + HALF_W},${yt} ${cx + HALF_W},${yb} ${cx},${yb + HALF_H}`}
        fill={palette.right}
      />
    </g>
  );
}

function IsoGrid({
  grid,
  maxHeight,
  centerX,
  topPad = 26,
  title,
  selected,
  onSelectCell,
  frontArrow,
  dims,
}: {
  grid: Grid;
  maxHeight: number;
  centerX: number;
  topPad?: number;
  title?: string;
  selected?: readonly [number, number];
  onSelectCell?: (row: number, col: number) => void;
  frontArrow?: boolean;
  dims?: readonly [number, number, number];
}) {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const originX = centerX - ((cols - rows) * HALF_W) / 2;
  const originY = topPad + maxHeight * CUBE_H + HALF_H;

  const project = (r: number, c: number) => ({
    cx: originX + (c - r) * HALF_W,
    baseY: originY + (c + r) * HALF_H,
  });

  const interactive = Boolean(onSelectCell);

  return (
    <g>
      {title && (
        <text
          x={centerX}
          y="15"
          textAnchor="middle"
          fill="#1e3a5f"
          fontSize="11.5"
          fontWeight="800"
        >
          {title}
        </text>
      )}
      {grid.map((row, r) =>
        row.map((_, c) => {
          const { cx, baseY } = project(r, c);
          const isSel = selected?.[0] === r && selected?.[1] === c;
          return (
            <polygon
              key={`f-${r}-${c}`}
              points={diamondPts(cx, baseY)}
              fill={isSel ? '#dbeafe' : '#e8f2fc'}
              stroke={isSel ? '#1d4ed8' : '#7b9cbd'}
              strokeWidth={isSel ? 2 : 1.2}
              className={interactive ? 'jr-blocks-cell' : undefined}
              onClick={onSelectCell ? () => onSelectCell(r, c) : undefined}
            />
          );
        }),
      )}
      {grid.map((row, r) =>
        row.map((height, c) => {
          const { cx, baseY } = project(r, c);
          const isSel = selected?.[0] === r && selected?.[1] === c;
          const selY = baseY - height * CUBE_H;
          return (
            <g
              key={`c-${r}-${c}`}
              className={interactive ? 'jr-blocks-cell' : undefined}
              onClick={onSelectCell ? () => onSelectCell(r, c) : undefined}
            >
              {Array.from({ length: height }, (_, z) => (
                <Cube key={z} cx={cx} baseY={baseY} z={z} />
              ))}
              {isSel && (
                <polygon
                  points={diamondPts(cx, selY, HALF_W * 0.86, HALF_H * 0.86)}
                  fill="#2563eb"
                  fillOpacity="0.16"
                  stroke="#1d4ed8"
                  strokeWidth="2.2"
                  strokeDasharray={height === 0 ? '4 2' : undefined}
                  pointerEvents="none"
                />
              )}
            </g>
          );
        }),
      )}
      {Array.from({ length: cols }, (_, c) => {
        const { cx, baseY } = project(rows - 1, c);
        return (
          <text
            key={`col-${c}`}
            x={cx + HALF_W * 0.5 + 5}
            y={baseY + HALF_H * 0.5 + 11}
            textAnchor="middle"
            fill="#334e68"
            fontSize="10"
            fontWeight="800"
          >
            {COL_NAMES[c]}
          </text>
        );
      })}
      {Array.from({ length: rows }, (_, r) => {
        const { cx, baseY } = project(r, 0);
        return (
          <text
            key={`row-${r}`}
            x={cx - HALF_W * 0.5 - 8}
            y={baseY + HALF_H * 0.5 + 10}
            textAnchor="middle"
            fill="#334e68"
            fontSize="10"
            fontWeight="800"
          >
            {r + 1}
          </text>
        );
      })}
      {frontArrow && (() => {
        const { cx, baseY } = project(rows - 1, 0);
        return (
          <text
            x={cx - 6}
            y={baseY + HALF_H + 30}
            textAnchor="middle"
            fill="#1d4ed8"
            fontSize="9.5"
            fontWeight="800"
            pointerEvents="none"
          >
            ↗ Front
          </text>
        );
      })()}
      {dims && (() => {
        const { baseY } = project(rows - 1, cols - 1);
        return (
          <text
            x={centerX}
            y={baseY + HALF_H + 22}
            textAnchor="middle"
            fill="#1e3a5f"
            fontSize="10.5"
            fontWeight="800"
          >
            {dims[0]} wide × {dims[1]} deep × {dims[2]} high
          </text>
        );
      })()}
    </g>
  );
}

function TopViewDiagram({
  grid,
  x,
  y,
  cell = 20,
  title = 'Top view',
}: {
  grid: Grid;
  x: number;
  y: number;
  cell?: number;
  title?: string;
}) {
  const occupied = topViewGrid(grid);
  const rows = occupied.length;
  const cols = occupied[0]?.length ?? 0;
  return (
    <g transform={`translate(${x} ${y})`}>
      <text
        x={(cols * cell) / 2}
        y="-7"
        textAnchor="middle"
        fill="#1e3a5f"
        fontSize="10.5"
        fontWeight="800"
      >
        {title}
      </text>
      {occupied.map((row, r) =>
        row.map((hasCube, c) => (
          <rect
            key={`${r}-${c}`}
            x={c * cell}
            y={r * cell}
            width={cell}
            height={cell}
            rx="3"
            fill={hasCube ? '#38b6dc' : '#f1f5f9'}
            stroke={hasCube ? '#1e3a5f' : '#94a3b8'}
            strokeWidth="1.5"
          />
        )),
      )}
      {Array.from({ length: cols }, (_, c) => (
        <text
          key={`tc-${c}`}
          x={c * cell + cell / 2}
          y={rows * cell + 11}
          textAnchor="middle"
          fill="#334e68"
          fontSize="9"
          fontWeight="800"
        >
          {COL_NAMES[c]}
        </text>
      ))}
      {Array.from({ length: rows }, (_, r) => (
        <text
          key={`tr-${r}`}
          x="-7"
          y={r * cell + cell / 2 + 3}
          textAnchor="middle"
          fill="#334e68"
          fontSize="9"
          fontWeight="800"
        >
          {r + 1}
        </text>
      ))}
    </g>
  );
}

function FrontViewDiagram({
  grid,
  maxHeight,
  x,
  y,
  cell = 20,
  title = 'Front view',
}: {
  grid: Grid;
  maxHeight: number;
  x: number;
  y: number;
  cell?: number;
  title?: string;
}) {
  const heights = frontViewHeights(grid);
  const cols = heights.length;
  return (
    <g transform={`translate(${x} ${y})`}>
      <text
        x={(cols * cell) / 2}
        y="-7"
        textAnchor="middle"
        fill="#1e3a5f"
        fontSize="10.5"
        fontWeight="800"
      >
        {title}
      </text>
      {heights.map((h, c) =>
        Array.from({ length: maxHeight }, (_, z) => {
          const filled = z < h;
          const rowY = (maxHeight - 1 - z) * cell;
          const fill = filled ? LAYER_PALETTE[z % LAYER_PALETTE.length].left : '#f1f5f9';
          return (
            <rect
              key={`${c}-${z}`}
              x={c * cell}
              y={rowY}
              width={cell}
              height={cell}
              rx="3"
              fill={fill}
              stroke={filled ? '#1e3a5f' : '#cbd5e1'}
              strokeWidth="1.4"
            />
          );
        }),
      )}
      {heights.map((_, c) => (
        <text
          key={`fc-${c}`}
          x={c * cell + cell / 2}
          y={maxHeight * cell + 11}
          textAnchor="middle"
          fill="#334e68"
          fontSize="9"
          fontWeight="800"
        >
          {COL_NAMES[c]}
        </text>
      ))}
    </g>
  );
}

function buildStatus(
  visual: BlocksVisual,
  grid: Grid,
  sel: readonly [number, number],
  interactive: boolean,
  revealed: boolean,
): string {
  if (revealed) {
    const solTotal = totalCubes(visual.solution);
    switch (visual.topic) {
      case 'copy':
        return `Model: ${solTotal} cubes`;
      case 'delta': {
        const diff = solTotal - totalCubes(visual.initial);
        return `Goal matched (${diff >= 0 ? '+' : '−'}${Math.abs(diff)} ${Math.abs(diff) === 1 ? 'cube' : 'cubes'})`;
      }
      case 'layers':
        return `Layer 1: ${layerCount(visual.solution, 1)} · Layer 2: ${layerCount(visual.solution, 2)} · Total: ${solTotal}`;
      case 'fill-layer':
        return `Solid 2-layer 2×2 block: ${solTotal} cubes (+${solTotal - totalCubes(visual.initial)} added)`;
      case 'top-view': {
        const squares = topViewGrid(visual.solution).flat().filter(Boolean).length;
        return `Top view: ${squares} squares covered`;
      }
      case 'front-view':
        return `Front view heights: ${frontViewHeights(visual.solution).join(', ')}`;
      case 'build-views':
        return `Greatest matching shape: ${solTotal} cubes`;
      case 'volume':
        return `Volume: ${solTotal} cubic units`;
    }
  }
  if (!interactive) return '';
  const selName = cellLabel(sel[0], sel[1]);
  const selH = grid[sel[0]][sel[1]];
  const count = totalCubes(grid);
  if (visual.topic === 'build-views') {
    if (topViewsEqual(grid, visual.target) && frontViewsEqual(grid, visual.target)) {
      return `Views match! ${count} cubes built (${selName}: ${selH} high)`;
    }
    return `Selected ${selName} (${selH} high) · ${count} cubes built`;
  }
  if (visual.topic === 'layers') {
    const l1 = layerCount(grid, 1);
    const l2 = layerCount(grid, 2);
    const prefix = gridsEqual(grid, visual.target) ? 'Matches model! ' : `Selected ${selName} (${selH} high) · `;
    return `${prefix}Layer 1: ${l1} · Layer 2: ${l2}`;
  }
  if (gridsEqual(grid, visual.target)) {
    if (visual.topic === 'delta' || visual.topic === 'fill-layer') {
      const diff = count - totalCubes(visual.initial);
      return `Matches goal! (${diff >= 0 ? '+' : '−'}${Math.abs(diff)} ${Math.abs(diff) === 1 ? 'cube' : 'cubes'})`;
    }
    if (visual.topic === 'volume') {
      return `Matches goal! ${count} cubic units`;
    }
    return `Matches model! ${count} cubes (${selName}: ${selH} high)`;
  }
  return `Selected ${selName} (${selH} high) · ${count} ${visual.topic === 'volume' ? 'cubic units' : 'cubes'}`;
}

function buildAriaSummary(
  visual: BlocksVisual,
  grid: Grid,
  sel: readonly [number, number],
  interactive: boolean,
  revealed: boolean,
): string {
  if (revealed) return buildStatus(visual, grid, sel, interactive, true);
  if (interactive) return `Block builder: ${buildStatus(visual, grid, sel, true, false)}`;
  switch (visual.topic) {
    case 'delta':
      return `Start and Goal block models on a ${visual.cols} by ${visual.rows} grid`;
    case 'build-views':
      return `Top view and front view diagrams on a ${visual.cols} by ${visual.rows} grid`;
    case 'fill-layer':
      return `Incomplete ${visual.cols} by ${visual.rows} block model`;
    default:
      return `Isometric block model on a ${visual.cols} by ${visual.rows} grid`;
  }
}

export function BlocksBoard({
  visual,
  interactive,
  revealed,
}: {
  visual: BlocksVisual;
  interactive: boolean;
  revealed: boolean;
}) {
  const visualKey = `${visual.lessonId}:${visual.stageIndex}`;
  const [trackedKey, setTrackedKey] = useState(visualKey);
  const [grid, setGrid] = useState<number[][]>(() => cloneGrid(visual.initial));
  const [sel, setSel] = useState<[number, number]>([0, 0]);

  if (trackedKey !== visualKey) {
    setTrackedKey(visualKey);
    setGrid(cloneGrid(visual.initial));
    setSel([0, 0]);
  }

  const canEdit = interactive && !revealed;
  const selName = cellLabel(sel[0], sel[1]);
  const selHeight = grid[sel[0]]?.[sel[1]] ?? 0;
  const atInitial = gridsEqual(grid, visual.initial);
  const statusText = buildStatus(visual, grid, sel, interactive, revealed);
  const ariaSummary = buildAriaSummary(visual, grid, sel, interactive, revealed);

  function selectCell(r: number, c: number) {
    if (!canEdit) return;
    setSel([r, c]);
  }

  function changeCube(delta: 1 | -1) {
    if (!canEdit) return;
    setGrid((old) => stepCube(old, sel[0], sel[1], delta, visual.maxHeight));
  }

  function resetGrid() {
    if (!canEdit) return;
    setGrid(cloneGrid(visual.initial));
  }

  const dualLayout =
    revealed
      ? visual.topic === 'top-view' || visual.topic === 'front-view' || visual.topic === 'build-views'
      : interactive
        ? !(visual.topic === 'volume' && gridsEqual(visual.initial, visual.target))
        : visual.topic === 'delta' || visual.topic === 'build-views';

  const svgWidth = dualLayout ? 344 : 186;
  const svgHeight = visual.dims ? 178 : 162;

  function renderScene() {
    if (revealed) {
      if (visual.topic === 'top-view') {
        return (
          <>
            <IsoGrid grid={visual.solution} maxHeight={visual.maxHeight} centerX={92} title="3D model" />
            <TopViewDiagram grid={visual.solution} x={232} y={48} cell={24} />
          </>
        );
      }
      if (visual.topic === 'front-view') {
        return (
          <>
            <IsoGrid grid={visual.solution} maxHeight={visual.maxHeight} centerX={92} title="3D model" frontArrow />
            <FrontViewDiagram
              grid={visual.solution}
              maxHeight={visual.maxHeight}
              x={232}
              y={42}
              cell={22}
            />
          </>
        );
      }
      if (visual.topic === 'build-views') {
        return (
          <>
            <TopViewDiagram grid={visual.solution} x={34} y={24} cell={18} />
            <FrontViewDiagram grid={visual.solution} maxHeight={visual.maxHeight} x={34} y={94} cell={16} />
            <IsoGrid grid={visual.solution} maxHeight={visual.maxHeight} centerX={248} title="Solved 3D model" />
          </>
        );
      }
      return (
        <IsoGrid
          grid={visual.solution}
          maxHeight={visual.maxHeight}
          centerX={svgWidth / 2}
          title={visual.topic === 'delta' || visual.topic === 'fill-layer' ? 'Goal matched' : undefined}
          dims={visual.dims}
        />
      );
    }

    if (!interactive) {
      if (visual.topic === 'delta') {
        return (
          <>
            <IsoGrid grid={visual.initial} maxHeight={visual.maxHeight} centerX={86} title="Start" />
            <text x="172" y="96" textAnchor="middle" fill="#2563eb" fontSize="20" fontWeight="900">
              →
            </text>
            <IsoGrid grid={visual.target} maxHeight={visual.maxHeight} centerX={258} title="Goal" />
          </>
        );
      }
      if (visual.topic === 'build-views') {
        return (
          <>
            <TopViewDiagram grid={visual.target} x={74} y={46} cell={24} />
            <FrontViewDiagram grid={visual.target} maxHeight={visual.maxHeight} x={218} y={36} cell={24} />
          </>
        );
      }
      const shown = visual.topic === 'fill-layer' ? visual.initial : visual.target;
      return (
        <IsoGrid
          grid={shown}
          maxHeight={visual.maxHeight}
          centerX={svgWidth / 2}
          frontArrow={visual.topic === 'front-view'}
          dims={visual.dims}
        />
      );
    }

    if (visual.topic === 'build-views') {
      return (
        <>
          <TopViewDiagram grid={visual.target} x={34} y={24} cell={18} title="Goal top" />
          <FrontViewDiagram
            grid={visual.target}
            maxHeight={visual.maxHeight}
            x={34}
            y={94}
            cell={16}
            title="Goal front"
          />
          <IsoGrid
            grid={grid}
            maxHeight={visual.maxHeight}
            centerX={248}
            title="Your build"
            selected={sel}
            onSelectCell={selectCell}
          />
        </>
      );
    }

    if (visual.topic === 'volume' && gridsEqual(visual.initial, visual.target)) {
      return (
        <IsoGrid
          grid={grid}
          maxHeight={visual.maxHeight}
          centerX={svgWidth / 2}
          title="Your build"
          selected={sel}
          onSelectCell={selectCell}
          dims={visual.dims}
        />
      );
    }

    const leftGrid = visual.topic === 'delta' ? grid : visual.target;
    const rightGrid = visual.topic === 'delta' ? visual.target : grid;
    const leftEditable = visual.topic === 'delta';

    return (
      <>
        <IsoGrid
          grid={leftGrid}
          maxHeight={visual.maxHeight}
          centerX={86}
          title={leftEditable ? 'Your build' : visual.topic === 'volume' || visual.topic === 'fill-layer' ? 'Goal' : 'Model'}
          selected={leftEditable ? sel : undefined}
          onSelectCell={leftEditable ? selectCell : undefined}
          frontArrow={!leftEditable && visual.topic === 'front-view'}
          dims={!leftEditable ? visual.dims : undefined}
        />
        <IsoGrid
          grid={rightGrid}
          maxHeight={visual.maxHeight}
          centerX={258}
          title={!leftEditable ? 'Your build' : 'Goal'}
          selected={!leftEditable ? sel : undefined}
          onSelectCell={!leftEditable ? selectCell : undefined}
        />
      </>
    );
  }

  return (
    <div className="jr-blocks" data-revealed={revealed ? 'true' : undefined}>
      <svg
        className={dualLayout ? 'jr-blocks-wide' : undefined}
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        role="img"
        aria-label={ariaSummary}
      >
        {renderScene()}
      </svg>

      {(interactive || revealed) && (
        <output className="jr-blocks-status" aria-live="polite">
          {statusText}
        </output>
      )}

      {canEdit && (
        <div className="jr-blocks-controls">
          <div
            className="jr-blocks-cols"
            role="group"
            aria-label="Choose a column"
            style={{ '--jr-cols': visual.cols } as React.CSSProperties}
          >
            {grid.map((row, r) =>
              row.map((h, c) => {
                const label = cellLabel(r, c);
                const pressed = sel[0] === r && sel[1] === c;
                return (
                  <button
                    key={label}
                    type="button"
                    className="jr-blocks-col"
                    aria-pressed={pressed}
                    aria-label={`Column ${label}, height ${h}`}
                    onClick={() => selectCell(r, c)}
                  >
                    <span>{label}</span>
                    <b>{h}</b>
                  </button>
                );
              }),
            )}
          </div>
          <div className="jr-blocks-actions">
            <button
              type="button"
              className="jr-blocks-reset"
              disabled={atInitial}
              aria-label="Reset cubes"
              onClick={resetGrid}
            >
              Reset
            </button>
            <button
              type="button"
              className="jr-blocks-step"
              disabled={selHeight <= 0}
              aria-label={`Remove cube from ${selName}`}
              onClick={() => changeCube(-1)}
            >
              − Cube
            </button>
            <button
              type="button"
              className="jr-blocks-step jr-blocks-add"
              disabled={selHeight >= visual.maxHeight}
              aria-label={`Add cube to ${selName}`}
              onClick={() => changeCube(1)}
            >
              + Cube
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
