import type { Lesson, Stage, Step } from './learning.mts';

export type SourceItemKind =
  | 'torch'
  | 'mirror'
  | 'wood-block'
  | 'firefly'
  | 'paper-book'
  | 'shiny-spoon'
  | 'sun'
  | 'moon'
  | 'cloud';

export interface SourceItem {
  readonly id: SourceItemKind;
  readonly label: string;
  readonly emitsLight: boolean;
}

export type MaterialKind =
  | 'clear-glass'
  | 'frosted-paper'
  | 'wood-board'
  | 'clear-plastic'
  | 'tracing-paper'
  | 'cardboard'
  | 'tissue-paper'
  | 'metal-plate'
  | 'clear-window';

export type Transmission = 'transparent' | 'translucent' | 'opaque';

export interface MaterialItem {
  readonly id: MaterialKind;
  readonly label: string;
  readonly clarity: Transmission;
}

export type SurfaceKind = 'mirror' | 'paper' | 'felt';

export interface ReflectPreset {
  readonly label: string;
  readonly surface: SurfaceKind;
  readonly incomingDeg: number;
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface WallSegment {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}

export type LightVisual =
  | {
      readonly kind: 'light';
      readonly mode: 'sources';
      readonly items: readonly [SourceItem, SourceItem, SourceItem];
      readonly targetIndex: 0 | 1 | 2;
    }
  | {
      readonly kind: 'light';
      readonly mode: 'materials';
      readonly items: readonly [MaterialItem, MaterialItem, MaterialItem];
      readonly targetIndex: 0 | 1 | 2;
    }
  | {
      readonly kind: 'light';
      readonly mode: 'reflect';
      readonly presets: readonly ReflectPreset[];
      readonly targetPreset: number;
      readonly showSpots?: boolean;
    }
  | {
      readonly kind: 'light';
      readonly mode: 'aim';
      readonly startTilt: number;
      readonly solutionTilt: number;
      readonly minTilt: number;
      readonly maxTilt: number;
      readonly stepDeg: number;
      readonly target: Point;
    }
  | {
      readonly kind: 'light';
      readonly mode: 'route';
      readonly torch: Point;
      readonly torchDir: Point;
      readonly mirror1: Point;
      readonly mirror2: Point;
      readonly startAngles: readonly [number, number];
      readonly solutionAngles: readonly [number, number];
      readonly lockMirror1?: boolean;
      readonly lockMirror2?: boolean;
      readonly walls: readonly WallSegment[];
      readonly target: Point;
    };

export const ROUTE_ANGLES = [0, 45, 90, -45] as const;

export function formatTilt(deg: number): string {
  if (deg === 0) return '0°';
  return (deg > 0 ? '+' : '−') + Math.abs(deg) + '°';
}

export function angleSymbol(deg: number): string {
  if (deg === 45) return '/';
  if (deg === -45) return '\\';
  if (deg === 90) return '—';
  return '|';
}

export function mirrorNormal(tiltDeg: number): Point {
  const rad = (tiltDeg * Math.PI) / 180;
  return { x: -Math.cos(rad), y: -Math.sin(rad) };
}

export function reflectRay(dir: Point, normal: Point): Point {
  const dot = dir.x * normal.x + dir.y * normal.y;
  const rx = dir.x - 2 * dot * normal.x;
  const ry = dir.y - 2 * dot * normal.y;
  const len = Math.hypot(rx, ry) || 1;
  return { x: rx / len, y: ry / len };
}

function raySegmentHit(
  origin: Point,
  dir: Point,
  a: Point,
  b: Point,
): { t: number; point: Point } | null {
  const sx = b.x - a.x;
  const sy = b.y - a.y;
  const denom = dir.x * sy - dir.y * sx;
  if (Math.abs(denom) < 1e-6) return null;
  const qpx = a.x - origin.x;
  const qpy = a.y - origin.y;
  const t = (qpx * sy - qpy * sx) / denom;
  const u = (qpx * dir.y - qpy * dir.x) / denom;
  if (t > 1 && u >= 0 && u <= 1) {
    return { t, point: { x: origin.x + t * dir.x, y: origin.y + t * dir.y } };
  }
  return null;
}

function rayTargetHit(origin: Point, dir: Point, target: Point, radius = 15): number | null {
  const toX = target.x - origin.x;
  const toY = target.y - origin.y;
  const proj = toX * dir.x + toY * dir.y;
  if (proj <= 4) return null;
  const perp = Math.hypot(toX - proj * dir.x, toY - proj * dir.y);
  return perp <= radius ? proj : null;
}

export function traceAimBeam(
  origin: Point,
  tiltDeg: number,
  target: Point,
): { end: Point; hit: boolean } {
  const dir = reflectRay({ x: 1, y: 0 }, mirrorNormal(tiltDeg));
  const hitT = rayTargetHit(origin, dir, target, 14);
  if (hitT !== null) {
    return {
      end: { x: origin.x + dir.x * hitT, y: origin.y + dir.y * hitT },
      hit: true,
    };
  }
  const bounds: readonly [Point, Point][] = [
    [{ x: 16, y: 16 }, { x: 344, y: 16 }],
    [{ x: 344, y: 16 }, { x: 344, y: 189 }],
    [{ x: 344, y: 189 }, { x: 16, y: 189 }],
    [{ x: 16, y: 189 }, { x: 16, y: 16 }],
  ];
  let best = { t: 260, point: { x: origin.x + dir.x * 260, y: origin.y + dir.y * 260 } };
  for (const [a, b] of bounds) {
    const hit = raySegmentHit(origin, dir, a, b);
    if (hit && hit.t < best.t) best = hit;
  }
  return { end: best.point, hit: false };
}

function mirrorEndpoints(center: Point, angleDeg: number, halfLen = 25): [Point, Point] {
  const rad = (angleDeg * Math.PI) / 180;
  const tx = -Math.sin(rad) * halfLen;
  const ty = Math.cos(rad) * halfLen;
  return [
    { x: center.x - tx, y: center.y - ty },
    { x: center.x + tx, y: center.y + ty },
  ];
}

export function traceLightRoute(
  visual: Extract<LightVisual, { mode: 'route' }>,
  angles: readonly [number, number],
): { points: Point[]; hit: boolean } {
  const points: Point[] = [visual.torch];
  let origin = visual.torch;
  let dir = visual.torchDir;
  let lastMirror = -1;
  const bounds: readonly [Point, Point][] = [
    [{ x: 16, y: 16 }, { x: 344, y: 16 }],
    [{ x: 344, y: 16 }, { x: 344, y: 189 }],
    [{ x: 344, y: 189 }, { x: 16, y: 189 }],
    [{ x: 16, y: 189 }, { x: 16, y: 16 }],
  ];
  const mirrors = [
    { center: visual.mirror1, angle: angles[0] },
    { center: visual.mirror2, angle: angles[1] },
  ];

  for (let bounce = 0; bounce < 4; bounce++) {
    let bestT = Infinity;
    let bestPoint: Point | null = null;
    let hitMirror = -1;
    let hitTarget = false;

    const targetT = rayTargetHit(origin, dir, visual.target, 15);
    if (targetT !== null && targetT < bestT) {
      bestT = targetT;
      bestPoint = { x: origin.x + dir.x * targetT, y: origin.y + dir.y * targetT };
      hitTarget = true;
    }

    for (const wall of visual.walls) {
      const hit = raySegmentHit(origin, dir, { x: wall.x1, y: wall.y1 }, { x: wall.x2, y: wall.y2 });
      if (hit && hit.t < bestT) {
        bestT = hit.t;
        bestPoint = hit.point;
        hitMirror = -1;
        hitTarget = false;
      }
    }

    for (let m = 0; m < mirrors.length; m++) {
      if (m === lastMirror) continue;
      const [a, b] = mirrorEndpoints(mirrors[m].center, mirrors[m].angle);
      const hit = raySegmentHit(origin, dir, a, b);
      if (hit && hit.t < bestT) {
        bestT = hit.t;
        bestPoint = hit.point;
        hitMirror = m;
        hitTarget = false;
      }
    }

    for (const [a, b] of bounds) {
      const hit = raySegmentHit(origin, dir, a, b);
      if (hit && hit.t < bestT) {
        bestT = hit.t;
        bestPoint = hit.point;
        hitMirror = -1;
        hitTarget = false;
      }
    }

    if (!bestPoint) break;
    points.push(bestPoint);
    if (hitTarget) return { points, hit: true };
    if (hitMirror === -1) return { points, hit: false };

    origin = bestPoint;
    dir = reflectRay(dir, mirrorNormal(mirrors[hitMirror].angle));
    lastMirror = hitMirror;
  }

  return { points, hit: false };
}

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

type StepInput = {
  readonly prompt: string;
  readonly visual: LightVisual;
  readonly choices: readonly [string, string, string];
  readonly correct: 0 | 1 | 2;
  readonly explanation: string;
  readonly hint: string;
  readonly retryHints: Readonly<Record<number, string>>;
};

function makeLightLesson(
  grade: Lesson['grade'],
  title: string,
  description: string,
  competency: string,
  teacher: string,
  transfer: string,
  steps: readonly [StepInput, StepInput, StepInput],
): Lesson {
  return {
    id: `light-${grade}`,
    version: 1,
    world: 'science',
    grade,
    art: 'lamp',
    title,
    description,
    competency,
    teacher,
    transfer,
    steps: steps.map(
      (item, i): Step => ({
        stage: STAGES[i],
        prompt: item.prompt,
        visual: item.visual,
        choices: [...item.choices],
        correct: item.correct,
        explanation: item.explanation,
        hint: item.hint,
        retryHints: item.retryHints,
      }),
    ),
  };
}

export const LIGHT_LESSONS: Lesson[] = [
  makeLightLesson(
    1,
    'What Makes Light?',
    'Spot things that make their own light in the dark.',
    'Distinguish light sources that emit light from objects that only reflect light.',
    'Ask learners which items still shine when placed inside a dark box with no other light, and which ones only look bright by bouncing light.',
    'Fold a sheet of paper in half. Draw two light sources that shine on their own on one side, and two things that only reflect light on the other.',
    [
      {
        prompt: 'Test each item in the dark. Which makes its own light?',
        visual: {
          kind: 'light',
          mode: 'sources',
          items: [
            { id: 'torch', label: 'Lit torch', emitsLight: true },
            { id: 'mirror', label: 'Mirror', emitsLight: false },
            { id: 'wood-block', label: 'Wooden block', emitsLight: false },
          ],
          targetIndex: 0,
        },
        choices: ['Lit torch', 'Mirror', 'Wooden block'],
        correct: 0,
        explanation: 'A lit torch shines in the dark because it makes its own light. A mirror and wood do not.',
        hint: 'Test each item in the dark box to see which one shines on its own.',
        retryHints: {
          1: 'A mirror only bounces light from somewhere else. Test the other objects in the dark.',
          2: 'Wood does not glow on its own. Test all three inside the dark box.',
        },
      },
      {
        prompt: 'Check all three in the dark. Which is a light source?',
        visual: {
          kind: 'light',
          mode: 'sources',
          items: [
            { id: 'paper-book', label: 'Paper book', emitsLight: false },
            { id: 'firefly', label: 'Firefly', emitsLight: true },
            { id: 'shiny-spoon', label: 'Shiny spoon', emitsLight: false },
          ],
          targetIndex: 1,
        },
        choices: ['Paper book', 'Firefly', 'Shiny spoon'],
        correct: 1,
        explanation: 'A firefly glows in the dark on its own. Books and spoons need another light to be seen.',
        hint: 'Look inside the dark box to see which item gives off its own glow.',
        retryHints: {
          0: 'Paper cannot shine without another light. Check the other two items.',
          2: 'A shiny metal spoon only bounces light. Test the living insect in the box.',
        },
      },
      {
        prompt: 'Which sky object makes its own light?',
        visual: {
          kind: 'light',
          mode: 'sources',
          items: [
            { id: 'cloud', label: 'Cloud', emitsLight: false },
            { id: 'moon', label: 'Moon', emitsLight: false },
            { id: 'sun', label: 'Sun', emitsLight: true },
          ],
          targetIndex: 2,
        },
        choices: ['Cloud', 'Moon', 'Sun'],
        correct: 2,
        explanation: 'The Sun makes its own light. The Moon and clouds only shine when sunlight hits them.',
        hint: 'Check each sky object in the dark. Remember one only bounces light from a star.',
        retryHints: {
          0: 'Clouds only look white when light hits them. Test the other sky objects.',
          1: 'The Moon reflects light from a star rather than making its own.',
        },
      },
    ],
  ),
  makeLightLesson(
    2,
    'Through the Material',
    'Test clear, frosted and solid sheets in a light beam.',
    'Classify materials as transparent, translucent or opaque by how much light passes through.',
    'Point to the projection screen on the right. Contrast a full bright beam, a soft diffused glow and a dark blocked screen.',
    'Tape clear plastic wrap, baking paper and thick card over three small windows cut in a strip of paper, then test each window with a torch.',
    [
      {
        prompt: 'Which sheet lets most of the light pass straight through?',
        visual: {
          kind: 'light',
          mode: 'materials',
          items: [
            { id: 'wood-board', label: 'Wood board', clarity: 'opaque' },
            { id: 'clear-glass', label: 'Clear glass', clarity: 'transparent' },
            { id: 'frosted-paper', label: 'Frosted paper', clarity: 'translucent' },
          ],
          targetIndex: 1,
        },
        choices: ['Wood board', 'Clear glass', 'Frosted paper'],
        correct: 1,
        explanation: 'Clear glass is transparent, so nearly all the beam passes straight through to the screen.',
        hint: 'Try each sheet in front of the torch and check the brightness on the screen.',
        retryHints: {
          0: 'That solid board blocks the beam completely. Test a sheet you can see through.',
          2: 'Frosted paper dims and blurs the beam. Look for the sheet with a crisp full spot.',
        },
      },
      {
        prompt: 'Which sheet blocks all light from reaching the screen?',
        visual: {
          kind: 'light',
          mode: 'materials',
          items: [
            { id: 'clear-plastic', label: 'Clear plastic', clarity: 'transparent' },
            { id: 'tracing-paper', label: 'Tracing paper', clarity: 'translucent' },
            { id: 'cardboard', label: 'Cardboard', clarity: 'opaque' },
          ],
          targetIndex: 2,
        },
        choices: ['Clear plastic', 'Tracing paper', 'Cardboard'],
        correct: 2,
        explanation: 'Cardboard is opaque, so it blocks all the light and leaves the screen dark.',
        hint: 'Watch the white screen on the right to see which sheet leaves it completely dark.',
        retryHints: {
          0: 'Clear plastic lets most of the beam pass through. Check the thickest sheet.',
          1: 'Tracing paper still lets a soft glow reach the screen. Look for zero light.',
        },
      },
      {
        prompt: 'Which sheet lets only soft, dimmed light through?',
        visual: {
          kind: 'light',
          mode: 'materials',
          items: [
            { id: 'tissue-paper', label: 'Tissue paper', clarity: 'translucent' },
            { id: 'metal-plate', label: 'Metal plate', clarity: 'opaque' },
            { id: 'clear-window', label: 'Clear window', clarity: 'transparent' },
          ],
          targetIndex: 0,
        },
        choices: ['Tissue paper', 'Metal plate', 'Clear window'],
        correct: 0,
        explanation: 'Tissue paper is translucent: some light gets through, spread into a soft glow.',
        hint: 'Compare the screen glow for all three sheets. Look for a soft, dimmed beam.',
        retryHints: {
          1: 'Metal is opaque and stops all light. Try a thin, semi-clear sheet.',
          2: 'A clear pane lets most of the light pass straight through without softening it.',
        },
      },
    ],
  ),
  makeLightLesson(
    3,
    'Reflecting Beams',
    'See how flat mirrors bounce straight light beams.',
    'Observe that smooth mirrors reflect straight beams at equal angles while rough or dark surfaces scatter or absorb light.',
    'Compare a smooth mirror with paper and dark felt first, then use the dashed centre line to show equal incoming and outgoing angles.',
    'Lay a small pocket mirror on paper, shine a torch across the paper onto it, and trace both straight beam lines meeting at the mirror.',
    [
      {
        prompt: 'Test each pad. Which surface bounces a sharp beam?',
        visual: {
          kind: 'light',
          mode: 'reflect',
          presets: [
            { label: 'Rough paper', surface: 'paper', incomingDeg: -45 },
            { label: 'Black felt', surface: 'felt', incomingDeg: -45 },
            { label: 'Flat mirror', surface: 'mirror', incomingDeg: -45 },
          ],
          targetPreset: 2,
        },
        choices: ['Rough paper', 'Black felt', 'Flat mirror'],
        correct: 2,
        explanation: 'A smooth flat mirror reflects a sharp straight beam. Rough paper scatters light and black felt absorbs it.',
        hint: 'Test all three pads and watch which one sends a clean, narrow beam upward.',
        retryHints: {
          0: 'Paper scatters light in many directions instead of making one clean beam.',
          1: 'Dark felt soaks up the light. Test the smooth, shiny pad.',
        },
      },
      {
        prompt: 'Shine light straight down on the mirror. Where does it go?',
        visual: {
          kind: 'light',
          mode: 'reflect',
          presets: [
            { label: 'Slant (35°)', surface: 'mirror', incomingDeg: -35 },
            { label: 'Straight (0°)', surface: 'mirror', incomingDeg: 0 },
          ],
          targetPreset: 1,
        },
        choices: ['Straight back up', 'Off to the right', 'Through the mirror'],
        correct: 0,
        explanation: 'A beam hitting a mirror straight-on (0°) bounces straight back along the same path.',
        hint: 'Test the 0° beam and watch the line it traces after hitting the pad.',
        retryHints: {
          1: 'A slanted incoming beam bounces to the side. Here the beam hits straight down.',
          2: 'A mirror bounces light back into the room instead of letting it pass behind.',
        },
      },
      {
        prompt: 'Shine the 45° beam from the left. Which spot catches it?',
        visual: {
          kind: 'light',
          mode: 'reflect',
          presets: [
            { label: 'Steep (25°)', surface: 'mirror', incomingDeg: -25 },
            { label: 'Slant (45°)', surface: 'mirror', incomingDeg: -45 },
          ],
          targetPreset: 1,
          showSpots: true,
        },
        choices: ['Spot A', 'Spot B', 'Spot C'],
        correct: 1,
        explanation: 'The beam bounces at the same 45° angle on the opposite side, hitting Spot B.',
        hint: 'Compare the slant before and after the mirror. Both sides make equal angles.',
        retryHints: {
          0: 'Light cannot pass straight through a solid mirror. Follow the bounce above the pad.',
          2: 'A slanted beam bounces out at the same slant, not straight along the middle line.',
        },
      },
    ],
  ),
  makeLightLesson(
    4,
    'Aim the Mirror',
    'Turn a mirror to steer a light beam onto a star.',
    'Use the law of reflection to aim a mirror so a reflected beam hits a target.',
    'Hold the torch still and change only the mirror angle. Notice that tilting the mirror turns the reflected beam twice as far.',
    'Draw a torch on the left edge of paper and a star at the top. Sketch a mirror line where they meet with equal angles on each side.',
    [
      {
        prompt: 'Turn the mirror to hit the top star. Which tilt works?',
        visual: {
          kind: 'light',
          mode: 'aim',
          startTilt: 30,
          solutionTilt: 45,
          minTilt: -60,
          maxTilt: 60,
          stepDeg: 15,
          target: { x: 176, y: 30 },
        },
        choices: ['+45°', '+15°', '−45°'],
        correct: 0,
        explanation: 'A +45° mirror turns a horizontal rightward beam by 90° straight up to the star.',
        hint: 'Turn the mirror one step at a time until the bounced ray lights up the star.',
        retryHints: {
          1: 'At that tilt the beam still points to the left. Turn the mirror further clockwise.',
          2: 'A negative tilt sends the beam downward instead of up to the star.',
        },
      },
      {
        prompt: 'Aim at the lower-right star. Which mirror tilt hits it?',
        visual: {
          kind: 'light',
          mode: 'aim',
          startTilt: -30,
          solutionTilt: -60,
          minTilt: -60,
          maxTilt: 60,
          stepDeg: 15,
          target: { x: 215, y: 176 },
        },
        choices: ['+60°', '−60°', '0°'],
        correct: 1,
        explanation: 'Tilting the mirror to −60° steers the beam downward and to the right onto the star.',
        hint: 'Keep turning downward until the reflected ray reaches the lower-right star.',
        retryHints: {
          0: 'Positive tilts steer the beam upward. Check the tilts below zero.',
          2: 'A straight vertical mirror bounces the beam right back toward the torch.',
        },
      },
      {
        prompt: 'From +30°, how do you turn to hit the top-right star?',
        visual: {
          kind: 'light',
          mode: 'aim',
          startTilt: 30,
          solutionTilt: 60,
          minTilt: -60,
          maxTilt: 60,
          stepDeg: 15,
          target: { x: 215, y: 40 },
        },
        choices: ['Turn −30° to 0°', 'Turn −75° to −45°', 'Turn +30° to +60°'],
        correct: 2,
        explanation: 'Turning clockwise by +30° moves the mirror from +30° to +60°, steering the beam to the top-right star.',
        hint: 'Use the Turn + button from +30° and count how many 15° steps reach the star.',
        retryHints: {
          0: 'Turning negative sweeps the beam back toward the torch instead of top-right.',
          1: 'Negative tilts send the beam downward. Aim above the mirror instead.',
        },
      },
    ],
  ),
  makeLightLesson(
    5,
    'Two-Mirror Routes',
    'Guide a beam around a wall using two mirrors.',
    'Design a two-mirror periscope path to route light around an opaque barrier.',
    'Trace one bounce at a time. Mirror 1 must send the beam straight to Mirror 2, and Mirror 2 must turn it to the target.',
    'Draw a brick wall down the middle of paper with a torch on the bottom left and a star at the top right, then draw two 45° mirrors to steer the beam over.',
    [
      {
        prompt: 'Mirror 2 is set at /. Which tilt on Mirror 1 hits the star?',
        visual: {
          kind: 'light',
          mode: 'route',
          torch: { x: 34, y: 150 },
          torchDir: { x: 1, y: 0 },
          mirror1: { x: 104, y: 150 },
          mirror2: { x: 104, y: 54 },
          startAngles: [0, 45],
          solutionAngles: [45, 45],
          lockMirror2: true,
          walls: [{ x1: 176, y1: 86, x2: 176, y2: 189 }],
          target: { x: 308, y: 54 },
        },
        choices: ['Flat (—)', 'Tilted (/)', 'Tilted (\\)'],
        correct: 1,
        explanation: 'Mirror 1 tilted / sends the beam straight up to Mirror 2, which sends it right over the wall.',
        hint: 'Turn Mirror 1 until the beam goes straight up to Mirror 2.',
        retryHints: {
          0: 'A flat horizontal mirror lets the beam skim right past into the wall.',
          2: 'That slant bounces a rightward beam down toward the floor instead of up.',
        },
      },
      {
        prompt: 'The tall wall blocks the right. How should Mirror 2 be tilted?',
        visual: {
          kind: 'light',
          mode: 'route',
          torch: { x: 34, y: 150 },
          torchDir: { x: 1, y: 0 },
          mirror1: { x: 104, y: 150 },
          mirror2: { x: 104, y: 54 },
          startAngles: [45, 45],
          solutionAngles: [45, -45],
          lockMirror1: true,
          walls: [{ x1: 176, y1: 18, x2: 176, y2: 189 }],
          target: { x: 34, y: 54 },
        },
        choices: ['Tilted (\\)', 'Flat (—)', 'Tilted (/)'],
        correct: 0,
        explanation: 'Mirror 2 tilted \\ turns the upward beam left to hit the star above the torch.',
        hint: 'Turn Mirror 2 so the upward beam bends left toward the star.',
        retryHints: {
          1: 'A flat mirror sends the upward beam straight back down to Mirror 1.',
          2: 'That slant sends the upward beam right into the tall wall.',
        },
      },
      {
        prompt: 'Set both mirrors to bend the beam under the shelf.',
        visual: {
          kind: 'light',
          mode: 'route',
          torch: { x: 34, y: 54 },
          torchDir: { x: 1, y: 0 },
          mirror1: { x: 264, y: 54 },
          mirror2: { x: 264, y: 150 },
          startAngles: [0, 0],
          solutionAngles: [-45, 45],
          walls: [{ x1: 24, y1: 102, x2: 204, y2: 102 }],
          target: { x: 74, y: 150 },
        },
        choices: ['M1 / and M2 \\', 'M1 — and M2 |', 'M1 \\ and M2 /'],
        correct: 2,
        explanation: 'Mirror 1 (\\) turns the top beam down to Mirror 2 (/), which steers it left under the shelf to the star.',
        hint: 'Set Mirror 1 to send the beam down past the shelf, then set Mirror 2 to steer it left.',
        retryHints: {
          0: 'At Mirror 1, that first slant bounces the beam upward away from Mirror 2.',
          1: 'A horizontal first mirror lets the beam fly past without turning down.',
        },
      },
    ],
  ),
];
