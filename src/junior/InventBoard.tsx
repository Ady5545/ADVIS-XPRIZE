import React, { useId, useState } from 'react';
import type { InventVisual, InventWorkshop } from './invent.mts';
import './invent.css';

type OptionDef = { id: number; label: string };

const WORKSHOP_OPTIONS: Record<InventWorkshop, readonly (readonly OptionDef[])[]> = {
  tower: [
    [
      { id: 0, label: 'Narrow base' },
      { id: 1, label: 'Wide base' },
    ],
    [
      { id: 0, label: 'Left edge' },
      { id: 1, label: 'Centre' },
      { id: 2, label: 'Right edge' },
    ],
    [
      { id: 0, label: 'Small, Medium, Big' },
      { id: 1, label: 'Medium, Small, Big' },
      { id: 2, label: 'Big, Medium, Small' },
    ],
  ],
  bridge: [
    [
      { id: 0, label: 'Open span' },
      { id: 1, label: 'Add middle post' },
    ],
    [
      { id: 0, label: 'Flat strip' },
      { id: 1, label: 'Curved arch' },
    ],
    [
      { id: 0, label: 'Left bank' },
      { id: 1, label: 'Middle of river' },
      { id: 2, label: 'Right bank' },
    ],
  ],
  brace: [
    [
      { id: 0, label: 'Triangle frame' },
      { id: 1, label: 'Square frame' },
    ],
    [
      { id: 0, label: 'No brace' },
      { id: 1, label: 'Diagonal brace' },
    ],
    [
      { id: 0, label: 'Open frame' },
      { id: 1, label: 'Flat middle bar' },
      { id: 2, label: 'Corner-to-corner brace' },
    ],
  ],
  gears: [[], [], []],
  circuit: [
    [
      { id: 0, label: 'Wire open' },
      { id: 1, label: 'Connect wire' },
    ],
    [
      { id: 0, label: 'Open switch' },
      { id: 1, label: 'Close switch' },
    ],
    [
      { id: 0, label: 'Wooden stick' },
      { id: 1, label: 'Plastic ruler' },
      { id: 2, label: 'Copper strip' },
    ],
  ],
};

const TEST_LABEL: Partial<Record<InventWorkshop, string>> = {
  tower: 'Test tower',
  bridge: 'Send cart',
  brace: 'Push side',
};

