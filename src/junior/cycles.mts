import type { Lesson, Stage, Step } from './learning.mts';

export type StageId =
  | 'henEgg' | 'chick' | 'hen'
  | 'frogEggs' | 'tadpole' | 'froglet' | 'frog'
  | 'ladyEgg' | 'larva' | 'pupa' | 'ladybird'
  | 'bEgg' | 'caterpillar' | 'chrysalis' | 'butterfly'
  | 'hEgg' | 'nymph' | 'hopper';

export const STAGE_INFO: Record<StageId, readonly [label: string, note: string]> = {
  henEgg: ['Egg', 'Hard shell keeps the baby bird safe'],
  chick: ['Chick', 'Soft down, small beak, two legs'],
  hen: ['Hen', 'Full feathers, red comb, lays new eggs'],
  frogEggs: ['Frog eggs', 'Jelly cluster floating in still water'],
  tadpole: ['Tadpole', 'Tail and gills in water, no legs yet'],
  froglet: ['Froglet', 'Four legs grown, tail still shrinking'],
  frog: ['Frog', 'Strong hind legs, lungs, and no tail'],
  ladyEgg: ['Eggs', 'Tiny yellow ovals under a leaf'],
  larva: ['Larva', 'Spiky six-legged eater on leaves'],
  pupa: ['Pupa', 'Quiet resting case while wings form'],
  ladybird: ['Ladybird', 'Round spotted beetle with hard wing covers'],
  bEgg: ['Egg', 'Tiny pearl egg glued to a leaf'],
  caterpillar: ['Caterpillar', 'Striped feeder munching leaves fast'],
  chrysalis: ['Chrysalis', 'Resting case where butterfly wings form'],
  butterfly: ['Butterfly', 'Four colourful wings, drinks nectar'],
  hEgg: ['Eggs', 'Egg pod tucked safely in warm soil'],
  nymph: ['Nymph', 'Looks like a mini adult with small wing pads'],
  hopper: ['Grasshopper', 'Full wings and long jumping hind legs'],
};

export type CycleVisual = {
  readonly kind: 'cycles';
  readonly title: string;
  readonly stages: readonly StageId[];
  readonly compare?: readonly StageId[];
  readonly missing?: number;
  readonly pool?: readonly StageId[];
  readonly clue?: string;
  readonly answer?: number;
};

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];
type Spec = [prompt: string, visual: CycleVisual, choices: readonly [string, string, string], correct: 0 | 1 | 2, hint: string, explanation: string];
const cycleLesson = (grade: Lesson['grade'], title: string, description: string, competency: string, teacher: string, transfer: string, steps: readonly [Spec, Spec, Spec]): Lesson =>
  ({ id: `cycles-${grade}`, version: 1, world: 'science', grade, art: 'chick', title, description, competency, teacher, transfer,
    steps: steps.map(([prompt, visual, choices, correct, hint, explanation], i): Step => ({ stage: STAGES[i], prompt, visual, choices: [...choices], correct, hint, explanation })) });

