import type { Lesson, Stage, Step } from './learning.mts';

export type PlaceUnit = 'thousands' | 'hundreds' | 'tens' | 'ones' | 'tenths';

export type PlaceCounts = Partial<Record<PlaceUnit, number>>;

export type PlaceVisual = {
  kind: 'place';
  columns: readonly PlaceUnit[];
  focus: PlaceUnit;
  start: PlaceCounts;
  target: PlaceCounts;
  equation: string;
};

export const PLACE_ORDER: readonly PlaceUnit[] = ['thousands', 'hundreds', 'tens', 'ones', 'tenths'];

export const PLACE_META: Record<PlaceUnit, { short: string; name: string; singular: string; plural: string }> = {
  thousands: { short: 'Th', name: 'Thousands', singular: 'thousand', plural: 'thousands' },
  hundreds: { short: 'H', name: 'Hundreds', singular: 'hundred', plural: 'hundreds' },
  tens: { short: 'T', name: 'Tens', singular: 'ten', plural: 'tens' },
  ones: { short: 'O', name: 'Ones', singular: 'one', plural: 'ones' },
  tenths: { short: '.t', name: 'Tenths', singular: 'tenth', plural: 'tenths' },
};

export function formatPlaceCounts(columns: readonly PlaceUnit[], counts: PlaceCounts): string {
  return columns
    .map(unit => {
      const n = counts[unit] ?? 0;
      const meta = PLACE_META[unit];
      return n + ' ' + (n === 1 ? meta.singular : meta.plural);
    })
    .join(', ');
}

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

type StepDraft = {
  prompt: string;
  visual: PlaceVisual;
  choices: readonly string[];
  correct: number;
  explanation: string;
  hint: string;
  retryHints: Readonly<Record<number, string>>;
};

function makeLesson(
  grade: Lesson['grade'],
  title: string,
  description: string,
  competency: string,
  teacher: string,
  transfer: string,
  drafts: readonly [StepDraft, StepDraft, StepDraft],
): Lesson {
  return {
    id: 'place-' + grade,
    version: 1,
    world: 'maths',
    grade,
    title,
    description,
    competency,
    art: 'abacus',
    teacher,
    transfer,
    steps: drafts.map((draft, index): Step => ({
      stage: STAGES[index],
      prompt: draft.prompt,
      visual: draft.visual,
      choices: draft.choices,
      correct: draft.correct,
      explanation: draft.explanation,
      hint: draft.hint,
      retryHints: draft.retryHints,
    })),
  };
}

