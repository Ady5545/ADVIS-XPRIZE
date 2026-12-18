import type { Lesson, Stage, Step } from './learning.mts';

export type ComicAnimal = 'fox' | 'frog' | 'owl' | 'bunny' | 'bear' | 'duck';
export type ComicMood = 'happy' | 'sad' | 'surprised' | 'curious' | 'proud' | 'worried' | 'excited' | 'calm';
export type ComicSwapKind = 'dialogue' | 'speaker' | 'punctuation';
export type ComicSide = 'left' | 'right' | 'both';
export type ComicBackdrop =
  | 'park'
  | 'porch'
  | 'playroom'
  | 'garden'
  | 'rain'
  | 'picnic'
  | 'pond'
  | 'track'
  | 'library'
  | 'camp'
  | 'windowsill'
  | 'hill'
  | 'cobble'
  | 'studio';
export type ComicProp =
  | 'balloon'
  | 'gift'
  | 'tower'
  | 'hat'
  | 'umbrella'
  | 'muffins'
  | 'turtle'
  | 'ribbon'
  | 'books'
  | 'prints'
  | 'lantern'
  | 'flowerpot'
  | 'oak'
  | 'puddle'
  | 'paint';

export interface ComicCharacter {
  readonly animal: ComicAnimal;
  readonly name: string;
  readonly mood: ComicMood;
  readonly bubble?: string;
}

export interface ComicOption {
  readonly id: string;
  readonly label: string;
  readonly bubble: string;
  readonly speaker: ComicSide;
  readonly leftMood: ComicMood;
  readonly rightMood: ComicMood;
  readonly tone?: string;
  readonly consequence: string;
}

export interface ComicVisual {
  readonly kind: 'comics';
  readonly grade: 1 | 2 | 3 | 4 | 5;
  readonly sceneId: string;
  readonly swapKind: ComicSwapKind;
  readonly backdrop: ComicBackdrop;
  readonly prop: ComicProp;
  readonly targetSide: ComicSide;
  readonly baseLine?: string;
  readonly left: ComicCharacter;
  readonly right: ComicCharacter;
  readonly options: readonly [ComicOption, ComicOption, ComicOption];
  readonly answer: 0 | 1 | 2;
}

export interface ComicState {
  readonly activeIndex: number | null;
  readonly option: ComicOption | null;
  readonly leftMood: ComicMood;
  readonly rightMood: ComicMood;
  readonly leftBubble: string | null;
  readonly rightBubble: string | null;
  readonly sharedBubble: string | null;
  readonly leftBlank: boolean;
  readonly rightBlank: boolean;
  readonly unassignedLine: string | null;
  readonly tone: string | null;
  readonly statusText: string;
}

const ANIMAL_LABEL: Record<ComicAnimal, string> = {
  fox: 'Fox',
  frog: 'Frog',
  owl: 'Owl',
  bunny: 'Bunny',
  bear: 'Bear',
  duck: 'Duck',
};

const PROP_LABEL: Record<ComicProp, string> = {
  balloon: 'red balloon in a tree',
  gift: 'open star gift box',
  tower: 'tall block tower',
  hat: 'blue hat by a bush',
  umbrella: 'yellow umbrella in the rain',
  muffins: 'tray of warm muffins',
  turtle: 'turtle on a lilypad',
  ribbon: 'finish line ribbon',
  books: 'quiet reading shelf',
  prints: 'muddy pawprints on porch steps',
  lantern: 'glowing lantern and trail sign',
  flowerpot: 'cracked flowerpot beside a ball',
  oak: 'tall oak branch above reeds and a red bridge',
  puddle: 'wide rain puddle and books in Pip’s arms',
  paint: 'shared jar of green paint',
};

const IDLE_PROMPT: Record<ComicSwapKind, string> = {
  dialogue: 'Pick a speech bubble to see how both characters react.',
  speaker: 'Pick a speaker to place the speech bubble and watch their faces.',
  punctuation: 'Swap the ending mark. Look at the faces and read the line aloud.',
};

