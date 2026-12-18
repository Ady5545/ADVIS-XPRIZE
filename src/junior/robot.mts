import type { Lesson, Stage, Step } from './learning.mts';

export type Direction = 'U' | 'D' | 'L' | 'R';

export type RobotInstr =
  | { readonly kind: 'move'; readonly dir: Direction }
  | { readonly kind: 'repeat'; readonly count: number; readonly body: readonly Direction[] };

export interface GridPoint {
  readonly x: number;
  readonly y: number;
}

export interface RobotVisual {
  readonly kind: 'robot';
  readonly lessonId: string;
  readonly stageIndex: 0 | 1 | 2;
  readonly cols: number;
  readonly rows: number;
  readonly start: GridPoint;
  readonly goal: GridPoint;
  readonly obstacles: readonly GridPoint[];
  readonly collectibles?: readonly GridPoint[];
  readonly allowRepeat?: boolean;
  readonly maxCommands?: number;
  readonly initialProgram?: readonly RobotInstr[];
  readonly solution: readonly RobotInstr[];
}

export type SimStatus = 'ready' | 'running' | 'solved' | 'bumped' | 'stopped' | 'need-collectibles';

export interface SimResult {
  readonly pos: GridPoint;
  readonly facing: Direction;
  readonly stepsRun: number;
  readonly totalMoves: number;
  readonly status: SimStatus;
  readonly path: readonly GridPoint[];
  readonly collected: readonly number[];
  readonly bumpedAt?: GridPoint;
}

const DELTAS: Record<Direction, GridPoint> = {
  U: { x: 0, y: -1 },
  D: { x: 0, y: 1 },
  L: { x: -1, y: 0 },
  R: { x: 1, y: 0 },
};

export const DIRECTION_SYMBOL: Record<Direction, string> = {
  U: '↑',
  D: '↓',
  L: '←',
  R: '→',
};

export const DIRECTION_LABEL: Record<Direction, string> = {
  U: 'Up',
  D: 'Down',
  L: 'Left',
  R: 'Right',
};

export function move(dir: Direction): RobotInstr {
  return { kind: 'move', dir };
}

export function repeat(count: number, body: readonly Direction[]): RobotInstr {
  return { kind: 'repeat', count, body };
}

export function expandProgram(program: readonly RobotInstr[]): Direction[] {
  const out: Direction[] = [];
  for (const instr of program) {
    if (instr.kind === 'move') {
      out.push(instr.dir);
    } else {
      for (let i = 0; i < instr.count; i++) {
        out.push(...instr.body);
      }
    }
  }
  return out;
}

export function formatProgram(program: readonly RobotInstr[]): string {
  return program
    .map((instr) =>
      instr.kind === 'move'
        ? DIRECTION_SYMBOL[instr.dir]
        : `${instr.count}×(${instr.body.map((d) => DIRECTION_SYMBOL[d]).join(' ')})`,
    )
    .join(', ');
}

