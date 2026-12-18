import type { Lesson, Stage, Step } from './learning.mts';

export type TiltDir = 'up' | 'down' | 'left' | 'right';
export type MazeCell = readonly [r: number, c: number];
export type MazeVisual = {
  readonly kind: 'mazes';
  readonly rows: number;
  readonly cols: number;
  readonly start: MazeCell;
  readonly goal: MazeCell;
  readonly blocks: readonly MazeCell[];
  readonly bestPath: readonly TiltDir[];
};

export const TILT_DIRS: readonly TiltDir[] = ['up', 'down', 'left', 'right'];
const DELTAS: Record<TiltDir, MazeCell> = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
export const sameCell = (a: MazeCell, b: MazeCell): boolean => a[0] === b[0] && a[1] === b[1];

export function tiltMaze(v: Pick<MazeVisual, 'rows' | 'cols' | 'blocks'>, pos: MazeCell, dir: TiltDir): MazeCell {
  const [dr, dc] = DELTAS[dir];
  let [r, c] = pos;
  const blocked = (rr: number, cc: number) =>
    rr < 0 || rr >= v.rows || cc < 0 || cc >= v.cols || v.blocks.some(b => b[0] === rr && b[1] === cc);
  while (!blocked(r + dr, c + dc)) {
    r += dr;
    c += dc;
  }
  return [r, c];
}

export function runMaze(
  v: Pick<MazeVisual, 'rows' | 'cols' | 'start' | 'goal' | 'blocks'>,
  moves: readonly TiltDir[],
): { pos: MazeCell; path: MazeCell[]; solved: boolean } {
  let pos = v.start;
  const path: MazeCell[] = [pos];
  for (const dir of moves) {
    pos = tiltMaze(v, pos, dir);
    path.push(pos);
    if (sameCell(pos, v.goal)) break;
  }
  return { pos, path, solved: sameCell(pos, v.goal) };
}

export function shortestMazePath(
  v: Pick<MazeVisual, 'rows' | 'cols' | 'start' | 'goal' | 'blocks'>,
): TiltDir[] | null {
  const key = (p: MazeCell) => `${p[0]},${p[1]}`;
  const queue: [MazeCell, TiltDir[]][] = [[v.start, []]];
  const seen = new Set<string>([key(v.start)]);
  while (queue.length > 0) {
    const [pos, path] = queue.shift()!;
    if (sameCell(pos, v.goal)) return path;
    for (const dir of TILT_DIRS) {
      const next = tiltMaze(v, pos, dir);
      const k = key(next);
      if (!seen.has(k)) {
        seen.add(k);
        queue.push([next, [...path, dir]]);
      }
    }
  }
  return null;
}

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];
type Spec = [prompt: string, visual: MazeVisual, choices: readonly [string, string, string], correct: 0 | 1 | 2, hint: string, explanation: string];
const maze = (
  rows: number, cols: number, start: MazeCell, goal: MazeCell, blocks: readonly MazeCell[], bestPath: readonly TiltDir[],
): MazeVisual => ({ kind: 'mazes', rows, cols, start, goal, blocks, bestPath });

function mazeLesson(
  grade: Lesson['grade'], title: string, description: string, competency: string, teacher: string, transfer: string, specs: readonly [Spec, Spec, Spec],
): Lesson {
  return {
    id: `mazes-${grade}`, version: 1, world: 'invent', grade, art: 'maze',
    title, description, competency, teacher, transfer,
    steps: specs.map(([prompt, visual, choices, correct, hint, explanation], i): Step => ({
      stage: STAGES[i], prompt, visual, choices: [...choices], correct, hint, explanation,
    })),
  };
}

