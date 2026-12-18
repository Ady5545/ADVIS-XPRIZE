import React, { useEffect, useId, useState } from 'react';
import {
  describeScene,
  orderedElements,
  type SceneArt,
  type SceneDepth,
  type SceneElement,
  type SceneHorizon,
  type SceneSize,
  type SceneVisual,
} from './scenes.mts';
import './scenes.css';

const W = 360;
const H = 210;

const HORIZON_Y: Record<SceneHorizon, number> = {
  high: 66,
  mid: 96,
  low: 122,
};

const LANE_X: Record<SceneElement['lane'], number> = {
  left: 78,
  'center-left': 152,
  center: 180,
  'center-right': 208,
  right: 282,
};

const SIZE_SCALE: Record<SceneSize, number> = {
  small: 0.56,
  medium: 0.9,
  large: 1.24,
};

const DEPTH_BOOST: Record<SceneDepth, number> = {
  back: 0.82,
  mid: 0.98,
  front: 1.14,
};

const PERSPECTIVE_OFFSET: Record<SceneDepth, number> = {
  back: 28,
  mid: 62,
  front: 108,
};

const PERSPECTIVE_Y: Record<SceneDepth, number> = {
  back: 10,
  mid: 40,
  front: 78,
};

function getPosition(
  visual: SceneVisual,
  el: SceneElement,
  horizonY: number,
): { x: number; y: number; scale: number } {
  if (visual.mode === 'perspective') {
    const y = Math.min(184, horizonY + PERSPECTIVE_Y[el.depth]);
    const offset = PERSPECTIVE_OFFSET[el.depth];
    const x = el.lane === 'left' ? 180 - offset : el.lane === 'right' ? 180 + offset : 180;
    return { x, y, scale: SIZE_SCALE[el.size] };
  }

  const x = LANE_X[el.lane];
  let y: number;
  if (el.art === 'sun') {
    y = el.depth === 'back' ? horizonY - 12 : el.depth === 'mid' ? horizonY + 18 : horizonY + 54;
  } else if (el.art === 'balloon' || el.art === 'kite') {
    y =
      visual.mode === 'horizon'
        ? Math.max(28, horizonY - 36)
        : el.depth === 'back'
          ? 44
          : el.depth === 'mid'
            ? horizonY + 20
            : 164;
  } else if (el.art === 'hill') {
    y = horizonY + 34;
  } else if (el.art === 'boat' && visual.backdrop === 'coast') {
    y = el.depth === 'back' ? horizonY + 2 : el.depth === 'mid' ? horizonY + 32 : Math.min(184, horizonY + 72);
  } else {
    y =
      el.depth === 'back'
        ? horizonY + 12
        : el.depth === 'mid'
          ? horizonY + 42
          : Math.min(184, horizonY + 76);
  }

  const scale =
    visual.mode === 'size' || visual.mode === 'overlap'
      ? SIZE_SCALE[el.size]
      : SIZE_SCALE[el.size] * DEPTH_BOOST[el.depth];

  return { x, y, scale };
}

