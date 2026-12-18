import React, { useEffect, useState } from 'react';
import type { MeasureObjectKind, MeasureVisual } from './measure.mts';
import './measure.css';

const BLOCK_COLORS = ['#56c7e6', '#ffd166', '#72d48f', '#ff99c8', '#b599ff'] as const;

function ObjectArt({ kind, w }: { kind: MeasureObjectKind; w: number }) {
  const h = 34;
  switch (kind) {
    case 'pencil': {
      const bodyW = Math.max(12, w - 42);
      return (
        <g>
          <rect x="0" y="8" width="14" height="18" rx="4" fill="#f38fa6" stroke="#7d3448" strokeWidth="2" />
          <rect x="13" y="8" width="9" height="18" fill="#dce6f0" stroke="#4d6378" strokeWidth="2" />
          <rect x="22" y="8" width={bodyW} height="18" fill="#ffd15c" stroke="#966212" strokeWidth="2" />
          <line x1="23" y1="17" x2={22 + bodyW - 1} y2="17" stroke="#dfa326" strokeWidth="2" />
          <path d={`M${w - 20} 8 L${w} 17 L${w - 20} 26 Z`} fill="#f4d3a1" stroke="#966212" strokeWidth="2" strokeLinejoin="round" />
          <path d={`M${w - 7} 13.8 L${w} 17 L${w - 7} 20.2 Z`} fill="#22304a" />
        </g>
      );
    }
    case 'crayon': {
      const bodyW = Math.max(16, w - 16);
      return (
        <g>
          <rect x="0" y="7" width={bodyW} height="20" rx="3" fill="#ff6b6b" stroke="#8d2930" strokeWidth="2" />
          <rect x="12" y="7" width={Math.max(10, bodyW - 24)} height="20" fill="#ffa3a3" stroke="#8d2930" strokeWidth="1.6" />
          <line x1="19" y1="7" x2="19" y2="27" stroke="#5b1c22" strokeWidth="3" />
          <line x1={bodyW - 19} y1="7" x2={bodyW - 19} y2="27" stroke="#5b1c22" strokeWidth="3" />
          <path d={`M${bodyW} 9 L${w} 14 L${w} 20 L${bodyW} 25 Z`} fill="#ff6b6b" stroke="#8d2930" strokeWidth="2" strokeLinejoin="round" />
        </g>
      );
    }
    case 'spoon': {
      const bowlW = 46;
      const handleW = Math.max(20, w - bowlW + 6);
      return (
        <g>
          <rect x="0" y="13" width={handleW} height="8" rx="4" fill="#c3dfee" stroke="#335c7d" strokeWidth="2" />
          <ellipse cx={w - bowlW / 2} cy="17" rx={bowlW / 2} ry="12" fill="#c3dfee" stroke="#335c7d" strokeWidth="2" />
          <ellipse cx={w - bowlW / 2 + 2} cy="17" rx={bowlW / 2 - 7} ry="7" fill="#e5f4fc" />
        </g>
      );
    }
    case 'toothbrush': {
      return (
        <g>
          <rect x={w - 36} y="4" width="32" height="12" rx="2" fill="#fffdf8" stroke="#456b7a" strokeWidth="1.8" />
          {[0, 6, 12, 18, 24].map(dx => (
            <line key={dx} x1={w - 32 + dx} y1="5" x2={w - 32 + dx} y2="15" stroke="#86b7c9" strokeWidth="1.6" />
          ))}
          <rect x="0" y="14" width={w} height="11" rx="5" fill="#52c4cc" stroke="#1b636b" strokeWidth="2" />
          <rect x="8" y="17" width={Math.max(12, w - 54)} height="4" rx="2" fill="#b4f0f4" />
        </g>
      );
    }
    case 'leaf': {
      const bladeStart = 18;
      return (
        <g>
          <path d={`M0 18 Q9 18 ${bladeStart + 4} 17`} stroke="#2a7347" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path
            d={`M${bladeStart} 17 Q${bladeStart + (w - bladeStart) * 0.45} 1 ${w} 17 Q${bladeStart + (w - bladeStart) * 0.45} 33 ${bladeStart} 17 Z`}
            fill="#73cf8c"
            stroke="#226943"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <line x1={bladeStart + 4} y1="17" x2={w - 8} y2="17" stroke="#226943" strokeWidth="2" strokeLinecap="round" />
          <path d={`M${bladeStart + (w - bladeStart) * 0.35} 17 L${bladeStart + (w - bladeStart) * 0.48} 10 M${bladeStart + (w - bladeStart) * 0.55} 17 L${bladeStart + (w - bladeStart) * 0.68} 24`} stroke="#226943" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    }
    case 'ribbon': {
      return (
        <g>
          <path
            d={`M0 6 H${w} L${w - 10} 17 L${w} 28 H0 L10 17 Z`}
            fill="#eb7ab5"
            stroke="#8a265d"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <line x1="14" y1="17" x2={w - 14} y2="17" stroke="#fff4fa" strokeWidth="2" strokeDasharray="6 4" strokeLinecap="round" />
        </g>
      );
    }
    case 'comb': {
      const teethCount = Math.max(8, Math.floor((w - 10) / 8));
      const step = (w - 10) / teethCount;
      return (
        <g>
          {Array.from({ length: teethCount + 1 }, (_, i) => (
            <rect key={i} x={3 + i * step} y="13" width="3.5" height="17" rx="1.5" fill="#59b4e8" stroke="#1e5a85" strokeWidth="1.2" />
          ))}
          <rect x="0" y="5" width={w} height="11" rx="4" fill="#6bc3f2" stroke="#1e5a85" strokeWidth="2" />
        </g>
      );
    }
    case 'paintbrush': {
      const ferruleX = Math.max(30, w - 42);
      const bristleX = Math.max(46, w - 26);
      return (
        <g>
          <path d={`M0 15 Q${ferruleX * 0.4} 9 ${ferruleX} 11 V23 Q${ferruleX * 0.4} 25 0 19 Z`} fill="#f79b56" stroke="#8a441a" strokeWidth="2" />
          <rect x={ferruleX} y="10" width={bristleX - ferruleX} height="14" fill="#dce6f0" stroke="#4c647a" strokeWidth="2" />
          <path d={`M${bristleX} 10 Q${w - 12} 4 ${w} 17 Q${w - 12} 30 ${bristleX} 24 Z`} fill="#4c3d6e" stroke="#281d40" strokeWidth="2" strokeLinejoin="round" />
        </g>
      );
    }
    case 'carrot': {
      const crownX = Math.max(36, w - 22);
      return (
        <g>
          <path d={`M0 17 Q${crownX * 0.4} 4 ${crownX} 7 V27 Q${crownX * 0.4} 30 0 17 Z`} fill="#ff9436" stroke="#9e4914" strokeWidth="2" strokeLinejoin="round" />
          <line x1={crownX * 0.35} y1="12" x2={crownX * 0.35} y2="18" stroke="#c75d1c" strokeWidth="2" strokeLinecap="round" />
          <line x1={crownX * 0.65} y1="15" x2={crownX * 0.65} y2="23" stroke="#c75d1c" strokeWidth="2" strokeLinecap="round" />
          <path d={`M${crownX} 15 Q${w - 9} 4 ${w} 9 Q${w - 6} 15 ${crownX} 17 Q${w - 4} 17 ${w} 22 Q${w - 8} 29 ${crownX} 19 Z`} fill="#52b86a" stroke="#1e6638" strokeWidth="1.8" strokeLinejoin="round" />
        </g>
      );
    }
    case 'marker': {
      const capX = Math.max(30, w - 36);
      const nibX = Math.max(40, w - 10);
      return (
        <g>
          <rect x="0" y="7" width={capX} height="20" rx="5" fill="#fffdf6" stroke="#255482" strokeWidth="2" />
          <rect x="12" y="11" width={Math.max(8, capX - 24)} height="12" rx="3" fill="#63bef7" />
          <rect x={capX} y="8" width={nibX - capX} height="18" rx="2" fill="#46a3e6" stroke="#255482" strokeWidth="2" />
          <path d={`M${nibX} 12 L${w} 15 L${w} 19 L${nibX} 22 Z`} fill="#1d446e" stroke="#163252" strokeWidth="1.6" strokeLinejoin="round" />
        </g>
      );
    }
    case 'glue': {
      const capX = Math.max(36, w - 28);
      return (
        <g>
          <rect x="0" y="9" width="12" height="16" rx="3" fill="#ffd15c" stroke="#855b14" strokeWidth="2" />
          <rect x="11" y="6" width={capX - 11} height="22" rx="2" fill="#fffef8" stroke="#4c387a" strokeWidth="2" />
          <rect x="22" y="6" width={Math.max(14, capX - 36)} height="22" fill="#c7b2f5" stroke="#4c387a" strokeWidth="1.6" />
          <rect x={capX} y="5" width={w - capX} height="24" rx="4" fill="#7c52cf" stroke="#3c2273" strokeWidth="2" />
        </g>
      );
    }
    case 'scissors': {
      const pivotX = 46;
      return (
        <g>
          <path d={`M${pivotX - 4} 13 L${w} 15 L${pivotX} 21 Z`} fill="#d8e3ed" stroke="#425970" strokeWidth="1.8" strokeLinejoin="round" />
          <path d={`M${pivotX - 4} 21 L${w} 19 L${pivotX} 13 Z`} fill="#eef4fa" stroke="#425970" strokeWidth="1.8" strokeLinejoin="round" />
          <ellipse cx="20" cy="11" rx="18" ry="7" fill="none" stroke="#d94f5c" strokeWidth="4" />
          <ellipse cx="20" cy="23" rx="18" ry="7" fill="none" stroke="#d94f5c" strokeWidth="4" />
          <rect x="34" y="12" width="14" height="10" rx="3" fill="#d94f5c" />
          <circle cx={pivotX} cy="17" r="2.5" fill="#425970" />
        </g>
      );
    }
    case 'key': {
      return (
        <g>
          <rect x="24" y="13" width={Math.max(20, w - 24)} height="8" rx="3" fill="#ffd257" stroke="#8a5e14" strokeWidth="2" />
          <path d={`M${w - 24} 21 V28 H${w - 17} V21 M${w - 13} 21 V29 H${w - 6} V21`} fill="#ffd257" stroke="#8a5e14" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="16" cy="17" r="13" fill="#ffd257" stroke="#8a5e14" strokeWidth="2.2" />
          <circle cx="14" cy="17" r="5" fill="#fff9eb" stroke="#8a5e14" strokeWidth="2" />
        </g>
      );
    }
    case 'wrench': {
      return (
        <g>
          <rect x="20" y="12" width={Math.max(20, w - 40)} height="10" rx="3" fill="#c3d4e3" stroke="#3c546e" strokeWidth="2" />
          <path d="M24 6 A13 13 0 1 0 24 28 L14 21 V13 Z" fill="#c3d4e3" stroke="#3c546e" strokeWidth="2" strokeLinejoin="round" />
          <path d={`M${w - 24} 6 A13 13 0 1 1 ${w - 24} 28 L${w - 14} 21 V13 Z`} fill="#c3d4e3" stroke="#3c546e" strokeWidth="2" strokeLinejoin="round" />
        </g>
      );
    }
    case 'rope': {
      const midStart = 22;
      const midEnd = Math.max(30, w - 22);
      return (
        <g>
          <path
            d={`M${midStart} 17 Q${(midStart + midEnd) * 0.25} 7 ${(midStart + midEnd) * 0.5} 17 T${midEnd} 17`}
            fill="none"
            stroke="#eb675e"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <rect x="0" y="10" width="22" height="14" rx="5" fill="#3a86d4" stroke="#1b497a" strokeWidth="2" />
          <rect x={w - 22} y="10" width="22" height="14" rx="5" fill="#3a86d4" stroke="#1b497a" strokeWidth="2" />
        </g>
      );
    }
    case 'bench': {
      return (
        <g>
          <rect x="14" y="21" width="9" height="12" rx="2" fill="#46586e" />
          <rect x={w - 23} y="21" width="9" height="12" rx="2" fill="#46586e" />
          <rect x="4" y="5" width={Math.max(20, w - 8)} height="9" rx="3" fill="#d98c4a" stroke="#784218" strokeWidth="2" />
          <rect x="0" y="15" width={w} height="8" rx="3" fill="#edaa64" stroke="#784218" strokeWidth="2" />
        </g>
      );
    }
    case 'feather': {
      return (
        <g>
          <path
            d={`M22 17 Q${22 + (w - 22) * 0.45} 2 ${w} 15 Q${22 + (w - 22) * 0.52} 31 22 17 Z`}
            fill="#66d1c6"
            stroke="#1b6b64"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d={`M0 19 Q14 18 ${w - 4} 16`} fill="none" stroke="#fff4cc" strokeWidth="3" strokeLinecap="round" />
          <path d={`M${w * 0.45} 17 L${w * 0.52} 9 M${w * 0.65} 16 L${w * 0.71} 24`} stroke="#1b6b64" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      );
    }
  }
  return <rect x="0" y="8" width={w} height={h - 16} rx="4" fill="#82c9f0" />;
}

function CmRuler({
  x0,
  y,
  maxCm,
  pxPerCm,
  wornLeft = false,
}: {
  x0: number;
  y: number;
  maxCm: number;
  pxPerCm: number;
  wornLeft?: boolean;
}) {
  const rightX = x0 + maxCm * pxPerCm + 12;
  const leftX = x0 - 12;
  const bodyW = rightX - leftX;
  return (
    <g>
      <rect x={leftX} y={y + 3} width={bodyW} height="52" rx="7" fill="#c78c28" opacity=".25" />
      <rect x={leftX} y={y} width={bodyW} height="52" rx="7" fill="#ffdf70" stroke="#9e6914" strokeWidth="2.2" />
      <rect x={leftX + 2} y={y + 40} width={bodyW - 4} height="9" rx="4" fill="#f7c845" />
      {wornLeft && (
        <g>
          <path
            d={`M${leftX} ${y} H${x0 + 44} L${x0 + 36} ${y + 18} L${x0 + 46} ${y + 34} L${x0 + 34} ${y + 52} H${leftX} Z`}
            fill="#d9cbb0"
            stroke="#87785c"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d={`M${leftX + 6} ${y + 14} L${x0 + 28} ${y + 36} M${leftX + 8} ${y + 36} L${x0 + 26} ${y + 14}`}
            stroke="#78684c"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      )}
      {Array.from({ length: maxCm * 2 + 1 }, (_, i) => {
        const cm = i / 2;
        if (wornLeft && cm < 2) return null;
        const tx = x0 + cm * pxPerCm;
        const major = i % 2 === 0;
        return (
          <g key={i}>
            <line
              x1={tx}
              y1={y}
              x2={tx}
              y2={y + (major ? 16 : 9)}
              stroke="#1d3152"
              strokeWidth={major ? 2 : 1.2}
            />
            {major && (
              <text x={tx} y={y + 33} textAnchor="middle" fill="#1d3152" fontSize="11.5" fontWeight="800">
                {cm}
              </text>
            )}
          </g>
        );
      })}
      <text x={rightX - 10} y={y + 47} textAnchor="end" fill="#6b4409" fontSize="10" fontWeight="850">
        cm
      </text>
    </g>
  );
}

function formatMetreCm(cmTotal: number): string {
  const m = Math.floor(cmTotal / 100);
  const cm = cmTotal % 100;
  if (m === 0) return cm + ' cm';
  if (cm === 0) return m + ' m';
  return m + ' m ' + cm + ' cm';
}

function canonicalParts(total: number, scale: 'm-cm' | 'cm-mm'): number[] {
  if (scale === 'm-cm') {
    const hundreds = Math.floor(total / 100);
    const rem = total % 100;
    const parts = Array.from({ length: hundreds }, () => 100);
    if (rem > 0) parts.push(rem);
    return parts;
  }
  const tens = Math.floor(total / 10);
  const rem = total % 10;
  const parts = Array.from({ length: tens }, () => 10);
  if (rem > 0) parts.push(rem);
  return parts;
}

export function MeasureBoard({
  visual,
  interactive,
  revealed,
}: {
  visual: MeasureVisual;
  interactive: boolean;
  revealed: boolean;
}) {
  const [guidePos, setGuidePos] = useState(0);
  const [blocks, setBlocks] = useState(0);
  const [cmPos, setCmPos] = useState(0);
  const [hops, setHops] = useState(0);
  const [placedUnits, setPlacedUnits] = useState<number[]>([]);

  useEffect(() => {
    setGuidePos(0);
    setBlocks(0);
    setCmPos(0);
    setHops(0);
    setPlacedUnits([]);
  }, [visual]);

  if (visual.mode === 'compare') {
    const { top, bottom } = visual;
    const x0 = 44;
    const unitPx = 29;
    const maxUnits = 10;
    const activePos = revealed ? Math.min(top.length, bottom.length) : interactive ? guidePos : 0;
    const guideX = x0 + activePos * unitPx;
    const equal = top.length === bottom.length;
    const longer = top.length > bottom.length ? top : bottom;
    const shorter = top.length > bottom.length ? bottom : top;
    const showGuide = interactive || revealed;

    const svgLabel = revealed
      ? `${top.label} and ${bottom.label} compared: ${equal ? 'both are the same length' : longer.label + ' is longer than ' + shorter.label}`
      : interactive
        ? `${top.label} and ${bottom.label} lined up at Start, guide at step ${guidePos}`
        : `${top.label} and ${bottom.label} lined up at Start`;

    const statusText = revealed
      ? equal
        ? `${top.label} and ${bottom.label} are the same length.`
        : `${longer.label} is longer than ${shorter.label}.`
      : interactive
        ? guidePos === 0
          ? 'Guide at Start. Move the guide right to compare ends.'
          : 'Guide at step ' +
            guidePos +
            (guidePos === top.length ? ' (at ' + top.label + ' end)' : '') +
            (guidePos === bottom.length ? ' (at ' + bottom.label + ' end)' : '') +
            '.'
        : '';

    return (
      <div className="jr-measure" data-mode="compare" data-revealed={revealed ? 'true' : undefined}>
        <svg className="jr-measure-svg" viewBox="0 0 360 190" role="img" aria-label={svgLabel}>
          <rect x="6" y="6" width="348" height="178" rx="16" fill="#fffdf6" stroke="#e2d4b8" strokeWidth="2" />
          {/* Subtle alternating comparison mat bands */}
          {Array.from({ length: maxUnits }, (_, i) => (
            <rect
              key={i}
              x={x0 + i * unitPx}
              y="18"
              width={unitPx}
              height="148"
              fill={i % 2 === 0 ? '#f7f1e1' : '#fffdf6'}
              opacity=".65"
            />
          ))}
          {showGuide && activePos > 0 && (
            <rect
              x={x0}
              y="20"
              width={activePos * unitPx}
              height="142"
              rx="4"
              fill={revealed ? '#c9efda' : '#cdeeff'}
              opacity=".48"
            />
          )}
          {/* Start line */}
          <line x1={x0} y1="16" x2={x0} y2="168" stroke="#186073" strokeWidth="3" strokeDasharray="5 4" />
          <rect x="12" y="16" width="30" height="18" rx="6" fill="#186073" />
          <text x="27" y="28.5" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="800">
            Start
          </text>

          {/* Top object */}
          <text x={x0 + 4} y="34" fill="#1d3152" fontSize="12" fontWeight="800">
            {top.label}
          </text>
          <g transform={`translate(${x0} 40)`}>
            <ObjectArt kind={top.kind} w={top.length * unitPx} />
          </g>

          {/* Bottom object */}
          <text x={x0 + 4} y="102" fill="#1d3152" fontSize="12" fontWeight="800">
            {bottom.label}
          </text>
          <g transform={`translate(${x0} 108)`}>
            <ObjectArt kind={bottom.kind} w={bottom.length * unitPx} />
          </g>

          {/* Revealed extra length highlight */}
          {revealed && !equal && (
            <rect
              x={x0 + shorter.length * unitPx}
              y={top.length > bottom.length ? 38 : 106}
              width={(longer.length - shorter.length) * unitPx}
              height="38"
              rx="7"
              fill="#ffd86b"
              fillOpacity=".35"
              stroke="#b86b00"
              strokeWidth="2.2"
              strokeDasharray="4 3"
            />
          )}

          {/* Sliding guide */}
          {showGuide && (
            <g>
              <line x1={guideX} y1="16" x2={guideX} y2="168" stroke={revealed ? '#1a6b43' : '#5833b5'} strokeWidth="3" />
              <circle cx={guideX} cy="168" r="8" fill={revealed ? '#1a6b43' : '#5833b5'} stroke="#fff" strokeWidth="2" />
            </g>
          )}
        </svg>

        {(interactive || revealed) && (
          <div className="jr-measure-readout">
            <output aria-live="polite">{statusText}</output>
            {interactive && !revealed && (
              <div className="jr-measure-controls" role="group" aria-label="Move comparison guide">
                <button type="button" className="jr-measure-btn" disabled={guidePos === 0} onClick={() => setGuidePos(0)}>
                  Reset
                </button>
                <button
                  type="button"
                  className="jr-measure-btn"
                  disabled={guidePos === 0}
                  aria-label="Move guide left"
                  onClick={() => setGuidePos(p => Math.max(0, p - 1))}
                >
                  ← Back
                </button>
                <button
                  type="button"
                  className="jr-measure-btn jr-measure-btn-primary"
                  disabled={guidePos >= maxUnits}
                  aria-label="Move guide right"
                  onClick={() => setGuidePos(p => Math.min(maxUnits, p + 1))}
                >
                  Forward →
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  if (visual.mode === 'blocks') {
    const { object, maxBlocks } = visual;
    const x0 = 32;
    const blockPx = 30;
    const shownBlocks = revealed ? object.length : interactive ? blocks : 0;

    const svgLabel = revealed
      ? `${object.label} measured as ${object.length} unit blocks`
      : interactive
        ? `${object.label} with ${blocks} unit ${blocks === 1 ? 'block' : 'blocks'} placed`
        : `${object.label} above an empty ${maxBlocks}-unit block track`;

    const statusText = revealed
      ? `${object.label} = ${object.length} unit blocks.`
      : interactive
        ? blocks === 0
          ? '0 blocks placed.'
          : `${blocks} ${blocks === 1 ? 'block' : 'blocks'} placed.`
        : '';

    return (
      <div className="jr-measure" data-mode="blocks" data-revealed={revealed ? 'true' : undefined}>
        <svg className="jr-measure-svg" viewBox="0 0 360 190" role="img" aria-label={svgLabel}>
          <rect x="6" y="6" width="348" height="178" rx="16" fill="#fffdf6" stroke="#e2d4b8" strokeWidth="2" />

          {/* Sample 1-block reference */}
          <g transform="translate(18 15)">
            <rect x="0" y="3" width="22" height="18" rx="4" fill="#56c7e6" stroke="#1b5e7a" strokeWidth="1.8" />
            <text x="29" y="16" fill="#1d3152" fontSize="11.5" fontWeight="800">
              = 1 block
            </text>
          </g>

          {/* Object */}
          <text x={x0} y="50" fill="#1d3152" fontSize="12.5" fontWeight="850">
            {object.label}
          </text>
          <g transform={`translate(${x0} 56)`}>
            <ObjectArt kind={object.kind} w={object.length * blockPx} />
          </g>
          <line x1={x0} y1="54" x2={x0} y2="146" stroke="#186073" strokeWidth="2.2" strokeDasharray="4 4" />

          {/* Empty unit slots */}
          {Array.from({ length: maxBlocks }, (_, i) => (
            <rect
              key={i}
              x={x0 + i * blockPx + 1}
              y="104"
              width={blockPx - 2}
              height="34"
              rx="6"
              fill="#f3ecd9"
              stroke="#cbbba0"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
          ))}

          {/* Placed blocks */}
          {Array.from({ length: shownBlocks }, (_, i) => {
            const pastEnd = interactive && !revealed && i >= object.length;
            const bx = x0 + i * blockPx + 1;
            const color = BLOCK_COLORS[i % BLOCK_COLORS.length];
            return (
              <g key={i} className="jr-measure-block">
                <rect
                  x={bx}
                  y="104"
                  width={blockPx - 2}
                  height="34"
                  rx="6"
                  fill={color}
                  stroke={pastEnd ? '#b84214' : '#1d3152'}
                  strokeWidth={pastEnd ? 2.4 : 1.8}
                  strokeDasharray={pastEnd ? '4 2' : undefined}
                />
                <rect x={bx + 7} y="99" width={blockPx - 16} height="5" rx="2" fill={color} stroke="#1d3152" strokeWidth="1.4" />
                <text x={bx + (blockPx - 2) / 2} y="126" textAnchor="middle" fill="#1d3152" fontSize="13" fontWeight="900">
                  {i + 1}
                </text>
              </g>
            );
          })}

          {revealed && (
            <g transform="translate(180 163)">
              <rect x="-82" y="-13" width="164" height="24" rx="12" fill="#d9f4e2" stroke="#2c8052" strokeWidth="2" />
              <text x="0" y="3" textAnchor="middle" fill="#195232" fontSize="12.5" fontWeight="850">
                {object.label} = {object.length} blocks
              </text>
            </g>
          )}
        </svg>

        {(interactive || revealed) && (
          <div className="jr-measure-readout">
            <output aria-live="polite">{statusText}</output>
            {interactive && !revealed && (
              <div className="jr-measure-controls" role="group" aria-label="Place unit blocks">
                <button type="button" className="jr-measure-btn" disabled={blocks === 0} onClick={() => setBlocks(0)}>
                  Clear
                </button>
                <button
                  type="button"
                  className="jr-measure-btn"
                  disabled={blocks === 0}
                  aria-label="Remove 1 block"
                  onClick={() => setBlocks(b => Math.max(0, b - 1))}
                >
                  − Remove
                </button>
                <button
                  type="button"
                  className="jr-measure-btn jr-measure-btn-primary"
                  disabled={blocks >= maxBlocks}
                  aria-label="Add 1 block"
                  onClick={() => setBlocks(b => Math.min(maxBlocks, b + 1))}
                >
                  + Add block
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  if (visual.mode === 'cm') {
    const { object, rulerMax } = visual;
    const x0 = 24;
    const pxPerCm = 21;
    const activeCm = revealed ? object.length : interactive ? cmPos : null;
    const markerX = activeCm !== null ? x0 + activeCm * pxPerCm : 0;

    const svgLabel = revealed
      ? `${object.label} on centimetre ruler measuring ${object.length} cm`
      : interactive
        ? `${object.label} starting at 0 cm on ruler, marker at ${cmPos} cm`
        : `${object.label} aligned at 0 cm on a ${rulerMax} cm ruler`;

    const statusText = revealed
      ? `${object.label} = ${object.length} cm.`
      : interactive
        ? `Marker at ${cmPos} cm.`
        : '';

    return (
      <div className="jr-measure" data-mode="cm" data-revealed={revealed ? 'true' : undefined}>
        <svg className="jr-measure-svg" viewBox="0 0 360 190" role="img" aria-label={svgLabel}>
          <rect x="6" y="6" width="348" height="178" rx="16" fill="#fffdf6" stroke="#e2d4b8" strokeWidth="2" />

          <text x={x0} y="30" fill="#1d3152" fontSize="12.5" fontWeight="850">
            {object.label}
          </text>
          <g transform={`translate(${x0} 40)`}>
            <ObjectArt kind={object.kind} w={object.length * pxPerCm} />
          </g>

          {/* Zero alignment drop-line */}
          <line x1={x0} y1="36" x2={x0} y2="104" stroke="#186073" strokeWidth="2.2" strokeDasharray="4 4" />

          <CmRuler x0={x0} y={104} maxCm={rulerMax} pxPerCm={pxPerCm} />

          {/* Interactive or revealed pointer */}
          {activeCm !== null && (
            <g>
              {activeCm > 0 && (
                <rect
                  x={x0}
                  y="95"
                  width={activeCm * pxPerCm}
                  height="7"
                  rx="3.5"
                  fill={revealed ? '#258a54' : '#5b33bf'}
                />
              )}
              <line
                x1={markerX}
                y1="30"
                x2={markerX}
                y2="112"
                stroke={revealed ? '#1b6e42' : '#5b33bf'}
                strokeWidth="2.6"
                strokeDasharray="4 3"
              />
              <rect
                x={Math.min(300, Math.max(12, markerX - 24))}
                y="14"
                width="48"
                height="22"
                rx="11"
                fill={revealed ? '#1b6e42' : '#5b33bf'}
              />
              <text
                x={Math.min(324, Math.max(36, markerX))}
                y="29"
                textAnchor="middle"
                fill="#fff"
                fontSize="11.5"
                fontWeight="850"
              >
                {activeCm} cm
              </text>
            </g>
          )}
        </svg>

        {(interactive || revealed) && (
          <div className="jr-measure-readout">
            <output aria-live="polite">{statusText}</output>
            {interactive && !revealed && (
              <div className="jr-measure-controls" role="group" aria-label="Move ruler marker">
                <button type="button" className="jr-measure-btn" disabled={cmPos === 0} onClick={() => setCmPos(0)}>
                  Reset
                </button>
                <button
                  type="button"
                  className="jr-measure-btn"
                  disabled={cmPos === 0}
                  aria-label="Move marker back 1 cm"
                  onClick={() => setCmPos(c => Math.max(0, c - 1))}
                >
                  − 1 cm
                </button>
                <button
                  type="button"
                  className="jr-measure-btn jr-measure-btn-primary"
                  disabled={cmPos >= rulerMax}
                  aria-label="Move marker forward 1 cm"
                  onClick={() => setCmPos(c => Math.min(rulerMax, c + 1))}
                >
                  + 1 cm
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  if (visual.mode === 'offset') {
    const { object, startCm, rulerMax } = visual;
    const endCm = startCm + object.length;
    const x0 = 24;
    const pxPerCm = 21;
    const objX = x0 + startCm * pxPerCm;
    const objEndX = x0 + endCm * pxPerCm;
    const shownHops = revealed ? object.length : interactive ? hops : 0;

    const svgLabel = revealed
      ? `${object.label} from ${startCm} cm to ${endCm} cm: ${endCm} minus ${startCm} equals ${object.length} cm`
      : interactive
        ? `${object.label} from ${startCm} cm to ${endCm} cm, ${hops} cm hops counted`
        : `${object.label} placed from ${startCm} cm to ${endCm} cm on a broken ruler`;

    const statusText = revealed
      ? `${endCm} cm − ${startCm} cm = ${object.length} cm.`
      : interactive
        ? hops === 0
          ? `${object.label} starts at ${startCm} cm. Count 1 cm hops.`
          : `${hops} cm counted (${startCm} cm to ${startCm + hops} cm).`
        : '';

    return (
      <div className="jr-measure" data-mode="offset" data-revealed={revealed ? 'true' : undefined}>
        <svg className="jr-measure-svg" viewBox="0 0 360 174" role="img" aria-label={svgLabel}>
          <rect x="6" y="6" width="348" height="186" rx="16" fill="#fffdf6" stroke="#e2d4b8" strokeWidth="2" />

          <text x={objX} y="25" fill="#1d3152" fontSize="12.5" fontWeight="850">
            {object.label}
          </text>
          <g transform={`translate(${objX} 31)`}>
            <ObjectArt kind={object.kind} w={object.length * pxPerCm} />
          </g>

          {/* Start & end drop lines */}
          <line x1={objX} y1="31" x2={objX} y2="100" stroke="#186073" strokeWidth="2.2" strokeDasharray="4 4" />
          <line x1={objEndX} y1="31" x2={objEndX} y2="100" stroke="#186073" strokeWidth="2.2" strokeDasharray="4 4" />

          <CmRuler x0={x0} y={100} maxCm={rulerMax} pxPerCm={pxPerCm} wornLeft />

          {/* 1 cm jump arcs */}
          {Array.from({ length: shownHops }, (_, i) => {
            const hx1 = x0 + (startCm + i) * pxPerCm;
            const hx2 = hx1 + pxPerCm;
            const midX = (hx1 + hx2) / 2;
            const pastEnd = interactive && !revealed && startCm + i >= endCm;
            return (
              <g key={i}>
                <path
                  d={`M${hx1} 98 Q${midX} 78 ${hx2} 98`}
                  fill="none"
                  stroke={revealed ? '#1f7a4a' : pastEnd ? '#b84214' : '#6134c7'}
                  strokeWidth="2.4"
                />
                <circle cx={hx2} cy="98" r="2.6" fill={revealed ? '#1f7a4a' : pastEnd ? '#b84214' : '#6134c7'} />
              </g>
            );
          })}

        </svg>

        {(interactive || revealed) && (
          <div className="jr-measure-readout">
            <output aria-live="polite">{statusText}</output>
            {interactive && !revealed && (
              <div className="jr-measure-controls" role="group" aria-label="Count 1 cm hops">
                <button type="button" className="jr-measure-btn" disabled={hops === 0} onClick={() => setHops(0)}>
                  Reset
                </button>
                <button
                  type="button"
                  className="jr-measure-btn"
                  disabled={hops === 0}
                  aria-label="Remove 1 cm hop"
                  onClick={() => setHops(h => Math.max(0, h - 1))}
                >
                  − 1 cm hop
                </button>
                <button
                  type="button"
                  className="jr-measure-btn jr-measure-btn-primary"
                  disabled={startCm + hops >= rulerMax}
                  aria-label="Add 1 cm hop"
                  onClick={() => setHops(h => Math.min(rulerMax - startCm, h + 1))}
                >
                  + 1 cm hop
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // mode === 'convert' (Class 5)
  const { object, givenLabel, scale, targetUnit } = visual;
  const isMetreScale = scale === 'm-cm';
  const maxVal = isMetreScale ? 300 : 80;
  const x0 = 24;
  const trackW = 312;
  const pxPerUnit = trackW / maxVal;
  const placedTotal = placedUnits.reduce((acc, v) => acc + v, 0);
  const shownUnits = revealed ? canonicalParts(object.length, scale) : interactive ? placedUnits : [];
  const shownTotal = revealed ? object.length : placedTotal;

  const builtLabel = isMetreScale
    ? targetUnit === 'cm'
      ? `${shownTotal} cm`
      : formatMetreCm(shownTotal)
    : `${shownTotal} mm`;

  const revealedEquation = isMetreScale
    ? targetUnit === 'cm'
      ? `${givenLabel} = ${Math.floor(object.length / 100) * 100} cm + ${object.length % 100} cm = ${object.length} cm`
      : `${givenLabel} = ${Math.floor(object.length / 100) * 100} cm + ${object.length % 100} cm = ${formatMetreCm(object.length)}`
    : `${givenLabel} = ${Math.floor(object.length / 10) * 10} mm + ${object.length % 10} mm = ${object.length} mm`;

  const svgLabel = revealed
    ? `${object.label} measuring ${givenLabel} converted to ${builtLabel}`
    : interactive
      ? `${object.label} measuring ${givenLabel}, ${builtLabel} built on conversion bar`
      : `${object.label} measuring ${givenLabel} above conversion ruler`;

  const statusText = revealed
    ? revealedEquation
    : interactive
      ? placedUnits.length === 0
        ? `Conversion bar empty. Given length: ${givenLabel}.`
        : `Built ${builtLabel}.`
      : '';

  // Compute cumulative x offsets for placed unit segments
  let cursor = 0;
  const segments = shownUnits.map((val, idx) => {
    const start = cursor;
    cursor += val;
    return { val, start, idx };
  });

  const addUnit = (val: number) => {
    setPlacedUnits(old => {
      const sum = old.reduce((a, b) => a + b, 0);
      return sum + val > maxVal ? old : [...old, val];
    });
  };

  const unitButtons = isMetreScale
    ? [
        { val: 100, label: '+ 1 m (100 cm)', aria: 'Add 1 m or 100 cm' },
        { val: 10, label: '+ 10 cm', aria: 'Add 10 cm' },
        { val: 5, label: '+ 5 cm', aria: 'Add 5 cm' },
      ]
    : [
        { val: 10, label: '+ 1 cm (10 mm)', aria: 'Add 1 cm or 10 mm' },
        { val: 5, label: '+ 5 mm', aria: 'Add 5 mm' },
        { val: 1, label: '+ 1 mm', aria: 'Add 1 mm' },
      ];

  return (
    <div className="jr-measure" data-mode="convert" data-revealed={revealed ? 'true' : undefined}>
      <svg className="jr-measure-svg" viewBox="0 0 360 174" role="img" aria-label={svgLabel}>
        <rect x="6" y="6" width="348" height="186" rx="16" fill="#fffdf6" stroke="#e2d4b8" strokeWidth="2" />

        {/* Object & given measurement pill */}
        <text x={x0} y="27" fill="#1d3152" fontSize="12.5" fontWeight="850">
          {object.label}
        </text>
        <rect x="242" y="13" width="100" height="22" rx="11" fill="#e6f2ff" stroke="#2d669e" strokeWidth="1.8" />
        <text x="292" y="28" textAnchor="middle" fill="#163e66" fontSize="11.5" fontWeight="850">
          {givenLabel}
        </text>

        <g transform={`translate(${x0} 37)`}>
          <ObjectArt kind={object.kind} w={object.length * pxPerUnit} />
        </g>

        {/* Conversion bar track */}
        <rect
          x={x0}
          y="80"
          width={trackW}
          height="26"
          rx="7"
          fill="#f4eedf"
          stroke="#c5b496"
          strokeWidth="1.8"
          strokeDasharray="5 4"
        />
        {!interactive && !revealed && (
          <text x={x0 + trackW / 2} y="97" textAnchor="middle" fill="#54647a" fontSize="12" fontWeight="800">
            ?
          </text>
        )}

        {segments.map(({ val, start, idx }) => {
          const sx = x0 + start * pxPerUnit;
          const sw = Math.max(4, val * pxPerUnit);
          const isMajor = isMetreScale ? val === 100 : val === 10;
          const pastEnd = interactive && !revealed && start + val > object.length;
          const fill = revealed ? '#72d48f' : isMajor ? '#56c7e6' : val === 10 || val === 5 ? '#ffd166' : '#ff99c8';
          const textLabel = isMetreScale ? (val === 100 ? '100' : String(val)) : val >= 5 ? String(val) : '';
          return (
            <g key={idx}>
              <rect
                x={sx + 0.5}
                y="81"
                width={Math.max(3, sw - 1)}
                height="24"
                rx="5"
                fill={fill}
                stroke={pastEnd ? '#b84214' : '#1d3152'}
                strokeWidth={pastEnd ? 2 : 1.5}
              />
              {sw >= 18 && textLabel && (
                <text x={sx + sw / 2} y="97" textAnchor="middle" fill="#1d3152" fontSize="10.5" fontWeight="850">
                  {textLabel}
                </text>
              )}
            </g>
          );
        })}

        {/* Dual-scale ruler */}
        <rect x={x0 - 10} y="116" width={trackW + 20} height="52" rx="7" fill="#ffdf70" stroke="#9e6914" strokeWidth="2.2" />
        {isMetreScale ? (
          <>
            {[0, 50, 100, 150, 200, 250, 300].map(cm => {
              const tx = x0 + cm * pxPerUnit;
              const isMetre = cm % 100 === 0;
              return (
                <g key={cm}>
                  <line x1={tx} y1="116" x2={tx} y2={isMetre ? 132 : 125} stroke="#1d3152" strokeWidth={isMetre ? 2.2 : 1.4} />
                  {isMetre && (
                    <text x={tx} y="143" textAnchor="middle" fill="#5a3494" fontSize="10.5" fontWeight="850">
                      {cm / 100} m
                    </text>
                  )}
                  <text x={tx} y="160" textAnchor="middle" fill="#1d3152" fontSize="10" fontWeight="800">
                    {cm} cm
                  </text>
                </g>
              );
            })}

          </>
        ) : (
          <>
            {Array.from({ length: 81 }, (_, mm) => {
              const tx = x0 + mm * pxPerUnit;
              const isCm = mm % 10 === 0;
              const isHalf = mm % 5 === 0;
              return (
                <g key={mm}>
                  <line
                    x1={tx}
                    y1="116"
                    x2={tx}
                    y2={isCm ? 134 : isHalf ? 127 : 122}
                    stroke="#1d3152"
                    strokeWidth={isCm ? 2 : isHalf ? 1.4 : 0.9}
                  />
                  {isCm && (
                    <text x={tx} y="148" textAnchor="middle" fill="#1d3152" fontSize="11" fontWeight="850">
                      {mm / 10}
                    </text>
                  )}
                </g>
              );
            })}
            <text x={x0 + trackW + 6} y="162" textAnchor="end" fill="#6b4409" fontSize="9.5" fontWeight="850">
              cm
            </text>
          </>
        )}

      </svg>

      {(interactive || revealed) && (
        <div className="jr-measure-readout">
          <output aria-live="polite">{statusText}</output>
          {interactive && !revealed && (
            <div className="jr-measure-controls jr-measure-convert-controls" role="group" aria-label="Build converted length">
              {unitButtons.map(btn => (
                <button
                  key={btn.val}
                  type="button"
                  className="jr-measure-btn jr-measure-btn-primary"
                  disabled={placedTotal + btn.val > maxVal}
                  aria-label={btn.aria}
                  onClick={() => addUnit(btn.val)}
                >
                  {btn.label}
                </button>
              ))}
              <button
                type="button"
                className="jr-measure-btn"
                disabled={placedUnits.length === 0}
                onClick={() => setPlacedUnits(old => old.slice(0, -1))}
              >
                Undo
              </button>
              <button
                type="button"
                className="jr-measure-btn"
                disabled={placedUnits.length === 0}
                onClick={() => setPlacedUnits([])}
              >
                Clear
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
