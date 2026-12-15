// Foundational learning content. Authored English prototype; not educator-validated.
export type Token = 'mango' | 'apple' | 'star' | 'circle' | 'triangle' | 'leaf' | 'seed' | 'water' | 'sprout' | 'flower' | 'bird' | 'sun' | 'book';
export type Visual =
  | { kind: 'groups'; groups: readonly (readonly Token[])[]; labels?: readonly string[]; spread?: boolean; takeAway?: number }
  | { kind: 'sequence'; items: readonly (Token | number | '?')[] }
  | { kind: 'story'; frames: readonly { token: Token; caption: string }[] };
export type Stage = 'Watch' | 'Try together' | 'Try on your own';
export interface Step {
  stage: Stage; prompt: string; visual: Visual; choices: readonly string[];
  correct: number; explanation: string; hint: string; retryHints?: Readonly<Record<number, string>>;
}
export interface Lesson {
  id: string; version: 1; world: 'maths' | 'story'; grade: 1; title: string;
  description: string; competency: string; art: Token; teacher: string; transfer: string;
  steps: readonly Step[];
}
const group = (token: Token, n: number): Token[] => Array.from({ length: n }, () => token);
const groups = (a: Token[], b?: Token[], spread = false): Visual =>
  ({ kind: 'groups', groups: b ? [a,b] : [a], labels: b ? ['A', 'B'] : undefined, spread });
const takeAway = (token: Token, n: number, remove: number): Visual => ({kind:'groups',groups:[group(token,n)],takeAway:remove});
const sequence = (...items: (Token | number | '?')[]): Visual => ({kind:'sequence',items});
const story = (...frames: {token: Token; caption: string}[]): Visual => ({kind:'story',frames});
const step = (stage: Stage, prompt: string, visual: Visual, choices: string[], correct: number, explanation: string, hint: string, retryHints?: Step['retryHints']): Step =>
  ({stage,prompt,visual,choices,correct,explanation,hint,retryHints});

export function retryHint(step: Step, choice: number): string {
  if (!Number.isInteger(choice) || choice < 0 || choice >= step.choices.length || choice === step.correct) return step.hint;
  return step.retryHints?.[choice] ?? step.hint;
}

const make = (id: string, world: Lesson['world'], title: string, description: string, competency: string, art: Token, teacher: string, transfer: string, steps: Step[]): Lesson =>
  ({id,world,title,description,competency,art,teacher,transfer,steps,grade:1,version:1});
const count = (stage: Stage, token: Token, n: number, choices: string[]): Step =>
  step(stage,'How many can you count?',groups(group(token,n)),choices,choices.indexOf(String(n)), 'There are '+n+'. Say one number for each object.', 'Point to each object once. Count slowly.',
    choices.map(value => Number(value) < n
      ? 'Check for one you missed. Start at one end and point as you go.'
      : 'Try moving your finger to a new object each time you say a number.'));
const compare = (stage: Stage, token: Token, a: number,b: number,spread=false): Step =>
  step(stage,'Which group has more?',groups(group(token,a),group(token,b),spread),['Group A','Group B','Same amount'],a>b?0:b>a?1:2,
    a===b?'Each object has a partner. Both groups have the same number.': 'Match one from each group. '+(a>b?'A':'B')+' has '+Math.abs(a-b)+' left over.',
    'Match one object from A with one from B. Which group has objects left?',
    { 0: 'Give each object in A a partner from B. Does A have any left?',
      1: 'Give each object in B a partner from A. Does B have any left?',
      2: 'Make pairs across the groups. Check for anything without a partner.' });
