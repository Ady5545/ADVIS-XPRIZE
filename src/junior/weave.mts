import type { Lesson, Stage, Step } from './learning.mts';

export type WeaveState = 'O' | 'U';
export type WeaveCoord = readonly [row: number, col: number];

export type WeaveVisual = {
  kind: 'weave';
  grade: 1 | 2 | 3 | 4 | 5;
  scene: string;
  rows: number;
  cols: number;
  warpColor: string;
  weftColor: string;
  warpStroke: string;
  weftStroke: string;
  initial: readonly (readonly WeaveState[])[];
  solution: readonly (readonly WeaveState[])[];
  editable: readonly WeaveCoord[];
  patternName: string;
};

export function describeWeave(grid: readonly (readonly WeaveState[])[]): string {
  const rows = grid
    .map((row, r) => `Row ${r + 1} ${row.map((s) => (s === 'O' ? 'Over' : 'Under')).join(' ')}`)
    .join(', ');
  return `Paper loom ${grid.length} by ${grid[0]?.length ?? 0}: ${rows}`;
}

export function isWeaveInterlocked(grid: readonly (readonly WeaveState[])[]): boolean {
  if (grid.length === 0 || grid[0].length === 0) return false;
  const rowsOk = grid.every((row) => row.includes('O') && row.includes('U'));
  const colsOk = grid[0].every((_, c) => {
    const col = grid.map((row) => row[c]);
    return col.includes('O') && col.includes('U');
  });
  return rowsOk && colsOk;
}

type WeaveStepSpec = {
  scene: string;
  initial: readonly (readonly WeaveState[])[];
  solution: readonly (readonly WeaveState[])[];
  editable: readonly WeaveCoord[];
  patternName: string;
  prompt: string;
  choices: readonly [string, string, string];
  correct: 0 | 1 | 2;
  explanation: string;
  hint: string;
  retryHints: Readonly<Record<number, string>>;
};

type Palette = {
  warpColor: string;
  weftColor: string;
  warpStroke: string;
  weftStroke: string;
};

const PALETTES: Record<1 | 2 | 3 | 4 | 5, Palette> = {
  1: { warpColor: '#2ec4b6', weftColor: '#ff7b54', warpStroke: '#146b63', weftStroke: '#9c3618' },
  2: { warpColor: '#4f7cac', weftColor: '#ffc845', warpStroke: '#224163', weftStroke: '#996708' },
  3: { warpColor: '#7b5cd6', weftColor: '#48ca8b', warpStroke: '#3b2482', weftStroke: '#196943' },
  4: { warpColor: '#2f8ae5', weftColor: '#f25c78', warpStroke: '#15477a', weftStroke: '#8f1f36' },
  5: { warpColor: '#e85d75', weftColor: '#ffd452', warpStroke: '#8a2336', weftStroke: '#8f6408' },
};

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

function weaveLesson(
  grade: 1 | 2 | 3 | 4 | 5,
  details: Omit<Lesson, 'id' | 'version' | 'world' | 'grade' | 'art' | 'steps'>,
  steps: readonly [WeaveStepSpec, WeaveStepSpec, WeaveStepSpec],
): Lesson {
  const palette = PALETTES[grade];
  return {
    ...details,
    id: `weave-${grade}`,
    version: 1,
    world: 'creative',
    grade,
    // 'loom' token added in learning.mts by parent.
    art: 'loom',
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
          kind: 'weave',
          grade,
          scene: spec.scene,
          rows: spec.solution.length,
          cols: spec.solution[0].length,
          ...palette,
          initial: spec.initial,
          solution: spec.solution,
          editable: spec.editable,
          patternName: spec.patternName,
        },
      }),
    ),
  };
}

