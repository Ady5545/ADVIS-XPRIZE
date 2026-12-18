import React, { useId, useState } from 'react';
import type { ExploreScene, ExploreVisual } from './explore.mts';
import './explore.css';

export interface ExploreBoardProps {
  visual: ExploreVisual;
  interactive: boolean;
  revealed: boolean;
}

type ControlDef = {
  label: string;
  frame: number;
  disableWhenActive?: boolean;
};

const SCENE_CONTROLS: Record<ExploreScene, readonly ControlDef[]> = {
  coast: [
    { label: 'Check Land A', frame: 1 },
    { label: 'Check Land B', frame: 2 },
    { label: 'Reset map', frame: 0, disableWhenActive: true },
  ],
  waters: [
    { label: 'Trace Water A', frame: 1 },
    { label: 'Trace Water B', frame: 2 },
    { label: 'Reset map', frame: 0, disableWhenActive: true },
  ],
  relief: [
    { label: 'Measure Peak A', frame: 1 },
    { label: 'Measure Feature B', frame: 2 },
    { label: 'Measure Lowland C', frame: 3 },
  ],
  fulcrum: [
    { label: 'Push left', frame: 2 },
    { label: 'Level', frame: 0 },
    { label: 'Push right', frame: 1 },
  ],
  leverage: [
    { label: 'Near rock', frame: 0 },
    { label: 'In middle', frame: 1 },
    { label: 'Far from rock', frame: 2 },
  ],
  ramp: [
    { label: 'Compare both', frame: 0 },
    { label: 'Short steep ramp', frame: 1 },
    { label: 'Long gentle ramp', frame: 2 },
  ],
};

function getCaption(scene: ExploreScene, frame: number, revealed: boolean): string {
  switch (scene) {
    case 'coast':
      if (revealed) return 'Island: Land B has water all the way around on every side';
      return [
        'Coastal map with Land A connected to the mainland and Land B out in the sea',
        'Land A has water on three sides and joins the mainland on one side',
        'Land B has water all the way around on every side',
      ][frame] ?? '';
    case 'waters':
      if (revealed) return 'Lake: Water B sits in a hollow surrounded by land on all sides';
      return [
        'Hills with flowing Water A and enclosed Water B',
        'Water A flows downhill in a channel from the hills to the sea',
        'Water B sits still in a hollow with green land on all sides',
      ][frame] ?? '';
    case 'relief':
      if (revealed) return 'Plateau: Feature B is high land with steep sides and a flat top';
      return [
        'Landforms showing Peak A, Feature B, and Lowland C',
        'Peak A rises high with steep slopes to a sharp point',
        'Feature B rises high above the plain with a wide, flat top',
        'Lowland C lies low and flat beside the stream',
      ][frame] ?? '';
    case 'fulcrum':
      if (revealed) return 'Fulcrum: the triangular turning point under the lever beam';
      return [
        'Lever beam resting level on a triangular turning block',
        'Pushing down on the right tilts the beam around the turning block and lifts the load',
        'Pushing down on the left tilts the beam the other way around the turning block',
      ][frame] ?? '';
    case 'leverage':
      if (revealed) return 'Fulcrum close to the rock gives a longer handle arm and needs the smallest push';
      return [
        'Turning block placed near the heavy rock: long handle side, small push lifts it',
        'Turning block in the middle between rock and handle',
        'Turning block placed far from the rock: short handle side, hard push needed',
      ][frame] ?? '';
    case 'ramp':
      if (revealed) return 'Long gentle ramp spreads the climb over more distance for a smaller push';
      return [
        'Short steep ramp and long gentle ramp reaching the same platform height',
        'Short steep ramp climbs quickly and needs a large push',
        'Long gentle ramp climbs gradually and needs a small push',
      ][frame] ?? '';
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
  tone?: 'neutral' | 'focus' | 'answer';
}) {
  const width = Math.max(56, text.length * 7.2 + 18);
  const fill = tone === 'answer' ? '#1e5b3a' : tone === 'focus' ? '#1a4f70' : '#fffdf6';
  const stroke = tone === 'answer' ? '#133d26' : tone === 'focus' ? '#0f364e' : '#6f8ea4';
  const textFill = tone === 'neutral' ? '#1d3152' : '#ffffff';
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none">
      <rect
        x={-width / 2}
        y={-12}
        width={width}
        height={24}
        rx={12}
        fill={fill}
        stroke={stroke}
        strokeWidth="1.8"
      />
      <text
        y="4.5"
        textAnchor="middle"
        fill={textFill}
        fontSize="11.5"
        fontWeight="800"
        fontFamily="system-ui, sans-serif"
      >
        {text}
      </text>
    </g>
  );
}

