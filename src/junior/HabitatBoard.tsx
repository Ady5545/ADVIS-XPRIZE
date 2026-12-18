import React, { useEffect, useId, useState } from 'react';
import type { HabitatScene, HabitatVisual } from './habitats.mts';
import './habitats.css';

export interface HabitatBoardProps {
  visual: HabitatVisual;
  interactive: boolean;
  revealed: boolean;
}

type SceneMeta = {
  controls: readonly [string, string, string];
  statuses: readonly [string, string, string];
  preRevealLabel: string;
  revealedLabel: string;
  badge: { x: number; y: number; text: string };
};

const SCENE_META: Record<HabitatScene, SceneMeta> = {
  'pond-home': {
    controls: ['Dry sand', 'Cool pond', 'High branch'],
    statuses: [
      'Warm sand with no puddle leaves smooth skin dry in the sun.',
      'Shaded water and floating lily pads keep skin cool and damp.',
      'A high bare branch has plenty of breeze but no pool for swimming.',
    ],
    preRevealLabel: 'Mini habitats showing sunny dry sand, a cool pond, and a high tree branch',
    revealedLabel: 'Cool watery pond selected as the frog habitat',
    badge: { x: 180, y: 24, text: 'Cool pond home' },
  },
  'tree-home': {
    controls: ['Leafy tree', 'Deep sea', 'Open desert'],
    statuses: [
      'Sturdy branches hold leafy shelter, acorns, and a safe tree hollow.',
      'Deep ocean waves rock the floating log with nowhere to climb or store nuts.',
      'Open desert sand has no tall trunks or leafy hollows to hide acorns.',
    ],
    preRevealLabel: 'Mini habitats showing a leafy tree, deep sea waves, and desert sand',
    revealedLabel: 'Leafy tree hollow selected as the squirrel habitat',
    badge: { x: 180, y: 24, text: 'Leafy tree home' },
  },
  'burrow-home': {
    controls: ['Sunny stone', 'High twigs', 'Damp soil'],
    statuses: [
      'Bright sun warms the bare stone and dries out soft skin quickly.',
      'High swaying twigs have nothing for a legless soft body to grip.',
      'Dark underground tunnels hold cool moisture and soft bits of leaf.',
    ],
    preRevealLabel: 'Cross-section showing sunny rock above ground, high twigs, and damp soil tunnels below',
    revealedLabel: 'Damp soil tunnels selected as the earthworm habitat',
    badge: { x: 180, y: 24, text: 'Damp soil tunnels' },
  },
  'desert-shelter': {
    controls: ['Sunny sand', 'Cactus top', 'Rock burrow'],
    statuses: [
      'Noon sun heats open sand rapidly and the temperature gauge climbs high.',
      'Sharp spines sit high in the blazing sun with very little shade.',
      'Shaded earth beneath the rock stays cool while the hot noon sun shines above.',
    ],
    preRevealLabel: 'Desert scene with noon sun, open sand, cactus, and a shaded rock burrow',
    revealedLabel: 'Shaded rock burrow keeps the desert lizard cool at noon',
    badge: { x: 256, y: 24, text: 'Cool rock burrow' },
  },
  'polar-warmth': {
    controls: ['Thick fur & fat', 'Thin bare skin', 'Green leaves'],
    statuses: [
      'Dense fur and a thick fat layer trap body warmth against icy wind.',
      'Freezing wind sweeps straight past thin bare skin and drains heat.',
      'Soft watery leaves frost over quickly in sub-zero Arctic air.',
    ],
    preRevealLabel: 'Arctic ice habitat with chilly wind and temperature test',
    revealedLabel: 'Thick fur and fat layer trap heat on Arctic ice',
    badge: { x: 180, y: 24, text: 'Warm fur & fat' },
  },
  'rainforest-layers': {
    controls: ['Sunny canopy', 'Shady floor', 'Gentle rain'],
    statuses: [
      'Tall treetops catch bright golden sunbeams high above the ground.',
      'Only dim dappled light reaches the floor, where ferns grow extra-wide leaves.',
      'Raindrops drip down through the canopy to keep the forest floor damp.',
    ],
    preRevealLabel: 'Rainforest cross-section from sunny treetops down to the shady forest floor',
    revealedLabel: 'Wide leaves on the shady forest floor catch scarce sunlight',
    badge: { x: 182, y: 182, text: 'Wide light-catching leaves' },
  },
  'marsh-feet': {
    controls: ['Webbed foot', 'Thin claws', 'Hard hoof'],
    statuses: [
      'Wide webbing spreads weight across soft mud and paddles through water.',
      'Narrow pointed toes press weight onto tiny spots and sink deep in mud.',
      'Small hard hooves sink straight down into soft sticky marsh mud.',
    ],
    preRevealLabel: 'Soft marsh mud and shallow water test showing a bird foot',
    revealedLabel: 'Wide webbed foot stays near the surface of soft marsh mud',
    badge: { x: 180, y: 24, text: 'Wide webbed feet' },
  },
  'cactus-water': {
    controls: ['Broad leaf', 'No roots', 'Waxy stem'],
    statuses: [
      'Thin wide leaves lose moisture droplets rapidly into hot desert air.',
      'Without spreading roots, a desert plant cannot drink rare rainfall.',
      'A thick pleated waxy stem stores water inside while spines slow evaporation.',
    ],
    preRevealLabel: 'Desert plant moisture test under bright sun and dry sand',
    revealedLabel: 'Thick waxy cactus stem holds stored water safely inside',
    badge: { x: 180, y: 24, text: 'Water stored inside' },
  },
  'bark-camo': {
    controls: ['Green leaf', 'Brown bark', 'White snow'],
    statuses: [
      'Speckled brown wings stand out sharply against a bright green leaf.',
      'Speckled brown wings blend into rough bark lines, hiding from birds.',
      'Dark wing patterns are easy for a hungry bird to spot on white snow.',
    ],
    preRevealLabel: 'Speckled brown moth resting on a habitat background with a flying bird above',
    revealedLabel: 'Speckled moth blends into rough brown tree bark for camouflage',
    badge: { x: 180, y: 24, text: 'Camouflage on bark' },
  },
  'meadow-chain': {
    controls: ['Full meadow', 'Sun → Grass', 'Grass → Animals'],
    statuses: [
      'Meadow food chain connecting Sun, green grass, grasshopper, and sparrow.',
      'Sunlight reaches green grass blades first, where plants make food.',
      'Food energy travels along arrows from eaten grass to grasshopper to sparrow.',
    ],
    preRevealLabel: 'Meadow food chain showing the Sun, green grass, grasshopper, and sparrow',
    revealedLabel: 'Green grass captures sunlight first to make food',
    badge: { x: 112, y: 186, text: 'Makes food from sun' },
  },
  'pond-chain': {
    controls: ['Pond chain', 'Weed → Fish', 'Fish → Heron'],
    statuses: [
      'Pond food chain linking waterweed, small fish, and wading heron.',
      'The arrow points from waterweed to the small fish as food energy moves.',
      'Energy keeps moving along the arrows from waterweed to small fish to heron.',
    ],
    preRevealLabel: 'Pond food chain showing waterweed, arrow, small fish, arrow, and heron',
    revealedLabel: 'Food energy passes from waterweed to the small fish',
    badge: { x: 145, y: 24, text: 'Energy moves →' },
  },
  'chain-shift': {
    controls: ['Fewer grasshoppers', 'Balanced meadow', 'More grasshoppers'],
    statuses: [
      'With very few grasshoppers, grass grows taller and frogs have less to eat.',
      'Healthy grass, grasshoppers, and frogs keep the meadow chain balanced.',
      'More grasshoppers nibble the grass short and give frogs plenty of food.',
    ],
    preRevealLabel: 'Meadow food chain showing grass, grasshoppers, and frogs',
    revealedLabel: 'With fewer grasshoppers, frogs have much less food to eat',
    badge: { x: 268, y: 24, text: 'Less food for frogs' },
  },
  'pond-drought': {
    controls: ['Wet season', 'Dry spell', 'Long drought'],
    statuses: [
      'The full pond supports reeds, water lilies, fish and frogs.',
      'Less rain leaves a wider muddy bank around the shrinking pond.',
      'Cracked mud replaces the pond. Reeds wilt and frogs seek water.',
    ],
    preRevealLabel: 'Village pond scene showing water level, reeds, and pond animals',
    revealedLabel: 'Long drought wilts water plants and forces pond animals to move',
    badge: { x: 180, y: 24, text: 'Plants wilt & animals move' },
  },
  'river-buffer': {
    controls: ['Bare muddy bank', 'Planted reed bank', 'Heavy storm runoff'],
    statuses: [
      'Rain washes loose mud off bare soil, clouding water and dimming light below.',
      'Riverbank reeds trap mud with roots and stems, keeping water clear and bright.',
      'Heavy storm rain on bare dirt pours thick brown mud into the stream.',
    ],
    preRevealLabel: 'Riverbank cross-section showing rainwater, soil bank, stream, underwater weeds, and fish',
    revealedLabel: 'Planted reeds trap mud so clear water lets sunlight reach underwater weeds',
    badge: { x: 180, y: 24, text: 'Reeds filter mud' },
  },
  'forest-corridor': {
    controls: ['Tree corridor', 'Split patches', 'Shrinking patch'],
    statuses: [
      'A green strip of trees links both woods so wildlife crosses safely for food.',
      'A wide bare road splits the woods and traps animals inside small patches.',
      'Even smaller patches leave very few berries and nests for woodland wildlife.',
    ],
    preRevealLabel: 'Bird’s-eye view of two forest patches separated by a road or linked by trees',
    revealedLabel: 'Tree corridor reconnects food and shelter across both woodland patches',
    badge: { x: 180, y: 24, text: 'Safe wildlife bridge' },
  },
};

