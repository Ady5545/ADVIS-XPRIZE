import { useState } from 'react';
import {
  ROUTE_ANGLES,
  angleSymbol,
  formatTilt,
  traceAimBeam,
  traceLightRoute,
  type LightVisual,
  type MaterialKind,
  type Point,
  type SourceItemKind,
  type SurfaceKind,
  type Transmission,
} from './light.mts';
import './light.css';

export interface LightBoardProps {
  visual: LightVisual;
  interactive: boolean;
  revealed: boolean;
}

const SLOT_X = [64, 180, 296] as const;

const CLARITY_DESC: Record<Transmission, string> = {
  transparent: 'all light passes straight through (transparent)',
  translucent: 'some soft light passes through (translucent)',
  opaque: 'no light passes through (opaque)',
};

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
  const w = Math.max(58, text.length * 6.4 + 16);
  const palette = {
    neutral: { fill: '#ffffff', stroke: '#94a3b8', ink: '#1e293b' },
    good: { fill: '#15803d', stroke: '#14532d', ink: '#ffffff' },
    warn: { fill: '#b45309', stroke: '#78350f', ink: '#ffffff' },
    accent: { fill: '#1d4ed8', stroke: '#1e3a8a', ink: '#ffffff' },
  }[tone];
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none">
      <rect
        x={-w / 2}
        y="-10"
        width={w}
        height="20"
        rx="10"
        fill={palette.fill}
        stroke={palette.stroke}
        strokeWidth="1.6"
      />
      <text y="3.8" textAnchor="middle" fontSize="10.2" fontWeight="800" fill={palette.ink}>
        {text}
      </text>
    </g>
  );
}

function TorchSprite({
  x,
  y,
  angleDeg = 0,
  lit = true,
}: {
  x: number;
  y: number;
  angleDeg?: number;
  lit?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angleDeg})`}>
      <rect x="-24" y="-8" width="24" height="16" rx="4" fill="#3b5588" stroke="#1e293b" strokeWidth="1.8" />
      <path d="M0 -8L10 -13V13L0 8Z" fill="#6082c4" stroke="#1e293b" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="9" y="-12" width="5" height="24" rx="2" fill={lit ? '#fde047' : '#cbd5e1'} stroke="#1e293b" strokeWidth="1.6" />
      <rect x="-15" y="-11" width="8" height="4.5" rx="1.5" fill={lit ? '#f97316' : '#94a3b8'} />
    </g>
  );
}

function StarTarget({
  x,
  y,
  lit,
  evidence,
}: {
  x: number;
  y: number;
  lit: boolean;
  evidence?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y})`} data-evidence={evidence ? 'true' : undefined}>
      {lit && <circle r="19" fill="#fef08a" opacity=".75" className="jr-light-pulse" />}
      <path
        d="M0 -13L3.8 -4.4L13 -3.3L6.2 3L8 12.2L0 7.7L-8 12.2L-6.2 3L-13 -3.3L-3.8 -4.4Z"
        fill={lit ? '#facc15' : '#e2e8f0'}
        stroke={lit ? '#b45309' : '#64748b'}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </g>
  );
}

function MirrorBar({
  x,
  y,
  angleDeg,
  label,
  locked = false,
}: {
  x: number;
  y: number;
  angleDeg: number;
  label?: string;
  locked?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g transform={`rotate(${angleDeg})`}>
        <rect
          x="-4"
          y="-25"
          width="8"
          height="50"
          rx="3"
          fill="#bae6fd"
          stroke={locked ? '#475569' : '#0f172a'}
          strokeWidth="2"
        />
        <path d="M-1 -19V19" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
      </g>
      <circle r="4" fill={locked ? '#64748b' : '#f59e0b'} stroke="#0f172a" strokeWidth="1.6" />
      {label && (
        <text y={y<100?-30:36} textAnchor="middle" fontSize="14" fontWeight="800" fill="#f8fafc" stroke="#0f172a" strokeWidth="3" paintOrder="stroke">
          {label}
        </text>
      )}
    </g>
  );
}

