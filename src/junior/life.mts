import type { Lesson, Stage, Step } from './learning.mts';

export type PlantPartId = 'roots' | 'stem' | 'leaf' | 'flower';
export type BodyOrganId = 'brain' | 'lungs' | 'heart' | 'stomach';
export type LifePartId = PlantPartId | BodyOrganId;

export type LifeVisual =
  | {
      kind: 'life';
      topic: 'plant-parts';
      focus: PlantPartId;
    }
  | {
      kind: 'life';
      topic: 'body';
      focus: BodyOrganId;
    };

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

type StepDraft<F extends LifePartId> = {
  focus: F;
  prompt: string;
  choices: readonly string[];
  correct: number;
  explanation: string;
  hint: string;
  retryHints: Readonly<Record<number, string>>;
};

function makeSteps<T extends 'plant-parts' | 'body'>(
  topic: T,
  drafts: readonly [
    StepDraft<T extends 'plant-parts' ? PlantPartId : BodyOrganId>,
    StepDraft<T extends 'plant-parts' ? PlantPartId : BodyOrganId>,
    StepDraft<T extends 'plant-parts' ? PlantPartId : BodyOrganId>,
  ],
): Step[] {
  return drafts.map((item, index): Step => ({
    stage: STAGES[index],
    prompt: item.prompt,
    visual: { kind: 'life', topic, focus: item.focus } as LifeVisual,
    choices: item.choices,
    correct: item.correct,
    explanation: item.explanation,
    hint: item.hint,
    retryHints: item.retryHints,
  }));
}

export const LIFE_LESSONS: Lesson[] = [
  {
    id: 'plant-parts',
    version: 1,
    world: 'science',
    grade: 2,
    title: 'Parts of a Plant',
    description: 'Explore roots, stem, leaves and flower.',
    competency: 'Identify the main parts of a flowering plant and what each part does.',
    art: 'flower',
    teacher:
      'If possible, show a real potted plant or small garden weed. Ask learners to point to each part on the screen and explain how it helps the plant before revealing the answer.',
    transfer:
      'Look closely at a real plant in a pot or garden. Point to its stem, a leaf and a flower, and trace where the roots hide under the soil.',
    steps: makeSteps('plant-parts', [
      {
        focus: 'roots',
        prompt: 'Which part takes in water from the soil?',
        choices: ['Roots', 'Stem', 'Leaf'],
        correct: 0,
        explanation: 'Roots spread underground. They anchor the plant firmly in the soil and take in water.',
        hint: 'Look below the brown soil line where thin threads branch downwards.',
        retryHints: {
          1: 'The stem rises into the air above the soil. Look underneath the ground instead.',
          2: 'Leaves open out in the sunlight above the ground. Check below the soil.',
        },
      },
      {
        focus: 'leaf',
        prompt: 'Which part uses sunlight to make food?',
        choices: ['Roots', 'Leaf', 'Flower'],
        correct: 1,
        explanation: 'Green leaves catch sunlight and use air and water to make food for the whole plant.',
        hint: 'Look at the flat green blades with fine veins spreading from the stem.',
        retryHints: {
          0: 'Roots stay dark underground to drink water; they do not catch sunlight.',
          2: 'The bright flower sits at the top to help make seeds. Look at the flat green blades below it.',
        },
      },
      {
        focus: 'stem',
        prompt: 'What carries water from roots to leaves?',
        choices: ['Stem', 'Flower', 'Roots'],
        correct: 0,
        explanation: 'The stem stands upright and carries water from the roots up to the leaves and flower.',
        hint: 'Follow the sturdy green stalk joining the underground roots to the leaves above.',
        retryHints: {
          1: 'The flower sits at the very top. Which tall stalk connects the roots to the leaves?',
          2: 'Roots take water from the soil, then another upright part lifts it up above the ground.',
        },
      },
    ]),
  },
  {
    id: 'body',
    version: 1,
    world: 'science',
    grade: 3,
    title: 'Inside My Body',
    description: 'Locate key organs and what they do.',
    competency: 'Locate major internal organs in the head, chest and upper belly and connect each to its role.',
    art: 'body',
    teacher:
      'Have learners place a hand gently over their own head, chest or upper belly as they locate each organ. Keep the focus on where each organ sits inside the body before revealing.',
    transfer:
      'Place your palm gently on your chest and take one slow, deep breath. Feel your chest rise as your lungs fill with air beside your heart.',
    steps: makeSteps('body', [
      {
        focus: 'brain',
        prompt: 'Which organ helps you think?',
        choices: ['Brain', 'Heart', 'Stomach'],
        correct: 0,
        explanation: 'The brain sits safely inside the skull in your head. It sends messages so you can think, sense and move.',
        hint: 'Look inside the rounded skull at the top of the body.',
        retryHints: {
          1: 'The heart sits lower down inside the chest. Look inside the head instead.',
          2: 'The stomach sits in the upper belly below the chest. Check at the top inside the head.',
        },
      },
      {
        focus: 'heart',
        prompt: 'What pumps blood around your body?',
        choices: ['Stomach', 'Heart', 'Lungs'],
        correct: 1,
        explanation: 'The heart sits inside the chest between your two lungs. It beats steadily to pump blood everywhere.',
        hint: 'Look right in the middle of the chest tucked between the two breathing organs.',
        retryHints: {
          0: 'The stomach sits below the chest in the upper belly. Look higher inside the chest.',
          2: 'The two large organs on the left and right of the chest are the lungs. Look at the organ tucked between them.',
        },
      },
      {
        focus: 'stomach',
        prompt: 'Which organ mixes food in your belly?',
        choices: ['Lungs', 'Brain', 'Stomach'],
        correct: 2,
        explanation: 'The stomach sits below the chest in the upper belly. It churns and helps digest the food you eat.',
        hint: 'Look beneath the dashed rib line in the upper belly for the curved J-shaped pouch.',
        retryHints: {
          0: 'The lungs sit higher up inside the chest to hold air when you breathe.',
          1: 'The brain sits inside the head. Look down below the chest in the upper belly.',
        },
      },
    ]),
  },
];