function Sun({ x, y, r = 18, bright = true }: { x: number; y: number; r?: number; bright?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 10 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${36 * i})`}
          d={`M0 ${-(r + 5)}v-${bright ? 7 : 4}`}
          stroke="#e59a24"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ))}
      <circle r={r} fill="#ffd35a" stroke="#d98b1e" strokeWidth="2.2" />
    </g>
  );
}

function PillBadge({ x, y, text }: { x: number; y: number; text: string }) {
  const width = Math.max(108, text.length * 7.6 + 24);
  return (
    <g className="jr-habitat-callout" transform={`translate(${x} ${y})`} pointerEvents="none">
      <rect x={-width / 2} y={-14} width={width} height={28} rx={14} />
      <text y="4.5" textAnchor="middle">
        {text}
      </text>
    </g>
  );
}

function Frog({ x, y, comfortable }: { x: number; y: number; comfortable: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="4" rx="18" ry="12" fill={comfortable ? '#56bd66' : '#8cb068'} stroke="#255d34" strokeWidth="2.2" />
      <path d="M-15 8Q-24 14 -14 17H-6M15 8Q24 14 14 17H6" fill="none" stroke="#255d34" strokeWidth="3" strokeLinecap="round" />
      <circle cx="-7" cy="-8" r="5" fill="#fffdf5" stroke="#255d34" strokeWidth="2" />
      <circle cx="7" cy="-8" r="5" fill="#fffdf5" stroke="#255d34" strokeWidth="2" />
      <circle cx="-7" cy="-8" r="2" fill="#1d2f24" />
      <circle cx="7" cy="-8" r="2" fill="#1d2f24" />
      <path
        d={comfortable ? 'M-7 3Q0 9 7 3' : 'M-6 6Q0 2 6 6'}
        fill="none"
        stroke="#255d34"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  );
}

function Squirrel({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-8 9C-26 6 -28 -18 -11 -16C-2 -15 -5 -3 -10 2" fill="#c96e39" stroke="#6d3518" strokeWidth="2.2" />
      <ellipse cx="3" cy="5" rx="11" ry="9" fill="#d97d43" stroke="#6d3518" strokeWidth="2" />
      <circle cx="9" cy="-5" r="7.5" fill="#d97d43" stroke="#6d3518" strokeWidth="2" />
      <path d="M6 -11L4 -17L10 -12M12 -11L15 -16L16 -10" fill="#d97d43" stroke="#6d3518" strokeWidth="1.8" />
      <circle cx="12" cy="-6" r="1.6" fill="#231c18" />
      <circle cx="16" cy="-4" r="1.5" fill="#512814" />
    </g>
  );
}

function Earthworm({ x, y, happy }: { x: number; y: number; happy: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-24 4Q-14 -8 -4 3T16 2T26 -2"
        fill="none"
        stroke="#7b3c41"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M-24 4Q-14 -8 -4 3T16 2T26 -2"
        fill="none"
        stroke={happy ? '#e98d8f' : '#e4a796'}
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <circle cx="22" cy="-3" r="1.4" fill="#3a191b" />
      {!happy && (
        <path d="M-4 -14v-5M5 -13l3 -4" stroke="#d46835" strokeWidth="2" strokeLinecap="round" />
      )}
    </g>
  );
}

function Lizard({ x, y, cool }: { x: number; y: number; cool: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-22 4Q-12 10 -4 3" fill="none" stroke="#85a64e" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="4" cy="2" rx="13" ry="6" fill={cool ? '#5ca673' : '#b7a948'} stroke="#3b532b" strokeWidth="2" />
      <circle cx="19" cy="0" r="5" fill={cool ? '#5ca673' : '#b7a948'} stroke="#3b532b" strokeWidth="2" />
      <circle cx="20.5" cy="-1.5" r="1.4" fill="#1e2d1a" />
      <path d="M-3 7L-7 13M10 7L14 13" stroke="#3b532b" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );
}

function Fish({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M-14 0L-23 -7V7Z" fill="#f58a54" stroke="#8f411e" strokeWidth="1.8" strokeLinejoin="round" />
      <ellipse cx="0" cy="0" rx="14" ry="8" fill="#ffb169" stroke="#8f411e" strokeWidth="1.8" />
      <circle cx="7" cy="-2" r="1.6" fill="#212d3d" />
    </g>
  );
}

function Grasshopper({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-8 3L-15 -7L-4 0" fill="none" stroke="#2c6b31" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="0" cy="2" rx="12" ry="5" fill="#76c94f" stroke="#2c6b31" strokeWidth="2" />
      <circle cx="12" cy="0" r="4" fill="#76c94f" stroke="#2c6b31" strokeWidth="2" />
      <path d="M14 -3L19 -8M14 -1L20 -3" stroke="#2c6b31" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="13" cy="-1" r="1.2" fill="#1c351e" />
    </g>
  );
}

function Sparrow({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-14 4L-24 -3L-16 -4Z" fill="#7a5337" stroke="#472e1d" strokeWidth="1.8" />
      <ellipse cx="0" cy="3" rx="14" ry="9" fill="#b47f53" stroke="#472e1d" strokeWidth="2" />
      <path d="M-4 2Q6 -1 8 6Q0 9 -4 2Z" fill="#7d5336" />
      <circle cx="11" cy="-5" r="7" fill="#b47f53" stroke="#472e1d" strokeWidth="2" />
      <path d="M17 -5L24 -3L17 -1Z" fill="#f3ad41" stroke="#472e1d" strokeWidth="1.5" />
      <circle cx="13" cy="-6" r="1.5" fill="#1c1917" />
      <path d="M-3 12V18M4 12V18" stroke="#5b3b24" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

function Heron({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-3 12V34M5 12V34" stroke="#607386" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="0" cy="3" rx="14" ry="9" fill="#d8e7f0" stroke="#3c5e77" strokeWidth="2" />
      <path d="M6 -2Q16 -14 10 -24" fill="none" stroke="#d8e7f0" strokeWidth="6" strokeLinecap="round" />
      <path d="M6 -2Q16 -14 10 -24" fill="none" stroke="#3c5e77" strokeWidth="2" strokeLinecap="round" />
      <circle cx="10" cy="-26" r="5.5" fill="#eff6fa" stroke="#3c5e77" strokeWidth="2" />
      <path d="M15 -27L31 -24L15 -22Z" fill="#f0a642" stroke="#855218" strokeWidth="1.6" />
      <circle cx="11" cy="-27" r="1.4" fill="#1c2a36" />
    </g>
  );
}

function ArrowLink({ x1, y1, x2, y2, active }: { x1: number; y1: number; x2: number; y2: number; active: boolean }) {
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={active ? '#e87924' : '#3a667e'}
        strokeWidth={active ? 4.5 : 3}
        strokeLinecap="round"
      />
      <path
        d="M-8 -5L2 0L-8 5Z"
        transform={`translate(${x2} ${y2}) rotate(${angle})`}
        fill={active ? '#e87924' : '#3a667e'}
      />
    </g>
  );
}

type SceneRenderProps = {
  frame: number;
  canTap: boolean;
  onSelect: (index: number) => void;
  gradId: string;
};

function PondHomeScene({ frame, canTap, onSelect, gradId }: SceneRenderProps) {
  const frogSpot = [
    { x: 58, y: 128 },
    { x: 180, y: 132 },
    { x: 300, y: 92 },
  ][frame];
  const zoneClass = canTap ? 'jr-habitat-zone' : undefined;
  return (
    <>
      <rect width="360" height="210" fill={`url(#${gradId}-sky)`} />
      <Sun x={52} y={38} r={16} />
      {/* Dry sand zone (0) */}
      <g className={zoneClass} onClick={canTap ? () => onSelect(0) : undefined}>
        <path d="M0 132Q58 118 114 146V210H0Z" fill="#f3d28f" stroke="#c39754" strokeWidth="2" />
        <ellipse cx="58" cy="148" rx="40" ry="12" fill="#e6be72" />
        {frame === 0 && <ellipse cx="58" cy="142" rx="46" ry="22" fill="none" stroke="#c96b27" strokeWidth="2.5" strokeDasharray="5 4" />}
      </g>
      {/* Cool pond zone (1) */}
      <g className={zoneClass} onClick={canTap ? () => onSelect(1) : undefined}>
        <path d="M100 144Q180 124 265 144V210H100Z" fill="#52b4de" stroke="#2d7b9e" strokeWidth="2" />
        <ellipse cx="180" cy="148" rx="42" ry="12" fill="#6ac782" stroke="#29703f" strokeWidth="2" />
        <path d="M180 148L212 141" stroke="#52b4de" strokeWidth="4" />
        <path d="M126 140Q122 114 128 96M135 142Q139 116 134 102" stroke="#368049" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        <ellipse cx="128" cy="96" rx="3.5" ry="8" fill="#7c5234" />
        {frame === 1 && <ellipse cx="180" cy="142" rx="52" ry="26" fill="none" stroke="#1b6b4a" strokeWidth="2.5" strokeDasharray="5 4" />}
      </g>
      {/* High branch zone (2) */}
      <g className={zoneClass} onClick={canTap ? () => onSelect(2) : undefined}>
        <path d="M332 210V72L348 72V210Z" fill="#89573a" />
        <path d="M335 106Q294 104 262 116" stroke="#89573a" strokeWidth="11" strokeLinecap="round" fill="none" />
        <path d="M266 90Q284 78 298 90M250 100Q268 88 282 100" stroke="#7fb7d4" strokeWidth="2" fill="none" strokeLinecap="round" />
        {frame === 2 && <ellipse cx="298" cy="100" rx="44" ry="24" fill="none" stroke="#3c6b86" strokeWidth="2.5" strokeDasharray="5 4" />}
      </g>
      <Frog x={frogSpot.x} y={frogSpot.y} comfortable={frame === 1} />
    </>
  );
}