export const CYCLE_LESSONS: Lesson[] = [
  cycleLesson(1, 'From Egg to Hen', 'Follow how a chick hatches from an egg and grows into an adult hen.', 'Sequence and describe simple bird growth where the young resembles the adult.',
    'Compare the chick and hen stages side by side and ask what stays the same as the bird grows.',
    'Fold a strip of paper into three boxes. Draw an egg, a fluffy chick, and an adult hen with arrows between them.', [
      ['Inspect the hen cycle. Which stage comes first before anything hatches?',
        { kind: 'cycles', title: 'Hen life cycle', stages: ['henEgg', 'chick', 'hen'], answer: 0 },
        ['Chick', 'Egg', 'Hen'], 1, 'Look at the start of the loop before the shell opens.', 'The cycle starts with an egg, which hatches into a chick and grows into a hen.'],
      ['Test a stage in the middle gap. What hatches out of the egg?',
        { kind: 'cycles', title: 'What hatches?', stages: ['henEgg', 'chick', 'hen'], missing: 1, pool: ['chick', 'tadpole', 'larva'], clue: 'Has a beak, two legs, and yellow down' },
        ['A tadpole', 'A larva', 'A chick'], 2, 'Check which young animal already has two legs and a beak like the adult.', 'A fluffy chick hatches from the egg and already shares the hen’s beak and two legs.'],
      ['How does the young bird change as it grows into an adult hen?',
        { kind: 'cycles', title: 'Chick to hen', stages: ['henEgg', 'chick', 'hen'], answer: 2 },
        ['It grows bigger with full feathers', 'It grows six legs and spots', 'It loses its beak and legs'], 0, 'Compare the young and adult bird pictures side by side.', 'As it grows, the bird gets larger and replaces soft down with full feathers and a red comb.'],
    ]),
  cycleLesson(2, 'A Frog’s Big Change', 'Track how a swimming tadpole changes body shape into a leaping frog.', 'Identify body changes across the four stages of a frog life cycle.',
    'Ask learners to notice gills, tail, and legs at each pond stage before answering.',
    'Draw a pond circle on paper divided into four quarters and sketch one frog stage in each quarter.', [
      ['Inspect the four stages. Which stage swims with a tail and has no legs?',
        { kind: 'cycles', title: 'Frog life cycle', stages: ['frogEggs', 'tadpole', 'froglet', 'frog'], answer: 1 },
        ['Frog', 'Tadpole', 'Froglet'], 1, 'Tap the stage right after the jelly eggs.', 'A tadpole lives in water, swimming with its tail and breathing with gills.'],
      ['Find the missing stage between tadpole and adult frog.',
        { kind: 'cycles', title: 'Spot the bridge stage', stages: ['frogEggs', 'tadpole', 'froglet', 'frog'], missing: 2, pool: ['chick', 'froglet', 'pupa'], clue: 'Four legs grown, tail still shrinking' },
        ['Froglet', 'Pupa', 'Chick'], 0, 'Test the options in the gap and look for both legs and a short tail.', 'The froglet bridges water and land with four legs and a shrinking tail.'],
      ['Compare the third and fourth stages. What disappears in the adult frog?',
        { kind: 'cycles', title: 'Froglet to adult', stages: ['frogEggs', 'tadpole', 'froglet', 'frog'], answer: 3 },
        ['Its eyes', 'Its hind legs', 'Its tail'], 2, 'Compare the back end of the third and fourth pictures.', 'When the frog becomes an adult, its tail is absorbed while strong hind legs remain.'],
    ]),
  cycleLesson(3, 'Ladybird’s Four Stages', 'Discover how a spiky ladybird larva rebuilds inside a resting pupa.', 'Describe complete four-stage insect metamorphosis in a beetle.',
    'Point out that the crawling larva looks very different from the beetle; the pupa transforms it.',
    'Cut four paper cards, sketch one ladybird stage on each, shuffle them, and challenge a partner to rebuild the loop.', [
      ['Inspect the four stages. Which spiky six-legged stage hunts aphids on leaves?',
        { kind: 'cycles', title: 'Ladybird cycle', stages: ['ladyEgg', 'larva', 'pupa', 'ladybird'], answer: 1 },
        ['Pupa', 'Eggs', 'Larva'], 2, 'Look at the active crawling stage right after the yellow eggs.', 'The ladybird larva hatches from the egg and feeds on aphids to grow quickly.'],
      ['Place the missing stage where the insect rests still while wings form inside.',
        { kind: 'cycles', title: 'Inside the case', stages: ['ladyEgg', 'larva', 'pupa', 'ladybird'], missing: 2, pool: ['nymph', 'pupa', 'tadpole'], clue: 'Attached to a leaf, resting, no eating' },
        ['Pupa', 'Nymph', 'Tadpole'], 0, 'Try each candidate and watch which one is a quiet resting case.', 'Inside the pupa, the larva transforms into a round winged ladybird.'],
      ['How does the adult ladybird keep the life cycle continuing?',
        { kind: 'cycles', title: 'Complete loop', stages: ['ladyEgg', 'larva', 'pupa', 'ladybird'], answer: 0 },
        ['It turns back into a pupa', 'It lays new eggs on a leaf', 'It shrinks into a larva'], 1, 'Follow the loop arrow curving from the final stage back to the start.', 'Adult ladybirds lay new eggs on leaves so the next generation begins.'],
    ]),
  cycleLesson(4, 'Two Ways Insects Grow', 'Compare three-stage incomplete change with four-stage complete metamorphosis.', 'Contrast incomplete metamorphosis (nymph) with complete metamorphosis (larva and pupa).',
    'Step both insects together so learners see the grasshopper reach adulthood while the butterfly forms a chrysalis.',
    'Draw a two-column chart on paper: three boxes for a grasshopper on the left and four boxes for a butterfly on the right.', [
      ['Step through both insects. How many stages are in the grasshopper cycle?',
        { kind: 'cycles', title: 'Compare insect cycles', stages: ['hEgg', 'nymph', 'hopper'], compare: ['bEgg', 'caterpillar', 'chrysalis', 'butterfly'], answer: 2 },
        ['Three stages', 'Four stages', 'Two stages'], 0, 'Count the pictures along the top row from soil egg to adult.', 'Grasshoppers grow through three stages—egg, nymph, and adult—without a pupa.'],
      ['Which stage appears in the butterfly cycle but not in the grasshopper cycle?',
        { kind: 'cycles', title: 'Spot the extra stage', stages: ['hEgg', 'nymph', 'hopper'], compare: ['bEgg', 'caterpillar', 'chrysalis', 'butterfly'], answer: 2 },
        ['Egg stage', 'Adult stage', 'Pupa (chrysalis) stage'], 2, 'Step to stage 3 and compare what the top and bottom insects are doing.', 'Complete metamorphosis has a resting pupa (chrysalis), while incomplete change skips it.'],
      ['Compare the young grasshopper with the caterpillar. How do they differ?',
        { kind: 'cycles', title: 'Young insects compared', stages: ['hEgg', 'nymph', 'hopper'], compare: ['bEgg', 'caterpillar', 'chrysalis', 'butterfly'], answer: 1 },
        ['Nymphs spin a chrysalis', 'Nymphs already resemble the adult', 'Caterpillars already have wings'], 1, 'Step to stage 2 and look at body shape, legs, and tiny wing pads.', 'A nymph looks like a mini adult with small wing pads, unlike a worm-like caterpillar.'],
    ]),
  cycleLesson(5, 'Missing Stage Detective', 'Use body clues, habitat, and neighbor stages to infer a hidden cycle stage.', 'Infer missing animal life-cycle stages from anatomical clues and metamorphosis patterns.',
    'Test each candidate in the gap and rule out options that conflict with the clue or surrounding stages.',
    'Write a three-clue riddle on paper for one hidden animal stage and trade with a partner to name and draw it.', [
      ['Test the candidates to infer the missing butterfly stage before the adult.',
        { kind: 'cycles', title: 'Missing stage 3', stages: ['bEgg', 'caterpillar', 'chrysalis', 'butterfly'], missing: 2, pool: ['nymph', 'chrysalis', 'froglet'], clue: 'Hangs still on a twig; wings form inside' },
        ['Nymph', 'Froglet', 'Chrysalis'], 2, 'Look for the resting case that turns a leaf-eater into a winged insect.', 'Between caterpillar and butterfly sits the chrysalis, where wings and body form.'],
      ['A pond cycle starts with jelly eggs, followed by a gill-breathing swimmer with no legs.',
        { kind: 'cycles', title: 'Pond detective', stages: ['frogEggs', 'tadpole', 'froglet', 'frog'], missing: 1, pool: ['nymph', 'tadpole', 'chick'], clue: 'Swims in pond water with tail and gills' },
        ['Tadpole', 'Nymph', 'Chick'], 0, 'Match the water-breathing clue with the gap right after jelly eggs.', 'Tadpoles hatch from frog eggs with tails and gills before later growing legs as froglets.'],
      ['An insect hatches from an egg pod and grows into an adult without a pupa. Infer stage 2.',
        { kind: 'cycles', title: 'No-pupa detective', stages: ['hEgg', 'nymph', 'hopper'], missing: 1, pool: ['caterpillar', 'nymph', 'pupa'], clue: 'Six legs, small wing pads, no pupa ahead' },
        ['Caterpillar', 'Nymph', 'Pupa'], 1, 'A three-stage cycle straight to an adult needs a mini-adult young stage.', 'With no pupa before the adult grasshopper, the young stage must be a nymph.'],
    ]),
];