function CutArt({ art, shadow }: { art: SceneArt; shadow?: boolean }) {
  return (
    <g>
      {shadow && (
        <ellipse cx="2" cy="14" rx="18" ry="4.5" fill="#1e293b" opacity="0.16" />
      )}
      {art === 'pine' && (
        <g>
          <rect x="-4" y="2" width="8" height="14" rx="2" fill="#8b5a3c" stroke="#4f311f" strokeWidth="1.6" />
          <polygon points="0,-30 -18,-6 18,-6" fill="#3a9d63" stroke="#1d5c37" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="0,-20 -21,4 21,4" fill="#2e8753" stroke="#1d5c37" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="0,-27 -8,-14 0,-16" fill="#7be09f" opacity="0.45" />
        </g>
      )}
      {art === 'cottage' && (
        <g>
          <rect x="-18" y="-8" width="36" height="24" rx="3" fill="#fff4d6" stroke="#7c5234" strokeWidth="1.8" />
          <polygon points="-22,-7 0,-26 22,-7" fill="#e66452" stroke="#7d251b" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="-5" y="2" width="10" height="14" rx="2" fill="#a8643a" stroke="#5c331a" strokeWidth="1.5" />
          <rect x="8" y="-3" width="7" height="7" rx="1.5" fill="#8ad8f8" stroke="#406a8a" strokeWidth="1.4" />
        </g>
      )}
      {art === 'fox' && (
        <g>
          <path d="M10 8Q24 4 21 -6Q15 -4 11 4Z" fill="#f37c34" stroke="#85380f" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="20" cy="-4" r="3" fill="#fff7e8" />
          <ellipse cx="0" cy="6" rx="13" ry="9" fill="#f37c34" stroke="#85380f" strokeWidth="1.8" />
          <polygon points="-13,-14 -8,-25 -2,-14" fill="#f37c34" stroke="#85380f" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="2,-14 8,-25 13,-14" fill="#f37c34" stroke="#85380f" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="0" cy="-9" r="10.5" fill="#f98c42" stroke="#85380f" strokeWidth="1.8" />
          <path d="M-9,-7Q0,-1 9,-7Q6,1 0,2Q-6,1 -9,-7Z" fill="#fff6e5" />
          <circle cx="-3.5" cy="-10" r="1.4" fill="#1e293b" />
          <circle cx="3.5" cy="-10" r="1.4" fill="#1e293b" />
          <circle cx="0" cy="-5" r="2" fill="#1e293b" />
        </g>
      )}
      {art === 'flower' && (
        <g>
          <path d="M0 15V-6" stroke="#2d864d" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M0 8Q-11 2 -12 9Q-6 14 0 11Z" fill="#63c77c" stroke="#266e3d" strokeWidth="1.5" />
          <path d="M0 5Q11 -1 12 6Q6 11 0 8Z" fill="#63c77c" stroke="#266e3d" strokeWidth="1.5" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse
              key={a}
              cx="0"
              cy="-16"
              rx="4.8"
              ry="7.2"
              fill="#f472a8"
              stroke="#9b2c5c"
              strokeWidth="1.4"
              transform={`rotate(${a} 0 -8)`}
            />
          ))}
          <circle cx="0" cy="-8" r="5" fill="#ffd84d" stroke="#a16207" strokeWidth="1.5" />
        </g>
      )}
      {art === 'boat' && (
        <g>
          <path d="M-20 4H20L13 14H-13Z" fill="#d96b38" stroke="#6c2d11" strokeWidth="1.8" strokeLinejoin="round" />
          <line x1="-1" y1="4" x2="-1" y2="-24" stroke="#475569" strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="-1,-22 -16,1 -1,1" fill="#ffffff" stroke="#335c81" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="-1,-22 14,-2 -1,-2" fill="#ffd159" stroke="#99610b" strokeWidth="1.6" strokeLinejoin="round" />
        </g>
      )}
      {art === 'island' && (
        <g>
          <path d="M-30 14Q-22 -18 -2 -14Q12 -26 24 -8Q32 2 30 14Z" fill="#8b9bb4" stroke="#475569" strokeWidth="2" strokeLinejoin="round" />
          <path d="M-18 14Q-8 -4 10 2Q20 5 24 14Z" fill="#6bc27d" stroke="#2d6e41" strokeWidth="1.6" strokeLinejoin="round" />
          <ellipse cx="0" cy="14" rx="32" ry="4" fill="#fde68a" opacity="0.7" />
        </g>
      )}
      {art === 'balloon' && (
        <g>
          <line x1="-5" y1="2" x2="-3" y2="10" stroke="#78350f" strokeWidth="1.4" />
          <line x1="5" y1="2" x2="3" y2="10" stroke="#78350f" strokeWidth="1.4" />
          <rect x="-5" y="10" width="10" height="7" rx="2" fill="#b4693a" stroke="#5c2f14" strokeWidth="1.5" />
          <path d="M0 -28C13 -28 18 -14 10 -1L5 4H-5L-10 -1C-18 -14 -13 -28 0 -28Z" fill="#ff7369" stroke="#8a231d" strokeWidth="1.8" />
          <path d="M0 -28C6 -28 8 -14 4 -1L2 4H-2L-4 -1C-8 -14 -6 -28 0 -28Z" fill="#ffd95a" />
        </g>
      )}
      {art === 'sun' && (
        <g>
          <circle cx="0" cy="0" r="19" fill="#ffd24c" stroke="#c2780e" strokeWidth="2" />
          <circle cx="-4" cy="-5" r="11" fill="#fff099" opacity="0.55" />
        </g>
      )}
      {art === 'hill' && (
        <g>
          <path d="M-56 16Q-24 -52 0 -52Q26 -52 56 16Z" fill="#5dbd78" stroke="#22683a" strokeWidth="2" strokeLinejoin="round" />
          <path d="M-36 16Q-14 -30 6 -28Q24 -26 42 16Z" fill="#77d18f" opacity="0.45" />
        </g>
      )}
      {art === 'lantern' && (
        <g>
          <rect x="-2.5" y="-6" width="5" height="22" rx="1.5" fill="#475569" stroke="#1e293b" strokeWidth="1.4" />
          <path d="M-7 16H7" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="-8,-6 8,-6 6,-20 -6,-20" fill="#ffdf70" stroke="#92400e" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="-10,-20 10,-20 0,-27" fill="#334155" stroke="#1e293b" strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      )}
      {art === 'kite' && (
        <g>
          <path d="M0 12q-5 8 2 13t-2 9" fill="none" stroke="#e11d48" strokeWidth="2" strokeLinecap="round" />
          <polygon points="0,-18 13,-2 0,14 -13,-2" fill="#f97316" stroke="#7c2d12" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="0,-18 13,-2 0,-2" fill="#fde047" />
          <polygon points="0,-2 0,14 -13,-2" fill="#38bdf8" />
          <path d="M0 -18V14M-13 -2H13" stroke="#7c2d12" strokeWidth="1.4" />
        </g>
      )}
    </g>
  );
}

