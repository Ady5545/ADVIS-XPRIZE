import React, { useState } from 'react';
import type { CreativeVisual } from './creative.mts';
import './creative.css';

type ShapeKind = 'none' | 'circle' | 'triangle' | 'square';
type PaintId = 'red' | 'yellow' | 'blue' | 'white';
type StampId = 'sun' | 'leaf' | 'star' | 'wave';
type Dir = 'none' | 'left' | 'right' | 'up';

const PAINT_META: Record<PaintId, { label: string; fill: string; stroke: string; badge: string }> = {
  red: { label: 'Red', fill: '#e64952', stroke: '#8f1f26', badge: 'stripes' },
  yellow: { label: 'Yellow', fill: '#ffd84d', stroke: '#9b6e08', badge: 'dots' },
  blue: { label: 'Blue', fill: '#2f8ae5', stroke: '#164d8c', badge: 'waves' },
  white: { label: 'White', fill: '#ffffff', stroke: '#6c7c93', badge: 'ring' },
};

const MIX_RESULTS: Record<string, { label: string; fill: string; stroke: string; text: string }> = {
  'red+yellow': { label: 'Orange', fill: '#f78524', stroke: '#9a4308', text: '#1b283b' },
  'blue+yellow': { label: 'Green', fill: '#3aa964', stroke: '#1a6134', text: '#ffffff' },
  'blue+red': { label: 'Purple', fill: '#8350cf', stroke: '#462285', text: '#ffffff' },
  'red+white': { label: 'Pink tint', fill: '#ffa3c8', stroke: '#9b3564', text: '#1b283b' },
  'blue+white': { label: 'Sky tint', fill: '#97d3ff', stroke: '#276594', text: '#1b283b' },
  'white+yellow': { label: 'Cream tint', fill: '#fff5ab', stroke: '#967b14', text: '#1b283b' },
};

function mixPair(a: PaintId, b: PaintId) {
  const key = [a, b].sort().join('+');
  return MIX_RESULTS[key] ?? { label: 'Mixed', fill: '#9fb0c4', stroke: '#46586e', text: '#1b283b' };
}

function MiniShape({ kind }: { kind: Exclude<ShapeKind, 'none'> }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      {kind === 'circle' && <circle cx="12" cy="12" r="9" fill="#4aa8eb" stroke="#184d7a" strokeWidth="2" />}
      {kind === 'triangle' && <polygon points="12,3 21,20 3,20" fill="#ed7154" stroke="#7d2b18" strokeWidth="2" strokeLinejoin="round" />}
      {kind === 'square' && <rect x="4" y="4" width="16" height="16" rx="2" fill="#47b881" stroke="#1b5e3c" strokeWidth="2" />}
    </svg>
  );
}

function PaintSwatch({ id }: { id: PaintId }) {
  const { fill, stroke, badge } = PAINT_META[id];
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill={fill} stroke={stroke} strokeWidth="2" />
      {badge === 'stripes' && <path d="M6 16L16 6M9 19L19 9" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity=".8" />}
      {badge === 'dots' && (
        <>
          <circle cx="9" cy="10" r="1.6" fill="#7a5204" />
          <circle cx="15" cy="10" r="1.6" fill="#7a5204" />
          <circle cx="12" cy="15" r="1.6" fill="#7a5204" />
        </>
      )}
      {badge === 'waves' && <path d="M6 11q3-3 6 0t6 0M6 15q3-3 6 0t6 0" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />}
      {badge === 'ring' && <circle cx="12" cy="12" r="5" fill="none" stroke="#6c7c93" strokeWidth="1.8" strokeDasharray="3 2" />}
    </svg>
  );
}

function StampGlyph({ id, x, y, size = 38 }: { id: StampId; x: number; y: number; size?: number }) {
  const s = size / 40;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {id === 'sun' && (
        <>
          <circle r="11" fill="#ffd24c" stroke="#9b5f0c" strokeWidth="2.2" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d="M0 -14V-18" stroke="#c47812" strokeWidth="2.5" strokeLinecap="round" transform={`rotate(${a})`} />
          ))}
        </>
      )}
      {id === 'leaf' && (
        <>
          <path d="M-13 10Q-14 -13 13 -13Q14 13 -10 12Z" fill="#5dc47d" stroke="#1e6638" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M-12 12L7 -7" stroke="#1e6638" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
      {id === 'star' && (
        <polygon
          points="0,-17 5,-6 17,-5 8,4 10,16 0,10 -10,16 -8,4 -17,-5 -5,-6"
          fill="#9d74e8"
          stroke="#4b298c"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      )}
      {id === 'wave' && (
        <g fill="none" stroke="#2268a8" strokeWidth="3.2" strokeLinecap="round">
          <path d="M-16 -4q8-7 16 0t16 0" />
          <path d="M-16 6q8-7 16 0t16 0" />
        </g>
      )}
    </g>
  );
}

const STAMP_LABELS: Record<StampId, string> = {
  sun: 'Sun',
  leaf: 'Leaf',
  star: 'Star',
  wave: 'Wave',
};

