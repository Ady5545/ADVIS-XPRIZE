import { useState } from 'react';
import {
  beamTilt,
  sideMoment,
  sideWeight,
  type BalanceVisual,
  type BeamLoad,
  type BeamState,
} from './balance.mts';
import './balance.css';

export interface BalanceBoardProps {
  visual: BalanceVisual;
  interactive: boolean;
  revealed: boolean;
}

const CX = 180;
const CY = 114;
const STEP_PX = 34;
const PAN_OFFSET = 96;

function armX(side: 'left' | 'right', dist: number, showMarks: boolean): number {
  const offset = showMarks ? dist * STEP_PX : PAN_OFFSET;
  return side === 'left' ? CX - offset : CX + offset;
}

function statesEqual(a: BeamState, b: BeamState): boolean {
  const sameSide = (x: readonly BeamLoad[], y: readonly BeamLoad[]) =>
    x.length === y.length &&
    x.every((item, i) => item.weight === y[i].weight && item.dist === y[i].dist && Boolean(item.mystery) === Boolean(y[i].mystery));
  return sameSide(a.left, b.left) && sameSide(a.right, b.right);
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function updateLoad(
  loads: readonly BeamLoad[],
  index: number,
  patch: Partial<BeamLoad>,
): readonly BeamLoad[] {
  return loads.map((item, i) => (i === index ? { ...item, ...patch } : item));
}

function adjustMystery(state: BeamState, delta: number, maxWeight: number): BeamState {
  const leftIdx = state.left.findIndex((item) => item.mystery);
  if (leftIdx >= 0) {
    const cur = state.left[leftIdx].weight;
    return { ...state, left: updateLoad(state.left, leftIdx, { weight: clamp(cur + delta, 0, maxWeight) }) };
  }
  const rightIdx = state.right.findIndex((item) => item.mystery);
  if (rightIdx >= 0) {
    const cur = state.right[rightIdx].weight;
    return { ...state, right: updateLoad(state.right, rightIdx, { weight: clamp(cur + delta, 0, maxWeight) }) };
  }
  return state;
}

function findMystery(state: BeamState): BeamLoad | undefined {
  return state.left.find((item) => item.mystery) ?? state.right.find((item) => item.mystery);
}

function describeLoad(load: BeamLoad, showMarks: boolean, showMysteryValue: boolean): string {
  if (load.mystery) {
    return showMysteryValue && load.weight > 0 ? `mystery block ${load.weight}` : 'mystery block';
  }
  return showMarks ? `${load.weight} at mark ${load.dist}` : String(load.weight);
}

function describeSide(loads: readonly BeamLoad[], showMarks: boolean, showMysteryValue: boolean): string {
  return loads.map((item) => describeLoad(item, showMarks, showMysteryValue)).join(' and ');
}

function sideFormula(loads: readonly BeamLoad[], showMarks: boolean, showMysteryValue: boolean): string {
  if (showMarks) {
    const terms = loads.map((item) => `${item.weight}×${item.dist}`);
    const total = sideMoment(loads);
    return loads.length > 1 ? `${terms.join(' + ')} = ${total}` : `${terms[0]} = ${total}`;
  }
  const hasBlankMystery = loads.some((item) => item.mystery && (!showMysteryValue || item.weight === 0));
  if (hasBlankMystery) {
    return loads.map((item) => (item.mystery ? '?' : String(item.weight))).join(' + ');
  }
  const total = sideWeight(loads);
  return loads.length > 1
    ? `${loads.map((item) => String(item.weight)).join(' + ')} = ${total}`
    : String(total);
}

function outcomeLabel(state: BeamState): string {
  const diff = sideMoment(state.right) - sideMoment(state.left);
  if (diff === 0) return 'Balanced!';
  return diff > 0 ? 'Right drops' : 'Left drops';
}

function WeightBlock({
  x,
  load,
  side,
  showMarks,
  showMysteryValue,
  isEvidence,
}: {
  x: number;
  load: BeamLoad;
  side: 'left' | 'right';
  showMarks: boolean;
  showMysteryValue: boolean;
  isEvidence: boolean;
}) {
  const visualWeight = load.mystery && (!showMysteryValue || load.weight === 0) ? 3 : Math.max(1, load.weight);
  const w = 24 + Math.min(visualWeight, 6) * 2.2;
  const h = 21 + Math.min(visualWeight, 6) * 2.4;
  const baseTop = showMarks ? CY - 6 : CY - 12;
  const topY = baseTop - h;

  const palette = load.mystery
    ? { fill: '#c084fc', stroke: '#581c87', cap: '#e9d5ff', ink: '#3b0764' }
    : side === 'left'
      ? { fill: '#fb923c', stroke: '#9a3412', cap: '#fed7aa', ink: '#431407' }
      : { fill: '#38bdf8', stroke: '#0c4a6e', cap: '#bae6fd', ink: '#082f49' };

  const label = load.mystery
    ? showMysteryValue && load.weight > 0
      ? `?=${load.weight}`
      : '?'
    : String(load.weight);

  return (
    <g
      transform={`translate(${x} 0)`}
      data-evidence={isEvidence ? 'true' : undefined}
    >
      <rect
        x={-6}
        y={topY - 5}
        width={12}
        height={6}
        rx={2}
        fill={palette.cap}
        stroke={palette.stroke}
        strokeWidth="1.8"
      />
      <rect
        x={-w / 2}
        y={topY}
        width={w}
        height={h}
        rx={5}
        fill={palette.fill}
        stroke={isEvidence ? '#15803d' : palette.stroke}
        strokeWidth={isEvidence ? 2.6 : 2}
      />
      <path
        d={`M${-w / 2 + 4} ${topY + 4}H${w / 2 - 4}`}
        stroke="#ffffff"
        strokeOpacity="0.45"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <text
        y={topY + h / 2 + 4.5}
        textAnchor="middle"
        fontSize={label.length > 2 ? '10.5' : '17'}
        fontWeight="900"
        fill={palette.ink}
      >
        {label}
      </text>
    </g>
  );
}

function renderSideLoads(
  loads: readonly BeamLoad[],
  side: 'left' | 'right',
  showMarks: boolean,
  showMysteryValue: boolean,
  revealed: boolean,
  startLoads: readonly BeamLoad[],
) {
  const counts = new Map<number, number>();
  for (const item of loads) counts.set(item.dist, (counts.get(item.dist) ?? 0) + 1);
  const seen = new Map<number, number>();

  return loads.map((load, idx) => {
    const totalAtDist = counts.get(load.dist) ?? 1;
    const posAtDist = seen.get(load.dist) ?? 0;
    seen.set(load.dist, posAtDist + 1);
    const dx = totalAtDist > 1 ? (posAtDist - (totalAtDist - 1) / 2) * 32 : 0;
    const x = armX(side, load.dist, showMarks) + dx;
    const prev = startLoads[idx];
    const changed =
      !prev ||
      prev.weight !== load.weight ||
      prev.dist !== load.dist ||
      Boolean(load.mystery);

    return (
      <WeightBlock
        key={`${side}-${idx}`}
        x={x}
        load={load}
        side={side}
        showMarks={showMarks}
        showMysteryValue={showMysteryValue}
        isEvidence={revealed && changed}
      />
    );
  });
}

export function BalanceBoard({ visual, interactive, revealed }: BalanceBoardProps) {
  const [state, setState] = useState<BeamState>(visual.start);

  const displayed = revealed ? visual.solution : interactive ? state : visual.start;
  const showResults = interactive || revealed;
  const angle = showResults ? beamTilt(displayed) : 0;
  const outcome = outcomeLabel(displayed);
  const isLevel = angle === 0;
  const explore = interactive && !revealed;

  const leftM = sideMoment(displayed.left);
  const rightM = sideMoment(displayed.right);
  const leftText = sideFormula(displayed.left, visual.showMarks, showResults);
  const rightText = sideFormula(displayed.right, visual.showMarks, showResults);

  const statusText = `Left: ${leftText} · Right: ${rightText} — ${outcome}`;

  const svgLabel = showResults
    ? `Balance beam: ${outcome} Left: ${describeSide(displayed.left, visual.showMarks, true)}. Right: ${describeSide(displayed.right, visual.showMarks, true)}.`
    : `Level balance beam. Left: ${describeSide(displayed.left, visual.showMarks, false)}. Right: ${describeSide(displayed.right, visual.showMarks, false)}.`;

  const isDefault = statesEqual(state, visual.start);
  const leftWeight = state.left[0]?.weight ?? 0;
  const rightLastIndex = state.right.length - 1;
  const rightLast = state.right[rightLastIndex];
  const mysteryLoad = findMystery(state);

  const pillText = visual.showMarks
    ? `${leftM} vs ${rightM} · ${outcome}`
    : `${sideWeight(displayed.left)} vs ${sideWeight(displayed.right)} · ${outcome}`;
  const pillWidth = Math.max(118, pillText.length * 7.2 + 24);

  return (
    <section
      className="jr-balance"
      aria-label="Balance beam"
      data-control={visual.control}
      data-revealed={revealed ? 'true' : undefined}
    >
      <svg className="jr-balance-svg" viewBox="0 0 360 196" role="img" aria-label={svgLabel}>
        <rect width="360" height="196" rx="16" fill="#edf6ff" />
        <rect x="0" y="160" width="360" height="36" fill="#f6e0b5" />
        <path d="M0 160H360" stroke="#c59452" strokeWidth="2.5" />

        {/* Fulcrum support */}
        <path
          d="M154 160L180 114L206 160Z"
          fill="#f6ba42"
          stroke="#8a5218"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <rect x="148" y="158" width="64" height="8" rx="4" fill="#d99429" stroke="#8a5218" strokeWidth="2" />

        {/* Beam assembly */}
        <g
          className="jr-balance-beam"
          data-angle={angle}
          style={{ transform: `rotate(${angle}deg)` }}
        >
          <rect
            x="28"
            y={CY - 6}
            width="304"
            height="12"
            rx="6"
            fill="#3482cc"
            stroke="#13385c"
            strokeWidth="2.2"
          />
          <path d="M36 110H324" stroke="#89c9ff" strokeWidth="2" strokeLinecap="round" />

          {visual.showMarks ? (
            [1, 2, 3, 4].map((mark) => {
              const lx = armX('left', mark, true);
              const rx = armX('right', mark, true);
              return (
                <g key={mark}>
                  {[lx, rx].map((mx, sideIdx) => (
                    <g key={sideIdx}>
                      <line x1={mx} y1={CY - 6} x2={mx} y2={CY + 6} stroke="#13385c" strokeWidth="2" />
                      <circle cx={mx} cy={CY} r="2.5" fill="#ffffff" />
                      <text
                        x={mx}
                        y={CY + 20}
                        textAnchor="middle"
                        fontSize="15"
                        fontWeight="850"
                        fill="#1d3d63"
                      >
                        {mark}
                      </text>
                    </g>
                  ))}
                </g>
              );
            })
          ) : (
            <>
              {[armX('left', 2, false), armX('right', 2, false)].map((px, i) => (
                <g key={i}>
                  <rect x={px - 6} y={CY - 12} width="12" height="6" fill="#64748b" stroke="#1e293b" strokeWidth="1.5" />
                  <rect x={px - 36} y={CY - 15} width="72" height="5" rx="2.5" fill="#e2e8f0" stroke="#334155" strokeWidth="1.6" />
                </g>
              ))}
            </>
          )}

          {renderSideLoads(displayed.left, 'left', visual.showMarks, showResults, revealed, visual.start.left)}
          {renderSideLoads(displayed.right, 'right', visual.showMarks, showResults, revealed, visual.start.right)}
        </g>

        {/* Fulcrum pivot cap */}
        <circle
          cx={CX}
          cy={CY}
          r="7"
          fill={showResults ? (isLevel ? '#22c55e' : '#38bdf8') : '#fff8eb'}
          stroke="#13385c"
          strokeWidth="2.2"
        />

        {revealed && (
          <g transform={`translate(${CX} 22)`} data-evidence="true">
            <rect
              x={-pillWidth / 2}
              y="-12"
              width={pillWidth}
              height="24"
              rx="12"
              fill={isLevel ? '#15803d' : '#1d4ed8'}
              stroke={isLevel ? '#14532d' : '#1e3a8a'}
              strokeWidth="1.8"
            />
            <text y="4" textAnchor="middle" fontSize="11.5" fontWeight="850" fill="#ffffff">
              {pillText}
            </text>
          </g>
        )}
      </svg>

      {explore && (
        <>
          <output className="jr-balance-status">{statusText}</output>
          <div className="jr-balance-controls" role="group" aria-label="Balance controls">
            {(visual.control === 'both-weight' || visual.control === 'left-weight') && (
              <>
                <button
                  type="button"
                  aria-label="Remove left weight"
                  disabled={leftWeight <= 0}
                  onClick={() =>
                    setState((s) => ({
                      ...s,
                      left: updateLoad(s.left, 0, { weight: clamp(leftWeight - 1, 0, visual.maxWeight) }),
                    }))
                  }
                >
                  Left −
                </button>
                <button
                  type="button"
                  aria-label="Add left weight"
                  disabled={leftWeight >= visual.maxWeight}
                  onClick={() =>
                    setState((s) => ({
                      ...s,
                      left: updateLoad(s.left, 0, { weight: clamp(leftWeight + 1, 0, visual.maxWeight) }),
                    }))
                  }
                >
                  Left +
                </button>
              </>
            )}

            {(visual.control === 'both-weight' || visual.control === 'right-weight') && (
              <>
                <button
                  type="button"
                  aria-label="Remove right weight"
                  disabled={(rightLast?.weight ?? 0) <= 0}
                  onClick={() =>
                    setState((s) => ({
                      ...s,
                      right: updateLoad(s.right, rightLastIndex, {
                        weight: clamp((s.right[rightLastIndex]?.weight ?? 0) - 1, 0, visual.maxWeight),
                      }),
                    }))
                  }
                >
                  Right −
                </button>
                <button
                  type="button"
                  aria-label="Add right weight"
                  disabled={(rightLast?.weight ?? 0) >= visual.maxWeight}
                  onClick={() =>
                    setState((s) => ({
                      ...s,
                      right: updateLoad(s.right, rightLastIndex, {
                        weight: clamp((s.right[rightLastIndex]?.weight ?? 0) + 1, 0, visual.maxWeight),
                      }),
                    }))
                  }
                >
                  Right +
                </button>
              </>
            )}

            {visual.control === 'mystery' && (
              <>
                <button
                  type="button"
                  aria-label="Decrease mystery weight"
                  disabled={(mysteryLoad?.weight ?? 0) <= 0}
                  onClick={() => setState((s) => adjustMystery(s, -1, visual.maxWeight))}
                >
                  ? −
                </button>
                <button
                  type="button"
                  aria-label="Increase mystery weight"
                  disabled={(mysteryLoad?.weight ?? 0) >= visual.maxWeight}
                  onClick={() => setState((s) => adjustMystery(s, 1, visual.maxWeight))}
                >
                  ? +
                </button>
              </>
            )}

            {visual.control === 'right-torque' && (
              <>
                <button
                  type="button"
                  aria-label="Decrease right weight"
                  disabled={(rightLast?.weight ?? 1) <= 1}
                  onClick={() =>
                    setState((s) => ({
                      ...s,
                      right: updateLoad(s.right, rightLastIndex, {
                        weight: clamp((s.right[rightLastIndex]?.weight ?? 1) - 1, 1, visual.maxWeight),
                      }),
                    }))
                  }
                >
                  Weight −
                </button>
                <button
                  type="button"
                  aria-label="Increase right weight"
                  disabled={(rightLast?.weight ?? 1) >= visual.maxWeight}
                  onClick={() =>
                    setState((s) => ({
                      ...s,
                      right: updateLoad(s.right, rightLastIndex, {
                        weight: clamp((s.right[rightLastIndex]?.weight ?? 1) + 1, 1, visual.maxWeight),
                      }),
                    }))
                  }
                >
                  Weight +
                </button>
              </>
            )}

            {(visual.control === 'right-dist' || visual.control === 'right-torque') && (
              <>
                <button
                  type="button"
                  aria-label="Move right weight closer"
                  disabled={(rightLast?.dist ?? 1) <= 1}
                  onClick={() =>
                    setState((s) => ({
                      ...s,
                      right: updateLoad(s.right, rightLastIndex, {
                        dist: clamp((s.right[rightLastIndex]?.dist ?? 1) - 1, 1, 4),
                      }),
                    }))
                  }
                >
                  Closer
                </button>
                <button
                  type="button"
                  aria-label="Move right weight farther"
                  disabled={(rightLast?.dist ?? 1) >= 4}
                  onClick={() =>
                    setState((s) => ({
                      ...s,
                      right: updateLoad(s.right, rightLastIndex, {
                        dist: clamp((s.right[rightLastIndex]?.dist ?? 1) + 1, 1, 4),
                      }),
                    }))
                  }
                >
                  Farther
                </button>
              </>
            )}

            <button
              type="button"
              className="jr-balance-reset"
              disabled={isDefault}
              onClick={() => setState(visual.start)}
            >
              Reset
            </button>
          </div>
        </>
      )}
    </section>
  );
}
