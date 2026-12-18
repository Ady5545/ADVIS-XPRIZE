import type { Lesson, Stage, Step } from './learning.mts';

export type CreativeMode = 'shapes' | 'paint' | 'stamps' | 'symmetry' | 'rotation';

export type CreativeScene =
  | 'house'
  | 'train'
  | 'robot'
  | 'mix-orange'
  | 'mix-green'
  | 'mix-pink'
  | 'stamp-ab'
  | 'stamp-aab'
  | 'stamp-abc'
  | 'sym-wing'
  | 'sym-kite'
  | 'sym-lake'
  | 'rot-pinwheel'
  | 'rot-flower'
  | 'rot-stagger';

export type CreativeVisual = {
  kind: 'creative';
  mode: CreativeMode;
  scene: CreativeScene;
};

type StepSpec = {
  scene: CreativeScene;
  prompt: string;
  choices: readonly [string, string, string];
  correct: 0 | 1 | 2;
  explanation: string;
  hint: string;
  retryHints: Readonly<Record<number, string>>;
};

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

function creativeLesson(
  grade: 1 | 2 | 3 | 4 | 5,
  mode: CreativeMode,
  details: Omit<Lesson, 'id' | 'version' | 'world' | 'grade' | 'art' | 'steps'>,
  steps: readonly [StepSpec, StepSpec, StepSpec],
): Lesson {
  return {
    ...details,
    id: `creative-${grade}`,
    version: 1,
    world: 'creative',
    grade,
    art: 'palette',
    steps: steps.map(
      ({ scene, prompt, choices, correct, explanation, hint, retryHints }, index): Step => ({
        stage: STAGES[index],
        prompt,
        choices: [...choices],
        correct,
        explanation,
        hint,
        retryHints,
        visual: { kind: 'creative', mode, scene },
      }),
    ),
  };
}