function ShapesView({
  scene,
  placed,
  extras,
}: {
  scene: 'house' | 'train' | 'robot';
  placed: ShapeKind;
  extras: boolean;
}) {
  if (scene === 'house') {
    return (
      <>
        <rect width="360" height="164" fill="#d9f1ff" />
        <rect y="164" width="360" height="46" fill="#7bcf84" />
        {extras && (
          <>
            <circle cx="58" cy="48" r="20" fill="#ffd859" stroke="#c88514" strokeWidth="2.5" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <path key={a} d="M58 21V15" stroke="#c88514" strokeWidth="3" strokeLinecap="round" transform={`rotate(${a} 58 48)`} />
            ))}
            <path d="M294 166V138" stroke="#256d3b" strokeWidth="4" />
            <circle cx="294" cy="132" r="10" fill="#f78cb6" stroke="#992b59" strokeWidth="2" />
            <circle cx="294" cy="132" r="4" fill="#ffe169" />
          </>
        )}
        <rect x="122" y="102" width="116" height="66" rx="4" fill="#ffe599" stroke="#7d581c" strokeWidth="3" />
        <rect x="166" y="126" width="28" height="42" rx="3" fill="#8b5a3c" stroke="#4f311e" strokeWidth="2.5" />
        <rect x="134" y="116" width="20" height="20" rx="2" fill="#b4e4ff" stroke="#316085" strokeWidth="2" />
        {placed === 'none' && (
          <path d="M114 100L180 44L246 100Z" fill="#ffffff66" stroke="#466885" strokeWidth="2.5" strokeDasharray="7 5" />
        )}
        {placed === 'triangle' && (
          <polygon points="110,102 180,38 250,102" fill="#ed7154" stroke="#7d2b18" strokeWidth="3" strokeLinejoin="round" />
        )}
        {placed === 'circle' && (
          <circle cx="180" cy="68" r="34" fill="#4aa8eb" stroke="#184d7a" strokeWidth="3" />
        )}
        {placed === 'square' && (
          <rect x="142" y="34" width="76" height="68" rx="3" fill="#47b881" stroke="#1b5e3c" strokeWidth="3" />
        )}
      </>
    );
  }

  if (scene === 'train') {
    return (
      <>
        <rect width="360" height="172" fill="#e6f5ff" />
        <rect y="172" width="360" height="38" fill="#c7d5e2" />
        <line x1="16" y1="176" x2="344" y2="176" stroke="#3b4c63" strokeWidth="5" strokeLinecap="round" />
        {extras && (
          <>
            <circle cx="110" cy="36" r="12" fill="#fff" stroke="#7fa2bd" strokeWidth="2" />
            <circle cx="92" cy="24" r="9" fill="#fff" stroke="#7fa2bd" strokeWidth="2" />
            <rect x="208" y="64" width="58" height="44" rx="4" fill="#ffd25a" stroke="#855814" strokeWidth="3" />
            <rect x="222" y="75" width="28" height="22" rx="3" fill="#bce8ff" stroke="#316085" strokeWidth="2" />
          </>
        )}
        <rect x="98" y="54" width="22" height="34" rx="3" fill="#4d5e7a" stroke="#232f42" strokeWidth="2.5" />
        <rect x="86" y="88" width="184" height="58" rx="8" fill="#49b37c" stroke="#1d5d3c" strokeWidth="3" />
        {[128, 224].map((cx) =>
          placed === 'none' ? (
            <circle key={cx} cx={cx} cy="154" r="21" fill="#ffffff88" stroke="#466885" strokeWidth="2.5" strokeDasharray="6 4" />
          ) : placed === 'circle' ? (
            <g key={cx}>
              <circle cx={cx} cy="154" r="21" fill="#3273b5" stroke="#163659" strokeWidth="3" />
              <circle cx={cx} cy="154" r="7" fill="#ffd25a" stroke="#7a5410" strokeWidth="2" />
            </g>
          ) : placed === 'square' ? (
            <rect key={cx} x={cx - 19} y="135" width="38" height="38" rx="2" fill="#47b881" stroke="#1b5e3c" strokeWidth="3" />
          ) : (
            <polygon key={cx} points={`${cx},134 ${cx + 21},174 ${cx - 21},174`} fill="#ed7154" stroke="#7d2b18" strokeWidth="3" strokeLinejoin="round" />
          ),
        )}
      </>
    );
  }

  return (
    <>
      <rect width="360" height="210" fill="#eef5fc" />
      <rect x="112" y="134" width="136" height="62" rx="12" fill="#89b5db" stroke="#2b4f73" strokeWidth="3" />
      <rect x="122" y="36" width="116" height="90" rx="14" fill="#b4d4f0" stroke="#2b4f73" strokeWidth="3" />
      <path d="M150 105q30 14 60 0" fill="none" stroke="#2b4f73" strokeWidth="4" strokeLinecap="round" />
      {extras && (
        <>
          <line x1="180" y1="36" x2="180" y2="16" stroke="#2b4f73" strokeWidth="4" strokeLinecap="round" />
          <circle cx="180" cy="14" r="7" fill="#ffd24c" stroke="#9b5f0c" strokeWidth="2.5" />
          <polygon points="180,148 185,159 197,160 188,168 190,180 180,174 170,180 172,168 163,160 175,159" fill="#ffd24c" stroke="#9b5f0c" strokeWidth="2" />
        </>
      )}
      {[152, 208].map((cx) =>
        placed === 'none' ? (
          <rect key={cx} x={cx - 15} y="56" width="30" height="30" rx="3" fill="#ffffff88" stroke="#466885" strokeWidth="2.5" strokeDasharray="5 4" />
        ) : placed === 'square' ? (
          <g key={cx}>
            <rect x={cx - 15} y="56" width="30" height="30" rx="2" fill="#47b881" stroke="#1b5e3c" strokeWidth="3" />
            <circle cx={cx} cy="71" r="5" fill="#173827" />
          </g>
        ) : placed === 'circle' ? (
          <g key={cx}>
            <circle cx={cx} cy="71" r="15" fill="#4aa8eb" stroke="#184d7a" strokeWidth="3" />
            <circle cx={cx} cy="71" r="5" fill="#12314d" />
          </g>
        ) : (
          <g key={cx}>
            <polygon points={`${cx},55 ${cx + 16},86 ${cx - 16},86`} fill="#ed7154" stroke="#7d2b18" strokeWidth="3" strokeLinejoin="round" />
            <circle cx={cx} cy="75" r="4" fill="#4a190e" />
          </g>
        ),
      )}
    </>
  );
}

