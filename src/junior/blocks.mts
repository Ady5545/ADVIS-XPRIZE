import type { Lesson, Stage, Step } from './learning.mts';

export type Grid = readonly (readonly number[])[];

export type BlocksTopic =
  | 'copy'
  | 'delta'
  | 'layers'
  | 'fill-layer'
  | 'top-view'
  | 'front-view'
  | 'build-views'
  | 'volume';

export interface BlocksVisual {
  readonly kind: 'blocks';
  readonly lessonId: string;
  readonly stageIndex: 0 | 1 | 2;
  readonly cols: number;
  readonly rows: number;
  readonly maxHeight: number;
  readonly initial: Grid;
  readonly target: Grid;
  readonly solution: Grid;
  readonly topic: BlocksTopic;
  readonly dims?: readonly [number, number, number];
}

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];
const COLS = ['A', 'B', 'C', 'D'] as const;

export function cellLabel(row: number, col: number): string {
  return `${COLS[col] ?? String(col + 1)}${row + 1}`;
}

export function cloneGrid(grid: Grid): number[][] {
  return grid.map((r) => [...r]);
}

export function totalCubes(grid: Grid): number {
  let sum = 0;
  for (const row of grid) {
    for (const h of row) sum += h;
  }
  return sum;
}

export function layerCount(grid: Grid, layer: number): number {
  let count = 0;
  for (const row of grid) {
    for (const h of row) {
      if (h >= layer) count++;
    }
  }
  return count;
}

export function topViewGrid(grid: Grid): boolean[][] {
  return grid.map((row) => row.map((h) => h > 0));
}

export function frontViewHeights(grid: Grid): number[] {
  const cols = grid[0]?.length ?? 0;
  const heights: number[] = [];
  for (let c = 0; c < cols; c++) {
    let max = 0;
    for (let r = 0; r < grid.length; r++) {
      if (grid[r][c] > max) max = grid[r][c];
    }
    heights.push(max);
  }
  return heights;
}

export function gridsEqual(a: Grid, b: Grid): boolean {
  if (a.length !== b.length) return false;
  return a.every((row, r) => row.length === b[r].length && row.every((v, c) => v === b[r][c]));
}

export function topViewsEqual(a: Grid, b: Grid): boolean {
  const ta = topViewGrid(a);
  const tb = topViewGrid(b);
  return ta.length === tb.length && ta.every((row, r) => row.length === tb[r].length && row.every((v, c) => v === tb[r][c]));
}

export function frontViewsEqual(a: Grid, b: Grid): boolean {
  const fa = frontViewHeights(a);
  const fb = frontViewHeights(b);
  return fa.length === fb.length && fa.every((v, i) => v === fb[i]);
}

export function stepCube(
  grid: Grid,
  row: number,
  col: number,
  delta: 1 | -1,
  maxHeight: number,
): number[][] {
  const next = cloneGrid(grid);
  const cur = next[row]?.[col];
  if (cur === undefined) return next;
  next[row][col] = Math.max(0, Math.min(maxHeight, cur + delta));
  return next;
}

export function hasAmbiguousOcclusion(grid: Grid): boolean {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const h = grid[r][c];
      for (let d = 1; r + d < rows && c + d < cols; d++) {
        if (grid[r + d][c + d] >= h + d) return true;
      }
      if (r + 1 < rows && c + 1 < cols && grid[r][c + 1] > h && grid[r + 1][c] > h) {
        return true;
      }
    }
  }
  return false;
}

interface BlockStepSpec {
  readonly topic: BlocksTopic;
  readonly cols: number;
  readonly rows: number;
  readonly maxHeight: number;
  readonly initial: Grid;
  readonly target: Grid;
  readonly solution: Grid;
  readonly dims?: readonly [number, number, number];
  readonly prompt: string;
  readonly choices: readonly string[];
  readonly correct: number;
  readonly explanation: string;
  readonly hint: string;
  readonly retryHints: Readonly<Record<number, string>>;
}