function BackdropArt({
  visual,
  horizonY,
  showGuide,
  uid,
}: {
  visual: SceneVisual;
  horizonY: number;
  showGuide: boolean;
  uid: string;
}) {
  const skyGradId = `${uid}-sky`;
  const waterGradId = `${uid}-water`;
  const hy = horizonY;

  return (
    <>
      <defs>
        <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={visual.backdrop === 'hills' ? '#bfe6ff' : '#c6ebff'} />
          <stop offset="100%" stopColor={visual.backdrop === 'hills' ? '#ffe9cd' : '#f1f9ff'} />
        </linearGradient>
        <linearGradient id={waterGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#359fd6" />
          <stop offset="100%" stopColor="#72ccf0" />
        </linearGradient>
      </defs>

      <rect width={W} height={H} fill={`url(#${skyGradId})`} />

      {/* Soft paper-cut clouds */}
      <g fill="#ffffff" opacity="0.92">
        <path d="M38 38a10 10 0 0 1 18-6a12 12 0 0 1 22 4a8 8 0 0 1 0 14H40a8 8 0 0 1-2-12Z" />
        <path d="M254 30a9 9 0 0 1 16-5a11 11 0 0 1 20 3a7 7 0 0 1 0 13h-34a7 7 0 0 1-2-11Z" />
      </g>

      {visual.backdrop === 'meadow' && (
        <>
          <circle cx="310" cy={Math.max(24, hy - 32)} r="15" fill="#ffd966" opacity="0.9" />
          <path d={`M0 ${hy + 4}Q90 ${hy - 18} 185 ${hy + 2}T360 ${hy - 4}V${H}H0Z`} fill="#9cd9a7" />
          <path d={`M0 ${hy + 26}Q110 ${hy + 10} 230 ${hy + 28}T360 ${hy + 18}V${H}H0Z`} fill="#72c580" />
          <path d={`M0 ${hy + 58}Q140 ${hy + 44} 360 ${hy + 56}V${H}H0Z`} fill="#4aa75e" />
        </>
      )}

      {visual.backdrop === 'coast' && (
        <>
          <circle cx="52" cy={Math.max(24, hy - 30)} r="14" fill="#ffd966" opacity="0.9" />
          <rect y={hy} width={W} height={H - hy} fill={`url(#${waterGradId})`} />
          <line x1="0" y1={hy} x2={W} y2={hy} stroke="#287aa8" strokeWidth="1.5" opacity="0.55" />
          <path
            d={`M20 ${hy + 18}q22-5 44 0t44 0 M210 ${hy + 26}q22-5 44 0t44 0`}
            fill="none"
            stroke="#e0f7ff"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path d={`M0 ${hy + 52}Q130 ${hy + 38} 360 ${hy + 54}V${H}H0Z`} fill="#f5dba0" />
          <path d={`M0 ${hy + 74}Q190 ${hy + 62} 360 ${hy + 72}V${H}H0Z`} fill="#5eb86e" />
        </>
      )}

      {visual.backdrop === 'hills' && (
        <>
          <path d={`M0 ${hy + 4}L56 ${hy - 22}L120 ${hy + 2}L192 ${hy - 26}L264 ${hy - 2}L320 ${hy - 20}L360 ${hy}V${H}H0Z`} fill="#95add8" />
          <path d={`M0 ${hy + 14}Q96 ${hy - 4} 195 ${hy + 16}T360 ${hy + 8}V${H}H0Z`} fill="#6dc483" />
          <path d={`M0 ${hy + 54}Q160 ${hy + 38} 360 ${hy + 52}V${H}H0Z`} fill="#459d5e" />
        </>
      )}

      {visual.backdrop === 'pathway' && (
        <>
          <path d={`M0 ${hy}Q90 ${hy - 14} 180 ${hy}T360 ${hy - 4}V${H}H0Z`} fill="#84ce91" />
          <path d={`M0 ${hy + 12}Q120 ${hy + 4} 360 ${hy + 14}V${H}H0Z`} fill="#5db670" />
          <polygon points={`180,${hy} 28,${H} 332,${H}`} fill="#f2dcb1" stroke="#cfa96e" strokeWidth="1.6" />
          {[18, 38, 64, 92].map((dy, i) => {
            const y = hy + dy;
            const half = 6 + i * 7;
            return <ellipse key={dy} cx="180" cy={y} rx={half} ry={2.4 + i * 0.8} fill="#e1c38d" />;
          })}
          {showGuide && (
            <g stroke="#4f3796" strokeWidth="1.8" strokeDasharray="5 4" opacity="0.82">
              <line x1="28" y1={H} x2="180" y2={hy} />
              <line x1="332" y1={H} x2="180" y2={hy} />
              <line x1="180" y1={H} x2="180" y2={hy} />
              <circle cx="180" cy={hy} r="5.5" fill="#fde047" stroke="#4f3796" strokeDasharray="none" />
            </g>
          )}
        </>
      )}
    </>
  );
}

const DEPTH_LABELS: Record<SceneVisual['mode'], Record<SceneDepth, string>> = {
  depth: { back: 'Back', mid: 'Middle', front: 'Front' },
  horizon: { back: 'Horizon', mid: 'Middle', front: 'Front' },
  perspective: { back: 'Far', mid: 'Mid', front: 'Near' },
  overlap: { back: 'Back', mid: 'Middle', front: 'Front' },
  size: { back: 'Back', mid: 'Middle', front: 'Front' },
};

const HORIZON_LABELS: Record<SceneHorizon, string> = {
  low: 'Low horizon',
  mid: 'Mid horizon',
  high: 'High horizon',
};

const SIZE_LABELS: Record<SceneSize, string> = {
  small: 'Small',
  medium: 'Medium',
  large: 'Large',
};

export function SceneBoard({
  visual,
  interactive,
  revealed,
}: {
  visual: SceneVisual;
  interactive: boolean;
  revealed: boolean;
}) {
  const uid = useId();
  const [elements, setElements] = useState<SceneElement[]>(() => visual.initial.map((item) => ({ ...item })));
  const [horizon, setHorizon] = useState<SceneHorizon>(visual.initialHorizon);
  const [showGuide, setShowGuide] = useState(false);

  const editableItems = elements.filter((item) => item.editable);
  const [activeId, setActiveId] = useState<string>(() => editableItems[0]?.id ?? '');

  useEffect(() => {
    setElements(visual.initial.map((item) => ({ ...item })));
    setHorizon(visual.initialHorizon);
    setShowGuide(false);
    setActiveId(visual.initial.find((item) => item.editable)?.id ?? '');
  }, [visual.sceneId, visual.initial, visual.initialHorizon]);

  const activeItems = revealed ? visual.solution : interactive ? elements : visual.initial;
  const activeHorizon = revealed
    ? visual.solutionHorizon
    : interactive
      ? horizon
      : visual.initialHorizon;

  const horizonY = HORIZON_Y[activeHorizon];
  const rendered = orderedElements(visual.mode, activeItems);
  const selectedEl = elements.find((item) => item.id === activeId) ?? editableItems[0];
  const exploring = interactive && !revealed;

  const isDirty =
    horizon !== visual.initialHorizon ||
    showGuide ||
    elements.some((item, i) => {
      const start = visual.initial[i];
      return (
        !start ||
        item.depth !== start.depth ||
        item.size !== start.size ||
        item.layer !== start.layer
      );
    });

  function updateSelected(patch: Partial<Pick<SceneElement, 'depth' | 'size'>>) {
    if (!selectedEl) return;
    setElements((prev) =>
      prev.map((item) => (item.id === selectedEl.id ? { ...item, ...patch } : item)),
    );
  }

  function setLayerPosition(front: boolean) {
    if (!selectedEl) return;
    setElements((prev) => {
      const others = [...prev].filter((item) => item.id !== selectedEl.id).sort((a, b) => a.layer - b.layer);
      const nextOrder = front ? [...others, selectedEl] : [selectedEl, ...others];
      const rank = new Map(nextOrder.map((item, idx) => [item.id, idx + 1]));
      return prev.map((item) => ({ ...item, layer: rank.get(item.id) ?? item.layer }));
    });
  }

  function handleReset() {
    setElements(visual.initial.map((item) => ({ ...item })));
    setHorizon(visual.initialHorizon);
    setShowGuide(false);
    setActiveId(visual.initial.find((item) => item.editable)?.id ?? '');
  }

  const overlapSorted = orderedElements('overlap', elements).filter((item) => item.editable);
  const isSelectedFront = Boolean(selectedEl && overlapSorted[overlapSorted.length - 1]?.id === selectedEl.id);
  const isSelectedBack = Boolean(selectedEl && overlapSorted[0]?.id === selectedEl.id);

  let statusText = '';
  if (exploring) {
    if (visual.mode === 'horizon' && !selectedEl) {
      statusText = `Horizon: ${HORIZON_LABELS[horizon]}`;
    } else if (selectedEl) {
      const parts: string[] = [];
      if (visual.mode === 'overlap') {
        parts.push(isSelectedFront ? 'In front' : 'Behind');
      } else if (visual.mode === 'size') {
        parts.push(SIZE_LABELS[selectedEl.size]);
      } else if (visual.mode === 'perspective') {
        parts.push(DEPTH_LABELS.perspective[selectedEl.depth], SIZE_LABELS[selectedEl.size]);
      } else if (visual.mode === 'horizon') {
        parts.push(HORIZON_LABELS[horizon], DEPTH_LABELS.horizon[selectedEl.depth]);
      } else {
        parts.push(DEPTH_LABELS.depth[selectedEl.depth]);
      }
      statusText = `${selectedEl.label}: ${parts.join(' · ')}`;
    }
  }

  const showDepthControls =
    visual.mode === 'depth' ||
    visual.mode === 'perspective' ||
    (visual.mode === 'horizon' && Boolean(selectedEl));
  const showSizeControls = visual.mode === 'size' || visual.mode === 'perspective';
  const showOverlapControls = visual.mode === 'overlap' && Boolean(selectedEl);
  const showHorizonControls = visual.mode === 'horizon' && Boolean(visual.horizonEditable);

  return (
    <section className="jr-scenes" aria-label="Picture composition studio">
      <svg
        className="jr-scenes-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={describeScene(visual, activeItems, activeHorizon)}
      >
        <BackdropArt
          visual={visual}
          horizonY={horizonY}
          showGuide={exploring && showGuide}
          uid={uid}
        />
        {rendered.map((item) => {
          const { x, y, scale } = getPosition(visual, item, horizonY);
          const isSelected = exploring && editableItems.length > 1 && selectedEl?.id === item.id;
          return (
            <g key={item.id} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
              {isSelected && (
                <circle
                  cx="0"
                  cy="-2"
                  r="24"
                  fill="none"
                  stroke="#4e3796"
                  strokeWidth="2.2"
                  strokeDasharray="4 3"
                />
              )}
              <CutArt art={item.art} shadow={visual.mode === 'overlap'} />
            </g>
          );
        })}
      </svg>

      {exploring && (
        <>
          <output className="jr-scenes-status">{statusText}</output>
          <div className="jr-scenes-controls">
            {editableItems.length > 1 && (
              <div className="jr-scenes-row" role="group" aria-label="Choose piece">
                {editableItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selectedEl?.id === item.id}
                    onClick={() => setActiveId(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}

            {showHorizonControls && (
              <div className="jr-scenes-row" role="group" aria-label="Horizon height">
                {(['low', 'mid', 'high'] as const).map((h) => (
                  <button
                    key={h}
                    type="button"
                    aria-pressed={horizon === h}
                    onClick={() => setHorizon(h)}
                  >
                    {HORIZON_LABELS[h]}
                  </button>
                ))}
              </div>
            )}

            {showDepthControls && selectedEl && (
              <div className="jr-scenes-row" role="group" aria-label="Layer depth">
                {(['back', 'mid', 'front'] as const).map((depth) => (
                  <button
                    key={depth}
                    type="button"
                    aria-pressed={selectedEl.depth === depth}
                    onClick={() => updateSelected({ depth })}
                  >
                    {DEPTH_LABELS[visual.mode][depth]}
                  </button>
                ))}
              </div>
            )}

            {showOverlapControls && (
              <div className="jr-scenes-row jr-scenes-pair" role="group" aria-label="Layer order">
                <button
                  type="button"
                  aria-pressed={isSelectedBack}
                  onClick={() => setLayerPosition(false)}
                >
                  Behind
                </button>
                <button
                  type="button"
                  aria-pressed={isSelectedFront}
                  onClick={() => setLayerPosition(true)}
                >
                  In front
                </button>
              </div>
            )}

            {showSizeControls && selectedEl && (
              <div className="jr-scenes-row" role="group" aria-label="Piece size">
                {(['small', 'medium', 'large'] as const).map((size) => (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={selectedEl.size === size}
                    onClick={() => updateSelected({ size })}
                  >
                    {SIZE_LABELS[size]}
                  </button>
                ))}
              </div>
            )}

            <div className="jr-scenes-actions">
              {visual.mode === 'perspective' && (
                <button
                  type="button"
                  aria-pressed={showGuide}
                  onClick={() => setShowGuide((g) => !g)}
                >
                  Guide lines
                </button>
              )}
              <button type="button" disabled={!isDirty} onClick={handleReset}>
                Reset
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
