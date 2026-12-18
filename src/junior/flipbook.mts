import type { Lesson, Stage, Step } from './learning.mts';

export type FlipbookActor =
  | 'ball'
  | 'rocket'
  | 'frog'
  | 'plane'
  | 'boat'
  | 'kite'
  | 'swing'
  | 'dolphin'
  | 'ladybug'
  | 'soccer';

export type FlipbookBackdrop = 'park' | 'sky' | 'pond' | 'sea' | 'cone' | 'swing-frame' | 'track';

export type FlipbookGuide = 'sequence' | 'direction' | 'arc' | 'spacing' | 'timing';

export interface FlipbookFrame {
  readonly id: string;
  readonly label: string;
  readonly spoken: string;
  readonly x: number;
  readonly y: number;
  readonly angle?: number;
  readonly sx?: number;
  readonly sy?: number;
  readonly trackMark?: number;
  readonly hold?: 1 | 2 | 3;
  readonly timingUnknown?: boolean;
  readonly puff?: boolean;
}

export type FlipbookSlot = FlipbookFrame | null;

export interface FlipbookVisual {
  readonly kind: 'flipbook';
  readonly grade: 1 | 2 | 3 | 4 | 5;
  readonly scene: string;
  readonly actor: FlipbookActor;
  readonly backdrop: FlipbookBackdrop;
  readonly guide: FlipbookGuide;
  readonly timingMode?: boolean;
  readonly editableIndex: 0 | 1 | 2 | 3;
  readonly initial: readonly [FlipbookSlot, FlipbookSlot, FlipbookSlot, FlipbookSlot];
  readonly solution: readonly [FlipbookFrame, FlipbookFrame, FlipbookFrame, FlipbookFrame];
  readonly options: readonly [FlipbookFrame, FlipbookFrame, FlipbookFrame];
}

export function describeFlipbook(
  visual: FlipbookVisual,
  frames: readonly FlipbookSlot[],
): string {
  const parts = frames.map((frame, i) => {
    if (!frame) return `${i + 1} open`;
    if (visual.timingMode && frame.timingUnknown) return `${i + 1} ${frame.spoken}`;
    return `${i + 1} ${frame.spoken}`;
  });
  return `4-page flipbook: ${parts.join(', ')}`;
}

type FlipbookStepSpec = {
  scene: string;
  actor: FlipbookActor;
  backdrop: FlipbookBackdrop;
  timingMode?: boolean;
  editableIndex: 0 | 1 | 2 | 3;
  initial: readonly [FlipbookSlot, FlipbookSlot, FlipbookSlot, FlipbookSlot];
  solution: readonly [FlipbookFrame, FlipbookFrame, FlipbookFrame, FlipbookFrame];
  options: readonly [FlipbookFrame, FlipbookFrame, FlipbookFrame];
  prompt: string;
  choices: readonly [string, string, string];
  correct: 0 | 1 | 2;
  explanation: string;
  hint: string;
  retryHints: Readonly<Record<number, string>>;
};

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

function flipbookLesson(
  grade: 1 | 2 | 3 | 4 | 5,
  guide: FlipbookGuide,
  details: Omit<Lesson, 'id' | 'version' | 'world' | 'grade' | 'art' | 'steps'>,
  steps: readonly [FlipbookStepSpec, FlipbookStepSpec, FlipbookStepSpec],
): Lesson {
  return {
    ...details,
    id: `flipbook-${grade}`,
    version: 1,
    world: 'creative',
    grade,
    // 'film' token added in learning.mts by parent.
    art: 'film',
    steps: steps.map(
      (spec, index): Step => ({
        stage: STAGES[index],
        prompt: spec.prompt,
        choices: [...spec.choices],
        correct: spec.correct,
        explanation: spec.explanation,
        hint: spec.hint,
        retryHints: spec.retryHints,
        visual: {
          kind: 'flipbook',
          grade,
          scene: spec.scene,
          actor: spec.actor,
          backdrop: spec.backdrop,
          guide,
          timingMode: spec.timingMode,
          editableIndex: spec.editableIndex,
          initial: spec.initial,
          solution: spec.solution,
          options: spec.options,
        },
      }),
    ),
  };
}

const c1BallOptions: readonly [FlipbookFrame, FlipbookFrame, FlipbookFrame] = [
  { id: 'c1-squash', label: 'Squash floor', spoken: 'squashed on floor', x: 50, y: 79, sx: 1.32, sy: 0.68, puff: true },
  { id: 'c1-frozen', label: 'Top freeze', spoken: 'frozen at top', x: 50, y: 18, sx: 1, sy: 1 },
  { id: 'c1-corner', label: 'Side corner', spoken: 'off to side', x: 18, y: 26, sx: 1, sy: 1 },
];
const c1BallStart: FlipbookFrame = { id: 'c1-high', label: 'High top', spoken: 'high in air', x: 50, y: 20, sx: 1, sy: 1 };
const c1BallFall: FlipbookFrame = { id: 'c1-fall', label: 'Falling', spoken: 'falling mid-air', x: 50, y: 50, sx: 0.92, sy: 1.12 };
const c1BallRise: FlipbookFrame = { id: 'c1-rise', label: 'Bounce up', spoken: 'bouncing up', x: 50, y: 42, sx: 0.94, sy: 1.08 };