export const CREATIVE_LESSONS: Lesson[] = [
  creativeLesson(
    1,
    'shapes',
    {
      title: 'Shape Picture Builder',
      description: 'Build pictures from circles, triangles and squares.',
      competency: 'Select and combine 2D shapes by their corners, sides and curves to build pictures.',
      teacher:
        'Let learners test each shape on the picture before answering. Ask why curved shapes roll and pointed corners fit roofs.',
      transfer:
        'Cut paper circles, triangles and squares. Arrange them on a sheet to build a house, a boat or an animal.',
    },
    [
      {
        scene: 'house',
        prompt: 'Try shapes on top of the house. Which shape makes a pointed roof?',
        choices: ['Circle', 'Triangle', 'Square'],
        correct: 1,
        explanation: 'A triangle has three straight sides that meet at a point at the top, making a pointed roof.',
        hint: 'Test each shape button on the roof guide and look for a pointed peak.',
        retryHints: {
          0: 'A circle has a curved edge all around, so it looks round rather than pointed.',
          2: 'A square has a flat top edge instead of a pointed peak.',
        },
      },
      {
        scene: 'train',
        prompt: "Test shapes on the train's wheel track. Which shape rolls smoothly without bumping?",
        choices: ['Circle', 'Square', 'Triangle'],
        correct: 0,
        explanation: 'A circle has a smooth, curved edge with no corners, so it rolls evenly along the track.',
        hint: 'Try each shape in the wheel slots and watch for sharp corners hitting the rail.',
        retryHints: {
          1: 'A square has four sharp corners that bump up and down on the rail.',
          2: 'A triangle has three pointy corners that catch on the track instead of rolling.',
        },
      },
      {
        scene: 'robot',
        prompt: "Place shapes for the robot's eyes. Which shape has 4 equal sides and 4 corners?",
        choices: ['Circle', 'Triangle', 'Square'],
        correct: 2,
        explanation: 'A square has four straight sides of the same length and four neat corners.',
        hint: 'Count the sides and corners on each shape you place in the robot’s face.',
        retryHints: {
          0: 'A circle has one curved edge and zero corners.',
          1: 'A triangle has only three sides and three corners.',
        },
      },
    ],
  ),
  creativeLesson(
    2,
    'paint',
    {
      title: 'Paint Mixing Studio',
      description: 'Mix primary paints and white to create new colours.',
      competency: 'Predict and test secondary colours and light tints by mixing two paints.',
      teacher:
        'Invite children to predict the colour before pouring the second paint into the bowl. Compare pure hues with white tints.',
      transfer:
        'With an adult, dip a brush in water and mix small dots of two paint colours on scrap paper to test which new colour appears.',
    },
    [
      {
        scene: 'mix-orange',
        prompt: 'Pour Red and Yellow paint into the mixing bowl. Which colour do they make together?',
        choices: ['Green', 'Orange', 'Purple'],
        correct: 1,
        explanation: 'Red and Yellow mix together to make warm Orange.',
        hint: 'Tap Red and Yellow to pour both paints into the bowl and check the painted card.',
        retryHints: {
          0: 'Green needs Blue mixed with Yellow, not Red.',
          2: 'Purple appears when Red mixes with Blue.',
        },
      },
      {
        scene: 'mix-green',
        prompt: 'Test pairs of paints in the bowl. Which two primary paints mix to make Green?',
        choices: ['Blue + Yellow', 'Red + Blue', 'Red + Yellow'],
        correct: 0,
        explanation: 'Mixing Blue and Yellow makes fresh Green.',
        hint: 'Try pouring different pairs of two primary paints until the bowl matches the Green card.',
        retryHints: {
          1: 'Red and Blue mix to make Purple, not Green.',
          2: 'Red and Yellow mix to make Orange, not Green.',
        },
      },
      {
        scene: 'mix-pink',
        prompt: 'Mix Red with White in the bowl. How does adding White change Red paint?',
        choices: ['It turns dark brown', 'It turns bright green', 'It makes a lighter pink tint'],
        correct: 2,
        explanation: 'Adding White lightens a colour into a softer tint, turning Red into Pink.',
        hint: 'Pour Red and White together and look at the brightness of the painted card.',
        retryHints: {
          0: 'White lightens paint rather than darkening it.',
          1: 'Green comes from mixing Blue and Yellow, not Red and White.',
        },
      },
    ],
  ),
  creativeLesson(
    3,
    'stamps',
    {
      title: 'Pattern Stamp Press',
      description: 'Stamp repeating AB, AAB and ABC border designs.',
      competency: 'Identify the repeating core of a visual motif strip and extend it accurately.',
      teacher:
        'Have the class chant the motif names aloud in rhythm before stamping the missing spaces on the strip.',
      transfer:
        'Use a potato half, leaf or bottle cap with paint to stamp an A-B or A-A-B border along a strip of paper.',
    },
    [
      {
        scene: 'stamp-ab',
        prompt: 'Stamp the empty spaces to keep the border repeating: Sun, Leaf, Sun, … Which stamp goes in space 4?',
        choices: ['Leaf', 'Sun', 'Star'],
        correct: 0,
        explanation: 'The pair Sun, Leaf repeats in turn, so space 4 gets a Leaf.',
        hint: 'Say the first two stamps aloud—Sun, Leaf—then repeat that pair.',
        retryHints: {
          1: 'Space 3 already has a Sun, and this border alternates between two different stamps.',
          2: 'Star is not part of the Sun, Leaf repeating pair.',
        },
      },
      {
        scene: 'stamp-aab',
        prompt: 'Finish the 6-tile pattern: Star, Star, Leaf, Star, Star, … Which stamp finishes the second group?',
        choices: ['Star', 'Sun', 'Leaf'],
        correct: 2,
        explanation: 'Each group of three is Star, Star, Leaf, so a Leaf completes space 6.',
        hint: 'Group the stamps in threes: look at the third tile in the first group.',
        retryHints: {
          0: 'Spaces 4 and 5 already have two Stars. A different stamp ends each three-tile group.',
          1: 'Check the first group of three stamps—there is no Sun in this border.',
        },
      },
      {
        scene: 'stamp-abc',
        prompt: 'Continue the three-stamp strip: Sun, Wave, Star, Sun, … Which two stamps fill spaces 5 and 6?',
        choices: ['Star, then Wave', 'Wave, then Star', 'Sun, then Wave'],
        correct: 1,
        explanation: 'The three-stamp rule is Sun, Wave, Star. After Sun in space 4 come Wave in 5 and Star in 6.',
        hint: 'Look back at spaces 2 and 3 right after the first Sun.',
        retryHints: {
          0: 'Check the order in the first group: does Star come right after Sun, or after Wave?',
          2: 'Space 4 already starts the new group with Sun, so the next two stamps finish it.',
        },
      },
    ],
  ),
  creativeLesson(
    4,
    'symmetry',
    {
      title: 'Mirror Symmetry Studio',
      description: 'Match tiles and shapes across a mirror line.',
      competency: 'Reflect position and direction across vertical and horizontal lines of symmetry.',
      teacher:
        'Ask learners to imagine folding the picture along the dashed mirror line so both halves kiss.',
      transfer:
        'Fold a sheet of paper in half, draw half a butterfly along the fold, cut it out and open it to check both matching wings.',
    },
    [
      {
        scene: 'sym-wing',
        prompt: 'The left wing has a diamond in the top-left far corner. Where must its mirror match sit on the right?',
        choices: ['Top row, near the mirror', 'Bottom row, near the mirror', 'Top row, far from the mirror'],
        correct: 2,
        explanation: 'A mirror keeps the same row and the same distance from the mirror line, so far-left matches far-right.',
        hint: 'Place a tile in the top row and compare how far it sits from the dashed center line.',
        retryHints: {
          0: 'A tile near the mirror sits closer to the center line than the far-left diamond.',
          1: 'Folding across a vertical mirror keeps top tiles in the top row.',
        },
      },
      {
        scene: 'sym-kite',
        prompt: 'The triangle on the left points away from the mirror line. Which way does its mirror reflection point?',
        choices: ['Away from the mirror, to the right', 'Towards the mirror, to the left', 'Straight up'],
        correct: 0,
        explanation: 'Reflections reverse left and right, so a tip pointing away to the left reflects pointing away to the right.',
        hint: 'Try flipping the right triangle and imagine folding the two halves together.',
        retryHints: {
          1: 'If both tips pointed left, folding the paper would not make the tips meet symmetrically.',
          2: 'A vertical mirror flips left and right rather than turning a shape upward.',
        },
      },
      {
        scene: 'sym-lake',
        prompt: 'The calm water is a flat mirror line. Where does the high sun above the mountain reflect?',
        choices: ['Above the water line', 'Deep below, far from the water line', 'Right on the water line'],
        correct: 1,
        explanation: 'Objects high above a horizontal mirror reflect the same distance down below the mirror line.',
        hint: 'Test placing the reflected sun near the water versus deep below and compare the heights.',
        retryHints: {
          0: 'A reflection in water appears below the mirror surface, not above it.',
          2: 'Only things touching the water edge reflect right on the water line.',
        },
      },
    ],
  ),
  creativeLesson(
    5,
    'rotation',
    {
      title: 'Mandala & Rotational Design',
      description: 'Turn petals and rings evenly around a center.',
      competency: 'Calculate and apply equal turn angles around 360° for rotational radial designs.',
      teacher:
        'Connect the number of equal parts around the circle to dividing 360°. Contrast aligned rings with half-step staggered rings.',
      transfer:
        'Draw a circle on paper, fold it into quarters or sixths, and place one matching dot or petal in each wedge around the center.',
    },
    [
      {
        scene: 'rot-pinwheel',
        prompt: 'Add blades evenly around the center to make a 4-blade pinwheel. How many degrees is each equal turn?',
        choices: ['45°', '90°', '180°'],
        correct: 1,
        explanation: 'A full circle is 360°. Dividing 360° into 4 equal quarter turns gives 90° for each blade.',
        hint: 'Add all 4 blades and split a full 360° circle into 4 equal quarters.',
        retryHints: {
          0: 'Turning 45° four times only goes halfway around the circle (180°).',
          2: '180° is a half turn, which leaves room for only 2 opposite blades.',
        },
      },
      {
        scene: 'rot-flower',
        prompt: 'Try different numbers of petals around the 360° circle. With 6 equal petals, what angle separates each petal?',
        choices: ['60°', '90°', '120°'],
        correct: 0,
        explanation: '360° shared equally among 6 petals gives 360 ÷ 6 = 60° between neighbouring petals.',
        hint: 'Switch between 3, 4 and 6 petals, then divide 360° by 6.',
        retryHints: {
          1: '90° separates 4 petals around a circle, not 6.',
          2: '120° separates 3 petals around a circle (3 × 120° = 360°).',
        },
      },
      {
        scene: 'rot-stagger',
        prompt: 'Outer petals are 45° apart. Rotate the inner diamonds to tuck halfway between each pair of petals. How far did the inner ring turn?',
        choices: ['45°', '90°', '22.5° (half of 45°)'],
        correct: 2,
        explanation: 'Rotating by half of the 45° petal gap—22.5°—places every inner diamond neatly between two petals.',
        hint: 'Compare Full step (45°) with Half step on the inner ring and check which lands between petals.',
        retryHints: {
          0: 'Turning a full 45° moves each diamond straight onto the next outer petal.',
          1: 'Turning 90° jumps two petals ahead and still lines up with the petals.',
        },
      },
    ],
  ),
];