export function comicState(visual: ComicVisual, pick: number | null, revealed: boolean): ComicState {
  const activeIndex = revealed ? visual.answer : pick;
  const option = activeIndex !== null ? visual.options[activeIndex] ?? null : null;
  const leftMood = option ? option.leftMood : visual.left.mood;
  const rightMood = option ? option.rightMood : visual.right.mood;

  let leftBubble: string | null = visual.left.bubble ?? null;
  let rightBubble: string | null = visual.right.bubble ?? null;
  let sharedBubble: string | null = null;
  let leftBlank = false;
  let rightBlank = false;
  let unassignedLine: string | null = null;

  if (option) {
    if (option.speaker === 'left') leftBubble = option.bubble;
    else if (option.speaker === 'right') rightBubble = option.bubble;
    else sharedBubble = option.bubble;
  } else if (visual.swapKind === 'speaker') {
    unassignedLine = visual.baseLine ?? null;
  } else if (visual.swapKind === 'punctuation') {
    const blankText = `${visual.baseLine ?? ''} ▢`.trim();
    if (visual.targetSide === 'left') {
      leftBubble = blankText;
      leftBlank = true;
    } else {
      rightBubble = blankText;
      rightBlank = true;
    }
  } else {
    if (visual.targetSide === 'left') leftBlank = true;
    else rightBlank = true;
  }

  return {
    activeIndex,
    option,
    leftMood,
    rightMood,
    leftBubble,
    rightBubble,
    sharedBubble,
    leftBlank,
    rightBlank,
    unassignedLine,
    tone: option?.tone ?? null,
    statusText: option ? option.consequence : IDLE_PROMPT[visual.swapKind],
  };
}

export function describeComic(visual: ComicVisual, pick: number | null, revealed: boolean): string {
  const state = comicState(visual, pick, revealed);
  const leftDesc = `${visual.left.name} (${ANIMAL_LABEL[visual.left.animal]}, ${state.leftMood})`;
  const rightDesc = `${visual.right.name} (${ANIMAL_LABEL[visual.right.animal]}, ${state.rightMood})`;
  return `Comic scene with ${PROP_LABEL[visual.prop]}: ${leftDesc} and ${rightDesc}.`;
}

type ComicStepSpec = {
  sceneId: string;
  swapKind: ComicSwapKind;
  backdrop: ComicBackdrop;
  prop: ComicProp;
  targetSide: ComicSide;
  baseLine?: string;
  left: ComicCharacter;
  right: ComicCharacter;
  options: readonly [ComicOption, ComicOption, ComicOption];
  answer: 0 | 1 | 2;
  prompt: string;
  choices: readonly [string, string, string];
  explanation: string;
  hint: string;
  retryHints: Readonly<Record<number, string>>;
};

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

function comicLesson(
  grade: Lesson['grade'],
  title: string,
  description: string,
  teacher: string,
  transfer: string,
  specs: readonly [ComicStepSpec, ComicStepSpec, ComicStepSpec],
): Lesson {
  return {
    id: `comics-${grade}`,
    version: 1,
    world: 'story',
    grade,
    title,
    description,
    competency: description,
    art: 'bubble',
    teacher,
    transfer,
    steps: specs.map((spec, index): Step => {
      const visual: ComicVisual = {
        kind: 'comics',
        grade,
        sceneId: spec.sceneId,
        swapKind: spec.swapKind,
        backdrop: spec.backdrop,
        prop: spec.prop,
        targetSide: spec.targetSide,
        baseLine: spec.baseLine,
        left: spec.left,
        right: spec.right,
        options: spec.options,
        answer: spec.answer,
      };
      return {
        stage: STAGES[index],
        prompt: spec.prompt,
        visual,
        choices: [...spec.choices],
        correct: spec.answer,
        explanation: spec.explanation,
        hint: spec.hint,
        retryHints: spec.retryHints,
      };
    }),
  };
}

