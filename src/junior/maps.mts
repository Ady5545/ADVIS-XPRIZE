import type { Lesson, Stage, Step } from './learning.mts';

export type MapMode = 'symbols' | 'compass' | 'grid' | 'routes' | 'scale';

export type MapScene =
  | 'symbols-key'
  | 'position-between'
  | 'position-across'
  | 'dir-which-way'
  | 'dir-landmark'
  | 'dir-two-step'
  | 'coord-find-square'
  | 'coord-lookup'
  | 'coord-shift'
  | 'route-follow'
  | 'route-detour'
  | 'route-turn'
  | 'scale-single'
  | 'scale-multi'
  | 'scale-compare';

export type MapVisual = {
  readonly kind: 'maps';
  readonly grade: 1 | 2 | 3 | 4 | 5;
  readonly mode: MapMode;
  readonly scene: MapScene;
};

type StepSpec = {
  readonly scene: MapScene;
  readonly prompt: string;
  readonly choices: readonly [string, string, string];
  readonly correct: 0 | 1 | 2;
  readonly explanation: string;
  readonly hint: string;
  readonly retryHints: Readonly<Record<number, string>>;
};

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

const MODE_BY_GRADE: Record<Lesson['grade'], MapMode> = {
  1: 'symbols',
  2: 'compass',
  3: 'grid',
  4: 'routes',
  5: 'scale',
};

function mapLesson(
  grade: Lesson['grade'],
  details: Omit<Lesson, 'id' | 'version' | 'world' | 'grade' | 'art' | 'steps'>,
  steps: readonly [StepSpec, StepSpec, StepSpec],
): Lesson {
  const mode = MODE_BY_GRADE[grade];
  return {
    ...details,
    id: `maps-${grade}`,
    version: 1,
    world: 'science',
    grade,
    art: 'map',
    steps: steps.map(
      ({ scene, prompt, choices, correct, explanation, hint, retryHints }, index): Step => ({
        stage: STAGES[index],
        prompt,
        choices: [...choices],
        correct,
        explanation,
        hint,
        retryHints,
        visual: { kind: 'maps', grade, mode, scene },
      }),
    ),
  };
}