function getCaption(
  workshop: InventWorkshop,
  stageIndex: 0 | 1 | 2,
  option: number,
  tested: boolean,
  revealed: boolean,
  interactive: boolean,
): string {
  if (!interactive && !revealed) {
    return {
      tower: 'Tower blocks ready on the bench',
      bridge: 'Bridge span with cart ready at the left bank',
      brace: 'Pin-jointed frame ready for a side push',
      gears: 'Meshed gears ready on the board',
      circuit: 'Circuit parts ready on the board',
    }[workshop];
  }
  if (workshop === 'tower') {
    if (stageIndex === 0) {
      if (revealed) return 'Wide bottom: the broad base keeps the tower steady';
      if (!tested) return (option === 1 ? 'Wide base' : 'Narrow base') + ' placed on the bench. Tap Test tower.';
      return option === 1
        ? 'Wide base tested: stands steady on the bench!'
        : 'Narrow base tested: the stack wobbles and tips!';
    }
    if (stageIndex === 1) {
      if (revealed) return 'Top block in the centre: balanced directly over the base';
      const spot = ['Left edge', 'Centre', 'Right edge'][option] ?? 'Left edge';
      if (!tested) return spot + ' chosen for the top block. Tap Test tower.';
      return option === 1
        ? 'Centre tested: the top block balances steady!'
        : spot + ' tested: the overhanging block tips off!';
    }
    if (revealed) return 'Big, Medium, Small: wider blocks below support every layer';
    const order = ['Small, Medium, Big', 'Medium, Small, Big', 'Big, Medium, Small'][option] ?? '';
    if (!tested) return order + ' stacked on the bench. Tap Test tower.';
    return option === 2
      ? 'Big, Medium, Small tested: rock-steady pyramid!'
      : order + ' tested: top-heavy blocks wobble and tip!';
  }
  if (workshop === 'bridge') {
    if (stageIndex === 0) {
      if (revealed) return 'Middle post added: the cart crosses the bridge safely';
      if (!tested) return (option === 1 ? 'Middle post added.' : 'Open span ready.') + ' Tap Send cart.';
      return option === 1
        ? 'Middle post tested: deck stays firm and cart crosses safely!'
        : 'Open span tested: the long plank sags in the middle!';
    }
    if (stageIndex === 1) {
      if (revealed) return 'Curved arch under the span: carries the cart smoothly across';
      if (!tested) return (option === 1 ? 'Curved arch under deck.' : 'Flat thin strip.') + ' Tap Send cart.';
      return option === 1
        ? 'Curved arch tested: holds firm and cart crosses!'
        : 'Flat strip tested: bends down under the cart!';
    }
    if (revealed) return 'Post in the middle of the river: both halves stay short and strong';
    const pos = ['Post near left bank', 'Post in middle of river', 'Post near right bank'][option] ?? '';
    if (!tested) return pos + '. Tap Send cart.';
    return option === 1
      ? 'Middle post tested: both spans stay flat and cart crosses!'
      : pos + ' tested: the wide open half still sags!';
  }
  if (workshop === 'brace') {
    if (stageIndex === 0) {
      if (revealed) return 'Triangle frame: holds upright without leaning';
      if (!tested) return (option === 0 ? 'Triangle frame' : 'Square frame') + ' ready. Tap Push side.';
      return option === 0
        ? 'Triangle frame tested: holds firm under sideways push!'
        : 'Square frame tested: corners fold and lean sideways!';
    }
    if (stageIndex === 1) {
      if (revealed) return 'Diagonal brace divides the square into two rigid triangles';
      if (!tested) return (option === 1 ? 'Diagonal brace added to square gate.' : 'Square gate with no brace.') + ' Tap Push side.';
      return option === 1
        ? 'Diagonal brace tested: two triangles lock the gate upright!'
        : 'Unbraced gate tested: frame leans sideways!';
    }
    if (revealed) return 'Corner-to-corner brace creates triangles and stops leaning';
    const bar = ['Open rectangle frame', 'Flat middle bar', 'Corner-to-corner brace'][option] ?? '';
    if (!tested) return bar + ' ready. Tap Push side.';
    return option === 2
      ? 'Corner-to-corner brace tested: triangles hold the frame rigid!'
      : bar + ' tested: rectangles still lean sideways!';
  }
  if (workshop === 'gears') {
    if (stageIndex === 0) {
      if (revealed) return 'Gear A turns clockwise and pushes Gear B anti-clockwise';
      return option === 0
        ? 'Two meshed gears A and B at start. Tap Turn A.'
        : 'Turn ' + option + ': Gear A turns clockwise and Gear B turns anti-clockwise.';
    }
    if (stageIndex === 1) {
      if (revealed) return 'Gear A clockwise turns B anti-clockwise and C clockwise';
      return option === 0
        ? 'Three meshed gears A, B, and C at start. Tap Turn A.'
        : 'Turn ' + option + ': A clockwise, B anti-clockwise, C clockwise.';
    }
    if (revealed) return 'One full turn of the 6-tooth gear turns the 12-tooth gear half a turn';
    if (option === 0) return '6-tooth gear meshed with 12-tooth gear at start. Tap Turn 1 full turn.';
    return option === 1
      ? '1 turn of 6-tooth gear moves 12-tooth gear half a turn.'
      : '2 turns of 6-tooth gear move 12-tooth gear 1 full turn.';
  }
  if (stageIndex === 0) {
    if (revealed) return 'Closed wire loop lights the bulb';
    return option === 1
      ? 'Return wire connected: closed loop lights the bulb!'
      : 'Return wire open: break in the path keeps the bulb off.';
  }
  if (stageIndex === 1) {
    if (revealed) return 'Closed switch completes the loop and lights the bulb';
    return option === 1
      ? 'Switch closed: electricity flows around the loop and lights the bulb!'
      : 'Switch open: air gap breaks the circuit.';
  }
  if (revealed) return 'Copper strip conducts electricity to complete the loop';
  if (option === 3) return 'Circuit with an open test gap. Pick a material to place inside.';
  if (option === 2) return 'Copper strip placed in gap: bulb lights up!';
  return (option === 0 ? 'Wooden stick' : 'Plastic ruler') + ' placed in gap: bulb stays off.';
}

function PillBadge({
  x,
  y,
  text,
  tone = 'neutral',
}: {
  x: number;
  y: number;
  text: string;
  tone?: 'neutral' | 'ok' | 'warn';
}) {
  const w = Math.max(76, text.length * 7.1 + 18);
  const fill = tone === 'ok' ? '#175c47' : tone === 'warn' ? '#9e3824' : '#ffffff';
  const stroke = tone === 'ok' ? '#0d3b2d' : tone === 'warn' ? '#6b2214' : '#4a6b8c';
  const textFill = tone === 'neutral' ? '#1d3557' : '#ffffff';
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none">
      <rect x={-w / 2} y={-12} width={w} height={24} rx={12} fill={fill} stroke={stroke} strokeWidth="2" />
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
  stageIndex: 0 | 1 | 2;
  option: number;
  tested: boolean;
  revealed: boolean;
  interactive: boolean;
  onSelect: (opt: number) => void;
  uid: string;
}