export const MAZE_LESSONS: Lesson[] = [
  mazeLesson(1, 'First Maze Tilts', 'Tilt a marble tray so the marble slides straight until it hits a wall or bumper.',
    'Trace how a sliding marble travels to the first solid wall or block in each tilt direction.',
    'Have pupils trace the marble path with a finger until it bumps a frame edge or coral bumper before choosing a tilt.',
    'Put a marble inside a rectangular shoebox lid with two erasers taped inside and tilt the lid edge-to-edge to reach a sticker.', [
      ['Slide the marble from the top row to the star corner. Fewest tilts needed?',
        maze(4, 4, [0, 2], [3, 3], [[2, 3], [1, 0]], ['down', 'right']),
        ['1', '2', '4'], 1, 'Remember each tilt keeps sliding until the marble hits an outer wall or block.',
        'Tilting Down hits the bottom wall at row 4, column 3, then tilting Right reaches the star at (4,4) in 2 tilts.'],
      ['Start near the middle and reach the star in the top-right corner. Which first tilt reaches it in 2 moves?',
        maze(4, 4, [2, 2], [0, 3], [[2, 3], [3, 3]], ['up', 'right']),
        ['Up', 'Down', 'Left'], 0, 'Look for a tilt that lines the marble up with the top row without hitting a side bumper.',
        'Tilting Up slides cleanly to (1,3), and one Right tilt reaches the star in 2 moves instead of 3.'],
      ['Guide the marble from top-right to the bottom-left star around the blocks. How many tilts does the shortest path take?',
        maze(4, 4, [0, 3], [3, 0], [[1, 1], [3, 3], [1, 0]], ['down', 'left', 'down']),
        ['2', '4', '3'], 2, 'Watch where the lower-right bumper stops your first downward slide.',
        'Down stops above the bumper at (3,3), Left slides to column 1, and Down lands on the star in 3 tilts.'],
    ]),
  mazeLesson(2, 'Stop at the Bumper', 'Use bumper blocks to stop the marble in the right row or column instead of sliding past.',
    'Recognize when a marble overshoots a target and choose a bumper bounce that stops on line.',
    'Ask learners what happens if they tilt straight toward the star’s row without a bumper behind it.',
    'Place three coin-sized bottle caps on a notebook tray and test bouncing a marble off a cap to stop on a drawn star.', [
      ['The star sits in the top row at column 2. Why does tilting Left straight away miss the star?',
        maze(4, 5, [0, 3], [0, 1], [[3, 3], [1, 2], [2, 0]], ['down', 'left', 'up']),
        ['A block blocks row 1', 'No bumper stops it at col 2', 'The marble cannot move left'], 1,
        'Test tilting Left from the start to see where the marble stops along the top wall.',
        'Tilting Left overshoots past the star to (1,1); bouncing Down, Left, then Up uses the bumpers to line up under column 2 and stop at (1,2).'],
      ['Reach the star in the bottom-right corner using the inner bumpers. Which sequence solves it in 3 tilts?',
        maze(4, 5, [2, 0], [3, 4], [[2, 2], [1, 1], [1, 4], [3, 0]], ['right', 'down', 'right']),
        ['Up, Right, Down', 'Right, Up, Right', 'Right, Down, Right'], 2,
        'Check which side bumper stops the marble right above the bottom row.',
        'Right stops against the bumper at (3,2), Down drops to row 4, and Right reaches the star at (4,5) in 3 tilts.'],
      ['Aim for the star at row 2, column 3. What is the fewest tilts needed to land right on it?',
        maze(4, 5, [2, 3], [1, 2], [[0, 2], [3, 3], [0, 4], [0, 3]], ['left', 'down', 'right', 'up']),
        ['4', '3', '5'], 0, 'The bumper above the star catches an upward slide, so line up underneath column 3 first.',
        'Left, Down, Right, and Up stops at (2,3) against the top bumper in 4 tilts.'],
    ]),
  mazeLesson(3, 'Shortest Tilt Route', 'Compare long outer-wall trips with clever inner-bumper shortcuts.',
    'Find the minimum tilt route by evaluating branch paths from the starting square.',
    'Let pairs test two different first tilts and compare their move counts before picking an answer.',
    'Sketch a 5x5 grid with four shaded blocks on graph paper and trace two different routes with colored pencils to count turns.', [
      ['From the center of this 5×5 maze, which first tilt starts the 4-tilt shortcut?',
        maze(5, 5, [2, 2], [3, 1], [[3, 0], [0, 1], [2, 4], [0, 3]], ['down', 'right', 'up', 'left']),
        ['Left', 'Up', 'Down'], 2, 'Try testing the downward path and watch how the bottom-right walls line up with row 4.',
        'Down, Right, Up, Left reaches the star in 4 tilts, beating Up (5) and Left (6).'],
      ['Reach the star near the top-left in just 4 tilts. Which tilt sequence wins?',
        maze(5, 5, [2, 2], [0, 1], [[3, 2], [0, 4], [4, 0], [4, 4], [2, 3]], ['left', 'down', 'right', 'up']),
        ['Left, Down, Right, Up', 'Up, Left, Down, Right', 'Left, Up, Right, Down'], 0,
        'See which move reaches the left wall so the lower-left bumper can bounce you under column 2.',
        'Left hits (3,1), Down stops above the corner block at (4,1), Right steps to (4,2), and Up lands on (1,2) in 4 tilts.'],
      ['The star sits just one square away, yet bumpers block a direct slide. Fewest tilts to reach it?',
        maze(5, 5, [3, 1], [2, 0], [[0, 3], [0, 2], [0, 0], [3, 2], [3, 4]], ['left', 'up', 'right', 'down', 'left']),
        ['6', '5', '7'], 1, 'Climb along the left edge first to bounce off the upper-right wall into row 3.',
        'Left, Up, Right, Down, Left swings around the open upper track in 5 tilts.'],
    ]),
  mazeLesson(4, 'Dodge Dead Ends', 'Spot dead-end pockets and plan a clean path across larger 5×6 maze boards.',
    'Analyze multi-step lookahead to avoid long loops and dead ends on larger boards.',
    'Encourage pupils to check where each tilt stops two moves ahead before sliding into a corner.',
    'Build a 5x6 masking-tape grid on a desk with six eraser obstacles and challenge a partner to beat your fewest tilts.', [
      ['Start below the left bumper wall and reach the top-left star. Which first tilt avoids a 7-tilt detour?',
        maze(5, 6, [2, 0], [0, 0], [[1, 0], [0, 5], [1, 2], [4, 4], [3, 3]], ['right', 'up', 'left', 'up', 'left']),
        ['Right', 'Down', 'Up'], 0, 'Tilting Down sends you to the bottom corner; see where a long slide across row 3 takes you.',
        'Right crosses to (3,6), then Up, Left, Up, Left climbs around the top bumpers in 5 tilts instead of 7.'],
      ['Bounce from the top row to the star at row 3, column 2. What is the minimum tilt count?',
        maze(5, 6, [0, 2], [2, 1], [[3, 3], [1, 2], [2, 2], [1, 0], [2, 4], [1, 1]], ['right', 'down', 'left', 'up', 'right']),
        ['4', '5', '6'], 1, 'Going Left first drops into a longer loop; test sweeping around the right edge first.',
        'Right, Down, Left, Up, Right travels the outer frame to hit the middle bumper at (3,2) in 5 tilts.'],
      ['Navigate past the tight upper-left wall cluster to reach row 3, column 1. Fewest tilts?',
        maze(5, 6, [1, 4], [2, 0], [[2, 5], [1, 2], [1, 0], [0, 4], [1, 1], [3, 0]], ['down', 'right', 'up', 'left', 'up', 'left']),
        ['7', '8', '6'], 2, 'Watch how the bumper in column 6 lets you climb up from the bottom-right corner.',
        'Down, Right, Up, Left, Up, Left threads past the bumpers to (3,1) in 6 tilts.'],
    ]),
  mazeLesson(5, 'Master Maze Planner', 'Chain six to eight bounces across a 6×6 labyrinth to find the optimal route.',
    'Synthesize multi-bounce planning on complex 6×6 boards to prove minimum tilt counts.',
    'Have learners record their tilt letters on paper while testing so they can trim wasted moves and verify the shortest chain.',
    'Design a 6x6 cardboard-and-straw labyrinth for a classmate, verify your shortest tilt count, and challenge them to match it.', [
      ['The star sits right across a bumper at (4,1). Which first tilt opens the 6-tilt path around the board?',
        maze(6, 6, [4, 1], [3, 0], [[3, 1], [2, 2], [4, 3], [5, 2], [4, 0], [4, 4]], ['right', 'up', 'right', 'up', 'left', 'down']),
        ['Down', 'Right', 'Left'], 1, 'Notice that going Down drops into an 8-tilt loop along the bottom edge.',
        'Right stops at (5,3), then Up, Right, Up, Left, Down sweeps cleanly down column 1 in 6 tilts.'],
      ['Drop from the top row of this 6×6 labyrinth to the star at row 6, column 3. Minimum tilts?',
        maze(6, 6, [0, 3], [5, 2], [[4, 5], [3, 0], [4, 3], [0, 2], [1, 2], [1, 4], [2, 1]], ['down', 'left', 'down', 'left', 'up', 'right', 'down']),
        ['6', '8', '7'], 2, 'Start Down to catch the central bumper, then work toward column 1 to set up the final drop.',
        'Down, Left, Down, Left, Up, Right, Down lands directly on (6,3) in 7 tilts.'],
      ['Solve this 8-tilt grand labyrinth from bottom-left to row 6, column 5. Which first tilt starts the shortest route?',
        maze(6, 6, [4, 0], [5, 4], [[1, 3], [4, 1], [5, 2], [0, 2], [0, 5], [2, 2], [3, 4], [5, 3]],
          ['up', 'right', 'down', 'right', 'up', 'right', 'down', 'left']),
        ['Up', 'Down', 'Right'], 0, 'Compare how quickly Up opens the top-left corridor versus slipping into the bottom-left corner.',
        'Starting Up reaches (1,1) and leads to Right, Down, Right, Up, Right, Down, Left in 8 tilts instead of 9.'],
    ]),
];