function TreeHomeScene({ frame, canTap, onSelect, gradId }: SceneRenderProps) {
  const spot = [
    { x: 64, y: 102 },
    { x: 182, y: 136 },
    { x: 300, y: 146 },
  ][frame];
  const zoneClass = canTap ? 'jr-habitat-zone' : undefined;
  return (
    <>
      <rect width="360" height="210" fill={`url(#${gradId}-sky)`} />
      {/* Leafy tree (0) */}
      <g className={zoneClass} onClick={canTap ? () => onSelect(0) : undefined}>
        <rect x="46" y="102" width="32" height="108" fill="#8b593c" stroke="#5f3a23" strokeWidth="2" />
        <circle cx="62" cy="70" r="48" fill="#59b96f" stroke="#286c3b" strokeWidth="2.4" />
        <circle cx="34" cy="84" r="28" fill="#6bc87c" />
        <circle cx="90" cy="84" r="28" fill="#4aa861" />
        <ellipse cx="62" cy="134" rx="10" ry="13" fill="#422616" />
        <circle cx="38" cy="116" r="5" fill="#b4753b" />
        {frame === 0 && <rect x="14" y="20" width="96" height="130" rx="18" fill="none" stroke="#1b6b4a" strokeWidth="2.5" strokeDasharray="5 4" />}
      </g>
      {/* Deep sea (1) */}
      <g className={zoneClass} onClick={canTap ? () => onSelect(1) : undefined}>
        <path d="M122 146Q144 134 166 146T210 146T242 146V210H122Z" fill="#3a9fd4" stroke="#22688f" strokeWidth="2" />
        <rect x="156" y="144" width="52" height="12" rx="5" fill="#9a6441" stroke="#613a21" strokeWidth="1.8" />
        {frame === 1 && <rect x="128" y="108" width="108" height="62" rx="14" fill="none" stroke="#22688f" strokeWidth="2.5" strokeDasharray="5 4" />}
      </g>
      {/* Open desert (2) */}
      <g className={zoneClass} onClick={canTap ? () => onSelect(2) : undefined}>
        <path d="M242 152Q300 132 360 150V210H242Z" fill="#f3cb81" stroke="#b98643" strokeWidth="2" />
        <rect x="326" y="106" width="14" height="44" rx="7" fill="#5da85c" stroke="#2a6133" strokeWidth="2" />
        <Sun x={315} y={36} r={14} />
        {frame === 2 && <rect x="252" y="114" width="98" height="58" rx="14" fill="none" stroke="#b96d27" strokeWidth="2.5" strokeDasharray="5 4" />}
      </g>
      <Squirrel x={spot.x} y={spot.y} />
    </>
  );
}