export const PLACE_LESSONS: Lesson[] = [
  makeLesson(
    1,
    'Making Ten',
    'Bundle ten ones into one ten and build teen numbers.',
    'Compose and decompose numbers 10 to 19 as one ten and some ones.',
    'Use bundles of 10 sticks alongside loose sticks. Show that 10 ones and 1 ten hold the exact same amount.',
    'Count out 15 dried beans or buttons. Group 10 together, then tell a friend how many tens and extra ones you have.',
    [
      {
        prompt: 'You have 12 ones. Bundle 10 ones into 1 ten. What makes 12?',
        visual: {
          kind: 'place',
          columns: ['tens', 'ones'],
          focus: 'ones',
          start: { tens: 0, ones: 12 },
          target: { tens: 1, ones: 2 },
          equation: '12 ones = 1 ten and 2 ones',
        },
        choices: ['1 ten and 2 ones', '2 tens and 1 one', '10 tens and 2 ones'],
        correct: 0,
        explanation: '10 ones bundle into 1 ten-rod with 2 loose ones left, so 12 is 1 ten and 2 ones.',
        hint: 'Select Ones and bundle 10 ones into 1 ten-rod. See what stays in Ones.',
        retryHints: {
          1: '2 tens and 1 one makes 21, not 12. Count how many tens you bundled.',
          2: '10 tens would be 100. Bundling 10 ones makes just 1 ten.',
        },
      },
      {
        prompt: 'There are 8 ones on the mat. How many more ones do you need to make 1 ten?',
        visual: {
          kind: 'place',
          columns: ['tens', 'ones'],
          focus: 'ones',
          start: { tens: 0, ones: 8 },
          target: { tens: 1, ones: 0 },
          equation: '8 ones + 2 ones = 10 ones = 1 ten',
        },
        choices: ['1 one', '3 ones', '2 ones'],
        correct: 2,
        explanation: '8 ones plus 2 more ones reaches 10 ones, which bundles cleanly into 1 ten.',
        hint: 'Add ones until you reach 10 ones and can bundle them into 1 ten.',
        retryHints: {
          0: '8 ones plus 1 one makes 9 ones—still short of 1 ten.',
          1: '8 ones plus 3 ones makes 11 ones—one too many for an exact ten.',
        },
      },
      {
        prompt: 'Start with 1 ten and 4 ones. Split the ten into ones. How many ones is that altogether?',
        visual: {
          kind: 'place',
          columns: ['tens', 'ones'],
          focus: 'tens',
          start: { tens: 1, ones: 4 },
          target: { tens: 0, ones: 14 },
          equation: '1 ten and 4 ones = 10 + 4 = 14 ones',
        },
        choices: ['5 ones', '14 ones', '41 ones'],
        correct: 1,
        explanation: '1 ten equals 10 ones. With 4 more ones, 10 + 4 makes 14 ones altogether.',
        hint: 'Select Tens and split 1 ten into 10 ones, then count all the ones.',
        retryHints: {
          0: '1 ten is 10 ones, not 1 one. Add 10 ones and 4 ones.',
          2: '41 has 4 tens and 1 one. Here we have 1 ten and 4 ones.',
        },
      },
    ],
  ),

  makeLesson(
    2,
    'Tens & Ones',
    'Add, bundle, and trade between tens and ones.',
    'Understand two-digit numbers as tens and ones, including regrouping across ten.',
    'Ask learners why 42 must trade 1 ten for 10 ones before removing 5 ones, rather than subtracting 2 from 5.',
    'Draw a two-digit number below 50 using tens lines and ones dots, then add 2 tens and draw the new picture.',
    [
      {
        prompt: 'The mat shows 3 tens and 6 ones. Add 2 more tens. What number do you get?',
        visual: {
          kind: 'place',
          columns: ['tens', 'ones'],
          focus: 'tens',
          start: { tens: 3, ones: 6 },
          target: { tens: 5, ones: 6 },
          equation: '36 + 20 = 56 (5 tens and 6 ones)',
        },
        choices: ['38', '56', '65'],
        correct: 1,
        explanation: '3 tens plus 2 tens makes 5 tens. Keeping 6 ones gives 56.',
        hint: 'Select Tens and add 2 ten-rods while keeping the 6 ones unchanged.',
        retryHints: {
          0: 'Adding 2 ones gives 38, but the task adds 2 tens.',
          2: '65 has 6 tens and 5 ones. Check which column holds 5 and which holds 6.',
        },
      },
      {
        prompt: 'You have 2 tens and 13 ones. Bundle 10 ones into 1 ten. How many tens and ones now?',
        visual: {
          kind: 'place',
          columns: ['tens', 'ones'],
          focus: 'ones',
          start: { tens: 2, ones: 13 },
          target: { tens: 3, ones: 3 },
          equation: '2 tens + 13 ones = 3 tens and 3 ones (33)',
        },
        choices: ['3 tens and 3 ones', '2 tens and 3 ones', '1 ten and 3 ones'],
        correct: 0,
        explanation: '10 of the 13 ones trade for 1 ten, leaving 3 ones. 2 tens + 1 ten makes 3 tens and 3 ones.',
        hint: 'Select Ones and bundle 10 ones into 1 ten, then count both columns.',
        retryHints: {
          1: 'Remember to include the new ten you made from 10 ones.',
          2: 'You already started with 2 tens before bundling 10 ones.',
        },
      },
      {
        prompt: 'Start with 4 tens and 2 ones. Split 1 ten to take away 5 ones. What is left?',
        visual: {
          kind: 'place',
          columns: ['tens', 'ones'],
          focus: 'tens',
          start: { tens: 4, ones: 2 },
          target: { tens: 3, ones: 7 },
          equation: '42 − 5 = 3 tens and 7 ones (37)',
        },
        choices: ['4 tens and 7 ones', '3 tens and 3 ones', '3 tens and 7 ones'],
        correct: 2,
        explanation: 'Splitting 1 ten gives 3 tens and 12 ones. Removing 5 ones leaves 3 tens and 7 ones.',
        hint: 'Select Tens to split 1 ten into 10 ones, then select Ones and take away 5 ones.',
        retryHints: {
          0: 'After splitting 1 ten into 10 ones, only 3 tens remain, not 4.',
          1: '12 ones minus 5 ones leaves more than 3 ones. Check the Ones column.',
        },
      },
    ],
  ),

  makeLesson(
    3,
    'Hundreds & Regrouping',
    'Trade ten tens for one hundred and use zero placeholders.',
    'Represent three-digit numbers and regroup between hundreds and tens.',
    'Have learners point out the zero placeholder in 205 and 304 before regrouping so empty columns are never skipped.',
    'Draw a Hundreds–Tens–Ones chart for 204, cross out 1 hundred to draw 10 tens, and show 204 − 30.',
    [
      {
        prompt: 'There are 1 hundred, 12 tens, and 4 ones. Bundle 10 tens into 1 hundred. What number is shown?',
        visual: {
          kind: 'place',
          columns: ['hundreds', 'tens', 'ones'],
          focus: 'tens',
          start: { hundreds: 1, tens: 12, ones: 4 },
          target: { hundreds: 2, tens: 2, ones: 4 },
          equation: '1 hundred + 12 tens + 4 ones = 224',
        },
        choices: ['124', '224', '204'],
        correct: 1,
        explanation: '10 tens bundle into 1 hundred, leaving 2 tens. Altogether: 2 hundreds, 2 tens, 4 ones = 224.',
        hint: 'Select Tens and bundle 10 tens into 1 hundred-flat, then read all three places.',
        retryHints: {
          0: '12 tens is more than 1 hundred. Bundle 10 tens into Hundreds first.',
          2: 'After bundling 10 tens from 12 tens, 2 tens still stay in the Tens place.',
        },
      },
      {
        prompt: 'Start with 2 hundreds, 0 tens, and 5 ones. Add 1 hundred and 3 tens. What number do you make?',
        visual: {
          kind: 'place',
          columns: ['hundreds', 'tens', 'ones'],
          focus: 'hundreds',
          start: { hundreds: 2, tens: 0, ones: 5 },
          target: { hundreds: 3, tens: 3, ones: 5 },
          equation: '205 + 130 = 335',
        },
        choices: ['335', '308', '235'],
        correct: 0,
        explanation: 'Adding 1 hundred to 2 hundreds makes 3 hundreds, and adding 3 tens fills the Tens place: 335.',
        hint: 'Add 1 hundred in Hundreds and 3 tens in Tens. Watch the empty Tens column fill.',
        retryHints: {
          1: '3 tens belong in the Tens column, not the Ones column.',
          2: 'Check Hundreds: 2 hundreds plus 1 more hundred makes 3 hundreds.',
        },
      },
      {
        prompt: 'Start with 3 hundreds, 0 tens, and 4 ones. Split 1 hundred into 10 tens and take away 2 tens. What remains?',
        visual: {
          kind: 'place',
          columns: ['hundreds', 'tens', 'ones'],
          focus: 'hundreds',
          start: { hundreds: 3, tens: 0, ones: 4 },
          target: { hundreds: 2, tens: 8, ones: 4 },
          equation: '304 − 20 = 284',
        },
        choices: ['384', '202', '284'],
        correct: 2,
        explanation: '304 regroups into 2 hundreds, 10 tens, and 4 ones. Taking 2 tens leaves 2 hundreds, 8 tens, 4 ones = 284.',
        hint: 'Select Hundreds to split 1 hundred into 10 tens, then select Tens and remove 2 tens.',
        retryHints: {
          0: 'Splitting 1 hundred into 10 tens leaves 2 hundreds, not 3.',
          1: 'Remove 2 tens from the Tens column, not 2 ones from Ones.',
        },
      },
    ],
  ),

  makeLesson(
    4,
    'Thousands',
    'Exchange ten hundreds for one thousand across four places.',
    'Read, build, and regroup four-digit numbers using thousands, hundreds, tens, and ones.',
    'Connect 10 hundred-flats stacked together to 1 thousand-cube. Emphasize zero as a placeholder in four-digit numbers.',
    'Pick a four-digit page or house number with a zero in it, and write how many thousands, hundreds, tens, and ones it has.',
    [
      {
        prompt: 'There are 1 thousand, 13 hundreds, 2 tens, and 0 ones. Bundle 10 hundreds into 1 thousand. What number is this?',
        visual: {
          kind: 'place',
          columns: ['thousands', 'hundreds', 'tens', 'ones'],
          focus: 'hundreds',
          start: { thousands: 1, hundreds: 13, tens: 2, ones: 0 },
          target: { thousands: 2, hundreds: 3, tens: 2, ones: 0 },
          equation: '1 thousand + 13 hundreds + 2 tens = 2320',
        },
        choices: ['1320', '2320', '2302'],
        correct: 1,
        explanation: '10 hundreds trade for 1 thousand, leaving 3 hundreds. Reading all four columns gives 2320.',
        hint: 'Select Hundreds and bundle 10 hundreds into 1 thousand-cube, then read all four columns.',
        retryHints: {
          0: '13 hundreds holds an extra thousand. Bundle 10 hundreds into Thousands first.',
          2: 'Check Tens and Ones: 2 is in Tens and 0 is in Ones.',
        },
      },
      {
        prompt: 'The mat shows 2 thousands, 0 hundreds, 4 tens, and 7 ones. Add 1 thousand and 6 hundreds. What number do you get?',
        visual: {
          kind: 'place',
          columns: ['thousands', 'hundreds', 'tens', 'ones'],
          focus: 'thousands',
          start: { thousands: 2, hundreds: 0, tens: 4, ones: 7 },
          target: { thousands: 3, hundreds: 6, tens: 4, ones: 7 },
          equation: '2047 + 1600 = 3647',
        },
        choices: ['3647', '3047', '2647'],
        correct: 0,
        explanation: '2 thousands + 1 thousand = 3 thousands, and 0 hundreds + 6 hundreds = 6 hundreds. With 4 tens and 7 ones, that is 3647.',
        hint: 'Add 1 thousand in Thousands and 6 hundreds in Hundreds while keeping Tens and Ones the same.',
        retryHints: {
          1: 'Do not keep Hundreds at zero after adding 6 hundred-flats.',
          2: 'Add 1 thousand to the 2 thousands you started with.',
        },
      },
      {
        prompt: 'Start with 4 thousands, 0 hundreds, 5 tens, and 2 ones. Split 1 thousand into 10 hundreds and take away 3 hundreds. What is left?',
        visual: {
          kind: 'place',
          columns: ['thousands', 'hundreds', 'tens', 'ones'],
          focus: 'thousands',
          start: { thousands: 4, hundreds: 0, tens: 5, ones: 2 },
          target: { thousands: 3, hundreds: 7, tens: 5, ones: 2 },
          equation: '4052 − 300 = 3752',
        },
        choices: ['4752', '3352', '3752'],
        correct: 2,
        explanation: '4052 regroups to 3 thousands, 10 hundreds, 5 tens, 2 ones. Taking 3 hundreds leaves 3752.',
        hint: 'Select Thousands to split 1 thousand into 10 hundreds, then select Hundreds and remove 3 hundreds.',
        retryHints: {
          0: 'When 1 thousand splits into 10 hundreds, 3 thousands remain, not 4.',
          1: '10 hundreds minus 3 hundreds leaves 7 hundreds, not 3 hundreds.',
        },
      },
    ],
  ),

  makeLesson(
    5,
    'Decimal Tenths',
    'Exchange ten tenths for one whole across the decimal point.',
    'Connect tenths (0.1) to ones using base-ten regrouping across the decimal point.',
    'Use a strip cut into 10 equal tenths to show that 10 tenths match 1 whole strip before reading the decimal point.',
    'Fold a paper strip into 10 equal parts, shade 1 whole strip and 4 tenths of a second strip, and label the decimal 1.4.',
    [
      {
        prompt: 'You have 1 one and 12 tenths. Bundle 10 tenths into 1 whole one. What decimal number is shown?',
        visual: {
          kind: 'place',
          columns: ['ones', 'tenths'],
          focus: 'tenths',
          start: { ones: 1, tenths: 12 },
          target: { ones: 2, tenths: 2 },
          equation: '1 one + 12 tenths = 2 ones and 2 tenths = 2.2',
        },
        choices: ['1.12', '2.2', '2.02'],
        correct: 1,
        explanation: '10 tenths equal 1 whole one, leaving 2 tenths. Together with 1 one, that makes 2 ones and 2 tenths = 2.2.',
        hint: 'Select Tenths and bundle 10 tenths into 1 whole one, then read ones and tenths.',
        retryHints: {
          0: '12 tenths is greater than 1 whole. Bundle 10 tenths into Ones first.',
          2: '2 tenths sit right after the decimal point as .2, not .02.',
        },
      },
      {
        prompt: 'Start with 2 ones and 6 tenths. Add 7 more tenths and bundle 10 tenths. What do you get?',
        visual: {
          kind: 'place',
          columns: ['ones', 'tenths'],
          focus: 'tenths',
          start: { ones: 2, tenths: 6 },
          target: { ones: 3, tenths: 3 },
          equation: '2.6 + 0.7 = 2 ones + 13 tenths = 3.3',
        },
        choices: ['3.3', '2.13', '3.1'],
        correct: 0,
        explanation: '6 tenths + 7 tenths = 13 tenths. Bundling 10 tenths adds 1 one to make 3 ones and 3 tenths = 3.3.',
        hint: 'Add 7 tenths in Tenths to make 13 tenths, then bundle 10 tenths into 1 whole one.',
        retryHints: {
          1: '13 tenths makes 1 whole one and 3 tenths—do not leave 13 in the tenths place.',
          2: '6 tenths + 7 tenths = 13 tenths, which leaves 3 tenths after bundling 10.',
        },
      },
      {
        prompt: 'Start with 3 ones and 2 tenths. Split 1 one into 10 tenths and take away 5 tenths. What remains?',
        visual: {
          kind: 'place',
          columns: ['ones', 'tenths'],
          focus: 'ones',
          start: { ones: 3, tenths: 2 },
          target: { ones: 2, tenths: 7 },
          equation: '3.2 − 0.5 = 2 ones and 7 tenths = 2.7',
        },
        choices: ['3.7', '2.3', '2.7'],
        correct: 2,
        explanation: '3.2 regroups into 2 ones and 12 tenths. Taking 5 tenths leaves 2 ones and 7 tenths = 2.7.',
        hint: 'Select Ones to split 1 one into 10 tenths, then select Tenths and remove 5 tenths.',
        retryHints: {
          0: 'After splitting 1 whole into 10 tenths, 2 ones remain, not 3.',
          1: '12 tenths minus 5 tenths leaves 7 tenths, not 3 tenths.',
        },
      },
    ],
  ),
];