export const WEAVE_LESSONS: Lesson[] = [
  weaveLesson(
    1,
    {
      title: 'Over and under',
      description: 'Weave paper strips over and under so they lock.',
      competency: 'Alternate over and under crossings along a strip so warp and weft lock together.',
      teacher:
        'Hold up two paper strips. Show how going all Over lets a strip lift right off, while Over then Under traps it.',
      transfer:
        'Cut three vertical slots in a small card and weave two bright paper strips Over and Under across them.',
    },
    [
      {
        scene: 'c1-lock-one',
        initial: [
          ['O', 'U', 'O'],
          ['U', 'U', 'U'],
        ],
        solution: [
          ['O', 'U', 'O'],
          ['U', 'O', 'U'],
        ],
        editable: [[1, 1]],
        patternName: 'Locked strip',
        prompt: 'Flip the middle spot on Row 2. What locks the strip?',
        choices: ['All Under', 'Under, Over, Under', 'All Over'],
        correct: 1,
        explanation: 'Going Under, Over, Under traps the paper strip between the vertical strips.',
        hint: 'Tap the middle crossing on Row 2 to flip it from Under to Over.',
        retryHints: {
          0: 'When every crossing is Under, the strip slides right behind and falls loose.',
          2: 'When every crossing is Over, the strip sits loosely on top.',
        },
      },
      {
        scene: 'c1-oppose-row',
        initial: [
          ['O', 'U', 'O'],
          ['O', 'O', 'O'],
        ],
        solution: [
          ['O', 'U', 'O'],
          ['U', 'O', 'U'],
        ],
        editable: [
          [1, 0],
          [1, 1],
          [1, 2],
        ],
        patternName: 'Alternating lock',
        prompt: 'Weave Row 2 opposite to Row 1 (Over, Under, Over).',
        choices: ['Under, Over, Under', 'Over, Under, Over', 'Over, Over, Under'],
        correct: 0,
        explanation: 'Each spot on Row 2 flips the crossing above it, making Under, Over, Under.',
        hint: 'Look at Row 1 above each spot and pick the opposite crossing on Row 2.',
        retryHints: {
          1: 'Copying Row 1 leaves both strips sliding together on the same columns.',
          2: 'Two Overs in a row leave a loose gap at the start.',
        },
      },
      {
        scene: 'c1-four-strip',
        initial: [
          ['O', 'U', 'O', 'U'],
          ['U', 'U', 'U', 'U'],
        ],
        solution: [
          ['O', 'U', 'O', 'U'],
          ['U', 'O', 'U', 'O'],
        ],
        editable: [
          [1, 0],
          [1, 1],
          [1, 2],
          [1, 3],
        ],
        patternName: 'Four-strip weave',
        prompt: 'Weave Row 2 across 4 strips opposite to Row 1.',
        choices: ['O, O, U, U', 'O, U, O, U', 'U, O, U, O'],
        correct: 2,
        explanation: 'Row 1 is O, U, O, U, so the opposite row is U, O, U, O.',
        hint: 'Flip every Under on Row 2 where Row 1 shows Over.',
        retryHints: {
          0: 'Two Overs followed by two Unders do not alternate at every step.',
          1: 'That matches Row 1 instead of weaving the opposite crossing.',
        },
      },
    ],
  ),
  weaveLesson(
    2,
    {
      title: 'Checkerboard loom',
      description: 'Alternate rows to weave a strong checkerboard mat.',
      competency: 'Coordinate alternating Over-Under rows and columns to build a plain-weave checkerboard.',
      teacher:
        'Have learners trace one column top-to-bottom first, then check that neighbour rows never repeat.',
      transfer:
        'Fold and cut 4 slits in coloured paper, then weave 3 contrasting strips to make a checkerboard bookmark.',
    },
    [
      {
        scene: 'c2-check-row2',
        initial: [
          ['O', 'U', 'O', 'U'],
          ['O', 'U', 'O', 'U'],
          ['O', 'U', 'O', 'U'],
        ],
        solution: [
          ['O', 'U', 'O', 'U'],
          ['U', 'O', 'U', 'O'],
          ['O', 'U', 'O', 'U'],
        ],
        editable: [
          [1, 0],
          [1, 1],
          [1, 2],
          [1, 3],
        ],
        patternName: 'Checkerboard weave',
        prompt: 'Flip Row 2 opposite to Row 1. What pattern appears?',
        choices: ['Vertical stripes', 'Blank strip', 'Checkerboard'],
        correct: 2,
        explanation: 'Alternating Row 2 against Rows 1 and 3 locks every column into a crisp checkerboard.',
        hint: 'Flip all 4 crossings on Row 2 and watch the Woven result panel.',
        retryHints: {
          0: 'Vertical stripes only appear when every row repeats the same crossings.',
          1: 'Each strip still weaves across the loom rather than staying blank.',
        },
      },
      {
        scene: 'c2-check-row3',
        initial: [
          ['U', 'O', 'U', 'O'],
          ['O', 'U', 'O', 'U'],
          ['O', 'U', 'O', 'U'],
        ],
        solution: [
          ['U', 'O', 'U', 'O'],
          ['O', 'U', 'O', 'U'],
          ['U', 'O', 'U', 'O'],
        ],
        editable: [
          [2, 0],
          [2, 1],
          [2, 2],
          [2, 3],
        ],
        patternName: 'Three-row check',
        prompt: 'Row 3 copies Row 2. Weave Row 3 to finish the checkerboard.',
        choices: ['U, O, U, O', 'O, U, O, U', 'U, U, O, O'],
        correct: 0,
        explanation: 'Row 3 matches Row 1 (U, O, U, O), opposite to Row 2 (O, U, O, U).',
        hint: 'Make Row 3 opposite to Row 2 above it.',
        retryHints: {
          1: 'Row 2 is already O, U, O, U, so repeating it makes pairs instead of a check.',
          2: 'Two Unders in a row break the alternating beat.',
        },
      },
      {
        scene: 'c2-check-center',
        initial: [
          ['O', 'U', 'O', 'U'],
          ['U', 'U', 'O', 'O'],
          ['O', 'O', 'U', 'U'],
        ],
        solution: [
          ['O', 'U', 'O', 'U'],
          ['U', 'O', 'U', 'O'],
          ['O', 'U', 'O', 'U'],
        ],
        editable: [
          [1, 1],
          [1, 2],
          [2, 1],
          [2, 2],
        ],
        patternName: 'Locked plain weave',
        prompt: 'Flip the 4 middle crossings to complete the checkerboard.',
        choices: ['Rows repeat', 'Neighbours swap', 'Columns stay Over'],
        correct: 1,
        explanation: 'In a checkerboard, every crossing swaps from Over to Under next to every neighbour.',
        hint: 'Check columns 2 and 3 in Rows 2 and 3—flip each middle spot so no two match.',
        retryHints: {
          0: 'Repeating rows creates bands instead of squares.',
          2: 'Keeping a column all Over lets the vertical strip slip out.',
        },
      },
    ],
  ),
  weaveLesson(
    3,
    {
      title: 'Diagonal twill',
      description: 'Shift crossings by one step per row to weave diagonals.',
      competency: 'Shift a repeating Over-Under motif by one column per row to produce twill diagonals.',
      teacher:
        'Point along the diagonal ridge from top-left to bottom-right and count the 1-column shift per row.',
      transfer:
        'Use squared paper to colour a 2-over, 2-under motif shifted 1 square right on each row to see denim-style twill.',
    },
    [
      {
        scene: 'c3-twill-right',
        initial: [
          ['O', 'O', 'U', 'U'],
          ['U', 'O', 'O', 'U'],
          ['U', 'U', 'O', 'O'],
          ['U', 'U', 'U', 'O'],
        ],
        solution: [
          ['O', 'O', 'U', 'U'],
          ['U', 'O', 'O', 'U'],
          ['U', 'U', 'O', 'O'],
          ['O', 'U', 'U', 'O'],
        ],
        editable: [
          [3, 0],
          [3, 1],
          [3, 2],
          [3, 3],
        ],
        patternName: 'Right-slant twill',
        prompt: 'Shift O, O right on Row 4 (wrapping to Col 1). How do ridges run?',
        choices: ['Flat across', 'Slanting down-right', 'Only on edges'],
        correct: 1,
        explanation: 'Stepping O, O right by 1 column on each row builds a slanting down-right twill ridge.',
        hint: 'Look at where the O pair sits on Rows 1, 2 and 3, then wrap Row 4 around to Col 1 and Col 4.',
        retryHints: {
          0: 'Flat across bands happen when rows do not shift step by step.',
          2: 'The two-strip diagonal runs smoothly across the middle too.',
        },
      },
      {
        scene: 'c3-twill-left',
        initial: [
          ['O', 'O', 'U', 'U'],
          ['O', 'U', 'U', 'O'],
          ['O', 'O', 'O', 'O'],
          ['U', 'O', 'O', 'U'],
        ],
        solution: [
          ['O', 'O', 'U', 'U'],
          ['O', 'U', 'U', 'O'],
          ['U', 'U', 'O', 'O'],
          ['U', 'O', 'O', 'U'],
        ],
        editable: [
          [2, 0],
          [2, 1],
          [2, 2],
          [2, 3],
        ],
        patternName: 'Left-slant twill',
        prompt: 'Weave Row 3 so the twill diagonal leans down-left.',
        choices: ['U, U, O, O', 'O, O, U, U', 'U, O, U, O'],
        correct: 0,
        explanation: 'Each row steps 1 column left: Cols 1–2, Cols 4 & 1, Cols 3–4 (U, U, O, O), then Cols 2–3.',
        hint: 'Look between Row 2 (O at 1,4) and Row 4 (O at 2,3) to find where the pair steps on Row 3.',
        retryHints: {
          1: 'O, O, U, U repeats Row 1 instead of shifting 1 step left from Row 2.',
          2: 'U, O, U, O makes a checkerboard rather than a 2-step twill pair.',
        },
      },
      {
        scene: 'c3-twill-steep',
        initial: [
          ['O', 'U', 'U', 'U'],
          ['U', 'O', 'U', 'U'],
          ['U', 'O', 'U', 'U'],
          ['U', 'U', 'U', 'O'],
        ],
        solution: [
          ['O', 'U', 'U', 'U'],
          ['U', 'O', 'U', 'U'],
          ['U', 'U', 'O', 'U'],
          ['U', 'U', 'U', 'O'],
        ],
        editable: [
          [2, 0],
          [2, 1],
          [2, 2],
          [2, 3],
        ],
        patternName: '1/3 step twill',
        prompt: 'Set Row 3 so one Over steps diagonally down-right.',
        choices: ['Over at Col 1', 'Over at Col 2', 'Over at Col 3'],
        correct: 2,
        explanation: 'Putting Over at Col 3 lines up the diagonal: Col 1 → Col 2 → Col 3 → Col 4.',
        hint: 'Follow the single Over spot from Row 1 (Col 1) through Row 2 (Col 2) down to Row 4 (Col 4).',
        retryHints: {
          0: 'Over at Col 1 jumps back to the left edge instead of stepping down-right.',
          1: 'Row 2 already has Over at Col 2, so Row 3 would stall straight down.',
        },
      },
    ],
  ),
  weaveLesson(
    4,
    {
      title: 'Fix the weave',
      description: 'Spot snags in a woven mat and repair the pattern.',
      competency: 'Diagnose and repair broken crossings in plain, twill and basket weaves.',
      teacher:
        'Ask learners to name which rule the mat uses first—checkerboard, diagonal or 2×2 blocks—before tapping any snag.',
      transfer:
        'Draw a 4×4 woven grid with 2 deliberate mistakes and challenge a classmate to circle and fix both snags.',
    },
    [
      {
        scene: 'c4-repair-check',
        initial: [
          ['O', 'U', 'O', 'U'],
          ['U', 'U', 'O', 'O'],
          ['O', 'U', 'U', 'U'],
          ['U', 'O', 'U', 'O'],
        ],
        solution: [
          ['O', 'U', 'O', 'U'],
          ['U', 'O', 'U', 'O'],
          ['O', 'U', 'O', 'U'],
          ['U', 'O', 'U', 'O'],
        ],
        editable: [
          [1, 1],
          [1, 2],
          [2, 2],
        ],
        patternName: 'Repaired checkerboard',
        prompt: 'Three snags broke this checkerboard. Which fix repairs them?',
        choices: ['R2·C2 Over, R2·C3 Under, R3·C3 Over', 'Flip Row 1', 'All three Under'],
        correct: 0,
        explanation: 'Setting R2·C2 to Over, R2·C3 to Under and R3·C3 to Over restores the alternating checkerboard.',
        hint: 'Check the dashed snag spots against their neighbours—every row should alternate O and U.',
        retryHints: {
          1: 'Row 1 already alternates cleanly; the snags are on Rows 2 and 3.',
          2: 'Setting all three to Under leaves long loose runs on Rows 2 and 3.',
        },
      },
      {
        scene: 'c4-repair-twill',
        initial: [
          ['O', 'O', 'U', 'U'],
          ['U', 'O', 'U', 'U'],
          ['U', 'O', 'O', 'O'],
          ['U', 'U', 'U', 'O'],
        ],
        solution: [
          ['O', 'O', 'U', 'U'],
          ['U', 'O', 'O', 'U'],
          ['U', 'U', 'O', 'O'],
          ['O', 'U', 'U', 'O'],
        ],
        editable: [
          [1, 2],
          [2, 1],
          [3, 0],
        ],
        patternName: 'Repaired twill',
        prompt: 'Three snags broke this down-right twill. Which fix repairs it?',
        choices: ['All three Under', 'R2·C3 Over, R3·C2 Under, R4·C1 Over', 'All three Over'],
        correct: 1,
        explanation: 'Restoring Over at R2·C3 and R4·C1 and Under at R3·C2 rebuilds the 2-Over diagonal.',
        hint: 'Each row should show two Overs stepping one column right from the row above.',
        retryHints: {
          0: 'All Under erases the Over pair on Row 4 and breaks the diagonal on Row 2.',
          2: 'Setting R3·C2 to Over leaves three Overs in a row on Row 3.',
        },
      },
      {
        scene: 'c4-repair-basket',
        initial: [
          ['O', 'O', 'U', 'U'],
          ['O', 'U', 'U', 'U'],
          ['U', 'U', 'U', 'O'],
          ['U', 'U', 'O', 'U'],
        ],
        solution: [
          ['O', 'O', 'U', 'U'],
          ['O', 'O', 'U', 'U'],
          ['U', 'U', 'O', 'O'],
          ['U', 'U', 'O', 'O'],
        ],
        editable: [
          [1, 1],
          [2, 2],
          [3, 3],
        ],
        patternName: '2×2 basket weave',
        prompt: 'Repair the 3 snags in this 2×2 basket weave. What fits all three?',
        choices: ['Two Under, one Over', 'All three Under', 'All three Over'],
        correct: 2,
        explanation: 'A 2×2 basket weave pairs two Overs together in each block, so all three snag spots must be Over.',
        hint: 'Look at each 2×2 corner block in the mat—every pair of rows in a block should match.',
        retryHints: {
          0: 'Leaving any snag Under breaks one of the 2×2 Over blocks.',
          1: 'Making all three Under removes the Over blocks on Rows 2, 3 and 4.',
        },
      },
    ],
  ),
  weaveLesson(
    5,
    {
      title: 'Weave your design',
      description: 'Design symmetric, balanced and chevron weave patterns.',
      competency: 'Design loom patterns using mirror symmetry, equal Over-Under balance and chevron reversals.',
      teacher:
        'Discuss why real cloth balances Over and Under counts so fabric lies flat without curling.',
      transfer:
        'Plan your own 4×4 weave pattern on graph paper with equal Overs and Unders in every row, then weave it with paper strips.',
    },
    [
      {
        scene: 'c5-design-mirror',
        initial: [
          ['O', 'U', 'U', 'O'],
          ['U', 'O', 'O', 'U'],
          ['U', 'O', 'O', 'U'],
          ['O', 'U', 'U', 'U'],
        ],
        solution: [
          ['O', 'U', 'U', 'O'],
          ['U', 'O', 'O', 'U'],
          ['U', 'O', 'O', 'U'],
          ['O', 'U', 'U', 'O'],
        ],
        editable: [
          [3, 0],
          [3, 1],
          [3, 2],
          [3, 3],
        ],
        patternName: 'Mirror diamond',
        prompt: 'Weave Row 4 to mirror left-to-right and match Row 1.',
        choices: ['O, U, U, U', 'O, U, U, O', 'O, O, U, U'],
        correct: 1,
        explanation: 'O, U, U, O mirrors Col 1 with Col 4 and Col 2 with Col 3, closing the diamond.',
        hint: 'Compare the two outside crossings, then the two inside crossings. Each pair should match.',
        retryHints: {
          0: 'Ending with Under breaks left-right symmetry with Over at Col 1.',
          2: 'O, O, U, U puts both Overs on the left instead of mirroring the corners.',
        },
      },
      {
        scene: 'c5-design-balance',
        initial: [
          ['O', 'U', 'O', 'U'],
          ['U', 'O', 'U', 'O'],
          ['U', 'U', 'O', 'O'],
          ['U', 'U', 'U', 'U'],
        ],
        solution: [
          ['O', 'U', 'O', 'U'],
          ['U', 'O', 'U', 'O'],
          ['U', 'U', 'O', 'O'],
          ['O', 'O', 'U', 'U'],
        ],
        editable: [
          [3, 0],
          [3, 1],
          [3, 2],
          [3, 3],
        ],
        patternName: 'Balanced 2/2 mat',
        prompt: 'Balance Row 4 so every row and column has 2 Over and 2 Under.',
        choices: ['O, O, U, U', 'U, U, O, O', 'O, U, O, U'],
        correct: 0,
        explanation: 'Cols 1 and 2 only had 1 Over each, while Cols 3 and 4 already had 2, so Row 4 needs O, O, U, U.',
        hint: 'Count the Overs already in each column of Rows 1–3 before setting Row 4.',
        retryHints: {
          1: 'Putting Overs in Cols 3 and 4 gives those columns 3 Overs and leaves Cols 1 and 2 short.',
          2: 'Col 2 already has 1 Over and Col 3 already has 2 Overs, so O, U, O, U unbalances them.',
        },
      },
      {
        scene: 'c5-design-chevron',
        initial: [
          ['O', 'O', 'U', 'U'],
          ['U', 'O', 'O', 'U'],
          ['U', 'U', 'O', 'O'],
          ['O', 'U', 'U', 'O'],
        ],
        solution: [
          ['O', 'O', 'U', 'U'],
          ['U', 'O', 'O', 'U'],
          ['U', 'U', 'O', 'O'],
          ['U', 'O', 'O', 'U'],
        ],
        editable: [
          [3, 0],
          [3, 1],
          [3, 2],
          [3, 3],
        ],
        patternName: 'Chevron zigzag',
        prompt: 'Turn the diagonal back left on Row 4 to form a chevron arrow.',
        choices: ['O, O, U, U', 'O, U, O, U', 'U, O, O, U'],
        correct: 2,
        explanation: 'Stepping back from Cols 3–4 on Row 3 to Cols 2–3 (U, O, O, U) on Row 4 turns the diagonal into a chevron.',
        hint: 'Find the peak in Row 3. Move the pair of raised strips one column left in Row 4.',
        retryHints: {
          0: 'Jumping straight back to Cols 1–2 skips Cols 2–3 and breaks the pointed tip.',
          1: 'Alternating single Overs breaks the 2-Over chevron band.',
        },
      },
    ],
  ),
];