function BurrowHomeScene({ frame, canTap, onSelect, gradId }: SceneRenderProps) {
  const wormPos = [
    { x: 74, y: 102 },
    { x: 274, y: 60 },
    { x: 184, y: 168 },
  ][frame];
  const zoneClass = canTap ? 'jr-habitat-zone' : undefined;
  return (
    <>
      <rect width="360" height="210" fill={`url(#${gradId}-sky)`} />
      <Sun x={52} y={34} r={15} />
      {/* Soil underground (2) */}
      <g className={zoneClass} onClick={canTap ? () => onSelect(2) : undefined}>
        <path d="M0 116Q90 108 180 115T360 114V210H0Z" fill="#885337" />
        <path d="M0 116Q90 108 180 115T360 114V128H0Z" fill="#58b062" />
        <path d="M126 126Q144 168 186 170T248 156" fill="none" stroke="#4f2c1a" strokeWidth="28" strokeLinecap="round" />
        <path d="M126 126Q144 168 186 170T248 156" fill="none" stroke="#623822" strokeWidth="22" strokeLinecap="round" />
        {frame === 2 && <ellipse cx="186" cy="166" rx="68" ry="26" fill="none" stroke="#d5f3be" strokeWidth="2.5" strokeDasharray="5 4" />}
      </g>
      {/* Sunny stone (0) */}
      <g className={zoneClass} onClick={canTap ? () => onSelect(0) : undefined}>
        <path d="M26 116Q34 88 76 90Q114 90 120 116Z" fill="#b7bec6" stroke="#6c7580" strokeWidth="2.2" />
        {frame === 0 && <ellipse cx="74" cy="100" rx="48" ry="22" fill="none" stroke="#d46835" strokeWidth="2.5" strokeDasharray="5 4" />}
      </g>
      {/* High twigs (1) */}
      <g className={zoneClass} onClick={canTap ? () => onSelect(1) : undefined}>
        <path d="M312 115V46M312 68L252 60M312 82L264 76" stroke="#7d4f34" strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="250" cy="54" rx="10" ry="6" fill="#63bd6d" />
        {frame === 1 && <ellipse cx="276" cy="62" rx="46" ry="24" fill="none" stroke="#3c6b86" strokeWidth="2.5" strokeDasharray="5 4" />}
      </g>
      <Earthworm x={wormPos.x} y={wormPos.y} happy={frame === 2} />
    </>
  );
}

function DesertShelterScene({ frame, canTap, onSelect, gradId }: SceneRenderProps) {
  const lizardSpot = [
    { x: 96, y: 146 },
    { x: 180, y: 90 },
    { x: 274, y: 162 },
  ][frame];
  const zoneClass = canTap ? 'jr-habitat-zone' : undefined;
  const tempHeight = [72, 64, 22][frame];
  const tempColor = ['#df4a34', '#e86f2c', '#3a9cc7'][frame];
  return (
    <>
      <rect width="360" height="210" fill={`url(#${gradId}-desert)`} />
      <Sun x={66} y={40} r={20} />
      <path d="M0 148Q120 132 230 146T360 140V210H0Z" fill="#f3c777" />
      {/* Sunny open sand (0) */}
      <g className={zoneClass} onClick={canTap ? () => onSelect(0) : undefined}>
        <path d="M64 134Q70 124 64 114M88 134Q94 124 88 114M112 134Q118 124 112 114" stroke="#df6828" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </g>
      {/* Cactus top (1) */}
      <g className={zoneClass} onClick={canTap ? () => onSelect(1) : undefined}>
        <rect x="171" y="92" width="18" height="58" rx="9" fill="#5da95d" stroke="#285f32" strokeWidth="2" />
        <path d="M171 124H157V108M189 116H203V102" fill="none" stroke="#5da95d" strokeWidth="10" strokeLinecap="round" />
      </g>
      {/* Shaded rock burrow (2) */}
      <g className={zoneClass} onClick={canTap ? () => onSelect(2) : undefined}>
        <path d="M224 148Q240 88 296 92Q338 96 344 150Z" fill="#9c897a" stroke="#5d4c40" strokeWidth="2.2" />
        <ellipse cx="276" cy="158" rx="36" ry="18" fill="#4f4038" />
        <ellipse cx="276" cy="162" rx="30" ry="13" fill="#6b584d" />
      </g>
      {/* Temperature gauge */}
      <rect x="18" y="88" width="14" height="86" rx="7" fill="#fffdf6" stroke="#365468" strokeWidth="2" />
      <rect x="21" y={170 - tempHeight} width="8" height={tempHeight} rx="4" fill={tempColor} />
      <circle cx="25" cy="174" r="9" fill={tempColor} stroke="#365468" strokeWidth="2" />
      <Lizard x={lizardSpot.x} y={lizardSpot.y} cool={frame === 2} />
    </>
  );
}