function TowerScene({ stageIndex, option, tested, revealed, interactive, onSelect, uid }: SceneProps) {
  const canTap = interactive && !revealed;
  const steady =
    (stageIndex === 0 && option === 1) ||
    (stageIndex === 1 && option === 1) ||
    (stageIndex === 2 && option === 2);

  type BlockSpec = { w: number; h: number; fill: string; stroke: string; dx?: number };
  let blocks: BlockSpec[] = [];
  if (stageIndex === 0) {
    blocks = [
      option === 1
        ? { w: 136, h: 32, fill: '#4cc38a', stroke: '#1f704a' }
        : { w: 34, h: 32, fill: '#f38c52', stroke: '#9b481b' },
      { w: 94, h: 30, fill: '#56b4e9', stroke: '#225e85' },
      { w: 58, h: 28, fill: '#ffd15c', stroke: '#9f6d13' },
    ];
  } else if (stageIndex === 1) {
    const dx = option === 0 ? -44 : option === 2 ? 44 : 0;
    blocks = [
      { w: 146, h: 32, fill: '#4cc38a', stroke: '#1f704a' },
      { w: 102, h: 30, fill: '#56b4e9', stroke: '#225e85' },
      { w: 58, h: 28, fill: '#ffd15c', stroke: '#9f6d13', dx },
    ];
  } else {
    const palette = {
      S: { w: 46, h: 28, fill: '#ffd15c', stroke: '#9f6d13' },
      M: { w: 88, h: 30, fill: '#56b4e9', stroke: '#225e85' },
      B: { w: 136, h: 32, fill: '#4cc38a', stroke: '#1f704a' },
    };
    const orders = [
      [palette.S, palette.M, palette.B],
      [palette.M, palette.S, palette.B],
      [palette.B, palette.M, palette.S],
    ];
    blocks = orders[option] ?? orders[0];
  }

  // Compute y positions from bottom (y = 184) upward
  let curY = 184;
  const placed = blocks.map(b => {
    curY -= b.h;
    return { ...b, y: curY, cx: 200 + (b.dx ?? 0) };
  });

  // Tilt pivot when tested & unstable
  let tiltFull = 0;
  let pivotX = 200;
  let pivotY = 184;
  let tiltTopOnly = false;
  if (tested && !steady) {
    if (stageIndex === 0) {
      tiltFull = 15;
      pivotX = 217;
      pivotY = 184;
    } else if (stageIndex === 1) {
      tiltTopOnly = true;
      tiltFull = option === 0 ? -18 : 18;
      pivotX = option === 0 ? 152 : 248;
      pivotY = 122;
    } else if (stageIndex === 2) {
      if (option === 0) {
        tiltFull = 15;
        pivotX = 223;
        pivotY = 184;
      } else {
        tiltTopOnly = true;
        tiltFull = -14;
        pivotX = 178;
        pivotY = 154;
      }
    }
  }

  const renderBlock = (b: (typeof placed)[number], i: number) => (
    <g key={i}>
      <rect
        x={b.cx - b.w / 2}
        y={b.y}
        width={b.w}
        height={b.h}
        rx="6"
        fill={b.fill}
        stroke={b.stroke}
        strokeWidth="2.5"
      />
      <line
        x1={b.cx - b.w / 2 + 8}
        y1={b.y + 6}
        x2={b.cx + b.w / 2 - 8}
        y2={b.y + 6}
        stroke="#ffffff"
        strokeOpacity=".45"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </g>
  );

  return (
    <>
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e6f5ff" />
          <stop offset="100%" stopColor="#fff8e8" />
        </linearGradient>
      </defs>
      <rect width="400" height="225" fill={`url(#${uid}-bg)`} />
      <rect x="0" y="184" width="400" height="41" fill="#e2c89f" />
      <path d="M0 184H400" stroke="#9e7b49" strokeWidth="3" />

      <g
        className={canTap ? 'jr-invent-hotspot jr-invent-anim' : 'jr-invent-anim'}
        onClick={canTap ? () => onSelect((option + 1) % (stageIndex === 0 ? 2 : 3)) : undefined}
        transform={!tiltTopOnly && tiltFull ? `rotate(${tiltFull} ${pivotX} ${pivotY})` : undefined}
      >
        {tiltTopOnly ? (
          <>
            {placed.slice(0, -1).map(renderBlock)}
            <g
              className="jr-invent-anim"
              transform={tiltFull ? `rotate(${tiltFull} ${pivotX} ${pivotY})` : undefined}
            >
              {renderBlock(placed[placed.length - 1], placed.length - 1)}
            </g>
          </>
        ) : (
          placed.map(renderBlock)
        )}
      </g>

      {tested && steady && <PillBadge x={200} y={40} text="Steady!" tone="ok" />}
      {tested && !steady && <PillBadge x={200} y={40} text="Tips over!" tone="warn" />}
    </>
  );
}

