import type { Lesson, Stage, Step } from './learning.mts';

export type FloatItemKind =
  | 'cork'
  | 'pebble'
  | 'plastic-cap'
  | 'coin'
  | 'wood-block'
  | 'clay-ball'
  | 'wood-spoon'
  | 'metal-spoon'
  | 'rubber-eraser'
  | 'iron-cube'
  | 'stone-cube'
  | 'pine-cube'
  | 'metal-key'
  | 'pine-log';

export type FloatOutcome = 'float-high' | 'float-mid' | 'sink';

export interface FloatItem {
  readonly id: FloatItemKind;
  readonly label: string;
  readonly outcome: FloatOutcome;
}

export type ClayShape = 'ball' | 'boat';

export interface DensityCube {
  readonly id: 'pine' | 'oak' | 'mystery-85' | 'aluminium' | 'iron';
  readonly label: string;
  readonly massGrams: number;
  readonly fill: string;
  readonly stroke: string;
}

export type FloatVisual =
  | {
      readonly kind: 'float';
      readonly mode: 'test';
      readonly assumption: string;
      readonly items: readonly FloatItem[];
    }
  | {
      readonly kind: 'float';
      readonly mode: 'shape';
      readonly assumption: string;
      readonly solutionShape: ClayShape;
    }
  | {
      readonly kind: 'float';
      readonly mode: 'load';
      readonly assumption: string;
      readonly startLoad: number;
      readonly solutionLoad: number;
      readonly maxSafe: number;
      readonly maxLoad: number;
    }
  | {
      readonly kind: 'float';
      readonly mode: 'density';
      readonly assumption: string;
      readonly cubes: readonly DensityCube[];
    };

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

type FloatStepInput = {
  readonly prompt: string;
  readonly visual: FloatVisual;
  readonly choices: readonly [string, string, string];
  readonly correct: 0 | 1 | 2;
  readonly explanation: string;
  readonly hint: string;
  readonly retryHints: Readonly<Record<number, string>>;
};