const plantStory = story({token:'seed',caption:'Mina plants a seed.'},{token:'water',caption:'She waters it.'},{token:'sprout',caption:'A little sprout grows.'});
const birdStory = story({token:'bird',caption:'A bird finds a dry leaf.'},{token:'leaf',caption:'It takes the leaf to its nest.'},{token:'sun',caption:'The sun goes down.'});
export const LESSONS: readonly Lesson[] = [
  make('count','maths','Count with me','Find out how many.','Count whole numbers with one-to-one correspondence.','star','Ask children to count real objects aloud, then show a new group of four or seven objects without the screen.',
    'Count the buttons on a shirt. Touch each one as you count.',[
    count('Watch','star',3,['2','3','4']), count('Try together','mango',5,['4','6','5']),count('Try on your own','apple',7,['7','6','8'])]),
  make('compare','maths','Which has more?','Pair up two groups.','Compare and order whole-number quantities.','mango','Have the class predict A, B or same. Pair counters physically. For an independent check, use different objects and quantities, away from the screen.',
    'Pair up spoons and cups. Which has more, or does each have a partner?',[
    compare('Watch','mango',4,6), compare('Try together','mango',4,4,true),compare('Try on your own','star',6,3,true)]),
  make('match','maths','Number detectives','Match a quantity to its number.','Read numerals and connect symbols to quantities.','apple','Show a numeral card and ask children to build the same quantity using stones or sticks.',
    'Write a number from one to nine. Put that many pencils beside it.',[
    step('Watch','Which number names these apples?',groups(group('apple',2)),['1','2','3'],1,'Two apples go with the number 2.','Count the apples.'),count('Try together','leaf',6,['5','7','6']),count('Try on your own','star',8,['9','8','7'])]),
  make('patterns','maths','Pattern parade','Find what comes next.','Recognize and extend repeating patterns.','triangle','Build a pattern with claps and taps. Ask learners to create a new repeating pattern.',
    'Clap, tap, tap. Repeat the pattern and let a friend carry it on.',[
    step('Watch','What comes next?',sequence('circle','triangle','circle','?'),['Circle','Triangle','Star'],1,'Circle, triangle repeats. A triangle comes next.','Say the repeating pair.'),
    step('Try together','What comes next?',sequence('star','leaf','leaf','star','leaf','?'),['Star','Circle','Leaf'],2,'Star, leaf, leaf repeats. One more leaf finishes the group.','Look at the first three objects.'),
    step('Try on your own','What comes next?',sequence('triangle','circle','triangle','circle','?'),['Triangle','Star','Circle'],0,'The triangle and circle repeat in order.','Find the repeating pair.',
      { 1: 'Check which shapes appear in the first pair.', 2: 'You just saw that shape. Which shape starts each pair?' })]),
  make('order','maths','Number trail','Follow the counting path.','Order consecutive whole numbers.','circle','Ask learners to arrange shuffled number cards and explain the missing number.',
    'Write the numbers one to ten in order. Cover one and ask a friend which is missing.',[
    step('Watch','Which number is missing?',sequence(1,2,'?',4),['2','3','5'],1,'One, two, three, four. Three fills the gap.','Count aloud from one.'),
    step('Try together','Which number is missing?',sequence(4,'?',6,7),['3','6','5'],2,'Five comes between four and six.','Count forwards from four.'),
    step('Try on your own','Which number comes next?',sequence(6,7,8,'?'),['9','7','10'],0,'Nine comes after eight.','Count one more than eight.')]),
  make('addition','maths','Put them together','Join two groups.','Represent addition as joining quantities.','mango','Use two groups of physical counters, join them, and ask learners to count the combined set.',
    'Put two pencils beside four more. How many do you have altogether?',[
    step('Watch','There are 2 mangoes here and 3 there. How many altogether?',groups(group('mango',2),group('mango',3)),['4','5','6'],1,'2 + 3 = 5. Count all the mangoes.','Count both groups, not just one.'),
    step('Try together','How many stars altogether?',groups(group('star',4),group('star',2)),['7','5','6'],2,'4 + 2 = 6. Joining makes six.','Start at four and count two more.'),
    step('Try on your own','How many apples altogether?',groups(group('apple',3),group('apple',4)),['7','6','8'],0,'3 + 4 = 7. There are seven apples.','Count the two groups together.')]),
  make('subtract','maths','Take some away','Find how many are left.','Represent subtraction as taking away.','leaf','Use real objects and remove the stated quantity before asking how many remain.',
    'Hold up seven fingers. Fold down two. How many are still up?',[
    step('Watch','There are 5 leaves. Imagine taking away 2. How many remain?',takeAway('leaf',5,2),['2','3','4'],1,'5 − 2 = 3. Three leaves remain.','Count five, then cover two.'),
    step('Try together','There are 6 stars. Take away 1. How many remain?',takeAway('star',6,1),['7','5','4'],1,'6 − 1 = 5. Five stars remain.','Count back one from six.'),
    step('Try on your own','There are 8 apples. Take away 3. How many remain?',takeAway('apple',8,3),['4','6','5'],2,'8 − 3 = 5. Five apples remain.','Count back three from eight.')]),
  make('pictures','story','A seed grows','Listen and follow a picture story.','Recall and sequence events in an oral story.','sprout','Read the story aloud. Ask children to retell it in their own words; later use a new story and listen for beginning, middle and end.',
    'Ask someone to tell you a short story. Draw what happened first, next and last.',[
    step('Watch','What does Mina plant?',plantStory,['A flower','A seed','A bird'],1,'Mina plants a seed at the start.','Look at the first picture.'),
    step('Try together','What happens after Mina plants the seed?',plantStory,['She waters it','The sun goes down','She finds a bird'],0,'She waters the seed before the sprout grows.','Look at the middle picture.'),
    step('Try on your own','What does the bird do after finding a leaf?',birdStory,['It plants a seed','It reads a book','It takes the leaf to its nest'],2,'The bird takes the leaf to its nest.','Look for what happens second.')]),
  make('words','story','Picture words','Connect everyday pictures and words.','Recognize familiar vocabulary in context.','book','Say each word aloud, then ask children to point to or name a different example in the room.',
    'Point to three things in the room. Say the name of each one.',[
    step('Watch','Which word names the picture?',groups(['sun']),['Book','Sun','Leaf'],1,'This is the sun.','Think of what lights the sky.'),
    step('Try together','Which word names the picture?',groups(['bird']),['Bird','Seed','Apple'],0,'This is a bird.','It has wings.'),
    step('Try on your own','Which word names the picture?',groups(['flower']),['Mango','Water','Flower'],2,'This is a flower.','It can grow on a plant.')]),
  make('retell','story','First, next, last','Make sense of story order.','Use temporal words to sequence events.','bird','Ask children to retell a different three-event story without copying the screen. Listen to their own words, not just a multiple-choice answer.',
    'Tell a friend how you got ready today. Use first, next and last.',[
    step('Watch','What happens first?',plantStory,['Mina plants a seed','A sprout grows','Mina waters it'],0,'First Mina plants the seed.','Look at the first picture.'),
    step('Try together','What happens last?',plantStory,['Mina waters it','A sprout grows','Mina plants a seed'],1,'Last, a little sprout grows.','Look at the last picture.'),
    step('Try on your own','Which event happens last in this new story?',birdStory,['The bird finds a leaf','The bird takes the leaf','The sun goes down'],2,'The sun goes down at the end of the story.','Follow the pictures from left to right.',
      { 0: 'Finding the leaf starts the story. Keep going to the end.', 1: 'Look one picture past the nest. What changes in the sky?' })])
];

