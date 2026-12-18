import type { Lesson, Stage, Step } from './learning.mts';

export type SceneMode = 'depth' | 'overlap' | 'size' | 'horizon' | 'perspective';
export type SceneBackdrop = 'meadow' | 'coast' | 'hills' | 'pathway';
export type SceneHorizon = 'low' | 'mid' | 'high';
export type SceneDepth = 'back' | 'mid' | 'front';
export type SceneLane = 'left' | 'center-left' | 'center' | 'center-right' | 'right';
export type SceneSize = 'small' | 'medium' | 'large';
export type SceneArt =
  | 'fox'
  | 'pine'
  | 'cottage'
  | 'flower'
  | 'boat'
  | 'island'
  | 'balloon'
  | 'sun'
  | 'hill'
  | 'lantern'
  | 'kite';

export interface SceneElement {
  readonly id: string;
  readonly art: SceneArt;
  readonly label: string;
  readonly depth: SceneDepth;
  readonly lane: SceneLane;
  readonly size: SceneSize;
  readonly layer: number;
  readonly editable?: boolean;
}

export interface SceneVisual {
  readonly kind: 'scenes';
  readonly grade: 1 | 2 | 3 | 4 | 5;
  readonly sceneId: string;
  readonly mode: SceneMode;
  readonly backdrop: SceneBackdrop;
  readonly horizonEditable?: boolean;
  readonly initialHorizon: SceneHorizon;
  readonly solutionHorizon: SceneHorizon;
  readonly initial: readonly SceneElement[];
  readonly solution: readonly SceneElement[];
}

const DEPTH_ORDER: Record<SceneDepth, number> = { back: 0, mid: 1, front: 2 };

export function orderedElements(mode: SceneMode, elements: readonly SceneElement[]): SceneElement[] {
  return [...elements].sort((a, b) =>
    mode === 'overlap'
      ? a.layer - b.layer
      : DEPTH_ORDER[a.depth] - DEPTH_ORDER[b.depth] || a.layer - b.layer,
  );
}

export function describeScene(
  visual: SceneVisual,
  elements: readonly SceneElement[],
  horizon: SceneHorizon,
): string {
  const ordered = orderedElements(visual.mode, elements);
  const parts = ordered.map((el, i) => `${el.label} ${el.depth} ${el.size} layer ${i + 1}`);
  return `Paper-cut ${visual.backdrop} scene (${horizon} horizon): ${parts.join(', ')}`;
}

type SceneStepSpec = {
  sceneId: string;
  backdrop: SceneBackdrop;
  horizonEditable?: boolean;
  initialHorizon: SceneHorizon;
  solutionHorizon: SceneHorizon;
  initial: readonly SceneElement[];
  solution: readonly SceneElement[];
  prompt: string;
  choices: readonly [string, string, string];
  correct: 0 | 1 | 2;
  explanation: string;
  hint: string;
  retryHints: Readonly<Record<number, string>>;
};

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

function sceneLesson(
  grade: 1 | 2 | 3 | 4 | 5,
  mode: SceneMode,
  details: Omit<Lesson, 'id' | 'version' | 'world' | 'grade' | 'art' | 'steps'>,
  steps: readonly [SceneStepSpec, SceneStepSpec, SceneStepSpec],
): Lesson {
  return {
    ...details,
    id: `scenes-${grade}`,
    version: 1,
    world: 'creative',
    grade,
    // 'easel' token added in learning.mts by parent.
    art: 'easel',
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
          kind: 'scenes',
          grade,
          sceneId: spec.sceneId,
          mode,
          backdrop: spec.backdrop,
          horizonEditable: spec.horizonEditable,
          initialHorizon: spec.initialHorizon,
          solutionHorizon: spec.solutionHorizon,
          initial: spec.initial,
          solution: spec.solution,
        },
      }),
    ),
  };
}

const el = (
  id: string,
  art: SceneArt,
  label: string,
  depth: SceneDepth,
  lane: SceneLane,
  size: SceneSize,
  layer: number,
  editable = false,
): SceneElement => ({ id, art, label, depth, lane, size, layer, editable });

