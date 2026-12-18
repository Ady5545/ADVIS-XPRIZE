import type { Lesson, Stage, Step } from './learning.mts';

export type Pos = 'L' | 'C' | 'R';
export type Zoom = 'W' | 'M' | 'C';
export type Orient = 'land' | 'port';
export type FrameCfg = { readonly pos: Pos; readonly zoom: Zoom; readonly orient: Orient };
export type SceneId = 'cat' | 'kite' | 'duck' | 'fox' | 'ladybug' | 'train' | 'giraffe' | 'bridge' | 'rocket' | 'lighthouse' | 'windmill' | 'tree' | 'bird' | 'boat' | 'bike';
export type FramingVisual = { readonly kind: 'framing'; readonly mode: 'aim' | 'zoom' | 'orient' | 'thirds' | 'lead'; readonly scene: SceneId; readonly start: FrameCfg; readonly solved: FrameCfg };

export const SCENES: Record<SceneId, { label: string; sx: number; sw: number; sh: number; side?: 'L' | 'R'; dir?: 'L' | 'R' }> = {
  cat: { label: 'cat', sx: 149, sw: 48, sh: 48 }, kite: { label: 'kite', sx: 51, sw: 46, sh: 52 }, duck: { label: 'duck', sx: 100, sw: 52, sh: 42 },
  fox: { label: 'fox', sx: 100, sw: 76, sh: 52 }, ladybug: { label: 'ladybug', sx: 100, sw: 36, sh: 30 }, train: { label: 'toy train', sx: 100, sw: 156, sh: 44 },
  giraffe: { label: 'giraffe', sx: 100, sw: 46, sh: 104 }, bridge: { label: 'bridge', sx: 100, sw: 128, sh: 54 }, rocket: { label: 'rocket', sx: 100, sw: 48, sh: 104 },
  lighthouse: { label: 'lighthouse and moon', sx: 100, sw: 40, sh: 64, side: 'R' }, windmill: { label: 'windmill and barn', sx: 100, sw: 44, sh: 62, side: 'L' },
  tree: { label: 'blossom tree and pond', sx: 100, sw: 48, sh: 62, side: 'R' }, bird: { label: 'flying bird', sx: 100, sw: 46, sh: 34, dir: 'R' },
  boat: { label: 'sailboat', sx: 100, sw: 46, sh: 48, dir: 'L' }, bike: { label: 'cyclist', sx: 100, sw: 48, sh: 42, dir: 'R' },
};

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];
const cfg = (pos: Pos, zoom: Zoom, orient: Orient): FrameCfg => ({ pos, zoom, orient });
type Spec = [prompt: string, visual: FramingVisual, choices: readonly [string, string, string], correct: 0 | 1 | 2, hint: string, explanation: string];

function workshop(grade: Lesson['grade'], title: string, description: string, teacher: string, transfer: string, steps: [Spec, Spec, Spec]): Lesson {
  return {
    id: `framing-${grade}`, version: 1, world: 'creative', grade, art: 'camera', title, description, competency: description, teacher, transfer,
    steps: steps.map(([prompt, visual, choices, correct, hint, explanation], i): Step => ({ stage: STAGES[i], prompt, visual, choices: [...choices], correct, hint, explanation })),
  };
}