function SourceArt({ id, glowing = false }: { id: SourceItemKind; glowing?: boolean }) {
  switch (id) {
    case 'torch':
      return (
        <g>
          {glowing && <circle cx="14" cy="0" r="17" fill="#fde047" opacity=".45" />}
          <TorchSprite x={0} y={0} lit={glowing} />
        </g>
      );
    case 'mirror':
      return (
        <g>
          <rect x="-12" y="-14" width="24" height="28" rx="6" fill="#38bdf8" stroke="#1e293b" strokeWidth="2" />
          <rect x="-9" y="-11" width="18" height="22" rx="4" fill="#e0f2fe" />
          <path d="M-5 -6L5 -10M-5 2L6 -2" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case 'wood-block':
      return (
        <g stroke="#713f12" strokeWidth="2" strokeLinejoin="round">
          <rect x="-15" y="-10" width="30" height="20" rx="3" fill="#d99b52" />
          <path d="M-11 -4Q0 -7 11 -3M-11 4Q2 1 11 5" fill="none" stroke="#a16207" strokeWidth="1.5" />
        </g>
      );
    case 'firefly':
      return (
        <g>
          {glowing && <circle cx="6" cy="4" r="16" fill="#fef08a" opacity=".55" />}
          <ellipse cx="-6" cy="-6" rx="8" ry="4" transform="rotate(-25 -6 -6)" fill="#e0f2fe" stroke="#475569" strokeWidth="1.4" />
          <ellipse cx="-2" cy="2" rx="10" ry="6" fill="#334155" stroke="#0f172a" strokeWidth="1.6" />
          <circle cx="8" cy="3" r="6" fill={glowing ? '#fde047' : '#fef08a'} stroke="#854d0e" strokeWidth="1.6" />
          <circle cx="-11" cy="0" r="4.5" fill="#1e293b" />
        </g>
      );
    case 'paper-book':
      return (
        <g stroke="#4c1d95" strokeWidth="1.8" strokeLinejoin="round">
          <path d="M-16 -10Q-8 -13 0 -8Q8 -13 16 -10V10Q8 7 0 12Q-8 7 -16 10Z" fill="#fef3c7" />
          <path d="M0 -8V12M-11 -3H-4M4 -3H11M-11 3H-4M4 3H11" stroke="#6d28d9" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      );
    case 'shiny-spoon':
      return (
        <g stroke="#334155" strokeWidth="1.8" strokeLinecap="round">
          <ellipse cx="-9" cy="0" rx="8" ry="5.5" fill="#cbd5e1" />
          <path d="M-1 0H16" stroke="#64748b" strokeWidth="4.2" />
          <path d="M-11 -2Q-9 -4 -5 -2" fill="none" stroke="#ffffff" strokeWidth="1.6" />
        </g>
      );
    case 'sun':
      return (
        <g>
          {glowing && <circle r="19" fill="#fde047" opacity=".45" />}
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              d="M0 -13V-17"
              stroke="#d97706"
              strokeWidth="2.5"
              strokeLinecap="round"
              transform={`rotate(${i * 45})`}
            />
          ))}
          <circle r="10" fill="#facc15" stroke="#b45309" strokeWidth="2" />
        </g>
      );
    case 'moon':
      return (
        <path
          d="M6 -12A12 12 0 1 0 12 8A9 9 0 1 1 6 -12Z"
          fill="#fef9c3"
          stroke="#64748b"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      );
    case 'cloud':
      return (
        <path
          d="M-12 8H12A6 6 0 0 0 13 -3A8 8 0 0 0 -3 -7A7 7 0 0 0 -13 -1A5 5 0 0 0 -12 8Z"
          fill="#f1f5f9"
          stroke="#64748b"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      );
  }
}