const c1RocketOptions: readonly [FlipbookFrame, FlipbookFrame, FlipbookFrame] = [
  { id: 'c1-pad-again', label: 'Still on pad', spoken: 'still on pad', x: 50, y: 75 },
  { id: 'c1-liftoff', label: 'Lift off', spoken: 'lifting off pad', x: 50, y: 58, puff: true },
  { id: 'c1-top-early', label: 'Top edge', spoken: 'already at top', x: 50, y: 16, puff: true },
];
const c1RocketPad: FlipbookFrame = { id: 'c1-pad', label: 'On pad', spoken: 'resting on pad', x: 50, y: 75 };
const c1RocketMid: FlipbookFrame = { id: 'c1-mid', label: 'Mid sky', spoken: 'climbing mid-sky', x: 50, y: 40, puff: true };
const c1RocketHigh: FlipbookFrame = { id: 'c1-top', label: 'High sky', spoken: 'high in sky', x: 50, y: 16, puff: true };

const c1FrogOptions: readonly [FlipbookFrame, FlipbookFrame, FlipbookFrame] = [
  { id: 'c1-left-back', label: 'Left pad', spoken: 'back on left pad', x: 20, y: 72 },
  { id: 'c1-still-air', label: 'Mid-air high', spoken: 'hovering mid-air', x: 60, y: 26 },
  { id: 'c1-land-right', label: 'Right pad', spoken: 'landing on right pad', x: 80, y: 72, sx: 1.16, sy: 0.86, puff: true },
];
const c1FrogCrouch: FlipbookFrame = { id: 'c1-crouch', label: 'Crouch left', spoken: 'crouched on left pad', x: 20, y: 72, sx: 1.16, sy: 0.84 };
const c1FrogSpring: FlipbookFrame = { id: 'c1-spring', label: 'Spring up', spoken: 'springing upward', x: 38, y: 42, angle: -22, sx: 0.9, sy: 1.14 };
const c1FrogPeak: FlipbookFrame = { id: 'c1-peak', label: 'Mid-air', spoken: 'leaping mid-air', x: 60, y: 28, angle: 12 };

const c2PlaneOptions: readonly [FlipbookFrame, FlipbookFrame, FlipbookFrame] = [
  { id: 'c2-p3-right', label: 'Mid-right →', spoken: 'mid-right pointing right', x: 62, y: 42, angle: -3 },
  { id: 'c2-p3-back', label: 'Point left ←', spoken: 'pointing backward left', x: 62, y: 42, angle: 180 },
  { id: 'c2-p3-down', label: 'Point down ↓', spoken: 'pointing straight down', x: 62, y: 42, angle: 90 },
];
const c2Plane1: FlipbookFrame = { id: 'c2-p1', label: 'Far left', spoken: 'far left pointing right', x: 18, y: 52, angle: -6 };
const c2Plane2: FlipbookFrame = { id: 'c2-p2', label: 'Mid-left', spoken: 'mid-left pointing right', x: 40, y: 46, angle: -4 };
const c2Plane4: FlipbookFrame = { id: 'c2-p4', label: 'Far right', spoken: 'far right pointing right', x: 84, y: 38, angle: -2 };

const c2BoatOptions: readonly [FlipbookFrame, FlipbookFrame, FlipbookFrame] = [
  { id: 'c2-b3-back', label: 'Back right', spoken: 'jumped back right', x: 82, y: 62 },
  { id: 'c2-b3-left', label: 'Mid-left', spoken: 'gliding mid-left', x: 40, y: 63 },
  { id: 'c2-b3-stay', label: 'Same spot', spoken: 'stuck at mid-right', x: 61, y: 60 },
];
const c2Boat1: FlipbookFrame = { id: 'c2-b1', label: 'Right side', spoken: 'at right side', x: 82, y: 62 };
const c2Boat2: FlipbookFrame = { id: 'c2-b2', label: 'Mid-right', spoken: 'at mid-right', x: 61, y: 60 };
const c2Boat4: FlipbookFrame = { id: 'c2-b4', label: 'Left shore', spoken: 'at left shore', x: 18, y: 62 };