export function programsEqual(a: readonly RobotInstr[], b: readonly RobotInstr[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((item, i) => {
    const other = b[i];
    if (item.kind !== other.kind) return false;
    if (item.kind === 'move' && other.kind === 'move') return item.dir === other.dir;
    if (item.kind === 'repeat' && other.kind === 'repeat') {
      return (
        item.count === other.count &&
        item.body.length === other.body.length &&
        item.body.every((d, j) => d === other.body[j])
      );
    }
    return false;
  });
}

function samePoint(a: GridPoint, b: GridPoint): boolean {
  return a.x === b.x && a.y === b.y;
}

export function simulateRobot(
  visual: RobotVisual,
  program: readonly RobotInstr[],
  maxSteps?: number,
): SimResult {
  const moves = expandProgram(program);
  const limit = maxSteps === undefined ? moves.length : Math.max(0, Math.min(maxSteps, moves.length));
  let pos: GridPoint = visual.start;
  let facing: Direction = 'R';
  const path: GridPoint[] = [pos];
  const collected: number[] = [];

  if (limit === 0) {
    return {
      pos,
      facing,
      stepsRun: 0,
      totalMoves: moves.length,
      status: 'ready',
      path,
      collected,
    };
  }

  for (let i = 0; i < limit; i++) {
    const dir = moves[i];
    const delta = DELTAS[dir];
    facing = dir;
    const next: GridPoint = { x: pos.x + delta.x, y: pos.y + delta.y };
    const outOfBounds = next.x < 0 || next.x >= visual.cols || next.y < 0 || next.y >= visual.rows;
    const hitObstacle = visual.obstacles.some((o) => samePoint(o, next));

    if (outOfBounds || hitObstacle) {
      return {
        pos,
        facing,
        stepsRun: i + 1,
        totalMoves: moves.length,
        status: 'bumped',
        path,
        collected,
        bumpedAt: next,
      };
    }

    pos = next;
    path.push(pos);
    if (visual.collectibles) {
      const idx = visual.collectibles.findIndex((c) => samePoint(c, pos));
      if (idx !== -1 && !collected.includes(idx)) {
        collected.push(idx);
      }
    }
  }

  if (limit < moves.length) {
    return {
      pos,
      facing,
      stepsRun: limit,
      totalMoves: moves.length,
      status: 'running',
      path,
      collected,
    };
  }

  const atGoal = samePoint(pos, visual.goal);
  const allCollected = !visual.collectibles || collected.length === visual.collectibles.length;
  const status: SimStatus = atGoal ? (allCollected ? 'solved' : 'need-collectibles') : 'stopped';

  return {
    pos,
    facing,
    stepsRun: limit,
    totalMoves: moves.length,
    status,
    path,
    collected,
  };
}

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

type RobotStepSpec = {
  cols: number;
  rows: number;
  start: GridPoint;
  goal: GridPoint;
  obstacles: readonly GridPoint[];
  collectibles?: readonly GridPoint[];
  allowRepeat?: boolean;
  maxCommands?: number;
  initialProgram?: readonly RobotInstr[];
  solution: readonly RobotInstr[];
  prompt: string;
  choices: readonly [string, string, string];
  correct: 0 | 1 | 2;
  explanation: string;
  hint: string;
  retryHints: Readonly<Record<number, string>>;
};

function robotLesson(
  grade: Lesson['grade'],
  details: Pick<Lesson, 'title' | 'description' | 'competency' | 'teacher' | 'transfer'>,
  specs: readonly [RobotStepSpec, RobotStepSpec, RobotStepSpec],
): Lesson {
  const id = `robot-${grade}`;
  return {
    ...details,
    id,
    version: 1,
    grade,
    world: 'invent',
    art: 'robot',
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
          kind: 'robot',
          lessonId: id,
          stageIndex: index as 0 | 1 | 2,
          cols: spec.cols,
          rows: spec.rows,
          start: spec.start,
          goal: spec.goal,
          obstacles: spec.obstacles,
          collectibles: spec.collectibles,
          allowRepeat: spec.allowRepeat,
          maxCommands: spec.maxCommands,
          initialProgram: spec.initialProgram,
          solution: spec.solution,
        },
      }),
    ),
  };
}