function PaintView({
  scene,
  paints,
  revealed,
}: {
  scene: 'mix-orange' | 'mix-green' | 'mix-pink';
  paints: readonly PaintId[];
  revealed: boolean;
}) {
  const activePaints: readonly PaintId[] = revealed
    ? scene === 'mix-orange'
      ? ['red', 'yellow']
      : scene === 'mix-green'
        ? ['blue', 'yellow']
        : ['red', 'white']
    : paints;

  const mixed = activePaints.length === 2 ? mixPair(activePaints[0], activePaints[1]) : null;
  const single = activePaints.length === 1 ? PAINT_META[activePaints[0]] : null;
  const bowlFill = mixed ? mixed.fill : single ? single.fill : '#f6f8fb';
  const bowlStroke = mixed ? mixed.stroke : single ? single.stroke : '#7b8fa6';

  const sourceHint: readonly PaintId[] | 'goal-green' =
    scene === 'mix-orange'
      ? ['red', 'yellow']
      : scene === 'mix-pink'
        ? ['red', 'white']
        : revealed
          ? ['blue', 'yellow']
          : 'goal-green';

  return (
    <>
      <rect width="360" height="210" fill="#fffaf0" />
      <rect y="156" width="360" height="54" fill="#eadbc2" />
      {sourceHint === 'goal-green' ? (
        <g transform="translate(274 48)">
          <rect x="-46" y="-26" width="92" height="52" rx="12" fill="#3aa964" stroke="#1a6134" strokeWidth="3" />
          <text x="0" y="6" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="800">
            Goal: Green
          </text>
        </g>
      ) : (
        sourceHint.map((id, i) => {
          const x = i === 0 ? 92 : 268;
          const m = PAINT_META[id];
          return (
            <g key={id} transform={`translate(${x} 42)`}>
              <rect x="-34" y="-20" width="68" height="40" rx="12" fill={m.fill} stroke={m.stroke} strokeWidth="2.5" />
              <text
                x="0"
                y="6"
                textAnchor="middle"
                fill={id === 'yellow' || id === 'white' ? '#233046' : '#fff'}
                fontSize="14"
                fontWeight="800"
              >
                {m.label}
              </text>
            </g>
          );
        })
      )}

      {/* Mixing bowl */}
      <g transform="translate(180 124)">
        <path d="M-74 -8H74Q72 52 0 54Q-72 52 -74 -8Z" fill="#fff" stroke="#3c526b" strokeWidth="4" strokeLinejoin="round" />
        <path d="M-64 4H64Q60 44 0 46Q-60 44 -64 4Z" fill={bowlFill} stroke={bowlStroke} strokeWidth="2.5" />
        {!mixed && !single && (
          <text x="0" y="30" textAnchor="middle" fill="#4e637a" fontSize="22" fontWeight="900">
            ?
          </text>
        )}
        {mixed && (
          <>
            <path d="M-28 22q14-12 28 0t28 0" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity=".75" />
            <rect x="-54" y="-44" width="108" height="30" rx="15" fill={mixed.fill} stroke={mixed.stroke} strokeWidth="2.5" />
            <text
              x="0"
              y="-24"
              textAnchor="middle"
              fill={mixed.text}
              fontSize="14"
              fontWeight="900"
            >
              {mixed.label}
            </text>
          </>
        )}
        {single && (
          <rect x="-44" y="-44" width="88" height="30" rx="15" fill={single.fill} stroke={single.stroke} strokeWidth="2.5" />
        )}
        {single && (
          <text
            x="0"
            y="-24"
            textAnchor="middle"
            fill={activePaints[0] === 'yellow' || activePaints[0] === 'white' ? '#233046' : '#fff'}
            fontSize="14"
            fontWeight="900"
          >
            {single.label}
          </text>
        )}
      </g>
    </>
  );
}

const STAMP_SPECS: Record<
  'stamp-ab' | 'stamp-aab' | 'stamp-abc',
  { fixed: readonly StampId[]; solution: readonly StampId[]; palette: readonly StampId[] }