const c2KiteOptions: readonly [FlipbookFrame, FlipbookFrame, FlipbookFrame] = [
  { id: 'c2-k4-drop', label: 'Drop low', spoken: 'dropped to ground', x: 60, y: 78, angle: 90 },
  { id: 'c2-k4-left', label: 'Back left', spoken: 'back on left', x: 24, y: 70, angle: 18 },
  { id: 'c2-k4-peak', label: 'High right', spoken: 'high on right', x: 78, y: 22, angle: 18 },
];
const c2Kite1: FlipbookFrame = { id: 'c2-k1', label: 'Low left', spoken: 'low on left', x: 24, y: 70, angle: 18 };
const c2Kite2: FlipbookFrame = { id: 'c2-k2', label: 'Rising', spoken: 'rising higher', x: 42, y: 54, angle: 18 };
const c2Kite3: FlipbookFrame = { id: 'c2-k3', label: 'Higher', spoken: 'climbing higher', x: 60, y: 38, angle: 18 };

const c3ConeOptions: readonly [FlipbookFrame, FlipbookFrame, FlipbookFrame] = [
  { id: 'c3-a2-peak', label: 'High over cone', spoken: 'high arc over cone', x: 48, y: 22 },
  { id: 'c3-a2-flat', label: 'Low hit cone', spoken: 'low hitting cone', x: 48, y: 72 },
  { id: 'c3-a2-past', label: 'Already right', spoken: 'already past cone', x: 82, y: 40 },
];
const c3Cone1: FlipbookFrame = { id: 'c3-a1', label: 'Launch left', spoken: 'bouncing up left', x: 20, y: 74 };
const c3Cone3: FlipbookFrame = { id: 'c3-a3', label: 'Fall right', spoken: 'falling down right', x: 70, y: 44 };
const c3Cone4: FlipbookFrame = { id: 'c3-a4', label: 'Land right', spoken: 'landing on right', x: 85, y: 78, sx: 1.24, sy: 0.76, puff: true };

const c3SwingOptions: readonly [FlipbookFrame, FlipbookFrame, FlipbookFrame] = [
  { id: 'c3-s2-top', label: 'Straight across', spoken: 'flat across top', x: 50, y: 42, angle: 0 },
  { id: 'c3-s2-low', label: 'Lowest bottom', spoken: 'at lowest bottom center', x: 50, y: 76, angle: 0 },
  { id: 'c3-s2-left', label: 'Stuck left', spoken: 'stuck on left', x: 20, y: 42, angle: 34 },
];
const c3Swing1: FlipbookFrame = { id: 'c3-s1', label: 'High left', spoken: 'high on left', x: 20, y: 42, angle: 34 };
const c3Swing3: FlipbookFrame = { id: 'c3-s3', label: 'High right', spoken: 'high on right', x: 80, y: 42, angle: -34 };
const c3Swing4: FlipbookFrame = { id: 'c3-s4', label: 'Swing back', spoken: 'swinging back low', x: 50, y: 76, angle: 0 };

const c3DolphinOptions: readonly [FlipbookFrame, FlipbookFrame, FlipbookFrame] = [
  { id: 'c3-d3-up', label: 'Tilt up ↗', spoken: 'still tilted up', x: 70, y: 44, angle: -38 },
  { id: 'c3-d3-flat', label: 'Flat →', spoken: 'flat sideways', x: 70, y: 44, angle: 0 },
  { id: 'c3-d3-dive', label: 'Dive down ↘', spoken: 'tilted down diving', x: 70, y: 44, angle: 38 },
];
const c3Dolphin1: FlipbookFrame = { id: 'c3-d1', label: 'Leap up ↗', spoken: 'tilted up leaping out', x: 22, y: 58, angle: -38, puff: true };
const c3Dolphin2: FlipbookFrame = { id: 'c3-d2', label: 'Peak →', spoken: 'level at arc peak', x: 48, y: 26, angle: 0 };
const c3Dolphin4: FlipbookFrame = { id: 'c3-d4', label: 'Splash', spoken: 'splashing into sea', x: 82, y: 66, angle: 50, puff: true };

const c4BugOptions: readonly [FlipbookFrame, FlipbookFrame, FlipbookFrame] = [
  { id: 'c4-l3-six', label: 'Spot 6 (+2)', spoken: 'at mark 6', x: 50, y: 54, trackMark: 6 },
  { id: 'c4-l3-eleven', label: 'Spot 11 (+7)', spoken: 'at mark 11', x: 90, y: 54, trackMark: 11 },
  { id: 'c4-l3-four', label: 'Spot 4 (+0)', spoken: 'stuck at mark 4', x: 34, y: 54, trackMark: 4 },
];
const c4Bug1: FlipbookFrame = { id: 'c4-l1', label: 'Spot 2', spoken: 'at mark 2', x: 18, y: 54, trackMark: 2 };
const c4Bug2: FlipbookFrame = { id: 'c4-l2', label: 'Spot 4', spoken: 'at mark 4', x: 34, y: 54, trackMark: 4 };
const c4Bug4: FlipbookFrame = { id: 'c4-l4', label: 'Spot 8', spoken: 'at mark 8', x: 66, y: 54, trackMark: 8 };