function BridgeScene({ stageIndex, option, tested, revealed, interactive, onSelect, uid }: SceneProps) {
  const canTap = interactive && !revealed;
  const holds = option === 1;
  const sags = tested && !holds;

  // Compute deck path and cart position
  let deckPath = 'M78 124H322';
  let cartX = 114;
  let cartY = 124;
  let cartRot = 0;

  if (tested && holds) {
    cartX = 336;
    cartY = 124;
  } else if (sags) {
    if (stageIndex === 2 && option === 0) {
      // Pier at x=114, right span 114..312 sags
      deckPath = 'M78 124H114Q213 156 312 124H322';
      cartX = 213;
      cartY = 140;
      cartRot = 6;
    } else if (stageIndex === 2 && option === 2) {
      // Pier at x=286, left span 88..286 sags
      deckPath = 'M78 124H88Q187 156 286 124H322';
      cartX = 187;
      cartY = 140;
      cartRot = -6;
    } else {
      deckPath = 'M78 124Q200 160 322 124';
      cartX = 200;
      cartY = 142;
    }
  }

  const pierX = stageIndex === 2 ? [114, 200, 286][option] ?? 200 : option === 1 ? 200 : null;

  return (
    <>
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cdeeff" />
          <stop offset="100%" stopColor="#f5fbff" />
        </linearGradient>
      </defs>
      <rect width="400" height="225" fill={`url(#${uid}-sky)`} />
      <circle cx="344" cy="36" r="18" fill="#ffd454" stroke="#d89124" strokeWidth="2" />

      {/* River */}
      <rect x="74" y="162" width="252" height="63" fill="#4aa7db" />
      <path d="M108 182h46M196 196h52M256 178h42" stroke="#baeaff" strokeWidth="3" strokeLinecap="round" />

      {/* Left & Right Banks */}
      <path d="M0 124H92V225H0Z" fill="#a8794d" />
      <path d="M0 124H92V138H0Z" fill="#63be72" stroke="#2c7544" strokeWidth="2" />
      <path d="M308 124H400V225H308Z" fill="#a8794d" />
      <path d="M308 124H400V138H308Z" fill="#63be72" stroke="#2c7544" strokeWidth="2" />

      {/* Pier or Arch */}
      {stageIndex !== 1 && pierX !== null && (
        <g
          className={canTap ? 'jr-invent-hotspot' : undefined}
          onClick={canTap ? () => onSelect(stageIndex === 2 ? (option + 1) % 3 : 0) : undefined}
        >
          <rect x={pierX - 11} y="130" width="22" height="95" rx="3" fill="#6a859e" stroke="#2d4761" strokeWidth="2.4" />
          <rect x={pierX - 17} y="126" width="34" height="9" rx="3" fill="#4e6a85" stroke="#2d4761" strokeWidth="2" />
        </g>
      )}
      {stageIndex === 1 && option === 1 && (
        <g pointerEvents="none">
          <path
            d="M90 158Q200 100 310 158"
            fill="none"
            stroke="#e08843"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path d="M134 139V127M200 129V127M266 139V127" stroke="#8f4a19" strokeWidth="4" />
        </g>
      )}

      {/* Bridge Deck */}
      <path
        d={deckPath}
        fill="none"
        stroke="#824c22"
        strokeWidth="11"
        strokeLinecap="round"
      />
      <path
        d={deckPath}
        fill="none"
        stroke="#e3a85b"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Cart */}
      <g
        transform={`translate(${cartX} ${cartY}) rotate(${cartRot})`}
        className="jr-invent-anim"
      >
        <rect x="-20" y="-24" width="40" height="17" rx="4" fill="#ef6b5b" stroke="#8c291f" strokeWidth="2.2" />
        <rect x="-13" y="-33" width="22" height="10" rx="2" fill="#ffd15c" stroke="#996712" strokeWidth="2" />
        <circle cx="-11" cy="-5" r="5.5" fill="#2c3e55" stroke="#ffffff" strokeWidth="1.5" />
        <circle cx="11" cy="-5" r="5.5" fill="#2c3e55" stroke="#ffffff" strokeWidth="1.5" />
      </g>

      {tested && holds && <PillBadge x={200} y={36} text="Crosses safely!" tone="ok" />}
      {tested && !holds && <PillBadge x={200} y={36} text="Bridge sags!" tone="warn" />}
    </>
  );
}

