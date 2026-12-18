import type { Lesson, Stage, Step } from './learning.mts';

export type PipeDir = 'N' | 'E' | 'S' | 'W';
export type PipeShape = 'empty' | 'rock' | 'source' | 'flower' | 'straight' | 'elbow' | 'tee';
export type Rotation = 0 | 1 | 2 | 3;

export interface PipeCell {
  readonly shape: PipeShape;
  readonly rot: Rotation;
  readonly locked?: boolean;
}

export interface PipeVisual {
  readonly kind: 'pipes';
  readonly lessonId: string;
  readonly stageIndex: 0 | 1 | 2;
  readonly cols: number;
  readonly rows: number;
  readonly grid: readonly (readonly PipeCell[])[];
  readonly solution: readonly (readonly Rotation[])[];
}

export interface PipeLeak {
  readonly row: number;
  readonly col: number;
  readonly dir: PipeDir;
}

export interface PipeFlowerState {
  readonly row: number;
  readonly col: number;
  readonly watered: boolean;
}

export interface PipeSimResult {
  readonly wet: readonly (readonly boolean[])[];
  readonly leaks: readonly PipeLeak[];
  readonly flowers: readonly PipeFlowerState[];
  readonly wateredFlowers: number;
  readonly totalFlowers: number;
  readonly solved: boolean;
}

const COLS = ['A', 'B', 'C', 'D'] as const;
const DIRS: readonly PipeDir[] = ['N', 'E', 'S', 'W'];
const DIR_DELTA: Record<PipeDir, { readonly dx: number; readonly dy: number }> = {
  N: { dx: 0, dy: -1 },
  E: { dx: 1, dy: 0 },
  S: { dx: 0, dy: 1 },
  W: { dx: -1, dy: 0 },
};

const BASE_PORTS: Record<Exclude<PipeShape, 'empty' | 'rock'>, readonly PipeDir[]> = {
  source: ['E'],
  flower: ['W'],
  straight: ['W', 'E'],
  elbow: ['N', 'E'],
  tee: ['W', 'N', 'E'],
};

export function cellLabel(row: number, col: number): string {
  return `${COLS[col] ?? String(col + 1)}${row + 1}`;
}

export function rotateDir(dir: PipeDir, steps: Rotation): PipeDir {
  return DIRS[(DIRS.indexOf(dir) + steps) % 4];
}

export function oppositeDir(dir: PipeDir): PipeDir {
  return DIRS[(DIRS.indexOf(dir) + 2) % 4];
}

export function getOpenPorts(shape: PipeShape, rot: Rotation): readonly PipeDir[] {
  if (shape === 'empty' || shape === 'rock') return [];
  return BASE_PORTS[shape].map((dir) => rotateDir(dir, rot));
}

export function isRotatableCell(cell: PipeCell): boolean {
  return !cell.locked && (cell.shape === 'straight' || cell.shape === 'elbow' || cell.shape === 'tee');
}

export function initialRotations(visual: PipeVisual): Rotation[][] {
  return visual.grid.map((row) => row.map((cell) => cell.rot));
}

export function solutionRotations(visual: PipeVisual): Rotation[][] {
  return visual.solution.map((row) => [...row]);
}

export function cloneRotations(rotations: readonly (readonly Rotation[])[]): Rotation[][] {
  return rotations.map((row) => [...row]);
}

export function rotationsEqual(
  a: readonly (readonly Rotation[])[],
  b: readonly (readonly Rotation[])[],
): boolean {
  if (a.length !== b.length) return false;
  return a.every((row, r) => row.length === b[r].length && row.every((val, c) => val === b[r][c]));
}

export function rotateTile(
  rotations: readonly (readonly Rotation[])[],
  row: number,
  col: number,
): Rotation[][] {
  const next = cloneRotations(rotations);
  const cur = next[row]?.[col];
  if (cur === undefined) return next;
  next[row][col] = ((cur + 1) % 4) as Rotation;
  return next;
}

export function rotatableCoords(visual: PipeVisual): [number, number][] {
  const coords: [number, number][] = [];
  for (let r = 0; r < visual.rows; r++) {
    for (let c = 0; c < visual.cols; c++) {
      if (isRotatableCell(visual.grid[r][c])) coords.push([r, c]);
    }
  }
  return coords;
}

