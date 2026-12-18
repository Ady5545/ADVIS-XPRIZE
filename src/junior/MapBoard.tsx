import React, { useEffect, useId, useState } from 'react';
import type { MapScene, MapVisual } from './maps.mts';
import './maps.css';

export interface MapBoardProps {
  visual: MapVisual;
  interactive: boolean;
  revealed: boolean;
}

type LandmarkId =
  | 'fire'
  | 'library'
  | 'pond'
  | 'park'
  | 'bakery'
  | 'school'
  | 'post'
  | 'market'
  | 'train';

type Cardinal = 'N' | 'E' | 'S' | 'W';

type LandmarkDef = {
  readonly id: LandmarkId;
  readonly name: string;
  readonly col: number;
  readonly row: number;
};

const GRID_X = 30;
const GRID_Y = 26;
const CELL = 58;
const COLS = ['A', 'B', 'C', 'D'] as const;
const ROWS = [1, 2, 3, 4] as const;

const colX = (c: number) => GRID_X + c * CELL + CELL / 2;
const rowY = (r: number) => GRID_Y + r * CELL + CELL / 2;
const cellPt = (c: number, r: number): [number, number] => [colX(c), rowY(r)];

const LANDMARKS: readonly LandmarkDef[] = [
  { id: 'fire', name: 'Fire Station', col: 1, row: 0 },
  { id: 'library', name: 'Library', col: 3, row: 0 },
  { id: 'pond', name: 'Pond', col: 0, row: 1 },
  { id: 'park', name: 'Park', col: 1, row: 1 },
  { id: 'bakery', name: 'Bakery', col: 2, row: 1 },
  { id: 'school', name: 'School', col: 3, row: 1 },
  { id: 'post', name: 'Post Office', col: 1, row: 2 },
  { id: 'market', name: 'Market', col: 3, row: 2 },
  { id: 'train', name: 'Train Stop', col: 2, row: 3 },
];

const LANDMARK_BY_ID = Object.fromEntries(LANDMARKS.map((lm) => [lm.id, lm])) as Record<
  LandmarkId,
  LandmarkDef
>;

type StreetDef = {
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly vertical?: boolean;
};

const STREETS: readonly StreetDef[] = [
  { name: 'North Rd', x: colX(2), y: rowY(0) - 9 },
  { name: 'Main St', x: (colX(1) + colX(2)) / 2, y: rowY(1) - 8 },
  { name: 'River Rd', x: colX(2), y: rowY(2) - 9 },
  { name: 'South Ln', x: colX(3) - 6, y: rowY(3) - 9 },
  { name: 'Bridge St', x: colX(1) - 8, y: (rowY(2) + rowY(3)) / 2, vertical: true },
  { name: 'Oak Ave', x: colX(3) + 8, y: (rowY(2) + rowY(3)) / 2, vertical: true },
];

type SceneMeta = {
  readonly preRevealLabel: string;
  readonly revealedLabel: string;
  readonly defaultStatus: string;
  readonly callout: string;
  readonly anchor?: LandmarkId;
  readonly buttons?: readonly { readonly id: string; readonly label: string }[];
  readonly statusFor?: Readonly<Record<string, string>>;
};

