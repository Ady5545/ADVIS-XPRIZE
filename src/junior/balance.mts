import type { Lesson, Stage, Step } from './learning.mts';

export type BalanceControl =
  | 'both-weight'
  | 'left-weight'
  | 'right-weight'
  | 'mystery'
  | 'right-dist'
  | 'right-torque';

export interface BeamLoad {
  readonly weight: number;
  readonly dist: number;
  readonly mystery?: boolean;
}

export interface BeamState {
  readonly left: readonly BeamLoad[];
  readonly right: readonly BeamLoad[];
}

export interface BalanceVisual {
  readonly kind: 'balance';
  readonly grade: 1 | 2 | 3 | 4 | 5;
  readonly control: BalanceControl;
  readonly start: BeamState;
  readonly solution: BeamState;
  readonly maxWeight: number;
  readonly showMarks: boolean;
}

export function sideMoment(loads: readonly BeamLoad[]): number {
  let total = 0;
  for (const item of loads) total += item.weight * item.dist;
  return total;
}

export function sideWeight(loads: readonly BeamLoad[]): number {
  let total = 0;
  for (const item of loads) total += item.weight;
  return total;
}

export function beamTilt(state: BeamState): number {
  const diff = sideMoment(state.right) - sideMoment(state.left);
  if (diff === 0) return 0;
  return Math.sign(diff) * Math.min(16, 2 + Math.abs(diff) * 1.2);
}

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

type BalanceStepInput = {
  readonly prompt: string;
  readonly control: BalanceControl;
  readonly start: BeamState;
  readonly solution: BeamState;
  readonly maxWeight?: number;
  readonly showMarks?: boolean;
  readonly choices: readonly [string, string, string];
  readonly correct: 0 | 1 | 2;
  readonly explanation: string;
  readonly hint: string;
  readonly retryHints: Readonly<Record<number, string>>;
};

function makeBalanceLesson(
  grade: Lesson['grade'],
  title: string,
  description: string,
  competency: string,
  teacher: string,
  transfer: string,
  steps: readonly [BalanceStepInput, BalanceStepInput, BalanceStepInput],
): Lesson {
  return {
    id: `balance-${grade}`,
    version: 1,
    world: 'invent',
    grade,
    art: 'balance',
    title,
    description,
    competency,
    teacher,
    transfer,
    steps: steps.map(
      (item, i): Step => ({
        stage: STAGES[i],
        prompt: item.prompt,
        visual: {
          kind: 'balance',
          grade,
          control: item.control,
          start: item.start,
          solution: item.solution,
          maxWeight: item.maxWeight ?? 8,
          showMarks: item.showMarks ?? grade >= 4,
        },
        choices: [...item.choices],
        correct: item.correct,
        explanation: item.explanation,
        hint: item.hint,
        retryHints: item.retryHints,
      }),
    ),
  };
}

const pan = (weight: number): BeamLoad => ({ weight, dist: 2 });
const at = (weight: number, dist: number): BeamLoad => ({ weight, dist });
const mystery = (weight = 0): BeamLoad => ({ weight, dist: 2, mystery: true });