export function simulatePipes(
  visual: PipeVisual,
  rotations: readonly (readonly Rotation[])[] = initialRotations(visual),
): PipeSimResult {
  const wet: boolean[][] = Array.from({ length: visual.rows }, () =>
    Array.from({ length: visual.cols }, () => false),
  );
  const leaks: PipeLeak[] = [];
  const queue: [number, number][] = [];

  for (let r = 0; r < visual.rows; r++) {
    for (let c = 0; c < visual.cols; c++) {
      if (visual.grid[r][c].shape === 'source') {
        wet[r][c] = true;
        queue.push([r, c]);
      }
    }
  }

  let head = 0;
  while (head < queue.length) {
    const [r, c] = queue[head++];
    const cell = visual.grid[r][c];
    if (cell.shape === 'flower') continue;
    const rot = rotations[r]?.[c] ?? cell.rot;
    for (const dir of getOpenPorts(cell.shape, rot)) {
      const { dx, dy } = DIR_DELTA[dir];
      const nr = r + dy;
      const nc = c + dx;
      if (nr < 0 || nr >= visual.rows || nc < 0 || nc >= visual.cols) {
        leaks.push({ row: r, col: c, dir });
        continue;
      }
      const neighbor = visual.grid[nr][nc];
      const nRot = rotations[nr]?.[nc] ?? neighbor.rot;
      if (!getOpenPorts(neighbor.shape, nRot).includes(oppositeDir(dir))) {
        leaks.push({ row: r, col: c, dir });
        continue;
      }
      if (!wet[nr][nc]) {
        wet[nr][nc] = true;
        queue.push([nr, nc]);
      }
    }
  }

  const flowers: PipeFlowerState[] = [];
  for (let r = 0; r < visual.rows; r++) {
    for (let c = 0; c < visual.cols; c++) {
      if (visual.grid[r][c].shape === 'flower') {
        flowers.push({ row: r, col: c, watered: wet[r][c] });
      }
    }
  }
  const wateredFlowers = flowers.filter((f) => f.watered).length;
  const totalFlowers = flowers.length;
  const solved = totalFlowers > 0 && wateredFlowers === totalFlowers && leaks.length === 0;

  return { wet, leaks, flowers, wateredFlowers, totalFlowers, solved };
}

const E: PipeCell = { shape: 'empty', rot: 0, locked: true };
const R: PipeCell = { shape: 'rock', rot: 0, locked: true };
const src = (rot: Rotation): PipeCell => ({ shape: 'source', rot, locked: true });
const flw = (rot: Rotation): PipeCell => ({ shape: 'flower', rot, locked: true });
const pipe = (shape: 'straight' | 'elbow' | 'tee', rot: Rotation, locked = false): PipeCell => ({
  shape,
  rot,
  locked,
});

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

type PipeStepSpec = {
  grid: readonly (readonly PipeCell[])[];
  solution: readonly (readonly Rotation[])[];
  prompt: string;
  choices: readonly [string, string, string];
  correct: 0 | 1 | 2;
  explanation: string;
  hint: string;
  retryHints: Readonly<Record<number, string>>;
};

function pipeLesson(
  grade: Lesson['grade'],
  details: Pick<Lesson, 'title' | 'description' | 'competency' | 'teacher' | 'transfer'>,
  specs: readonly [PipeStepSpec, PipeStepSpec, PipeStepSpec],
): Lesson {
  const id = `pipes-${grade}`;
  return {
    ...details,
    id,
    version: 1,
    grade,
    world: 'invent',
    art: 'pipe',
    steps: specs.map(
      (spec, index): Step => ({
        stage: STAGES[index],
        prompt: spec.prompt,
        choices: [...spec.choices],
        correct: spec.correct,
        explanation: spec.explanation,
        hint: spec.hint,
        retryHints: spec.retryHints,
        visual: {
          kind: 'pipes',
          lessonId: id,
          stageIndex: index as 0 | 1 | 2,
          rows: spec.grid.length,
          cols: spec.grid[0].length,
          grid: spec.grid,
          solution: spec.solution,
        },
      }),
    ),
  };
}