const SCENE_META: Record<MapScene, SceneMeta> = {
  'symbols-key': {
    preRevealLabel:
      'Sunberry Town map showing labelled buildings, a wavy blue ribbon across the middle, bridges, and a Map Key',
    revealedLabel: 'Blueberry River identified from the blue wavy symbol in the Map Key',
    defaultStatus: 'Tap a Map Key control to highlight its symbol on Sunberry Town.',
    callout: 'Blueberry River',
    buttons: [
      { id: 'river', label: 'River symbol' },
      { id: 'bridge', label: 'Bridge symbol' },
      { id: 'park', label: 'Park symbol' },
    ],
    statusFor: {
      river: 'Highlighted the blue wavy symbol in the Map Key and across the middle of town.',
      bridge: 'Highlighted the stone arch bridge crossing the middle of town.',
      park: 'Highlighted the green tree symbol at the Park on Main St.',
    },
  },
  'position-between': {
    preRevealLabel:
      'Sunberry Town map showing Pond, Park, Bakery, and School along Main St, plus a Map Key',
    revealedLabel: 'Bakery sits along Main St right between the Park and the School',
    defaultStatus: 'Tap landmarks to spotlight them and see what sits between them.',
    callout: 'Between: Bakery',
    buttons: [
      { id: 'park', label: 'Park' },
      { id: 'school', label: 'School' },
      { id: 'pond', label: 'Pond' },
    ],
    statusFor: {
      park: 'Spotlighted the Park along Main St.',
      school: 'Spotlighted the School at the east end of Main St.',
      pond: 'Spotlighted the Pond at the west end of Main St.',
    },
  },
  'position-across': {
    preRevealLabel:
      'Sunberry Town map showing the Park north of the Stone Bridge and buildings south of the river',
    revealedLabel: 'Post Office sits directly across the Stone Bridge from the Park',
    defaultStatus: 'Tap the Park or a bridge to see how to cross Blueberry River.',
    callout: 'Across bridge: Post Office',
    buttons: [
      { id: 'park', label: 'Park' },
      { id: 'stone-bridge', label: 'Stone Bridge' },
      { id: 'footbridge', label: 'Footbridge' },
    ],
    statusFor: {
      park: 'Spotlighted the Park on the north side of the river.',
      'stone-bridge': 'Spotlighted the Stone Bridge just south of the Park.',
      footbridge: 'Spotlighted the wooden Footbridge below the School.',
    },
  },
  'dir-which-way': {
    preRevealLabel:
      'Sunberry Town map with a compass pin on the Park and an N, E, S, W Compass Rose',
    revealedLabel: 'Fire Station is North of the Park',
    defaultStatus: 'Tap North, East, South, or West to shine the compass ray from the Park.',
    callout: 'North ↑ to Fire Station',
    anchor: 'park',
    buttons: [
      { id: 'N', label: 'North ↑' },
      { id: 'E', label: 'East →' },
      { id: 'S', label: 'South ↓' },
      { id: 'W', label: 'West ←' },
    ],
    statusFor: {
      N: 'Compass ray shines North toward the top of the map from the Park.',
      E: 'Compass ray shines East toward the right edge along Main St.',
      S: 'Compass ray shines South toward the bottom across the Stone Bridge.',
      W: 'Compass ray shines West toward the left edge of the map.',
    },
  },
  'dir-landmark': {
    preRevealLabel:
      'Sunberry Town map with a compass pin on the Post Office and an N, E, S, W Compass Rose',
    revealedLabel: 'Market lies East of the Post Office along River Rd',
    defaultStatus: 'Tap a compass button to shine a ray from the Post Office.',
    callout: 'East → Market',
    anchor: 'post',
    buttons: [
      { id: 'N', label: 'North ↑' },
      { id: 'E', label: 'East →' },
      { id: 'S', label: 'South ↓' },
      { id: 'W', label: 'West ←' },
    ],
    statusFor: {
      N: 'Compass ray points North back across the Stone Bridge.',
      E: 'Compass ray points East along River Rd toward the right edge.',
      S: 'Compass ray points South toward the bottom edge of town.',
      W: 'Compass ray points West toward the left edge of the map.',
    },
  },
  'dir-two-step': {
    preRevealLabel:
      'Sunberry Town map with a compass pin on the School and an N, E, S, W Compass Rose',
    revealedLabel: 'Walking 2 blocks West then 1 block North from School reaches the Fire Station',
    defaultStatus: 'Use the compass rays from the School to check West, North, South, and East.',
    callout: '2W, 1N → Fire Station',
    anchor: 'school',
    buttons: [
      { id: 'N', label: 'North ↑' },
      { id: 'E', label: 'East →' },
      { id: 'S', label: 'South ↓' },
      { id: 'W', label: 'West ←' },
    ],
    statusFor: {
      N: 'Compass ray points North toward the top edge of column D.',
      E: 'Compass ray points East past the right edge of the School.',
      S: 'Compass ray points South across the Footbridge.',
      W: 'Compass ray points West along Main St toward the Bakery and Park.',
    },
  },
  'coord-find-square': {
    preRevealLabel:
      'Sunberry Town map with a 4 by 4 letter-and-number grid from A1 to D4 and Library in the top right',
    revealedLabel: 'Library is located in grid square D1',
    defaultStatus: 'Pick a column (A–D) and row (1–4), or tap a grid square on the map.',
    callout: 'Library: D1',
  },
  'coord-lookup': {
    preRevealLabel:
      'Sunberry Town map with a 4 by 4 letter-and-number grid from A1 to D4',
    revealedLabel: 'Bakery sits in grid square C2',
    defaultStatus: 'Select a column and row to inspect any square on the grid.',
    callout: 'C2: Bakery',
  },
  'coord-shift': {
    preRevealLabel:
      'Sunberry Town map with a 4 by 4 grid from A1 to D4 and Pond marked at A2',
    revealedLabel: 'Moving 2 squares East and 2 squares South from A2 reaches square C4',
    defaultStatus: 'Trace columns East and rows South from A2 using the grid buttons or squares.',
    callout: 'A2 + 2E, 2S → C4',
    anchor: 'pond',
  },
  'route-follow': {
    preRevealLabel:
      'Sunberry Town map with named streets and a Blue Route from Pond along Main St and South on Bridge St',
    revealedLabel: 'Blue Route ends at the Post Office south of Stone Bridge',
    defaultStatus: 'Tap the route controls to trace the Blue Route across town.',
    callout: 'Ends: Post Office',
    anchor: 'pond',
    buttons: [
      { id: 'start', label: 'Start: Pond' },
      { id: 'blue', label: 'Trace Blue Route' },
    ],
    statusFor: {
      start: 'Starting point highlighted at the Pond on Main St.',
      blue: 'Traced the Blue Route East on Main St, then South on Bridge St across the Stone Bridge.',
    },
  },
  'route-detour': {
    preRevealLabel:
      'Sunberry Town map with named streets, a CLOSED sign on the Footbridge, and three candidate routes A, B, and C',
    revealedLabel: 'Route A safely detours via the Stone Bridge from School to Market',
    defaultStatus: 'Test Route A, Route B, or Route C to check where each path goes.',
    callout: 'Safe detour: Route A',
    anchor: 'school',
    buttons: [
      { id: 'A', label: 'Route A' },
      { id: 'B', label: 'Route B' },
      { id: 'C', label: 'Route C' },
    ],
    statusFor: {
      A: 'Route A runs West on Main St, crosses Stone Bridge South, and goes East on River Rd to Market.',
      B: 'Route B heads straight South across the Footbridge, where a CLOSED barrier blocks the road.',
      C: 'Route C goes North on Oak Ave to the Library and West on North Rd to the Fire Station.',
    },
  },
  'route-turn': {
    preRevealLabel:
      'Sunberry Town map with named streets and an Eastward walk arrow along Main St ending at the School corner',
    revealedLabel: 'Turning left while facing East aims North to the Library',
    defaultStatus: 'Walk East along Main St, then test a Left or Right turn at the School corner.',
    callout: 'Turn left → Library',
    anchor: 'pond',
    buttons: [
      { id: 'east', label: 'Walk East →' },
      { id: 'left', label: 'Test Left turn' },
      { id: 'right', label: 'Test Right turn' },
    ],
    statusFor: {
      east: 'Walking East toward the right edge along Main St up to the School corner.',
      left: 'Facing East and turning left aims straight North up Oak Ave.',
      right: 'Facing East and turning right aims straight South across the Footbridge.',
    },
  },
  'scale-single': {
    preRevealLabel:
      'Sunberry Town map with a 1 block equals 100 m Scale Bar and a path along Main St from Park to School',
    revealedLabel: 'Park to School spans 2 blocks, which equals 200 m',
    defaultStatus: 'Use the measure controls to count blocks along the path.',
    callout: '2 blocks = 200 m',
    anchor: 'park',
    buttons: [
      { id: 'unit', label: '1-block tape' },
      { id: 'full', label: 'Measure Park → School' },
    ],
    statusFor: {
      unit: 'Placed a 1-block tape beside the Scale Bar (1 block = 100 m).',
      full: 'Measured 2 map blocks along Main St from Park to School.',
    },
  },
  'scale-multi': {
    preRevealLabel:
      'Sunberry Town map with a 1 block equals 100 m Scale Bar and a walking route from Fire Station past Post Office to Market',
    revealedLabel: 'Fire Station to Post Office to Market spans 4 blocks, which equals 400 m',
    defaultStatus: 'Measure each leg or the full walk to count the total blocks.',
    callout: '4 blocks = 400 m',
    anchor: 'fire',
    buttons: [
      { id: 'south', label: 'South leg' },
      { id: 'east', label: 'East leg' },
      { id: 'full', label: 'Full walk' },
    ],
    statusFor: {
      south: 'South leg from Fire Station to Post Office measures 2 blocks.',
      east: 'East leg from Post Office to Market measures 2 blocks.',
      full: 'Full walk from Fire Station past Post Office to Market measures 4 blocks total.',
    },
  },
  'scale-compare': {
    preRevealLabel:
      'Sunberry Town map with a 1 block equals 200 m Scale Bar and Routes A and B from School to Train Stop',
    revealedLabel: 'Route A is 3 blocks and Route B is 5 blocks, making Route A 400 m shorter',
    defaultStatus: 'Measure Route A and Route B to compare their block counts.',
    callout: '2 fewer blocks = 400 m shorter',
    anchor: 'school',
    buttons: [
      { id: 'A', label: 'Measure Route A' },
      { id: 'B', label: 'Measure Route B' },
      { id: 'both', label: 'Compare both' },
    ],
    statusFor: {
      A: 'Route A via the Footbridge measures 3 blocks from School to Train Stop.',
      B: 'Route B via Main St and Stone Bridge measures 5 blocks from School to Train Stop.',
      both: 'Route A measures 3 blocks while Route B measures 5 blocks.',
    },
  },
};