const c4SoccerOptions: readonly [FlipbookFrame, FlipbookFrame, FlipbookFrame] = [
  { id: 'c4-s4-far', label: 'Spot 12 (+3)', spoken: 'at mark 12', x: 96, y: 54, trackMark: 12 },
  { id: 'c4-s4-ease', label: 'Spot 10 (+1)', spoken: 'at mark 10', x: 82, y: 54, trackMark: 10 },
  { id: 'c4-s4-back', label: 'Spot 5 (-4)', spoken: 'back at mark 5', x: 42, y: 54, trackMark: 5 },
];
const c4Soccer1: FlipbookFrame = { id: 'c4-s1', label: 'Spot 1', spoken: 'at mark 1', x: 10, y: 54, trackMark: 1 };
const c4Soccer2: FlipbookFrame = { id: 'c4-s2', label: 'Spot 6', spoken: 'at mark 6', x: 50, y: 54, trackMark: 6 };
const c4Soccer3: FlipbookFrame = { id: 'c4-s3', label: 'Spot 9', spoken: 'at mark 9', x: 74, y: 54, trackMark: 9 };

const c4SpeedOptions: readonly [FlipbookFrame, FlipbookFrame, FlipbookFrame] = [
  { id: 'c4-p3-two', label: 'Spot 2 (+0)', spoken: 'stuck at mark 2', x: 18, y: 48, trackMark: 2, angle: -2 },
  { id: 'c4-p3-nine', label: 'Spot 9 (+7)', spoken: 'at mark 9', x: 74, y: 48, trackMark: 9, angle: -2 },
  { id: 'c4-p3-five', label: 'Spot 5 (+3)', spoken: 'at mark 5', x: 42, y: 48, trackMark: 5, angle: -2 },
];
const c4Speed1: FlipbookFrame = { id: 'c4-p1', label: 'Spot 1', spoken: 'at mark 1', x: 10, y: 48, trackMark: 1, angle: -2 };
const c4Speed2: FlipbookFrame = { id: 'c4-p2', label: 'Spot 2', spoken: 'at mark 2', x: 18, y: 48, trackMark: 2, angle: -2 };
const c4Speed4: FlipbookFrame = { id: 'c4-p4', label: 'Spot 10', spoken: 'at mark 10', x: 82, y: 48, trackMark: 10, angle: -2 };

const c5HangOptions: readonly [FlipbookFrame, FlipbookFrame, FlipbookFrame] = [
  { id: 'c5-h2-1x', label: '1× Quick', spoken: 'peak 1 beat', x: 50, y: 20, hold: 1 },
  { id: 'c5-h2-2x', label: '2× Hold', spoken: 'peak 2 beats', x: 50, y: 20, hold: 2 },
  { id: 'c5-h2-3x', label: '3× Hang', spoken: 'peak 3 beats hang', x: 50, y: 20, hold: 3 },
];
const c5Hang1: FlipbookFrame = { id: 'c5-h1', label: 'Launch 1×', spoken: 'launch 1 beat', x: 25, y: 74, hold: 1 };
const c5HangOpen: FlipbookFrame = { id: 'c5-h2-open', label: 'Peak ?×', spoken: 'peak open timing', x: 50, y: 20, timingUnknown: true };
const c5Hang3: FlipbookFrame = { id: 'c5-h3', label: 'Drop 1×', spoken: 'drop 1 beat', x: 74, y: 54, hold: 1 };
const c5Hang4: FlipbookFrame = { id: 'c5-h4', label: 'Bounce 1×', spoken: 'bounce 1 beat', x: 86, y: 78, sx: 1.25, sy: 0.75, hold: 1, puff: true };

const c5FrogOptions: readonly [FlipbookFrame, FlipbookFrame, FlipbookFrame] = [
  { id: 'c5-f1-1x', label: '1× Quick', spoken: 'crouch 1 beat', x: 20, y: 72, sx: 1.2, sy: 0.8, hold: 1 },
  { id: 'c5-f1-2x', label: '2× Hold', spoken: 'crouch 2 beats hold', x: 20, y: 72, sx: 1.2, sy: 0.8, hold: 2 },
  { id: 'c5-f1-3x', label: '3× Long', spoken: 'crouch 3 beats', x: 20, y: 72, sx: 1.2, sy: 0.8, hold: 3 },
];
const c5FrogOpen: FlipbookFrame = { id: 'c5-f1-open', label: 'Crouch ?×', spoken: 'crouch open timing', x: 20, y: 72, sx: 1.2, sy: 0.8, timingUnknown: true };
const c5Frog2: FlipbookFrame = { id: 'c5-f2', label: 'Spring 1×', spoken: 'spring 1 beat', x: 42, y: 40, angle: -20, sx: 0.9, sy: 1.15, hold: 1 };
const c5Frog3: FlipbookFrame = { id: 'c5-f3', label: 'Peak 1×', spoken: 'peak 1 beat', x: 64, y: 28, angle: 12, hold: 1 };
const c5Frog4: FlipbookFrame = { id: 'c5-f4', label: 'Land 1×', spoken: 'land 1 beat', x: 82, y: 72, sx: 1.15, sy: 0.88, hold: 1, puff: true };

