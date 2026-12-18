import type { Lesson, Stage, Step } from './learning.mts';

export type SwitchDir = 0 | 1;
export type SwitchState = Readonly<Record<string, SwitchDir>>;
export type TrainNodeKind = 'start' | 'switch' | 'station' | 'via' | 'join';

export interface TrainNode {
  readonly id: string;
  readonly kind: TrainNodeKind;
  readonly label: string;
  readonly x: number;
  readonly y: number;
}

export interface TrainEdge {
  readonly from: string;
  readonly to: string;
  readonly branch?: SwitchDir;
  readonly blocked?: boolean;
}

export interface TrainVisual {
  readonly kind: 'trains';
  readonly lessonId: string;
  readonly stageIndex: 0 | 1 | 2;
  readonly startId: string;
  readonly goalId: string;
  readonly requiredVia?: readonly string[];
  readonly nodes: readonly TrainNode[];
  readonly edges: readonly TrainEdge[];
  readonly initialSwitches: SwitchState;
  readonly solution: SwitchState;
}

export type TrainStatus =
  | 'ready'
  | 'enroute'
  | 'arrived'
  | 'blocked'
  | 'wrong-station'
  | 'missed-stop';

export interface TrainSimResult {
  readonly nodeId: string;
  readonly path: readonly string[];
  readonly activeEdges: readonly TrainEdge[];
  readonly travelledEdges: readonly TrainEdge[];
  readonly visitedVia: readonly string[];
  readonly blockedEdge: TrainEdge | null;
  readonly stepsRun: number;
  readonly maxSteps: number;
  readonly status: TrainStatus;
}

export function switchNodes(visual: TrainVisual): readonly TrainNode[] {
  return visual.nodes.filter((node) => node.kind === 'switch');
}

export function switchesEqual(a: SwitchState, b: SwitchState): boolean {
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((key) => a[key] === b[key]);
}

export function toggleSwitch(
  switches: SwitchState,
  switchId: string,
): SwitchState {
  const current = switches[switchId] ?? 0;
  return { ...switches, [switchId]: current === 0 ? 1 : 0 };
}

export function nodeById(
  visual: TrainVisual,
  id: string,
): TrainNode | undefined {
  return visual.nodes.find((node) => node.id === id);
}

export function activeOutgoingEdge(
  visual: TrainVisual,
  nodeId: string,
  switches: SwitchState,
): TrainEdge | undefined {
  const node = nodeById(visual, nodeId);
  if (!node || node.kind === 'station') return undefined;
  if (node.kind === 'switch') {
    const dir = switches[nodeId] ?? 0;
    return visual.edges.find((e) => e.from === nodeId && e.branch === dir);
  }
  return visual.edges.find((e) => e.from === nodeId);
}

export function traceRoute(
  visual: TrainVisual,
  switches: SwitchState,
): {
  readonly fullPath: readonly string[];
  readonly activeEdges: readonly TrainEdge[];
  readonly blockedEdge: TrainEdge | null;
} {
  const fullPath: string[] = [visual.startId];
  const activeEdges: TrainEdge[] = [];
  let blockedEdge: TrainEdge | null = null;
  const seen = new Set<string>([visual.startId]);
  let current = visual.startId;

  for (let i = 0; i <= visual.nodes.length; i++) {
    const node = nodeById(visual, current);
    if (!node || node.kind === 'station') break;
    const edge = activeOutgoingEdge(visual, current, switches);
    if (!edge) break;
    activeEdges.push(edge);
    if (edge.blocked) {
      blockedEdge = edge;
      break;
    }
    if (seen.has(edge.to)) break;
    seen.add(edge.to);
    fullPath.push(edge.to);
    current = edge.to;
  }

  return { fullPath, activeEdges, blockedEdge };
}