> = {
  'stamp-ab': { fixed: ['sun', 'leaf', 'sun'], solution: ['leaf', 'sun'], palette: ['sun', 'leaf', 'star'] },
  'stamp-aab': { fixed: ['star', 'star', 'leaf', 'star', 'star'], solution: ['leaf'], palette: ['star', 'leaf', 'sun'] },
  'stamp-abc': { fixed: ['sun', 'wave', 'star', 'sun'], solution: ['wave', 'star'], palette: ['sun', 'wave', 'star'] },
};

function StampsView({
  scene,
  stamped,
  revealed,
}: {
  scene: 'stamp-ab' | 'stamp-aab' | 'stamp-abc';
  stamped: readonly (StampId | null)[];
  revealed: boolean;
}) {
  const spec = STAMP_SPECS[scene];
  const slots: readonly (StampId | null)[] = [
    ...spec.fixed,
    ...(revealed ? spec.solution : stamped),
  ];
  const count = slots.length;
  const gap = 8;
  const box = 48;
  const totalW = count * box + (count - 1) * gap;
  const startX = (360 - totalW) / 2;

  return (
    <>
      <rect width="360" height="210" fill="#fbf5e8" />
      <rect x="14" y="42" width="332" height="126" rx="18" fill="#fffdf7" stroke="#d5c29d" strokeWidth="3" />
      {slots.map((item, i) => {
        const x = startX + i * (box + gap);
        const editable = i >= spec.fixed.length;
        return (
          <g key={i} transform={`translate(${x} 76)`}>
            <rect
              width={box}
              height={box}
              rx="10"
              fill={item ? '#f8fbff' : '#f2ede0'}
              stroke={editable ? '#4a668a' : '#8d7a5b'}
              strokeWidth={editable ? 2.5 : 2}
              strokeDasharray={item ? undefined : '5 4'}
            />
            <text x={box / 2} y="-8" textAnchor="middle" fill="#4f5f75" fontSize="12" fontWeight="800">
              {i + 1}
            </text>
            {item ? (
              <StampGlyph id={item} x={box / 2} y={box / 2} size={34} />
            ) : (
              <text x={box / 2} y="31" textAnchor="middle" fill="#4a668a" fontSize="20" fontWeight="900">
                ?
              </text>
            )}
          </g>
        );
      })}
    </>
  );
}

const WING_GIVEN = ['0:1', '1:0', '2:1'] as const;