export const COMIC_LESSONS: Lesson[] = [
  comicLesson(
    1,
    'Feelings in the bubble',
    'Match how an animal feels to what is happening in the scene.',
    'Point to the picture clue first, then read each feeling line aloud and watch the characters’ faces change.',
    'Draw two animal faces on paper: one happy and one surprised. Add a speech bubble to match each face.',
    [
      {
        sceneId: 'c1-balloon',
        swapKind: 'dialogue',
        backdrop: 'park',
        prop: 'balloon',
        targetSide: 'left',
        left: { animal: 'bunny', name: 'Lulu', mood: 'worried' },
        right: { animal: 'fox', name: 'Pip', mood: 'curious' },
        options: [
          {
            id: 'cheer',
            label: 'Yay, it flew high!',
            bubble: 'Yay, it flew high!',
            speaker: 'left',
            leftMood: 'happy',
            rightMood: 'curious',
            consequence: 'Lulu cheers, even though her balloon is caught in the branch.',
          },
          {
            id: 'stuck',
            label: 'Oh no, my balloon is stuck!',
            bubble: 'Oh no, my balloon is stuck!',
            speaker: 'left',
            leftMood: 'sad',
            rightMood: 'worried',
            consequence: 'Lulu looks sad at the branch, and Pip leans in to help.',
          },
          {
            id: 'nap',
            label: 'Time for a quick nap.',
            bubble: 'Time for a quick nap.',
            speaker: 'left',
            leftMood: 'calm',
            rightMood: 'curious',
            consequence: 'Lulu yawns calmly instead of noticing the trapped balloon.',
          },
        ],
        answer: 1,
        prompt: 'Lulu’s balloon is stuck up high. Which line fits?',
        choices: ['Yay, it flew high!', 'Oh no, my balloon is stuck!', 'Time for a quick nap.'],
        explanation: 'Lulu lost hold of her balloon, so feeling sad about it fits the picture.',
        hint: 'Look up at the red balloon in the tree. Would Lulu feel sleepy or upset?',
        retryHints: {
          0: 'A stuck balloon usually makes someone wish they could reach it.',
          2: 'Watch the tree branch—Lulu is looking at her balloon, not getting sleepy.',
        },
      },
      {
        sceneId: 'c1-gift',
        swapKind: 'dialogue',
        backdrop: 'porch',
        prop: 'gift',
        targetSide: 'left',
        left: { animal: 'bear', name: 'Bobo', mood: 'calm' },
        right: { animal: 'duck', name: 'Sunny', mood: 'happy', bubble: 'Open it!' },
        options: [
          {
            id: 'star',
            label: 'Whoa! A bright star for me?',
            bubble: 'Whoa! A bright star for me?',
            speaker: 'left',
            leftMood: 'surprised',
            rightMood: 'excited',
            consequence: 'Bobo’s eyes go wide with happy surprise at the glowing star.',
          },
          {
            id: 'lunch',
            label: 'I dropped my lunchbox.',
            bubble: 'I dropped my lunchbox.',
            speaker: 'left',
            leftMood: 'sad',
            rightMood: 'worried',
            consequence: 'Bobo frowns about a lunchbox, though a shiny gift sits open.',
          },
          {
            id: 'pond',
            label: 'The pond is very cold.',
            bubble: 'The pond is very cold.',
            speaker: 'left',
            leftMood: 'calm',
            rightMood: 'curious',
            consequence: 'Bobo talks about a pond instead of the gift from Sunny.',
          },
        ],
        answer: 0,
        prompt: 'Sunny gave Bobo a surprise box. Which line fits?',
        choices: ['Whoa! A bright star for me?', 'I dropped my lunchbox.', 'The pond is very cold.'],
        explanation: 'A sudden gift makes Bobo feel surprised and delighted.',
        hint: 'Watch Bobo’s face and notice what popped out of the gift box.',
        retryHints: {
          1: 'Look at the open box—there is a shiny star inside, not a spilled lunch.',
          2: 'Sunny is waiting for Bobo to react to the gift right in front of him.',
        },
      },
      {
        sceneId: 'c1-tower',
        swapKind: 'dialogue',
        backdrop: 'playroom',
        prop: 'tower',
        targetSide: 'left',
        left: { animal: 'frog', name: 'Milo', mood: 'calm' },
        right: { animal: 'owl', name: 'Ollie', mood: 'happy' },
        options: [
          {
            id: 'fell',
            label: 'Oh dear, it fell down.',
            bubble: 'Oh dear, it fell down.',
            speaker: 'left',
            leftMood: 'sad',
            rightMood: 'worried',
            consequence: 'Milo frowns, even though the tall tower is standing straight.',
          },
          {
            id: 'boots',
            label: 'Where are my rain boots?',
            bubble: 'Where are my rain boots?',
            speaker: 'left',
            leftMood: 'curious',
            rightMood: 'curious',
            consequence: 'Milo looks around for boots instead of noticing the tall tower.',
          },
          {
            id: 'tall',
            label: 'Look! I built it so tall!',
            bubble: 'Look! I built it so tall!',
            speaker: 'left',
            leftMood: 'proud',
            rightMood: 'excited',
            consequence: 'Milo beams proudly beside the tall tower while Ollie cheers.',
          },
        ],
        answer: 2,
        prompt: 'Milo finished a tall block tower. Which line fits?',
        choices: ['Oh dear, it fell down.', 'Where are my rain boots?', 'Look! I built it so tall!'],
        explanation: 'The tower stands tall and whole, so Milo feels proud of his work.',
        hint: 'Check whether the blocks are standing up high or tumbled on the floor.',
        retryHints: {
          0: 'Count the stacked blocks—the whole tower is still standing up!',
          1: 'They are inside the playroom beside a big block tower.',
        },
      },
    ],
  ),

  comicLesson(
    2,
    'Ask and answer',
    'Pair a question with a reply that truly answers it.',
    'Read the first bubble as a question, then test each reply to see if it answers what was asked.',
    'Ask a family member a question about lunch. Draw a quick comic box showing their reply.',
    [
      {
        sceneId: 'c2-hat',
        swapKind: 'dialogue',
        backdrop: 'garden',
        prop: 'hat',
        targetSide: 'right',
        left: { animal: 'fox', name: 'Pip', mood: 'curious', bubble: 'Have you seen my blue hat?' },
        right: { animal: 'frog', name: 'Milo', mood: 'calm' },
        options: [
          {
            id: 'apples',
            label: 'I ate two sweet apples.',
            bubble: 'I ate two sweet apples.',
            speaker: 'right',
            leftMood: 'curious',
            rightMood: 'happy',
            consequence: 'Milo talks about apples, so Pip still does not know where the hat is.',
          },
          {
            id: 'bush',
            label: 'Yes, it is behind that bush!',
            bubble: 'Yes, it is behind that bush!',
            speaker: 'right',
            leftMood: 'excited',
            rightMood: 'happy',
            consequence: 'Pip’s ears perk up as Milo points right to the blue hat.',
          },
          {
            id: 'grass',
            label: 'The grass feels soft today.',
            bubble: 'The grass feels soft today.',
            speaker: 'right',
            leftMood: 'worried',
            rightMood: 'calm',
            consequence: 'Milo mentions the grass and leaves Pip’s question unanswered.',
          },
        ],
        answer: 1,
        prompt: 'Pip asks where the blue hat is. Which reply answers Pip?',
        choices: ['I ate two sweet apples.', 'Yes, it is behind that bush!', 'The grass feels soft today.'],
        explanation: 'Pip asked about his missing hat, and Milo points to where it is.',
        hint: 'Listen for a reply that tells whether Milo saw the hat and where it is.',
        retryHints: {
          0: 'Apples are nice, but Pip is still looking for his hat.',
          2: 'Try the line that points toward something in the garden.',
        },
      },
      {
        sceneId: 'c2-umbrella',
        swapKind: 'dialogue',
        backdrop: 'rain',
        prop: 'umbrella',
        targetSide: 'right',
        left: { animal: 'bunny', name: 'Lulu', mood: 'worried', bubble: 'How can we stay dry outside?' },
        right: { animal: 'duck', name: 'Sunny', mood: 'happy' },
        options: [
          {
            id: 'green',
            label: 'My favourite colour is green.',
            bubble: 'My favourite colour is green.',
            speaker: 'right',
            leftMood: 'curious',
            rightMood: 'happy',
            consequence: 'Lulu tilts her head because naming a colour will not block the rain.',
          },
          {
            id: 'clouds',
            label: 'Rain falls from grey clouds.',
            bubble: 'Rain falls from grey clouds.',
            speaker: 'right',
            leftMood: 'worried',
            rightMood: 'calm',
            consequence: 'Sunny names where rain comes from, not how to stay dry.',
          },
          {
            id: 'share-umbrella',
            label: 'Walk under my big umbrella!',
            bubble: 'Walk under my big umbrella!',
            speaker: 'right',
            leftMood: 'happy',
            rightMood: 'proud',
            consequence: 'Lulu smiles with relief as Sunny tilts the umbrella to share.',
          },
        ],
        answer: 2,
        prompt: 'Lulu asks how to stay dry. Which reply solves it?',
        choices: ['My favourite colour is green.', 'Rain falls from grey clouds.', 'Walk under my big umbrella!'],
        explanation: 'Sharing the umbrella directly answers how both friends can stay dry.',
        hint: 'Look at what Sunny holds above them to keep the raindrops off.',
        retryHints: {
          0: 'Think about a real way to keep rain off their heads.',
          1: 'That tells where rain starts, not how to stay dry.',
        },
      },
      {
        sceneId: 'c2-muffins',
        swapKind: 'dialogue',
        backdrop: 'picnic',
        prop: 'muffins',
        targetSide: 'right',
        left: { animal: 'owl', name: 'Ollie', mood: 'curious', bubble: 'Who baked these warm muffins?' },
        right: { animal: 'bear', name: 'Bobo', mood: 'happy' },
        options: [
          {
            id: 'baker',
            label: 'I baked them early today!',
            bubble: 'I baked them early today!',
            speaker: 'right',
            leftMood: 'happy',
            rightMood: 'proud',
            consequence: 'Ollie beams as Bobo proudly answers who made the muffins.',
          },
          {
            id: 'taste',
            label: 'They taste sweet and warm.',
            bubble: 'They taste sweet and warm.',
            speaker: 'right',
            leftMood: 'curious',
            rightMood: 'happy',
            consequence: 'Bobo describes the taste, so Ollie still does not know who baked them.',
          },
          {
            id: 'blanket',
            label: 'We are sitting on a blanket.',
            bubble: 'We are sitting on a blanket.',
            speaker: 'right',
            leftMood: 'worried',
            rightMood: 'calm',
            consequence: 'Bobo names the blanket instead of answering the ‘who’ question.',
          },
        ],
        answer: 0,
        prompt: 'Ollie asks who baked the muffins. Which reply answers?',
        choices: ['I baked them early today!', 'They taste sweet and warm.', 'We are sitting on a blanket.'],
        explanation: '‘I baked them’ tells Ollie who made the muffins.',
        hint: 'A ‘who’ question asks for the person or animal who did it.',
        retryHints: {
          1: 'Taste tells how the food is, not who baked it.',
          2: 'Check which reply names who actually made the muffins.',
        },
      },
    ],
  ),

  comicLesson(
    3,
    'Punctuation sets the tone',
    'Swap ending marks to see how tone and facial expressions change.',
    'Say the same sentence three ways—telling, asking, and excited—so learners hear how punctuation shapes expression.',
    'Say the same short sentence three ways—calm, asking, and excited—while a friend guesses each mark.',
    [
      {
        sceneId: 'c3-turtle',
        swapKind: 'punctuation',
        backdrop: 'pond',
        prop: 'turtle',
        targetSide: 'left',
        baseLine: 'A turtle is on that leaf',
        left: { animal: 'frog', name: 'Milo', mood: 'calm' },
        right: { animal: 'duck', name: 'Sunny', mood: 'calm' },
        options: [
          {
            id: 'period',
            label: '. · Telling',
            bubble: 'A turtle is on that leaf.',
            speaker: 'left',
            leftMood: 'calm',
            rightMood: 'calm',
            tone: 'Telling',
            consequence: 'Calm statement: Milo simply notes where the turtle is.',
          },
          {
            id: 'question',
            label: '? · Asking',
            bubble: 'A turtle is on that leaf?',
            speaker: 'left',
            leftMood: 'curious',
            rightMood: 'curious',
            tone: 'Asking',
            consequence: 'Curious question: Milo raises a brow and checks if it really is a turtle.',
          },
          {
            id: 'exclaim',
            label: '! · Excited',
            bubble: 'A turtle is on that leaf!',
            speaker: 'left',
            leftMood: 'excited',
            rightMood: 'surprised',
            tone: 'Excited',
            consequence: 'Big surprise: Milo calls out excitedly and startles Sunny.',
          },
        ],
        answer: 1,
        prompt: 'Which mark makes Milo ask a question?',
        choices: ['A turtle is on that leaf.', 'A turtle is on that leaf?', 'A turtle is on that leaf!'],
        explanation: 'A question mark (?) turns the line into something Milo is asking or checking.',
        hint: 'Try each mark and notice when Milo looks curious and unsure.',
        retryHints: {
          0: 'A full stop (.) gives a calm fact, not a question.',
          2: 'An exclamation mark (!) shouts with excitement rather than asking.',
        },
      },
      {
        sceneId: 'c3-race',
        swapKind: 'punctuation',
        backdrop: 'track',
        prop: 'ribbon',
        targetSide: 'left',
        baseLine: 'We crossed the line first',
        left: { animal: 'bunny', name: 'Lulu', mood: 'happy' },
        right: { animal: 'fox', name: 'Pip', mood: 'happy' },
        options: [
          {
            id: 'exclaim',
            label: '! · Excited',
            bubble: 'We crossed the line first!',
            speaker: 'left',
            leftMood: 'excited',
            rightMood: 'excited',
            tone: 'Excited',
            consequence: 'Cheering tone: Lulu celebrates loudly and Pip cheers too.',
          },
          {
            id: 'question',
            label: '? · Asking',
            bubble: 'We crossed the line first?',
            speaker: 'left',
            leftMood: 'curious',
            rightMood: 'worried',
            tone: 'Asking',
            consequence: 'Doubtful tone: Lulu sounds unsure whether they actually won.',
          },
          {
            id: 'period',
            label: '. · Telling',
            bubble: 'We crossed the line first.',
            speaker: 'left',
            leftMood: 'calm',
            rightMood: 'calm',
            tone: 'Telling',
            consequence: 'Quiet tone: Lulu states the race result calmly.',
          },
        ],
        answer: 0,
        prompt: 'Which ending shows Lulu cheering with excitement?',
        choices: ['We crossed the line first!', 'We crossed the line first?', 'We crossed the line first.'],
        explanation: 'An exclamation mark (!) shows strong joy and cheering.',
        hint: 'Swap the marks to see which one makes both runners cheer.',
        retryHints: {
          1: 'A question mark (?) makes Lulu sound doubtful instead of cheering.',
          2: 'A full stop (.) sounds calm and quiet after winning a race.',
        },
      },
      {
        sceneId: 'c3-library',
        swapKind: 'punctuation',
        backdrop: 'library',
        prop: 'books',
        targetSide: 'left',
        baseLine: 'This book has forest maps',
        left: { animal: 'owl', name: 'Ollie', mood: 'calm' },
        right: { animal: 'bear', name: 'Bobo', mood: 'calm' },
        options: [
          {
            id: 'question',
            label: '? · Asking',
            bubble: 'This book has forest maps?',
            speaker: 'left',
            leftMood: 'curious',
            rightMood: 'curious',
            tone: 'Asking',
            consequence: 'Questioning tone: Ollie sounds unsure about what is inside.',
          },
          {
            id: 'exclaim',
            label: '! · Excited',
            bubble: 'This book has forest maps!',
            speaker: 'left',
            leftMood: 'excited',
            rightMood: 'surprised',
            tone: 'Excited',
            consequence: 'Loud tone: Ollie calls out loudly in the quiet reading corner.',
          },
          {
            id: 'period',
            label: '. · Telling',
            bubble: 'This book has forest maps.',
            speaker: 'left',
            leftMood: 'calm',
            rightMood: 'happy',
            tone: 'Telling',
            consequence: 'Calm tone: Ollie shares a quiet fact in the reading corner.',
          },
        ],
        answer: 2,
        prompt: 'Which mark gives a calm statement in the library?',
        choices: ['This book has forest maps?', 'This book has forest maps!', 'This book has forest maps.'],
        explanation: 'A full stop (.) ends a calm statement without shouting or asking.',
        hint: 'Try each mark to see which keeps the reading corner peaceful and steady.',
        retryHints: {
          0: 'A question mark (?) asks if the book has maps instead of telling.',
          1: 'An exclamation mark (!) sounds loud for a quiet library.',
        },
      },
    ],
  ),

  comicLesson(
    4,
    'Clues in the comic',
    'Use visual clues in the comic to choose the matching dialogue or speaker.',
    'Before testing options, ask students to name two visual clues in the scene or props.',
    'Fold a paper strip in half, draw a rainy window clue, and write one line that fits the picture.',
    [
      {
        sceneId: 'c4-prints',
        swapKind: 'dialogue',
        backdrop: 'porch',
        prop: 'prints',
        targetSide: 'right',
        left: { animal: 'fox', name: 'Pip', mood: 'curious', bubble: 'How did mud reach the steps?' },
        right: { animal: 'bear', name: 'Bobo', mood: 'worried' },
        options: [
          {
            id: 'petals',
            label: 'Dry wind blew petals here.',
            bubble: 'Dry wind blew petals here.',
            speaker: 'right',
            leftMood: 'curious',
            rightMood: 'calm',
            consequence: 'Dry petals would not leave wet brown pawprints on the steps.',
          },
          {
            id: 'fish',
            label: 'Maybe a fish jumped inside.',
            bubble: 'Maybe a fish jumped inside.',
            speaker: 'right',
            leftMood: 'curious',
            rightMood: 'happy',
            consequence: 'There is no pond water here—only pawprints under Bobo’s boots.',
          },
          {
            id: 'boots',
            label: 'Oops—I forgot to wipe my boots!',
            bubble: 'Oops—I forgot to wipe my boots!',
            speaker: 'right',
            leftMood: 'happy',
            rightMood: 'worried',
            consequence: 'Bobo owns up to the muddy prints, and Pip’s expression softens.',
          },
        ],
        answer: 2,
        prompt: 'Follow the muddy prints on the porch. Which line fits?',
        choices: ['Dry wind blew petals here.', 'Maybe a fish jumped inside.', 'Oops—I forgot to wipe my boots!'],
        explanation: 'The pawprints lead straight to Bobo’s boots, so forgetting to wipe them fits the clue.',
        hint: 'Follow the trail of muddy prints across the steps to where they stop.',
        retryHints: {
          0: 'Look closely at the shape of the marks—they are pawprints, not petals.',
          1: 'Check Bobo’s boots at the end of the muddy trail.',
        },
      },
      {
        sceneId: 'c4-lantern',
        swapKind: 'speaker',
        backdrop: 'camp',
        prop: 'lantern',
        targetSide: 'left',
        baseLine: 'Follow my light—I can see the trail sign!',
        left: { animal: 'duck', name: 'Sunny', mood: 'happy' },
        right: { animal: 'frog', name: 'Milo', mood: 'curious' },
        options: [
          {
            id: 'sunny',
            label: 'Sunny (with lantern)',
            bubble: 'Follow my light—I can see the trail sign!',
            speaker: 'left',
            leftMood: 'proud',
            rightMood: 'happy',
            consequence: 'Sunny lifts the bright lantern, lighting the trail sign for Milo.',
          },
          {
            id: 'milo',
            label: 'Milo (with mug)',
            bubble: 'Follow my light—I can see the trail sign!',
            speaker: 'right',
            leftMood: 'curious',
            rightMood: 'worried',
            consequence: 'Milo only holds a warm mug, so no light shines from him.',
          },
          {
            id: 'both',
            label: 'Both together',
            bubble: 'Follow my light—I can see the trail sign!',
            speaker: 'both',
            leftMood: 'curious',
            rightMood: 'curious',
            consequence: 'Both speak at once, even though only Sunny holds the lantern.',
          },
        ],
        answer: 0,
        prompt: 'Who is speaking the line in this twilight scene?',
        choices: ['Sunny (with lantern)', 'Milo (with mug)', 'Both together'],
        explanation: 'Sunny holds the glowing lantern near the sign, so Sunny is the speaker.',
        hint: 'Check which character is actually holding a bright light.',
        retryHints: {
          1: 'Look at what Milo is holding—a warm mug does not light the trail.',
          2: 'Notice the word “my light”—only one friend holds the lantern.',
        },
      },
      {
        sceneId: 'c4-pot',
        swapKind: 'dialogue',
        backdrop: 'windowsill',
        prop: 'flowerpot',
        targetSide: 'right',
        left: { animal: 'owl', name: 'Ollie', mood: 'calm', bubble: 'Let us sweep up this soil together.' },
        right: { animal: 'bunny', name: 'Lulu', mood: 'worried' },
        options: [
          {
            id: 'butterfly',
            label: 'Look at that purple butterfly!',
            bubble: 'Look at that purple butterfly!',
            speaker: 'right',
            leftMood: 'curious',
            rightMood: 'happy',
            consequence: 'Lulu ignores the spilled soil and the ball beside the cracked pot.',
          },
          {
            id: 'ball',
            label: 'My ball bumped it—thanks for helping!',
            bubble: 'My ball bumped it—thanks for helping!',
            speaker: 'right',
            leftMood: 'happy',
            rightMood: 'calm',
            consequence: 'Lulu explains how her ball bumped the pot and gladly helps Ollie.',
          },
          {
            id: 'never',
            label: 'I never play with balls outside.',
            bubble: 'I never play with balls outside.',
            speaker: 'right',
            leftMood: 'worried',
            rightMood: 'curious',
            consequence: 'That goes against the ball resting right beside the cracked pot.',
          },
        ],
        answer: 1,
        prompt: 'Check the clues near the cracked pot. Which reply fits Lulu?',
        choices: ['Look at that purple butterfly!', 'My ball bumped it—thanks for helping!', 'I never play with balls outside.'],
        explanation: 'The ball beside the cracked pot explains what happened, and Lulu thanks Ollie.',
        hint: 'Notice what toy rolled right up against the cracked clay pot.',
        retryHints: {
          0: 'Ollie is offering to sweep up the soil right between them.',
          2: 'Look down by Lulu’s feet—there is a ball right next to the pot.',
        },
      },
    ],
  ),

  comicLesson(
    5,
    'Whose point of view?',
    'Infer each character’s perspective and intent from what they see or want.',
    'Compare what each character can see from their spot and how polite or harsh wording changes the listener.',
    'Draw two friends looking at a tall hill from opposite sides, and give each one a speech bubble.',
    [
      {
        sceneId: 'c5-oak',
        swapKind: 'speaker',
        backdrop: 'hill',
        prop: 'oak',
        targetSide: 'left',
        baseLine: 'Turn right by the oak—I can see the red bridge from up here!',
        left: { animal: 'owl', name: 'Ollie', mood: 'calm' },
        right: { animal: 'fox', name: 'Pip', mood: 'curious' },
        options: [
          {
            id: 'ollie',
            label: 'Ollie (on the branch)',
            bubble: 'Turn right by the oak—I can see the red bridge from up here!',
            speaker: 'left',
            leftMood: 'proud',
            rightMood: 'happy',
            consequence: 'From high on the oak branch, Ollie sees over the reeds and guides Pip.',
          },
          {
            id: 'pip',
            label: 'Pip (behind the reeds)',
            bubble: 'Turn right by the oak—I can see the red bridge from up here!',
            speaker: 'right',
            leftMood: 'curious',
            rightMood: 'worried',
            consequence: 'Tall reeds block Pip’s view below, so he cannot see the distant bridge.',
          },
          {
            id: 'both',
            label: 'Both at once',
            bubble: 'Turn right by the oak—I can see the red bridge from up here!',
            speaker: 'both',
            leftMood: 'curious',
            rightMood: 'curious',
            consequence: 'They are at different heights, so only one of them has the high view.',
          },
        ],
        answer: 0,
        prompt: 'Who can see the red bridge and speak this line?',
        choices: ['Ollie (on the branch)', 'Pip (behind the reeds)', 'Both at once'],
        explanation: 'Ollie sits high on the oak branch above the reeds, giving him a clear view of the bridge.',
        hint: 'Compare how high each animal is and what blocks the view on the ground.',
        retryHints: {
          1: 'Check the tall green reeds in front of Pip—they hide the bridge.',
          2: '“From up here” belongs to the character perched high in the tree.',
        },
      },
      {
        sceneId: 'c5-puddle',
        swapKind: 'dialogue',
        backdrop: 'cobble',
        prop: 'puddle',
        targetSide: 'right',
        left: { animal: 'duck', name: 'Sunny', mood: 'excited', bubble: 'What awesome weather for splashing!' },
        right: { animal: 'fox', name: 'Pip', mood: 'worried' },
        options: [
          {
            id: 'splash-books',
            label: 'Splash water straight onto my books!',
            bubble: 'Splash water straight onto my books!',
            speaker: 'right',
            leftMood: 'excited',
            rightMood: 'worried',
            consequence: 'Wet pages would soak the books Pip is shielding under his leaf.',
          },
          {
            id: 'dry-street',
            label: 'The street looks completely dry today.',
            bubble: 'The street looks completely dry today.',
            speaker: 'right',
            leftMood: 'curious',
            rightMood: 'curious',
            consequence: 'Both can see the wide puddle right between them.',
          },
          {
            id: 'keep-dry',
            label: 'Fun for you—I will keep my books dry!',
            bubble: 'Fun for you—I will keep my books dry!',
            speaker: 'right',
            leftMood: 'happy',
            rightMood: 'calm',
            consequence: 'Pip respects Sunny’s fun while explaining his goal to protect the books.',
          },
        ],
        answer: 2,
        prompt: 'Sunny loves puddles. Pip carries books. What might Pip say?',
        choices: [
          'Splash water straight onto my books!',
          'The street looks completely dry today.',
          'Fun for you—I will keep my books dry!',
        ],
        explanation: 'Different needs give them different views of rain: Sunny splashes while Pip protects his books.',
        hint: 'Look at what Pip is carrying and trying to shield from splashes.',
        retryHints: {
          0: 'Notice how Pip holds the leaf over his books to keep water off.',
          1: 'Sunny is splashing in a wide puddle right in front of Pip.',
        },
      },
      {
        sceneId: 'c5-paint',
        swapKind: 'dialogue',
        backdrop: 'studio',
        prop: 'paint',
        targetSide: 'right',
        left: { animal: 'bear', name: 'Bobo', mood: 'calm', bubble: 'I am painting tall pine trees.' },
        right: { animal: 'frog', name: 'Milo', mood: 'curious' },
        options: [
          {
            id: 'grab',
            label: 'Give me that jar right now!',
            bubble: 'Give me that jar right now!',
            speaker: 'right',
            leftMood: 'worried',
            rightMood: 'excited',
            consequence: 'Bobo pulls back surprised at the sudden demand.',
          },
          {
            id: 'share',
            label: 'May I share a dab of green when you pause?',
            bubble: 'May I share a dab of green when you pause?',
            speaker: 'right',
            leftMood: 'happy',
            rightMood: 'calm',
            consequence: 'Bobo smiles warmly and slides the green jar toward the middle.',
          },
          {
            id: 'broken',
            label: 'Green paint does not work on paper.',
            bubble: 'Green paint does not work on paper.',
            speaker: 'right',
            leftMood: 'curious',
            rightMood: 'sad',
            consequence: 'Bobo looks puzzled because he is already painting green pines.',
          },
        ],
        answer: 1,
        prompt: 'Milo needs green paint and wants to ask kindly. Which line fits?',
        choices: [
          'Give me that jar right now!',
          'May I share a dab of green when you pause?',
          'Green paint does not work on paper.',
        ],
        explanation: 'Asking politely respects Bobo’s painting and invites friendly sharing.',
        hint: 'Try each line and watch how Bobo reacts to Milo’s tone and intent.',
        retryHints: {
          0: 'Watch Bobo’s face—a harsh demand startles him instead of inviting sharing.',
          2: 'Milo wants to use the green paint for his leaf, not say it is broken.',
        },
      },
    ],
  ),
];