export const ROBOT_LESSONS: Lesson[] = [
  robotLesson(
    1,
    {
      title: 'Bot First Steps',
      description: 'Guide Bot one step at a time to the star.',
      competency: 'Connect directional arrows to single grid moves and simple destinations.',
      teacher:
        'Place a counter on a chalk grid. Have learners point up, down, left or right for each move before sliding it.',
      transfer:
        'Draw a 3×3 grid on paper. Put a coin on one square and point arrow steps to guide it to a drawn star.',
    },
    [
      {
        cols: 4,
        rows: 3,
        start: { x: 0, y: 1 },
        goal: { x: 1, y: 1 },
        obstacles: [],
        maxCommands: 4,
        solution: [move('R')],
        prompt: 'Move Bot 1 step to the star. Which arrow gets there?',
        choices: ['↑ Up', '→ Right', '← Left'],
        correct: 1,
        explanation: 'One → step moves Bot right into the star square.',
        hint: 'Tap an arrow, then press Run to watch which way Bot moves.',
        retryHints: {
          0: '↑ moves Bot up toward the top row, not toward the star beside it.',
          2: '← points off the left edge, away from the star.',
        },
      },
      {
        cols: 4,
        rows: 3,
        start: { x: 0, y: 2 },
        goal: { x: 1, y: 1 },
        obstacles: [],
        maxCommands: 5,
        solution: [move('R'), move('U')],
        prompt: 'Send Bot to the star in 2 steps. Which plan works?',
        choices: ['→ then ↓', '→ then ↑', '← then ↑'],
        correct: 1,
        explanation: 'Going → once and ↑ once lands Bot right on the star.',
        hint: 'Look at which way is across and which way is up from Bot.',
        retryHints: {
          0: '↓ tries to step below the bottom row after going right.',
          2: '← steps away from the star into the left wall.',
        },
      },
      {
        cols: 4,
        rows: 3,
        start: { x: 0, y: 0 },
        goal: { x: 2, y: 1 },
        obstacles: [],
        maxCommands: 6,
        solution: [move('R'), move('R'), move('D')],
        prompt: 'Guide Bot from the corner to the star. Which path works?',
        choices: ['→, →, ↓', '→, ↓, ↓', '↓, ←, ←'],
        correct: 0,
        explanation: 'Two steps → and one step ↓ bring Bot to the star.',
        hint: 'Count how many squares across and how many squares down to the star.',
        retryHints: {
          1: 'One → and two ↓ stops below and left of the star.',
          2: '← steps off the left edge instead of moving toward the star.',
        },
      },
    ],
  ),
  robotLesson(
    2,
    {
      title: 'Path Finder',
      description: 'Plan multi-step paths and pick up gems.',
      competency: 'Sequence multi-step directional paths and order intermediate landmarks.',
      teacher:
        'Ask learners to point along each square while saying the arrows aloud before running the sequence.',
      transfer:
        'Write a 4-arrow code on paper and walk it out on floor tiles to check where you stop.',
    },
    [
      {
        cols: 4,
        rows: 4,
        start: { x: 0, y: 3 },
        goal: { x: 2, y: 2 },
        obstacles: [],
        maxCommands: 6,
        solution: [move('R'), move('R'), move('U')],
        prompt: 'Reach the star in 3 steps. Which sequence lands on it?',
        choices: ['→, →, ↑', '→, ↑, ↑', '↑, →, ↓'],
        correct: 0,
        explanation: 'Moving → twice and ↑ once lands Bot on the star.',
        hint: 'Build the 3 arrows on the grid and press Step to follow each square.',
        retryHints: {
          1: 'One → and two ↑ ends one row too high and one column too short.',
          2: 'Up then right then down brings Bot back to the bottom row.',
        },
      },
      {
        cols: 4,
        rows: 4,
        start: { x: 3, y: 3 },
        collectibles: [{ x: 1, y: 3 }],
        goal: { x: 1, y: 2 },
        obstacles: [],
        maxCommands: 6,
        solution: [move('L'), move('L'), move('U')],
        prompt: 'Pick up the gem, then reach the star. Which code works?',
        choices: ['←, ←, ↑', '↑, ←, ←', '←, ↑, ←'],
        correct: 0,
        explanation: 'Going ← twice collects the gem along the bottom before turning ↑ to the star.',
        hint: 'Check which move visits the gem square before turning up.',
        retryHints: {
          1: 'Turning ↑ right away misses the gem sitting on the bottom row.',
          2: 'Turning ↑ after one ← passes above the gem without picking it up.',
        },
      },
      {
        cols: 4,
        rows: 4,
        start: { x: 0, y: 0 },
        collectibles: [{ x: 0, y: 2 }],
        goal: { x: 3, y: 2 },
        obstacles: [],
        maxCommands: 8,
        solution: [move('D'), move('D'), move('R'), move('R'), move('R')],
        prompt: 'Collect the gem, then reach the star. Which path works?',
        choices: ['→, →, →, ↓, ↓', '↓, ↓, →, →, →', '↓, →, ↓, →, ↓'],
        correct: 1,
        explanation: 'Two ↓ steps pick up the gem, then three → steps reach the star.',
        hint: 'Visit the gem on the left edge first, then head across to the star.',
        retryHints: {
          0: 'Going → across the top row skips the gem on the left.',
          2: 'Zig-zagging misses the gem and stops at the bottom row.',
        },
      },
    ],
  ),
  robotLesson(
    3,
    {
      title: 'Around the Rocks',
      description: 'Steer Bot safely around obstacles to the star.',
      competency: 'Plan detours around blocked grid cells without bumping.',
      teacher:
        'Place two books as rocks on a grid mat. Have learners trace why a straight path bumps before choosing a detour.',
      transfer:
        'Set three cups as obstacles on a tabletop. Write a safe arrow path for a small toy to go around them.',
    },
    [
      {
        cols: 4,
        rows: 4,
        start: { x: 0, y: 2 },
        goal: { x: 2, y: 2 },
        obstacles: [
          { x: 1, y: 2 },
          { x: 1, y: 3 },
        ],
        maxCommands: 6,
        solution: [move('U'), move('R'), move('R'), move('D')],
        prompt: 'A rock blocks the middle! Which detour reaches the star?',
        choices: ['→, →', '↑, →, →, ↓', '↓, →, →, ↑'],
        correct: 1,
        explanation: 'Stepping ↑ first goes around the rocks above, then →, →, ↓ lands on the star.',
        hint: 'Test the straight path first to spot the block, then steer into the open lane.',
        retryHints: {
          0: 'Going straight → bumps straight into the rock beside Bot.',
          2: 'A second rock blocks the bottom lane too—look above Bot.',
        },
      },
      {
        cols: 4,
        rows: 4,
        start: { x: 0, y: 3 },
        goal: { x: 2, y: 1 },
        obstacles: [
          { x: 1, y: 3 },
          { x: 1, y: 1 },
        ],
        maxCommands: 6,
        solution: [move('U'), move('R'), move('R'), move('U')],
        prompt: 'Thread between both rocks to the star. Which path is safe?',
        choices: ['→, →, ↑, ↑', '↑, →, ↑, →', '↑, →, →, ↑'],
        correct: 2,
        explanation: 'Going ↑ once enters the clear middle lane, → twice crosses it, and ↑ reaches the star.',
        hint: 'Step through slowly to find the open row between the two rocks.',
        retryHints: {
          0: 'Going → at the start bumps the rock on the bottom row.',
          1: 'Turning ↑ too early hits the upper rock.',
        },
      },
      {
        cols: 4,
        rows: 4,
        start: { x: 1, y: 2 },
        collectibles: [{ x: 2, y: 3 }],
        goal: { x: 3, y: 2 },
        obstacles: [
          { x: 2, y: 2 },
          { x: 2, y: 1 },
        ],
        maxCommands: 6,
        solution: [move('D'), move('R'), move('R'), move('U')],
        prompt: 'Steer around the rocks, grab the gem, and reach the star.',
        choices: ['→, →', '↑, →, →, ↓', '↓, →, →, ↑'],
        correct: 2,
        explanation: 'Going ↓, →, →, ↑ passes below the rocks, grabs the gem, and reaches the star.',
        hint: 'Look for the path that both avoids the middle rocks and touches the gem.',
        retryHints: {
          0: 'A rock sits directly between Bot and the star.',
          1: 'Going ↑ bumps the upper rock and misses the gem below.',
        },
      },
    ],
  ),
  robotLesson(
    4,
    {
      title: 'Repeat Loops',
      description: 'Use repeat loops to shorten long paths.',
      competency: 'Recognize repeated moves and patterns and express them with repeat counts.',
      teacher:
        'Clap a repeated movement aloud (step-step-step or right-up, right-up) before grouping it with a repeat number.',
      transfer:
        'Write a 2-step pattern inside brackets with ×3 next to it, and ask a partner to act out all 6 steps.',
    },
    [
      {
        cols: 4,
        rows: 4,
        start: { x: 0, y: 1 },
        goal: { x: 3, y: 1 },
        obstacles: [],
        allowRepeat: true,
        maxCommands: 4,
        solution: [repeat(3, ['R'])],
        prompt: 'Reach the star with one repeat. Which loop works?',
        choices: ['2× (→)', '3× (→)', '3× (←)'],
        correct: 1,
        explanation: 'Repeating → three times moves Bot 3 squares right onto the star.',
        hint: 'Tap → once, then choose a Repeat button and press Run.',
        retryHints: {
          0: '2× (→) stops one square short of the star.',
          2: '3× (←) tries to walk left off the board.',
        },
      },
      {
        cols: 4,
        rows: 4,
        start: { x: 0, y: 3 },
        goal: { x: 3, y: 1 },
        obstacles: [
          { x: 0, y: 2 },
          { x: 1, y: 2 },
        ],
        allowRepeat: true,
        maxCommands: 5,
        solution: [repeat(3, ['R']), repeat(2, ['U'])],
        prompt: 'Go past the rocks to the star. Which two loops reach it?',
        choices: ['2× (→), 3× (↑)', '3× (→), 2× (↑)', '3× (↑), 2× (→)'],
        correct: 1,
        explanation: '3× (→) clears the rocks along the bottom, then 2× (↑) climbs to the star.',
        hint: 'Build the across loop first, then build the up loop.',
        retryHints: {
          0: '2× (→) stops in column 3 and misses the star on the right.',
          2: 'Going ↑ first bumps right into the rock above Bot.',
        },
      },
      {
        cols: 4,
        rows: 4,
        start: { x: 0, y: 3 },
        goal: { x: 3, y: 0 },
        obstacles: [
          { x: 0, y: 2 },
          { x: 1, y: 1 },
          { x: 3, y: 3 },
        ],
        allowRepeat: true,
        maxCommands: 5,
        solution: [repeat(3, ['R', 'U'])],
        prompt: 'Climb the stairs past the rocks. Which loop reaches the star?',
        choices: ['2× (→, ↑)', '3× (↑, →)', '3× (→, ↑)'],
        correct: 2,
        explanation: 'Repeating (→, ↑) three times climbs three stair steps to reach the star.',
        hint: 'Add one stair step (→ then ↑), then tap Repeat ×3 and run it.',
        retryHints: {
          0: 'Two repeats only climb two steps and stop before the top-right star.',
          1: 'Starting with ↑ bumps the rock right above Bot.',
        },
      },
    ],
  ),
  robotLesson(
    5,
    {
      title: 'Debug the Bot',
      description: 'Find and fix bugs in robot programs.',
      competency: 'Step through a program, locate the failing instruction, and repair it.',
      teacher:
        'Write a 4-arrow code with one mistake on the board. Step through it together until learners spot the exact failing move.',
      transfer:
        'Write a 4-step path across your room with one wrong turn. Trade with a partner to find and fix the bug.',
    },
    [
      {
        cols: 4,
        rows: 4,
        start: { x: 0, y: 2 },
        goal: { x: 2, y: 1 },
        obstacles: [{ x: 2, y: 3 }],
        maxCommands: 5,
        initialProgram: [move('R'), move('R'), move('D')],
        solution: [move('R'), move('R'), move('U')],
        prompt: 'Run the code to spot the bug. How should step 3 be fixed?',
        choices: ['Change step 3 to ↑', 'Change step 1 to ←', 'Remove step 2'],
        correct: 0,
        explanation: 'Steps 1 and 2 move right safely; changing step 3 from ↓ to ↑ lands on the star.',
        hint: 'Press Step or Run to see which move sends Bot into the rock.',
        retryHints: {
          1: 'Step 1 moves right safely—look at what happens on the last move.',
          2: 'Removing step 2 leaves Bot one column short of the star.',
        },
      },
      {
        cols: 4,
        rows: 4,
        start: { x: 0, y: 3 },
        goal: { x: 3, y: 1 },
        obstacles: [
          { x: 1, y: 2 },
          { x: 2, y: 2 },
        ],
        maxCommands: 6,
        initialProgram: [move('R'), move('R'), move('U'), move('U')],
        solution: [move('R'), move('R'), move('R'), move('U'), move('U')],
        prompt: 'Bot bumps a rock on step 3. What is missing from the code?',
        choices: ['Add one more → before ↑', 'Remove the first →', 'Change ↑ to ↓'],
        correct: 0,
        explanation: 'Adding one more → brings Bot past the rocks to the open right lane before turning ↑.',
        hint: 'Step through until Bot bumps, then look where the open lane up is.',
        retryHints: {
          1: 'Removing → makes Bot turn up under the first rock.',
          2: 'Going ↓ steps off the bottom edge of the grid.',
        },
      },
      {
        cols: 4,
        rows: 4,
        start: { x: 0, y: 3 },
        collectibles: [{ x: 0, y: 1 }],
        goal: { x: 2, y: 1 },
        obstacles: [{ x: 1, y: 2 }],
        maxCommands: 6,
        initialProgram: [move('R'), move('R'), move('U'), move('U')],
        solution: [move('U'), move('U'), move('R'), move('R')],
        prompt: 'Bot reaches the star but skips the gem! How do you fix it?',
        choices: ['Go ↑, ↑ first, then →, →', 'Remove both ↑ steps', 'Add one more ↓'],
        correct: 0,
        explanation: 'Going ↑ twice first collects the gem, then going → twice reaches the star.',
        hint: 'Run the code to see which landmark Bot skips, then put those moves first.',
        retryHints: {
          1: 'Removing both ↑ steps leaves Bot on the bottom row.',
          2: 'Adding ↓ tries to step off the bottom edge.',
        },
      },
    ],
  ),
];