const c5PlaneOptions: readonly [FlipbookFrame, FlipbookFrame, FlipbookFrame] = [
  { id: 'c5-p4-1x', label: '1× Quick', spoken: 'settle 1 beat', x: 84, y: 34, angle: 0, hold: 1 },
  { id: 'c5-p4-2x', label: '2× Hold', spoken: 'settle 2 beats', x: 84, y: 34, angle: 0, hold: 2 },
  { id: 'c5-p4-3x', label: '3× Long', spoken: 'settle 3 beats', x: 84, y: 34, angle: 0, hold: 3 },
];
const c5Plane1: FlipbookFrame = { id: 'c5-p1', label: 'Glide 2×', spoken: 'glide 2 beats', x: 18, y: 52, angle: -4, hold: 2 };
const c5Plane2: FlipbookFrame = { id: 'c5-p2', label: 'Zip 1×', spoken: 'zip 1 beat', x: 42, y: 44, angle: -3, hold: 1 };
const c5Plane3: FlipbookFrame = { id: 'c5-p3', label: 'Zoom 1×', spoken: 'zoom 1 beat', x: 66, y: 36, angle: -2, hold: 1 };
const c5PlaneOpen: FlipbookFrame = { id: 'c5-p4-open', label: 'Settle ?×', spoken: 'settle open timing', x: 84, y: 34, angle: 0, timingUnknown: true };

