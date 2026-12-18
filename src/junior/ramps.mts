import type { Lesson, Stage, Step } from './learning.mts';

export type Surface = 'tile' | 'wood' | 'rug';
export type StartPos = 'mid' | 'top';
export type RampSetup = { readonly height: 1 | 2 | 3; readonly surface: Surface; readonly start: StartPos };

export type RampVisual = {
  readonly kind: 'ramps';
  readonly label: string;
  readonly initial: RampSetup;
  readonly solution: RampSetup;
  readonly controls: readonly ('height' | 'surface' | 'start')[];
  readonly startRolled?: boolean;
  readonly target?: readonly [number, number];
  readonly compare?: RampSetup;
  readonly maxBlocks?: number;
  readonly banned?: Surface;
  readonly wall?: number;
};

export const SURFACES: readonly { id: Surface; label: string; factor: number; fill: string; stripe: string }[] = [
  { id: 'tile', label: 'Tile', factor: 3, fill: '#d6f3ff', stripe: '#8bd3f5' },
  { id: 'wood', label: 'Wood', factor: 2, fill: '#f3cb8f', stripe: '#d49a52' },
  { id: 'rug', label: 'Rug', factor: 1, fill: '#f4a8b8', stripe: '#d96b86' },
];

export function rollDistance(s: RampSetup, wall?: number): { dist: number; raw: number; crashed: boolean } {
  const factor = SURFACES.find(x => x.id === s.surface)!.factor;
  const raw = (s.height * factor) / (s.start === 'mid' ? 2 : 1);
  const crashed = wall !== undefined && raw >= wall;
  return { dist: crashed ? wall : raw, raw, crashed };
}

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];
type RampStep = Omit<Step, 'stage' | 'visual'> & { readonly visual: RampVisual };
const top = (height: 1 | 2 | 3, surface: Surface): RampSetup => ({ height, surface, start: 'top' });

function rampLesson(
  grade: Lesson['grade'], title: string, description: string, competency: string, teacher: string, transfer: string,
  steps: readonly [RampStep, RampStep, RampStep],
): Lesson {
  return {
    id: `ramps-${grade}`, version: 1, world: 'invent', grade, art: 'ramp',
    title, description, competency, teacher, transfer,
    steps: steps.map((item, i): Step => ({ ...item, stage: STAGES[i] })),
  };
}