function PolarWarmthScene({ frame, canTap, onSelect, gradId }: SceneRenderProps) {
  return (
    <>
      <rect width="360" height="210" fill={`url(#${gradId}-polar)`} />
      <path d="M0 156H360V210H0Z" fill="#4c9ed4" />
      <path d="M36 146L96 130H264L324 146L302 172H62Z" fill="#eef9ff" stroke="#85bcd9" strokeWidth="2.4" />
      {/* Freezing wind lines */}
      {[54, 78, 102].map(y => (
        <path
          key={y}
          d={`M26 ${y}Q58 ${y - 8} 88 ${y}T124 ${y - 6}`}
          fill="none"
          stroke={frame === 0 ? '#7abbe0' : '#2d7fb8'}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      ))}
      {frame === 2 ? (
        <g transform="translate(182 122)">
          <path d="M0 24V-10" stroke="#538162" strokeWidth="5" strokeLinecap="round" />
          <path d="M0 2C-36 -8 -44 -28 -18 -30C-4 -30 0 -10 0 2Z" fill="#78b89b" stroke="#3c737c" strokeWidth="2" />
          <path d="M0 2C36 -8 44 -28 18 -30C4 -30 0 -10 0 2Z" fill="#78b89b" stroke="#3c737c" strokeWidth="2" />
          <path d="M-24 -22l8 8m28 -8l-8 8" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ) : (
        <g transform="translate(184 114)" className={canTap ? 'jr-habitat-zone' : undefined} onClick={canTap ? () => onSelect(frame === 0 ? 1 : 0) : undefined}>
          {frame === 0 && (
            <ellipse cx="0" cy="4" rx="44" ry="28" fill="#ffe19c" fillOpacity="0.45" stroke="#e49d35" strokeWidth="2.5" strokeDasharray="6 4" />
          )}
          <ellipse cx="0" cy="6" rx="34" ry="20" fill={frame === 0 ? '#fffef9' : '#d2ebf7'} stroke="#557d96" strokeWidth="2.4" />
          <circle cx="30" cy="-6" r="14" fill={frame === 0 ? '#fffef9' : '#d2ebf7'} stroke="#557d96" strokeWidth="2.4" />
          <circle cx="24" cy="-19" r="5" fill={frame === 0 ? '#fffef9' : '#d2ebf7'} stroke="#557d96" strokeWidth="2" />
          <circle cx="34" cy="-8" r="2" fill="#1e2f3d" />
          <circle cx="43" cy="-4" r="2.6" fill="#1e2f3d" />
          <rect x="-24" y="18" width="12" height="14" rx="4" fill={frame === 0 ? '#fffef9' : '#d2ebf7'} stroke="#557d96" strokeWidth="2" />
          <rect x="10" y="18" width="12" height="14" rx="4" fill={frame === 0 ? '#fffef9' : '#d2ebf7'} stroke="#557d96" strokeWidth="2" />
          {frame === 1 && (
            <path d="M-44 -14l6 8m86 -8l-6 8" stroke="#2d7fb8" strokeWidth="2.5" strokeLinecap="round" />
          )}
        </g>
      )}
    </>
  );
}

function RainforestLayersScene({ frame, canTap, onSelect, gradId }: SceneRenderProps) {
  const zoneClass = canTap ? 'jr-habitat-zone' : undefined;
  return (
    <>
      <rect width="360" height="210" fill={frame === 1 ? '#cce6cf' : `url(#${gradId}-forest)`} />
      <Sun x={66} y={32} r={16} bright={frame === 0} />
      {/* Sunbeams */}
      <path
        d="M84 42L152 78M74 52L118 82"
        stroke="#ffdb6a"
        strokeWidth={frame === 0 ? 5 : 2.5}
        strokeLinecap="round"
        opacity={frame === 0 ? 0.95 : 0.45}
      />
      {/* Canopy (0) */}
      <g className={zoneClass} onClick={canTap ? () => onSelect(0) : undefined}>
        <rect x="102" y="76" width="22" height="96" fill="#6b452e" />
        <rect x="234" y="72" width="24" height="100" fill="#6b452e" />
        <ellipse cx="180" cy="64" rx="134" ry="34" fill="#2e8c4c" stroke="#1d5f32" strokeWidth="2.4" />
        <ellipse cx="104" cy="70" rx="64" ry="24" fill="#41a65d" />
        <ellipse cx="256" cy="70" rx="64" ry="24" fill="#41a65d" />
        {frame === 0 && <ellipse cx="180" cy="64" rx="120" ry="28" fill="none" stroke="#ffe47a" strokeWidth="2.6" strokeDasharray="6 4" />}
      </g>
      {/* Gentle rain (2) */}
      {frame === 2 &&
        [96, 138, 180, 222, 264].map(x => (
          <path key={x} d={`M${x} 96l-4 16m14 4l-4 16`} stroke="#318ec9" strokeWidth="3.2" strokeLinecap="round" />
        ))}
      {/* Shady forest floor with wide leaves (1) */}
      <g className={zoneClass} onClick={canTap ? () => onSelect(1) : undefined}>
        <rect x="0" y="168" width="360" height="42" fill="#5e432d" />
        <path d="M180 170C136 170 112 146 122 126C146 122 172 140 180 170Z" fill="#5ed073" stroke="#1d6535" strokeWidth="2.2" />
        <path d="M180 170C224 170 248 146 238 126C214 122 188 140 180 170Z" fill="#5ed073" stroke="#1d6535" strokeWidth="2.2" />
        <path d="M180 170C156 144 160 114 180 110C200 114 204 144 180 170Z" fill="#77df89" stroke="#1d6535" strokeWidth="2.2" />
        {frame === 1 && <ellipse cx="180" cy="144" rx="68" ry="30" fill="none" stroke="#ffdf6e" strokeWidth="2.6" strokeDasharray="6 4" />}
      </g>
    </>
  );
}

function MarshFeetScene({ frame, canTap, onSelect, gradId }: SceneRenderProps) {
  const sinkY = [132, 162, 166][frame];
  return (
    <>
      <rect width="360" height="210" fill={`url(#${gradId}-sky)`} />
      <path d="M0 124H360V148H0Z" fill="#67bee0" />
      <path d="M0 144Q90 134 180 144T360 142V210H0Z" fill="#8b6948" />
      <path d="M44 140Q40 100 46 72M56 140Q62 104 56 80M304 142Q300 102 308 74" stroke="#478f54" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* Bird leg descending */}
      <line x1="180" y1="36" x2="180" y2={sinkY - 4} stroke="#df8a33" strokeWidth="8" strokeLinecap="round" />
      <g className={canTap ? 'jr-habitat-zone' : undefined} onClick={canTap ? () => onSelect((frame + 1) % 3) : undefined}>
        {frame === 0 && (
          <path
            d={`M180 ${sinkY - 6}L140 ${sinkY + 14}Q160 ${sinkY + 6} 180 ${sinkY + 15}Q200 ${sinkY + 6} 220 ${sinkY + 14}Z`}
            fill="#f5a63f"
            stroke="#8e5118"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        )}
        {frame === 1 && (
          <path
            d={`M180 ${sinkY - 6}L156 ${sinkY + 16}M180 ${sinkY - 6}V${sinkY + 18}M180 ${sinkY - 6}L204 ${sinkY + 16}`}
            stroke="#94561b"
            strokeWidth="5"
            strokeLinecap="round"
          />
        )}
        {frame === 2 && (
          <path
            d={`M166 ${sinkY - 6}H194L198 ${sinkY + 14}H162Z`}
            fill="#474c54"
            stroke="#26292e"
            strokeWidth="2.2"
          />
        )}
      </g>
    </>
  );
}