function SymmetryView({
  scene,
  wingCells,
  kiteDir,
  kiteSquare,
  lakePeak,
  lakeSun,
  revealed,
}: {
  scene: 'sym-wing' | 'sym-kite' | 'sym-lake';
  wingCells: readonly string[];
  kiteDir: Dir;
  kiteSquare: boolean;
  lakePeak: 'none' | 'down' | 'up';
  lakeSun: 'none' | 'near' | 'deep';
  revealed: boolean;
}) {
  if (scene === 'sym-wing') {
    const rightCells = revealed ? WING_GIVEN : wingCells;
    const cellW = 46;
    const cellH = 44;
    const topY = 46;
    return (
      <>
        <rect width="360" height="210" fill="#f2f6ff" />
        {[0, 1, 2].map((r) =>
          [0, 1].map((c) => {
            const leftX = 180 - 10 - (c + 1) * cellW;
            const rightX = 180 + 10 + c * cellW;
            const y = topY + r * (cellH + 6);
            const id = `${r}:${c}`;
            const leftFilled = (WING_GIVEN as readonly string[]).includes(id);
            const rightFilled = rightCells.includes(id);
            return (
              <g key={id}>
                <rect x={leftX} y={y} width={cellW} height={cellH} rx="8" fill={leftFilled ? '#ef6c78' : '#fff'} stroke="#506687" strokeWidth="2" />
                {leftFilled && (
                  <polygon
                    points={`${leftX + cellW / 2},${y + 8} ${leftX + cellW - 9},${y + cellH / 2} ${leftX + cellW / 2},${y + cellH - 8} ${leftX + 9},${y + cellH / 2}`}
                    fill="#ffe07d"
                    stroke="#7b212c"
                    strokeWidth="2"
                  />
                )}
                <rect
                  x={rightX}
                  y={y}
                  width={cellW}
                  height={cellH}
                  rx="8"
                  fill={rightFilled ? '#4ea2e8' : '#fff'}
                  stroke="#36557d"
                  strokeWidth="2"
                  strokeDasharray={rightFilled ? undefined : '5 4'}
                />
                {rightFilled && (
                  <polygon
                    points={`${rightX + cellW / 2},${y + 8} ${rightX + cellW - 9},${y + cellH / 2} ${rightX + cellW / 2},${y + cellH - 8} ${rightX + 9},${y + cellH / 2}`}
                    fill="#ffe07d"
                    stroke="#1b456d"
                    strokeWidth="2"
                  />
                )}
              </g>
            );
          }),
        )}
        <line x1="180" y1="18" x2="180" y2="198" stroke="#36327c" strokeWidth="4" strokeDasharray="8 6" />
        <text x="180" y="30" textAnchor="middle" fill="#36327c" fontSize="12" fontWeight="900">
          Mirror
        </text>
      </>
    );
  }

  if (scene === 'sym-kite') {
    const activeDir: Dir = revealed ? 'right' : kiteDir;
    const showSquare = revealed ? true : kiteSquare;
    return (
      <>
        <rect width="360" height="210" fill="#f4f8ee" />
        {/* Left original */}
        <rect x="122" y="84" width="44" height="44" rx="4" fill="#63b57d" stroke="#1e5c35" strokeWidth="3" />
        <polygon points="114,80 64,106 114,132" fill="#f27a54" stroke="#852e15" strokeWidth="3" strokeLinejoin="round" />

        {/* Right mirror canvas */}
        <rect
          x="194"
          y="84"
          width="44"
          height="44"
          rx="4"
          fill={showSquare ? '#63b57d' : '#ffffff88'}
          stroke="#275c3c"
          strokeWidth="3"
          strokeDasharray={showSquare ? undefined : '6 4'}
        />
        {activeDir === 'none' && (
          <rect x="246" y="80" width="50" height="52" rx="8" fill="#ffffff88" stroke="#4f6682" strokeWidth="2.5" strokeDasharray="6 4" />
        )}
        {activeDir === 'right' && (
          <polygon points="246,80 296,106 246,132" fill="#f27a54" stroke="#852e15" strokeWidth="3" strokeLinejoin="round" />
        )}
        {activeDir === 'left' && (
          <polygon points="296,80 246,106 296,132" fill="#f27a54" stroke="#852e15" strokeWidth="3" strokeLinejoin="round" />
        )}
        {activeDir === 'up' && (
          <polygon points="271,72 246,128 296,128" fill="#f27a54" stroke="#852e15" strokeWidth="3" strokeLinejoin="round" />
        )}
        <line x1="180" y1="22" x2="180" y2="192" stroke="#36327c" strokeWidth="4" strokeDasharray="8 6" />
        <text x="180" y="34" textAnchor="middle" fill="#36327c" fontSize="12" fontWeight="900">
          Mirror
        </text>
      </>
    );
  }

  const activePeak = revealed ? 'down' : lakePeak;
  const activeSun = revealed ? 'deep' : lakeSun;
  return (
    <>
      <rect width="360" height="106" fill="#d9f0ff" />
      <rect y="106" width="360" height="104" fill="#9bd1f2" />
      {/* Top scene */}
      <polygon points="74,104 148,34 222,104" fill="#6ab57d" stroke="#225e36" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="272" cy="36" r="18" fill="#ffd24c" stroke="#9b5f0c" strokeWidth="2.5" />
      {/* Water mirror line */}
      <line x1="0" y1="106" x2="360" y2="106" stroke="#1f4975" strokeWidth="4" strokeDasharray="8 5" />
      <text x="48" y="100" fill="#1f4975" fontSize="12" fontWeight="900">
        Water mirror
      </text>
      {/* Reflected peak */}
      {activePeak === 'down' && (
        <polygon points="74,108 148,178 222,108" fill="#519c6b" stroke="#225e36" strokeWidth="3" strokeLinejoin="round" opacity=".88" />
      )}
      {activePeak === 'up' && (
        <polygon points="74,178 148,108 222,178" fill="#519c6b" stroke="#225e36" strokeWidth="3" strokeLinejoin="round" opacity=".88" />
      )}
      {/* Reflected sun */}
      {activeSun === 'near' && (
        <circle cx="272" cy="128" r="18" fill="#ffd24c" stroke="#9b5f0c" strokeWidth="2.5" opacity=".85" />
      )}
      {activeSun === 'deep' && (
        <circle cx="272" cy="176" r="18" fill="#ffd24c" stroke="#9b5f0c" strokeWidth="2.5" opacity=".85" />
      )}
    </>
  );
}