export const RAMP_LESSONS: Lesson[] = [
  rampLesson(1, 'Tall Ramp, Far Roll', 'Test how ramp height changes how far a toy car rolls.',
    'Observe that raising a ramp with more blocks makes a toy car roll farther on the same track.',
    'Keep the wood track flat. Count the stacked blocks with learners before rolling.',
    'Prop a book on 1, 2, then 3 blocks on a table. Mark with tape where a toy car stops each time.', [
      { prompt: 'Roll from 1 block, then add blocks. What happens on a taller ramp?',
        visual: { kind: 'ramps', label: 'Wood track · change blocks', initial: top(1, 'wood'), solution: top(3, 'wood'), controls: ['height'], startRolled: true },
        choices: ['It rolls a shorter way', 'It rolls farther', 'It stops at zero'], correct: 1,
        hint: 'Try 1 block and 3 blocks on wood, then press Roll car.',
        explanation: 'Raising the ramp from 1 block to 3 blocks increases the roll on wood from 2 m to 6 m.' },
      { prompt: 'Set the ramp to 2 blocks on wood and roll the car. Where does it stop?',
        visual: { kind: 'ramps', label: 'Wood track · test 2 blocks', initial: top(1, 'wood'), solution: top(2, 'wood'), controls: ['height'] },
        choices: ['2 m', '6 m', '4 m'], correct: 2,
        hint: 'Add 1 block so 2 blocks hold the ramp, then press Roll car.',
        explanation: 'With 2 blocks on the wood track, the car rolls cleanly to the 4 m mark.' },
      { prompt: 'Which ramp height sends the car the farthest on wood?',
        visual: { kind: 'ramps', label: 'Wood track · compare 1 to 3 blocks', initial: top(1, 'wood'), solution: top(3, 'wood'), controls: ['height'] },
        choices: ['3 blocks', '1 block', '2 blocks'], correct: 0,
        hint: 'Test all three block heights and compare the stopping marks.',
        explanation: 'The tallest ramp (3 blocks) gives the longest roll on wood: 6 m.' },
    ]),
  rampLesson(2, 'Smooth or Fuzzy Track', 'Compare how tile, wood, and rug surfaces slow a rolling car.',
    'Keep ramp height fixed and compare how surface friction changes rolling distance.',
    'Keep the ramp at 2 blocks in every test so only the floor surface changes.',
    'Roll a toy car from the same book ramp onto bare floor, cardboard, and a towel. Compare distances.', [
      { prompt: 'Keep 2 blocks and test all surfaces. Which one lets the car roll farthest?',
        visual: { kind: 'ramps', label: '2 blocks · compare surfaces', initial: top(2, 'rug'), solution: top(2, 'tile'), controls: ['surface'], startRolled: true },
        choices: ['Fuzzy rug', 'Smooth tile', 'Wood plank'], correct: 1,
        hint: 'Tap each surface button, press Roll car, and watch the ruler ticks.',
        explanation: 'Smooth tile rubs the wheels the least, letting the car glide to 6 m from 2 blocks.' },
      { prompt: 'Why does the car stop early at 2 m on the fuzzy rug?',
        visual: { kind: 'ramps', label: '2 blocks · rug friction', initial: top(2, 'wood'), solution: top(2, 'rug'), controls: ['surface'] },
        choices: ['The rug slows the wheels more', 'The ramp got shorter', 'The car got heavier'], correct: 0,
        hint: 'Compare the rug run with smooth tile while keeping 2 blocks.',
        explanation: 'A fuzzy rug adds friction against the wheels, stopping the car at 2 m.' },
      { prompt: 'From 2 blocks, which surface makes the car stop right at 4 m?',
        visual: { kind: 'ramps', label: '2 blocks · find the 4 m track', initial: top(2, 'tile'), solution: top(2, 'wood'), controls: ['surface'] },
        choices: ['Smooth tile', 'Fuzzy rug', 'Wood plank'], correct: 2,
        hint: 'Test each surface from 2 blocks and read where the car stops.',
        explanation: 'Wood gives medium friction, stopping the 2-block car right at 4 m.' },
    ]),
  rampLesson(3, 'Hit the Target Zone', 'Tune ramp height and surface to park inside a target zone.',
    'Combine height and surface choices to hit a target zone without falling short or overshooting.',
    'Ask learners to predict whether a setup will land short, inside, or past the green zone before rolling.',
    'Tape a 20 cm target box on the floor and tune ramp height or floor mat until your car stops inside.', [
      { prompt: 'Which change puts the car in the 5–7 m target zone?',
        visual: { kind: 'ramps', label: 'Target zone: 5–7 m', initial: top(2, 'wood'), solution: top(3, 'wood'), controls: ['height'], target: [5, 7], startRolled: true },
        choices: ['Lower to 1 block on wood', 'Raise to 3 blocks on wood', 'Keep 2 blocks on wood'], correct: 1,
        hint: '2 blocks on wood stops at 4 m—just short. Try changing the height.',
        explanation: 'Raising to 3 blocks on wood brings the roll from 4 m to 6 m, inside 5–7 m.' },
      { prompt: 'Land the car inside the far 8–10 m zone. Which build hits it?',
        visual: { kind: 'ramps', label: 'Target zone: 8–10 m', initial: top(2, 'wood'), solution: top(3, 'tile'), controls: ['height', 'surface'], target: [8, 10] },
        choices: ['3 blocks on tile', '3 blocks on wood', '2 blocks on tile'], correct: 0,
        hint: 'Test tall blocks with the smoothest surface to reach past 7 m.',
        explanation: '3 blocks on smooth tile reaches 9 m, landing inside the 8–10 m zone.' },
      { prompt: 'Park right on the close 1 m spot. Which setup stops at 1 m?',
        visual: { kind: 'ramps', label: 'Target spot: 1 m', initial: top(2, 'tile'), solution: top(1, 'rug'), controls: ['height', 'surface'], target: [1, 1] },
        choices: ['2 blocks on tile', '3 blocks on wood', '1 block on rug'], correct: 2,
        hint: 'Try lower blocks and rougher tracks to keep the roll as short as possible.',
        explanation: '1 block on the fuzzy rug stops the car right on the 1 m spot.' },
    ]),
  rampLesson(4, 'Make It a Fair Test', 'Spot unfair tests and change only one thing at a time.',
    'Keep every variable constant except the one being tested to compare two ramps fairly.',
    'Compare Lane A and Lane B aloud. Ask which single difference is being tested before rolling.',
    'Draw two ramps side by side for testing Rug vs Tile fairly. Label equal blocks and start marks.', [
      { prompt: 'Lane A has 2 blocks on wood. Lane B has 3 on a rug. Why is this surface test unfair?',
        visual: { kind: 'ramps', label: 'Fair test check · Lane A vs Lane B', initial: top(3, 'rug'), solution: top(2, 'rug'), compare: top(2, 'wood'), controls: ['height', 'surface'], startRolled: true },
        choices: ['Both height and surface changed', 'The lanes are stacked', 'Both cars started at top'], correct: 0,
        hint: 'Count how many things differ between Lane A and Lane B.',
        explanation: 'Changing both blocks (2 vs 3) and surface (Wood vs Rug) mixes two causes. Keep 2 blocks on both lanes.' },
      { prompt: 'Lane A is 2 blocks, Tile, Top start. Make Lane B a fair test for Wood.',
        visual: { kind: 'ramps', label: 'Test surface fairly · match A except surface', initial: { height: 1, surface: 'rug', start: 'mid' }, solution: top(2, 'wood'), compare: top(2, 'tile'), controls: ['height', 'surface', 'start'] },
        choices: ['3 blocks, Wood, Top', '1 block, Wood, Mid', '2 blocks, Wood, Top'], correct: 2,
        hint: 'Match Lane A’s blocks and start mark, and change only the surface to Wood.',
        explanation: 'Keeping 2 blocks and Top start while changing only Tile to Wood tests surface fairly (6 m vs 4 m).' },
      { prompt: 'Lane A uses 2 blocks, Wood, Top start. Set Lane B to fairly test Mid start.',
        visual: { kind: 'ramps', label: 'Test start mark fairly · match A except start', initial: { height: 3, surface: 'tile', start: 'mid' }, solution: { height: 2, surface: 'wood', start: 'mid' }, compare: top(2, 'wood'), controls: ['height', 'surface', 'start'] },
        choices: ['2 blocks, Rug, Mid', '2 blocks, Wood, Mid', '3 blocks, Wood, Mid'], correct: 1,
        hint: 'Keep blocks and surface the same as Lane A so only the release point changes.',
        explanation: 'Matching 2 blocks and Wood while moving only the start to Mid gives a fair test (4 m vs 2 m).' },
    ]),
  rampLesson(5, 'Engineering Constraints', 'Meet target distances under block limits, surface bans, and barriers.',
    'Design a valid ramp configuration that lands in the target zone while obeying real constraints.',
    'Point out the constraint in the header first. Let learners test runs that fall short or hit the bumper.',
    'Sketch a ramp challenge with a 2-book limit and a cup barrier at 50 cm, then draw a winning setup.', [
      { prompt: 'You only have 2 blocks. Reach the 5–7 m zone without adding a third block.',
        visual: { kind: 'ramps', label: 'Target 5–7 m · Max 2 blocks', initial: top(2, 'wood'), solution: top(2, 'tile'), controls: ['height', 'surface'], target: [5, 7], maxBlocks: 2, startRolled: true },
        choices: ['Use 3 blocks on wood', 'Use 2 blocks on tile', 'Use 2 blocks on rug'], correct: 1,
        hint: 'With blocks capped at 2, test which track surface carries the car farther.',
        explanation: 'When blocks are capped at 2, switching to smooth tile brings the roll to 6 m inside 5–7 m.' },
      { prompt: 'Stop on 4 m using at most 2 blocks, without hitting the red bumper at 5 m.',
        visual: { kind: 'ramps', label: 'Target 4 m · Max 2 blocks · Bumper at 5 m', initial: top(1, 'wood'), solution: top(2, 'wood'), controls: ['height', 'surface'], target: [4, 4], maxBlocks: 2, wall: 5 },
        choices: ['2 blocks on wood', '2 blocks on tile', '1 block on tile'], correct: 0,
        hint: 'Watch the bumper at 5 m and test 1-block and 2-block runs.',
        explanation: '2 blocks on wood rolls cleanly to 4 m, whereas 2 blocks on tile overshoots into the 5 m bumper.' },
      { prompt: 'Tile is out of stock (Wood or Rug only). Which setup reaches 5–7 m?',
        visual: { kind: 'ramps', label: 'Target 5–7 m · No Tile', initial: top(2, 'rug'), solution: top(3, 'wood'), controls: ['height', 'surface'], target: [5, 7], banned: 'tile' },
        choices: ['3 blocks on rug', '2 blocks on wood', '3 blocks on wood'], correct: 2,
        hint: 'With tile unavailable, test taller block stacks on wood and rug.',
        explanation: 'Without tile, 3 blocks on wood is needed to reach 6 m inside the 5–7 m zone.' },
    ]),
];