export const FRAMING_LESSONS: Lesson[] = [
  workshop(1, 'Aim at the subject', 'Move the camera frame so the whole subject sits inside the photo.',
    'Have learners watch the photo card on the right as they test Left, Centre and Right before picking an answer.',
    'Cut a rectangle window from scrap cardboard. Hold it up to frame a mug on a table without slicing off the handle.', [
      ['The cat is missing from the photo! Where should you aim to fit the whole cat?',
        { kind: 'framing', mode: 'aim', scene: 'cat', start: cfg('L', 'M', 'land'), solved: cfg('R', 'M', 'land') },
        ['Left', 'Centre', 'Right'], 2, 'Try each aim button and check the photo card until the whole cat shows.', 'Aiming Right puts the entire cat neatly inside the frame.'],
      ['Frame the flying kite without cutting off its ribbon tail. Which aim works?',
        { kind: 'framing', mode: 'aim', scene: 'kite', start: cfg('R', 'M', 'land'), solved: cfg('L', 'M', 'land') },
        ['Left', 'Centre', 'Right'], 0, 'Look for the side of the sky where the kite is flying, then check the photo card.', 'Aiming Left captures both the kite diamond and its flowing tail.'],
      ['Only a splash shows right now. Which aim frames the whole pond duck?',
        { kind: 'framing', mode: 'aim', scene: 'duck', start: cfg('L', 'M', 'land'), solved: cfg('C', 'M', 'land') },
        ['Left', 'Centre', 'Right'], 1, 'Slide the frame toward the middle until beak and tail both appear.', 'Aiming at the Centre frames the whole duck cleanly.'],
    ]),
  workshop(2, 'Zoom and crop', 'Pick wide, medium or close framing so the subject fits clearly.',
    'Compare whether the subject is lost in empty space, fits whole, or has parts clipped off at each zoom.',
    'Draw a tiny flower in the middle of a large page, then slide two L-shaped paper strips together to crop out empty edges.', [
      ['We want the whole fox clear in the photo without cutting off ears or tail. Which zoom fits best?',
        { kind: 'framing', mode: 'zoom', scene: 'fox', start: cfg('C', 'W', 'land'), solved: cfg('C', 'M', 'land') },
        ['Wide', 'Medium', 'Close'], 1, 'Test all three zooms and check the photo card for both ears and tail.', 'Medium zoom crops extra meadow while keeping the whole fox inside.'],
      ['Show the spots on this tiny ladybug as clearly as possible. Which zoom works best?',
        { kind: 'framing', mode: 'zoom', scene: 'ladybug', start: cfg('C', 'W', 'land'), solved: cfg('C', 'C', 'land') },
        ['Wide', 'Medium', 'Close'], 2, 'Keep zooming in until the ladybug fills most of the photo card.', 'Close zoom fills the photo with the tiny ladybug so its spots stand out.'],
      ['Capture all three toy train cars from engine to caboose. Which zoom fits the whole train?',
        { kind: 'framing', mode: 'zoom', scene: 'train', start: cfg('C', 'C', 'land'), solved: cfg('C', 'W', 'land') },
        ['Wide', 'Medium', 'Close'], 0, 'Pull back until both the front engine and the last caboose fit in the photo.', 'Wide zoom gives enough room across the frame for all three cars.'],
    ]),
  workshop(3, 'Landscape or portrait', 'Turn the frame wide or tall to match the shape of the subject.',
    'Ask pupils to trace whether a subject stretches across or up-and-down before turning the camera frame.',
    'Sketch a tall lamppost and a wide school bus on paper. Turn a rectangular card upright or sideways to match each one.', [
      ['The giraffe’s head and hooves are cut off! Which camera shape fits a tall subject?',
        { kind: 'framing', mode: 'orient', scene: 'giraffe', start: cfg('C', 'M', 'land'), solved: cfg('C', 'M', 'port') },
        ['Landscape (wide)', 'Portrait (tall)', 'Cannot fit'], 1, 'Turn the frame and check the photo card for both the head and hooves.', 'Portrait turns the long edge upright so the tall giraffe fits head to hooves.'],
      ['Both ends of the bridge are clipped. Which turn frames the bridge from bank to bank?',
        { kind: 'framing', mode: 'orient', scene: 'bridge', start: cfg('C', 'M', 'port'), solved: cfg('C', 'M', 'land') },
        ['Landscape (wide)', 'Portrait (tall)', 'Zoom closer'], 0, 'Notice which way the bridge stretches across the river, then test both turns.', 'Landscape matches the wide bridge so both riverbanks stay in frame.'],
      ['Frame the whole rocket from nose cone to launchpad fins. Which orientation fits?',
        { kind: 'framing', mode: 'orient', scene: 'rocket', start: cfg('C', 'M', 'land'), solved: cfg('C', 'M', 'port') },
        ['Still clipped', 'Landscape (wide)', 'Portrait (tall)'], 2, 'Try turning the camera upright and inspect the top tip and bottom fins.', 'A tall rocket fits cleanly inside a Portrait frame.'],
    ]),
  workshop(4, 'Rule of thirds', 'Use the thirds grid to place the main subject cleanly off-centre.',
    'Toggle the 3×3 grid first so learners see why placing a subject on a thirds line leaves room for the scene.',
    'Fold a sheet of paper into 3 columns and 3 rows. Draw a tree on one vertical crease and a small sun on the other.', [
      ['Turn on Grid. Which frame puts the lighthouse on a thirds line while keeping the moon in view?',
        { kind: 'framing', mode: 'thirds', scene: 'lighthouse', start: cfg('C', 'M', 'land'), solved: cfg('R', 'M', 'land') },
        ['Left', 'Centre', 'Right'], 2, 'Turn on Grid and compare where the lighthouse tower sits relative to the dashed lines.', 'Framing Right aligns the lighthouse with the left thirds line and keeps the moon inside.'],
      ['Turn on Grid. Place the windmill on a thirds line without clipping the red barn. Which frame works?',
        { kind: 'framing', mode: 'thirds', scene: 'windmill', start: cfg('C', 'M', 'land'), solved: cfg('L', 'M', 'land') },
        ['Left', 'Centre', 'Right'], 0, 'Check which frame puts the windmill right on a dashed line while showing the barn.', 'Framing Left places the windmill on the right thirds line with the barn in view.'],
      ['Turn on Grid and test all frames. Where does the best composition place the blossom tree?',
        { kind: 'framing', mode: 'thirds', scene: 'tree', start: cfg('L', 'M', 'land'), solved: cfg('R', 'M', 'land') },
        ['Dead centre', 'Left third with pond in view', 'Clipped off the edge'], 1, 'Compare Centre with the thirds lines while watching whether the pond stays visible.', 'Framing Right sets the tree on the left thirds line while keeping the pond in view.'],
    ]),
  workshop(5, 'Space ahead to move', 'Leave open lead room in front of a moving subject.',
    'Have learners point the direction the subject is moving first, then leave open space in front of its nose or bow.',
    'Draw a fast toy car near the left edge of a sheet of paper so it has plenty of open road ahead to drive into.', [
      ['The bird is flying right. Which frame leaves open sky ahead of its beak?',
        { kind: 'framing', mode: 'lead', scene: 'bird', start: cfg('L', 'M', 'land'), solved: cfg('R', 'M', 'land') },
        ['Left', 'Centre', 'Right'], 2, 'Watch the space in front of the bird’s beak in the photo card as you shift the frame.', 'Framing Right places the bird on the left so wide sky opens ahead of its flight.'],
      ['The sailboat is gliding left. Which frame gives it open water ahead of the bow?',
        { kind: 'framing', mode: 'lead', scene: 'boat', start: cfg('R', 'M', 'land'), solved: cfg('L', 'M', 'land') },
        ['Left', 'Centre', 'Right'], 0, 'Check which side the boat points toward, then leave extra water on that side.', 'Framing Left leaves open sea ahead of the left-facing sailboat.'],
      ['The cyclist is pedalling right. Where should the cyclist sit in a well-framed photo?',
        { kind: 'framing', mode: 'lead', scene: 'bike', start: cfg('C', 'M', 'land'), solved: cfg('R', 'M', 'land') },
        ['Right edge of photo', 'Left side with road ahead', 'Squashed in middle'], 1, 'Test the frames and pick the photo with more open road in front of the front wheel.', 'Framing Right places the cyclist on the left so open road stretches ahead.'],
    ]),
];
