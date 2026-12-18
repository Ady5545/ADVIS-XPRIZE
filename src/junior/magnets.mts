import type { Lesson, Stage, Step } from './learning.mts';

export type MagnetItemKind =
  | 'steel-clip'
  | 'iron-key'
  | 'steel-spoon'
  | 'steel-nail'
  | 'iron-washer'
  | 'steel-bolt'
  | 'wood-block'
  | 'plastic-cup'
  | 'paper-boat'
  | 'rubber-eraser'
  | 'cloth-ribbon'
  | 'glass-marble'
  | 'wood-ruler'
  | 'plastic-lid'
  | 'aluminium-foil'
  | 'copper-coin'
  | 'brass-key'
  | 'copper-wire';

export interface MagnetItem {
  readonly id: MagnetItemKind;
  readonly label: string;
  readonly material: string;
  readonly magnetic: boolean;
}

export type Pole = 'N' | 'S';
export type DistanceStep = 'close' | 'medium' | 'far';
export type FairMagnet = 'Red' | 'Blue';
export type FairObject = 'Steel' | 'Iron' | 'Copper';

export interface FairSetup {
  readonly magnet: FairMagnet;
  readonly distance: Extract<DistanceStep, 'close' | 'far'>;
  readonly object: FairObject;
}

export type MagnetVisual =
  | {
      readonly kind: 'magnets';
      readonly mode: 'sort';
      readonly items: readonly [MagnetItem, MagnetItem, MagnetItem];
      readonly targetIndex: 0 | 1 | 2;
      readonly showMaterialTag?: boolean;
    }
  | {
      readonly kind: 'magnets';
      readonly mode: 'poles';
      readonly leftPoles: readonly [Pole, Pole];
      readonly startRight: readonly [Pole, Pole];
      readonly solutionRight: readonly [Pole, Pole];
    }
  | {
      readonly kind: 'magnets';
      readonly mode: 'distance';
      readonly start: DistanceStep;
      readonly result: DistanceStep;
    }
  | {
      readonly kind: 'magnets';
      readonly mode: 'fair';
      readonly goal: 'magnet' | 'distance' | 'object';
      readonly setupA: FairSetup;
      readonly startB: FairSetup;
      readonly solutionB: FairSetup;
      readonly altObject: FairObject;
    };

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

type StepInput = {
  readonly prompt: string;
  readonly visual: MagnetVisual;
  readonly choices: readonly [string, string, string];
  readonly correct: 0 | 1 | 2;
  readonly explanation: string;
  readonly hint: string;
  readonly retryHints: Readonly<Record<number, string>>;
};