export const MAP_LESSONS: Lesson[] = [
  mapLesson(
    1,
    {
      title: 'Town Map Symbols',
      description: 'Read a map key and locate nearby places.',
      competency:
        'Use picture symbols in a map key and everyday position words (between, across) to read a town map.',
      teacher:
        'Point to one symbol in the Map Key first, then ask children to match it on Sunberry Town before using position words like between and across.',
      transfer:
        'Draw a simple map of your desk or bedroom corner with three picture symbols in a Map Key, and ask someone at home to point to each item.',
    },
    [
      {
        scene: 'symbols-key',
        prompt: 'Look at the blue wavy band crossing the middle of town. Check the Map Key—what is it?',
        choices: ['A sandy road', 'Blueberry River', 'A brick wall'],
        correct: 1,
        explanation:
          'The Map Key shows that the blue wavy band stands for Blueberry River running through Sunberry Town.',
        hint: 'Match the blue wavy ribbon on the map with the picture beside it in the Map Key.',
        retryHints: {
          0: 'Roads on this map are straight cream paths connecting the buildings, not a wavy blue ribbon.',
          2: 'Look at the Map Key on the right side for the blue wavy symbol.',
        },
      },
      {
        scene: 'position-between',
        prompt: 'Find the Park and the School along Main St. Which place sits right between them?',
        choices: ['Pond', 'Bakery', 'Post Office'],
        correct: 1,
        explanation:
          'Walking along Main St from the Park to the School passes right by the Bakery in the middle.',
        hint: 'Highlight the Park and the School, then look at the building sitting halfway between them.',
        retryHints: {
          0: 'The Pond sits to the left of the Park, not in the space between the Park and the School.',
          2: 'The Post Office is south across the river, away from Main St.',
        },
      },
      {
        scene: 'position-across',
        prompt: 'Start at the Park and cross the Stone Bridge over the river. Which place is on the other side?',
        choices: ['Post Office', 'Fire Station', 'Library'],
        correct: 0,
        explanation:
          'The Stone Bridge leads straight down from the Park across Blueberry River to the Post Office.',
        hint: 'Spotlight the Stone Bridge under the Park and look at the building right below it.',
        retryHints: {
          1: 'The Fire Station sits above the Park on the same side of the river.',
          2: 'The Library is in the top-right corner without crossing the river.',
        },
      },
    ],
  ),
  mapLesson(
    2,
    {
      title: 'Compass & Directions',
      description: 'Use North, East, South, and West on a town map.',
      competency:
        'Use a compass rose (N, E, S, W) to describe cardinal directions between landmarks and follow two-step direction clues.',
      teacher:
        'Remind learners that North points toward the top of this map, East to the right, South toward the bottom, and West to the left before turning on the compass rays.',
      transfer:
        'Stand in the middle of a room, ask an adult which wall faces North, and point to one real object in the East, South, and West.',
    },
    [
      {
        scene: 'dir-which-way',
        prompt: 'Stand at the Park. Which direction do you go to reach the Fire Station?',
        choices: ['North', 'South', 'East'],
        correct: 0,
        explanation:
          'The Fire Station is straight above the Park, pointing toward N (North) at the top of the compass rose.',
        hint: 'Tap the compass buttons from the Park to see which ray points straight toward the Fire Station.',
        retryHints: {
          1: 'South points downward across the Stone Bridge toward the Post Office.',
          2: 'East points right along Main St toward the Bakery and School.',
        },
      },
      {
        scene: 'dir-landmark',
        prompt: 'Stand at the Post Office south of the river. Which landmark lies East of it?',
        choices: ['Pond', 'Market', 'Fire Station'],
        correct: 1,
        explanation:
          'East points to the right on the compass rose. Going East along River Rd from the Post Office reaches the Market.',
        hint: 'Use the East compass button from the Post Office and look along River Rd to the right.',
        retryHints: {
          0: 'The Pond is on the left (West) side of town north of the river.',
          2: 'The Fire Station sits straight upward (North) near the top of the map.',
        },
      },
      {
        scene: 'dir-two-step',
        prompt: 'Start at the School. Walk 2 blocks West along Main St, then 1 block North. Where do you arrive?',
        choices: ['Pond', 'Fire Station', 'Post Office'],
        correct: 1,
        explanation:
          'Going 2 blocks West from School passes the Bakery to the Park, and going 1 block North lands at the Fire Station.',
        hint: 'Follow West (left) two blocks from the School to the Park, then look straight up (North).',
        retryHints: {
          0: 'From the Park, going one block West reaches the Pond—check which direction the last step goes.',
          2: 'Going South across the bridge from the Park goes to the Post Office instead of up.',
        },
      },
    ],
  ),
  mapLesson(
    3,
    {
      title: 'Map Grid Coordinates',
      description: 'Find places with letter-and-number grid squares.',
      competency:
        'Read and combine alphanumeric map grid coordinates (column letter then row number) to locate landmarks and trace grid shifts.',
      teacher:
        'Show learners how to trace down from the column letter (A–D) and across from the row number (1–4) until both bands meet in one square.',
      transfer:
        'Draw a 4×4 grid labeled A–D across the top and 1–4 down the left side on paper, place four small tokens on squares, and call out each coordinate.',
    },
    [
      {
        scene: 'coord-find-square',
        prompt: 'Find the Library in the top-right corner of the map. Which grid square is it in?',
        choices: ['B1', 'D1', 'D2'],
        correct: 1,
        explanation:
          'The Library sits under column letter D and across from row number 1, so its grid square is D1.',
        hint: 'Use the column and row buttons to line up the Library’s column letter first, then its row number.',
        retryHints: {
          0: 'Square B1 is in column B, where the Fire Station sits.',
          2: 'Square D2 is one row lower in column D, where the School sits.',
        },
      },
      {
        scene: 'coord-lookup',
        prompt: 'Line up Column C and Row 2 on the grid. Which landmark sits in square C2?',
        choices: ['Bakery', 'Market', 'School'],
        correct: 0,
        explanation:
          'Column C and Row 2 meet right at the Bakery between the Park and the School.',
        hint: 'Tap Col C and Row 2 to highlight where that column and row cross on the map.',
        retryHints: {
          1: 'The Market sits south of the river in column D, row 3.',
          2: 'The School is one square to the right in column D, row 2.',
        },
      },
      {
        scene: 'coord-shift',
        prompt: 'Start at the Pond in A2. Move 2 squares East and 2 squares South. Which square do you reach?',
        choices: ['C3', 'B4', 'C4'],
        correct: 2,
        explanation:
          'Moving 2 squares East from column A reaches column C, and 2 squares South from row 2 reaches row 4—landing on the Train Stop at C4.',
        hint: 'Count two columns right from A (B, then C) and two rows down from 2 (3, then 4).',
        retryHints: {
          0: 'Square C3 is only 1 square South from row 2, not 2 squares South.',
          1: 'Square B4 moves only 1 square East from column A instead of 2 squares East.',
        },
      },
    ],
  ),
  mapLesson(
    4,
    {
      title: 'Town Routes & Turns',
      description: 'Follow named streets, detours, and turns.',
      competency:
        'Trace multi-street routes on a town map, select safe detours around closures, and determine left or right turns from travel direction.',
      teacher:
        'Ask learners to trace each street name aloud with a finger and point their hand along the travel direction before deciding a left or right turn.',
      transfer:
        'Sketch three street corners near your home or school and write left-and-right walking directions between two corners for a partner to trace.',
    },
    [
      {
        scene: 'route-follow',
        prompt: 'Follow the Blue Route from the Pond along Main St, then South on Bridge St across the Stone Bridge. Where does it end?',
        choices: ['Post Office', 'Market', 'Fire Station'],
        correct: 0,
        explanation:
          'Walking East on Main St to Park corner and turning South on Bridge St crosses the Stone Bridge right to the Post Office.',
        hint: 'Trace the blue dashed route from the Pond, cross the Stone Bridge, and read the building label at the end.',
        retryHints: {
          1: 'The Market sits further East on River Rd near the Footbridge.',
          2: 'The Fire Station sits North of Main St, in the opposite direction from the bridge.',
        },
      },
      {
        scene: 'route-detour',
        prompt: 'The Footbridge is closed for repairs! Which route takes you safely from the School to the Market?',
        choices: ['Route A (via Stone Bridge)', 'Route B (via Footbridge)', 'Route C (via North Rd)'],
        correct: 0,
        explanation:
          'Route A detours West along Main St to the Stone Bridge, crosses the river safely, and heads East along River Rd to the Market.',
        hint: 'Test each route button to find one that reaches the Market without crossing the closed Footbridge.',
        retryHints: {
          1: 'Route B goes straight across the Footbridge, which is blocked by a CLOSED barrier.',
          2: 'Route C heads North toward the Fire Station and never crosses the river to the Market.',
        },
      },
      {
        scene: 'route-turn',
        prompt: 'You walk East along Main St from the Pond to the School corner. Which way must you turn to reach the Library?',
        choices: ['Turn left', 'Turn right', 'Turn around'],
        correct: 0,
        explanation:
          'While facing East (to the right), turning left aims North up Oak Ave straight to the Library.',
        hint: 'Imagine walking toward the right edge of the map along Main St—which hand side is the Library on?',
        retryHints: {
          1: 'When facing East, turning right aims South across the Footbridge toward the Market.',
          2: 'Turning around faces West, heading back past the Bakery toward the Pond.',
        },
      },
    ],
  ),
  mapLesson(
    5,
    {
      title: 'Scale & Distance',
      description: 'Use a map scale bar to measure real distances.',
      competency:
        'Convert town block counts into real distances using a linear scale bar and compare lengths of alternative routes.',
      teacher:
        'Point to the Scale Bar first so learners see that 1 square block equals 100 m (or 200 m on step 3), then count whole blocks before multiplying.',
      transfer:
        'Pace out a hallway or yard in steady steps, then draw a straight path on paper using a scale of 1 finger-width = 2 steps.',
    },
    [
      {
        scene: 'scale-single',
        prompt: 'The Scale Bar says 1 block = 100 m. How far is it along Main St from the Park to the School?',
        choices: ['100 m', '200 m', '300 m'],
        correct: 1,
        explanation:
          'From the Park (B2) past the Bakery (C2) to the School (D2) is 2 blocks. At 100 m per block, 2 × 100 m = 200 m.',
        hint: 'Measure how many blocks lie between the Park and the School, then multiply by 100 m.',
        retryHints: {
          0: '100 m is only 1 block—that stops at the Bakery before reaching the School.',
          2: '300 m would be 3 blocks, all the way from the Pond to the School.',
        },
      },
      {
        scene: 'scale-multi',
        prompt: 'Using 1 block = 100 m, what is the total walking distance from the Fire Station past the Post Office to the Market?',
        choices: ['300 m', '400 m', '500 m'],
        correct: 1,
        explanation:
          'Walking South from Fire Station to Post Office is 2 blocks, and East to the Market is 2 more blocks: 4 blocks × 100 m = 400 m.',
        hint: 'Measure both legs of the walk to count the total number of blocks, then multiply by 100 m.',
        retryHints: {
          0: '3 blocks (300 m) stops one block short of the Market on River Rd.',
          2: '5 blocks (500 m) counts one block too many—check each leg carefully.',
        },
      },
      {
        scene: 'scale-compare',
        prompt: 'The scale is now 1 block = 200 m! Compare Route A and Route B from the School to the Train Stop. How much shorter is Route A?',
        choices: ['200 m shorter', '400 m shorter', '600 m shorter'],
        correct: 1,
        explanation:
          'Route A takes 3 blocks (600 m) while Route B takes 5 blocks (1,000 m). Route A saves 2 blocks, and 2 × 200 m = 400 m shorter.',
        hint: 'Measure both routes to find how many fewer blocks Route A walks, then multiply that difference by 200 m.',
        retryHints: {
          0: '200 m is only a 1-block difference—compare the block counts of Route A and Route B again.',
          2: '600 m is the full length of Route A, not how much shorter it is than Route B.',
        },
      },
    ],
  ),
];