export function simulateTrain(
  visual: TrainVisual,
  switches: SwitchState = visual.initialSwitches,
  stepLimit?: number,
): TrainSimResult {
  const { fullPath, activeEdges, blockedEdge } = traceRoute(visual, switches);
  const maxSteps = fullPath.length - 1 + (blockedEdge ? 1 : 0);
  const limit =
    stepLimit === undefined
      ? maxSteps
      : Math.max(0, Math.min(stepLimit, maxSteps));

  const hitBarrier = blockedEdge !== null && limit === maxSteps;
  const pathSteps = hitBarrier ? fullPath.length - 1 : limit;
  const path = fullPath.slice(0, pathSteps + 1);
  const travelledEdges = activeEdges.slice(0, pathSteps);
  const nodeId = path[path.length - 1];
  const endNode = nodeById(visual, nodeId);

  const visitedVia = path.filter((id) => nodeById(visual, id)?.kind === 'via');
  const required = visual.requiredVia ?? [];
  const allViaVisited = required.every((id) => visitedVia.includes(id));

  let status: TrainStatus = 'enroute';
  if (limit === 0) {
    status = 'ready';
  } else if (hitBarrier) {
    status = 'blocked';
  } else if (endNode?.kind === 'station') {
    if (nodeId !== visual.goalId) {
      status = 'wrong-station';
    } else if (!allViaVisited) {
      status = 'missed-stop';
    } else {
      status = 'arrived';
    }
  }

  return {
    nodeId,
    path,
    activeEdges,
    travelledEdges,
    visitedVia,
    blockedEdge: hitBarrier ? blockedEdge : null,
    stepsRun: limit,
    maxSteps,
    status,
  };
}

export function commonPrefixSteps(
  oldPath: readonly string[],
  newPath: readonly string[],
): number {
  let shared = 0;
  while (
    shared < oldPath.length &&
    shared < newPath.length &&
    oldPath[shared] === newPath[shared]
  ) {
    shared++;
  }
  return Math.max(0, shared - 1);
}

const n = (
  id: string,
  kind: TrainNodeKind,
  label: string,
  x: number,
  y: number,
): TrainNode => ({ id, kind, label, x, y });

const e = (
  from: string,
  to: string,
  branch?: SwitchDir,
  blocked?: boolean,
): TrainEdge => ({
  from,
  to,
  ...(branch !== undefined ? { branch } : {}),
  ...(blocked ? { blocked: true } : {}),
});

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

type TrainStepSpec = {
  startId: string;
  goalId: string;
  requiredVia?: readonly string[];
  nodes: readonly TrainNode[];
  edges: readonly TrainEdge[];
  initialSwitches: SwitchState;
  solution: SwitchState;
  prompt: string;
  choices: readonly [string, string, string];
  correct: 0 | 1 | 2;
  explanation: string;
  hint: string;
  retryHints: Readonly<Record<number, string>>;
};

function trainLesson(
  grade: Lesson['grade'],
  details: Pick<Lesson, 'title' | 'description' | 'competency' | 'teacher' | 'transfer'>,
  specs: readonly [TrainStepSpec, TrainStepSpec, TrainStepSpec],
): Lesson {
  const id = `trains-${grade}`;
  return {
    ...details,
    id,
    version: 1,
    grade,
    world: 'invent',
    art: 'train',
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
          kind: 'trains',
          lessonId: id,
          stageIndex: index as 0 | 1 | 2,
          startId: spec.startId,
          goalId: spec.goalId,
          ...(spec.requiredVia ? { requiredVia: spec.requiredVia } : {}),
          nodes: spec.nodes,
          edges: spec.edges,
          initialSwitches: spec.initialSwitches,
          solution: spec.solution,
        },
      }),
    ),
  };
}