export const FLIPBOOK_LESSONS: Lesson[] = [
  flipbookLesson(
    1,
    'sequence',
    {
      title: 'Bouncing Ball Flipbook',
      description: 'Put flipbook pages in physical order so motion flows.',
      competency: 'Sequence 4 animation frames in physical cause-and-effect order from start to finish.',
      teacher:
        'Have learners act out each pose with their hands—falling, squashing flat on the desk, and rebounding—before revealing the missing page.',
      transfer:
        'Draw 4 stick-figure jump poses on the bottom corners of a small notepad and flip the pages with your thumb to watch it hop.',
    },
    [
      {
        scene: 'c1-ball-bounce',
        actor: 'ball',
        backdrop: 'park',
        editableIndex: 2,
        initial: [c1BallStart, c1BallFall, null, c1BallRise],
        solution: [c1BallStart, c1BallFall, c1BallOptions[0], c1BallRise],
        options: c1BallOptions,
        prompt: 'Fill page 3, then Step or Play. What does the ball do before bouncing up?',
        choices: ['Hits the floor and squashes', 'Freezes at the top', 'Hides in the corner'],
        correct: 0,
        explanation: 'A falling ball hits the floor and squashes on page 3 before springing back up on page 4.',
        hint: 'Fill page 3 and flip through pages 1 to 4 to see which pose links falling to rising.',
        retryHints: {
          1: 'Look at page 2—the ball is already halfway down, not stuck at the top.',
          2: 'The ball drops straight down in the center rather than jumping sideways.',
        },
      },
      {
        scene: 'c1-rocket-launch',
        actor: 'rocket',
        backdrop: 'sky',
        editableIndex: 1,
        initial: [c1RocketPad, null, c1RocketMid, c1RocketHigh],
        solution: [c1RocketPad, c1RocketOptions[1], c1RocketMid, c1RocketHigh],
        options: c1RocketOptions,
        prompt: 'Fill page 2 so the rocket launch flows smoothly. Where is the rocket on page 2?',
        choices: ['Back down on the pad', 'Just lifting off above the pad', 'Already at the top edge'],
        correct: 1,
        explanation: 'Page 2 bridges page 1 on the pad and page 3 in mid-sky by lifting off just above the pad.',
        hint: 'Compare page 1 and page 3, then test the middle pose on page 2.',
        retryHints: {
          0: 'Staying on the pad means the rocket suddenly teleports on page 3.',
          2: 'Page 3 is only in mid-sky, so page 2 cannot already be at the top.',
        },
      },
      {
        scene: 'c1-frog-hop',
        actor: 'frog',
        backdrop: 'pond',
        editableIndex: 3,
        initial: [c1FrogCrouch, c1FrogSpring, c1FrogPeak, null],
        solution: [c1FrogCrouch, c1FrogSpring, c1FrogPeak, c1FrogOptions[2]],
        options: c1FrogOptions,
        prompt: 'Complete page 4 to finish the frog’s hop across the pond. Where does it land?',
        choices: ['Back on the left lily pad', 'Hovering in the clouds', 'On the right lily pad'],
        correct: 2,
        explanation: 'After leaping from left to mid-air across pages 1–3, the frog lands on the right lily pad on page 4.',
        hint: 'Step from page 1 to page 3 and watch which side of the pond the frog is heading toward.',
        retryHints: {
          0: 'Look at pages 2 and 3—the frog hopped rightward, not backward.',
          1: 'Gravity brings the frog down after its mid-air peak on page 3.',
        },
      },
    ],
  ),
  flipbookLesson(
    2,
    'direction',
    {
      title: 'Paper Plane Direction',
      description: 'Keep moving objects pointed and travelling in one clear direction.',
      competency: 'Maintain consistent travel direction and forward orientation across flipbook frames.',
      teacher:
        'Ask learners to point with one hand in the plane or boat’s travel direction as you count 1-2-3-4 before revealing.',
      transfer:
        'Fold a paper arrow and slide it across a book in 4 small steps, keeping its tip pointed in the direction it moves.',
    },
    [
      {
        scene: 'c2-plane-right',
        actor: 'plane',
        backdrop: 'sky',
        editableIndex: 2,
        initial: [c2Plane1, c2Plane2, null, c2Plane4],
        solution: [c2Plane1, c2Plane2, c2PlaneOptions[0], c2Plane4],
        options: c2PlaneOptions,
        prompt: 'Set page 3 so the paper plane glides left to right. Which way should its nose point?',
        choices: ['Forward to the right', 'Backward to the left', 'Straight down at the ground'],
        correct: 0,
        explanation: 'When a plane flies left to right, its nose stays pointed forward to the right on every page.',
        hint: 'Try each option on page 3 and press Step to see if the nose flips the wrong way.',
        retryHints: {
          1: 'Pointing left makes the plane look like it suddenly flew backward for one page.',
          2: 'Page 4 is still high on the right, so the plane is not diving straight down.',
        },
      },
      {
        scene: 'c2-boat-left',
        actor: 'boat',
        backdrop: 'sea',
        editableIndex: 2,
        initial: [c2Boat1, c2Boat2, null, c2Boat4],
        solution: [c2Boat1, c2Boat2, c2BoatOptions[1], c2Boat4],
        options: c2BoatOptions,
        prompt: 'The sailboat travels from right to left across the sea. Which pose keeps it moving on page 3?',
        choices: ['Jump back to the right', 'Slide further left toward shore', 'Stop in the same spot as page 2'],
        correct: 1,
        explanation: 'Each page shifts the boat further left—right, mid-right, mid-left, then left shore.',
        hint: 'Look at pages 1, 2 and 4 to trace which way the boat moves across the waves.',
        retryHints: {
          0: 'Jumping back right breaks the smooth leftward trip toward page 4.',
          2: 'Page 2 is already at mid-right, so the boat needs to move closer to page 4.',
        },
      },
      {
        scene: 'c2-kite-climb',
        actor: 'kite',
        backdrop: 'park',
        editableIndex: 3,
        initial: [c2Kite1, c2Kite2, c2Kite3, null],
        solution: [c2Kite1, c2Kite2, c2Kite3, c2KiteOptions[2]],
        options: c2KiteOptions,
        prompt: 'A breeze lifts the kite higher and right on every page. Where does page 4 take it?',
        choices: ['Down onto the grass', 'Back to the start on the left', 'Highest up on the right'],
        correct: 2,
        explanation: 'Following the diagonal upward-right path puts the kite highest on the right on page 4.',
        hint: 'Check both up-down and left-right movement across pages 1, 2 and 3.',
        retryHints: {
          0: 'Each earlier page moves higher, not downward.',
          1: 'Look at page 3—the kite is already far past the left start.',
        },
      },
    ],
  ),
  flipbookLesson(
    3,
    'arc',
    {
      title: 'Curved Arcs in Motion',
      description: 'Animate smooth curved arcs and natural tilt under gravity.',
      competency: 'Predict curved parabolic trajectories and follow-the-arc orientation across animation frames.',
      teacher:
        'Trace the rainbow curve over the stage with a finger before revealing. Contrast a smooth arc with a flat straight line.',
      transfer:
        'Toss a rolled-up sock gently across a table and sketch the curved rainbow path it takes at start, peak and landing.',
    },
    [
      {
        scene: 'c3-ball-cone-arc',
        actor: 'ball',
        backdrop: 'cone',
        editableIndex: 1,
        initial: [c3Cone1, null, c3Cone3, c3Cone4],
        solution: [c3Cone1, c3ConeOptions[0], c3Cone3, c3Cone4],
        options: c3ConeOptions,
        prompt: 'Where is the ball on page 2 as it arcs over the cone?',
        choices: ['High above the cone at the arc peak', 'Low along the ground into the cone', 'Already at the far right edge'],
        correct: 0,
        explanation: 'Objects bounced into the air rise to a high curved peak before curving back down.',
        hint: 'Connect page 1 on the left and page 3 on the right with a smooth rainbow curve over the cone.',
        retryHints: {
          1: 'Going low hits the cone instead of arcing cleanly above it.',
          2: 'Page 3 is still descending on the right, so page 2 sits over the cone in the middle.',
        },
      },
      {
        scene: 'c3-swing-arc',
        actor: 'swing',
        backdrop: 'swing-frame',
        editableIndex: 1,
        initial: [c3Swing1, null, c3Swing3, c3Swing4],
        solution: [c3Swing1, c3SwingOptions[1], c3Swing3, c3Swing4],
        options: c3SwingOptions,
        prompt: 'Where does the swing pass on page 2 of its U-shaped path?',
        choices: ['Straight across at the same height', 'Through the lowest bottom center', 'Frozen high on the left'],
        correct: 1,
        explanation: 'Because the rope keeps one fixed length from the top beam, the swing dips lowest in the center.',
        hint: 'Look at the rope length from the top center hook—when hanging straight down, how low is the seat?',
        retryHints: {
          0: 'Moving straight across would mean the rope magically shrinks in the middle.',
          2: 'By page 3 the swing reaches the right side, so page 2 passes through the middle.',
        },
      },
      {
        scene: 'c3-dolphin-arc',
        actor: 'dolphin',
        backdrop: 'sea',
        editableIndex: 2,
        initial: [c3Dolphin1, c3Dolphin2, null, c3Dolphin4],
        solution: [c3Dolphin1, c3Dolphin2, c3DolphinOptions[2], c3Dolphin4],
        options: c3DolphinOptions,
        prompt: 'The dolphin leaps up, levels at the peak, then dives in. How should it tilt on page 3?',
        choices: ['Tilted up toward the sky', 'Completely flat sideways', 'Tilted down along the falling curve'],
        correct: 2,
        explanation: 'Objects moving along an arc turn to follow their path—up on the rise, level at the top, and down on the dive.',
        hint: 'Compare the tilt on page 1 (rising) and page 2 (level peak) to match the downward curve.',
        retryHints: {
          0: 'On page 3 the dolphin is heading down toward the splash on page 4.',
          1: 'A curved dive turns the nose downward toward the water rather than staying flat.',
        },
      },
    ],
  ),
  flipbookLesson(
    4,
    'spacing',
    {
      title: 'Spacing & Speed',
      description: 'Control fast and slow speed by changing how far apart frames sit.',
      competency: 'Use frame-to-frame spacing distance to show steady speed, deceleration (ease-out) and acceleration (ease-in).',
      teacher:
        'Point to the tick pins along the track. Ask whether bigger gaps between pages make movement look faster or slower.',
      transfer:
        'Line up 4 coins with tiny gaps, then 4 coins with wide gaps. Tap coin to coin in steady beats to feel slow versus fast.',
    },
    [
      {
        scene: 'c4-steady-ladybug',
        actor: 'ladybug',
        backdrop: 'track',
        editableIndex: 2,
        initial: [c4Bug1, c4Bug2, null, c4Bug4],
        solution: [c4Bug1, c4Bug2, c4BugOptions[0], c4Bug4],
        options: c4BugOptions,
        prompt: 'The ladybug moves in equal steps. Which spot fits page 3?',
        choices: ['Spot 6 (same 2-unit gap)', 'Spot 11 (sudden giant jump)', 'Spot 4 (frozen still)'],
        correct: 0,
        explanation: 'Equal 2-unit steps (2, 4, 6, 8) give steady, even motion without sudden jumps or stops.',
        hint: 'Check the step size from 2 to 4 on pages 1–2, then match that gap before 8.',
        retryHints: {
          1: 'Jumping to 11 overshoots page 4 at mark 8 and breaks steady speed.',
          2: 'Mark 4 repeats page 2 instead of stepping smoothly toward 8.',
        },
      },
      {
        scene: 'c4-slowdown-soccer',
        actor: 'soccer',
        backdrop: 'track',
        editableIndex: 3,
        initial: [c4Soccer1, c4Soccer2, c4Soccer3, null],
        solution: [c4Soccer1, c4Soccer2, c4Soccer3, c4SoccerOptions[1]],
        options: c4SoccerOptions,
        prompt: 'The ball rolls fast (+5, then +3) and slows to a stop. Which page 4 spot shows it easing to rest?',
        choices: ['Spot 12 (big +3 jump again)', 'Spot 10 (tiny +1 step)', 'Spot 5 (rolling backward)'],
        correct: 1,
        explanation: 'Shrinking gaps (+5, +3, +1) show the ball losing speed gently as it eases to a stop.',
        hint: 'Compare the first gap (+5) and second gap (+3). Make the final gap smaller still.',
        retryHints: {
          0: 'Another +3 step keeps the same speed instead of slowing down further.',
          2: 'Moving backward to 5 reverses the ball rather than slowing forward to a stop.',
        },
      },
      {
        scene: 'c4-speedup-plane',
        actor: 'plane',
        backdrop: 'track',
        editableIndex: 2,
        initial: [c4Speed1, c4Speed2, null, c4Speed4],
        solution: [c4Speed1, c4Speed2, c4SpeedOptions[2], c4Speed4],
        options: c4SpeedOptions,
        prompt: 'A gust speeds the plane up: small step (1→2), medium step, then big jump to 10. Where is page 3?',
        choices: ['Spot 2 (no move at all)', 'Spot 9 (tiny +1 left at the end)', 'Spot 5 (growing +3 then +5 gaps)'],
        correct: 2,
        explanation: 'Gaps of +1, +3 and +5 grow wider on every page (1 → 2 → 5 → 10), showing smooth speedup.',
        hint: 'Test each spot on page 3 and compare the three gap sizes from page 1 to page 4.',
        retryHints: {
          0: 'Staying at 2 leaves zero movement before a sudden +8 jump.',
          1: 'Putting page 3 at 9 makes the last step tiny (+1), which looks like slamming on brakes.',
        },
      },
    ],
  ),
  flipbookLesson(
    5,
    'timing',
    {
      title: 'Timing & Beat Holds',
      description: 'Shape motion weight and rhythm using 1×, 2× and 3× frame holds.',
      competency: 'Adjust frame timing holds (1×, 2×, 3×) to create hang-time, anticipation and rhythmic beat totals.',
      teacher:
        'Tap steady beats aloud while stepping through each page’s timing dots (1× = 1 beat, 2× = 2 beats, 3× = 3 beats) before revealing.',
      transfer:
        'Clap steady beats while flipping a 4-page drawing, pausing for 2 claps on the peak page to feel hang-time.',
    },
    [
      {
        scene: 'c5-apex-hang',
        actor: 'ball',
        backdrop: 'park',
        timingMode: true,
        editableIndex: 1,
        initial: [c5Hang1, c5HangOpen, c5Hang3, c5Hang4],
        solution: [c5Hang1, c5HangOptions[2], c5Hang3, c5Hang4],
        options: c5HangOptions,
        prompt: 'Try a 3× hold at the top. How does it change the bounce?',
        choices: ['The ball hangs longer at the peak before falling', 'The ball stops on the floor forever', 'The ball disappears on page 2'],
        correct: 0,
        explanation: 'Holding page 2 for 3× beats creates realistic hang-time at the top of the arc where gravity slows the ball.',
        hint: 'Select 3× Hang on page 2 and play to watch how long the peak frame stays on screen.',
        retryHints: {
          1: 'Page 2 is high at the peak, not down on the floor.',
          2: 'A 3× hold keeps the ball visible longer rather than hiding it.',
        },
      },
      {
        scene: 'c5-frog-anticipation',
        actor: 'frog',
        backdrop: 'pond',
        timingMode: true,
        editableIndex: 0,
        initial: [c5FrogOpen, c5Frog2, c5Frog3, c5Frog4],
        solution: [c5FrogOptions[1], c5Frog2, c5Frog3, c5Frog4],
        options: c5FrogOptions,
        prompt: 'Why hold the frog’s crouch for two beats before it jumps?',
        choices: ['To make the pond smaller', 'To build anticipation before a snappy spring', 'To make the frog land backward'],
        correct: 1,
        explanation: 'Holding the crouch for 2× beats builds anticipation so the 1× spring forward feels energetic and snappy.',
        hint: 'Try 2× Hold on page 1 and feel the pause right before pages 2–4 fly across the pond.',
        retryHints: {
          0: 'Timing changes how long a pose lasts, not the size of the background.',
          2: 'Pages 2–4 still carry the frog forward onto the right lily pad.',
        },
      },
      {
        scene: 'c5-plane-beats',
        actor: 'plane',
        backdrop: 'sky',
        timingMode: true,
        editableIndex: 3,
        initial: [c5Plane1, c5Plane2, c5Plane3, c5PlaneOpen],
        solution: [c5Plane1, c5Plane2, c5Plane3, c5PlaneOptions[1]],
        options: c5PlaneOptions,
        prompt: 'Hold page 4 for two beats. How many beats are there in all?',
        choices: ['4 beats', '5 beats', '6 beats'],
        correct: 2,
        explanation: 'Adding the timing holds across all four pages gives 2 + 1 + 1 + 2 = 6 total beats.',
        hint: 'Place 2× Hold on page 4, then add up the timing dots shown on pages 1, 2, 3 and 4.',
        retryHints: {
          0: 'Four beats would mean every single page is only 1×, without any 2× holds.',
          1: 'Remember both page 1 and page 4 hold for 2× beats.',
        },
      },
    ],
  ),
];