function BraceScene({ stageIndex, option, tested, revealed, interactive, onSelect, uid }: SceneProps) {
  const canTap = interactive && !revealed;
  const rigid =
    (stageIndex === 0 && option === 0) ||
    (stageIndex === 1 && option === 1) ||
    (stageIndex === 2 && option === 2);

  const lean = tested && !rigid ? 34 : 0;
  const isTriangle = stageIndex === 0 && option === 0;
  const xL = stageIndex === 2 ? 120 : 142;
  const xR = stageIndex === 2 ? 280 : 258;
  const yB = 182;
  const yT = 76;

  const pin = (x: number, y: number, key: string) => (
    <circle key={key} cx={x} cy={y} r="6.5" fill="#fffdf6" stroke="#1e3c5c" strokeWidth="2.5" />
  );

  return (
    <>
      <defs>
        <linearGradient id={`${uid}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eef6fc" />
          <stop offset="100%" stopColor="#f9f3e4" />
        </linearGradient>
      </defs>
      <rect width="400" height="225" fill={`url(#${uid}-wall)`} />
      <rect x="0" y="182" width="400" height="43" fill="#dfc498" />
      <path d="M0 182H400" stroke="#997748" strokeWidth="3" />

      {/* Sideways push arrow */}
      <g>
        <path
          d={`M48 76H${(isTriangle ? 200 : xL + lean) - 18}`}
          stroke={tested ? '#d64538' : '#356c94'}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d={`M${(isTriangle ? 200 : xL + lean) - 27} 68L${(isTriangle ? 200 : xL + lean) - 14} 76L${(isTriangle ? 200 : xL + lean) - 27} 84`}
          fill="none"
          stroke={tested ? '#d64538' : '#356c94'}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x="68" y="61" textAnchor="middle" fill="#1d3557" fontSize="11.5" fontWeight="800">
          Push
        </text>
      </g>

      <g
        className={canTap ? 'jr-invent-hotspot' : undefined}
        onClick={canTap ? () => onSelect((option + 1) % (stageIndex === 2 ? 3 : 2)) : undefined}
      >
        {isTriangle ? (
          <>
            <polygon
              points={`140,${yB} 200,${yT} 260,${yB}`}
              fill="#b5e8cf"
              fillOpacity=".48"
              stroke="#276e54"
              strokeWidth="10"
              strokeLinejoin="round"
            />
            {pin(140, yB, 'bl')}
            {pin(200, yT, 'top')}
            {pin(260, yB, 'br')}
          </>
        ) : (
          <>
            {/* Fill interior if diagonal brace forms two triangles */}
            {((stageIndex === 1 && option === 1) || (stageIndex === 2 && option === 2)) && (
              <>
                <polygon points={`${xL},${yB} ${xL},${yT} ${xR},${yT}`} fill="#bfead6" fillOpacity=".55" />
                <polygon points={`${xL},${yB} ${xR},${yT} ${xR},${yB}`} fill="#cde8fb" fillOpacity=".55" />
              </>
            )}

            {/* Outer bars */}
            <g stroke="#2a6894" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round">
              <line x1={xL} y1={yB} x2={xL + lean} y2={yT} />
              <line x1={xR} y1={yB} x2={xR + lean} y2={yT} />
              <line x1={xL + lean} y1={yT} x2={xR + lean} y2={yT} />
              <line x1={xL} y1={yB} x2={xR} y2={yB} />
            </g>

            {/* Stage 2 flat middle bar (still leans!) */}
            {stageIndex === 2 && option === 1 && (
              <>
                <line
                  x1={xL + lean / 2}
                  y1={(yT + yB) / 2}
                  x2={xR + lean / 2}
                  y2={(yT + yB) / 2}
                  stroke="#f28f4b"
                  strokeWidth="9"
                  strokeLinecap="round"
                />
                {pin(xL + lean / 2, (yT + yB) / 2, 'ml')}
                {pin(xR + lean / 2, (yT + yB) / 2, 'mr')}
              </>
            )}

            {/* Diagonal brace */}
            {((stageIndex === 1 && option === 1) || (stageIndex === 2 && option === 2)) && (
              <line
                x1={xL}
                y1={yB}
                x2={xR}
                y2={yT}
                stroke="#f5b833"
                strokeWidth="9"
                strokeLinecap="round"
              />
            )}

            {pin(xL, yB, 'bl')}
            {pin(xR, yB, 'br')}
            {pin(xL + lean, yT, 'tl')}
            {pin(xR + lean, yT, 'tr')}
          </>
        )}
      </g>

      {tested && rigid && <PillBadge x={200} y={36} text="Holds firm!" tone="ok" />}
      {tested && !rigid && <PillBadge x={200} y={36} text="Leans sideways!" tone="warn" />}
    </>
  );
}

function gearPath(r: number, teeth: number, depth = 8): string {
  const pts: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.62;
    const a4 = a0 + step * 0.72;
    const p = (rad: number, ang: number) => `${(rad * Math.cos(ang)).toFixed(1)},${(rad * Math.sin(ang)).toFixed(1)}`;
    pts.push(i === 0 ? `M${p(r, a0)}` : `L${p(r, a0)}`);
    pts.push(`L${p(r, a1)}`, `L${p(r + depth, a2)}`, `L${p(r + depth, a3)}`, `L${p(r, a4)}`);
  }
  return pts.join(' ') + 'Z';
}

function GearWheel({
  cx,
  cy,
  r,
  teeth,
  angle,
  fill,
  stroke,
  label,
  dir,
}: {
  cx: number;
  cy: number;
  r: number;
  teeth: number;
  angle: number;
  fill: string;
  stroke: string;
  label: string;
  dir: 'cw' | 'ccw' | null;
}) {
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <g transform={`rotate(${angle})`} className="jr-invent-anim">
        <path d={gearPath(r, teeth, 7)} fill={fill} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
        <circle r={r * 0.52} fill="#fffdf6" stroke={stroke} strokeWidth="2" />
        <line x1="0" y1={-r * 0.52} x2="0" y2={r * 0.52} stroke={stroke} strokeWidth="2" />
        <line x1={-r * 0.52} y1="0" x2={r * 0.52} y2="0" stroke={stroke} strokeWidth="2" />
        {/* Bright marker dot at 12 o'clock */}
        <circle cx="0" cy={-(r - 4)} r="5.5" fill="#e04338" stroke="#ffffff" strokeWidth="1.5" />
      </g>
      <circle r="11" fill="#213b5c" />
      <text y="4" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="800">
        {label}
      </text>
      {dir === 'cw' && (
        <g fill="none" stroke="#175c47" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M-18 ${-r - 20}A26 26 0 0 1 18 ${-r - 20}`} />
          <path d={`M12 ${-r - 27}L20 ${-r - 19}L10 ${-r - 13}`} />
        </g>
      )}
      {dir === 'ccw' && (
        <g fill="none" stroke="#9b3d96" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M18 ${-r - 20}A26 26 0 0 0 -18 ${-r - 20}`} />
          <path d={`M-12 ${-r - 27}L-20 ${-r - 19}L-10 ${-r - 13}`} />
        </g>
      )}
    </g>
  );
}