interface SceneProps {
  frame: number;
  interactive: boolean;
  revealed: boolean;
  onSelect: (frame: number) => void;
  gradId: string;
}

function CoastScene({ frame, interactive, revealed, onSelect, gradId }: SceneProps) {
  const canTap = interactive && !revealed;
  return (
    <>
      <defs>
        <linearGradient id={`${gradId}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#89d6f8" />
          <stop offset="100%" stopColor="#489dce" />
        </linearGradient>
      </defs>
      <rect width="400" height="225" fill={`url(#${gradId}-sea)`} />
      {/* Gentle ocean ripples */}
      <path
        d="M170 36h42M242 28h36M325 48h46M196 184h54M298 198h62M138 202h38"
        stroke="#c9f1ff"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity=".68"
      />

      {/* Mainland + Peninsula (Land A) */}
      <g
        className={canTap ? 'jr-explore-hotspot' : undefined}
        onClick={canTap ? () => onSelect(1) : undefined}
      >
        {/* Sandy shore */}
        <path
          d="M0 0H116C125 32 104 54 106 72C138 69 182 70 207 91C222 104 221 130 201 143C176 158 134 152 105 153C101 178 121 200 112 225H0Z"
          fill="#f7df9d"
          stroke="#c9a55d"
          strokeWidth="2"
        />
        {/* Green land */}
        <path
          d="M0 0H104C112 31 93 56 96 79C128 77 174 79 197 97C210 107 209 125 194 135C170 148 127 142 94 144C89 172 109 197 100 225H0Z"
          fill="#6ec276"
          stroke="#3c824c"
          strokeWidth="2"
        />
        {/* Subtle terrain contour */}
        <path
          d="M18 32Q54 22 76 46T62 110T46 188"
          fill="none"
          stroke="#55a662"
          strokeWidth="3"
          strokeLinecap="round"
          opacity=".6"
        />
        {/* Trees on mainland & peninsula */}
        <circle cx="48" cy="78" r="11" fill="#469658" />
        <circle cx="62" cy="86" r="9" fill="#52ab64" />
        <circle cx="154" cy="108" r="8" fill="#469658" />
        {frame === 1 && (
          <>
            <path
              d="M107 72C140 68 184 69 208 91C223 105 222 131 202 144C176 160 135 152 105 154"
              fill="none"
              stroke="#ffe066"
              strokeWidth="4.5"
              strokeDasharray="8 5"
              strokeLinecap="round"
            />
            <path
              d="M78 112H112M103 105L113 112L103 119"
              fill="none"
              stroke="#145634"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <PillTag x={156} y={50} text="Water on 3 sides" tone="focus" />
          </>
        )}
        <PillTag x={52} y={40} text="Mainland" />
        <PillTag x={158} y={120} text="Land A" />
      </g>

      {/* Island (Land B) */}
      <g
        className={canTap ? 'jr-explore-hotspot' : undefined}
        onClick={canTap ? () => onSelect(2) : undefined}
      >
        <ellipse cx="308" cy="116" rx="60" ry="44" fill="#f7df9d" stroke="#c9a55d" strokeWidth="2" />
        <ellipse cx="308" cy="115" rx="49" ry="34" fill="#6ec276" stroke="#3c824c" strokeWidth="2" />
        <path
          d="M284 114Q308 92 332 114"
          fill="#55a662"
          stroke="#3c824c"
          strokeWidth="1.8"
        />
        <circle cx="324" cy="100" r="8" fill="#469658" />
        <circle cx="292" cy="104" r="7" fill="#52ab64" />
        {frame === 2 && (
          <>
            <ellipse
              cx="308"
              cy="116"
              rx="69"
              ry="53"
              fill="none"
              stroke="#ffe066"
              strokeWidth="4.5"
              strokeDasharray="8 5"
            />
            <PillTag
              x={308}
              y={42}
              text={revealed ? 'Island · Water all around' : 'Water on all sides'}
              tone={revealed ? 'answer' : 'focus'}
            />
          </>
        )}
        <PillTag x={308} y={136} text="Land B" />
      </g>
    </>
  );
}

function WatersScene({ frame, interactive, revealed, onSelect, gradId }: SceneProps) {
  const canTap = interactive && !revealed;
  return (
    <>
      <defs>
        <linearGradient id={`${gradId}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cceeff" />
          <stop offset="45%" stopColor="#eef9ff" />
        </linearGradient>
      </defs>
      <rect width="400" height="225" fill={`url(#${gradId}-sky)`} />
      {/* Rolling green landscape */}
      <path d="M0 44Q130 34 250 44T400 50V225H0Z" fill="#9ed88c" />
      <path d="M0 105Q110 82 220 112T400 102V225H0Z" fill="#82cb7c" />
      {/* Highland peaks on upper left */}
      <path d="M0 78L42 18L84 64L118 28L162 84H0Z" fill="#7796ab" stroke="#4c6b80" strokeWidth="2" strokeLinejoin="round" />
      <path d="M31 33L42 18L53 33L45 30L40 35Z M108 39L118 28L128 40L120 38Z" fill="#f7fcff" />
      {/* Sea on right coast */}
      <path d="M342 74C328 112 346 154 334 225H400V74Z" fill="#f3da9b" />
      <path d="M352 74C339 112 356 154 344 225H400V74Z" fill="#469cd0" />

      {/* Water A: Flowing River */}
      <g
        className={canTap ? 'jr-explore-hotspot' : undefined}
        onClick={canTap ? () => onSelect(1) : undefined}
      >
        <path
          d="M58 64C92 86 138 78 150 110C162 142 126 160 184 176C236 190 290 162 356 174"
          fill="none"
          stroke="#e8d49b"
          strokeWidth="23"
          strokeLinecap="round"
        />
        <path
          d="M58 64C92 86 138 78 150 110C162 142 126 160 184 176C236 190 290 162 356 174"
          fill="none"
          stroke="#469cd0"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          d="M66 68C96 86 134 80 146 108C158 138 130 158 184 174C236 188 290 162 350 172"
          fill="none"
          stroke="#a9e6ff"
          strokeWidth="3"
          strokeDasharray="10 12"
          strokeLinecap="round"
        />
        {frame === 1 && (
          <>
            <path
              d="M58 64C92 86 138 78 150 110C162 142 126 160 184 176C236 190 290 162 356 174"
              fill="none"
              stroke="#ffe066"
              strokeWidth="4"
              strokeDasharray="7 6"
              strokeLinecap="round"
            />
            <path
              d="M326 163L342 172L328 183"
              fill="none"
              stroke="#ffe066"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <PillTag x={152} y={142} text="Flows downhill to sea" tone="focus" />
          </>
        )}
        <PillTag x={118} y={194} text="Water A" />
      </g>

      {/* Water B: Enclosed Lake */}
      <g
        className={canTap ? 'jr-explore-hotspot' : undefined}
        onClick={canTap ? () => onSelect(2) : undefined}
      >
        <ellipse cx="268" cy="96" rx="54" ry="30" fill="#e8d49b" stroke="#629a5d" strokeWidth="1.5" />
        <ellipse cx="268" cy="96" rx="46" ry="23" fill="#469cd0" stroke="#2c739f" strokeWidth="1.8" />
        <path d="M244 92h26M262 103h28" stroke="#b5ecff" strokeWidth="2.5" strokeLinecap="round" />
        {frame === 2 && (
          <>
            <ellipse
              cx="268"
              cy="96"
              rx="61"
              ry="37"
              fill="none"
              stroke="#ffe066"
              strokeWidth="4.5"
              strokeDasharray="8 5"
            />
            <PillTag
              x={268}
              y={44}
              text={revealed ? 'Lake · Surrounded by land' : 'Land all around'}
              tone={revealed ? 'answer' : 'focus'}
            />
          </>
        )}
        <PillTag x={268} y={128} text="Water B" />
      </g>
    </>
  );
}

function ReliefScene({ frame, interactive, revealed, onSelect, gradId }: SceneProps) {
  const canTap = interactive && !revealed;
  return (
    <>
      <defs>
        <linearGradient id={`${gradId}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c9ecff" />
          <stop offset="100%" stopColor="#fff7df" />
        </linearGradient>
      </defs>
      <rect width="400" height="225" fill={`url(#${gradId}-sky)`} />
      <circle cx="356" cy="36" r="18" fill="#ffd25d" stroke="#df9726" strokeWidth="2" />

      {/* Peak A: Mountain */}
      <g
        className={canTap ? 'jr-explore-hotspot' : undefined}
        onClick={canTap ? () => onSelect(1) : undefined}
      >
        <path d="M10 176L76 34L142 176Z" fill="#7c98ad" stroke="#466378" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M76 34L142 176H76Z" fill="#637f95" />
        <path d="M55 78L76 34L97 78L86 70L76 80L66 70Z" fill="#f7fcff" />
        {frame === 1 && (
          <>
            <path d="M22 176V34M16 34H76" stroke="#1a4f70" strokeWidth="2.5" strokeDasharray="5 4" />
            <PillTag x={76} y={20} text="High + pointed peak" tone="focus" />
          </>
        )}
        <PillTag x={76} y={142} text="Peak A" />
      </g>

      {/* Feature B: Plateau */}
      <g
        className={canTap ? 'jr-explore-hotspot' : undefined}
        onClick={canTap ? () => onSelect(2) : undefined}
      >
        <path d="M140 176L168 74H256L284 176Z" fill="#d39060" stroke="#854f2d" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M156 122H268M149 148H275" stroke="#b36f42" strokeWidth="3" />
        <path d="M167 74H257L262 86H162Z" fill="#6fc477" stroke="#3c824c" strokeWidth="2" strokeLinejoin="round" />
        {frame === 2 && (
          <>
            <path d="M168 65H256" stroke="#1a4f70" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M168 60V70M256 60V70M146 176V74" stroke="#1a4f70" strokeWidth="2.5" strokeDasharray="4 4" />
            <PillTag
              x={212}
              y={38}
              text={revealed ? 'Plateau · High flat top' : 'High + flat top'}
              tone={revealed ? 'answer' : 'focus'}
            />
          </>
        )}
        <PillTag x={212} y={120} text="Feature B" />
      </g>

      {/* Lowland C: Plain */}
      <g
        className={canTap ? 'jr-explore-hotspot' : undefined}
        onClick={canTap ? () => onSelect(3) : undefined}
      >
        <path d="M276 154H400V176H276Z" fill="#8ad27d" stroke="#3c824c" strokeWidth="2" />
        <path d="M332 154C344 162 350 168 364 176H384C370 167 362 160 350 154Z" fill="#4aa4d8" />
        {frame === 3 && (
          <>
            <path d="M286 146H390" stroke="#1a4f70" strokeWidth="3.5" strokeLinecap="round" />
            <PillTag x={338} y={124} text="Low + flat ground" tone="focus" />
          </>
        )}
        <PillTag x={338} y={166} text="Lowland C" />
      </g>

      {/* Subsurface soil cutaway */}
      <rect x="0" y="176" width="400" height="49" fill="#a87449" />
      <rect x="0" y="196" width="400" height="29" fill="#835634" />
      <path d="M0 176H400" stroke="#623d22" strokeWidth="2.5" />
    </>
  );
}

function FulcrumScene({ frame, interactive, revealed, onSelect, gradId }: SceneProps) {
  const canTap = interactive && !revealed;
  const angle = frame === 1 ? 13 : frame === 2 ? -13 : 0;

  return (
    <>
      <defs>
        <linearGradient id={`${gradId}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e5f3fc" />
          <stop offset="100%" stopColor="#f8f4e8" />
        </linearGradient>
      </defs>
      <rect width="400" height="225" fill={`url(#${gradId}-wall)`} />
      {/* Bench floor */}
      <rect x="0" y="178" width="400" height="47" fill="#e5d3b3" />
      <path d="M0 178H400" stroke="#b39a72" strokeWidth="2.5" />

      {/* Rotating lever beam + load + handle */}
      <g transform={`translate(200 132) rotate(${angle})`} className="jr-explore-beam">
        <rect x="-140" y="-8" width="280" height="16" rx="6" fill="#d99a54" stroke="#7d4f23" strokeWidth="2.4" />
        {/* Wooden crate load */}
        <g
          className={canTap ? 'jr-explore-hotspot' : undefined}
          onClick={canTap ? () => onSelect(2) : undefined}
        >
          <rect x="-124" y="-50" width="44" height="42" rx="5" fill="#c97b49" stroke="#6c3d1e" strokeWidth="2.4" />
          <path d="M-124 -50L-80 -8M-80 -50L-124 -8" stroke="#8c502b" strokeWidth="2" opacity=".55" />
          <text x="-102" y="-25" textAnchor="middle" fill="#fffdf6" fontSize="11" fontWeight="800" fontFamily="system-ui, sans-serif">
            Load
          </text>
        </g>
        {/* Push pad on right */}
        <g
          className={canTap ? 'jr-explore-hotspot' : undefined}
          onClick={canTap ? () => onSelect(1) : undefined}
        >
          <rect x="84" y="-16" width="40" height="8" rx="4" fill="#467da3" stroke="#244d6b" strokeWidth="2" />
          <text x="104" y="-24" textAnchor="middle" fill="#1d3152" fontSize="11" fontWeight="800" fontFamily="system-ui, sans-serif">
            Push
          </text>
        </g>
      </g>

      {/* Turning point triangle (fulcrum) */}
      <path
        d="M174 178L200 132L226 178Z"
        fill="#4f7494"
        stroke="#27435c"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <rect x="166" y="172" width="68" height="8" rx="3" fill="#35516a" />
      <circle
        cx="200"
        cy="132"
        r={revealed ? 9 : 6}
        fill={revealed ? '#ffcf54' : '#ffffff'}
        stroke={revealed ? '#9b5c0a' : '#27435c'}
        strokeWidth="2.5"
      />

      {/* Tilt arrows */}
      {frame === 1 && (
        <>
          <path d="M326 122V156M319 147L326 158L333 147" fill="none" stroke="#1e6b48" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M68 124V90M61 99L68 88L75 99" fill="none" stroke="#1a4f70" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {frame === 2 && (
        <>
          <path d="M68 112V146M61 137L68 148L75 137" fill="none" stroke="#1e6b48" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M326 132V98M319 107L326 96L333 107" fill="none" stroke="#1a4f70" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {revealed && <PillTag x={200} y={199} text="Fulcrum · Turning point" tone="answer" />}
    </>
  );
}

function LeverageScene({ frame, interactive, revealed, onSelect, gradId }: SceneProps) {
  const canTap = interactive && !revealed;
  const showMetrics = interactive || revealed;
  const positions = [132, 195, 258] as const;
  const fx = positions[frame] ?? 195;
  const angle = frame === 0 ? 10 : frame === 2 ? -7 : 0;
  const effortText = frame === 0 ? 'Small push' : frame === 1 ? 'Medium push' : 'Hard push';
  const effortColor = frame === 0 ? '#23764b' : frame === 1 ? '#b06a14' : '#b23b3b';

  return (
    <>
      <defs>
        <linearGradient id={`${gradId}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e5f3fc" />
          <stop offset="100%" stopColor="#f8f4e8" />
        </linearGradient>
      </defs>
      <rect width="400" height="225" fill={`url(#${gradId}-wall)`} />
      <rect x="0" y="178" width="400" height="47" fill="#e5d3b3" />
      <path d="M0 178H400" stroke="#b39a72" strokeWidth="2.5" />

      {/* Three selectable fulcrum floor markers */}
      {positions.map((pos, idx) => (
        <g
          key={pos}
          className={canTap ? 'jr-explore-hotspot' : undefined}
          onClick={canTap ? () => onSelect(idx) : undefined}
        >
          <circle
            cx={pos}
            cy={186}
            r={9}
            fill={frame === idx ? '#20566e' : '#ffffff'}
            stroke="#3a5d78"
            strokeWidth="2"
          />
          <text
            x={pos}
            y={189.5}
            textAnchor="middle"
            fill={frame === idx ? '#ffffff' : '#29465c'}
            fontSize="10"
            fontWeight="800"
            fontFamily="system-ui, sans-serif"
          >
            {idx + 1}
          </text>
        </g>
      ))}

      {/* Beam spanning x = 60..324, pivoting around (fx, 134) */}
      <g transform={`translate(${fx} 134) rotate(${angle})`} className="jr-explore-beam">
        <rect
          x={60 - fx}
          y="-8"
          width={264}
          height="16"
          rx="6"
          fill="#d99a54"
          stroke="#7d4f23"
          strokeWidth="2.4"
        />
        {/* Heavy rock load at x = 84 */}
        <path
          d={`M${62 - fx} -8Q${66 - fx} -44 ${86 - fx} -45Q${108 - fx} -44 ${112 - fx} -8Z`}
          fill="#768799"
          stroke="#3e4d5c"
          strokeWidth="2.4"
        />
        <text
          x={87 - fx}
          y="-18"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="10.5"
          fontWeight="800"
          fontFamily="system-ui, sans-serif"
        >
          Rock
        </text>
        {/* Handle grip at right end */}
        <rect
          x={292 - fx}
          y="-13"
          width="30"
          height="6"
          rx="3"
          fill="#467da3"
        />
      </g>

      {/* Movable triangular fulcrum */}
      <path
        d={`M${fx - 22} 178L${fx} 134L${fx + 22} 178Z`}
        fill="#4f7494"
        stroke="#27435c"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <circle cx={fx} cy="134" r="5.5" fill="#ffffff" stroke="#27435c" strokeWidth="2.2" />

      {/* Handle push arrow & effort indicator (concealed in unrevealed classroom projection) */}
      {showMetrics ? (
        <>
          <path
            d="M342 108V146M334 136L342 148L350 136"
            fill="none"
            stroke={effortColor}
            strokeWidth={frame === 0 ? 3 : frame === 1 ? 4.5 : 6.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <PillTag
            x={336}
            y={76}
            text={effortText}
            tone={frame === 0 && revealed ? 'answer' : 'focus'}
          />
          <path
            d={`M${fx + 8} 198H322`}
            stroke="#245c7a"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="5 4"
          />
        </>
      ) : (
        <PillTag x={336} y={76} text="Push here" />
      )}

      {revealed && <PillTag x={195} y={206} text="Longer handle arm → smaller push" tone="answer" />}
    </>
  );
}

function RampScene({ frame, interactive, revealed, onSelect, gradId }: SceneProps) {
  const canTap = interactive && !revealed;
  const topOpacity = frame === 2 ? 0.42 : 1;
  const bottomOpacity = frame === 1 ? 0.42 : 1;

  return (
    <>
      <defs>
        <linearGradient id={`${gradId}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e5f3fc" />
          <stop offset="100%" stopColor="#f8f4e8" />
        </linearGradient>
      </defs>
      <rect width="400" height="225" fill={`url(#${gradId}-wall)`} />

      {/* Top lane: Short steep ramp (rise = 56, run = 80 -> 35 deg) */}
      <g
        opacity={topOpacity}
        className={canTap ? 'jr-explore-hotspot' : undefined}
        onClick={canTap ? () => onSelect(1) : undefined}
      >
        <path d="M24 104H382" stroke="#b59d76" strokeWidth="2.5" />
        <rect x="294" y="48" width="80" height="56" rx="4" fill="#c9b496" stroke="#7d6447" strokeWidth="2.2" />
        <path d="M214 104L294 48V104Z" fill="#d9a164" stroke="#7d4f23" strokeWidth="2.2" strokeLinejoin="round" />
        {/* Crate on steep slope */}
        <g transform="translate(254 76) rotate(-35)">
          <rect x="-15" y="-26" width="30" height="26" rx="4" fill="#c97b49" stroke="#6c3d1e" strokeWidth="2.2" />
        </g>
        <PillTag x={110} y={76} text="Short steep ramp" tone={frame === 1 ? 'focus' : 'neutral'} />
        {frame === 1 && (
          <>
            <path d="M210 92L234 75M222 74L235 74L231 86" fill="none" stroke="#b23b3b" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <PillTag x={110} y={44} text="Large push" tone="focus" />
          </>
        )}
      </g>

      {/* Bottom lane: Long gentle ramp (rise = 56, run = 206 -> 15.2 deg) */}
      <g
        opacity={bottomOpacity}
        className={canTap ? 'jr-explore-hotspot' : undefined}
        onClick={canTap ? () => onSelect(2) : undefined}
      >
        <path d="M24 204H382" stroke="#b59d76" strokeWidth="2.5" />
        <rect x="294" y="148" width="80" height="56" rx="4" fill="#c9b496" stroke="#7d6447" strokeWidth="2.2" />
        <path d="M88 204L294 148V204Z" fill="#73b888" stroke="#2c6b45" strokeWidth="2.2" strokeLinejoin="round" />
        {/* Crate on gentle slope */}
        <g transform="translate(191 176) rotate(-15.2)">
          <rect x="-15" y="-26" width="30" height="26" rx="4" fill="#c97b49" stroke="#6c3d1e" strokeWidth="2.2" />
        </g>
        <PillTag x={110} y={142} text="Long gentle ramp" tone={frame === 2 ? (revealed ? 'answer' : 'focus') : 'neutral'} />
        {frame === 2 && (
          <>
            <path d="M136 184L164 176M153 172L166 176L157 185" fill="none" stroke="#23764b" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <PillTag
              x={218}
              y={132}
              text={revealed ? 'Long gentle slope → smaller push' : 'Small push'}
              tone={revealed ? 'answer' : 'focus'}
            />
          </>
        )}
      </g>

      {/* Equal height reference */}
      <path d="M384 48V104M384 148V204" stroke="#3c607b" strokeWidth="2" strokeDasharray="3 3" />
    </>
  );
}

const SCENES: Record<ExploreScene, React.ComponentType<SceneProps>> = {
  coast: CoastScene,
  waters: WatersScene,
  relief: ReliefScene,
  fulcrum: FulcrumScene,
  leverage: LeverageScene,
  ramp: RampScene,
};

export function ExploreBoard({ visual, interactive, revealed }: ExploreBoardProps) {
  const { scene, start, result } = visual;
  const sceneKey = `${scene}:${start}`;
  const [state, setState] = useState({ key: sceneKey, position: start });
  const position = state.key === sceneKey ? state.position : start;
  const gradId = useId();

  function selectFrame(nextFrame: number) {
    setState({ key: sceneKey, position: nextFrame });
  }

  const frame = revealed ? result : position;
  const caption = getCaption(scene, frame, revealed);
  const Scene = SCENES[scene];
  const controls = SCENE_CONTROLS[scene];

  return (
    <div className="jr-explore" data-scene={scene} data-revealed={revealed ? 'true' : undefined}>
      <svg role="img" aria-label={caption} viewBox="0 0 400 225">
        <Scene
          frame={frame}
          interactive={interactive}
          revealed={revealed}
          onSelect={selectFrame}
          gradId={gradId}
        />
      </svg>

      {interactive && !revealed && (
        <>
          <div className="jr-explore-status" role="status">
            {caption}
          </div>
          <div className="jr-explore-controls" role="group" aria-label="Explore controls">
            {controls.map(control => {
              const active = frame === control.frame;
              return (
                <button
                  key={control.label}
                  type="button"
                  aria-pressed={control.disableWhenActive ? undefined : active}
                  disabled={control.disableWhenActive && active}
                  onClick={() => selectFrame(control.frame)}
                >
                  {control.label}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