function blockLesson(
  grade: Lesson['grade'],
  details: Pick<Lesson, 'title' | 'description' | 'competency' | 'teacher' | 'transfer'>,
  steps: readonly [BlockStepSpec, BlockStepSpec, BlockStepSpec],
): Lesson {
  const lessonId = `blocks-${grade}`;
  return {
    ...details,
    id: lessonId,
    version: 1,
    grade,
    world: 'invent',
    art: 'cubes',
    steps: steps.map(
      (spec, i): Step => ({
        stage: STAGES[i],
        prompt: spec.prompt,
        choices: spec.choices,
        correct: spec.correct,
        explanation: spec.explanation,
        hint: spec.hint,
        retryHints: spec.retryHints,
        visual: {
          kind: 'blocks',
          lessonId,
          stageIndex: i as 0 | 1 | 2,
          cols: spec.cols,
          rows: spec.rows,
          maxHeight: spec.maxHeight,
          initial: spec.initial,
          target: spec.target,
          solution: spec.solution,
          topic: spec.topic,
          dims: spec.dims,
        },
      }),
    ),
  };
}

export const BLOCK_LESSONS: Lesson[] = [
  blockLesson(
    1,
    {
      title: 'Block Towers',
      description: 'Copy small block models and count cubes.',
      competency: 'Build and count unit-cube stacks on a small grid by matching column heights.',
      teacher:
        'Give pairs six wooden unit cubes on a 2×2 paper mat labelled A1, B1, A2, B2. Ask learners to touch and count each cube, including the bottom cube under a stack.',
      transfer:
        'Place four sticky notes in a 2×2 grid on a table and build a 5-cube tower pattern with real blocks or small boxes, then count each stack.',
    },
    [
      {
        topic: 'copy',
        cols: 2,
        rows: 2,
        maxHeight: 3,
        initial: [
          [0, 0],
          [0, 0],
        ],
        target: [
          [2, 1],
          [0, 0],
        ],
        solution: [
          [2, 1],
          [0, 0],
        ],
        prompt: 'Build this step model. How many cubes are in it?',
        choices: ['2', '3', '4'],
        correct: 1,
        explanation: 'Column A1 has 2 stacked cubes and B1 has 1 cube. 2 + 1 = 3 cubes.',
        hint: 'Count the cubes in column A1 first, then add column B1.',
        retryHints: {
          0: 'Look closely at column A1—it has two cubes stacked one on top of the other, plus one in B1.',
          2: 'Count only the columns that have cubes: A1 has 2 and B1 has 1.',
        },
      },
      {
        topic: 'copy',
        cols: 2,
        rows: 2,
        maxHeight: 3,
        initial: [
          [0, 0],
          [0, 0],
        ],
        target: [
          [1, 2],
          [1, 0],
        ],
        solution: [
          [1, 2],
          [1, 0],
        ],
        prompt: 'Which column has the tallest stack?',
        choices: ['A1', 'B1', 'A2'],
        correct: 1,
        explanation: 'B1 reaches layer 2 (blue), while A1 and A2 are each 1 cube tall.',
        hint: 'Look for the stack that rises to the second (blue) layer.',
        retryHints: {
          0: 'A1 only has 1 yellow cube. Look right for the taller blue-topped stack.',
          2: 'A2 at the front-left has just 1 yellow cube.',
        },
      },
      {
        topic: 'copy',
        cols: 2,
        rows: 2,
        maxHeight: 3,
        initial: [
          [0, 0],
          [0, 0],
        ],
        target: [
          [3, 1],
          [1, 0],
        ],
        solution: [
          [3, 1],
          [1, 0],
        ],
        prompt: 'Copy the tower model. How many cubes does it use in all?',
        choices: ['4', '5', '6'],
        correct: 1,
        explanation: 'A1 has 3 cubes, B1 has 1, and A2 has 1: 3 + 1 + 1 = 5 cubes.',
        hint: 'Add the tall 3-cube stack in A1 to the single cubes in B1 and A2.',
        retryHints: {
          0: 'Check the tall stack in A1—it has three layers (yellow, blue, green), not two.',
          2: 'Square B2 at the front-right is empty, so do not count it.',
        },
      },
    ],
  ),
  blockLesson(
    2,
    {
      title: 'Grow & Trim',
      description: 'Add or remove cubes to match a goal height.',
      competency: 'Find the difference between two unit-cube models by adding or removing cubes.',
      teacher:
        'Build a 3-cube starter shape and a 6-cube target shape side by side. Have learners add one cube at a time while counting aloud until both match.',
      transfer:
        'Make two small stacks of 2 and 5 buttons or coins on a desk and ask a partner how many pieces to add or take away to make them equal.',
    },
    [
      {
        topic: 'delta',
        cols: 2,
        rows: 2,
        maxHeight: 3,
        initial: [
          [1, 1],
          [1, 0],
        ],
        target: [
          [2, 1],
          [1, 0],
        ],
        solution: [
          [2, 1],
          [1, 0],
        ],
        prompt: 'Change Start to match Goal. How many cubes do you add?',
        choices: ['1 cube', '2 cubes', '3 cubes'],
        correct: 0,
        explanation: 'Only column A1 grows from 1 cube to 2 cubes, so you add 1 cube.',
        hint: 'Compare each column in Start and Goal to see which stack is taller in Goal.',
        retryHints: {
          1: 'B1 and A2 already match Goal. Only one column changes.',
          2: 'Start already has 3 cubes; Goal has 4 cubes in total.',
        },
      },
      {
        topic: 'delta',
        cols: 2,
        rows: 2,
        maxHeight: 3,
        initial: [
          [2, 0],
          [1, 0],
        ],
        target: [
          [2, 2],
          [1, 1],
        ],
        solution: [
          [2, 2],
          [1, 1],
        ],
        prompt: 'Build Start up to Goal. How many cubes must you add?',
        choices: ['2 cubes', '3 cubes', '4 cubes'],
        correct: 1,
        explanation: 'B1 needs 2 cubes and B2 needs 1 cube: 2 + 1 = 3 cubes added.',
        hint: 'Check the empty B1 and B2 spots in Start and count how many cubes Goal has there.',
        retryHints: {
          0: 'Goal has 2 cubes in B1 plus 1 cube in B2—check both columns on the right.',
          2: 'A1 (2 cubes) and A2 (1 cube) are already built in Start.',
        },
      },
      {
        topic: 'delta',
        cols: 2,
        rows: 2,
        maxHeight: 3,
        initial: [
          [3, 2],
          [1, 1],
        ],
        target: [
          [2, 2],
          [1, 0],
        ],
        solution: [
          [2, 2],
          [1, 0],
        ],
        prompt: 'Trim Start down to Goal. How many cubes do you remove?',
        choices: ['1 cube', '2 cubes', '3 cubes'],
        correct: 1,
        explanation: 'Remove 1 cube from A1 (3 → 2) and 1 cube from B2 (1 → 0): 1 + 1 = 2 cubes removed.',
        hint: 'Compare Start (7 cubes) and Goal (5 cubes) column by column.',
        retryHints: {
          0: 'Check both A1 and B2—more than one column is taller in Start than in Goal.',
          2: 'B1 (2 cubes) and A2 (1 cube) stay the same height.',
        },
      },
    ],
  ),
  blockLesson(
    3,
    {
      title: 'Hidden Layers',
      description: 'Count hidden support cubes and complete layers.',
      competency: 'Reason about hidden base cubes supporting upper layers and complete rectangular layers.',
      teacher:
        'Have learners build a 2×2 base layer first, then place upper cubes on top so they physically see the hidden cubes supporting the second layer.',
      transfer:
        'Stack small dice or sugar cubes into a 2×2 floor layer with 2 extra cubes on top, then lift the top cubes to verify the hidden ones below.',
    },
    [
      {
        topic: 'layers',
        cols: 2,
        rows: 2,
        maxHeight: 3,
        initial: [
          [0, 0],
          [0, 0],
        ],
        target: [
          [2, 1],
          [1, 1],
        ],
        solution: [
          [2, 1],
          [1, 1],
        ],
        prompt: 'Count every cube, including the hidden one under A1. How many cubes in all?',
        choices: ['4 cubes', '5 cubes', '6 cubes'],
        correct: 1,
        explanation:
          'There are 4 yellow cubes in Layer 1 (one hidden under A1) plus 1 blue cube in Layer 2: 4 + 1 = 5 cubes.',
        hint: 'Build the full 2×2 yellow bottom layer first, then add the blue cube on A1.',
        retryHints: {
          0: 'Counting only the 4 visible top faces misses the hidden cube underneath A1.',
          2: 'Only column A1 rises to Layer 2; the other three columns stop at Layer 1.',
        },
      },
      {
        topic: 'layers',
        cols: 3,
        rows: 2,
        maxHeight: 3,
        initial: [
          [0, 0, 0],
          [0, 0, 0],
        ],
        target: [
          [2, 2, 1],
          [1, 1, 0],
        ],
        solution: [
          [2, 2, 1],
          [1, 1, 0],
        ],
        prompt: 'How many hidden cubes sit underneath the blue Layer 2 cubes?',
        choices: ['1', '2', '3'],
        correct: 1,
        explanation:
          'Two columns (A1 and B1) reach Layer 2, so 2 yellow cubes sit hidden directly beneath them.',
        hint: 'Count how many blue cubes are on Layer 2—each one rests on a hidden yellow cube.',
        retryHints: {
          0: 'Both A1 and B1 have a blue cube on top, so check both columns.',
          2: 'C1, A2, and B2 only have visible yellow cubes with nothing stacked on top.',
        },
      },
      {
        topic: 'fill-layer',
        cols: 2,
        rows: 2,
        maxHeight: 3,
        initial: [
          [2, 1],
          [1, 1],
        ],
        target: [
          [2, 2],
          [2, 2],
        ],
        solution: [
          [2, 2],
          [2, 2],
        ],
        prompt: 'How many more cubes finish a solid 2-layer 2×2 block?',
        choices: ['2', '3', '4'],
        correct: 1,
        explanation:
          'A solid 2-layer 2×2 block holds 8 cubes. You already have 5, so 8 − 5 = 3 more cubes fill Layer 2.',
        hint: 'Look at B1, A2, and B2—each is still at Layer 1 instead of Layer 2.',
        retryHints: {
          0: 'Check all three lower columns (B1, A2, B2); each needs to rise from 1 to 2.',
          2: 'Column A1 already reaches Layer 2, so it needs no extra cubes.',
        },
      },
    ],
  ),
  blockLesson(
    4,
    {
      title: 'Top & Front Views',
      description: 'Link 3D block models to top and front views.',
      competency: 'Read and construct 2D top footprints and front elevations from 3D block structures.',
      teacher:
        'Have learners crouch level with the table edge to see the front view, then stand straight above to draw the top footprint on squared paper.',
      transfer:
        'Place 4 cups on a 3×2 grid mat on a table, crouch to sketch their front outline, then look down from above to draw the top grid.',
    },
    [
      {
        topic: 'top-view',
        cols: 3,
        rows: 2,
        maxHeight: 3,
        initial: [
          [0, 0, 0],
          [0, 0, 0],
        ],
        target: [
          [2, 1, 0],
          [1, 0, 1],
        ],
        solution: [
          [2, 1, 0],
          [1, 0, 1],
        ],
        prompt: 'Looking straight down from above, how many grid squares are covered?',
        choices: ['3 squares', '4 squares', '5 squares'],
        correct: 1,
        explanation:
          'From above, only occupied columns show: A1, B1, A2, and C2 make 4 covered squares (even though A1 is 2 cubes tall).',
        hint: 'Count how many grid columns have at least 1 cube—height does not add extra squares from above.',
        retryHints: {
          0: 'Check the front-right square C2 as well as A1, B1, and A2.',
          2: 'There are 5 cubes total, but stacked cubes in A1 cover only 1 floor square.',
        },
      },
      {
        topic: 'front-view',
        cols: 3,
        rows: 2,
        maxHeight: 3,
        initial: [
          [0, 0, 0],
          [0, 0, 0],
        ],
        target: [
          [3, 1, 1],
          [1, 2, 0],
        ],
        solution: [
          [3, 1, 1],
          [1, 2, 0],
        ],
        prompt: 'Look straight from the front (A, B, C). What are the front-view heights?',
        choices: ['3, 1, 1', '3, 2, 1', '1, 2, 0'],
        correct: 1,
        explanation:
          'Take the tallest stack in each column: A reaches 3, B reaches 2 (in front), and C reaches 1 (in back).',
        hint: 'For each letter A, B, and C, pick the taller stack between the back row and front row.',
        retryHints: {
          0: '3, 1, 1 only checks the back row—look at the taller blue cube in front column B2.',
          2: '1, 2, 0 only checks the front row—do not forget the taller stacks behind in A1 and C1.',
        },
      },
      {
        topic: 'build-views',
        cols: 2,
        rows: 2,
        maxHeight: 3,
        initial: [
          [0, 0],
          [0, 0],
        ],
        target: [
          [2, 1],
          [2, 0],
        ],
        solution: [
          [2, 1],
          [2, 0],
        ],
        prompt: 'Match both views (B2 is empty). What is the greatest number of cubes possible?',
        choices: ['4 cubes', '5 cubes', '6 cubes'],
        correct: 1,
        explanation:
          'With B2 empty, both A1 and A2 can be 2 cubes tall (4 cubes) and B1 is 1 cube tall: 4 + 1 = 5 cubes.',
        hint: 'Build as high as the front view allows on every shaded square in the top view.',
        retryHints: {
          0: '4 cubes is the fewest needed if A1 or A2 stays at 1, but both A1 and A2 can reach height 2.',
          2: '6 cubes would put a second cube in column B, which breaks the height-1 front view.',
        },
      },
    ],
  ),
  blockLesson(
    5,
    {
      title: 'Block Volume',
      description: 'Find the volume of rectangular and stepped solids.',
      competency: 'Calculate volume in cubic units by multiplying layers (l × w × h) and combining or subtracting parts.',
      teacher:
        'Have learners build one 3×2 base layer of 6 unit cubes, then stack a second equal layer to connect length × width × height with repeated layers.',
      transfer:
        'Pack small erasers or blocks into a neat 3×2×2 tray arrangement and write the multiplication sentence for its total volume.',
    },
    [
      {
        topic: 'volume',
        cols: 3,
        rows: 2,
        maxHeight: 3,
        dims: [3, 2, 2],
        initial: [
          [1, 1, 1],
          [1, 1, 1],
        ],
        target: [
          [2, 2, 2],
          [2, 2, 2],
        ],
        solution: [
          [2, 2, 2],
          [2, 2, 2],
        ],
        prompt: 'This solid block is 3 wide, 2 deep, and 2 high. What is its volume?',
        choices: ['7 cubic units', '10 cubic units', '12 cubic units'],
        correct: 2,
        explanation: 'One layer has 3 × 2 = 6 cubes. Two layers give 6 × 2 = 12 cubic units.',
        hint: 'Multiply length × width for one layer, then multiply by the number of layers.',
        retryHints: {
          0: '3 + 2 + 2 adds the edge lengths instead of multiplying layers of cubes.',
          1: 'Count all 6 squares on the 3 × 2 base, then double for 2 layers.',
        },
      },
      {
        topic: 'volume',
        cols: 3,
        rows: 2,
        maxHeight: 3,
        initial: [
          [2, 2, 2],
          [2, 2, 1],
        ],
        target: [
          [2, 2, 2],
          [2, 2, 1],
        ],
        solution: [
          [2, 2, 2],
          [2, 2, 1],
        ],
        prompt: 'One top corner cube is missing from a 3 × 2 × 2 block. What is its volume?',
        choices: ['10 cubic units', '11 cubic units', '12 cubic units'],
        correct: 1,
        explanation: 'A full 3 × 2 × 2 block is 12 cubic units. Missing 1 corner leaves 12 − 1 = 11 cubic units.',
        hint: 'Find the full 3 × 2 × 2 volume first, then subtract the missing cube at C2.',
        retryHints: {
          0: 'Only 1 cube is missing at C2 (the yellow base cube is still there).',
          2: '12 cubic units is the full block before removing the top C2 corner cube.',
        },
      },
      {
        topic: 'volume',
        cols: 3,
        rows: 2,
        maxHeight: 3,
        initial: [
          [3, 3, 0],
          [3, 3, 0],
        ],
        target: [
          [3, 3, 1],
          [3, 3, 1],
        ],
        solution: [
          [3, 3, 1],
          [3, 3, 1],
        ],
        prompt: 'Join a 2 × 2 × 3 block and a 1 × 2 × 1 step. What is the total volume?',
        choices: ['12 cubic units', '14 cubic units', '16 cubic units'],
        correct: 1,
        explanation:
          'The tall part has 2 × 2 × 3 = 12 cubes and the low step adds 1 × 2 × 1 = 2 cubes: 12 + 2 = 14 cubic units.',
        hint: 'Split the solid into the 3-high tower and the 1-high step on C1–C2, then add their volumes.',
        retryHints: {
          0: '12 cubic units is only the tall 2 × 2 × 3 block—remember to add the low step on C1 and C2.',
          2: 'The step on C1 and C2 is only 1 cube high (1 × 2 × 1 = 2), not 2 cubes high.',
        },
      },
    ],
  ),
];