export const STORAGE_KEY = 'advis.junior.progress.v1';
export type Progress = Record<string, { version: number; next: number; complete: boolean }>;
export function sanitizeProgress(raw: unknown): Progress {
  const out: Progress = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const input = raw as Record<string, unknown>;
  for (const lesson of LESSONS) {
    const item = input[lesson.id];
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const v = item as Record<string, unknown>;
    if (v.version !== lesson.version || typeof v.next !== 'number' || !Number.isInteger(v.next) || v.next < 0 || v.next >= lesson.steps.length || typeof v.complete !== 'boolean') continue;
    if (v.complete && v.next !== lesson.steps.length-1) continue;
    out[lesson.id] = {version:lesson.version,next:v.next,complete:v.complete};
  }
  return out;
}
export function advanceProgress(progress: Progress, lesson: Lesson, index: number): Progress {
  const canonical = LESSONS.find(l => l.id === lesson.id && l.version === lesson.version);
  if (!canonical || !Number.isInteger(index) || index < 0 || index >= canonical.steps.length) return progress;
  const existing = sanitizeProgress(progress)[lesson.id];
  // Only advance from the next unlocked step; replay never erases completion.
  if (index > (existing?.next ?? 0)) return progress;
  const complete = index === canonical.steps.length-1 || Boolean(existing?.complete);
  const next = complete ? canonical.steps.length-1 : Math.max(existing?.next ?? 0,index+1);
  return {...progress,[lesson.id]:{version:canonical.version,next,complete}};
}
export function readProgress(storage: Pick<Storage,'getItem'>): Progress {
  try { const raw=storage.getItem(STORAGE_KEY); return raw && raw.length<=20000 ? sanitizeProgress(JSON.parse(raw)) : {}; }
  catch {return {};}
}
export function writeProgress(storage: Pick<Storage,'setItem'>, progress: Progress): boolean {
  try {storage.setItem(STORAGE_KEY,JSON.stringify(sanitizeProgress(progress)));return true;} catch {return false;}
}