function CactusWaterScene({ frame, canTap, onSelect, gradId }: SceneRenderProps) {
  return (
    <>
      <rect width="360" height="210" fill={`url(#${gradId}-desert)`} />
      <Sun x={60} y={40} r={18} />
      <path d="M0 152Q120 138 240 150T360 146V210H0Z" fill="#edc074" />
      <g className={canTap ? 'jr-habitat-zone' : undefined} onClick={canTap ? () => onSelect((frame + 1) % 3) : undefined}>
        {frame === 0 && (
          <g transform="translate(180 120)">
            <path d="M0 32V-8" stroke="#5da657" strokeWidth="7" strokeLinecap="round" />
            <path d="M0 0C-46 -4 -52 -34 -20 -36C-2 -36 0 -10 0 0Z" fill="#82cf6e" stroke="#2f7038" strokeWidth="2.2" />
            <path d="M0 0C46 -4 52 -34 20 -36C2 -36 0 -10 0 0Z" fill="#82cf6e" stroke="#2f7038" strokeWidth="2.2" />
            {[-28, 0, 28].map(x => (
              <path key={x} d={`M${x} -40l-4 -14m4 14l4 -14`} stroke="#459bd4" strokeWidth="2.4" strokeLinecap="round" />
            ))}
          </g>
        )}
        {frame === 1 && (
          <g transform="translate(180 138) rotate(28)">
            <rect x="-12" y="-54" width="24" height="58" rx="12" fill="#92ab6c" stroke="#475c34" strokeWidth="2.2" />
          </g>
        )}
        {frame === 2 && (
          <g>
            {/* Shallow spreading roots */}
            <path
              d="M180 152Q144 166 112 168M180 152Q216 166 248 168M180 152V180"
              fill="none"
              stroke="#7e5332"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <rect x="160" y="64" width="40" height="90" rx="20" fill="#46a85a" stroke="#1e5e32" strokeWidth="2.4" />
            <path d="M160 116H138V90M200 108H222V82" fill="none" stroke="#46a85a" strokeWidth="14" strokeLinecap="round" />
            <rect x="168" y="76" width="24" height="64" rx="12" fill="#63c9e8" fillOpacity="0.6" />
            {[78, 96, 114, 132].map(y => (
              <path key={y} d={`M156 ${y}l-7 -4M204 ${y}l7 -4`} stroke="#e8e2b5" strokeWidth="2.2" strokeLinecap="round" />
            ))}
          </g>
        )}
      </g>
    </>
  );
}

function BarkCamoScene({ frame, canTap, onSelect, gradId }: SceneRenderProps) {
  const bg = ['#6ac86f', '#7e5438', '#f2f7fc'][frame];
  const stroke = ['#2a6c37', '#4a2e1c', '#9eb8cd'][frame];
  return (
    <>
      <rect width="360" height="210" fill={`url(#${gradId}-sky)`} />
      <g className={canTap ? 'jr-habitat-zone' : undefined} onClick={canTap ? () => onSelect((frame + 1) % 3) : undefined}>
        <rect x="74" y="42" width="212" height="142" rx="24" fill={bg} stroke={stroke} strokeWidth="3" />
        {frame === 1 &&
          [98, 128, 160, 194, 228, 256].map(x => (
            <path key={x} d={`M${x} 52Q${x + 6} 112 ${x - 4} 174`} stroke="#573823" strokeWidth="3" fill="none" opacity="0.7" />
          ))}
        {frame === 0 && <path d="M96 112H264M140 112L116 84M196 112L222 142" stroke="#368846" strokeWidth="3" fill="none" />}
        {/* Speckled brown moth */}
        <g transform="translate(180 114)">
          <path d="M0 -8C-34 -22 -44 18 -8 18L0 8L8 18C44 18 34 -22 0 -8Z" fill="#896042" stroke="#4c311f" strokeWidth="2.2" />
          <ellipse cx="0" cy="4" rx="5" ry="14" fill="#5e3e29" />
          {[-18, -10, 10, 18].map(dx => (
            <circle key={dx} cx={dx} cy={4} r="2.6" fill="#be9672" />
          ))}
        </g>
      </g>
      {/* Hunting bird silhouette noticing moth when contrast is high */}
      <g transform="translate(306 42)">
        <path d="M-16 0Q-6 -12 4 0Q14 -12 24 0" fill="none" stroke="#2c4962" strokeWidth="3.2" strokeLinecap="round" />
        {frame !== 1 && <circle cx="-12" cy="18" r="4" fill="#e47238" />}
      </g>
    </>
  );
}

function MeadowChainScene({ frame, canTap, onSelect, gradId }: SceneRenderProps) {
  const zoneClass = canTap ? 'jr-habitat-zone' : undefined;
  return (
    <>
      <rect width="360" height="210" fill={`url(#${gradId}-sky)`} />
      <rect x="0" y="150" width="360" height="60" fill="#86ca6d" />
      <g className={zoneClass} onClick={canTap ? () => onSelect(1) : undefined}>
        <Sun x={52} y={42} r={18} />
        <path
          d="M66 64L92 104"
          stroke={frame === 1 ? '#e88a1e' : '#f1b94e'}
          strokeWidth={frame === 1 ? 5 : 3}
          strokeDasharray={frame === 1 ? undefined : '5 4'}
          strokeLinecap="round"
        />
        {frame === 1 && <ellipse cx="104" cy="134" rx="44" ry="30" fill="#ffe77a" fillOpacity="0.45" stroke="#e58922" strokeWidth="2.4" />}
        {/* Green grass */}
        <path
          d="M84 156Q76 122 86 102M102 156Q102 114 110 96M118 156Q128 122 124 106"
          stroke="#277942"
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
      </g>
      <ArrowLink x1={134} y1={132} x2={166} y2={132} active={frame === 2} />
      <g className={zoneClass} onClick={canTap ? () => onSelect(2) : undefined}>
        <Grasshopper x={198} y={132} />
        <ArrowLink x1={226} y1={132} x2={258} y2={132} active={frame === 2} />
        <Sparrow x={294} y={128} />
      </g>
    </>
  );
}