function RotationView({
  scene,
  blades,
  spinAngle,
  petals,
  ringAngle,
  innerOffset,
  revealed,
}: {
  scene: 'rot-pinwheel' | 'rot-flower' | 'rot-stagger';
  blades: number;
  spinAngle: number;
  petals: number;
  ringAngle: number;
  innerOffset: number;
  revealed: boolean;
}) {
  const cx = 180;
  const cy = 106;

  return (
    <>
      <rect width="360" height="210" fill="#f7f3ff" />
      <circle cx={cx} cy={cy} r="82" fill="#fff" stroke="#cfc3e8" strokeWidth="2" strokeDasharray="5 5" />
      {[0, 90, 180, 270].map((a) => (
        <path key={a} d={`M${cx} ${cy - 78}V${cy - 88}`} stroke="#7c6aa8" strokeWidth="2.5" transform={`rotate(${a} ${cx} ${cy})`} />
      ))}

      {scene === 'rot-pinwheel' && (
        <g transform={`rotate(${revealed ? 0 : spinAngle} ${cx} ${cy})`}>
          {Array.from({ length: revealed ? 4 : blades }, (_, i) => (
            <g key={i} transform={`rotate(${i * 90} ${cx} ${cy})`}>
              <path d={`M${cx} ${cy}Q${cx + 34} ${cy - 36} ${cx} ${cy - 76}Q${cx - 22} ${cy - 40} ${cx} ${cy}Z`} fill="#ff8f5c" stroke="#8a3211" strokeWidth="2.5" />
              <circle cx={cx + 3} cy={cy - 44} r="5" fill="#fff5b8" />
            </g>
          ))}
          {revealed && (
            <path d={`M${cx} ${cy - 34}A34 34 0 0 1 ${cx + 34} ${cy}`} fill="none" stroke="#224b8a" strokeWidth="3" />
          )}
        </g>
      )}

      {scene === 'rot-flower' && (
        <g transform={`rotate(${revealed ? 0 : ringAngle} ${cx} ${cy})`}>
          {Array.from({ length: revealed ? 6 : petals }, (_, i) => {
            const count = revealed ? 6 : petals;
            const step = 360 / count;
            return (
              <g key={i} transform={`rotate(${i * step} ${cx} ${cy})`}>
                <ellipse cx={cx} cy={cy - 48} rx="14" ry="26" fill="#f27db2" stroke="#82214f" strokeWidth="2.5" />
                <line x1={cx} y1={cy - 26} x2={cx} y2={cy - 64} stroke="#fff3f8" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            );
          })}
          {revealed && (
            <path d={`M${cx} ${cy - 30}A30 30 0 0 1 ${cx + 26} ${cy - 15}`} fill="none" stroke="#1e5c45" strokeWidth="3" />
          )}
        </g>
      )}

      {scene === 'rot-stagger' && (
        <>
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 45} ${cx} ${cy})`}>
              <ellipse cx={cx} cy={cy - 56} rx="11" ry="22" fill="#f37ca3" stroke="#872247" strokeWidth="2" />
            </g>
          ))}
          <g transform={`rotate(${revealed ? 22.5 : innerOffset} ${cx} ${cy})`}>
            {Array.from({ length: 8 }, (_, i) => (
              <g key={i} transform={`rotate(${i * 45} ${cx} ${cy})`}>
                <polygon
                  points={`${cx},${cy - 48} ${cx + 8},${cy - 34} ${cx},${cy - 20} ${cx - 8},${cy - 34}`}
                  fill="#4ea4eb"
                  stroke="#174470"
                  strokeWidth="2"
                />
              </g>
            ))}
          </g>
        </>
      )}

      <circle cx={cx} cy={cy} r="12" fill="#ffd24c" stroke="#8c5a0b" strokeWidth="2.5" />
      {revealed && scene === 'rot-pinwheel' && (
        <text x={cx + 32} y={cy - 26} fill="#224b8a" fontSize="14" fontWeight="900">
          90°
        </text>
      )}
      {revealed && scene === 'rot-flower' && (
        <text x={cx + 28} y={cy - 24} fill="#1e5c45" fontSize="14" fontWeight="900">
          60°
        </text>
      )}
      {revealed && scene === 'rot-stagger' && (
        <text x="278" y="34" fill="#174470" fontSize="14" fontWeight="900">
          +22.5°
        </text>
      )}
    </>
  );
}

export function CreativeBoard({
  visual,
  interactive,
  revealed,
}: {
  visual: CreativeVisual;
  interactive: boolean;
  revealed: boolean;
}) {
  const { mode, scene } = visual;

  const [placedShape, setPlacedShape] = useState<ShapeKind>('none');
  const [extras, setExtras] = useState(false);
  const [paints, setPaints] = useState<PaintId[]>([]);
  const [stamped, setStamped] = useState<(StampId | null)[]>(() =>
    scene === 'stamp-aab' ? [null] : [null, null],
  );
  const [wingCells, setWingCells] = useState<string[]>([]);
  const [kiteDir, setKiteDir] = useState<Dir>('none');
  const [kiteSquare, setKiteSquare] = useState(false);
  const [lakePeak, setLakePeak] = useState<'none' | 'down' | 'up'>('none');
  const [lakeSun, setLakeSun] = useState<'none' | 'near' | 'deep'>('none');
  const [blades, setBlades] = useState(1);
  const [spinAngle, setSpinAngle] = useState(0);
  const [petals, setPetals] = useState(2);
  const [ringAngle, setRingAngle] = useState(0);
  const [innerOffset, setInnerOffset] = useState(0);

  // Target states on reveal so Classroom & Solo solutions are unmistakable.
  const effectiveShape: ShapeKind = revealed
    ? scene === 'house'
      ? 'triangle'
      : scene === 'train'
        ? 'circle'
        : 'square'
    : placedShape;
  const effectiveExtras = revealed || extras;

  function togglePaint(id: PaintId) {
    setPaints((old) => {
      if (old.includes(id)) return old.filter((p) => p !== id);
      return old.length < 2 ? [...old, id] : [old[1], id];
    });
  }

  function addStamp(id: StampId) {
    setStamped((old) => {
      const nextIdx = old.indexOf(null);
      const target = nextIdx === -1 ? old.length - 1 : nextIdx;
      return old.map((v, i) => (i === target ? id : v));
    });
  }

  function undoStamp() {
    setStamped((old) => {
      const lastFilled = [...old].reverse().findIndex((v) => v !== null);
      if (lastFilled === -1) return old;
      const idx = old.length - 1 - lastFilled;
      return old.map((v, i) => (i === idx ? null : v));
    });
  }

  function toggleWing(cell: string) {
    setWingCells((old) => (old.includes(cell) ? old.filter((c) => c !== cell) : [...old, cell]));
  }

  function describeVisual(): string {
    if (mode === 'shapes') {
      const label = effectiveShape === 'none' ? 'empty guide' : effectiveShape;
      return scene === 'house'
        ? `House picture with ${label} on top`
        : scene === 'train'
          ? `Train picture with ${label} wheels`
          : `Robot picture with ${label} eyes`;
    }
    if (mode === 'paint') {
      const active = revealed
        ? scene === 'mix-orange'
          ? (['red', 'yellow'] as const)
          : scene === 'mix-green'
            ? (['blue', 'yellow'] as const)
            : (['red', 'white'] as const)
        : paints;
      if (active.length === 0) return 'Empty mixing bowl ready for paint';
      if (active.length === 1) return `Mixing bowl with ${PAINT_META[active[0]].label} paint`;
      return `Mixed ${PAINT_META[active[0]].label} and ${PAINT_META[active[1]].label}: ${mixPair(active[0], active[1]).label}`;
    }
    if (mode === 'stamps') {
      const spec = STAMP_SPECS[scene as 'stamp-ab' | 'stamp-aab' | 'stamp-abc'];
      const full = [...spec.fixed, ...(revealed ? spec.solution : stamped)];
      return 'Stamp strip: ' + full.map((s) => (s ? STAMP_LABELS[s] : 'empty')).join(', ');
    }
    if (mode === 'symmetry') {
      if (scene === 'sym-wing') {
        const count = (revealed ? WING_GIVEN : wingCells).length;
        return `Butterfly wing mirror grid with ${count} tiles on the right`;
      }
      if (scene === 'sym-kite') {
        const dir = revealed ? 'right' : kiteDir;
        return dir === 'none'
          ? 'Mirror shape puzzle waiting for the reflected right half'
          : `Reflected triangle pointing ${dir}`;
      }
      const sun = revealed ? 'deep' : lakeSun;
      const peak = revealed ? 'down' : lakePeak;
      return `Water reflection: peak ${peak === 'none' ? 'empty' : peak}, sun ${sun === 'none' ? 'empty' : sun}`;
    }
    if (scene === 'rot-pinwheel') {
      const n = revealed ? 4 : blades;
      return `Pinwheel with ${n} ${n === 1 ? 'blade' : 'blades'} around the center`;
    }
    if (scene === 'rot-flower') {
      const n = revealed ? 6 : petals;
      return `Flower mandala with ${n} evenly spaced petals`;
    }
    const off = revealed ? 22.5 : innerOffset;
    const aligned = Math.round(off * 2) % 90 === 0;
    return aligned
      ? '8-petal mandala with inner diamonds lined up on petals'
      : '8-petal mandala with inner diamonds tucked between petals';
  }

  const ariaLabel = describeVisual();
  const showControls = interactive && !revealed;
  const paintChoices: readonly PaintId[] = scene === 'mix-pink' ? ['red', 'yellow', 'blue', 'white'] : ['red', 'yellow', 'blue'];

  return (
    <div className="jr-creative">
      <svg className="jr-creative-svg" viewBox="0 0 360 210" role="img" aria-label={ariaLabel}>
        {mode === 'shapes' && (
          <ShapesView scene={scene as 'house' | 'train' | 'robot'} placed={effectiveShape} extras={effectiveExtras} />
        )}
        {mode === 'paint' && (
          <PaintView scene={scene as 'mix-orange' | 'mix-green' | 'mix-pink'} paints={paints} revealed={revealed} />
        )}
        {mode === 'stamps' && (
          <StampsView scene={scene as 'stamp-ab' | 'stamp-aab' | 'stamp-abc'} stamped={stamped} revealed={revealed} />
        )}
        {mode === 'symmetry' && (
          <SymmetryView
            scene={scene as 'sym-wing' | 'sym-kite' | 'sym-lake'}
            wingCells={wingCells}
            kiteDir={kiteDir}
            kiteSquare={kiteSquare}
            lakePeak={lakePeak}
            lakeSun={lakeSun}
            revealed={revealed}
          />
        )}
        {mode === 'rotation' && (
          <RotationView
            scene={scene as 'rot-pinwheel' | 'rot-flower' | 'rot-stagger'}
            blades={blades}
            spinAngle={spinAngle}
            petals={petals}
            ringAngle={ringAngle}
            innerOffset={innerOffset}
            revealed={revealed}
          />
        )}
      </svg>

      {(interactive || revealed) && (
        <output className="jr-creative-status" aria-live="polite">
          {ariaLabel}
        </output>
      )}

      {showControls && (
        <div className="jr-creative-controls">
          {mode === 'shapes' && (
            <>
              {(['circle', 'triangle', 'square'] as const).map((shape) => (
                <button
                  key={shape}
                  type="button"
                  aria-pressed={placedShape === shape}
                  onClick={() => setPlacedShape(shape)}
                >
                  <MiniShape kind={shape} />
                  <span>{'Place ' + shape[0].toUpperCase() + shape.slice(1)}</span>
                </button>
              ))}
              <button type="button" aria-pressed={extras} onClick={() => setExtras(!extras)}>
                {extras ? 'Hide details' : 'Add details'}
              </button>
              <button
                type="button"
                disabled={placedShape === 'none' && !extras}
                onClick={() => {
                  setPlacedShape('none');
                  setExtras(false);
                }}
              >
                Clear
              </button>
            </>
          )}

          {mode === 'paint' && (
            <>
              {paintChoices.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={paints.includes(id)}
                  onClick={() => togglePaint(id)}
                >
                  <PaintSwatch id={id} />
                  <span>{PAINT_META[id].label}</span>
                </button>
              ))}
              <button type="button" disabled={paints.length === 0} onClick={() => setPaints([])}>
                Rinse bowl
              </button>
            </>
          )}

          {mode === 'stamps' && (
            <>
              {STAMP_SPECS[scene as 'stamp-ab' | 'stamp-aab' | 'stamp-abc'].palette.map((id) => (
                <button key={id} type="button" onClick={() => addStamp(id)}>
                  <svg width="22" height="22" viewBox="-20 -20 40 40" aria-hidden="true">
                    <StampGlyph id={id} x={0} y={0} size={36} />
                  </svg>
                  <span>Stamp {STAMP_LABELS[id]}</span>
                </button>
              ))}
              <button type="button" disabled={stamped.every((s) => s === null)} onClick={undoStamp}>
                Undo
              </button>
              <button
                type="button"
                disabled={stamped.every((s) => s === null)}
                onClick={() => setStamped(stamped.map(() => null))}
              >
                Clear
              </button>
            </>
          )}

          {mode === 'symmetry' && scene === 'sym-wing' && (
            <div className="jr-creative-grid">
              {[
                ['0:0', 'Top near'],
                ['0:1', 'Top far'],
                ['1:0', 'Mid near'],
                ['1:1', 'Mid far'],
                ['2:0', 'Bot near'],
                ['2:1', 'Bot far'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={wingCells.includes(id)}
                  onClick={() => toggleWing(id)}
                >
                  {label}
                </button>
              ))}
              <button type="button" disabled={wingCells.length === 0} onClick={() => setWingCells([])}>
                Clear
              </button>
            </div>
          )}

          {mode === 'symmetry' && scene === 'sym-kite' && (
            <>
              {(
                [
                  ['left', 'Point left'],
                  ['right', 'Point right'],
                  ['up', 'Point up'],
                ] as const
              ).map(([dir, label]) => (
                <button
                  key={dir}
                  type="button"
                  aria-pressed={kiteDir === dir}
                  onClick={() => setKiteDir(dir)}
                >
                  {label}
                </button>
              ))}
              <button type="button" aria-pressed={kiteSquare} onClick={() => setKiteSquare(!kiteSquare)}>
                Square block
              </button>
              <button
                type="button"
                disabled={kiteDir === 'none' && !kiteSquare}
                onClick={() => {
                  setKiteDir('none');
                  setKiteSquare(false);
                }}
              >
                Clear
              </button>
            </>
          )}

          {mode === 'symmetry' && scene === 'sym-lake' && (
            <>
              <button type="button" aria-pressed={lakePeak === 'down'} onClick={() => setLakePeak('down')}>
                Peak: Down
              </button>
              <button type="button" aria-pressed={lakePeak === 'up'} onClick={() => setLakePeak('up')}>
                Peak: Up
              </button>
              <button type="button" aria-pressed={lakeSun === 'near'} onClick={() => setLakeSun('near')}>
                Sun: Near water
              </button>
              <button type="button" aria-pressed={lakeSun === 'deep'} onClick={() => setLakeSun('deep')}>
                Sun: Deep below
              </button>
              <button
                type="button"
                disabled={lakePeak === 'none' && lakeSun === 'none'}
                onClick={() => {
                  setLakePeak('none');
                  setLakeSun('none');
                }}
              >
                Clear
              </button>
            </>
          )}

          {mode === 'rotation' && scene === 'rot-pinwheel' && (
            <>
              <button type="button" disabled={blades >= 4} onClick={() => setBlades(Math.min(4, blades + 1))}>
                Add blade
              </button>
              <button type="button" disabled={blades <= 1} onClick={() => setBlades(Math.max(1, blades - 1))}>
                Remove blade
              </button>
              <button type="button" onClick={() => setSpinAngle((spinAngle + 90) % 360)}>
                Turn pinwheel
              </button>
              <button
                type="button"
                disabled={blades === 1 && spinAngle === 0}
                onClick={() => {
                  setBlades(1);
                  setSpinAngle(0);
                }}
              >
                Reset
              </button>
            </>
          )}

          {mode === 'rotation' && scene === 'rot-flower' && (
            <>
              {[2, 3, 4, 6].map((n) => (
                <button key={n} type="button" aria-pressed={petals === n} onClick={() => setPetals(n)}>
                  {n} petals
                </button>
              ))}
              <button type="button" onClick={() => setRingAngle((ringAngle + 60) % 360)}>
                Turn ring
              </button>
            </>
          )}

          {mode === 'rotation' && scene === 'rot-stagger' && (
            <>
              <button type="button" onClick={() => setInnerOffset((innerOffset + 22.5) % 360)}>
                Half step
              </button>
              <button type="button" onClick={() => setInnerOffset((innerOffset + 45) % 360)}>
                Full step
              </button>
              <button type="button" disabled={innerOffset === 0} onClick={() => setInnerOffset(0)}>
                Reset inner
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