export const SCENE_LESSONS: Lesson[] = [
  sceneLesson(
    1,
    'depth',
    {
      title: 'Near & Far Layers',
      description: 'Place hills, trees and animals in the front or back of a picture.',
      competency: 'Arrange landscape elements across background, middle ground and foreground depth layers.',
      teacher:
        'Have children point to the bottom, middle and top of the picture before moving pieces. Ask why the bottom edge feels closest.',
      transfer:
        'Tear or cut three paper shapes—a hill, a house and a flower—and lay them on a table from back to front.',
    },
    [
      {
        sceneId: 'c1-meadow-fox',
        backdrop: 'meadow',
        initialHorizon: 'mid',
        solutionHorizon: 'mid',
        initial: [
          el('cottage', 'cottage', 'Cottage', 'mid', 'center-left', 'medium', 1),
          el('fox', 'fox', 'Fox', 'back', 'center-right', 'medium', 2, true),
        ],
        solution: [
          el('cottage', 'cottage', 'Cottage', 'mid', 'center-left', 'medium', 1),
          el('fox', 'fox', 'Fox', 'front', 'center-right', 'medium', 2, true),
        ],
        prompt: 'Move the fox to the Front grass. Which part of a picture shows things closest to us?',
        choices: ['The sky at the top', 'Behind the distant hills', 'The foreground at the bottom'],
        correct: 2,
        explanation: 'Things placed low in the foreground sit closest to us, while distant hills sit higher in the back.',
        hint: 'Try Back, Middle and Front on the fox and see which spot feels nearest.',
        retryHints: {
          0: 'The top sky sits far above the ground, not close in front.',
          1: 'Behind the distant hills puts the fox far away instead of near.',
        },
      },
      {
        sceneId: 'c1-coast-boat',
        backdrop: 'coast',
        initialHorizon: 'mid',
        solutionHorizon: 'mid',
        initial: [
          el('boat', 'boat', 'Boat', 'front', 'center-left', 'medium', 1, true),
          el('flower', 'flower', 'Flower', 'back', 'right', 'medium', 2, true),
        ],
        solution: [
          el('boat', 'boat', 'Boat', 'back', 'center-left', 'medium', 1, true),
          el('flower', 'flower', 'Flower', 'front', 'right', 'medium', 2, true),
        ],
        prompt: 'Put the boat on the Back sea and the flower on the Front grass. Where does the far sea sit?',
        choices: ['Higher up near the horizon', 'Right at the bottom edge', 'Floating above the sun'],
        correct: 0,
        explanation: 'In a landscape, distant water sits higher near the horizon while the grassy foreground sits at the bottom.',
        hint: 'Select each piece and test Back, Middle and Front until both sit where they belong.',
        retryHints: {
          1: 'The bottom edge is the grassy foreground closest to us.',
          2: 'Water stays below the sky line rather than floating above the sun.',
        },
      },
      {
        sceneId: 'c1-hills-balloon',
        backdrop: 'hills',
        initialHorizon: 'mid',
        solutionHorizon: 'mid',
        initial: [
          el('cottage', 'cottage', 'Cottage', 'mid', 'left', 'medium', 1),
          el('balloon', 'balloon', 'Balloon', 'front', 'center', 'medium', 2, true),
          el('fox', 'fox', 'Fox', 'back', 'right', 'medium', 3, true),
        ],
        solution: [
          el('cottage', 'cottage', 'Cottage', 'mid', 'left', 'medium', 1),
          el('balloon', 'balloon', 'Balloon', 'back', 'center', 'medium', 2, true),
          el('fox', 'fox', 'Fox', 'front', 'right', 'medium', 3, true),
        ],
        prompt: 'Send the balloon to Back and bring the fox to Front. Which order goes from far to near?',
        choices: ['Front, Middle, Back', 'Back, Middle, Front', 'Middle, Back, Front'],
        correct: 1,
        explanation: 'Reading top to bottom goes Back (balloon), Middle (cottage), then Front (fox).',
        hint: 'Put the balloon in Back and the fox in Front, then read the three layers from top to bottom.',
        retryHints: {
          0: 'Front to Back goes from near to far, the reverse of far to near.',
          2: 'Check which layer sits highest up in the distance first.',
        },
      },
    ],
  ),
  sceneLesson(
    2,
    'overlap',
    {
      title: 'Paper-Cut Overlap',
      description: 'Layer shapes in front or behind to show which is closer.',
      competency: 'Use overlapping layer order so nearer paper shapes partially cover farther shapes.',
      teacher:
        'Hold two paper cut-outs one in front of the other. Ask what part is hidden and which piece must be closer.',
      transfer:
        'Place your hand in front of a cup on a desk, then behind it. Notice which one hides part of the other.',
    },
    [
      {
        sceneId: 'c2-fox-pine',
        backdrop: 'meadow',
        initialHorizon: 'mid',
        solutionHorizon: 'mid',
        initial: [
          el('fox', 'fox', 'Fox', 'front', 'center-left', 'large', 1, true),
          el('pine', 'pine', 'Pine', 'front', 'center', 'large', 2, true),
        ],
        solution: [
          el('pine', 'pine', 'Pine', 'front', 'center', 'large', 1, true),
          el('fox', 'fox', 'Fox', 'front', 'center-left', 'large', 2, true),
        ],
        prompt: 'Bring the fox in front of the pine tree. How do we know the fox is closer?',
        choices: ['The pine tree hides the fox', 'The fox covers part of the tree', 'Neither shape touches the other'],
        correct: 1,
        explanation: 'When the fox overlaps in front, it covers part of the tree behind it, showing the fox is closer.',
        hint: 'Select Fox and tap In front, then look where the two shapes meet.',
        retryHints: {
          0: 'Look closely after bringing the fox forward—the fox is no longer hidden.',
          2: 'Try toggling In front and Behind to see which cut-out hides part of the other.',
        },
      },
      {
        sceneId: 'c2-boat-island',
        backdrop: 'coast',
        initialHorizon: 'mid',
        solutionHorizon: 'mid',
        initial: [
          el('island', 'island', 'Island', 'mid', 'center', 'large', 1, true),
          el('boat', 'boat', 'Boat', 'mid', 'center-left', 'medium', 2, true),
        ],
        solution: [
          el('boat', 'boat', 'Boat', 'mid', 'center-left', 'medium', 1, true),
          el('island', 'island', 'Island', 'mid', 'center', 'large', 2, true),
        ],
        prompt: 'Tuck the boat behind the rocky island. What happens when the boat moves behind?',
        choices: ['The boat covers the whole island', 'The boat shrinks to a tiny dot', 'The island hides part of the boat'],
        correct: 2,
        explanation: 'Sending the boat behind lets the closer island overlap and hide part of the boat.',
        hint: 'Select Boat and tap Behind, then check the bottom of the boat.',
        retryHints: {
          0: 'Covering the island happens when the boat sits in front, not behind.',
          1: 'Changing layer order hides part of a shape without changing its size.',
        },
      },
      {
        sceneId: 'c2-sun-hill',
        backdrop: 'hills',
        initialHorizon: 'mid',
        solutionHorizon: 'mid',
        initial: [
          el('hill', 'hill', 'Hill', 'mid', 'center', 'large', 1, true),
          el('sun', 'sun', 'Sun', 'back', 'center-right', 'large', 2, true),
        ],
        solution: [
          el('sun', 'sun', 'Sun', 'back', 'center-right', 'large', 1, true),
          el('hill', 'hill', 'Hill', 'mid', 'center', 'large', 2, true),
        ],
        prompt: 'Put the rising sun behind the green hill. Which layer order looks real?',
        choices: ['Hill in front, sun behind', 'Sun in front, hill behind', 'Sun pasted below the grass'],
        correct: 0,
        explanation: 'A distant sun belongs behind the hill so the ridge cleanly overlaps the sun’s lower edge.',
        hint: 'Try putting Sun behind Hill and look at the curved ridge of the hill.',
        retryHints: {
          1: 'If the sun sits in front, it looks pasted onto the hill instead of far away.',
          2: 'The sun rises behind the distant hill, not below the foreground grass.',
        },
      },
    ],
  ),
  sceneLesson(
    3,
    'size',
    {
      title: 'Near & Far Size',
      description: 'Change object size so near and far parts feel real.',
      competency: 'Match relative object size to distance by making near objects larger and far objects smaller.',
      teacher:
        'Compare two identical paper trees. Place one near the bottom and a smaller one near the horizon to show depth.',
      transfer:
        'Hold a pencil close to one eye and look at a doorway across the room. Compare how big the close pencil looks beside the far door.',
    },
    [
      {
        sceneId: 'c3-pines',
        backdrop: 'meadow',
        initialHorizon: 'mid',
        solutionHorizon: 'mid',
        initial: [
          el('far-pine', 'pine', 'Far pine', 'back', 'left', 'large', 1, true),
          el('near-pine', 'pine', 'Near pine', 'front', 'right', 'small', 2, true),
        ],
        solution: [
          el('far-pine', 'pine', 'Far pine', 'back', 'left', 'small', 1, true),
          el('near-pine', 'pine', 'Near pine', 'front', 'right', 'large', 2, true),
        ],
        prompt: 'Resize both pine trees so the picture feels deep. How should the far tree look?',
        choices: ['Smaller than the near tree', 'Larger than the near tree', 'The exact same height'],
        correct: 0,
        explanation: 'Distant objects look smaller to our eyes, while the same kind of object close up looks larger.',
        hint: 'Select Far pine and Near pine and test Small, Medium and Large on each.',
        retryHints: {
          1: 'A giant far tree makes the distant hill look tiny instead of far away.',
          2: 'Equal heights flatten the space instead of showing near and far.',
        },
      },
      {
        sceneId: 'c3-boats',
        backdrop: 'coast',
        initialHorizon: 'mid',
        solutionHorizon: 'mid',
        initial: [
          el('far-boat', 'boat', 'Far boat', 'back', 'left', 'large', 1, true),
          el('near-boat', 'boat', 'Near boat', 'front', 'right', 'medium', 2, true),
        ],
        solution: [
          el('far-boat', 'boat', 'Far boat', 'back', 'left', 'small', 1, true),
          el('near-boat', 'boat', 'Near boat', 'front', 'right', 'large', 2, true),
        ],
        prompt: 'Size both boats to show distance across the bay. Which boat is closest?',
        choices: ['The small boat on the far line', 'Both boats look equally close', 'The large boat low in front'],
        correct: 2,
        explanation: 'Making the front boat large and the far boat small creates clear depth across the water.',
        hint: 'Shrink the boat near the horizon and enlarge the boat in the front bay.',
        retryHints: {
          0: 'A small boat high on the horizon looks far away, not close.',
          1: 'Try comparing Large in front with Small in back.',
        },
      },
      {
        sceneId: 'c3-balloons',
        backdrop: 'hills',
        initialHorizon: 'mid',
        solutionHorizon: 'mid',
        initial: [
          el('front-balloon', 'balloon', 'Front balloon', 'front', 'left', 'large', 1),
          el('mid-balloon', 'balloon', 'Mid balloon', 'mid', 'center', 'large', 2, true),
          el('far-balloon', 'balloon', 'Far balloon', 'back', 'right', 'medium', 3, true),
        ],
        solution: [
          el('front-balloon', 'balloon', 'Front balloon', 'front', 'left', 'large', 1),
          el('mid-balloon', 'balloon', 'Mid balloon', 'mid', 'center', 'medium', 2, true),
          el('far-balloon', 'balloon', 'Far balloon', 'back', 'right', 'small', 3, true),
        ],
        prompt: 'Size the middle and far balloons behind the large front balloon. Which order shows depth?',
        choices: ['Small, Medium, Large from front to back', 'Large, Medium, Small from front to back', 'Large, Large, Small from front to back'],
        correct: 1,
        explanation: 'Stepping smoothly from Large (front) to Medium (middle) to Small (far) shows increasing distance.',
        hint: 'Give each balloon a different size so they shrink step by step into the distance.',
        retryHints: {
          0: 'Growing larger toward the back flips distance upside down.',
          2: 'If front and middle are both Large, they look the same distance away.',
        },
      },
    ],
  ),
  sceneLesson(
    4,
    'horizon',
    {
      title: 'Horizon Line Studio',
      description: 'Shift the horizon high or low to balance sky and ground.',
      competency: 'Adjust the horizon line height to emphasize sky or land and anchor distant objects where sky meets ground.',
      teacher:
        'Ask students what gets more space when the horizon rises or drops, then connect the horizon to eye level.',
      transfer:
        'Look out a window or across a park and trace with your finger the line where sky meets land or rooftops.',
    },
    [
      {
        sceneId: 'c4-high-meadow',
        backdrop: 'meadow',
        horizonEditable: true,
        initialHorizon: 'low',
        solutionHorizon: 'high',
        initial: [
          el('cottage', 'cottage', 'Cottage', 'back', 'left', 'small', 1),
          el('flower', 'flower', 'Flower', 'front', 'center', 'large', 2),
          el('fox', 'fox', 'Fox', 'mid', 'right', 'medium', 3),
        ],
        solution: [
          el('cottage', 'cottage', 'Cottage', 'back', 'left', 'small', 1),
          el('flower', 'flower', 'Flower', 'front', 'center', 'large', 2),
          el('fox', 'fox', 'Fox', 'mid', 'right', 'medium', 3),
        ],
        prompt: 'Test Low, Mid and High horizon lines. Which horizon gives the biggest meadow?',
        choices: ['Low horizon', 'High horizon', 'Mid horizon'],
        correct: 1,
        explanation: 'A high horizon pushes the sky higher up, leaving most of the picture for the meadow.',
        hint: 'Switch between Low horizon, Mid horizon and High horizon and compare the green ground.',
        retryHints: {
          0: 'A low horizon gives lots of sky and only a narrow strip of ground.',
          2: 'Mid splits sky and ground evenly instead of giving the biggest meadow.',
        },
      },
      {
        sceneId: 'c4-low-sky',
        backdrop: 'hills',
        horizonEditable: true,
        initialHorizon: 'high',
        solutionHorizon: 'low',
        initial: [
          el('kite', 'kite', 'Kite', 'back', 'center-left', 'medium', 1),
          el('balloon', 'balloon', 'Balloon', 'back', 'right', 'small', 2),
          el('pine', 'pine', 'Pine', 'front', 'left', 'large', 3),
        ],
        solution: [
          el('kite', 'kite', 'Kite', 'back', 'center-left', 'medium', 1),
          el('balloon', 'balloon', 'Balloon', 'back', 'right', 'small', 2),
          el('pine', 'pine', 'Pine', 'front', 'left', 'large', 3),
        ],
        prompt: 'Shift the horizon to open a wide sky for the kite and balloon. Which gives the widest sky?',
        choices: ['Low horizon', 'High horizon', 'Mid horizon'],
        correct: 0,
        explanation: 'Lowering the horizon opens a tall sky above the hills for kites and balloons.',
        hint: 'Try all three horizon buttons and watch how much blue sky opens above the hills.',
        retryHints: {
          1: 'A high horizon squeezes the sky into a narrow band at the top.',
          2: 'Mid leaves half the picture as hills; try lowering the horizon further.',
        },
      },
      {
        sceneId: 'c4-ship-horizon',
        backdrop: 'coast',
        horizonEditable: true,
        initialHorizon: 'mid',
        solutionHorizon: 'mid',
        initial: [
          el('island', 'island', 'Island', 'mid', 'left', 'medium', 1),
          el('ship', 'boat', 'Ship', 'front', 'center', 'small', 2, true),
        ],
        solution: [
          el('ship', 'boat', 'Ship', 'back', 'center', 'small', 1, true),
          el('island', 'island', 'Island', 'mid', 'left', 'medium', 2),
        ],
        prompt: 'Place the distant ship on Horizon, then shift the horizon. What is the horizon?',
        choices: ['The top border of the frame', 'The bottom grass edge', 'The line where sky meets sea or land'],
        correct: 2,
        explanation: 'The horizon is the line where sky meets sea or land, so a distant ship sits right along it.',
        hint: 'Place Ship on Horizon, then try Low horizon and High horizon to see what the ship follows.',
        retryHints: {
          0: 'The top edge is the frame border, not where sky meets sea.',
          1: 'The bottom edge is the closest foreground, not the distant horizon.',
        },
      },
    ],
  ),
  sceneLesson(
    5,
    'perspective',
    {
      title: 'Perspective Path',
      description: 'Shrink and align objects along lines that meet on the horizon.',
      competency: 'Compose linear perspective by aligning receding elements along converging lines toward a vanishing point.',
      teacher:
        'Toggle Guide lines on and trace both path edges with a finger to where they meet on the horizon.',
      transfer:
        'Stand at one end of a straight hallway or footpath and notice how the floor edges look closer together in the distance.',
    },
    [
      {
        sceneId: 'c5-path-pine',
        backdrop: 'pathway',
        initialHorizon: 'mid',
        solutionHorizon: 'mid',
        initial: [
          el('near-pine', 'pine', 'Near pine', 'front', 'left', 'large', 1),
          el('mid-pine', 'pine', 'Mid pine', 'mid', 'left', 'medium', 2),
          el('far-pine', 'pine', 'Far pine', 'front', 'right', 'large', 3, true),
        ],
        solution: [
          el('far-pine', 'pine', 'Far pine', 'back', 'right', 'small', 1, true),
          el('mid-pine', 'pine', 'Mid pine', 'mid', 'left', 'medium', 2),
          el('near-pine', 'pine', 'Near pine', 'front', 'left', 'large', 3),
        ],
        prompt: 'Move the far pine to Far and Small on the path. Where do the path sides meet?',
        choices: ['At the bottom corners', 'At a vanishing point on the horizon', 'Behind the foreground tree'],
        correct: 1,
        explanation: 'Parallel path edges appear to meet at one vanishing point on the horizon, where objects look smallest.',
        hint: 'Turn on Guide lines, set the pine to Far and Small, and follow the dotted rails.',
        retryHints: {
          0: 'At the bottom corners, the path edges are widest apart rather than meeting.',
          2: 'Follow the dotted rails upward toward the horizon line.',
        },
      },
      {
        sceneId: 'c5-lantern-ave',
        backdrop: 'pathway',
        initialHorizon: 'mid',
        solutionHorizon: 'mid',
        initial: [
          el('far-lantern', 'lantern', 'Far lantern', 'back', 'left', 'small', 1),
          el('near-lantern', 'lantern', 'Near lantern', 'front', 'left', 'large', 2),
          el('mid-lantern', 'lantern', 'Mid lantern', 'front', 'right', 'small', 3, true),
        ],
        solution: [
          el('far-lantern', 'lantern', 'Far lantern', 'back', 'left', 'small', 1),
          el('mid-lantern', 'lantern', 'Mid lantern', 'mid', 'right', 'medium', 2, true),
          el('near-lantern', 'lantern', 'Near lantern', 'front', 'left', 'large', 3),
        ],
        prompt: 'Set the middle lantern to Mid and Medium along the path. How do receding objects change?',
        choices: ['They grow larger toward the horizon', 'They stay the exact same width apart', 'They look smaller and closer to the center'],
        correct: 2,
        explanation: 'As objects step farther down a perspective path, they look smaller and closer to the center vanishing line.',
        hint: 'Compare Near, Mid and Far with Guide lines turned on.',
        retryHints: {
          0: 'Objects look smaller, not larger, as they move toward the horizon.',
          1: 'Check the dotted rails—both size and spacing narrow toward the horizon.',
        },
      },
      {
        sceneId: 'c5-path-fox',
        backdrop: 'pathway',
        initialHorizon: 'mid',
        solutionHorizon: 'mid',
        initial: [
          el('mid-pine', 'pine', 'Mid pine', 'mid', 'left', 'medium', 1),
          el('near-pine', 'pine', 'Near pine', 'front', 'left', 'large', 2),
          el('near-pine-r', 'pine', 'Right pine', 'front', 'right', 'large', 3),
          el('fox', 'fox', 'Fox', 'front', 'center', 'large', 4, true),
        ],
        solution: [
          el('fox', 'fox', 'Fox', 'back', 'center', 'small', 1, true),
          el('mid-pine', 'pine', 'Mid pine', 'mid', 'left', 'medium', 2),
          el('near-pine', 'pine', 'Near pine', 'front', 'left', 'large', 3),
          el('near-pine-r', 'pine', 'Right pine', 'front', 'right', 'large', 4),
        ],
        prompt: 'Send the fox to Far and Small at the end of the path. Which pair fits the vanishing point?',
        choices: ['Smallest size, narrowest path', 'Largest size, widest path', 'Medium size, bottom edge'],
        correct: 0,
        explanation: 'At the vanishing point on the horizon, the path narrows to a point and objects appear smallest.',
        hint: 'Move the fox from Near to Far and test which size fits the narrow end of the path.',
        retryHints: {
          1: 'Widest path and largest size belong at the bottom foreground near you.',
          2: 'The bottom edge is the closest foreground, opposite the vanishing point.',
        },
      },
    ],
  ),
];