function GearsScene({ stageIndex, option, revealed, uid }: SceneProps) {
  const turns = option;
  const active = turns > 0 || revealed;

  return (
    <>
      <defs>
        <linearGradient id={`${uid}-board`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f3f8ff" />
          <stop offset="100%" stopColor="#fff7e2" />
        </linearGradient>
      </defs>
      <rect width="400" height="225" fill={`url(#${uid}-board)`} />
      <rect x="24" y="24" width="352" height="177" rx="16" fill="#ffffff" stroke="#c3d7eb" strokeWidth="2.5" />

      {stageIndex === 0 && (
        <>
          <GearWheel
            cx={154} cy={120} r={42} teeth={8} angle={turns * 90}
            fill="#ffca58" stroke="#9e6b12" label="A" dir={active ? 'cw' : null}
          />
          <GearWheel
            cx={245} cy={120} r={42} teeth={8} angle={22.5 - turns * 90}
            fill="#6bc4f5" stroke="#225b85" label="B" dir={active ? 'ccw' : null}
          />
        </>
      )}

      {stageIndex === 1 && (
        <>
          <GearWheel
            cx={125} cy={120} r={34} teeth={8} angle={turns * 90}
            fill="#ffca58" stroke="#9e6b12" label="A" dir={active ? 'cw' : null}
          />
          <GearWheel
            cx={200} cy={120} r={34} teeth={8} angle={22.5 - turns * 90}
            fill="#6bc4f5" stroke="#225b85" label="B" dir={active ? 'ccw' : null}
          />
          <GearWheel
            cx={275} cy={120} r={34} teeth={8} angle={turns * 90}
            fill="#75d696" stroke="#236b43" label="C" dir={active ? 'cw' : null}
          />
        </>
      )}

      {stageIndex === 2 && (
        <>
          <GearWheel
            cx={133} cy={124} r={27} teeth={6} angle={turns * 360}
            fill="#ffca58" stroke="#9e6b12" label="6" dir={active ? 'cw' : null}
          />
          <GearWheel
            cx={222} cy={124} r={55} teeth={12} angle={15 - turns * 180}
            fill="#6bc4f5" stroke="#225b85" label="12" dir={active ? 'ccw' : null}
          />
          {active && (
            <PillBadge
              x={200}
              y={38}
              text={turns === 1 ? '6 teeth: 1 turn · 12 teeth: 1/2 turn' : '6 teeth: 2 turns · 12 teeth: 1 turn'}
              tone="ok"
            />
          )}
        </>
      )}
    </>
  );
}

function CircuitScene({ stageIndex, option, revealed, interactive, onSelect, uid }: SceneProps) {
  const canTap = interactive && !revealed;
  const lit =
    (stageIndex === 0 && option === 1) ||
    (stageIndex === 1 && option === 1) ||
    (stageIndex === 2 && option === 2);

  return (
    <>
      <defs>
        <linearGradient id={`${uid}-mat`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#edf6fc" />
          <stop offset="100%" stopColor="#f8f2e4" />
        </linearGradient>
      </defs>
      <rect width="400" height="225" fill={`url(#${uid}-mat)`} />
      <rect x="26" y="20" width="348" height="185" rx="16" fill="#fffdf8" stroke="#c8d8e6" strokeWidth="2.5" />

      {/* Main circuit wires */}
      <path d="M84 82V54H180" fill="none" stroke="#d95244" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M220 54H316V172H246" fill="none" stroke="#296499" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />

      {/* Left return wire segment */}
      {stageIndex === 0 ? (
        option === 1 ? (
          <path d="M154 172H84V146" fill="none" stroke="#296499" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <>
            <path d="M154 172H112L102 158" fill="none" stroke="#296499" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="84" cy="146" r="5" fill="#d95244" />
          </>
        )
      ) : (
        <path d="M154 172H84V146" fill="none" stroke="#296499" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      )}

      {/* Middle bottom wire for Stage 0 */}
      {stageIndex === 0 && (
        <line x1="154" y1="172" x2="246" y2="172" stroke="#296499" strokeWidth="6" strokeLinecap="round" />
      )}

      {/* Stage 1: Knife Switch */}
      {stageIndex === 1 && (
        <g
          className={canTap ? 'jr-invent-hotspot' : undefined}
          onClick={canTap ? () => onSelect(option === 1 ? 0 : 1) : undefined}
        >
          <circle cx="154" cy="172" r="7" fill="#f0b63e" stroke="#7d5410" strokeWidth="2.2" />
          <circle cx="246" cy="172" r="7" fill="#f0b63e" stroke="#7d5410" strokeWidth="2.2" />
          <line
            x1="154"
            y1="172"
            x2={option === 1 ? 246 : 228}
            y2={option === 1 ? 172 : 128}
            stroke="#d99226"
            strokeWidth="7"
            strokeLinecap="round"
            className="jr-invent-anim"
          />
          <circle cx={option === 1 ? 228 : 218} cy={option === 1 ? 172 : 136} r="6" fill="#2c4a6e" />
        </g>
      )}

      {/* Stage 2: Material Test Gap */}
      {stageIndex === 2 && (
        <g
          className={canTap ? 'jr-invent-hotspot' : undefined}
          onClick={canTap ? () => onSelect((option + 1) % 3) : undefined}
        >
          <circle cx="154" cy="172" r="6" fill="#4f6d8a" />
          <circle cx="246" cy="172" r="6" fill="#4f6d8a" />
          {option === 3 && (
            <>
              <rect x="162" y="158" width="76" height="28" rx="8" fill="#eef6fc" stroke="#6387a6" strokeWidth="2" strokeDasharray="5 4" />
              <text x="200" y="176" textAnchor="middle" fill="#355878" fontSize="11.5" fontWeight="800">
                Test gap ?
              </text>
            </>
          )}
          {option === 0 && (
            <rect x="154" y="164" width="92" height="16" rx="4" fill="#c78349" stroke="#73431c" strokeWidth="2" />
          )}
          {option === 1 && (
            <rect x="154" y="164" width="92" height="16" rx="4" fill="#9cd9fa" stroke="#317096" strokeWidth="2" />
          )}
          {option === 2 && (
            <rect x="154" y="164" width="92" height="16" rx="4" fill="#f09441" stroke="#854210" strokeWidth="2" />
          )}
          {option < 3 && (
            <text x="200" y="196" textAnchor="middle" fill="#1d3557" fontSize="11" fontWeight="800">
              {['Wood', 'Plastic', 'Copper'][option]}
            </text>
          )}
        </g>
      )}

      {/* Battery on left */}
      <g>
        <rect x="64" y="82" width="40" height="64" rx="7" fill="#375d85" stroke="#1b344d" strokeWidth="2.4" />
        <rect x="64" y="82" width="40" height="22" rx="6" fill="#e65947" stroke="#1b344d" strokeWidth="2.4" />
        <rect x="76" y="75" width="16" height="8" rx="2" fill="#d9e3ec" stroke="#1b344d" strokeWidth="2" />
        <text x="84" y="97" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="900">+</text>
        <text x="84" y="136" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="900">−</text>
      </g>

      {/* Torch Bulb at top centre */}
      <g transform="translate(200 54)">
        {lit && (
          <>
            <circle r="30" fill="#ffe875" opacity=".75" />
            {[-50, -25, 0, 25, 50].map(ang => (
              <line
                key={ang}
                transform={`rotate(${ang})`}
                x1="0"
                y1="-25"
                x2="0"
                y2="-35"
                stroke="#f59e0b"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            ))}
          </>
        )}
        <circle r="19" fill={lit ? '#ffea66' : '#dfe8f0'} stroke="#455f78" strokeWidth="2.4" />
        <path d="M-6 7V-2Q0 -9 6 -2V7" fill="none" stroke={lit ? '#d96f0b' : '#6c8296'} strokeWidth="2.6" />
        <rect x="-10" y="14" width="20" height="12" rx="3" fill="#899eb3" stroke="#3c5268" strokeWidth="2" />
      </g>

      {lit && <PillBadge x={200} y={114} text="Bulb lit!" tone="ok" />}
    </>
  );
}

const SCENES: Record<InventWorkshop, React.ComponentType<SceneProps>> = {
  tower: TowerScene,
  bridge: BridgeScene,
  brace: BraceScene,
  gears: GearsScene,
  circuit: CircuitScene,
};

export function InventBoard({
  visual,
  interactive,
  revealed,
}: {
  visual: InventVisual;
  interactive: boolean;
  revealed: boolean;
}) {
  const { workshop, stageIndex, start, result } = visual;
  const boardKey = `${workshop}:${stageIndex}:${start}`;
  const [state, setState] = useState({ key: boardKey, option: start, tested: false });
  const uid = useId();

  const curOption = state.key === boardKey ? state.option : start;
  const curTested = state.key === boardKey ? state.tested : false;
  const option = revealed ? result : curOption;
  const tested = revealed ? true : curTested;

  const selectOption = (nextOpt: number) => setState({ key: boardKey, option: nextOpt, tested: false });
  const runTest = () => setState({ key: boardKey, option: curOption, tested: true });

  const caption = getCaption(workshop, stageIndex, option, tested, revealed, interactive);
  const Scene = SCENES[workshop];
  const options = WORKSHOP_OPTIONS[workshop][stageIndex] ?? [];
  const testLabel = TEST_LABEL[workshop];

  return (
    <div
      className="jr-invent"
      data-workshop={workshop}
      data-stage={stageIndex}
      data-revealed={revealed ? 'true' : undefined}
    >
      <svg role="img" aria-label={caption} viewBox="0 0 400 225">
        <Scene
          stageIndex={stageIndex}
          option={option}
          tested={tested}
          revealed={revealed}
          interactive={interactive}
          onSelect={selectOption}
          uid={uid}
        />
      </svg>
      {interactive && !revealed && (
        <>
          <output className="jr-invent-status" aria-live="polite">
            {caption}
          </output>
          <div className="jr-invent-controls" role="group" aria-label="Build and test controls">
            {workshop === 'gears' ? (
              <>
                <button
                  type="button"
                  disabled={option === 0}
                  onClick={() => selectOption(0)}
                >
                  Reset
                </button>
                <button
                  type="button"
                  className="jr-invent-test"
                  disabled={option >= 2}
                  onClick={() => selectOption(option + 1)}
                >
                  {stageIndex === 2 ? 'Turn 1 full turn ↻' : 'Turn A ↻'}
                </button>
              </>
            ) : (
              <>
                {options.map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={option === opt.id}
                    onClick={() => selectOption(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
                {testLabel && (
                  <button type="button" className="jr-invent-test" onClick={runTest}>
                    {testLabel}
                  </button>
                )}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