function MaterialSheet({
  id,
  clarity,
  inHolder = false,
}: {
  id: MaterialKind;
  clarity: Transmission;
  inHolder?: boolean;
}) {
  const h = inHolder ? 84 : 26;
  const w = inHolder ? 12 : 34;
  const fill =
    clarity === 'transparent'
      ? '#bae6fd'
      : clarity === 'translucent'
        ? '#fef3c7'
        : id === 'metal-plate'
          ? '#94a3b8'
          : '#c88d55';
  const stroke =
    clarity === 'transparent' ? '#0284c7' : clarity === 'translucent' ? '#d97706' : '#573619';
  return (
    <g>
      <rect
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        rx="3"
        fill={fill}
        fillOpacity={clarity === 'transparent' ? 0.52 : clarity === 'translucent' ? 0.88 : 1}
        stroke={stroke}
        strokeWidth="2"
      />
      {clarity === 'transparent' && (
        <path
          d={inHolder ? 'M-3 -24L3 -14M-3 10L3 20' : 'M-10 -6L-2 6M2 -6L10 6'}
          stroke="#ffffff"
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
      {clarity === 'translucent' && (
        <path
          d={inHolder ? 'M-2 -26V26' : 'M-10 0H10'}
          stroke="#f59e0b"
          strokeWidth="1.8"
          strokeDasharray="3 4"
        />
      )}
    </g>
  );
}

function SurfacePad({ surface, x, y, w = 96 }: { surface: SurfaceKind; x: number; y: number; w?: number }) {
  const cfg = {
    mirror: { fill: '#bae6fd', stroke: '#0f172a', stripe: '#ffffff' },
    paper: { fill: '#fef9c3', stroke: '#a16207', stripe: '#fde047' },
    felt: { fill: '#1e293b', stroke: '#0f172a', stripe: '#475569' },
  }[surface];
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y="-5" width={w} height="12" rx="4" fill={cfg.fill} stroke={cfg.stroke} strokeWidth="2" />
      <path d={`M${-w / 2 + 10} -1H${w / 2 - 10}`} stroke={cfg.stripe} strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

function SourcesLab({
  visual,
  interactive,
  revealed,
  testedSlot,
  onSelect,
  onReset,
}: {
  visual: Extract<LightVisual, { mode: 'sources' }>;
  interactive: boolean;
  revealed: boolean;
  testedSlot: 0 | 1 | 2 | null;
  onSelect: (slot: 0 | 1 | 2) => void;
  onReset: () => void;
}) {
  const activeSlot = revealed ? visual.targetIndex : interactive ? testedSlot : null;
  const activeItem = activeSlot !== null ? visual.items[activeSlot] : null;
  const svgLabel = activeItem
    ? `Tested ${activeItem.label} in the dark box: ${
        activeItem.emitsLight ? 'it glows and makes its own light' : 'it stays dark without another light'
      }.`
    : `Light bench with a dark test box and three items: ${visual.items.map((item) => item.label).join(', ')}.`;

  return (
    <>
      <svg className="jr-light-svg" viewBox="0 0 360 205" role="img" aria-label={svgLabel}>
        <rect width="360" height="205" rx="16" fill="#eef6ff" />
        <rect
          x="104"
          y="12"
          width="152"
          height="84"
          rx="14"
          fill={activeItem?.emitsLight ? '#1e3a5f' : '#0f172a'}
          stroke="#334155"
          strokeWidth="2.4"
        />
        <text x="180" y="27" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#cbd5e1">
          Dark test box
        </text>

        {activeItem ? (
          <g data-evidence={revealed ? 'true' : undefined}>
            {activeItem.emitsLight ? (
              <circle cx="180" cy="56" r="24" fill="#fde047" opacity=".35" className="jr-light-pulse" />
            ) : (
              <circle cx="180" cy="56" r="22" fill="#020617" opacity=".55" />
            )}
            <g transform="translate(180 56)" opacity={activeItem.emitsLight ? 1 : 0.35}>
              <SourceArt id={activeItem.id} glowing={activeItem.emitsLight} />
            </g>
            <PillTag
              x={180}
              y={88}
              text={activeItem.emitsLight ? 'Makes light' : 'Stays dark'}
              tone={activeItem.emitsLight ? 'good' : 'warn'}
            />
          </g>
        ) : (
          <text x="180" y="58" textAnchor="middle" fontSize="11" fontWeight="700" fill="#94a3b8">
            No room light inside
          </text>
        )}

        <rect x="14" y="108" width="332" height="84" rx="12" fill="#fffbeb" stroke="#fcd34d" strokeWidth="2" />
        {visual.items.map((item, idx) => {
          const x = SLOT_X[idx];
          const isActive = activeSlot === idx;
          return (
            <g
              key={item.id}
              data-evidence={revealed && idx === visual.targetIndex ? 'true' : undefined}
              className={interactive && !revealed ? 'jr-light-hotspot' : undefined}
              onClick={interactive && !revealed ? () => onSelect(idx as 0 | 1 | 2) : undefined}
            >
              <rect
                x={x - 42}
                y="118"
                width="84"
                height="64"
                rx="10"
                fill={isActive ? '#fef08a' : '#ffffff'}
                stroke={isActive ? '#1d4ed8' : '#cbd5e1'}
                strokeWidth={isActive ? 2.4 : 1.6}
              />
              <g transform={`translate(${x} 144)`}>
                <SourceArt id={item.id} glowing={item.id === 'torch' || item.id === 'sun'} />
              </g>
              <text x={x} y="174" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1e293b">
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>

      {interactive && !revealed && (
        <>
          <output className="jr-light-status">
            {activeItem
              ? `${activeItem.label}: ${
                  activeItem.emitsLight ? 'glows on its own in the dark!' : 'stays dark without another light.'
                }`
              : 'Tap an item to test it inside the dark box.'}
          </output>
          <div className="jr-light-controls" role="group" aria-label="Test items">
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
            <button type="button" disabled={testedSlot === null} onClick={onReset}>
              Reset
            </button>
          </div>
        </>
      )}
    </>
  );
}

function MaterialsLab({
  visual,
  interactive,
  revealed,
  testedSlot,
  onSelect,
  onReset,
}: {
  visual: Extract<LightVisual, { mode: 'materials' }>;
  interactive: boolean;
  revealed: boolean;
  testedSlot: 0 | 1 | 2 | null;
  onSelect: (slot: 0 | 1 | 2) => void;
  onReset: () => void;
}) {
  const activeSlot = revealed ? visual.targetIndex : interactive ? testedSlot : null;
  const activeItem = activeSlot !== null ? visual.items[activeSlot] : null;
  const svgLabel = activeItem
    ? `Tested ${activeItem.label} in the torch beam: ${CLARITY_DESC[activeItem.clarity]}.`
    : `Torch aimed at an empty holder and a white screen, with three sheets below: ${visual.items
        .map((item) => item.label)
        .join(', ')}.`;

  return (
    <>
      <svg className="jr-light-svg" viewBox="0 0 360 205" role="img" aria-label={svgLabel}>
        <rect width="360" height="205" rx="16" fill="#eef6ff" />
        <rect x="14" y="14" width="332" height="114" rx="12" fill="#0f172a" stroke="#334155" strokeWidth="2" />

        {/* Screen on right */}
        <rect x="290" y="26" width="14" height="90" rx="4" fill="#ffffff" stroke="#94a3b8" strokeWidth="2" />
        <text x="318" y="74" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#cbd5e1">
          Screen
        </text>

        {/* Incoming beam when testing */}
        {activeItem && (
          <g data-evidence={revealed ? 'true' : undefined}>
            <polygon points="74,61 174,50 174,92 74,81" fill="#fde047" opacity=".78" />
            <line x1="74" y1="71" x2="174" y2="71" stroke="#f59e0b" strokeWidth="2.5" className="jr-light-ray" />

            {activeItem.clarity === 'transparent' && (
              <>
                <polygon points="186,50 290,38 290,104 186,92" fill="#fde047" opacity=".78" />
                <line x1="186" y1="71" x2="290" y2="71" stroke="#f59e0b" strokeWidth="2.5" className="jr-light-ray" />
                <ellipse cx="297" cy="71" rx="5" ry="28" fill="#fde047" />
              </>
            )}
            {activeItem.clarity === 'translucent' && (
              <>
                <polygon points="186,50 290,32 290,110 186,92" fill="#fef08a" opacity=".32" />
                <ellipse cx="297" cy="71" rx="5" ry="28" fill="#fef08a" opacity=".55" />
              </>
            )}
            {activeItem.clarity === 'opaque' && (
              <rect x="186" y="42" width="102" height="58" fill="#020617" opacity=".55" />
            )}
          </g>
        )}

        {/* Holder */}
        {activeItem ? (
          <g transform="translate(180 71)">
            <MaterialSheet id={activeItem.id} clarity={activeItem.clarity} inHolder />
          </g>
        ) : (
          <rect
            x="174"
            y="29"
            width="12"
            height="84"
            rx="3"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
        )}

        <TorchSprite x={60} y={71} lit={Boolean(activeItem)} />

        {activeItem && (
          <PillTag
            x={180}
            y={26}
            text={
              activeItem.clarity === 'transparent'
                ? 'All light passes'
                : activeItem.clarity === 'translucent'
                  ? 'Soft glow passes'
                  : 'Light blocked'
            }
            tone={activeItem.clarity === 'transparent' ? 'good' : activeItem.clarity === 'translucent' ? 'accent' : 'warn'}
          />
        )}

        {/* Three material cards */}
        {visual.items.map((item, idx) => {
          const x = SLOT_X[idx];
          const isActive = activeSlot === idx;
          return (
            <g
              key={item.id}
              data-evidence={revealed && idx === visual.targetIndex ? 'true' : undefined}
              className={interactive && !revealed ? 'jr-light-hotspot' : undefined}
              onClick={interactive && !revealed ? () => onSelect(idx as 0 | 1 | 2) : undefined}
            >
              <rect
                x={x - 46}
                y="138"
                width="92"
                height="56"
                rx="10"
                fill={isActive ? '#fef08a' : '#ffffff'}
                stroke={isActive ? '#1d4ed8' : '#cbd5e1'}
                strokeWidth={isActive ? 2.4 : 1.6}
              />
              <g transform={`translate(${x} 160)`}>
                <MaterialSheet id={item.id} clarity={item.clarity} />
              </g>
              <text x={x} y="186" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#1e293b">
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>

      {interactive && !revealed && (
        <>
          <output className="jr-light-status">
            {activeItem
              ? `${activeItem.label}: ${CLARITY_DESC[activeItem.clarity]}.`
              : 'Tap a sheet to place it in the torch beam.'}
          </output>
          <div className="jr-light-controls" role="group" aria-label="Material sheets">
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
            <button type="button" disabled={testedSlot === null} onClick={onReset}>
              Reset
            </button>
          </div>
        </>
      )}
    </>
  );
}

function ReflectLab({
  visual,
  interactive,
  revealed,
  testedPreset,
  onSelect,
  onReset,
}: {
  visual: Extract<LightVisual, { mode: 'reflect' }>;
  interactive: boolean;
  revealed: boolean;
  testedPreset: number | null;
  onSelect: (index: number) => void;
  onReset: () => void;
}) {
  const activeIdx = revealed ? visual.targetPreset : interactive ? testedPreset : null;
  const active = activeIdx !== null ? visual.presets[activeIdx] : null;
  const preview = visual.presets[visual.targetPreset];
  const hasMultipleSurfaces = visual.presets.some((p) => p.surface !== 'mirror');

  const displaySurface: SurfaceKind | null = active ? active.surface : hasMultipleSurfaces ? null : preview.surface;
  const deg = active ? active.incomingDeg : preview.incomingDeg;
  const rad = (deg * Math.PI) / 180;
  const hitX = 180;
  const hitY = 148;
  const torchX = hitX + Math.sin(rad) * 102;
  const torchY = hitY - Math.cos(rad) * 102;
  const torchAngle = 90 + deg;
  const reflectX = hitX - Math.sin(rad) * 102;
  const reflectY = hitY - Math.cos(rad) * 102;

  const spots: readonly { label: string; x: number; y: number }[] = [
    { label: 'Spot A', x: 303, y: 161 },
    { label: 'Spot B', x: 252, y: 76 },
    { label: 'Spot C', x: 180, y: 42 },
  ];

  const svgLabel = active
    ? active.surface === 'mirror'
      ? `Beam at ${Math.abs(active.incomingDeg)}° hits the flat mirror and bounces cleanly${
          active.incomingDeg === 0 ? ' straight back up' : visual.showSpots && active.incomingDeg === -45 ? ' to Spot B' : ' at an equal angle'
        }.`
      : active.surface === 'paper'
        ? 'Beam hits rough paper and scatters in many directions.'
        : 'Beam hits black felt and is absorbed.'
    : `Light reflection bench with torch off.${
        visual.showSpots ? ' Spots A, B and C are marked.' : interactive ? ' Choose a test button to shine the beam.' : ''
      }`;

  return (
    <>
      <svg className="jr-light-svg" viewBox="0 0 360 205" role="img" aria-label={svgLabel}>
        <rect width="360" height="205" rx="16" fill="#0f172a" />
        <rect x="14" y="154" width="332" height="38" rx="10" fill="#1e293b" />

        {/* Normal reference line */}
        <line x1={hitX} y1="32" x2={hitX} y2={hitY} stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 4" />

        {/* Candidate spots in Step 3 */}
        {visual.showSpots &&
          spots.map((spot) => {
            const hitSpotB = Boolean(active && active.surface === 'mirror' && active.incomingDeg === -45 && spot.label === 'Spot B');
            return (
              <g key={spot.label} transform={`translate(${spot.x} ${spot.y})`}>
                <circle
                  r="11"
                  fill={hitSpotB ? '#fde047' : '#334155'}
                  stroke={hitSpotB ? '#f59e0b' : '#94a3b8'}
                  strokeWidth="2"
                />
                <text
                  y={spot.y > 160 ? 20 : -15}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="800"
                  fill={hitSpotB ? '#fde047' : '#e2e8f0'}
                >
                  {spot.label}
                </text>
              </g>
            );
          })}

        {/* Pad */}
        {displaySurface ? (
          <SurfacePad surface={displaySurface} x={hitX} y={hitY} />
        ) : (
          <rect
            x={hitX - 48}
            y={hitY - 5}
            width="96"
            height="12"
            rx="4"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
        )}

        {/* Active beams */}
        {active && (
          <g data-evidence={revealed ? 'true' : undefined}>
            <line x1={torchX} y1={torchY} x2={hitX} y2={hitY} stroke="#fde047" strokeWidth="7" strokeOpacity=".35" />
            <line x1={torchX} y1={torchY} x2={hitX} y2={hitY} stroke="#facc15" strokeWidth="3" className="jr-light-ray" />

            {active.surface === 'mirror' && (
              <>
                <line x1={hitX} y1={hitY} x2={reflectX} y2={reflectY} stroke="#fde047" strokeWidth="7" strokeOpacity=".35" />
                <line
                  x1={hitX}
                  y1={hitY}
                  x2={reflectX}
                  y2={reflectY}
                  stroke="#facc15"
                  strokeWidth="3"
                  className="jr-light-ray"
                />
                <circle cx={reflectX} cy={reflectY} r="5" fill="#fef08a" />
                <PillTag
                  x={180}
                  y={178}
                  text={
                    active.incomingDeg === 0
                      ? 'Bounces straight back'
                      : visual.showSpots && active.incomingDeg === -45
                        ? 'Hits Spot B (45° = 45°)'
                        : 'Sharp equal-angle bounce'
                  }
                  tone="good"
                />
              </>
            )}

            {active.surface === 'paper' && (
              <>
                {[-55, -25, 5, 35, 65].map((a) => {
                  const ar = (a * Math.PI) / 180;
                  return (
                    <line
                      key={a}
                      x1={hitX}
                      y1={hitY}
                      x2={hitX + Math.sin(ar) * 44}
                      y2={hitY - Math.cos(ar) * 44}
                      stroke="#fef08a"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                      opacity=".8"
                    />
                  );
                })}
                <PillTag x={180} y={178} text="Scatters everywhere" tone="accent" />
              </>
            )}

            {active.surface === 'felt' && <PillTag x={180} y={178} text="Light absorbed" tone="warn" />}
          </g>
        )}

        <TorchSprite x={torchX} y={torchY} angleDeg={torchAngle} lit={Boolean(active)} />
      </svg>

      {interactive && !revealed && (
        <>
          <output className="jr-light-status">
            {active
              ? active.surface === 'mirror'
                ? `${active.label}: sharp beam bounces at ${Math.abs(active.incomingDeg)}°!`
                : active.surface === 'paper'
                  ? 'Rough paper: light scatters in many directions.'
                  : 'Black felt: dark surface absorbs the beam.'
              : 'Choose a test button to shine the torch.'}
          </output>
          <div className="jr-light-controls" role="group" aria-label="Reflection tests">
            {visual.presets.map((preset, idx) => (
              <button
                key={preset.label}
                type="button"
                aria-pressed={testedPreset === idx}
                onClick={() => onSelect(idx)}
              >
                {preset.label}
              </button>
            ))}
            <button type="button" disabled={testedPreset === null} onClick={onReset}>
              Reset
            </button>
          </div>
        </>
      )}
    </>
  );
}

function AimLab({
  visual,
  interactive,
  revealed,
  tilt,
  onTilt,
}: {
  visual: Extract<LightVisual, { mode: 'aim' }>;
  interactive: boolean;
  revealed: boolean;
  tilt: number;
  onTilt: (next: number) => void;
}) {
  const activeTilt = revealed ? visual.solutionTilt : interactive ? tilt : visual.startTilt;
  const pivot: Point = { x: 176, y: 108 };
  const beam = traceAimBeam(pivot, activeTilt, visual.target);

  const svgLabel =
    !interactive && !revealed
      ? `Torch shining at a mirror tilted ${formatTilt(activeTilt)} with a star target.`
      : `Mirror tilted ${formatTilt(activeTilt)}: reflected beam ${
          beam.hit ? 'hits the star target' : 'misses the star target'
        }.`;

  return (
    <>
      <svg className="jr-light-svg" viewBox="0 0 360 205" role="img" aria-label={svgLabel}>
        <rect width="360" height="205" rx="16" fill="#0f172a" />
        <rect x="14" y="14" width="332" height="177" rx="12" fill="none" stroke="#334155" strokeWidth="1.5" />

        {/* Incoming horizontal ray */}
        <line x1="46" y1={pivot.y} x2={pivot.x} y2={pivot.y} stroke="#fde047" strokeWidth="7" strokeOpacity=".35" />
        <line x1="46" y1={pivot.y} x2={pivot.x} y2={pivot.y} stroke="#facc15" strokeWidth="3" className="jr-light-ray" />

        {/* Reflected ray */}
        <g data-evidence={revealed ? 'true' : undefined}>
          <line
            x1={pivot.x}
            y1={pivot.y}
            x2={beam.end.x}
            y2={beam.end.y}
            stroke={beam.hit ? '#fde047' : '#fbbf24'}
            strokeWidth="7"
            strokeOpacity=".35"
          />
          <line
            x1={pivot.x}
            y1={pivot.y}
            x2={beam.end.x}
            y2={beam.end.y}
            stroke="#facc15"
            strokeWidth="3"
            className="jr-light-ray"
          />
        </g>

        <TorchSprite x={36} y={pivot.y} lit />
        <StarTarget x={visual.target.x} y={visual.target.y} lit={beam.hit} evidence={revealed} />
        <MirrorBar x={pivot.x} y={pivot.y} angleDeg={activeTilt} />

        <PillTag
          x={62}
          y={32}
          text={`Tilt ${formatTilt(activeTilt)}`}
          tone={beam.hit ? 'good' : 'neutral'}
        />
      </svg>

      {interactive && !revealed && (
        <>
          <output className="jr-light-status">
            {`Mirror tilt: ${formatTilt(activeTilt)} — ${beam.hit ? 'hits the star!' : 'keep aiming for the star.'}`}
          </output>
          <div className="jr-light-controls" role="group" aria-label="Mirror tilt controls">
            <button
              type="button"
              disabled={activeTilt <= visual.minTilt}
              onClick={() => onTilt(Math.max(visual.minTilt, activeTilt - visual.stepDeg))}
            >
              Turn −
            </button>
            <button type="button" disabled={activeTilt === visual.startTilt} onClick={() => onTilt(visual.startTilt)}>
              Reset
            </button>
            <button
              type="button"
              disabled={activeTilt >= visual.maxTilt}
              onClick={() => onTilt(Math.min(visual.maxTilt, activeTilt + visual.stepDeg))}
            >
              Turn +
            </button>
          </div>
        </>
      )}
    </>
  );
}

function nextRouteAngle(current: number): number {
  const idx = ROUTE_ANGLES.indexOf(current as (typeof ROUTE_ANGLES)[number]);
  return ROUTE_ANGLES[(idx + 1) % ROUTE_ANGLES.length];
}

function RouteLab({
  visual,
  interactive,
  revealed,
  angles,
  onAngles,
}: {
  visual: Extract<LightVisual, { mode: 'route' }>;
  interactive: boolean;
  revealed: boolean;
  angles: readonly [number, number];
  onAngles: (next: readonly [number, number]) => void;
}) {
  const activeAngles = revealed ? visual.solutionAngles : interactive ? angles : visual.startAngles;
  const route = traceLightRoute(visual, activeAngles);
  const pointsAttr = route.points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const isDefault =
    activeAngles[0] === visual.startAngles[0] && activeAngles[1] === visual.startAngles[1];

  const svgLabel =
    !interactive && !revealed
      ? `Two-mirror course with Mirror 1 at ${angleSymbol(activeAngles[0])}, Mirror 2 at ${angleSymbol(
          activeAngles[1],
        )}, a barrier wall and a star target.`
      : `Two-mirror course: Mirror 1 ${angleSymbol(activeAngles[0])}, Mirror 2 ${angleSymbol(activeAngles[1])}. Beam ${
          route.hit ? 'reaches the star target' : 'is stopped before the star'
        }.`;

  return (
    <>
      <svg className="jr-light-svg" viewBox="0 0 360 205" role="img" aria-label={svgLabel}>
        <rect width="360" height="205" rx="16" fill="#0f172a" />
        <rect x="14" y="14" width="332" height="177" rx="12" fill="none" stroke="#334155" strokeWidth="1.5" />

        {/* Barrier walls */}
        {visual.walls.map((w, idx) => (
          <line
            key={idx}
            x1={w.x1}
            y1={w.y1}
            x2={w.x2}
            y2={w.y2}
            stroke="#fb923c"
            strokeWidth="10"
            strokeLinecap="round"
          />
        ))}

        {/* Light path */}
        <g data-evidence={revealed ? 'true' : undefined}>
          <polyline
            points={pointsAttr}
            fill="none"
            stroke="#fde047"
            strokeWidth="7"
            strokeOpacity=".35"
            strokeLinejoin="round"
          />
          <polyline
            points={pointsAttr}
            fill="none"
            stroke="#facc15"
            strokeWidth="3"
            strokeLinejoin="round"
            className="jr-light-ray"
          />
        </g>

        <TorchSprite x={visual.torch.x} y={visual.torch.y} lit />
        <StarTarget x={visual.target.x} y={visual.target.y} lit={route.hit} evidence={revealed} />
        <MirrorBar
          x={visual.mirror1.x}
          y={visual.mirror1.y}
          angleDeg={activeAngles[0]}
          label={`M1 (${angleSymbol(activeAngles[0])})`}
          locked={visual.lockMirror1}
        />
        <MirrorBar
          x={visual.mirror2.x}
          y={visual.mirror2.y}
          angleDeg={activeAngles[1]}
          label={`M2 (${angleSymbol(activeAngles[1])})`}
          locked={visual.lockMirror2}
        />
      </svg>

      {interactive && !revealed && (
        <>
          <output className="jr-light-status">
            {`Mirror 1: ${angleSymbol(activeAngles[0])} · Mirror 2: ${angleSymbol(activeAngles[1])} — ${
              route.hit ? 'star lit!' : 'beam blocked.'
            }`}
          </output>
          <div className="jr-light-controls" role="group" aria-label="Two-mirror controls">
            {!visual.lockMirror1 && (
              <button
                type="button"
                onClick={() => onAngles([nextRouteAngle(activeAngles[0]), activeAngles[1]])}
              >
                {`Turn M1 (${angleSymbol(activeAngles[0])})`}
              </button>
            )}
            {!visual.lockMirror2 && (
              <button
                type="button"
                onClick={() => onAngles([activeAngles[0], nextRouteAngle(activeAngles[1])])}
              >
                {`Turn M2 (${angleSymbol(activeAngles[1])})`}
              </button>
            )}
            <button type="button" disabled={isDefault} onClick={() => onAngles(visual.startAngles)}>
              Reset
            </button>
          </div>
        </>
      )}
    </>
  );
}

export function LightBoard({ visual, interactive, revealed }: LightBoardProps) {
  const [testedSlot, setTestedSlot] = useState<0 | 1 | 2 | null>(null);
  const [testedPreset, setTestedPreset] = useState<number | null>(null);
  const [aimTilt, setAimTilt] = useState<number | undefined>(undefined);
  const [routeAngles, setRouteAngles] = useState<readonly [number, number] | undefined>(undefined);

  return (
    <section
      className="jr-light"
      aria-label="Light investigation"
      data-mode={visual.mode}
      data-revealed={revealed ? 'true' : undefined}
    >
      {visual.mode === 'sources' && (
        <SourcesLab
          visual={visual}
          interactive={interactive}
          revealed={revealed}
          testedSlot={testedSlot}
          onSelect={setTestedSlot}
          onReset={() => setTestedSlot(null)}
        />
      )}
      {visual.mode === 'materials' && (
        <MaterialsLab
          visual={visual}
          interactive={interactive}
          revealed={revealed}
          testedSlot={testedSlot}
          onSelect={setTestedSlot}
          onReset={() => setTestedSlot(null)}
        />
      )}
      {visual.mode === 'reflect' && (
        <ReflectLab
          visual={visual}
          interactive={interactive}
          revealed={revealed}
          testedPreset={testedPreset}
          onSelect={setTestedPreset}
          onReset={() => setTestedPreset(null)}
        />
      )}
      {visual.mode === 'aim' && (
        <AimLab
          visual={visual}
          interactive={interactive}
          revealed={revealed}
          tilt={aimTilt ?? visual.startTilt}
          onTilt={setAimTilt}
        />
      )}
      {visual.mode === 'route' && (
        <RouteLab
          visual={visual}
          interactive={interactive}
          revealed={revealed}
          angles={routeAngles ?? visual.startAngles}
          onAngles={setRouteAngles}
        />
      )}
    </section>
  );
}