function PondChainScene({ frame, canTap, onSelect, gradId }: SceneRenderProps) {
  const zoneClass = canTap ? 'jr-habitat-zone' : undefined;
  return (
    <>
      <rect width="360" height="210" fill={`url(#${gradId}-sky)`} />
      <path d="M0 98H360V210H0Z" fill="#59b9df" />
      <path d="M0 176Q180 164 360 176V210H0Z" fill="#9c8057" />
      {/* Waterweed */}
      <g className={zoneClass} onClick={canTap ? () => onSelect(1) : undefined}>
        <path d="M52 178Q44 142 58 112M68 178Q78 144 70 116M82 178Q90 148 84 124" stroke="#267b4b" strokeWidth="6.5" strokeLinecap="round" fill="none" />
        {frame === 1 && <ellipse cx="68" cy="144" rx="34" ry="34" fill="none" stroke="#ffe169" strokeWidth="2.5" strokeDasharray="5 4" />}
      </g>
      <ArrowLink x1={102} y1={140} x2={140} y2={140} active={frame >= 1} />
      <g className={zoneClass} onClick={canTap ? () => onSelect(1) : undefined}>
        <Fish x={176} y={140} />
      </g>
      <ArrowLink x1={206} y1={140} x2={244} y2={122} active={frame === 2} />
      <g className={zoneClass} onClick={canTap ? () => onSelect(2) : undefined}>
        <Heron x={294} y={96} />
        {frame === 2 && <ellipse cx="294" cy="96" rx="38" ry="44" fill="none" stroke="#ffe169" strokeWidth="2.5" strokeDasharray="5 4" />}
      </g>
    </>
  );
}