function makeFloatLesson(
  grade: Lesson['grade'],
  title: string,
  description: string,
  competency: string,
  teacher: string,
  transfer: string,
  steps: readonly [FloatStepInput, FloatStepInput, FloatStepInput],
): Lesson {
  return {
    id: `float-${grade}`,
    version: 1,
    world: 'science',
    grade,
    art: 'boat',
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

export const FLOAT_LESSONS: Lesson[] = [
  makeFloatLesson(
    1,
    'Float or Sink?',
    'Place everyday objects gently in clear water to see which float or sink.',
    'Observe and sort safe everyday objects into those that float at the waterline and those that sink to the bottom.',
    'Use a shallow clear tub of still fresh water and blunt everyday items (no glass or sharp tools). Ask learners to predict before revealing.',
    'Draw a clear water tank on a sheet of paper with a blue waterline across the middle. Draw a wooden block floating across the line and a smooth pebble resting at the bottom.',
    [
      {
        prompt: 'Test each item in water. Which one sinks to the bottom?',
        visual: {
          kind: 'float',
          mode: 'test',
          assumption: 'Still fresh water · placed gently',
          items: [
            { id: 'cork', label: 'Cork stopper', outcome: 'float-high' },
            { id: 'pebble', label: 'Smooth pebble', outcome: 'sink' },
            { id: 'plastic-cap', label: 'Plastic cap', outcome: 'float-high' },
          ],
        },
        choices: ['Cork stopper', 'Smooth pebble', 'Plastic cap'],
        correct: 1,
        explanation: 'The smooth pebble drops to the tank bottom, while the cork stopper and plastic cap float at the waterline.',
        hint: 'Tap each object. Watch where it stops.',
        retryHints: {
          0: 'Cork stays high at the surface. Test the other two items in the tank.',
          2: 'The plastic cap rests along the blue waterline. Check which object drops to the bottom.',
        },
      },
      {
        prompt: 'Place all three in water. Which one floats on top?',
        visual: {
          kind: 'float',
          mode: 'test',
          assumption: 'Still fresh water · solid items',
          items: [
            { id: 'coin', label: 'Metal coin', outcome: 'sink' },
            { id: 'clay-ball', label: 'Clay ball', outcome: 'sink' },
            { id: 'wood-block', label: 'Wooden block', outcome: 'float-mid' },
          ],
        },
        choices: ['Metal coin', 'Clay ball', 'Wooden block'],
        correct: 2,
        explanation: 'The wooden block floats partway in the water, while the metal coin and solid clay ball sink to the bottom.',
        hint: 'Place all three items in the clear tank and look along the blue waterline.',
        retryHints: {
          0: 'A solid metal coin drops straight to the tank floor. Try testing the other items.',
          1: 'A solid clay ball sinks to the bottom. Look for an item resting across the waterline.',
        },
      },
      {
        prompt: 'Test all three items. Which one stays at the surface?',
        visual: {
          kind: 'float',
          mode: 'test',
          assumption: 'Still fresh water · placed gently',
          items: [
            { id: 'wood-spoon', label: 'Wooden spoon', outcome: 'float-mid' },
            { id: 'metal-spoon', label: 'Metal spoon', outcome: 'sink' },
            { id: 'rubber-eraser', label: 'Rubber eraser', outcome: 'sink' },
          ],
        },
        choices: ['Wooden spoon', 'Metal spoon', 'Rubber eraser'],
        correct: 0,
        explanation: 'The wooden spoon floats at the waterline, while the metal spoon and solid rubber eraser sink to the bottom.',
        hint: 'Test all three objects in still water and compare which stays at the top line.',
        retryHints: {
          1: 'A solid metal spoon sinks to the bottom. Test the other two items.',
          2: 'The rubber eraser drops down to the tank floor. Check which item stays at the surface.',
        },
      },
    ],
  ),
  makeFloatLesson(
    2,
    'Materials in Water',
    'Compare solid materials to see why material matters more than size alone.',
    'Compare solid objects of equal and different sizes to see that material relative to water predicts floating and sinking.',
    'Assume solid materials with no trapped air bubbles in still fresh water. Contrast the large floating pine log with the small sinking iron key.',
    'Fold a sheet of paper into two columns labelled Floats and Sinks. Draw a pine cube and wooden spoon in one column, and an iron key and stone in the other.',
    [
      {
        prompt: 'Three solid cubes of the same size. Which material floats?',
        visual: {
          kind: 'float',
          mode: 'test',
          assumption: 'Equal solid cubes · still fresh water',
          items: [
            { id: 'iron-cube', label: 'Iron cube', outcome: 'sink' },
            { id: 'stone-cube', label: 'Stone cube', outcome: 'sink' },
            { id: 'pine-cube', label: 'Pine cube', outcome: 'float-mid' },
          ],
        },
        choices: ['Iron', 'Stone', 'Pine wood'],
        correct: 2,
        explanation: 'The pine wood cube floats because pine wood is less dense than water, while solid iron and stone cubes sink.',
        hint: 'Tap each cube. Which one stays at the top?',
        retryHints: {
          0: 'Iron is much heavier for its size than water, so it drops to the tank floor.',
          1: 'Stone is denser than water and sinks. Test the third material.',
        },
      },
      {
        prompt: 'Two spoons share the same shape. Why does the steel spoon sink?',
        visual: {
          kind: 'float',
          mode: 'test',
          assumption: 'Same shape · solid wood vs steel',
          items: [
            { id: 'wood-spoon', label: 'Wooden spoon', outcome: 'float-mid' },
            { id: 'metal-spoon', label: 'Steel spoon', outcome: 'sink' },
          ],
        },
        choices: [
          'Steel is denser than water',
          'Its handle is shiny',
          'Water pushes wood harder than steel',
        ],
        correct: 0,
        explanation: 'Both spoons have the same shape, yet steel packs far more mass into that space than water, so the metal spoon sinks.',
        hint: 'Test both spoons side by side and notice they have the same shape.',
        retryHints: {
          1: 'Shine does not make objects sink—the material inside does. Compare wood and steel.',
          2: 'Check what differs between the two spoons: only the material each spoon is made of.',
        },
      },
      {
        prompt: 'Test a large pine log and a small iron key. What do you find?',
        visual: {
          kind: 'float',
          mode: 'test',
          assumption: 'Solid wood log vs solid iron key',
          items: [
            { id: 'pine-log', label: 'Large pine log', outcome: 'float-mid' },
            { id: 'metal-key', label: 'Small iron key', outcome: 'sink' },
          ],
        },
        choices: [
          'Only small objects float',
          'Pine floats and iron sinks',
          'Big objects always sink',
        ],
        correct: 1,
        explanation: 'Even a large pine log floats while a small iron key sinks, showing that material—not size alone—decides floating.',
        hint: 'Place both the big log and the tiny key in water. Does size decide what floats?',
        retryHints: {
          0: 'Watch the small iron key on the tank floor—being small did not keep it up.',
          2: 'Test the large log in the tank and look closely at the waterline.',
        },
      },
    ],
  ),
  makeFloatLesson(
    3,
    'Clay Ball vs Hollow Boat',
    'Reshape the exact same clay lump to discover how shape changes floating.',
    'Demonstrate that reshaping sinking clay into a hollow boat encloses air and displaces enough water to float.',
    'Stress that the clay mass stays 50 g in every test. Assume gentle upright placement in still fresh water so water stays outside the rim.',
    'Draw two water tanks side by side on paper. In the first tank draw a solid clay ball on the bottom; in the second draw the same clay shaped into a hollow boat floating on the waterline.',
    [
      {
        prompt: 'Place the solid clay ball in water. What happens?',
        visual: {
          kind: 'float',
          mode: 'shape',
          assumption: 'Same 50 g clay · still fresh water',
          solutionShape: 'ball',
        },
        choices: ['It floats high on top', 'It sinks to the bottom', 'It dissolves away'],
        correct: 1,
        explanation: 'As a solid ball, clay is denser than water and pushes aside only a small volume of water, so it sinks.',
        hint: 'Tap Solid ball and watch where the clay settles.',
        retryHints: {
          0: 'Watch where the solid clay ball comes to rest after you place it in water.',
          2: 'Modelling clay stays solid in water. Try Solid ball to see where it goes.',
        },
      },
      {
        prompt: 'Shape the same 50 g clay into a hollow boat. What happens?',
        visual: {
          kind: 'float',
          mode: 'shape',
          assumption: 'Same 50 g clay · upright',
          solutionShape: 'boat',
        },
        choices: ['It floats on the water', 'It sinks even faster', 'It turns into wood'],
        correct: 0,
        explanation: 'The hollow clay boat floats! Its bowl encloses air and displaces more water, raising the waterline higher than the ball did.',
        hint: 'Tap Hollow boat to test the new shape.',
        retryHints: {
          1: 'Test Hollow boat in water and watch where the hull rests along the waterline.',
          2: 'It is still the exact same clay! Try Hollow boat and watch the waterline.',
        },
      },
      {
        prompt: 'Why does the hollow boat float while the same clay ball sank?',
        visual: {
          kind: 'float',
          mode: 'shape',
          assumption: 'Same 50 g clay · compare Start mark',
          solutionShape: 'boat',
        },
        choices: [
          'Reshaping made the clay lighter',
          'The tank water turned thicker',
          'The hollow shape holds air and pushes more water aside',
        ],
        correct: 2,
        explanation: 'The clay stays 50 g, yet the hollow hull encloses air and displaces enough water for the upward push to support it.',
        hint: 'Test both Solid ball and Hollow boat, and compare how high the waterline rises above Start.',
        retryHints: {
          0: 'Look at the mass tag—it stays 50 g for both shapes because no clay was removed.',
          1: 'The water in the tank stays the same. Watch the waterline rise when the hollow boat floats.',
        },
      },
    ],
  ),
  makeFloatLesson(
    4,
    'Load a Boat & Displacement',
    'Add cargo blocks to a floating boat and watch the boat depth and waterline rise.',
    'Connect adding boat cargo to deeper immersion, rising displaced water level, and sinking once water spills over the rim.',
    'Assume uniform 10 g cargo blocks placed gently in the center of an open hull in still fresh water. Compare the Start line with the scale on the right.',
    'On paper, draw three tank diagrams showing an empty boat, a boat carrying two blocks, and a boat carrying three blocks. Mark a dashed start line and draw the waterline rising each time.',
    [
      {
        prompt: 'Add 2 blocks to the empty boat. How does the boat move?',
        visual: {
          kind: 'float',
          mode: 'load',
          assumption: 'Uniform 10 g blocks · centered load',
          startLoad: 0,
          solutionLoad: 2,
          maxSafe: 3,
          maxLoad: 4,
        },
        choices: [
          'It sits deeper in the water',
          'It lifts higher into the air',
          'It stays at the exact same depth',
        ],
        correct: 0,
        explanation: 'Adding 2 blocks increases the downward weight, so the boat sits deeper in the water to push aside more water.',
        hint: 'Tap Add block twice and watch how low the boat hull sits against the water.',
        retryHints: {
          1: 'Extra cargo pushes down on the hull. Watch which way the boat moves when you add blocks.',
          2: 'Compare 0 blocks with 2 blocks—look closely at the blue waterline on the boat side.',
        },
      },
      {
        prompt: 'Load 3 blocks one by one. What happens to the water level?',
        visual: {
          kind: 'float',
          mode: 'load',
          assumption: 'Watch the scale on the right',
          startLoad: 0,
          solutionLoad: 3,
          maxSafe: 3,
          maxLoad: 4,
        },
        choices: [
          'The water level drops lower',
          'The water level stays unchanged',
          'The water level rises as more water is pushed aside',
        ],
        correct: 2,
        explanation: 'As the loaded boat sits deeper, its hull pushes more water aside (displacement), raising the water level on the tank scale.',
        hint: 'Watch the right-hand wall marks above Start each time you tap Add block up to 3.',
        retryHints: {
          0: 'When the boat dips deeper, the pushed-aside water has to go up. Watch the tank wall ticks.',
          1: 'Compare the waterline with the dashed Start line after adding 3 blocks.',
        },
      },
      {
        prompt: 'Add blocks up to 4. Why does the overloaded boat sink?',
        visual: {
          kind: 'float',
          mode: 'load',
          assumption: 'Test the limit · 10 g per block',
          startLoad: 2,
          solutionLoad: 4,
          maxSafe: 3,
          maxLoad: 4,
        },
        choices: [
          'The blocks melt in water',
          'Water spills over the rim and fills the boat',
          'The tank loses half its water',
        ],
        correct: 1,
        explanation: 'At 4 blocks the waterline reaches the boat rim, water pours inside, and the flooded boat sinks to the bottom.',
        hint: 'Tap Add block until 4 blocks are loaded and watch what crosses the boat rim.',
        retryHints: {
          0: 'The solid blocks stay intact. Watch what enters the hull when the rim reaches the water.',
          2: 'No water leaves the tank—watch where the tank water goes when the rim drops under.',
        },
      },
    ],
  ),
  makeFloatLesson(
    5,
    'Equal Volumes, Different Densities',
    'Compare cubes of the exact same size to see how density controls floating and depth.',
    'Compare equal-volume (100 mL) cubes against water (100 g per 100 mL) to predict sinking and submersion depth.',
    'Assume solid 100 mL cubes in still fresh water (100 g per 100 mL). Point out that equal size means mass directly compares density.',
    'Draw three equal-sized squares on paper for equal-volume cubes. Label them pine (50 g), oak (80 g) and iron (780 g). Mark where the waterline meets each floating cube and draw the sunken cube on the bottom.',
    [
      {
        prompt: 'Both cubes are 100 mL. Why does iron sink while pine floats?',
        visual: {
          kind: 'float',
          mode: 'density',
          assumption: 'Equal 100 mL cubes · Water = 100 g',
          cubes: [
            { id: 'pine', label: 'Pine · 50 g', massGrams: 50, fill: '#eab364', stroke: '#7c4a15' },
            { id: 'iron', label: 'Iron · 780 g', massGrams: 780, fill: '#64748b', stroke: '#1e293b' },
          ],
        },
        choices: [
          'Pine is a larger cube',
          'Iron packs more mass into the same size',
          'Water only lifts brown blocks',
        ],
        correct: 1,
        explanation: 'Both cubes have the same 100 mL volume, yet iron packs 780 g into that space (denser than 100 g water) while pine packs only 50 g.',
        hint: 'Test both cubes in the tank and compare their masses. Both cubes are the same size.',
        retryHints: {
          0: 'Check the size of both cubes—they are both 100 mL!',
          2: 'Colour does not decide floating. Compare how much mass is packed into the 100 mL cube.',
        },
      },
      {
        prompt: 'Both wood cubes are 100 mL. Which one sits deeper in water?',
        visual: {
          kind: 'float',
          mode: 'density',
          assumption: 'Equal 100 mL cubes · Water = 100 g',
          cubes: [
            { id: 'pine', label: 'Pine · 50 g', massGrams: 50, fill: '#eab364', stroke: '#7c4a15' },
            { id: 'oak', label: 'Oak · 80 g', massGrams: 80, fill: '#b77943', stroke: '#5c3412' },
          ],
        },
        choices: ['Pine (50 g)', 'Neither goes underwater', 'Oak (80 g)'],
        correct: 2,
        explanation: 'Oak (80 g per 100 mL) is closer to water (100 g), so about four-fifths of the oak cube sits below the waterline versus half for pine.',
        hint: 'Place both wood cubes in the tank and compare how much of each block sits below the blue line.',
        retryHints: {
          0: 'Pine is only half as dense as water (50 g vs 100 g), so half of it stays above the waterline.',
          1: 'Even floating blocks dip below the surface to push water aside. Test both to compare.',
        },
      },
      {
        prompt: 'A mystery 100 mL cube has mass 85 g (water = 100 g). What does it do?',
        visual: {
          kind: 'float',
          mode: 'density',
          assumption: 'Equal 100 mL cubes · Water = 100 g',
          cubes: [
            { id: 'pine', label: 'Pine · 50 g', massGrams: 50, fill: '#eab364', stroke: '#7c4a15' },
            { id: 'mystery-85', label: 'Mystery · 85 g', massGrams: 85, fill: '#5eead4', stroke: '#0f766e' },
            { id: 'aluminium', label: 'Aluminium · 270 g', massGrams: 270, fill: '#cbd5e1', stroke: '#475569' },
          ],
        },
        choices: [
          'Floats deep in the water',
          'Sinks to the bottom',
          'Hovers above the water',
        ],
        correct: 0,
        explanation: 'Because 85 g is less than 100 g for the same 100 mL volume, the mystery cube floats—sitting deep with most of its block below the waterline.',
        hint: 'Test all three 100 mL cubes and compare 85 g with 100 g of water.',
        retryHints: {
          1: 'A 100 mL cube only sinks if its mass is more than 100 g of water. Compare 85 g and 270 g.',
          2: 'To float on water, a block must sit partway below the surface to push water aside.',
        },
      },
    ],
  ),
];
