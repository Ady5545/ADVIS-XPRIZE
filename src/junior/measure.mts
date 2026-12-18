import type { Lesson, Stage, Step } from './learning.mts';

export type MeasureObjectKind =
  | 'pencil'
  | 'crayon'
  | 'spoon'
  | 'toothbrush'
  | 'leaf'
  | 'ribbon'
  | 'comb'
  | 'paintbrush'
  | 'carrot'
  | 'marker'
  | 'glue'
  | 'scissors'
  | 'key'
  | 'wrench'
  | 'rope'
  | 'bench'
  | 'feather';

export type MeasureObject = {
  kind: MeasureObjectKind;
  label: string;
  length: number;
};

export type MeasureVisual =
  | {
      kind: 'measure';
      mode: 'compare';
      top: MeasureObject;
      bottom: MeasureObject;
    }
  | {
      kind: 'measure';
      mode: 'blocks';
      object: MeasureObject;
      maxBlocks: number;
    }
  | {
      kind: 'measure';
      mode: 'cm';
      object: MeasureObject;
      rulerMax: number;
    }
  | {
      kind: 'measure';
      mode: 'offset';
      object: MeasureObject;
      startCm: number;
      rulerMax: number;
    }
  | {
      kind: 'measure';
      mode: 'convert';
      object: MeasureObject;
      givenLabel: string;
      scale: 'm-cm' | 'cm-mm';
      targetUnit: 'cm' | 'm-cm' | 'mm';
    };

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

type StepDraft = {
  prompt: string;
  visual: MeasureVisual;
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
    id: 'measure-' + grade,
    version: 1,
    world: 'maths',
    grade,
    title,
    description,
    competency,
    art: 'ruler',
    teacher,
    transfer,
    steps: drafts.map((item, index): Step => ({
      stage: STAGES[index],
      prompt: item.prompt,
      visual: item.visual,
      choices: item.choices,
      correct: item.correct,
      explanation: item.explanation,
      hint: item.hint,
      retryHints: item.retryHints,
    })),
  };
}