function ChainShiftScene({ frame, canTap, onSelect, gradId }: SceneRenderProps) {
  const grassCount = frame === 0 ? 7 : frame === 1 ? 5 : 3;
  const hopperCoords =
    frame === 0
      ? [[186, 134]]
      : frame === 1
        ? [[170, 124], [198, 138], [184, 152]]
        : [[164, 114], [196, 118], [174, 138], [204, 142], [184, 158]];
  const grassHeight = frame === 0 ? 58 : frame === 1 ? 42 : 24;
  return (
    <>
      <rect width="360" height="210" fill={`url(#${gradId}-sky)`} />
      <rect x="0" y="154" width="360" height="56" fill="#89c96c" />
      {/* Grass cluster */}
      {Array.from({ length: grassCount }, (_, i) => {
        const x = 36 + i * 14;
        return (
          <path
            key={i}
            d={`M${x} 158Q${x - 4} ${158 - grassHeight / 2} ${x + 3} ${158 - grassHeight}`}
            stroke="#277942"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
        );
      })}
      <ArrowLink x1={134} y1={134} x2={152} y2={134} active={frame === 0} />
      <g className={canTap ? 'jr-habitat-zone' : undefined} onClick={canTap ? () => onSelect((frame + 1) % 3) : undefined}>
        {hopperCoords.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(0.76)`}>
            <Grasshopper x={0} y={0} />
          </g>
        ))}
      </g>
      <ArrowLink x1={224} y1={134} x2={244} y2={134} active={frame === 0} />
      <Frog x={294} y={136} comfortable={frame !== 0} />
      {frame === 0 && (
        <ellipse cx="294" cy="138" rx="34" ry="24" fill="none" stroke="#c94f2d" strokeWidth="2.4" strokeDasharray="5 4" />
      )}
    </>
  );
}

function PondDroughtScene({ frame, canTap, onSelect, gradId }: SceneRenderProps) {
  const waterY = [112, 138, 168][frame];

  return (
    <>
      <rect width="360" height="210" fill={frame === 2 ? '#fae5b8' : `url(#${gradId}-sky)`} />
      <Sun x={302} y={40} r={frame === 2 ? 22 : 16} />
        <path d="M0 93Q56 60 153 93T360 77V210H0Z" fill={frame===2?'#dca45b':'#8fc867'} />
        <path d="M0 123Q65 90 172 110T360 108V210H0Z" fill="#af8055" />
        {frame===2 ? <path d="M46 148l32 22-16 40M78 170l35-18 18 8M162 124l26 30-18 24 38 31M188 154l42-21 32 14M253 210l29-46 38 11 13-29" stroke="#64452b" strokeWidth="4" fill="none" /> :
          <g transform={`translate(0 ${waterY})`}>
            <ellipse cx="180" cy={frame===0?44:33} rx={frame===0?150:96} ry={frame===0?51:36} fill="#58bfed" stroke="#2778a8" strokeWidth="3"/>
            <path d="M112 47h28m25-3h10m29-7h36" stroke="#bfffff" strokeLinecap="round" strokeWidth="4"/>
            <ellipse cx="210" cy="10" rx="29" ry="9" fill="#74cb57" stroke="#368054" strokeWidth="2"/>
            {frame===0 && <g transform="translate(280 50)">
              <ellipse cy="6" rx="24" ry="8" fill="#448e50"/>
              <path d="M0 5Q-16 5-19-10L-6-7L0-20L7-7L19-10Q16 5 0 5Z" fill="#ffdaee" stroke="#b43f83" strokeWidth="2"/>
            </g>}
          </g>}
        {/* Reeds (upright vs wilting) */}
      <g className={canTap ? 'jr-habitat-zone' : undefined} onClick={canTap ? () => onSelect((frame + 1) % 3) : undefined}>
        <path
          d={frame === 2 ? 'M64 134Q76 112 96 122M78 136Q92 118 110 128' : 'M64 134Q60 98 68 74M78 136Q82 100 76 78'}
          stroke={frame === 2 ? '#988844' : '#35854b'}
          strokeWidth="4.2"
          strokeLinecap="round"
          fill="none"
        />
        {frame < 2 && <Fish x={156} y={waterY + 22} />}
        <Frog x={frame === 2 ? 304 : 210} y={frame === 2 ? 114 : waterY - 2} comfortable={frame === 0} />
        {frame === 2 && <ArrowLink x1={226} y1={132} x2={272} y2={118} active />}
      </g>
    </>
  );
}

function RiverBufferScene({ frame, canTap, onSelect, gradId }: SceneRenderProps) {
  const clear = frame === 1;
  const murkyOpacity = frame === 0 ? 0.55 : frame === 1 ? 0 : 0.78;
  return (
    <>
      <rect width="360" height="210" fill={`url(#${gradId}-sky)`} />
      <Sun x={306} y={36} r={16} />
      {/* Land bank on left */}
      <path d="M0 98H116L146 186H0Z" fill="#8b5d3b" />
      {/* River water on right */}
      <path d="M116 112H360V210H126Z" fill="#4eb2df" />
      {/* Underwater light rays when clear */}
      {clear && (
        <path d="M276 62L224 176M304 62L276 184" stroke="#fff3a1" strokeWidth="14" opacity="0.4" strokeLinecap="round" />
      )}
      {/* Underwater weeds + fish */}
      <path d="M206 202Q200 172 212 150M226 202Q232 174 222 156" stroke={clear ? '#2d8b4e' : '#586d4d'} strokeWidth="6" strokeLinecap="round" fill="none" />
      <Fish x={clear ? 268 : 322} y={162} flip />
      {/* Muddy runoff cloud when not buffered */}
      {murkyOpacity > 0 && (
        <>
          <path d="M126 114H360V202H132Z" fill="#8b6540" opacity={murkyOpacity} />
          <path d="M44 96L148 142M64 88L164 134" stroke="#7d5233" strokeWidth="4" strokeDasharray="6 4" strokeLinecap="round" />
        </>
      )}
      {/* Planted reeds buffer on bank (1) */}
      <g className={canTap ? 'jr-habitat-zone' : undefined} onClick={canTap ? () => onSelect((frame + 1) % 3) : undefined}>
        {clear && (
          <>
            <path d="M88 102Q84 68 92 48M100 104Q104 70 98 50M112 108Q118 76 112 56" stroke="#2d8b4e" strokeWidth="5" strokeLinecap="round" fill="none" />
            <path d="M92 102Q82 126 78 144M106 106Q112 132 104 150" stroke="#e4cfa5" strokeWidth="2.4" fill="none" />
          </>
        )}
      </g>
    </>
  );
}

function ForestCorridorScene({ frame, canTap, onSelect }: SceneRenderProps) {
  const rightTreeScale = frame === 2 ? 0.55 : 1;
  return (
    <>
      <rect width="360" height="210" fill="#d9eecc" />
      {/* Wide bare road / clearing */}
      <rect x="0" y="76" width="360" height="58" fill="#adb5bd" />
      <path d="M0 105H360" stroke="#f8f9fa" strokeWidth="3" strokeDasharray="12 10" />
      {/* Top forest patch */}
      <rect x="16" y="14" width="128" height="56" rx="22" fill="#469e57" stroke="#266434" strokeWidth="2.2" />
      <circle cx="48" cy="40" r="16" fill="#5ec16f" />
      <circle cx="98" cy="44" r="18" fill="#3a8a4b" />
      {/* Bottom forest patch */}
      <g transform={`translate(274 166) scale(${rightTreeScale}) translate(-274 -166)`}>
        <rect x="206" y="140" width="136" height="56" rx="22" fill="#469e57" stroke="#266434" strokeWidth="2.2" />
        <circle cx="242" cy="166" r="16" fill="#5ec16f" />
        <circle cx="304" cy="168" r="18" fill="#3a8a4b" />
      </g>
      {/* Wildlife corridor bridge across clearing (0) */}
      <g className={canTap ? 'jr-habitat-zone' : undefined} onClick={canTap ? () => onSelect((frame + 1) % 3) : undefined}>
        {frame === 0 ? (
          <>
            <rect x="148" y="34" width="64" height="142" rx="20" fill="#58b968" stroke="#225f31" strokeWidth="2.4" />
            <circle cx="176" cy="74" r="14" fill="#6fd17d" />
            <circle cx="184" cy="108" r="15" fill="#48a359" />
            <circle cx="178" cy="142" r="14" fill="#6fd17d" />
            <ArrowLink x1={180} y1={54} x2={180} y2={154} active />
          </>
        ) : (
          <path d="M164 94l32 22m0 -22l-32 22" stroke="#c84639" strokeWidth="4" strokeLinecap="round" />
        )}
      </g>
      <g transform="translate(86 42) scale(0.7)">
        <Squirrel x={0} y={0} />
      </g>
    </>
  );
}

const SCENES: Record<HabitatScene, (props: SceneRenderProps) => React.ReactElement> = {
  'pond-home': PondHomeScene,
  'tree-home': TreeHomeScene,
  'burrow-home': BurrowHomeScene,
  'desert-shelter': DesertShelterScene,
  'polar-warmth': PolarWarmthScene,
  'rainforest-layers': RainforestLayersScene,
  'marsh-feet': MarshFeetScene,
  'cactus-water': CactusWaterScene,
  'bark-camo': BarkCamoScene,
  'meadow-chain': MeadowChainScene,
  'pond-chain': PondChainScene,
  'chain-shift': ChainShiftScene,
  'pond-drought': PondDroughtScene,
  'river-buffer': RiverBufferScene,
  'forest-corridor': ForestCorridorScene,
};

export function HabitatBoard({
  visual,
  interactive,
  revealed,
}: HabitatBoardProps) {
  const { scene, start, result } = visual;
  const [position, setPosition] = useState(start);
  const gradId = useId().replace(/:/g, '');

  useEffect(() => {
    setPosition(start);
  }, [scene, start]);

  const frame = revealed ? result : position;
  const meta = SCENE_META[scene];
  const Scene = SCENES[scene];
  const canExplore = interactive && !revealed;
  const svgLabel = revealed
    ? meta.revealedLabel
    : canExplore
      ? `${meta.preRevealLabel}. ${meta.statuses[frame]}`
      : meta.preRevealLabel;

  return (
    <div
      className={`jr-habitat${canExplore ? ' jr-habitat-interactive' : ''}`}
      data-scene={scene}
      data-revealed={revealed ? 'true' : undefined}
    >
      <svg role="img" aria-label={svgLabel} viewBox="0 0 360 210">
        <defs>
          <linearGradient id={`${gradId}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#bceafa" />
            <stop offset="100%" stopColor="#eff9fe" />
          </linearGradient>
          <linearGradient id={`${gradId}-desert`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffe1a6" />
            <stop offset="100%" stopColor="#fff7e2" />
          </linearGradient>
          <linearGradient id={`${gradId}-polar`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#bfe2f7" />
            <stop offset="100%" stopColor="#eef9ff" />
          </linearGradient>
          <linearGradient id={`${gradId}-forest`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d9f4db" />
            <stop offset="100%" stopColor="#eef8e6" />
          </linearGradient>
        </defs>
        <Scene frame={frame} canTap={canExplore} onSelect={setPosition} gradId={gradId} />
        {revealed && <PillBadge x={meta.badge.x} y={meta.badge.y} text={meta.badge.text} />}
      </svg>

      {canExplore && (
        <>
          <div className="jr-habitat-status" role="status">
            {meta.statuses[frame]}
          </div>
          <div className="jr-habitat-controls" role="group" aria-label="Explore habitat">
            {meta.controls.map((label, index) => (
              <button
                key={label}
                type="button"
                aria-pressed={frame === index}
                onClick={() => setPosition(index)}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