export const TRAIN_LESSONS: Lesson[] = [
  trainLesson(
    1,
    {
      title: 'First Junction',
      description: 'Flip one track switch to steer the train to a station.',
      competency:
        'Predict how toggling a single two-way railway junction steers a train between two stations.',
      teacher:
        'Draw a Y-shaped track on the board with a paper flap at the fork. Ask learners which station the flap points to before sliding a toy train along the rail.',
      transfer:
        'Lay two pencils in a Y fork on your desk and move a third pencil as the switch blade to guide a button toward two paper stations.',
    },
    [
      {
        startId: 'start',
        goalId: 'hill',
        nodes: [
          n('start', 'start', 'Start', 38, 88),
          n('A', 'switch', 'A', 148, 88),
          n('hill', 'station', 'Hill', 306, 42),
          n('lake', 'station', 'Lake', 306, 134),
        ],
        edges: [e('start', 'A'), e('A', 'hill', 0), e('A', 'lake', 1)],
        initialSwitches: { A: 1 },
        solution: { A: 0 },
        prompt: 'Guide the train to Hill station. Which way must switch A point?',
        choices: ['Down to Lake', 'Up to Hill', 'Back to Start'],
        correct: 1,
        explanation:
          'Setting switch A up connects Start to the upper rail, guiding the train straight into Hill.',
        hint: 'Flip switch A, then press Step twice to watch where the train travels.',
        retryHints: {
          0: 'Down sends the train along the bottom branch instead of the top station.',
          2: 'Trains roll forward through switch A toward the stations on the right.',
        },
      },
      {
        startId: 'start',
        goalId: 'bay',
        nodes: [
          n('start', 'start', 'Start', 38, 88),
          n('A', 'switch', 'A', 148, 88),
          n('oak', 'station', 'Oak', 306, 42),
          n('bay', 'station', 'Bay', 306, 134),
        ],
        edges: [e('start', 'A'), e('A', 'oak', 0), e('A', 'bay', 1)],
        initialSwitches: { A: 0 },
        solution: { A: 1 },
        prompt: 'The train aims at Oak, but needs Bay. What should switch A do?',
        choices: ['Point up to Oak', 'Stay at Start', 'Point down to Bay'],
        correct: 2,
        explanation:
          'Flipping switch A down sends the train onto the lower rail straight to Bay.',
        hint: 'Check which rail switch A highlights right now, then toggle it to the other branch.',
        retryHints: {
          0: 'Pointing up keeps the train on the upper track to Oak.',
          1: 'Flipping the switch lets the train roll forward from Start to a station.',
        },
      },
      {
        startId: 'start',
        goalId: 'mill',
        nodes: [
          n('start', 'start', 'Start', 36, 48),
          n('bend', 'join', 'Bend', 118, 88),
          n('A', 'switch', 'A', 194, 88),
          n('mill', 'station', 'Mill', 308, 42),
          n('park', 'station', 'Park', 308, 134),
        ],
        edges: [
          e('start', 'bend'),
          e('bend', 'A'),
          e('A', 'mill', 0),
          e('A', 'park', 1),
        ],
        initialSwitches: { A: 1 },
        solution: { A: 0 },
        prompt: 'Roll past the bend to reach Mill. How must switch A be set?',
        choices: ['Upper branch to Mill', 'Lower branch to Park', 'Closed off'],
        correct: 0,
        explanation:
          'After crossing the bend into A, aiming switch A to the upper branch brings the train to Mill.',
        hint: 'Follow the rail from Start through Bend into A, then aim A toward the top station.',
        retryHints: {
          1: 'The lower branch leads away from Mill into Park.',
          2: 'Switch A always connects to one of the two forward rails.',
        },
      },
    ],
  ),
  trainLesson(
    2,
    {
      title: 'Two-Step Tracks',
      description: 'Combine two switches to steer across a branching yard.',
      competency:
        'Coordinate two sequential railway junctions to reach one target station among three or four destinations.',
      teacher:
        'Ask learners to trace backward from the target station to Start so they notice which second switch connects to it before choosing the first switch.',
      transfer:
        'Draw a branching tree with two forks and four lettered boxes at the ends, then circle the two turns needed to reach box 3.',
    },
    [
      {
        startId: 'start',
        goalId: 'mill',
        nodes: [
          n('start', 'start', 'Start', 34, 88),
          n('A', 'switch', 'A', 112, 88),
          n('oak', 'station', 'Oak', 310, 34),
          n('B', 'switch', 'B', 206, 120),
          n('mill', 'station', 'Mill', 310, 92),
          n('port', 'station', 'Port', 310, 146),
        ],
        edges: [
          e('start', 'A'),
          e('A', 'oak', 0),
          e('A', 'B', 1),
          e('B', 'mill', 0),
          e('B', 'port', 1),
        ],
        initialSwitches: { A: 0, B: 1 },
        solution: { A: 1, B: 0 },
        prompt: 'Guide the train to Mill across two switches. Which pair works?',
        choices: ['A down, B up', 'A up, B down', 'A down, B down'],
        correct: 0,
        explanation:
          'Switch A down enters the lower line into B, and switch B up turns onto the middle rail to Mill.',
        hint: 'First steer A toward switch B on the lower line, then compare B’s two branches.',
        retryHints: {
          1: 'Setting A up sends the train directly to Oak before it ever reaches B.',
          2: 'With A down and B down, the train rolls past Mill into Port.',
        },
      },
      {
        startId: 'start',
        goalId: 'lake',
        nodes: [
          n('start', 'start', 'Start', 34, 88),
          n('A', 'switch', 'A', 112, 88),
          n('B', 'switch', 'B', 206, 56),
          n('pine', 'station', 'Pine', 310, 30),
          n('lake', 'station', 'Lake', 310, 84),
          n('bay', 'station', 'Bay', 310, 140),
        ],
        edges: [
          e('start', 'A'),
          e('A', 'B', 0),
          e('A', 'bay', 1),
          e('B', 'pine', 0),
          e('B', 'lake', 1),
        ],
        initialSwitches: { A: 1, B: 0 },
        solution: { A: 0, B: 1 },
        prompt: 'Reach Lake on the upper fork. How should switches A and B be set?',
        choices: ['A up, B up', 'A up, B down', 'A down, B down'],
        correct: 1,
        explanation:
          'Switch A up reaches B on the upper fork, and switch B down steers cleanly into Lake.',
        hint: 'Check which half of the yard holds switch B, then step through one junction at a time.',
        retryHints: {
          0: 'A up reaches B, but B up climbs to Pine instead of Lake.',
          2: 'A down takes the bottom track straight to Bay and skips B.',
        },
      },
      {
        startId: 'start',
        goalId: 'park',
        nodes: [
          n('start', 'start', 'Start', 32, 88),
          n('A', 'switch', 'A', 106, 88),
          n('B', 'switch', 'B', 198, 48),
          n('C', 'switch', 'C', 198, 128),
          n('oak', 'station', 'Oak', 314, 24),
          n('hill', 'station', 'Hill', 314, 66),
          n('park', 'station', 'Park', 314, 108),
          n('mine', 'station', 'Mine', 314, 150),
        ],
        edges: [
          e('start', 'A'),
          e('A', 'B', 0),
          e('A', 'C', 1),
          e('B', 'oak', 0),
          e('B', 'hill', 1),
          e('C', 'park', 0),
          e('C', 'mine', 1),
        ],
        initialSwitches: { A: 0, B: 0, C: 1 },
        solution: { A: 1, B: 0, C: 0 },
        prompt: 'Four stations wait ahead! Which path reaches Park?',
        choices: ['A up, then B down', 'A down, then C down', 'A down, then C up'],
        correct: 2,
        explanation:
          'Switch A down enters switch C, and switch C up directs the train straight into Park.',
        hint: 'Find which middle switch connects to Park, then aim A toward that switch.',
        retryHints: {
          0: 'A up sends the train to switch B, which only connects to Oak and Hill.',
          1: 'A down reaches C, but C down continues to Mine.',
        },
      },
    ],
  ),
  trainLesson(
    3,
    {
      title: 'Safe Crossing',
      description: 'Steer around closed bridges and rockslides to reach the station.',
      competency:
        'Evaluate alternative paths against blocked-track constraints so a train bypasses hazards safely.',
      teacher:
        'Place a block across one fork of a tabletop loop. Have learners inspect both rails before moving the train so they spot dead ends early.',
      transfer:
        'Draw two paths from home to school on paper, block one path with a red X, and explain why the open fork must be taken.',
    },
    [
      {
        startId: 'start',
        goalId: 'port',
        nodes: [
          n('start', 'start', 'Start', 34, 88),
          n('A', 'switch', 'A', 112, 88),
          n('bridge', 'join', 'Bridge', 208, 42),
          n('valley', 'join', 'Valley', 208, 134),
          n('port', 'station', 'Port', 310, 88),
        ],
        edges: [
          e('start', 'A'),
          e('A', 'bridge', 0, true),
          e('bridge', 'port'),
          e('A', 'valley', 1),
          e('valley', 'port'),
        ],
        initialSwitches: { A: 0 },
        solution: { A: 1 },
        prompt: 'A barrier blocks the upper bridge to Port! Which track keeps moving?',
        choices: [
          'Take the upper bridge',
          'Switch A down through the valley',
          'Stop before switch A',
        ],
        correct: 1,
        explanation:
          'Flipping switch A down bypasses the blocked upper bridge and carries the train safely to Port.',
        hint: 'Spot the red barrier on the rails, then try the open branch out of A.',
        retryHints: {
          0: 'The upper rail has a barrier right past A, so the train cannot cross.',
          2: 'The lower valley rail is clear and rejoins Port safely.',
        },
      },
      {
        startId: 'start',
        goalId: 'mill',
        nodes: [
          n('start', 'start', 'Start', 32, 88),
          n('A', 'switch', 'A', 102, 88),
          n('B', 'switch', 'B', 194, 48),
          n('low', 'join', 'Low', 194, 134),
          n('oak', 'station', 'Oak', 312, 28),
          n('mill', 'station', 'Mill', 312, 92),
        ],
        edges: [
          e('start', 'A'),
          e('A', 'B', 0),
          e('A', 'low', 1),
          e('B', 'oak', 0, true),
          e('B', 'mill', 1),
          e('low', 'mill', 0, true),
        ],
        initialSwitches: { A: 1, B: 0 },
        solution: { A: 0, B: 1 },
        prompt: 'Two tracks are closed! Which route reaches Mill safely?',
        choices: ['A down along Low', 'A up, then B up', 'A up, then B down'],
        correct: 2,
        explanation:
          'A up avoids the closed low track, and B down takes the clear middle rail into Mill.',
        hint: 'Trace backward from Mill to see which incoming rail has no red barrier.',
        retryHints: {
          0: 'The low track hits a barrier before reaching Mill.',
          1: 'B up leads into the blocked rail toward Oak.',
        },
      },
      {
        startId: 'start',
        goalId: 'bay',
        nodes: [
          n('start', 'start', 'Start', 32, 88),
          n('A', 'switch', 'A', 102, 88),
          n('north', 'join', 'North', 198, 40),
          n('B', 'switch', 'B', 186, 124),
          n('bay', 'station', 'Bay', 312, 52),
          n('lake', 'station', 'Lake', 312, 140),
        ],
        edges: [
          e('start', 'A'),
          e('A', 'north', 0, true),
          e('north', 'bay'),
          e('A', 'B', 1),
          e('B', 'bay', 0),
          e('B', 'lake', 1),
        ],
        initialSwitches: { A: 0, B: 1 },
        solution: { A: 1, B: 0 },
        prompt: 'The north shortcut is closed. Which switch setup still reaches Bay?',
        choices: ['A down, then B up', 'A up through North', 'A down, then B down'],
        correct: 0,
        explanation:
          'A down bypasses the closed north line, and B up climbs cleanly to Bay.',
        hint: 'Since the top rail out of A is blocked, route through B and aim toward Bay.',
        retryHints: {
          1: 'North has a barrier right past switch A.',
          2: 'B down sends the train to Lake instead of Bay.',
        },
      },
    ],
  ),
  trainLesson(
    4,
    {
      title: 'Via the Depot',
      description: 'Pick up cargo at a required stop before arriving at the station.',
      competency:
        'Plan routes through reconverging railway loops to satisfy a mandatory intermediate waypoint constraint.',
      teacher:
        'Ask learners why two paths that reach the same station are not equal when the train must pick up mail or water along the way.',
      transfer:
        'Draw two paths from home to a park, add a bakery on one path, and trace the route that collects bread before reaching the park.',
    },
    [
      {
        startId: 'start',
        goalId: 'port',
        requiredVia: ['mail'],
        nodes: [
          n('start', 'start', 'Start', 34, 88),
          n('A', 'switch', 'A', 112, 88),
          n('mail', 'via', 'Mail', 208, 42),
          n('fast', 'join', 'Fast', 208, 134),
          n('port', 'station', 'Port', 310, 88),
        ],
        edges: [
          e('start', 'A'),
          e('A', 'mail', 0),
          e('mail', 'port'),
          e('A', 'fast', 1),
          e('fast', 'port'),
        ],
        initialSwitches: { A: 1 },
        solution: { A: 0 },
        prompt: 'Pick up Mail before arriving at Port. Which track must switch A take?',
        choices: [
          'Lower track straight to Port',
          'Upper track past Mail',
          'Neither track reaches Port',
        ],
        correct: 1,
        explanation:
          'Switch A up routes the train through the Mail stop first and then onward into Port.',
        hint: 'Step along the lower rail to see which required stop the train misses.',
        retryHints: {
          0: 'The lower track reaches Port, but leaves the Mail bag behind.',
          2: 'Both tracks rejoin Port, so choose the branch with the Mail badge.',
        },
      },
      {
        startId: 'start',
        goalId: 'hill',
        requiredVia: ['water'],
        nodes: [
          n('start', 'start', 'Start', 32, 88),
          n('A', 'switch', 'A', 98, 88),
          n('water', 'via', 'Water', 170, 44),
          n('dry', 'join', 'Dry', 170, 132),
          n('B', 'switch', 'B', 240, 88),
          n('hill', 'station', 'Hill', 314, 44),
          n('mine', 'station', 'Mine', 314, 132),
        ],
        edges: [
          e('start', 'A'),
          e('A', 'water', 0),
          e('water', 'B'),
          e('A', 'dry', 1),
          e('dry', 'B'),
          e('B', 'hill', 0),
          e('B', 'mine', 1),
        ],
        initialSwitches: { A: 1, B: 1 },
        solution: { A: 0, B: 0 },
        prompt: 'Stop at Water first, then finish at Hill. Which settings work?',
        choices: ['A down, B up', 'A up, B down', 'A up, B up'],
        correct: 2,
        explanation:
          'A up stops at Water before merging into B, and B up sends the watered train to Hill.',
        hint: 'Switch A chooses whether you visit Water; switch B chooses the final station.',
        retryHints: {
          0: 'A down skips the Water stop before merging at B.',
          1: 'A up collects Water, but B down turns into Mine instead of Hill.',
        },
      },
      {
        startId: 'start',
        goalId: 'bay',
        requiredVia: ['coal'],
        nodes: [
          n('start', 'start', 'Start', 32, 88),
          n('A', 'switch', 'A', 96, 88),
          n('coal', 'via', 'Coal', 166, 44),
          n('short', 'join', 'Short', 166, 132),
          n('B', 'switch', 'B', 234, 72),
          n('oak', 'station', 'Oak', 314, 34),
          n('bay', 'station', 'Bay', 314, 124),
        ],
        edges: [
          e('start', 'A'),
          e('A', 'coal', 0),
          e('coal', 'B'),
          e('A', 'short', 1),
          e('short', 'bay'),
          e('B', 'oak', 0, true),
          e('B', 'bay', 1),
        ],
        initialSwitches: { A: 1, B: 0 },
        solution: { A: 0, B: 1 },
        prompt: 'Pick up Coal and reach Bay safely. Which switches meet both rules?',
        choices: ['A up, B down', 'A down, B up', 'A up, B up'],
        correct: 0,
        explanation:
          'A up picks up Coal, and B down steers cleanly away from the blocked rail into Bay.',
        hint: 'First route through Coal along the top, then check which branch out of B is open.',
        retryHints: {
          1: 'A down reaches Bay fast, but skips the required Coal stop.',
          2: 'B up runs into the blocked rail toward Oak.',
        },
      },
    ],
  ),
  trainLesson(
    5,
    {
      title: 'Debug the Railway',
      description: 'Test a faulty yard, spot the wrong switch, and repair it.',
      competency:
        'Diagnose routing faults by stepping a train along pre-set switches and changing only the misaligned junction.',
      teacher:
        'Ask learners to predict where the train will fail before pressing Step. Emphasise fixing only the faulty switch instead of resetting every junction.',
      transfer:
        'Draw a three-switch yard where two switches are already right and one is wrong, then ask a partner to circle and repair the single faulty junction.',
    },
    [
      {
        startId: 'start',
        goalId: 'park',
        nodes: [
          n('start', 'start', 'Start', 34, 88),
          n('A', 'switch', 'A', 110, 88),
          n('oak', 'station', 'Oak', 310, 34),
          n('B', 'switch', 'B', 202, 120),
          n('park', 'station', 'Park', 310, 92),
          n('port', 'station', 'Port', 310, 146),
        ],
        edges: [
          e('start', 'A'),
          e('A', 'oak', 0),
          e('A', 'B', 1),
          e('B', 'park', 0),
          e('B', 'port', 1),
        ],
        initialSwitches: { A: 1, B: 1 },
        solution: { A: 1, B: 0 },
        prompt: 'Step the train to spot the fault on the way to Park. Which fix works?',
        choices: ['Flip A up', 'Flip B up', 'Flip both A and B'],
        correct: 1,
        explanation:
          'Switch A already leads to B, so only switch B needs flipping up to guide the train into Park.',
        hint: 'Press Step twice to watch where the train turns wrong, then change only that junction.',
        retryHints: {
          0: 'Switch A already points into the lower half where Park sits.',
          2: 'Flipping A moves the train away from B into Oak.',
        },
      },
      {
        startId: 'start',
        goalId: 'mill',
        requiredVia: ['mail'],
        nodes: [
          n('start', 'start', 'Start', 30, 88),
          n('A', 'switch', 'A', 88, 88),
          n('mail', 'via', 'Mail', 148, 46),
          n('oak', 'station', 'Oak', 198, 140),
          n('B', 'switch', 'B', 208, 66),
          n('bay', 'station', 'Bay', 316, 32),
          n('C', 'switch', 'C', 256, 106),
          n('mill', 'station', 'Mill', 316, 84),
          n('lake', 'station', 'Lake', 316, 144),
        ],
        edges: [
          e('start', 'A'),
          e('A', 'mail', 0),
          e('A', 'oak', 1, true),
          e('mail', 'B'),
          e('B', 'bay', 0),
          e('B', 'C', 1),
          e('C', 'mill', 0),
          e('C', 'lake', 1),
        ],
        initialSwitches: { A: 0, B: 0, C: 0 },
        solution: { A: 0, B: 1, C: 0 },
        prompt: 'Collect Mail and reach Mill. One switch turns wrong—which fix repairs it?',
        choices: ['Flip A down', 'Flip C down', 'Flip B down'],
        correct: 2,
        explanation:
          'A already visits Mail and C already points to Mill—flipping B down connects Mail through C to Mill.',
        hint: 'Step through A and Mail first to see which junction turns away from C and Mill.',
        retryHints: {
          0: 'Flipping A down sends the train into the blocked rail toward Oak.',
          1: 'Switch C already aims at Mill, but the train turns to Bay before reaching C.',
        },
      },
      {
        startId: 'start',
        goalId: 'hill',
        requiredVia: ['water'],
        nodes: [
          n('start', 'start', 'Start', 30, 88),
          n('A', 'switch', 'A', 88, 88),
          n('water', 'via', 'Water', 150, 44),
          n('C', 'switch', 'C', 174, 134),
          n('B', 'switch', 'B', 218, 62),
          n('bay', 'station', 'Bay', 316, 28),
          n('hill', 'station', 'Hill', 316, 102),
          n('port', 'station', 'Port', 316, 150),
        ],
        edges: [
          e('start', 'A'),
          e('A', 'water', 0),
          e('A', 'C', 1),
          e('water', 'B'),
          e('B', 'bay', 0, true),
          e('B', 'hill', 1),
          e('C', 'hill', 0),
          e('C', 'port', 1),
        ],
        initialSwitches: { A: 1, B: 0, C: 0 },
        solution: { A: 0, B: 1, C: 0 },
        prompt:
          'The train reaches Hill but skips Water! Fixing A hits a barrier. Which pair repairs it?',
        choices: [
          'Flip A up and B down',
          'Flip A up and C down',
          'Flip B down and C down',
        ],
        correct: 0,
        explanation:
          'Flipping A up visits Water, and flipping B down avoids the blocked Bay rail to enter Hill.',
        hint: 'First fix A so the train visits Water, then step again to see what blocks it at B.',
        retryHints: {
          1: 'After visiting Water through A, the train passes through B, not C.',
          2: 'Without flipping A up, the train never visits the Water stop.',
        },
      },
    ],
  ),
];