function pointsToPath(pts: readonly [number, number][]): string {
  return pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
}

function LandmarkIcon({ id }: { id: LandmarkId }) {
  switch (id) {
    case 'fire':
      return (
        <g>
          <rect x="-13" y="-11" width="26" height="16" rx="3" fill="#fff4eb" stroke="#9d2922" strokeWidth="1.6" />
          <path d="M-15 -10L0 -20L15 -10Z" fill="#e5483b" stroke="#9d2922" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="0" cy="-3" r="4.5" fill="#ffd23f" stroke="#9d5812" strokeWidth="1.2" />
          <path d="M-2 -3h4" stroke="#9d2922" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case 'library':
      return (
        <g>
          <rect x="-13" y="-11" width="26" height="16" rx="3" fill="#f3ecff" stroke="#53338e" strokeWidth="1.6" />
          <path d="M-15 -10L0 -20L15 -10Z" fill="#7752c7" stroke="#53338e" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M-7 -6Q-3 -9 0 -6Q3 -9 7 -6V1Q3 -2 0 1Q-3 -2 -7 1Z" fill="#fffdf6" stroke="#53338e" strokeWidth="1.2" />
          <path d="M0 -6V1" stroke="#53338e" strokeWidth="1.1" />
        </g>
      );
    case 'pond':
      return (
        <g>
          <ellipse cx="0" cy="-4" rx="17" ry="11" fill="#59bdf2" stroke="#226c9a" strokeWidth="1.6" />
          <path d="M-8 -4Q-2 -7 4 -3" fill="none" stroke="#d9f5ff" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="7" cy="-5" r="4" fill="#63bf6d" stroke="#287344" strokeWidth="1" />
          <circle cx="-4" cy="-7" r="2.3" fill="#ffd94a" />
        </g>
      );
    case 'park':
      return (
        <g>
          <ellipse cx="0" cy="-2" rx="17" ry="11" fill="#9de088" stroke="#3c8a47" strokeWidth="1.4" />
          <circle cx="-7" cy="-9" r="6.5" fill="#46a358" stroke="#266838" strokeWidth="1.3" />
          <circle cx="7" cy="-8" r="6" fill="#57b665" stroke="#266838" strokeWidth="1.3" />
          <circle cx="0" cy="-13" r="7" fill="#3a924c" stroke="#266838" strokeWidth="1.3" />
          <rect x="-5" y="0" width="10" height="3.2" rx="1" fill="#b46b38" stroke="#6f3f1d" strokeWidth="1" />
        </g>
      );
    case 'bakery':
      return (
        <g>
          <rect x="-13" y="-10" width="26" height="15" rx="3" fill="#fff3e0" stroke="#9e521e" strokeWidth="1.6" />
          <path d="M-15 -10H15L12 -18H-12Z" fill="#f7894a" stroke="#9e521e" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M-5 -18V-10M5 -18V-10" stroke="#fff3e0" strokeWidth="2.5" />
          <ellipse cx="0" cy="-2" rx="6.5" ry="4" fill="#f3b24a" stroke="#8d4b18" strokeWidth="1.2" />
        </g>
      );
    case 'school':
      return (
        <g>
          <rect x="-14" y="-11" width="28" height="16" rx="3" fill="#ffe68a" stroke="#8f5c14" strokeWidth="1.6" />
          <path d="M-16 -10L0 -19L16 -10Z" fill="#e55a4a" stroke="#8f2d22" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M0 -19V-25M0 -25L7 -22.5L0 -20" fill="#ffd24a" stroke="#8f2d22" strokeWidth="1.2" strokeLinejoin="round" />
          <rect x="-3.5" y="-5" width="7" height="10" rx="1.2" fill="#8f5c14" />
        </g>
      );
    case 'post':
      return (
        <g>
          <rect x="-13" y="-11" width="26" height="16" rx="3" fill="#eef6ff" stroke="#1f538d" strokeWidth="1.6" />
          <path d="M-15 -10L0 -19L15 -10Z" fill="#3a85d6" stroke="#1f538d" strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="-7" y="-7" width="14" height="9" rx="1.5" fill="#fffdf7" stroke="#1f538d" strokeWidth="1.2" />
          <path d="M-7 -6.5L0 -1.5L7 -6.5" fill="none" stroke="#1f538d" strokeWidth="1.2" strokeLinejoin="round" />
        </g>
      );
    case 'market':
      return (
        <g>
          <rect x="-13" y="-10" width="26" height="15" rx="3" fill="#fff9ea" stroke="#8d3629" strokeWidth="1.6" />
          <path d="M-15 -10H15L12 -18H-12Z" fill="#e44c44" stroke="#8d3629" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M-6 -18V-10M2 -18V-10M10 -18V-10" stroke="#fff9ea" strokeWidth="2.5" />
          <circle cx="-4" cy="-2" r="3" fill="#ff9e2c" />
          <circle cx="3" cy="-2" r="3" fill="#63bf56" />
        </g>
      );
    case 'train':
      return (
        <g>
          <rect x="-14" y="-11" width="28" height="15" rx="3" fill="#dff8f3" stroke="#176359" strokeWidth="1.6" />
          <path d="M-16 -11H16L13 -18H-13Z" fill="#239e8c" stroke="#176359" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="-6" y="-8" width="12" height="9" rx="2" fill="#2e4a73" />
          <rect x="-4" y="-6" width="8" height="3.5" rx="1" fill="#aee8ff" />
          <path d="M-14 5H14" stroke="#5b697a" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
  }
}

function SegmentTicks({
  pts,
  color,
  offset = 0,
  numbered = true,
}: {
  pts: readonly [number, number][];
  color: string;
  offset?: number;
  numbered?: boolean;
}) {
  const segments: { mx: number; my: number; n: number; x1: number; y1: number; x2: number; y2: number }[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    segments.push({
      mx: (x1 + x2) / 2 + offset,
      my: (y1 + y2) / 2 + offset,
      n: i + 1,
      x1: x1 + offset,
      y1: y1 + offset,
      x2: x2 + offset,
      y2: y2 + offset,
    });
  }
  return (
    <g pointerEvents="none">
      {segments.map((seg) => (
        <g key={seg.n}>
          <line
            x1={seg.x1}
            y1={seg.y1}
            x2={seg.x2}
            y2={seg.y2}
            stroke={color}
            strokeWidth="5"
            strokeDasharray="6 4"
            strokeLinecap="round"
          />
          {numbered && (
            <>
              <circle cx={seg.mx} cy={seg.my} r="8" fill="#ffffff" stroke={color} strokeWidth="2" />
              <text
                x={seg.mx}
                y={seg.my + 3.2}
                textAnchor="middle"
                fontSize="9"
                fontWeight="900"
                fill={color}
                fontFamily="system-ui, sans-serif"
              >
                {seg.n}
              </text>
            </>
          )}
        </g>
      ))}
    </g>
  );
}

function PillCallout({ x, y, text }: { x: number; y: number; text: string }) {
  const width = Math.max(96, text.length * 6.8 + 20);
  return (
    <g className="jr-maps-callout" transform={`translate(${x} ${y})`} pointerEvents="none">
      <rect x={-width / 2} y={-11} width={width} height="22" rx="11" fill="#175c3e" stroke="#0d3d28" strokeWidth="1.8" />
      <text
        y="3.8"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="11"
        fontWeight="850"
        fontFamily="system-ui, sans-serif"
      >
        {text}
      </text>
    </g>
  );
}

function rayEnd(c: number, r: number, dir: Cardinal): [number, number] {
  const [x, y] = cellPt(c, r);
  switch (dir) {
    case 'N':
      return [x, GRID_Y + 10];
    case 'S':
      return [x, GRID_Y + CELL * 4 - 10];
    case 'E':
      return [GRID_X + CELL * 4 - 10, y];
    case 'W':
      return [GRID_X + 10, y];
  }
}

export function MapBoard({ visual, interactive, revealed }: MapBoardProps) {
  const { scene, mode, grade } = visual;
  const meta = SCENE_META[scene];
  const uid = useId().replace(/:/g, '');
  const canExplore = interactive && !revealed;

  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [gridCol, setGridCol] = useState<number | null>(null);
  const [gridRow, setGridRow] = useState<number | null>(null);

  useEffect(() => {
    setSelectedAction(null);
    setGridCol(null);
    setGridRow(null);
  }, [scene]);

  const gridStatus = (() => {
    if (gridCol !== null && gridRow !== null) {
      return `Grid square ${COLS[gridCol]}${ROWS[gridRow]}: Column ${COLS[gridCol]} meets Row ${ROWS[gridRow]}.`;
    }
    if (gridCol !== null) {
      return `Column ${COLS[gridCol]} highlighted. Pick a Row (1–4) to meet at one square.`;
    }
    if (gridRow !== null) {
      return `Row ${ROWS[gridRow]} highlighted. Pick a Column (A–D) to meet at one square.`;
    }
    return meta.defaultStatus;
  })();

  const statusText =
    mode === 'grid'
      ? gridStatus
      : selectedAction && meta.statusFor?.[selectedAction]
        ? meta.statusFor[selectedAction]
        : meta.defaultStatus;

  const svgLabel = revealed
    ? meta.revealedLabel
    : canExplore
      ? `${meta.preRevealLabel}. ${statusText}`
      : meta.preRevealLabel;

  const activeDir = (
    revealed
      ? scene === 'dir-which-way'
        ? 'N'
        : scene === 'dir-landmark'
          ? 'E'
          : scene === 'dir-two-step'
            ? 'N'
            : null
      : canExplore && mode === 'compass'
        ? (selectedAction as Cardinal | null)
        : null
  ) as Cardinal | null;

  const highlightedLandmarks = new Set<LandmarkId>();
  if (revealed) {
    if (scene === 'position-between' || scene === 'coord-lookup') highlightedLandmarks.add('bakery');
    if (scene === 'position-across' || scene === 'route-follow') highlightedLandmarks.add('post');
    if (scene === 'dir-which-way' || scene === 'dir-two-step') highlightedLandmarks.add('fire');
    if (scene === 'dir-landmark' || scene === 'route-detour') highlightedLandmarks.add('market');
    if (scene === 'coord-find-square' || scene === 'route-turn') highlightedLandmarks.add('library');
    if (scene === 'coord-shift' || scene === 'scale-compare') highlightedLandmarks.add('train');
    if (scene === 'scale-single') highlightedLandmarks.add('school');
    if (scene === 'scale-multi') highlightedLandmarks.add('market');
  } else if (canExplore && selectedAction) {
    if (selectedAction === 'park') highlightedLandmarks.add('park');
    if (selectedAction === 'school') highlightedLandmarks.add('school');
    if (selectedAction === 'pond' || selectedAction === 'start') highlightedLandmarks.add('pond');
  }

  const riverHighlighted =
    (revealed && scene === 'symbols-key') || (canExplore && selectedAction === 'river');
  const stoneBridgeHighlighted =
    canExplore && (selectedAction === 'bridge' || selectedAction === 'stone-bridge');
  const footbridgeHighlighted = canExplore && selectedAction === 'footbridge';

  // Route paths
  const routeBluePts: [number, number][] = [cellPt(0, 1), cellPt(1, 1), cellPt(1, 2)];
  const routeDetourAPts: [number, number][] = [cellPt(3, 1), cellPt(1, 1), cellPt(1, 2), cellPt(3, 2)];
  const routeDetourBPts: [number, number][] = [cellPt(3, 1), cellPt(3, 2)];
  const routeDetourCPts: [number, number][] = [cellPt(3, 1), cellPt(3, 0), cellPt(1, 0)];
  const routeWalkEastPts: [number, number][] = [cellPt(0, 1), cellPt(3, 1)];
  const scaleSinglePts: [number, number][] = [cellPt(1, 1), cellPt(2, 1), cellPt(3, 1)];
  const scaleMultiSouthPts: [number, number][] = [cellPt(1, 0), cellPt(1, 1), cellPt(1, 2)];
  const scaleMultiEastPts: [number, number][] = [cellPt(1, 2), cellPt(2, 2), cellPt(3, 2)];
  const scaleCompareAPts: [number, number][] = [cellPt(3, 1), cellPt(3, 2), cellPt(3, 3), cellPt(2, 3)];
  const scaleCompareBPts: [number, number][] = [
    cellPt(3, 1),
    cellPt(2, 1),
    cellPt(1, 1),
    cellPt(1, 2),
    cellPt(1, 3),
    cellPt(2, 3),
  ];

  const showDetourA =
    scene === 'route-detour' && (revealed || !canExplore || !selectedAction || selectedAction === 'A');
  const showDetourB =
    scene === 'route-detour' && !revealed && (!canExplore || !selectedAction || selectedAction === 'B');
  const showDetourC =
    scene === 'route-detour' && !revealed && (!canExplore || !selectedAction || selectedAction === 'C');

  return (
    <div
      className={`jr-maps${canExplore ? ' jr-maps-interactive' : ''}`}
      data-scene={scene}
      data-mode={mode}
      data-revealed={revealed ? 'true' : undefined}
    >
      <div className="jr-town" role="img" aria-label={svgLabel}>
      <svg viewBox="0 0 272 272" aria-hidden="true">
        <defs>
          <clipPath id={`${uid}-map`}>
            <rect x={GRID_X} y={GRID_Y} width={CELL * 4} height={CELL * 4} rx="12" />
          </clipPath>
          <marker
            id={`${uid}-arrow-gold`}
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto"
          >
            <path d="M0 1L9 5L0 9Z" fill="#d97706" />
          </marker>
          <marker
            id={`${uid}-arrow-blue`}
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto"
          >
            <path d="M0 1L9 5L0 9Z" fill="#1d4ed8" />
          </marker>
          <marker
            id={`${uid}-arrow-green`}
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto"
          >
            <path d="M0 1L9 5L0 9Z" fill="#15803d" />
          </marker>
        </defs>

        {/* Outer board backdrop */}
        <rect width="272" height="272" rx="18" fill="#f7f2e3" />

        {/* Top Title or Revealed Callout */}
        {revealed ? (
          <PillCallout x={GRID_X + CELL * 2} y={14} text={meta.callout} />
        ) : (
          <text
            x={GRID_X + CELL * 2}
            y={mode === 'grid' ? 11 : 17}
            textAnchor="middle"
            fill="#1f3b4d"
            fontSize={mode === 'grid' ? '9.5' : '12.5'}
            fontWeight="850"
            fontFamily="system-ui, sans-serif"
          >
            Sunberry Town
          </text>
        )}

        {/* Column & Row labels in Grid mode (Class 3) */}
        {mode === 'grid' && (
          <g fontFamily="system-ui, sans-serif" fontSize="11.5" fontWeight="900" fill="#1f4968">
            {COLS.map((letter, c) => (
              <text key={letter} x={colX(c)} y={22} textAnchor="middle">
                {letter}
              </text>
            ))}
            {ROWS.map((num, r) => (
              <text key={num} x={16} y={rowY(r) + 4} textAnchor="middle">
                {num}
              </text>
            ))}
          </g>
        )}

        {/* Map Canvas */}
        <g clipPath={`url(#${uid}-map)`}>
          {/* Meadow ground */}
          <rect x={GRID_X} y={GRID_Y} width={CELL * 4} height={CELL * 4} fill="#cfecc1" />
          <path d="M36 44q22-10 42 0M168 42q18-8 36 0M48 214q24-10 46 0" stroke="#b6dc9f" strokeWidth="3" fill="none" strokeLinecap="round" />

          {/* Grid Highlights (Class 3) */}
          {mode === 'grid' && canExplore && gridCol !== null && (
            <rect
              x={GRID_X + gridCol * CELL}
              y={GRID_Y}
              width={CELL}
              height={CELL * 4}
              fill="#38bdf8"
              fillOpacity="0.22"
            />
          )}
          {mode === 'grid' && canExplore && gridRow !== null && (
            <rect
              x={GRID_X}
              y={GRID_Y + gridRow * CELL}
              width={CELL * 4}
              height={CELL}
              fill="#fbbf24"
              fillOpacity="0.22"
            />
          )}

          {/* Streets (casing + road fill) */}
          <g strokeLinecap="round" strokeLinejoin="round" fill="none">
            {/* Road border casing */}
            <g stroke="#cbb994" strokeWidth="11">
              <path d={`M${colX(1)} ${rowY(0)}H${colX(3)}`} />
              <path d={`M${colX(0)} ${rowY(1)}H${colX(3)}`} />
              <path d={`M${colX(1)} ${rowY(2)}H${colX(3)}`} />
              <path d={`M${colX(1)} ${rowY(3)}H${colX(3)}`} />
              <path d={`M${colX(1)} ${rowY(0)}V${rowY(3)}`} />
              <path d={`M${colX(3)} ${rowY(0)}V${rowY(3)}`} />
            </g>
            {/* Road surface */}
            <g stroke="#f6edd7" strokeWidth="7.5">
              <path d={`M${colX(1)} ${rowY(0)}H${colX(3)}`} />
              <path d={`M${colX(0)} ${rowY(1)}H${colX(3)}`} />
              <path d={`M${colX(1)} ${rowY(2)}H${colX(3)}`} />
              <path d={`M${colX(1)} ${rowY(3)}H${colX(3)}`} />
              <path d={`M${colX(1)} ${rowY(0)}V${rowY(3)}`} />
              <path d={`M${colX(3)} ${rowY(0)}V${rowY(3)}`} />
            </g>
          </g>

          {/* Blueberry River across boundary between Row 2 and Row 3 (y = 142) */}
          <path
            d="M26 141Q78 134 128 142T230 140T270 142"
            fill="none"
            stroke={riverHighlighted ? '#fde047' : '#2a85b8'}
            strokeWidth={riverHighlighted ? 20 : 15}
            strokeLinecap="round"
          />
          <path
            d="M26 141Q78 134 128 142T230 140T270 142"
            fill="none"
            stroke="#59bcf0"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M44 140h18M92 141h16M156 142h24M202 140h14"
            fill="none"
            stroke="#d4f3ff"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Stone Bridge (Col B, x = 117) */}
          <g>
            {stoneBridgeHighlighted && (
              <rect x={colX(1) - 12} y={130} width="24" height="24" rx="6" fill="#fde047" />
            )}
            <rect x={colX(1) - 8} y={132} width="16" height="20" rx="3" fill="#d9d4c7" stroke="#5f5b52" strokeWidth="1.6" />
            <path d={`M${colX(1) - 8} 138H${colX(1) + 8}M${colX(1) - 8} 146H${colX(1) + 8}`} stroke="#8a8478" strokeWidth="1" />
          </g>

          {/* Footbridge (Col D, x = 233) */}
          <g>
            {footbridgeHighlighted && (
              <rect x={colX(3) - 12} y={130} width="24" height="24" rx="6" fill="#fde047" />
            )}
            <rect x={colX(3) - 7} y={132} width="14" height="20" rx="2" fill="#d69c5d" stroke="#75481d" strokeWidth="1.6" />
            <path d={`M${colX(3) - 6} 137H${colX(3) + 6}M${colX(3) - 6} 142H${colX(3) + 6}M${colX(3) - 6} 147H${colX(3) + 6}`} stroke="#75481d" strokeWidth="1.2" />
            {scene === 'route-detour' && (
              <g>
                <rect x={colX(3) - 19} y={136} width="38" height="12" rx="3" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.4" />
                <text
                  x={colX(3)}
                  y={144.8}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="7.2"
                  fontWeight="900"
                  fontFamily="system-ui, sans-serif"
                >
                  CLOSED
                </text>
              </g>
            )}
          </g>

          {/* Grid lines & interactive cells (Class 3) */}
          {mode === 'grid' && (
            <g>
              {[1, 2, 3].map((i) => (
                <React.Fragment key={i}>
                  <line
                    x1={GRID_X + i * CELL}
                    y1={GRID_Y}
                    x2={GRID_X + i * CELL}
                    y2={GRID_Y + CELL * 4}
                    stroke="#3b6e8c"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                    opacity="0.7"
                  />
                  <line
                    x1={GRID_X}
                    y1={GRID_Y + i * CELL}
                    x2={GRID_X + CELL * 4}
                    y2={GRID_Y + i * CELL}
                    stroke="#3b6e8c"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                    opacity="0.7"
                  />
                </React.Fragment>
              ))}
              {canExplore &&
                ROWS.map((_, r) =>
                  COLS.map((__, c) => (
                    <rect
                      key={`${c}-${r}`}
                      x={GRID_X + c * CELL}
                      y={GRID_Y + r * CELL}
                      width={CELL}
                      height={CELL}
                      fill="transparent"
                      className="jr-maps-hotspot"
                      onClick={() => {
                        setGridCol(c);
                        setGridRow(r);
                      }}
                    />
                  )),
                )}
              {canExplore && gridCol !== null && gridRow !== null && (
                <rect
                  x={GRID_X + gridCol * CELL + 2}
                  y={GRID_Y + gridRow * CELL + 2}
                  width={CELL - 4}
                  height={CELL - 4}
                  rx="6"
                  fill="none"
                  stroke="#0f766e"
                  strokeWidth="3"
                />
              )}
              {revealed && (
                <>
                  {scene === 'coord-shift' && (
                    <path
                      d={pointsToPath([cellPt(0, 1), cellPt(2, 1), cellPt(2, 3)])}
                      fill="none"
                      stroke="#15803d"
                      strokeWidth="3.5"
                      strokeDasharray="6 4"
                      markerEnd={`url(#${uid}-arrow-green)`}
                    />
                  )}
                  <rect
                    x={
                      GRID_X +
                      (scene === 'coord-find-square' ? 3 : scene === 'coord-lookup' ? 2 : 2) * CELL +
                      2
                    }
                    y={
                      GRID_Y +
                      (scene === 'coord-find-square' ? 0 : scene === 'coord-lookup' ? 1 : 3) * CELL +
                      2
                    }
                    width={CELL - 4}
                    height={CELL - 4}
                    rx="6"
                    fill="#22c55e"
                    fillOpacity="0.16"
                    stroke="#15803d"
                    strokeWidth="3"
                  />
                </>
              )}
            </g>
          )}

          {/* Street labels (always readable on routes, subtle elsewhere) */}
          {(mode === 'routes' || mode === 'scale' || grade <= 2) && (
            <g pointerEvents="none">
              {STREETS.map((st) => (
                <text
                  key={st.name}
                  x={st.x}
                  y={st.y}
                  textAnchor="middle"
                  transform={st.vertical ? `rotate(-90 ${st.x} ${st.y})` : undefined}
                  fill="#615238"
                  fontSize="6.8"
                  fontWeight="800"
                  fontFamily="system-ui, sans-serif"
                >
                  {st.name}
                </text>
              ))}
            </g>
          )}

          {/* Route Overlays (Class 4) */}
          {scene === 'route-follow' && (
            <path
              d={pointsToPath(routeBluePts)}
              fill="none"
              stroke={revealed || selectedAction === 'blue' ? '#1d4ed8' : '#3b82f6'}
              strokeWidth={selectedAction === 'blue' || revealed ? 4.8 : 3.6}
              strokeDasharray="7 4"
              strokeLinecap="round"
              markerEnd={`url(#${uid}-arrow-blue)`}
            />
          )}

          {scene === 'route-detour' && (
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              {showDetourC && (
                <path
                  d={pointsToPath(routeDetourCPts)}
                  stroke="#7e22ce"
                  strokeWidth={selectedAction === 'C' ? 4.5 : 3}
                  strokeDasharray="5 4"
                  transform="translate(0 -3)"
                />
              )}
              {showDetourB && (
                <path
                  d={pointsToPath(routeDetourBPts)}
                  stroke="#d97706"
                  strokeWidth={selectedAction === 'B' ? 4.5 : 3}
                  strokeDasharray="5 4"
                  transform="translate(-4 0)"
                />
              )}
              {showDetourA && (
                <path
                  d={pointsToPath(routeDetourAPts)}
                  stroke={revealed ? '#15803d' : '#0f766e'}
                  strokeWidth={revealed || selectedAction === 'A' ? 4.8 : 3.4}
                  strokeDasharray="7 4"
                  transform="translate(0 3)"
                />
              )}
            </g>
          )}

          {scene === 'route-turn' && (
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path
                d={pointsToPath(routeWalkEastPts)}
                stroke="#1d4ed8"
                strokeWidth={selectedAction === 'east' ? 5 : 4}
                markerEnd={`url(#${uid}-arrow-blue)`}
              />
              {(revealed || (canExplore && selectedAction === 'left')) && (
                <path
                  d={`M${colX(3)} ${rowY(1) - 4}V${rowY(0) + 12}`}
                  stroke={revealed ? '#15803d' : '#0f766e'}
                  strokeWidth="4.2"
                  strokeDasharray="6 4"
                  markerEnd={`url(#${uid}-arrow-green)`}
                />
              )}
              {canExplore && !revealed && selectedAction === 'right' && (
                <path
                  d={`M${colX(3)} ${rowY(1) + 4}V${rowY(2) - 12}`}
                  stroke="#d97706"
                  strokeWidth="4.2"
                  strokeDasharray="6 4"
                  markerEnd={`url(#${uid}-arrow-gold)`}
                />
              )}
            </g>
          )}

          {/* Scale Overlays (Class 5) */}
          {scene === 'scale-single' && (
            <g>
              {canExplore && (selectedAction === 'full' || selectedAction === 'unit') ? (
                <SegmentTicks
                  pts={selectedAction === 'unit' ? [cellPt(1, 1), cellPt(2, 1)] : scaleSinglePts}
                  color="#1d4ed8"
                />
              ) : (
                <path
                  d={pointsToPath(scaleSinglePts)}
                  fill="none"
                  stroke={revealed ? '#15803d' : '#2563eb'}
                  strokeWidth="4.2"
                  strokeDasharray="6 4"
                />
              )}
            </g>
          )}

          {scene === 'scale-multi' && (
            <g>
              {canExplore && selectedAction === 'south' && (
                <SegmentTicks pts={scaleMultiSouthPts} color="#1d4ed8" />
              )}
              {canExplore && selectedAction === 'east' && (
                <SegmentTicks pts={scaleMultiEastPts} color="#0f766e" />
              )}
              {canExplore && selectedAction === 'full' && (
                <SegmentTicks pts={[...scaleMultiSouthPts, ...scaleMultiEastPts.slice(1)]} color="#1d4ed8" />
              )}
              {(revealed || !canExplore || !selectedAction) && (
                <path
                  d={pointsToPath([...scaleMultiSouthPts, ...scaleMultiEastPts.slice(1)])}
                  fill="none"
                  stroke={revealed ? '#15803d' : '#2563eb'}
                  strokeWidth="4.2"
                  strokeDasharray="6 4"
                />
              )}
            </g>
          )}

          {scene === 'scale-compare' && (
            <g>
              {canExplore && selectedAction === 'A' && (
                <SegmentTicks pts={scaleCompareAPts} color="#0f766e" offset={4} />
              )}
              {canExplore && selectedAction === 'B' && (
                <SegmentTicks pts={scaleCompareBPts} color="#7e22ce" offset={-4} />
              )}
              {canExplore && selectedAction === 'both' && (
                <>
                  <SegmentTicks pts={scaleCompareAPts} color="#0f766e" offset={4} />
                  <SegmentTicks pts={scaleCompareBPts} color="#7e22ce" offset={-4} />
                </>
              )}
              {(revealed || !canExplore || !selectedAction) && (
                <>
                  <path
                    d={pointsToPath(scaleCompareBPts)}
                    fill="none"
                    stroke="#7e22ce"
                    strokeWidth="3.2"
                    strokeDasharray="5 4"
                    opacity={revealed ? 0.55 : 0.9}
                  />
                  <path
                    d={pointsToPath(scaleCompareAPts)}
                    fill="none"
                    stroke={revealed ? '#15803d' : '#0f766e'}
                    strokeWidth={revealed ? 4.8 : 3.8}
                    strokeDasharray="6 4"
                  />
                </>
              )}
            </g>
          )}

          {/* Compass Ray (Class 2) */}
          {mode === 'compass' && meta.anchor && activeDir && (
            <line
              x1={colX(LANDMARK_BY_ID[meta.anchor].col)}
              y1={rowY(LANDMARK_BY_ID[meta.anchor].row)}
              x2={rayEnd(LANDMARK_BY_ID[meta.anchor].col, LANDMARK_BY_ID[meta.anchor].row, activeDir)[0]}
              y2={rayEnd(LANDMARK_BY_ID[meta.anchor].col, LANDMARK_BY_ID[meta.anchor].row, activeDir)[1]}
              stroke={revealed ? '#15803d' : '#d97706'}
              strokeWidth="4.2"
              strokeDasharray="6 4"
              markerEnd={`url(#${uid}-arrow-${revealed ? 'green' : 'gold'})`}
            />
          )}

          {/* Two-step revealed path for Class 2 Stage 3 */}
          {revealed && scene === 'dir-two-step' && (
            <path
              d={pointsToPath([cellPt(3, 1), cellPt(1, 1), cellPt(1, 0)])}
              fill="none"
              stroke="#15803d"
              strokeWidth="4"
              strokeDasharray="6 4"
              markerEnd={`url(#${uid}-arrow-green)`}
            />
          )}

          {/* Landmarks */}
          {LANDMARKS.map((lm) => {
            const [cx, cy] = cellPt(lm.col, lm.row);
            const isAnchor = meta.anchor === lm.id;
            const isLit = highlightedLandmarks.has(lm.id);
            const pillW = Math.max(36, lm.name.length * 5.55 + 8);
            return (
              <g key={lm.id} transform={`translate(${cx} ${cy})`}>
                {(isLit || (isAnchor && !revealed)) && (
                  <circle
                    cx="0"
                    cy="-4"
                    r="21"
                    fill={isLit ? (revealed ? '#bbf7d0' : '#fef08a') : 'none'}
                    fillOpacity={isLit ? '0.65' : undefined}
                    stroke={isLit ? (revealed ? '#15803d' : '#ca8a04') : '#1d4ed8'}
                    strokeWidth="2.5"
                    strokeDasharray={isAnchor && !isLit ? '4 3' : undefined}
                  />
                )}
                <LandmarkIcon id={lm.id} />
                <rect
                  x={-pillW / 2}
                  y={10}
                  width={pillW}
                  height="12"
                  rx="6"
                  fill={isLit && revealed ? '#166534' : '#fffdf7'}
                  stroke={isLit && revealed ? '#0d3d28' : '#7b8a99'}
                  strokeWidth="1"
                />
                <text
                  y="18.6"
                  textAnchor="middle"
                  fill={isLit && revealed ? '#ffffff' : '#182b44'}
                  fontSize="9.2"
                  fontWeight="850"
                  fontFamily="system-ui, sans-serif"
                >
                  {lm.name}
                </text>
              </g>
            );
          })}
        </g>

        {/* Map Canvas Border */}
        <rect
          x={GRID_X}
          y={GRID_Y}
          width={CELL * 4}
          height={CELL * 4}
          rx="12"
          fill="none"
          stroke="#7f9580"
          strokeWidth="2"
        />

      </svg>
      <svg viewBox="33 4 90 88" aria-hidden="true">
          <g transform="translate(78 48)">
            <circle r="34" fill="#f3f8fc" stroke="#9db6c9" strokeWidth="1.6" />
            <path d="M0 -24L6 -6L0 -10L-6 -6Z" fill={activeDir === 'N' ? '#15803d' : '#dc2626'} />
            <path d="M0 24L6 6L0 10L-6 6Z" fill={activeDir === 'S' ? '#d97706' : '#476885'} />
            <path d="M24 0L6 6L10 0L6 -6Z" fill={activeDir === 'E' ? '#d97706' : '#476885'} />
            <path d="M-24 0L-6 6L-10 0L-6 -6Z" fill={activeDir === 'W' ? '#d97706' : '#476885'} />
            <circle r="3.5" fill="#1e3a5f" />
            <g fontFamily="system-ui, sans-serif" fontSize="10" fontWeight="900" textAnchor="middle">
              <text x="0" y="-26" fill={activeDir === 'N' ? '#15803d' : '#b91c1c'}>
                N
              </text>
              <text x="0" y="32" fill={activeDir === 'S' ? '#b45309' : '#1e3a5f'}>
                S
              </text>
              <text x="28" y="3.5" fill={activeDir === 'E' ? '#b45309' : '#1e3a5f'}>
                E
              </text>
              <text x="-28" y="3.5" fill={activeDir === 'W' ? '#b45309' : '#1e3a5f'}>
                W
              </text>
            </g>
          </g>

      </svg>
      <svg viewBox="0 98 156 136" aria-hidden="true">
          {mode === 'symbols' && (
            <g transform="translate(14 111)" fontFamily="system-ui, sans-serif" fontSize="9.5" fontWeight="800" fill="#1e354d">
              <text x="64" y="0" textAnchor="middle" fill="#47596c" fontSize="9" letterSpacing="0.5">
                MAP KEY
              </text>
              {[
                { key: 'river', y: 20, label: 'Blueberry River' },
                { key: 'bridge', y: 46, label: 'Stone Bridge' },
                { key: 'park', y: 72, label: 'Park (Trees)' },
                { key: 'library', y: 98, label: 'Library (Book)' },
              ].map((item) => {
                const hit =
                  (item.key === 'river' && riverHighlighted) ||
                  (item.key === 'bridge' && stoneBridgeHighlighted) ||
                  (item.key === 'park' && highlightedLandmarks.has('park'));
                return (
                  <g key={item.key} transform={`translate(0 ${item.y})`}>
                    {hit && <rect x="-5" y="-11" width="138" height="22" rx="7" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.2" />}
                    {item.key === 'river' && (
                      <path d="M2 0Q10 -5 18 0T30 0" fill="none" stroke="#399fd6" strokeWidth="5" strokeLinecap="round" />
                    )}
                    {item.key === 'bridge' && (
                      <rect x="6" y="-6" width="18" height="12" rx="2" fill="#d9d4c7" stroke="#5f5b52" strokeWidth="1.4" />
                    )}
                    {item.key === 'park' && (
                      <g transform="translate(15 0) scale(0.55)">
                        <circle cx="-6" cy="0" r="7" fill="#46a358" />
                        <circle cx="6" cy="0" r="7" fill="#57b665" />
                      </g>
                    )}
                    {item.key === 'library' && (
                      <g transform="translate(15 2) scale(0.65)">
                        <path d="M-9 -6Q-4 -9 0 -6Q4 -9 9 -6V4Q4 1 0 4Q-4 1 -9 4Z" fill="#7752c7" />
                      </g>
                    )}
                    <text x="36" y="3.5">
                      {item.label}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {mode === 'compass' && (
            <g transform="translate(78 113)" textAnchor="middle" fontFamily="system-ui, sans-serif">
              <text y="0" fill="#47596c" fontSize="9" fontWeight="850">
                COMPASS GUIDE
              </text>
              <g fontSize="10" fontWeight="800" fill="#1e354d">
                <text y="24">N = Up (Top)</text>
                <text y="44">E = Right</text>
                <text y="64">S = Down (Bottom)</text>
                <text y="84">W = Left</text>
              </g>
            </g>
          )}

          {mode === 'grid' && (
            <g transform="translate(78 113)" textAnchor="middle" fontFamily="system-ui, sans-serif">
              <text y="0" fill="#47596c" fontSize="9" fontWeight="850">
                GRID GUIDE
              </text>
              <text y="22" fontSize="9.5" fontWeight="800" fill="#1e354d">
                1. Column letter (A–D)
              </text>
              <text y="38" fontSize="9.5" fontWeight="800" fill="#1e354d">
                2. Row number (1–4)
              </text>
              {canExplore && gridCol !== null && gridRow !== null && (
                <g transform="translate(0 72)">
                  <rect x="-42" y="-14" width="84" height="28" rx="10" fill="#e6f7f4" stroke="#0f766e" strokeWidth="1.8" />
                  <text y="4" fontSize="13" fontWeight="900" fill="#0f766e">
                    {COLS[gridCol]}
                    {ROWS[gridRow]}
                  </text>
                </g>
              )}
            </g>
          )}

          {mode === 'routes' && (
            <g transform="translate(14 113)" fontFamily="system-ui, sans-serif" fontSize="9.2" fontWeight="800" fill="#1e354d">
              <text x="64" y="0" textAnchor="middle" fill="#47596c" fontSize="9">
                ROUTE KEY
              </text>
              {scene === 'route-follow' && (
                <g transform="translate(0 26)">
                  <line x1="4" y1="0" x2="32" y2="0" stroke="#1d4ed8" strokeWidth="4" strokeDasharray="6 3" />
                  <text x="40" y="3.5">Blue Route</text>
                </g>
              )}
              {scene === 'route-detour' && (
                <>
                  <g transform="translate(0 24)">
                    <line x1="4" y1="0" x2="30" y2="0" stroke="#0f766e" strokeWidth="4" strokeDasharray="5 3" />
                    <text x="38" y="3.5">Route A</text>
                  </g>
                  <g transform="translate(0 46)">
                    <line x1="4" y1="0" x2="30" y2="0" stroke="#d97706" strokeWidth="4" strokeDasharray="5 3" />
                    <text x="38" y="3.5">Route B</text>
                  </g>
                  <g transform="translate(0 68)">
                    <line x1="4" y1="0" x2="30" y2="0" stroke="#7e22ce" strokeWidth="4" strokeDasharray="5 3" />
                    <text x="38" y="3.5">Route C</text>
                  </g>
                  <g transform="translate(0 92)">
                    <rect x="4" y="-6" width="26" height="12" rx="2" fill="#dc2626" />
                    <text x="38" y="3.5">Bridge Closed</text>
                  </g>
                </>
              )}
              {scene === 'route-turn' && (
                <>
                  <g transform="translate(0 26)">
                    <line x1="4" y1="0" x2="30" y2="0" stroke="#1d4ed8" strokeWidth="4" />
                    <text x="38" y="3.5">Walk East →</text>
                  </g>
                  <text x="4" y="54" fill="#47596c" fontSize="8.8">
                    Face East, then turn!
                  </text>
                </>
              )}
            </g>
          )}

          {mode === 'scale' && (
            <g transform="translate(78 113)" textAnchor="middle" fontFamily="system-ui, sans-serif">
              <text y="0" fill="#47596c" fontSize="9" fontWeight="850">
                SCALE BAR
              </text>
              {/* Exact 1-block width (58px) matches 1 grid square on the town map */}
              <g transform="translate(-29 22)">
                <rect x="0" y="0" width={CELL / 2} height="10" fill="#1e3a5f" stroke="#1e3a5f" strokeWidth="1.2" />
                <rect x={CELL / 2} y="0" width={CELL / 2} height="10" fill="#ffffff" stroke="#1e3a5f" strokeWidth="1.2" />
                <text x="0" y="23" fontSize="9" fontWeight="850" fill="#1e3a5f">
                  0
                </text>
                <text x={CELL} y="23" fontSize="9" fontWeight="850" fill="#1e3a5f">
                  {scene === 'scale-compare' ? '200 m' : '100 m'}
                </text>
              </g>
              <text y="64" fontSize="10" fontWeight="850" fill="#1d4ed8">
                1 block = {scene === 'scale-compare' ? '200 m' : '100 m'}
              </text>
              {scene === 'scale-compare' && (
                <g transform="translate(-62 84)" textAnchor="start" fontSize="9" fontWeight="800" fill="#1e354d">
                  <line x1="0" y1="0" x2="22" y2="0" stroke="#0f766e" strokeWidth="3.5" strokeDasharray="5 3" />
                  <text x="28" y="3">Route A (Footbridge)</text>
                  <line x1="0" y1="18" x2="22" y2="18" stroke="#7e22ce" strokeWidth="3.5" strokeDasharray="5 3" />
                  <text x="28" y="21">Route B (Stone Br.)</text>
                </g>
              )}
            </g>
          )}
      </svg>
      </div>

      {canExplore && (
        <>
          <p className="jr-maps-status" role="status">
            {statusText}
          </p>

          {mode === 'grid' ? (
            <div className="jr-maps-controls jr-maps-grid-controls" role="group" aria-label="Explore map grid">
              {COLS.map((letter, c) => (
                <button
                  key={letter}
                  type="button"
                  aria-pressed={gridCol === c}
                  onClick={() => setGridCol((prev) => (prev === c ? null : c))}
                >
                  Col {letter}
                </button>
              ))}
              {ROWS.map((num, r) => (
                <button
                  key={num}
                  type="button"
                  aria-pressed={gridRow === r}
                  onClick={() => setGridRow((prev) => (prev === r ? null : r))}
                >
                  Row {num}
                </button>
              ))}
            </div>
          ) : (
            meta.buttons && (
              <div className="jr-maps-controls" role="group" aria-label="Explore map">
                {meta.buttons.map((btn) => {
                  const pressed = selectedAction === btn.id;
                  return (
                    <button
                      key={btn.id}
                      type="button"
                      aria-pressed={pressed}
                      onClick={() => setSelectedAction(pressed ? null : btn.id)}
                    >
                      {btn.label}
                    </button>
                  );
                })}
                {mode !== 'compass' && (
                  <button
                    type="button"
                    disabled={selectedAction === null}
                    onClick={() => setSelectedAction(null)}
                  >
                    Reset
                  </button>
                )}
              </div>
            )
          )}
        </>
      )}
    </div>
  );
}