export const MEASURE_LESSONS: Lesson[] = [
  makeLesson(
    1,
    'Longer or shorter?',
    'Line up everyday objects to compare length.',
    'Compare lengths of two objects by lining up their starting ends.',
    'Place two pencils or sticks side by side on a table edge. Show why both ends must line up at the start before deciding which is longer.',
    'Line up a spoon and a toothbrush at the edge of a table. Which one reaches further?',
    [
      {
        prompt: 'Both objects start at the Start line. Which object is longer?',
        visual: {
          kind: 'measure',
          mode: 'compare',
          top: { kind: 'crayon', label: 'Crayon', length: 5 },
          bottom: { kind: 'pencil', label: 'Pencil', length: 8 },
        },
        choices: ['Crayon', 'Pencil', 'Same length'],
        correct: 1,
        explanation: 'Both start at the same line. The pencil stretches further past the crayon, so the pencil is longer.',
        hint: 'Slide the guide from the Start line until one object ends. Look at which object keeps going.',
        retryHints: {
          0: 'Check the far right ends. The crayon stops earlier than the pencil.',
          2: 'Follow both objects to their right ends. Do they stop at the same spot?',
        },
      },
      {
        prompt: 'Which object is shorter?',
        visual: {
          kind: 'measure',
          mode: 'compare',
          top: { kind: 'toothbrush', label: 'Toothbrush', length: 5 },
          bottom: { kind: 'spoon', label: 'Spoon', length: 8 },
        },
        choices: ['Toothbrush', 'Spoon', 'Same length'],
        correct: 0,
        explanation: 'The toothbrush ends earlier than the spoon when both begin at Start, so the toothbrush is shorter.',
        hint: 'Look for the object whose right tip stops first as you move away from Start.',
        retryHints: {
          1: 'The spoon reaches further to the right, so it is the longer one.',
          2: 'Look at the right ends of both objects. One stops well before the other.',
        },
      },
      {
        prompt: 'How do the leaf and the ribbon compare?',
        visual: {
          kind: 'measure',
          mode: 'compare',
          top: { kind: 'leaf', label: 'Leaf', length: 6 },
          bottom: { kind: 'ribbon', label: 'Ribbon', length: 6 },
        },
        choices: ['Leaf is longer', 'Ribbon is longer', 'Same length'],
        correct: 2,
        explanation: 'Both begin at the Start line and both reach the exact same spot, so they are the same length.',
        hint: 'Move the guide to the tip of the leaf and check where the ribbon ends.',
        retryHints: {
          0: 'Line up the guide with the tip of the leaf. Does it really go past the ribbon?',
          1: 'Check the right tip of the ribbon against the leaf. Does either stick out further?',
        },
      },
    ],
  ),

  makeLesson(
    2,
    'Measure with blocks',
    'Line up equal blocks from end to end.',
    'Measure length by placing equal unit blocks end to end without gaps or overlaps.',
    'Give learners paperclips or linking cubes. Show how leaving gaps or starting away from the edge changes the count.',
    'Line up paperclips or bottle caps end to end along one shoe. Count how many units long it is.',
    [
      {
        prompt: 'How many unit blocks long is the comb?',
        visual: {
          kind: 'measure',
          mode: 'blocks',
          object: { kind: 'comb', label: 'Comb', length: 4 },
          maxBlocks: 10,
        },
        choices: ['3 blocks', '5 blocks', '4 blocks'],
        correct: 2,
        explanation: 'Four equal unit blocks fit end to end from the left edge of the comb to its right edge.',
        hint: 'Add unit blocks one by one from the left edge until they reach the right end of the comb.',
        retryHints: {
          0: 'Three blocks stop before the comb finishes. Place one more block.',
          1: 'Five blocks go past the right end of the comb. Check where the comb stops.',
        },
      },
      {
        prompt: 'Measure the paintbrush with unit blocks. How long is it?',
        visual: {
          kind: 'measure',
          mode: 'blocks',
          object: { kind: 'paintbrush', label: 'Paintbrush', length: 7 },
          maxBlocks: 10,
        },
        choices: ['7 blocks', '6 blocks', '8 blocks'],
        correct: 0,
        explanation: 'Seven blocks placed side by side with no gaps match the full length of the paintbrush.',
        hint: 'Fill the track from left to right and stop right at the tip of the bristles.',
        retryHints: {
          1: 'Six blocks leave the tip of the brush uncovered. Count up to the tip.',
          2: 'Eight blocks stick out past the bristles. Try one fewer block.',
        },
      },
      {
        prompt: 'How many unit blocks match the carrot from tip to top?',
        visual: {
          kind: 'measure',
          mode: 'blocks',
          object: { kind: 'carrot', label: 'Carrot', length: 5 },
          maxBlocks: 10,
        },
        choices: ['4 blocks', '5 blocks', '6 blocks'],
        correct: 1,
        explanation: 'Five equal unit blocks stretch cleanly from the carrot tip to the leafy end.',
        hint: 'Place blocks along the track and count each one until you reach the far right edge.',
        retryHints: {
          0: 'Four blocks fall one space short of the carrot end.',
          2: 'Six blocks reach beyond the carrot. Count only the spaces under the carrot.',
        },
      },
    ],
  ),

  makeLesson(
    3,
    'Centimetre ruler',
    'Measure real objects in centimetres from zero.',
    'Read object lengths accurately in centimetres starting from the 0 mark on a ruler.',
    'Ask learners to point to the 0 mark—not the edge of the ruler—before reading the centimetre number at the object tip.',
    'Use a school ruler to measure a glue stick or eraser starting from 0 cm. Say the length in centimetres.',
    [
      {
        prompt: 'The marker starts at 0 cm. How many centimetres long is it?',
        visual: {
          kind: 'measure',
          mode: 'cm',
          object: { kind: 'marker', label: 'Marker', length: 7 },
          rulerMax: 15,
        },
        choices: ['6 cm', '7 cm', '8 cm'],
        correct: 1,
        explanation: 'Because the left end is at 0 cm, the tip at the 7 mark tells us the marker is 7 cm long.',
        hint: 'Move the ruler marker until its line meets the right tip of the marker, then read the number below.',
        retryHints: {
          0: 'Look just past 6 cm—the tip reaches one more whole centimetre.',
          2: 'Check closely: the tip stops before the 8 cm mark.',
        },
      },
      {
        prompt: 'Read the ruler from 0 cm. What is the length of the glue stick?',
        visual: {
          kind: 'measure',
          mode: 'cm',
          object: { kind: 'glue', label: 'Glue stick', length: 11 },
          rulerMax: 15,
        },
        choices: ['10 cm', '12 cm', '11 cm'],
        correct: 2,
        explanation: 'Starting at 0 cm, the right end of the glue stick lines up with 11 cm.',
        hint: 'Slide the pointer past 10 cm to line up with the right cap of the glue stick.',
        retryHints: {
          0: 'The glue stick extends one centimetre past 10 cm.',
          1: 'The glue stick ends before 12 cm. Check the mark right under its edge.',
        },
      },
      {
        prompt: 'How long are the scissors in centimetres?',
        visual: {
          kind: 'measure',
          mode: 'cm',
          object: { kind: 'scissors', label: 'Scissors', length: 9 },
          rulerMax: 15,
        },
        choices: ['9 cm', '8 cm', '10 cm'],
        correct: 0,
        explanation: 'The handles start at 0 cm and the blade tip reaches 9 cm, so the scissors are 9 cm long.',
        hint: 'Follow the point of the scissors straight down to the numbered tick on the ruler.',
        retryHints: {
          1: 'The blade tip reaches one mark further than 8 cm.',
          2: 'The tip stops one mark before 10 cm. Read the number directly below the tip.',
        },
      },
    ],
  ),

  makeLesson(
    4,
    'Broken ruler challenge',
    'Find true length when an object does not start at zero.',
    'Calculate length from a non-zero starting mark by counting 1 cm intervals or subtracting start from end.',
    'Cover the 0–3 cm end of a ruler with paper. Discuss why reading only the right mark overcounts, and check by counting jumps or subtracting.',
    'Place a crayon starting at the 3 cm mark on a ruler. Subtract 3 from the ending mark to find its true length.',
    [
      {
        prompt: 'The key starts at 3 cm and ends at 9 cm. How long is the key?',
        visual: {
          kind: 'measure',
          mode: 'offset',
          object: { kind: 'key', label: 'Key', length: 6 },
          startCm: 3,
          rulerMax: 15,
        },
        choices: ['6 cm', '9 cm', '3 cm'],
        correct: 0,
        explanation: 'The key spans from 3 cm to 9 cm. Subtract the start from the end: 9 cm − 3 cm = 6 cm.',
        hint: 'Count the 1 cm hops from 3 cm to 9 cm, or subtract the starting mark from the ending mark.',
        retryHints: {
          1: '9 cm is only the ending mark, not the length—the key did not start at 0 cm.',
          2: '3 cm is where the key begins. Count the centimetres between 3 cm and 9 cm.',
        },
      },
      {
        prompt: 'The pencil goes from 4 cm to 12 cm. What is its true length?',
        visual: {
          kind: 'measure',
          mode: 'offset',
          object: { kind: 'pencil', label: 'Pencil', length: 8 },
          startCm: 4,
          rulerMax: 15,
        },
        choices: ['7 cm', '12 cm', '8 cm'],
        correct: 2,
        explanation: 'From 4 cm to 12 cm is 8 centimetre steps: 12 cm − 4 cm = 8 cm.',
        hint: 'Take away the 4 cm before the pencil from the 12 cm mark at the tip.',
        retryHints: {
          0: 'Count carefully from 4 cm up to 12 cm—you stopped one centimetre early.',
          1: '12 cm is the mark at the tip. Subtract the 4 cm where the eraser sits.',
        },
      },
      {
        prompt: 'The wrench starts at 5 cm and reaches 14 cm. How long is it?',
        visual: {
          kind: 'measure',
          mode: 'offset',
          object: { kind: 'wrench', label: 'Wrench', length: 9 },
          startCm: 5,
          rulerMax: 15,
        },
        choices: ['14 cm', '9 cm', '10 cm'],
        correct: 1,
        explanation: 'Counting from 5 cm to 14 cm gives 9 jumps: 14 cm − 5 cm = 9 cm.',
        hint: 'Subtract 5 cm from 14 cm, or hop 1 cm at a time until you reach 14 cm.',
        retryHints: {
          0: '14 cm is the mark on the ruler, not the wrench length, because it starts at 5 cm.',
          2: 'Check 5 + 10 = 15. The wrench stops at 14 cm, one centimetre less.',
        },
      },
    ],
  ),

  makeLesson(
    5,
    'Metre & centimetre switch',
    'Convert between millimetres, centimetres and metres.',
    'Convert measurements between metres and centimetres (1 m = 100 cm) and centimetres and millimetres (1 cm = 10 mm).',
    'Hold up a 1-metre tape beside a 10 cm strip and a ruler with millimetre ticks. Ask learners to rename one measurement in two equivalent units.',
    'Measure the width of a table or doorway in metres and centimetres, then write the whole length in centimetres only.',
    [
      {
        prompt: 'A skipping rope is 1 m 40 cm long. How many centimetres is that?',
        visual: {
          kind: 'measure',
          mode: 'convert',
          object: { kind: 'rope', label: 'Skipping rope', length: 140 },
          givenLabel: '1 m 40 cm',
          scale: 'm-cm',
          targetUnit: 'cm',
        },
        choices: ['104 cm', '1400 cm', '140 cm'],
        correct: 2,
        explanation: '1 m equals 100 cm. Adding the 40 cm gives 100 cm + 40 cm = 140 cm.',
        hint: 'Build 1 m on the conversion ruler first, then add 10 cm strips until you match 1 m 40 cm.',
        retryHints: {
          0: '104 cm is 1 m 4 cm, not 1 m 40 cm. Check the tens digit.',
          1: '1 m is 100 cm, not 1000 cm. Add 40 to 100.',
        },
      },
      {
        prompt: 'A garden bench is 235 cm long. How is that written in metres and centimetres?',
        visual: {
          kind: 'measure',
          mode: 'convert',
          object: { kind: 'bench', label: 'Garden bench', length: 235 },
          givenLabel: '235 cm',
          scale: 'm-cm',
          targetUnit: 'm-cm',
        },
        choices: ['23 m 5 cm', '2 m 35 cm', '2 m 53 cm'],
        correct: 1,
        explanation: '200 cm makes 2 full metres, with 35 cm left over: 235 cm = 2 m 35 cm.',
        hint: 'Find how many full 100 cm metres fit inside 235 cm, then look at the centimetres left.',
        retryHints: {
          0: '23 m would be 2300 cm! Each 100 cm makes 1 m.',
          2: 'Check the order of the leftover digits in 235 cm—3 tens and 5 ones.',
        },
      },
      {
        prompt: 'A feather measures 4 cm 5 mm. How many millimetres is that altogether?',
        visual: {
          kind: 'measure',
          mode: 'convert',
          object: { kind: 'feather', label: 'Feather', length: 45 },
          givenLabel: '4 cm 5 mm',
          scale: 'cm-mm',
          targetUnit: 'mm',
        },
        choices: ['45 mm', '405 mm', '9 mm'],
        correct: 0,
        explanation: 'Each centimetre has 10 millimetres, so 4 cm is 40 mm. 40 mm + 5 mm = 45 mm.',
        hint: 'Every 1 cm equals 10 mm. Build 4 cm strips and add 5 mm on the magnified ruler.',
        retryHints: {
          1: 'Each 1 cm is 10 mm, not 100 mm. Multiply 4 by 10, then add 5.',
          2: 'Do not just add 4 + 5—each centimetre counts as 10 millimetres.',
        },
      },
    ],
  ),
];