function makeMagnetLesson(
  grade: Lesson['grade'],
  title: string,
  description: string,
  competency: string,
  teacher: string,
  transfer: string,
  steps: readonly [StepInput, StepInput, StepInput],
): Lesson {
  return {
    id: `magnets-${grade}`,
    version: 1,
    world: 'science',
    grade,
    art: 'magnet',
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

export const MAGNET_LESSONS: Lesson[] = [
  makeMagnetLesson(
    1,
    'What Sticks?',
    'Test everyday things to see which ones stick to a magnet.',
    'Sort everyday objects into magnetic and non-magnetic materials by testing them.',
    'Ask learners to predict whether each object will stick before revealing. Contrast steel and iron objects with wood, paper, plastic, cloth and glass.',
    'Draw a horseshoe magnet in the middle of a sheet of paper. Draw paperclips and keys sticking to it, and draw wooden blocks away from it.',
    [
      {
        prompt: 'Test each item. Which one sticks to the magnet?',
        visual: {
          kind: 'magnets',
          mode: 'sort',
          items: [
            { id: 'steel-clip', label: 'Steel paperclip', material: 'steel', magnetic: true },
            { id: 'wood-block', label: 'Wooden block', material: 'wood', magnetic: false },
            { id: 'plastic-cup', label: 'Plastic cup', material: 'plastic', magnetic: false },
          ],
          targetIndex: 0,
        },
        choices: ['Steel paperclip', 'Wooden block', 'Plastic cup'],
        correct: 0,
        explanation: 'The steel paperclip jumps to the magnet. Wood and plastic do not stick.',
        hint: 'Tap each object button to bring the magnet close and watch what moves.',
        retryHints: {
          1: 'Wood is not pulled by a magnet. Try testing the shiny metal clip.',
          2: 'Plastic stays on the mat when the magnet comes near. Test the other objects.',
        },
      },
      {
        prompt: 'Try all three. Which object does the magnet pull?',
        visual: {
          kind: 'magnets',
          mode: 'sort',
          items: [
            { id: 'paper-boat', label: 'Paper boat', material: 'paper', magnetic: false },
            { id: 'iron-key', label: 'Iron key', material: 'iron', magnetic: true },
            { id: 'rubber-eraser', label: 'Rubber eraser', material: 'rubber', magnetic: false },
          ],
          targetIndex: 1,
        },
        choices: ['Paper boat', 'Iron key', 'Rubber eraser'],
        correct: 1,
        explanation: 'Magnets pull objects made of iron or steel. Paper and rubber stay on the mat.',
        hint: 'Bring the magnet above all three items and look for the one that lifts up.',
        retryHints: {
          0: 'Paper does not stick to a magnet. Test the other two items.',
          2: 'A rubber eraser stays still on the mat. Check which item lifts toward the magnet.',
        },
      },
      {
        prompt: 'Which object will stick to the magnet?',
        visual: {
          kind: 'magnets',
          mode: 'sort',
          items: [
            { id: 'cloth-ribbon', label: 'Cloth ribbon', material: 'cloth', magnetic: false },
            { id: 'glass-marble', label: 'Glass marble', material: 'glass', magnetic: false },
            { id: 'steel-spoon', label: 'Steel spoon', material: 'steel', magnetic: true },
          ],
          targetIndex: 2,
        },
        choices: ['Cloth ribbon', 'Glass marble', 'Steel spoon'],
        correct: 2,
        explanation: 'The steel spoon is pulled by the magnet, while cloth and glass are not magnetic.',
        hint: 'Test each item one by one. Remember magnets pull iron and steel.',
        retryHints: {
          0: 'Fabric and cloth are non-magnetic. Test the metal item on the mat.',
          1: 'Glass does not stick to a magnet. Check which object lifts up.',
        },
      },
    ],
  ),
  makeMagnetLesson(
    2,
    'Not Every Metal Sticks',
    'Test different materials, including metals that do not stick.',
    'Distinguish magnetic metals (iron, steel) from non-magnetic metals (aluminium, copper, brass) and non-metals.',
    'Challenge the idea that all metals stick. Point out that aluminium foil, copper coins and brass keys are metals that magnets do not pull.',
    'Fold a sheet of paper into two columns labelled Sticks and Does not stick. Draw an iron nail in one column and a copper coin and aluminium foil in the other.',
    [
      {
        prompt: 'All three are metal. Which one sticks to a magnet?',
        visual: {
          kind: 'magnets',
          mode: 'sort',
          showMaterialTag: true,
          items: [
            { id: 'aluminium-foil', label: 'Aluminium foil', material: 'aluminium', magnetic: false },
            { id: 'copper-coin', label: 'Copper coin', material: 'copper', magnetic: false },
            { id: 'steel-nail', label: 'Steel nail', material: 'steel', magnetic: true },
          ],
          targetIndex: 2,
        },
        choices: ['Aluminium foil', 'Copper coin', 'Steel nail'],
        correct: 2,
        explanation: 'Only some metals are magnetic. The steel nail sticks, while aluminium and copper do not.',
        hint: 'Test all three metal objects. Do not guess by shine alone—watch which one lifts.',
        retryHints: {
          0: 'Aluminium is a metal, yet a magnet does not pull it. Test the darker grey nail.',
          1: 'Copper is a metal that does not stick to magnets. Check the other metal items.',
        },
      },
      {
        prompt: 'Which metal object does NOT stick to the magnet?',
        visual: {
          kind: 'magnets',
          mode: 'sort',
          showMaterialTag: true,
          items: [
            { id: 'brass-key', label: 'Brass key', material: 'brass', magnetic: false },
            { id: 'iron-washer', label: 'Iron washer', material: 'iron', magnetic: true },
            { id: 'wood-ruler', label: 'Wooden ruler', material: 'wood', magnetic: false },
          ],
          targetIndex: 0,
        },
        choices: ['Brass key', 'Iron washer', 'Wooden ruler'],
        correct: 0,
        explanation: 'The brass key is a metal, but brass is non-magnetic. The iron washer sticks and wood is not metal.',
        hint: 'Look for an item that is made of metal AND stays down when tested.',
        retryHints: {
          1: 'Iron is magnetic, so that washer pulls right up to the magnet.',
          2: 'Wood stays down, but look carefully at the question: it asks for a metal object.',
        },
      },
      {
        prompt: 'Test all three. Which metal pulls toward the magnet?',
        visual: {
          kind: 'magnets',
          mode: 'sort',
          showMaterialTag: true,
          items: [
            { id: 'copper-wire', label: 'Copper wire', material: 'copper', magnetic: false },
            { id: 'steel-bolt', label: 'Steel bolt', material: 'steel', magnetic: true },
            { id: 'plastic-lid', label: 'Plastic lid', material: 'plastic', magnetic: false },
          ],
          targetIndex: 1,
        },
        choices: ['Copper wire', 'Steel bolt', 'Plastic lid'],
        correct: 1,
        explanation: 'The steel bolt sticks because steel is magnetic. Copper wire and plastic stay on the mat.',
        hint: 'Test each object to see which metal moves toward the magnet poles.',
        retryHints: {
          0: 'Copper wire is metal, yet it stays flat on the mat. Try the other metal item.',
          2: 'Plastic is not a metal and is not magnetic. Test the metal parts on the mat.',
        },
      },
    ],
  ),
  makeMagnetLesson(
    3,
    'Poles Attract and Repel',
    'Turn magnet poles to see when they pull together or push apart.',
    'Predict that opposite poles (N–S) attract and like poles (N–N or S–S) repel.',
    'Focus on the two facing ends (poles). Have learners predict pull together or push apart before revealing.',
    'Cut out two paper bar magnet strips and label N and S on each end. Slide the paper strips on a table to show opposite ends meeting and matching ends pushing apart.',
    [
      {
        prompt: 'Opposite poles face each other (S and N). What do they do?',
        visual: {
          kind: 'magnets',
          mode: 'poles',
          leftPoles: ['N', 'S'],
          startRight: ['N', 'S'],
          solutionRight: ['N', 'S'],
        },
        choices: ['Pull together', 'Push apart', 'Spin sideways'],
        correct: 0,
        explanation: 'Opposite poles (S and N) attract, so the two magnets pull together.',
        hint: 'Bring the two magnets closer on the track and watch the arrows between S and N.',
        retryHints: {
          1: 'Matching poles push apart. Here S faces N—check what happens when you bring them closer.',
          2: 'Watch the track closely when you press Bring closer: the magnets slide straight along it.',
        },
      },
      {
        prompt: 'Two south poles (S and S) face each other. What happens?',
        visual: {
          kind: 'magnets',
          mode: 'poles',
          leftPoles: ['N', 'S'],
          startRight: ['S', 'N'],
          solutionRight: ['S', 'N'],
        },
        choices: ['Snap together', 'Push apart', 'Turn into wood'],
        correct: 1,
        explanation: 'Like poles (S and S) repel, so the magnets push each other apart.',
        hint: 'Notice both facing ends are S. Bring them closer and see which way Magnet B moves.',
        retryHints: {
          0: 'Opposite poles snap together. Here both facing ends are S—test Bring closer.',
          2: 'Magnets keep their material! Test Bring closer to watch how S and S interact.',
        },
      },
      {
        prompt: 'Magnet A ends with N. Which pole on Magnet B pulls toward it?',
        visual: {
          kind: 'magnets',
          mode: 'poles',
          leftPoles: ['S', 'N'],
          startRight: ['N', 'S'],
          solutionRight: ['S', 'N'],
        },
        choices: ['North (N)', 'Neither pole', 'South (S)'],
        correct: 2,
        explanation: 'Opposite poles attract, so an S pole on Magnet B pulls toward the N pole on Magnet A.',
        hint: 'Try flipping Magnet B and bringing it closer. Watch which facing letter makes them attract.',
        retryHints: {
          0: 'When N faces N, the two matching poles push apart instead of pulling.',
          1: 'Flip Magnet B so the other end faces N, then test Bring closer.',
        },
      },
    ],
  ),
  makeMagnetLesson(
    4,
    'Distance Changes the Pull',
    'Change how far a magnet is from steel clips in a qualitative model.',
    'Observe that magnetic pull grows stronger when the magnet is closer and weaker as distance increases.',
    'Keep the same magnet and steel paperclips in each test. Only change the distance mark so learners see pull weakens with distance.',
    'Draw a paper distance strip with Close, Medium and Far marks. Sketch five paperclips jumping at Close, two at Medium and none at Far.',
    [
      {
        prompt: 'Move the magnet from Far to Close. What happens to the pull?',
        visual: {
          kind: 'magnets',
          mode: 'distance',
          start: 'far',
          result: 'close',
        },
        choices: ['It gets stronger', 'It gets weaker', 'It disappears'],
        correct: 0,
        explanation: 'As the magnet moves closer to the steel clips, its pull gets stronger and lifts all five clips.',
        hint: 'Try Medium and then Close, and compare how many paperclips jump up.',
        retryHints: {
          1: 'Watch the number of lifted clips as the magnet moves closer to the tray.',
          2: 'At Far no clips lift, so test Close to see whether the pull grows or vanishes.',
        },
      },
      {
        prompt: 'Slide the magnet back from Close to Far. What changes?',
        visual: {
          kind: 'magnets',
          mode: 'distance',
          start: 'close',
          result: 'far',
        },
        choices: ['More clips jump up', 'Fewer clips are pulled', 'The clips turn to copper'],
        correct: 1,
        explanation: 'Moving the magnet farther away weakens the pull, so fewer clips are pulled until none lift at Far.',
        hint: 'Start at Close, then tap Medium and Far. Compare the tray at each step.',
        retryHints: {
          0: 'Check how many clips stay lifted when you slide the magnet toward Far.',
          2: 'The clips stay steel in every test—only how far away the magnet sits changes.',
        },
      },
      {
        prompt: 'Test all three marks. Where does the magnet pull the most clips?',
        visual: {
          kind: 'magnets',
          mode: 'distance',
          start: 'medium',
          result: 'close',
        },
        choices: ['Far', 'Medium', 'Close'],
        correct: 2,
        explanation: 'The pull is strongest right next to the clips at Close, lifting all five.',
        hint: 'Test each distance and count the lifted clips each time.',
        retryHints: {
          0: 'At the Far mark, the field barely reaches the tray. Try the nearer marks.',
          1: 'At Medium only two clips move. Check if another mark pulls even more.',
        },
      },
    ],
  ),
  makeMagnetLesson(
    5,
    'Plan a Fair Magnet Test',
    'Change only one thing at a time to make a fair comparison.',
    'Plan and judge fair scientific comparisons by changing one variable and keeping others the same.',
    'Ask learners to check Magnet, Distance and Object in Test A and Test B. A test is fair only when the one thing being tested is different.',
    'Draw two paper test cards for comparing two magnets. Keep the distance and object pictures identical on both cards, and circle the one thing you changed.',
    [
      {
        prompt: 'To compare the red and blue magnets, what must match Test A?',
        visual: {
          kind: 'magnets',
          mode: 'fair',
          goal: 'magnet',
          setupA: { magnet: 'Red', distance: 'close', object: 'Steel' },
          startB: { magnet: 'Blue', distance: 'far', object: 'Steel' },
          solutionB: { magnet: 'Blue', distance: 'close', object: 'Steel' },
          altObject: 'Copper',
        },
        choices: ['The distance', 'Use a copper coin', 'Make both magnets Red'],
        correct: 0,
        explanation: 'Use the same object at the same distance. Only the magnet changes. The colours are labels for the two magnets.',
        hint: 'Compare Magnet, Distance and Object in Test A and Test B. Try changing Test B and running both.',
        retryHints: {
          1: 'Copper is non-magnetic, so neither magnet would pull it. Check which setting differs besides Magnet.',
          2: 'If both magnets were Red, you could not compare Red and Blue! Look at the other two rows.',
        },
      },
      {
        prompt: 'We want to test Distance only. Why is Test B unfair right now?',
        visual: {
          kind: 'magnets',
          mode: 'fair',
          goal: 'distance',
          setupA: { magnet: 'Red', distance: 'close', object: 'Steel' },
          startB: { magnet: 'Blue', distance: 'far', object: 'Iron' },
          solutionB: { magnet: 'Red', distance: 'far', object: 'Steel' },
          altObject: 'Iron',
        },
        choices: [
          'Test A is too close',
          'Magnet and object also changed',
          'Both setups use magnets',
        ],
        correct: 1,
        explanation: 'In a fair test of distance, only distance should differ. Test B changed Magnet and Object as well.',
        hint: 'Compare all three rows of Test A and Test B. Count how many things are different.',
        retryHints: {
          0: 'Having one close and one far is the distance test itself! Look at the Magnet and Object rows.',
          2: 'Both setups need a magnet to test magnetic pull. Check what else does not match Test A.',
        },
      },
      {
        prompt: 'To compare Steel vs Copper fairly, how should you set Test B?',
        visual: {
          kind: 'magnets',
          mode: 'fair',
          goal: 'object',
          setupA: { magnet: 'Red', distance: 'close', object: 'Steel' },
          startB: { magnet: 'Red', distance: 'far', object: 'Copper' },
          solutionB: { magnet: 'Red', distance: 'close', object: 'Copper' },
          altObject: 'Copper',
        },
        choices: [
          'Blue, Far, Copper',
          'Red, Close, Steel',
          'Red, Close, Copper',
        ],
        correct: 2,
        explanation: 'Keep the same Red magnet and Close distance, and change only the object to Copper.',
        hint: 'Set Test B so Magnet and Distance match Test A, while only Object is different.',
        retryHints: {
          0: 'Changing Magnet and Distance too makes the test unfair. Match Test A on those two rows.',
          1: 'If Test B uses Steel too, both setups are identical and you are not testing Copper.',
        },
      },
    ],
  ),
];