export const BALANCE_LESSONS: Lesson[] = [
  makeBalanceLesson(
    1,
    'Heavy or Light?',
    'Compare weights on equal arms to see which side drops.',
    'Compare weights on equal arms and predict which side goes down or stays level.',
    'Hold a coat-hanger balance level before releasing. Ask learners which side carries more weight before revealing.',
    'Draw an equal-arm seesaw on paper with 4 blocks on the left and 2 on the right, and draw an arrow showing which side drops.',
    [
      {
        prompt: 'Add 2 on the right. Which side drops?',
        control: 'both-weight',
        start: { left: [pan(2)], right: [pan(2)] },
        solution: { left: [pan(2)], right: [pan(4)] },
        choices: ['Left side', 'Right side', 'Stays level'],
        correct: 1,
        explanation: 'Adding 2 makes the right pan hold 4 while the left holds 2, so the heavier right side drops.',
        hint: 'Tap the right + button twice and watch which way the beam tips.',
        retryHints: {
          0: 'Check which pan holds 4 blocks after adding 2 on the right.',
          2: 'The beam stays level only when both pans hold the same weight.',
        },
      },
      {
        prompt: 'Add 1 on the left, take 2 from the right. Which is heavier?',
        control: 'both-weight',
        start: { left: [pan(3)], right: [pan(3)] },
        solution: { left: [pan(4)], right: [pan(1)] },
        choices: ['Left side', 'Right side', 'Both equal'],
        correct: 0,
        explanation: 'Left goes up to 4 and right drops to 1, so the left side is heavier and tips down.',
        hint: 'Adjust both pans as asked and see which pan sinks lower.',
        retryHints: {
          1: 'Right lost 2 blocks and now holds only 1. Compare 4 against 1.',
          2: 'One pan has 4 and the other has 1, so they are not equal.',
        },
      },
      {
        prompt: 'Set both sides to 3. How does the beam sit?',
        control: 'both-weight',
        start: { left: [pan(1)], right: [pan(1)] },
        solution: { left: [pan(3)], right: [pan(3)] },
        choices: ['Left drops', 'Right drops', 'Stays level'],
        correct: 2,
        explanation: 'Equal weights of 3 on equal arms pull the same amount, so the beam sits flat.',
        hint: 'Bring both pans up to 3 and look at the beam angle.',
        retryHints: {
          0: 'Check if either pan has more than 3 blocks.',
          1: 'Both pans carry 3 blocks at the same distance from the centre.',
        },
      },
    ],
  ),
  makeBalanceLesson(
    2,
    'Make It Level',
    'Add or remove weights on equal arms until both sides balance.',
    'Make equal totals on both sides of an equal-arm balance to level the beam.',
    'Keep the beam level before reveal so learners count the difference between the two pans first.',
    'Place 5 coins in one paper cup and add coins to a matching cup until both feel equally heavy.',
    [
      {
        prompt: 'Left has 4, right has 1. Add weights on the right to balance.',
        control: 'right-weight',
        start: { left: [pan(4)], right: [pan(1)] },
        solution: { left: [pan(4)], right: [pan(4)] },
        choices: ['Add 2', 'Add 3', 'Add 4'],
        correct: 1,
        explanation: 'Starting at 1, adding 3 makes 4 on the right to match 4 on the left.',
        hint: 'Tap right + until the beam becomes flat and count how many you added.',
        retryHints: {
          0: 'Adding 2 from 1 reaches 3, which is still lighter than 4.',
          2: 'Adding 4 from 1 gives 5, making the right side too heavy.',
        },
      },
      {
        prompt: 'Left holds 5, right holds 2. How many more balance it?',
        control: 'right-weight',
        start: { left: [pan(5)], right: [pan(2)] },
        solution: { left: [pan(5)], right: [pan(5)] },
        choices: ['3 more', '2 more', '4 more'],
        correct: 0,
        explanation: '2 plus 3 equals 5, giving equal weight on both pans.',
        hint: 'Increase the right weight from 2 until both pans match.',
        retryHints: {
          1: '2 plus 2 gives 4, leaving the left pan heavier at 5.',
          2: '2 plus 4 gives 6, tipping the right pan downward.',
        },
      },
      {
        prompt: 'Left has 6, right has 4. Take weights off the left to balance.',
        control: 'left-weight',
        start: { left: [pan(6)], right: [pan(4)] },
        solution: { left: [pan(4)], right: [pan(4)] },
        choices: ['Take 1 off', 'Take 3 off', 'Take 2 off'],
        correct: 2,
        explanation: 'Taking 2 off 6 leaves 4 on the left, matching 4 on the right.',
        hint: 'Tap left - until the beam turns flat and count how many you removed.',
        retryHints: {
          0: '6 minus 1 leaves 5, so the left side still tips down.',
          1: '6 minus 3 leaves 3, making the left side too light.',
        },
      },
    ],
  ),
  makeBalanceLesson(
    3,
    'Mystery Block',
    'Find the missing weight that keeps a beam balanced.',
    'Find an unknown weight by matching total weights on equal arms.',
    'Cover the unknown block with ? and let learners test values until the beam sits level.',
    'Write a balance riddle on a card with 3 + ? on one side and 8 on the other, then swap with a friend to solve.',
    [
      {
        prompt: '3 and a mystery block balance 7. What is the mystery weight?',
        control: 'mystery',
        start: { left: [pan(3), mystery()], right: [pan(7)] },
        solution: { left: [pan(3), mystery(4)], right: [pan(7)] },
        choices: ['3', '5', '4'],
        correct: 2,
        explanation: '3 plus 4 equals 7, so a mystery weight of 4 levels the beam.',
        hint: 'Adjust the mystery block up from 0 until left and right total 7.',
        retryHints: {
          0: '3 plus 3 is 6, which is lighter than 7.',
          1: '3 plus 5 is 8, which tips the left side down.',
        },
      },
      {
        prompt: '9 balances 4 plus the mystery block. Find the missing weight.',
        control: 'mystery',
        start: { left: [pan(9)], right: [pan(4), mystery()] },
        solution: { left: [pan(9)], right: [pan(4), mystery(5)] },
        maxWeight: 9,
        choices: ['5', '4', '6'],
        correct: 0,
        explanation: '4 plus 5 equals 9, matching the 9 on the left pan.',
        hint: 'Test mystery values on the right side until the total matches 9.',
        retryHints: {
          1: '4 plus 4 makes 8, leaving the left side heavier.',
          2: '4 plus 6 makes 10, making the right side heavier than 9.',
        },
      },
      {
        prompt: 'A mystery block and 3 balance 9. What does the block weigh?',
        control: 'mystery',
        start: { left: [pan(3), mystery()], right: [pan(9)] },
        solution: { left: [pan(3), mystery(6)], right: [pan(9)] },
        maxWeight: 9,
        choices: ['5', '6', '7'],
        correct: 1,
        explanation: '3 plus 6 equals 9, so the hidden block weighs 6.',
        hint: 'Count up from 3 to 9 as you step the mystery block.',
        retryHints: {
          0: '3 plus 5 gives 8, which is 1 short of 9.',
          2: '3 plus 7 gives 10, which is 1 too heavy.',
        },
      },
    ],
  ),
  makeBalanceLesson(
    4,
    'Move Along the Arm',
    'See how moving a weight farther from the centre changes its pull.',
    'Observe how distance from the fulcrum increases turning effect and balances unequal weights.',
    'Remind learners that both weights stay fixed here; only the distance mark changes.',
    'Balance a ruler across a pencil at its middle mark and test placing one eraser near the edge and one near the centre.',
    [
      {
        prompt: 'Both weights are 2. Move the right weight to mark 4. What happens?',
        control: 'right-dist',
        start: { left: [at(2, 2)], right: [at(2, 2)] },
        solution: { left: [at(2, 2)], right: [at(2, 4)] },
        choices: ['Right drops', 'Left drops', 'Stays level'],
        correct: 0,
        explanation: 'Moving 2 out to mark 4 doubles its reach (2 × 4 = 8 vs 2 × 2 = 4), so the right side drops.',
        hint: 'Press Farther to slide the right 2 out to mark 4 and watch the tilt.',
        retryHints: {
          1: 'Both weights are 2, so the side farther from the centre pulls harder.',
          2: 'Even equal weights tip when one sits farther from the fulcrum.',
        },
      },
      {
        prompt: 'Left is 4 at mark 1. Where should 2 sit on the right to balance?',
        control: 'right-dist',
        start: { left: [at(4, 1)], right: [at(2, 1)] },
        solution: { left: [at(4, 1)], right: [at(2, 2)] },
        choices: ['Mark 1', 'Mark 3', 'Mark 2'],
        correct: 2,
        explanation: 'Half the weight needs twice the distance: 2 at mark 2 matches 4 at mark 1.',
        hint: 'Slide the right 2 outward one mark at a time until the beam sits flat.',
        retryHints: {
          0: 'At mark 1, a weight of 2 pulls less than 4 at mark 1.',
          1: 'At mark 3, 2 pulls harder than 4 at mark 1 and tips right.',
        },
      },
      {
        prompt: 'Left is 3 at mark 2. Which mark lets 2 balance it?',
        control: 'right-dist',
        start: { left: [at(3, 2)], right: [at(2, 1)] },
        solution: { left: [at(3, 2)], right: [at(2, 3)] },
        choices: ['Mark 2', 'Mark 3', 'Mark 4'],
        correct: 1,
        explanation: '3 × 2 equals 6 on the left, and 2 × 3 equals 6 on the right.',
        hint: 'Multiply weight by mark on each side until both sides equal 6.',
        retryHints: {
          0: 'At mark 2, 2 × 2 = 4, which is less than 3 × 2 = 6.',
          2: 'At mark 4, 2 × 4 = 8, which beats 3 × 2 = 6.',
        },
      },
    ],
  ),
  makeBalanceLesson(
    5,
    'Torque Lab',
    'Balance weight times distance moments on both sides of the beam.',
    'Use torque (weight × distance) to balance unequal loads and combined weights.',
    'Have learners multiply weight by mark on each side before predicting whether a setup balances.',
    'Sketch a lever beam on grid paper showing two different weight-and-mark pairs that both give a torque of 12.',
    [
      {
        prompt: 'Left torque is 3 × 4 = 12. Set weight 4 on the right. Which mark balances?',
        control: 'right-torque',
        start: { left: [at(3, 4)], right: [at(2, 2)] },
        solution: { left: [at(3, 4)], right: [at(4, 3)] },
        choices: ['Mark 2', 'Mark 4', 'Mark 3'],
        correct: 2,
        explanation: '4 × 3 equals 12, matching the left torque of 3 × 4 = 12.',
        hint: 'Set the right weight to 4, then change its mark until right torque reaches 12.',
        retryHints: {
          0: 'Weight 4 at mark 2 gives 8, which is smaller than 12.',
          1: 'Weight 4 at mark 4 gives 16, which is larger than 12.',
        },
      },
      {
        prompt: 'Left is 4 × 3 = 12. If right sits at mark 2, what weight balances it?',
        control: 'right-torque',
        start: { left: [at(4, 3)], right: [at(2, 2)] },
        solution: { left: [at(4, 3)], right: [at(6, 2)] },
        choices: ['Weight 6', 'Weight 4', 'Weight 5'],
        correct: 0,
        explanation: 'At mark 2, a weight of 6 gives 6 × 2 = 12 to balance 4 × 3 = 12.',
        hint: 'Keep the right block at mark 2 and increase its weight until the beam levels.',
        retryHints: {
          1: '4 × 2 = 8, so the left side at 12 still pulls down.',
          2: '5 × 2 = 10, just short of the 12 on the left.',
        },
      },
      {
        prompt: 'Left is 6 at 2. Right has 2 at 2. Which extra piece balances?',
        control: 'right-torque',
        start: { left: [at(6, 2)], right: [at(2, 2), at(1, 1)] },
        solution: { left: [at(6, 2)], right: [at(2, 2), at(2, 4)] },
        choices: ['2 at mark 3', '2 at mark 4', '3 at mark 2'],
        correct: 1,
        explanation: 'Left is 6 × 2 = 12. Right already has 2 × 2 = 4, and 2 × 4 = 8 brings total torque to 12.',
        hint: 'Left needs 12 and 2 at 2 gives 4. Adjust the extra block to add 8 more torque.',
        retryHints: {
          0: 'Adding 2 × 3 = 6 brings right torque to 4 + 6 = 10, short of 12.',
          2: 'Adding 3 × 2 = 6 brings right torque to 4 + 6 = 10, short of 12.',
        },
      },
    ],
  ),
];
