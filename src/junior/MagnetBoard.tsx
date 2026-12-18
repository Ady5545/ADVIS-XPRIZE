import { useState } from 'react';
import type {
  DistanceStep,
  FairObject,
  FairSetup,
  MagnetItem,
  MagnetItemKind,
  MagnetVisual,
  Pole,
} from './magnets.mts';
import './magnets.css';

export interface MagnetBoardProps {
  visual: MagnetVisual;
  interactive: boolean;
  revealed: boolean;
}

const SLOT_X = [64, 180, 296] as const;
const DIST_X: Record<DistanceStep, number> = { close: 132, medium: 214, far: 296 };
const DIST_LABEL: Record<DistanceStep, string> = { close: 'Close', medium: 'Medium', far: 'Far' };
const DIST_PULLED: Record<DistanceStep, number> = { close: 5, medium: 2, far: 0 };

function HorseshoeMagnet({ x, y, horizontal = false }: { x: number; y: number; horizontal?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})${horizontal ? ' rotate(90)' : ''}`}>
      <path
        d="M-18 14V-4A18 18 0 0 1 18 -4V14H8V-4A8 8 0 0 0 -8 -4V14Z"
        fill="#e13b4b"
        stroke="#1e293b"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <rect x="-18" y="8" width="10" height="10" rx="1.5" fill="#cbd5e1" stroke="#1e293b" strokeWidth="2" />
      <rect x="8" y="8" width="10" height="10" rx="1.5" fill="#cbd5e1" stroke="#1e293b" strokeWidth="2" />
      <path d="M-13 -4A13 13 0 0 1 0 -17" fill="none" stroke="#ff9aa4" strokeWidth="2.5" strokeLinecap="round" />
      {!horizontal && (
        <g fontSize="7.5" fontWeight="900" textAnchor="middle" fill="#ffffff">
          <text x="-13" y="4">N</text>
          <text x="13" y="4">S</text>
        </g>
      )}
    </g>
  );
}

function BarMagnet({
  x,
  y,
  poles,
  solid,
}: {
  x: number;
  y: number;
  poles?: readonly [Pole, Pole];
  solid?: 'Red' | 'Blue';
}) {
  if (solid) {
    const fill = solid === 'Red' ? '#dc3545' : '#2563eb';
    return (
      <g transform={`translate(${x} ${y})`}>
        <rect x="-26" y="-11" width="52" height="22" rx="4" fill={fill} stroke="#1e293b" strokeWidth="2" />
        <rect x="16" y="-11" width="10" height="22" rx="2" fill="#cbd5e1" stroke="#1e293b" strokeWidth="2" />
        <text x="-5" y="4" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#ffffff">
          {solid}
        </text>
      </g>
    );
  }
  const [left, right] = poles ?? ['N', 'S'];
  const leftFill = left === 'N' ? '#e13b4b' : '#2563eb';
  const rightFill = right === 'N' ? '#e13b4b' : '#2563eb';
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="0" y="-16" width="40" height="32" rx="4" fill={leftFill} stroke="#1e293b" strokeWidth="2.2" />
      <rect x="40" y="-16" width="40" height="32" rx="4" fill={rightFill} stroke="#1e293b" strokeWidth="2.2" />
      <rect x="37" y="-15" width="6" height="30" fill={rightFill} />
      <path d="M40 -16V16" stroke="#1e293b" strokeWidth="2" />
      <path d="M7 -10H73" stroke="#ffffff" strokeOpacity=".35" strokeWidth="2.5" strokeLinecap="round" />
      <text x="20" y="6" textAnchor="middle" fontSize="16" fontWeight="900" fill="#ffffff">
        {left}
      </text>
      <text x="60" y="6" textAnchor="middle" fontSize="16" fontWeight="900" fill="#ffffff">
        {right}
      </text>
    </g>
  );
}

function ItemArt({ id }: { id: MagnetItemKind }) {
  switch (id) {
    case 'steel-clip':
      return (
        <path
          d="M-11 4V-5A6 6 0 0 1 1 -5V6A4 4 0 0 1 -7 6V-3A2 2 0 0 1 -3 -3V4"
          fill="none"
          stroke="#475569"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      );
    case 'iron-key':
      return (
        <g stroke="#334155" strokeWidth="2" strokeLinejoin="round">
          <circle cx="-10" cy="0" r="8" fill="#94a3b8" />
          <circle cx="-10" cy="0" r="3.2" fill="#f8fafc" />
          <path d="M-2 -2H16V3H12V7H8V3H4V6H1V3H-2Z" fill="#64748b" />
        </g>
      );
    case 'brass-key':
      return (
        <g stroke="#78500f" strokeWidth="2" strokeLinejoin="round">
          <circle cx="-10" cy="0" r="8" fill="#f4c44e" />
          <circle cx="-10" cy="0" r="3.2" fill="#fffbeb" />
          <path d="M-2 -2H16V3H12V7H8V3H4V6H1V3H-2Z" fill="#eab308" />
        </g>
      );
    case 'steel-spoon':
      return (
        <g stroke="#334155" strokeWidth="2" strokeLinecap="round">
          <ellipse cx="-10" cy="0" rx="8" ry="5.5" fill="#cbd5e1" />
          <path d="M-2 0H17" stroke="#64748b" strokeWidth="4.5" />
          <path d="M-2 0H17" stroke="#e2e8f0" strokeWidth="1.8" />
        </g>
      );
    case 'steel-nail':
      return (
        <g stroke="#334155" strokeWidth="1.8" strokeLinejoin="round">
          <rect x="-15" y="-6" width="5" height="12" rx="1.5" fill="#94a3b8" />
          <path d="M-10 -2.5H11L17 0L11 2.5H-10Z" fill="#64748b" />
        </g>
      );
    case 'iron-washer':
      return (
        <g stroke="#334155" strokeWidth="2">
          <circle cx="0" cy="0" r="12" fill="#94a3b8" />
          <circle cx="0" cy="0" r="5" fill="#f1f5f9" />
        </g>
      );
    case 'steel-bolt':
      return (
        <g stroke="#334155" strokeWidth="1.8" strokeLinejoin="round">
          <rect x="-15" y="-7" width="8" height="14" rx="2" fill="#94a3b8" />
          <rect x="-7" y="-4" width="21" height="8" rx="1.5" fill="#64748b" />
          <path d="M-2 -4V4M3 -4V4M8 -4V4" stroke="#cbd5e1" strokeWidth="1.5" />
        </g>
      );
    case 'wood-block':
      return (
        <g stroke="#713f12" strokeWidth="2" strokeLinejoin="round">
          <rect x="-15" y="-10" width="30" height="20" rx="3" fill="#d99b52" />
          <path d="M-11 -4Q0 -7 11 -3M-11 4Q2 1 11 5" fill="none" stroke="#a16207" strokeWidth="1.5" />
        </g>
      );
    case 'wood-ruler':
      return (
        <g stroke="#713f12" strokeWidth="1.8" strokeLinejoin="round">
          <rect x="-18" y="-6" width="36" height="12" rx="2" fill="#eab364" />
          {[-12, -6, 0, 6, 12].map((x) => (
            <path key={x} d={`M${x} -6V${x % 12 === 0 ? 1 : -1}`} stroke="#713f12" strokeWidth="1.5" />
          ))}
        </g>
      );
    case 'plastic-cup':
      return (
        <g stroke="#0f766e" strokeWidth="2" strokeLinejoin="round">
          <path d="M-11 -10H11L8 12H-8Z" fill="#2dd4bf" />
          <ellipse cx="0" cy="-10" rx="11" ry="3.2" fill="#99f6e4" />
        </g>
      );
    case 'plastic-lid':
      return (
        <g stroke="#6d28d9" strokeWidth="2">
          <ellipse cx="0" cy="2" rx="15" ry="7" fill="#a78bfa" />
          <ellipse cx="0" cy="-2" rx="13" ry="5" fill="#c4b5fd" />
        </g>
      );
    case 'paper-boat':
      return (
        <g stroke="#475569" strokeWidth="2" strokeLinejoin="round">
          <path d="M-16 2H16L10 11H-10Z" fill="#ffffff" />
          <path d="M-9 2L0 -12L9 2Z" fill="#f1f5f9" />
          <path d="M0 -12V2" stroke="#94a3b8" strokeWidth="1.4" />
        </g>
      );
    case 'rubber-eraser':
      return (
        <g stroke="#701a75" strokeWidth="2" strokeLinejoin="round">
          <rect x="-14" y="-8" width="17" height="16" rx="2" fill="#f472b6" />
          <rect x="2" y="-8" width="12" height="16" rx="2" fill="#60a5fa" stroke="#1e40af" />
        </g>
      );
    case 'cloth-ribbon':
      return (
        <g stroke="#9f1239" strokeWidth="2" strokeLinecap="round">
          <path d="M-16 2Q-8 -9 0 0T16 -2" fill="none" stroke="#fb7185" strokeWidth="8" />
          <path d="M-16 2Q-8 -9 0 0T16 -2" fill="none" stroke="#fff1f2" strokeWidth="1.8" strokeDasharray="3 3" />
        </g>
      );
    case 'glass-marble':
      return (
        <g>
          <circle cx="0" cy="0" r="12" fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
          <path d="M-6 5Q0 -6 7 3" fill="none" stroke="#bae6fd" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="-4" cy="-5" r="2.6" fill="#ffffff" />
        </g>
      );
    case 'aluminium-foil':
      return (
        <g stroke="#475569" strokeWidth="1.8" strokeLinejoin="round">
          <path d="M-15 -7L-5 -11L4 -6L15 -9L13 8L3 11L-7 7L-16 10Z" fill="#e2e8f0" />
          <path d="M-6 -10L-2 8M5 -6L2 10" stroke="#94a3b8" strokeWidth="1.5" />
        </g>
      );
    case 'copper-coin':
      return (
        <g>
          <circle cx="0" cy="0" r="12" fill="#d97745" stroke="#7c2d12" strokeWidth="2" />
          <circle cx="0" cy="0" r="8" fill="#ea8c55" stroke="#9a3412" strokeWidth="1.5" />
        </g>
      );
    case 'copper-wire':
      return (
        <g fill="none" stroke="#c2410c" strokeWidth="3" strokeLinecap="round">
          <ellipse cx="-6" cy="0" rx="6" ry="9" />
          <ellipse cx="0" cy="0" rx="6" ry="9" />
          <ellipse cx="6" cy="0" rx="6" ry="9" />
        </g>
      );
  }
}

function PillTag({
  x,
  y,
  text,
  tone = 'neutral',
}: {
  x: number;
  y: number;
  text: string;
  tone?: 'neutral' | 'good' | 'warn' | 'accent';
}) {
  const w = Math.max(54, text.length * 6.8 + 16);
  const styles = {
    neutral: { fill: '#ffffff', stroke: '#94a3b8', ink: '#1e293b' },
    good: { fill: '#15803d', stroke: '#14532d', ink: '#ffffff' },
    warn: { fill: '#b45309', stroke: '#78350f', ink: '#ffffff' },
    accent: { fill: '#1d4ed8', stroke: '#1e3a8a', ink: '#ffffff' },
  }[tone];
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none">
      <rect x={-w / 2} y="-10" width={w} height="20" rx="10" fill={styles.fill} stroke={styles.stroke} strokeWidth="1.6" />
      <text y="3.8" textAnchor="middle" fontSize="10.5" fontWeight="800" fill={styles.ink}>
        {text}
      </text>
    </g>
  );
}

function SortLab({
  visual,
  interactive,
  revealed,
  testedSlot,
  onSelect,
  onReset,
}: {
  visual: Extract<MagnetVisual, { mode: 'sort' }>;
  interactive: boolean;
  revealed: boolean;
  testedSlot: 0 | 1 | 2 | null;
  onSelect: (index: 0 | 1 | 2) => void;
  onReset: () => void;
}) {
  const activeSlot = revealed ? visual.targetIndex : interactive ? testedSlot : null;
  const activeItem = activeSlot !== null ? visual.items[activeSlot] : null;
  const magnetX = activeSlot !== null ? SLOT_X[activeSlot] : 180;
  const magnetY = activeSlot !== null ? 44 : 36;

  const listDesc = visual.items
    .map((item) => (visual.showMaterialTag ? `${item.label} (${item.material})` : item.label))
    .join(', ');
  const svgLabel = activeItem
    ? `Magnet tested over ${activeItem.label}: ${
        activeItem.magnetic ? 'it sticks to the magnet' : 'it stays on the mat and does not stick'
      }.`
    : `Magnet resting above three objects on the mat: ${listDesc}.`;

  return (
    <>
      <svg className="jr-magnets-svg" viewBox="0 0 360 205" role="img" aria-label={svgLabel}>
        <rect width="360" height="205" rx="16" fill="#f1f8ff" />
        <rect x="12" y="114" width="336" height="80" rx="12" fill="#e5f4ea" stroke="#9ecbb0" strokeWidth="2" />
        <HorseshoeMagnet x={magnetX} y={magnetY} />

        {visual.items.map((item, idx) => {
          const x = SLOT_X[idx];
          const isTested = activeSlot === idx;
          const lifted = isTested && item.magnetic;
          const isEvidence = revealed && idx === visual.targetIndex;
          const itemY = lifted ? 82 : 146;
          return (
            <g
              key={item.id}
              data-evidence={isEvidence ? 'true' : undefined}
              className={interactive && !revealed ? 'jr-magnets-hotspot' : undefined}
              onClick={interactive && !revealed ? () => onSelect(idx as 0 | 1 | 2) : undefined}
            >
              {isTested && item.magnetic && (
                <path
                  d={`M${x - 10} 64Q${x} 71 ${x - 6} 76M${x + 10} 64Q${x} 71 ${x + 6} 76`}
                  fill="none"
                  stroke="#0891b2"
                  strokeWidth="2.4"
                  strokeDasharray="3 3"
                  strokeLinecap="round"
                />
              )}
              {isTested && !item.magnetic && (
                <path
                  d={`M${x} 66V122`}
                  fill="none"
                  stroke="#b45309"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
              )}
              <ellipse cx={x} cy="158" rx="26" ry="5.5" fill="#cbe5d3" />
              <g transform={`translate(${x} ${itemY})`}>
                <ItemArt id={item.id} />
              </g>
              {visual.showMaterialTag && (
                <text x={x} y="126" textAnchor="middle" fontSize="10" fontWeight="800" fill="#335c47">
                  {item.material}
                </text>
              )}
              <text x={x} y="182" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e293b">
                {item.label}
              </text>
              {isTested && (
                <PillTag
                  x={x}
                  y={104}
                  text={item.magnetic ? 'Sticks' : 'No pull'}
                  tone={item.magnetic ? 'good' : 'warn'}
                />
              )}
            </g>
          );
        })}
      </svg>

      {interactive && !revealed && (
        <>
          <output className="jr-magnets-status">
            {activeItem
              ? `${activeItem.label} (${activeItem.material}): ${
                  activeItem.magnetic ? 'sticks to the magnet!' : 'stays on the mat.'
                }`
              : 'Tap an object to bring the magnet close.'}
          </output>
          <div className="jr-magnets-controls" role="group" aria-label="Test objects">
            {visual.items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={testedSlot === idx}
                onClick={() => onSelect(idx as 0 | 1 | 2)}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              className="jr-magnets-reset"
              disabled={testedSlot === null}
              onClick={onReset}
            >
              Reset
            </button>
          </div>
        </>
      )}
    </>
  );
}

function PolesLab({
  visual,
  interactive,
  revealed,
  rightPoles,
  tested,
  onTest,
  onFlip,
  onReset,
}: {
  visual: Extract<MagnetVisual, { mode: 'poles' }>;
  interactive: boolean;
  revealed: boolean;
  rightPoles: readonly [Pole, Pole];
  tested: boolean;
  onTest: () => void;
  onFlip: () => void;
  onReset: () => void;
}) {
  const effectiveRight = revealed ? visual.solutionRight : interactive ? rightPoles : visual.startRight;
  const effectiveTested = revealed ? true : interactive ? tested : false;
  const attract = visual.leftPoles[1] !== effectiveRight[0];

  const xA = !effectiveTested ? 72 : attract ? 100 : 42;
  const xB = !effectiveTested ? 208 : attract ? 180 : 238;

  const svgLabel = effectiveTested
    ? `Magnet A (${visual.leftPoles[0]}-${visual.leftPoles[1]}) and Magnet B (${effectiveRight[0]}-${effectiveRight[1]}): ${visual.leftPoles[1]} and ${effectiveRight[0]} ${
        attract ? 'attract and pull together' : 'repel and push apart'
      }.`
    : `Two bar magnets on a track. Magnet A shows ${visual.leftPoles[0]}-${visual.leftPoles[1]} and Magnet B shows ${effectiveRight[0]}-${effectiveRight[1]} with ${visual.leftPoles[1]} facing ${effectiveRight[0]}.`;

  const isDefault = !tested && rightPoles[0] === visual.startRight[0];

  return (
    <>
      <svg className="jr-magnets-svg" viewBox="0 0 360 205" role="img" aria-label={svgLabel}>
        <rect width="360" height="205" rx="16" fill="#f1f8ff" />
        <rect x="20" y="130" width="320" height="18" rx="9" fill="#e5d3b3" stroke="#a6895b" strokeWidth="2" />
        {[60, 120, 180, 240, 300].map((tx) => (
          <circle key={tx} cx={tx} cy="139" r="2.5" fill="#9a7d50" />
        ))}

        <text x={xA + 40} y="62" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e293b">
          Magnet A
        </text>
        <BarMagnet x={xA} y={102} poles={visual.leftPoles} />

        <text x={xB + 40} y="62" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e293b">
          Magnet B
        </text>
        <BarMagnet x={xB} y={102} poles={effectiveRight} />

        {effectiveTested && (
          <g data-evidence={revealed ? 'true' : undefined}>
            {attract ? (
              <>
                <path
                  d="M150 74H174M167 68L175 74L167 80M210 74H186M193 68L185 74L193 80"
                  fill="none"
                  stroke="#0891b2"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <PillTag x={180} y={176} text="Attract · pull together" tone="good" />
              </>
            ) : (
              <>
                <path
                  d="M168 102H134M142 96L132 102L142 108M192 102H226M218 96L228 102L218 108"
                  fill="none"
                  stroke="#ea580c"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <PillTag x={180} y={176} text="Repel · push apart" tone="warn" />
              </>
            )}
          </g>
        )}
      </svg>

      {interactive && !revealed && (
        <>
          <output className="jr-magnets-status">
            {tested
              ? `${visual.leftPoles[1]} and ${rightPoles[0]} ${attract ? 'attract and pull together!' : 'repel and push apart!'}`
              : `Facing poles: ${visual.leftPoles[1]} and ${rightPoles[0]}. Tap Bring closer to test.`}
          </output>
          <div className="jr-magnets-controls" role="group" aria-label="Pole controls">
            <button type="button" aria-pressed={tested} onClick={onTest}>
              Bring closer
            </button>
            <button type="button" onClick={onFlip}>
              Flip Magnet B
            </button>
            <button type="button" className="jr-magnets-reset" disabled={isDefault} onClick={onReset}>
              Reset
            </button>
          </div>
        </>
      )}
    </>
  );
}

function DistanceLab({
  visual,
  interactive,
  revealed,
  distance,
  onDistance,
}: {
  visual: Extract<MagnetVisual, { mode: 'distance' }>;
  interactive: boolean;
  revealed: boolean;
  distance: DistanceStep;
  onDistance: (next: DistanceStep) => void;
}) {
  const active = revealed ? visual.result : interactive ? distance : visual.start;
  const magnetX = DIST_X[active];
  const pulled = DIST_PULLED[active];
  const showOutcome = interactive || revealed;

  const svgLabel = showOutcome
    ? `Magnet at ${DIST_LABEL[active]} mark: ${pulled} of 5 steel clips pulled.`
    : `Qualitative magnet track. Magnet sits at the ${DIST_LABEL[active]} mark beside a tray of 5 steel paperclips.`;

  const clips = [0, 1, 2, 3, 4];

  return (
    <>
      <svg className="jr-magnets-svg" viewBox="0 0 360 205" role="img" aria-label={svgLabel}>
        <rect width="360" height="205" rx="16" fill="#f1f8ff" />
        {/* Qualitative ruler track */}
        <rect x="22" y="148" width="316" height="36" rx="10" fill="#fde68a" stroke="#b45309" strokeWidth="2" />
        <path d="M52 148V158" stroke="#92400e" strokeWidth="2" />
        {(['close', 'medium', 'far'] as const).map((step) => {
          const x = DIST_X[step];
          const isCurrent = active === step;
          return (
            <g key={step} data-evidence={revealed && isCurrent ? 'true' : undefined}>
              <path d={`M${x} 148V160`} stroke="#78350f" strokeWidth={isCurrent ? 3 : 2} />
              <text
                x={x}
                y="174"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight={isCurrent ? '900' : '700'}
                fill={isCurrent ? '#1d4ed8' : '#78350f'}
              >
                {DIST_LABEL[step]}
              </text>
            </g>
          );
        })}

        {/* Paperclip tray */}
        <path d="M22 126H82L76 142H28Z" fill="#cbd5e1" stroke="#475569" strokeWidth="2" strokeLinejoin="round" />

        {/* Field arcs when magnet is close or medium */}
        {pulled > 0 && (
          <g fill="none" stroke="#0891b2" strokeWidth="2.4" strokeDasharray="4 4" strokeLinecap="round">
            <path d={`M${magnetX - 24} 78Q${(magnetX + 60) / 2} 66 74 92`} />
            <path d={`M${magnetX - 24} 96Q${(magnetX + 60) / 2} 106 74 108`} />
          </g>
        )}

        {/* Five clips: lifted ones move toward the magnet, rest stay in tray */}
        {clips.map((i) => {
          const isPulled = i < pulled;
          const cx = isPulled ? magnetX - 38 - (i % 2) * 14 : 36 + (i % 3) * 15;
          const cy = isPulled ? 76 + Math.floor(i / 2) * 16 : 114 + Math.floor(i / 3) * 9;
          return (
            <g
              key={i}
              data-evidence={revealed && isPulled ? 'true' : undefined}
              transform={`translate(${cx} ${cy}) scale(.78)`}
            >
              <ItemArt id="steel-clip" />
            </g>
          );
        })}

        <HorseshoeMagnet x={magnetX} y={92} horizontal />

        {showOutcome && (
          <PillTag
            x={180}
            y={30}
            text={`${DIST_LABEL[active]}: ${pulled} of 5 clips pulled`}
            tone={pulled === 5 ? 'good' : pulled > 0 ? 'accent' : 'warn'}
          />
        )}
      </svg>

      {interactive && !revealed && (
        <>
          <output className="jr-magnets-status">
            {`${DIST_LABEL[distance]} mark: ${pulled} of 5 steel clips pulled.`}
          </output>
          <div className="jr-magnets-controls" role="group" aria-label="Distance controls">
            {(['close', 'medium', 'far'] as const).map((step) => (
              <button
                key={step}
                type="button"
                aria-pressed={distance === step}
                onClick={() => onDistance(step)}
              >
                {DIST_LABEL[step]}
              </button>
            ))}
            <button
              type="button"
              className="jr-magnets-reset"
              disabled={distance === visual.start}
              onClick={() => onDistance(visual.start)}
            >
              Reset
            </button>
          </div>
        </>
      )}
    </>
  );
}

function fairPullCount(setup: FairSetup): number {
  if (setup.object === 'Copper' || setup.distance === 'far') return 0;
  return setup.magnet === 'Blue' ? 5 : 3;
}

function FairPreview({setup,pulled}:{setup:FairSetup;pulled:boolean}) {
  const item=setup.object==='Copper'?'copper-coin':setup.object==='Iron'?'iron-washer':'steel-clip';
  const magnetX=setup.distance==='close'?42:32;
  const objectX=pulled?magnetX+37:setup.distance==='close'?95:115;
  return <svg viewBox="0 0 136 48" aria-hidden="true">
    <BarMagnet x={magnetX} y={24} solid={setup.magnet}/>
    <path d={'M'+(magnetX+30)+' 24H'+objectX} stroke="#657e9d" strokeWidth="2" strokeDasharray="3 3"/>
    <g transform={'translate('+objectX+' 24) scale(.8)'}><ItemArt id={item}/></g>
  </svg>;
}

function FairLab({
  visual,
  interactive,
  revealed,
  setupB,
  tested,
  onChangeB,
  onTestBoth,
  onReset,
}: {
  visual: Extract<MagnetVisual, { mode: 'fair' }>;
  interactive: boolean;
  revealed: boolean;
  setupB: FairSetup;
  tested: boolean;
  onChangeB: (next: FairSetup) => void;
  onTestBoth: () => void;
  onReset: () => void;
}) {
  const activeB = revealed ? visual.solutionB : interactive ? setupB : visual.startB;
  const showPull = revealed || (interactive && tested);
  const pullA = fairPullCount(visual.setupA);
  const pullB = fairPullCount(activeB);

  const svgLabel = revealed
    ? `Fair test comparison: Test A (${visual.setupA.magnet}, ${DIST_LABEL[visual.setupA.distance]}, ${visual.setupA.object}) and Test B (${activeB.magnet}, ${DIST_LABEL[activeB.distance]}, ${activeB.object}) with only ${visual.goal} changed.`
    : `Comparison of Test A (${visual.setupA.magnet}, ${DIST_LABEL[visual.setupA.distance]}, ${visual.setupA.object}) and Test B (${activeB.magnet}, ${DIST_LABEL[activeB.distance]}, ${activeB.object}).`;

  const isDefault =
    !tested &&
    setupB.magnet === visual.startB.magnet &&
    setupB.distance === visual.startB.distance &&
    setupB.object === visual.startB.object;

  return (
    <>
      <div className="jr-magnet-table" role="img" aria-label={svgLabel+(showPull?' Test A pulled '+pullA+', Test B pulled '+pullB+'.':'')}>
        <div className="jr-magnet-pair">
          <div>Test A<FairPreview setup={visual.setupA} pulled={showPull&&pullA>0}/></div>
          <div>Test B<FairPreview setup={activeB} pulled={showPull&&pullB>0}/></div>
        </div>
        {(['magnet','distance','object'] as const).map(key=>
          <div key={key} className="jr-magnet-row" data-evidence={revealed&&key===visual.goal||undefined}>
            <span>{visual.setupA[key]}</span>
            <b>{key}</b>
            <span>{activeB[key]}</span>
          </div>
        )}
        {showPull&&<div className="jr-magnet-row"><span>{pullA}</span><b>Pulled</b><span>{pullB}</span></div>}
      </div>

      {interactive && !revealed && (
        <>
          <output className="jr-magnets-status">
            {tested
              ? `Test A pulled ${pullA} · Test B pulled ${pullB}.`
              : `Test B: ${setupB.magnet}, ${DIST_LABEL[setupB.distance]}, ${setupB.object}.`}
          </output>
          <div className="jr-magnets-controls" role="group" aria-label="Test B controls">
            <button
              type="button"
              onClick={() => onChangeB({ ...setupB, magnet: setupB.magnet === 'Red' ? 'Blue' : 'Red' })}
            >
              Magnet: {setupB.magnet}
            </button>
            <button
              type="button"
              onClick={() => onChangeB({ ...setupB, distance: setupB.distance === 'close' ? 'far' : 'close' })}
            >
              Distance: {DIST_LABEL[setupB.distance]}
            </button>
            <button
              type="button"
              onClick={() =>
                onChangeB({ ...setupB, object: setupB.object === 'Steel' ? visual.altObject : 'Steel' })
              }
            >
              Object: {setupB.object}
            </button>
            <button type="button" className="jr-magnets-primary" aria-pressed={tested} onClick={onTestBoth}>
              Test both
            </button>
            <button type="button" className="jr-magnets-reset" disabled={isDefault} onClick={onReset}>
              Reset
            </button>
          </div>
        </>
      )}
    </>
  );
}

export function MagnetBoard({ visual, interactive, revealed }: MagnetBoardProps) {
  // JuniorApp remounts the board for each lesson and step.
  const [testedSlot,selectSlot]=useState<0|1|2|null>(null);
  const [flipped,setFlipped]=useState(false);
  const [tested,setTested]=useState(false);
  const [distance,setDistance]=useState<DistanceStep>();
  const [setupB,setSetupB]=useState<FairSetup>();

  return (
    <section
      className="jr-magnets"
      aria-label="Magnet investigation"
      data-mode={visual.mode}
      data-revealed={revealed ? 'true' : undefined}
    >
      {visual.mode === 'sort' && (
        <SortLab
          visual={visual}
          interactive={interactive}
          revealed={revealed}
          testedSlot={testedSlot}
          onSelect={selectSlot}
          onReset={()=>selectSlot(null)}
        />
      )}
      {visual.mode === 'poles' && (
        <PolesLab
          visual={visual}
          interactive={interactive}
          revealed={revealed}
          rightPoles={flipped?[visual.startRight[1],visual.startRight[0]]:visual.startRight}
          tested={tested}
          onTest={()=>setTested(true)}
          onFlip={()=>{setFlipped(!flipped);setTested(false);}}
          onReset={()=>{setFlipped(false);setTested(false);}}
        />
      )}
      {visual.mode === 'distance' && (
        <DistanceLab
          visual={visual}
          interactive={interactive}
          revealed={revealed}
          distance={distance??visual.start}
          onDistance={setDistance}
        />
      )}
      {visual.mode === 'fair' && (
        <FairLab
          visual={visual}
          interactive={interactive}
          revealed={revealed}
          setupB={setupB??visual.startB}
          tested={tested}
          onChangeB={next=>{setSetupB(next);setTested(false);}}
          onTestBoth={()=>setTested(true)}
          onReset={()=>{setSetupB(undefined);setTested(false);}}
        />
      )}
    </section>
  );
}