export const PIPE_LESSONS: Lesson[] = [
  pipeLesson(
    1,
    {
      title: 'Straight Flow',
      description: 'Line up straight pipes to carry water to a flower.',
      competency: 'Align straight pipe sections horizontally or vertically to complete a direct path from water source to flower.',
      teacher:
        'Use two paper tubes or pencils on a table. Ask learners which way the water wants to travel before turning a tube to line it up.',
      transfer:
        'Lay three drinking straws end-to-end on a table to make a straight path from a cup to a leaf.',
    },
    [
      {
        grid: [
          [E, E, E],
          [src(0), pipe('straight', 1), flw(0)],
          [E, E, E],
        ],
        solution: [
          [0, 0, 0],
          [0, 0, 0],
          [0, 0, 0],
        ],
        prompt: 'Turn the middle pipe so water reaches the flower. Which way must it point?',
        choices: ['Side to side', 'Up and down', 'Blocked closed'],
        correct: 0,
        explanation: 'Turning B2 side to side links the tap at A2 straight into the flower at C2.',
        hint: 'Tap Rotate on tile B2, then press Test water to watch where the water goes.',
        retryHints: {
          1: 'An up-and-down pipe crosses the path sideways so water spills out.',
          2: 'Water needs an open path straight across from left to right.',
        },
      },
      {
        grid: [
          [E, src(1), E],
          [E, pipe('straight', 0), E],
          [E, flw(1), E],
        ],
        solution: [
          [0, 1, 0],
          [0, 1, 0],
          [0, 1, 0],
        ],
        prompt: 'The tap points down from the top. How should pipe B2 line up?',
        choices: ['Side to side', 'Up and down', 'Curved left'],
        correct: 1,
        explanation: 'Standing B2 up and down connects the downward tap at B1 directly to the flower at B3.',
        hint: 'Check which way water leaves the tap at B1, then turn B2 to match.',
        retryHints: {
          0: 'Side-to-side blocks the downward stream from the tap.',
          2: 'The flower sits straight below B2, not to the side.',
        },
      },
      {
        grid: [
          [E, E, E, E],
          [src(0), pipe('straight', 1), pipe('straight', 1), flw(0)],
          [E, E, E, E],
        ],
        solution: [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ],
        prompt: 'Two pipes block the row. What does each pipe need to reach the flower?',
        choices: ['Turn only the first pipe', 'Leave both pipes vertical', 'Turn both pipes side to side'],
        correct: 2,
        explanation: 'Both B2 and C2 must face side to side so water travels all the way from A2 to D2.',
        hint: 'Test water first to see where it stops, then check both B2 and C2.',
        retryHints: {
          0: 'Turning only B2 still leaves C2 blocking the water before the flower.',
          1: 'Vertical pipes block water moving from left to right.',
        },
      },
    ],
  ),
  pipeLesson(
    2,
    {
      title: 'Corner Elbows',
      description: 'Aim elbow pipes to bend water around corners.',
      competency: 'Orient 90-degree elbow joints so incoming and outgoing water streams align around a corner.',
      teacher:
        'Hold up a bent straw or L-shaped elbow connector. Have learners trace both openings with two fingers before rotating it on the board.',
      transfer:
        'Bend two straws at a corner around a pencil box on your desk so they meet cleanly at the bend.',
    },
    [
      {
        grid: [
          [src(0), pipe('elbow', 0), R],
          [E, pipe('straight', 1, true), E],
          [E, flw(1), E],
        ],
        solution: [
          [0, 2, 0],
          [0, 1, 0],
          [0, 1, 0],
        ],
        prompt: 'Turn elbow B1 to bend water down toward the flower. Which two sides must it join?',
        choices: ['Top and right', 'Left and bottom', 'Right and bottom'],
        correct: 1,
        explanation: 'Left and bottom catches water from the tap on the left and sends it down through B2 to the flower.',
        hint: 'Water enters B1 from the tap and needs to reach pipe B2 below.',
        retryHints: {
          0: 'Top and right leaves the incoming left side closed.',
          2: 'Right and bottom opens toward the rock instead of the tap.',
        },
      },
      {
        grid: [
          [R, E, E],
          [pipe('elbow', 3), pipe('straight', 0, true), flw(0)],
          [src(3), E, E],
        ],
        solution: [
          [0, 0, 0],
          [1, 0, 0],
          [3, 0, 0],
        ],
        prompt: 'Water comes up from A3. Where must elbow A2 send it?',
        choices: ['Down and left', 'Up and left', 'Down and right'],
        correct: 2,
        explanation: 'Down and right meets the tap below A2 and bends the stream right through B2 to the flower.',
        hint: 'Trace from the tap into A2, then look where pipe B2 waits.',
        retryHints: {
          0: 'Left opens off the edge of the board instead of toward B2.',
          1: 'Up and left misses both the tap below and the pipe to the right.',
        },
      },
      {
        grid: [
          [src(0), pipe('elbow', 1), E],
          [E, pipe('elbow', 2), flw(0)],
          [E, E, E],
        ],
        solution: [
          [0, 2, 0],
          [0, 0, 0],
          [0, 0, 0],
        ],
        prompt: 'Make a zigzag bend with two elbows. How do B1 and B2 connect?',
        choices: ['B1: left-bottom, B2: top-right', 'B1: top-right, B2: left-bottom', 'B1: right-bottom, B2: top-left'],
        correct: 0,
        explanation: 'B1 turns water from left to bottom, and B2 catches it from the top and sends it right to C2.',
        hint: 'First align B1 with the tap, then test water to check B2.',
        retryHints: {
          1: 'Swapping those openings leaves B1 closed to the tap on the left.',
          2: 'Opening B1 to the right misses the tap at A1.',
        },
      },
    ],
  ),
  pipeLesson(
    3,
    {
      title: 'Turns & Detours',
      description: 'Route pipes around garden rocks using turns and straights.',
      competency: 'Combine straight and elbow pipes to plan a multi-turn detour around obstacles.',
      teacher:
        'Place two blocks as rocks on a grid mat. Ask learners to trace a dry route around them with a finger before rotating any pipe.',
      transfer:
        'Place two erasers as rocks on paper and draw a 3-turn pipe route that goes safely around both to reach a drawn flower.',
    },
    [
      {
        grid: [
          [E, pipe('elbow', 1, true), pipe('straight', 1), pipe('elbow', 1)],
          [src(0), pipe('elbow', 0), R, flw(1)],
          [E, E, E, E],
        ],
        solution: [
          [0, 1, 0, 2],
          [0, 3, 0, 1],
          [0, 0, 0, 0],
        ],
        prompt: 'A rock blocks the middle! Which upper detour carries water to the flower?',
        choices: [
          'Turn up at B2, go across C1, turn down at D1',
          'Go straight through C2 into the rock',
          'Turn down at B2 into the bottom row',
        ],
        correct: 0,
        explanation: 'Turning up at B2, crossing B1 and C1, and turning down at D1 routes cleanly over rock C2.',
        hint: 'Start at the tap in A2 and follow the open row above the rock.',
        retryHints: {
          1: 'The rock at C2 blocks the middle lane.',
          2: 'There is no pipe route below B2 to reach the flower.',
        },
      },
      {
        grid: [
          [src(0), pipe('elbow', 3), R, E],
          [E, pipe('straight', 1, true), R, flw(3)],
          [E, pipe('elbow', 1), pipe('straight', 0, true), pipe('elbow', 2)],
        ],
        solution: [
          [0, 2, 0, 0],
          [0, 1, 0, 3],
          [0, 0, 0, 3],
        ],
        prompt: 'Rocks block C1 and C2. Which path steers safely underneath to D2?',
        choices: [
          'Across row 1 into C1',
          'Down column B, across row 3, then up column D',
          'Down column A to row 3',
        ],
        correct: 1,
        explanation: 'Going down column B, across row 3, and up through D3 waters D2 without hitting a rock.',
        hint: 'Look for the open lane along the bottom below the rocks, then aim D3 toward the flower.',
        retryHints: {
          0: 'Row 1 hits the rock at C1.',
          2: 'The tap at A1 points right into B1, not down column A.',
        },
      },
      {
        grid: [
          [E, src(1), E, E],
          [pipe('elbow', 1, true), pipe('elbow', 0), R, E],
          [pipe('straight', 1, true), R, E, E],
          [pipe('elbow', 3), pipe('straight', 1), pipe('straight', 0, true), flw(0)],
        ],
        solution: [
          [0, 1, 0, 0],
          [1, 3, 0, 0],
          [1, 0, 0, 0],
          [0, 0, 0, 0],
        ],
        prompt: 'Steer around the rocks to water the flower at D4. Which turn at B2 works?',
        choices: [
          'Turn right toward rock C2',
          'Go straight down toward rock B3',
          'Turn left toward A2, then follow the left edge down',
        ],
        correct: 2,
        explanation: 'Turning left at B2 sends water down column A, then A4 and B4 carry it across row 4 to D4.',
        hint: 'Rocks sit below B2 and to its right—check the open side of B2.',
        retryHints: {
          0: 'Turning right at B2 hits the rock at C2.',
          1: 'Going straight down hits the rock at B3.',
        },
      },
    ],
  ),
  pipeLesson(
    4,
    {
      title: 'Split the Flow',
      description: 'Use T-branches to split water cleanly to two flowers.',
      competency: 'Orient T-junction pipes to divide flow into two connected branches without leaving an open leak.',
      teacher:
        'Trace a T shape with your arms. Ask learners where the water enters and which two arms feed the two flowers so no end is left open.',
      transfer:
        'Draw one tap and two flowers on paper, then connect all three using one T-junction so no pipe end spills water.',
    },
    [
      {
        grid: [
          [E, flw(3), E],
          [src(0), pipe('tee', 1), R],
          [E, flw(1), E],
        ],
        solution: [
          [0, 3, 0],
          [0, 3, 0],
          [0, 1, 0],
        ],
        prompt: 'One tap feeds two flowers! Which way must T-branch B2 point?',
        choices: ['Open left, up, and down', 'Open up, right, and down', 'Open left, right, and up'],
        correct: 0,
        explanation: 'Opening left, up, and down takes water from A2 and splits it to both B1 and B3 with no open end.',
        hint: 'Match the T-branch openings to the tap and both flowers.',
        retryHints: {
          1: 'Opening up, right, and down leaves the tap blocked and spills toward rock C2.',
          2: 'Opening left, right, and up misses the bottom flower and leaks right.',
        },
      },
      {
        grid: [
          [E, src(1), E, E],
          [flw(2), pipe('tee', 2), pipe('straight', 1), flw(0)],
          [E, E, E, E],
        ],
        solution: [
          [0, 1, 0, 0],
          [2, 0, 0, 0],
          [0, 0, 0, 0],
        ],
        prompt: 'Water comes down from B1 to feed flowers at A2 and D2. What completes both branches?',
        choices: [
          'T-branch B2 down-left-right, C2 vertical',
          'T-branch B2 up-left-right, C2 horizontal',
          'T-branch B2 up-down-right, C2 horizontal',
        ],
        correct: 1,
        explanation: 'B2 opens up to B1 and out to both sides, while horizontal C2 carries the right branch to D2.',
        hint: 'Point the T-branch to meet the tap and both side paths, then check C2.',
        retryHints: {
          0: 'With B2 facing down, it misses the tap above and C2 blocks D2.',
          2: 'Opening B2 downward spills water out the bottom instead of feeding A2.',
        },
      },
      {
        grid: [
          [E, E, E, E],
          [E, pipe('elbow', 2), pipe('straight', 0, true), flw(0)],
          [src(0), pipe('tee', 0), E, E],
          [E, pipe('elbow', 3), flw(0), E],
        ],
        solution: [
          [0, 0, 0, 0],
          [0, 1, 0, 0],
          [0, 3, 0, 0],
          [0, 0, 0, 0],
        ],
        prompt: 'Split the flow at B3 and turn both branches right to the two flowers.',
        choices: [
          'B3: left-right-up, B2: left-bottom, B4: top-left',
          'B3: up-right-down, B2: top-right, B4: bottom-right',
          'B3: left-up-down, B2: bottom-right, B4: top-right',
        ],
        correct: 2,
        explanation: 'B3 splits left-up-down, B2 bends bottom-right to D2, and B4 bends top-right to C4.',
        hint: 'First connect T-branch B3 to the tap and both branches, then aim each elbow toward its flower.',
        retryHints: {
          0: 'Check which side the tap enters B3 and which direction both flowers sit.',
          1: 'Opening B3 to the right leaves the tap at A3 disconnected.',
        },
      },
    ],
  ),
  pipeLesson(
    5,
    {
      title: 'Debug the Pipeline',
      description: 'Test a broken pipeline, spot the leak, and repair it.',
      competency: 'Diagnose why a pipe network fails using test flow, isolate the misaligned pipe, and repair the connection.',
      teacher:
        'Ask learners to predict where the water will leak before pressing Test water. Emphasise changing only the faulty tile rather than rebuilding everything.',
      transfer:
        'Draw a 5-pipe path from a tap to a flower with one deliberately crooked elbow, and ask a partner to circle and fix the single mistake.',
    },
    [
      {
        grid: [
          [src(0), pipe('straight', 0), pipe('elbow', 0), E],
          [E, E, pipe('straight', 1, true), E],
          [E, E, pipe('elbow', 0), flw(0)],
        ],
        solution: [
          [0, 0, 2, 0],
          [0, 0, 1, 0],
          [0, 0, 0, 0],
        ],
        prompt: 'Press Test water to find the leak. Which tile needs repairing?',
        choices: [
          'Turn B1 vertical',
          'Turn elbow C1 to join left and bottom',
          'Turn elbow C3 to face left',
        ],
        correct: 1,
        explanation: 'Pipe B1 works, but C1 faces up-right and blocks it; turning C1 to left-bottom seals the route to D3.',
        hint: 'Watch where the water drops spill out when you press Test water.',
        retryHints: {
          0: 'Pipe B1 already carries water cleanly out of the tap.',
          2: 'Water never reaches C3 because it stops at C1 first.',
        },
      },
      {
        grid: [
          [E, pipe('elbow', 1, true), pipe('straight', 0, true), flw(0)],
          [src(0), pipe('tee', 3), E, E],
          [E, pipe('elbow', 2), pipe('straight', 0), flw(0)],
        ],
        solution: [
          [0, 1, 0, 0],
          [0, 3, 0, 0],
          [0, 0, 0, 0],
        ],
        prompt: 'The top flower gets water, but the bottom branch leaks! What is the fix?',
        choices: [
          'Rotate T-branch B2',
          'Turn C3 vertical',
          'Turn elbow B3 to join top and right',
        ],
        correct: 2,
        explanation: 'Elbow B3 is turned away from B2; aiming B3 top-and-right sends water cleanly through C3 to D3.',
        hint: 'Test water to see which flower stays dry and where droplets appear below B2.',
        retryHints: {
          0: 'T-branch B2 already sends water up and down cleanly.',
          1: 'Pipe C3 already points straight toward D3; the break happens before C3.',
        },
      },
      {
        grid: [
          [src(1), R, E, E],
          [pipe('elbow', 0), pipe('tee', 1), pipe('straight', 0, true), flw(0)],
          [R, pipe('straight', 1, true), R, E],
          [E, pipe('elbow', 3), flw(0), E],
        ],
        solution: [
          [1, 0, 0, 0],
          [0, 2, 0, 0],
          [0, 1, 0, 0],
          [0, 0, 0, 0],
        ],
        prompt: 'Two pipes are turned the wrong way! Which pair of fixes waters both flowers?',
        choices: [
          'Turn B2 to left-right-down and B4 to top-right',
          'Turn A2 to top-left and C2 vertical',
          'Turn B2 to up-left-down and B4 to bottom-left',
        ],
        correct: 0,
        explanation: 'Turning B2 to left-right-down feeds D2 and sends water down B3; turning B4 to top-right waters C4.',
        hint: 'Test water to fix the first leak near A2, then test again to spot the second leak at the bottom.',
        retryHints: {
          1: 'A2 already turns water from the tap into B2, and C2 already points to D2.',
          2: 'Opening B2 upward hits the rock at B1 instead of feeding C2.',
        },
      },
    ],
  ),
];
