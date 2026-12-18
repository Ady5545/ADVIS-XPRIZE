import { PYRAMID_LESSONS, type PyramidVisual } from './pyramids.mts';
import { MEANING_LESSONS, type MeaningVisual } from './meaning.mts';
import { POND_LESSONS, type PondVisual } from './pond.mts';
import { WHEEL_LESSONS, type WheelVisual } from './wheels.mts';
import { GLASS_LESSONS, type GlassVisual } from './glass.mts';
import { DIAL_LESSONS, type DialVisual } from './dials.mts';
import { SPELLING_LESSONS, type SpellingVisual } from './spelling.mts';
import { SEED_LESSONS, type SeedVisual } from './seeds.mts';
import { BRIDGE_LESSONS, type BridgeVisual } from './bridges.mts';
import { KITE_LESSONS, type KiteVisual } from './kites.mts';
import { COOKIE_LESSONS, type CookieVisual } from './cookies.mts';
import { KITTEN_LESSONS, type KittenVisual } from './kitten.mts';
import { MOON_LESSONS, type MoonVisual } from './moon.mts';
import { MAZE_LESSONS, type MazeVisual } from './mazes.mts';
import { BOUQUET_LESSONS, type BouquetVisual } from './bouquets.mts';
import { BUS_LESSONS, type BusVisual } from './bus.mts';
import { EDIT_LESSONS, type EditVisual } from './edits.mts';
import { RIVER_LESSONS, type RiverVisual } from './rivers.mts';
import { CRANE_LESSONS, type CraneVisual } from './cranes.mts';
import { DANCE_LESSONS, type DanceVisual } from './dance.mts';
import { PEG_LESSONS, type PegVisual } from './pegs.mts';
import { DICTIONARY_LESSONS, type DictionaryVisual } from './dictionary.mts';
import { CYCLE_LESSONS, type CycleVisual } from './cycles.mts';
import { SIGNAL_LESSONS, type SignalVisual } from './signals.mts';
import { FRAMING_LESSONS, type FramingVisual } from './framing.mts';
import { MARBLE_LESSONS, type MarbleVisual } from './marbles.mts';
import { ACTING_LESSONS, type ActingVisual } from './acting.mts';
import { MATERIAL_LESSONS, type MaterialVisual } from './materials.mts';
import { BELT_LESSONS, type BeltVisual } from './belts.mts';
import { FOLD_LESSONS, type FoldVisual } from './folds.mts';
import { TICKET_LESSONS, type TicketVisual } from './tickets.mts';
import { POSTER_LESSONS, type PosterVisual } from './posters.mts';
import { SOUND_LESSONS, type SoundVisual } from './sound.mts';
import { LOCK_LESSONS, type LockVisual } from './locks.mts';
import { PRINT_LESSONS, type PrintVisual } from './prints.mts';
import { CHANCE_LESSONS, type ChanceVisual } from './chance.mts';
import { MAIL_LESSONS, type MailVisual } from './mail.mts';
import { WIND_LESSONS, type WindVisual } from './wind.mts';
import { SORTER_LESSONS, type SorterVisual } from './sorter.mts';
import { POT_LESSONS, type PotVisual } from './pots.mts';
import { JUICE_LESSONS, type JuiceVisual } from './juice.mts';
import { POEM_LESSONS, type PoemVisual } from './poems.mts';
import { STATE_LESSONS, type StateVisual } from './states.mts';
import { LIFT_LESSONS, type LiftVisual } from './lifts.mts';
import { PUPPET_LESSONS, type PuppetVisual } from './puppets.mts';
import { PLOT_LESSONS, type PlotVisual } from './plots.mts';
import { RAMP_LESSONS, type RampVisual } from './ramps.mts';
import { TRACK_LESSONS, type TrackVisual } from './tracks.mts';
import { TILE_LESSONS, type TileVisual } from './tiles.mts';
import { PICNIC_LESSONS, type PicnicVisual } from './picnic.mts';
import { MELODY_LESSONS, type MelodyVisual } from './melody.mts';
import { CALENDAR_LESSONS, type CalendarVisual } from './calendar.mts';
import { FLOAT_LESSONS, type FloatVisual } from './float.mts';
import { ENDING_LESSONS, type EndingVisual } from './endings.mts';
import { LIGHT_LESSONS, type LightVisual } from './light.mts';
import { TRAIN_LESSONS, type TrainVisual } from './trains.mts';
import { PIXEL_LESSONS, type PixelVisual } from './pixels.mts';
import { WEAVE_LESSONS, type WeaveVisual } from './weave.mts';
import { BALANCE_LESSONS, type BalanceVisual } from './balance.mts';
import { SHELF_LESSONS, type ShelfVisual } from './shelf.mts';
import { MAGNET_LESSONS, type MagnetVisual } from './magnets.mts';
import { COMIC_LESSONS, type ComicVisual } from './comics.mts';
import { HOP_LESSONS, type HopVisual } from './hops.mts';
import { PIPE_LESSONS, type PipeVisual } from './pipes.mts';
import { SCENE_LESSONS, type SceneVisual } from './scenes.mts';
import { CHART_LESSONS, type ChartVisual } from './charts.mts';
import { PLACE_LESSONS, type PlaceVisual } from './place.mts';
import { MAP_LESSONS, type MapVisual } from './maps.mts';
import { WORD_LESSONS, type WordVisual } from './wordLab.mts';
import { BLOCK_LESSONS, type BlocksVisual } from './blocks.mts';
import { FLIPBOOK_LESSONS, type FlipbookVisual } from './flipbook.mts';
import { CLUE_LESSONS, type CluesVisual } from './clues.mts';
import { ROBOT_LESSONS, type RobotVisual } from './robot.mts';
import { RHYTHM_LESSONS, type RhythmVisual } from './rhythm.mts';
import { WEATHER_LESSONS, type WeatherVisual } from './weather.mts';
import { INVENT_LESSONS, type InventVisual } from './invent.mts';
import { CREATIVE_LESSONS, type CreativeVisual } from './creative.mts';
import type { World } from './worlds.mts';
import { MEASURE_LESSONS, type MeasureVisual } from './measure.mts';
import { HABITAT_LESSONS, type HabitatVisual } from './habitats.mts';
import { SENTENCE_LESSONS, type SentenceVisual } from './sentences.mts';
import { TIME_LESSONS, type ClockVisual } from './time.mts';
import { GARDEN_LESSONS } from './garden.mts';
import { LIFE_LESSONS, type LifeVisual } from './life.mts';
import { EXPLORE_LESSONS, type ExploreVisual } from './explore.mts';
import { SCIENCE_LESSONS, type ScienceVisual } from './science.mts';
import { SHOP_LESSON, type ShopVisual } from './shop.mts';

// Foundational learning content. Authored English prototype; not educator-validated.
export type Token = 'cookie' | 'kitten' | 'moon' | 'maze' | 'bouquet' | 'bus' | 'eraser' | 'river' | 'crane' | 'dancer' | 'pegboard' | 'dictionary' | 'chick' | 'beacon' | 'camera' | 'dispenser' | 'clapper' | 'sponge' | 'pulley' | 'origami' | 'ticket' | 'poster' | 'bell' | 'lockgate' | 'roller' | 'pouch' | 'letter' | 'windsock' | 'sorter' | 'vase' | 'jug' | 'quill' | 'ice' | 'lift' | 'puppet' | 'basket' | 'planter' | 'ramp' | 'paw' | 'mosaic' | 'calendar' | 'boat' | 'song' | 'storybook' | 'lamp' | 'train' | 'pixels' | 'balance' | 'loom' | 'shelf' | 'frog' | 'magnet' | 'bubble' | 'chart' | 'pipe' | 'easel' | 'sunflower' | 'letters' | 'abacus' | 'map' | 'pen' | 'hat' | 'cat' | 'pan' | 'cup' | 'lens' | 'film' | 'cubes' | 'weather' | 'robot' | 'drum' | 'tools' | 'palette' | 'ruler' | 'habitat' | 'clock' | 'flock12' | 'flock4' | 'flock8' | 'butterfly' | 'caterpillar' | 'egg' | 'chrysalis' | 'body' | 'island' | 'lever' | 'torch' | 'cloud' | 'globe' | 'coin' | 'pizza' | 'mango' | 'apple' | 'star' | 'circle' | 'triangle' | 'leaf' | 'seed' | 'water' | 'sprout' | 'flower' | 'bird' | 'sun' | 'book';
export type SharingVisual = {
  kind: 'sharing';
  item: 'mango' | 'pizza';
  total: number;
  people: number;
  fraction: boolean;
};
export type Visual =
  | MagnetVisual
  | BalanceVisual
  | LightVisual
  | TrainVisual
  | PyramidVisual
  | MeaningVisual
  | PondVisual
  | WheelVisual
  | GlassVisual
  | DialVisual
  | SpellingVisual
  | SeedVisual
  | BridgeVisual
  | KiteVisual
  | CookieVisual
  | KittenVisual
  | MoonVisual
  | MazeVisual
  | BouquetVisual
  | BusVisual
  | EditVisual
  | RiverVisual
  | CraneVisual
  | DanceVisual
  | PegVisual
  | DictionaryVisual
  | CycleVisual
  | SignalVisual
  | FramingVisual
  | MarbleVisual
  | ActingVisual
  | MaterialVisual
  | BeltVisual
  | FoldVisual
  | TicketVisual
  | PosterVisual
  | SoundVisual
  | LockVisual
  | PrintVisual
  | ChanceVisual
  | MailVisual
  | WindVisual
  | SorterVisual
  | PotVisual
  | JuiceVisual
  | PoemVisual
  | StateVisual
  | LiftVisual
  | PuppetVisual
  | PlotVisual
  | RampVisual
  | TrackVisual
  | TileVisual
  | PicnicVisual
  | MelodyVisual
  | CalendarVisual
  | FloatVisual
  | EndingVisual
  | PixelVisual
  | WeaveVisual
  | ShelfVisual
  | ComicVisual
  | HopVisual
  | SceneVisual
  | PipeVisual
  | ChartVisual
  | FlipbookVisual
  | PlaceVisual
  | MapVisual
  | WordVisual
  | BlocksVisual
  | CluesVisual
  | RobotVisual
  | RhythmVisual
  | WeatherVisual
  | InventVisual
  | CreativeVisual
  | MeasureVisual
  | HabitatVisual
  | SentenceVisual
  | ClockVisual
  | LifeVisual
  | ExploreVisual
  | ScienceVisual
  | ShopVisual
  | SharingVisual
  | { kind: 'groups'; groups: readonly (readonly Token[])[]; labels?: readonly string[]; spread?: boolean; takeAway?: number }
  | { kind: 'sequence'; items: readonly (Token | number | '?')[] }
  | { kind: 'story'; frames: readonly { token: Token; caption: string }[] };
export type Stage = 'Watch' | 'Try together' | 'Try on your own';
// Shuffle references only. Grading, feedback and drawings keep their authored indices.
export function answerOrder(count:number,random=Math.random){
  const order=Array.from({length:count},(_,i)=>i);
  for(let i=count-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [order[i],order[j]]=[order[j],order[i]];
  }
  return order;
}

export interface Step {
  stage: Stage; prompt: string; visual: Visual; choices: readonly string[];
  correct: number; explanation: string; hint: string; retryHints?: Readonly<Record<number, string>>;
}
export interface Lesson {
  id: string; version: 1; world: World; grade: 1 | 2 | 3 | 4 | 5; title: string;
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
function sharingLesson(grade: 2 | 3 | 4, title: string, description: string, teacher: string,
  transfer: string, examples: [number, number, number[]][]): Lesson {
  const item = grade === 2 ? 'mango' : 'pizza';
  const fraction = grade === 4;
  const stages: Stage[] = ['Watch', 'Try together', 'Try on your own'];
  const steps = examples.map(([total, people, options], index) => {
    const each = total / people;
    const unit = item === 'mango' ? 'mangoes' : 'equal pizza slices';
    const prompt = fraction
      ? 'Which fraction equals 1/' + people + ' of this pizza?'
      : 'Share ' + total + ' ' + unit + ' among ' + people + ' friends. How many each?';
    return step(stages[index], prompt, {kind:'sharing', item, total, people, fraction},
      options.map(n => fraction ? n + '/' + total : String(n)), options.indexOf(each),
      fraction ? each + ' of the ' + total + ' slices cover one share. ' + each + '/' + total + ' = 1/' + people + '.'
        : people + ' friends get ' + each + ' each. That makes ' + total + ' altogether.',
      fraction ? 'Give everyone the same amount. Count one share, then count all the slices.'
        : 'Give one to each friend. Keep going until everyone has the same amount and none are left.');
  });
  return {id:'sharing-' + grade, grade, version:1, world:'maths', title, description, steps,
    competency:description, art:item, teacher, transfer};
}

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
      { 0: 'Finding the leaf starts the story. Keep going to the end.', 1: 'Look one picture past the nest. What changes in the sky?' })]),
  sharingLesson(2, 'Share the mangoes', 'Make equal groups of whole objects.',
    'Deal counters one at a time. Ask how to check that everyone has the same number.',
    'Share 10 pebbles between two cups. Check that both cups have the same number.',
    [[4,2,[1,2,4]], [6,3,[2,3,6]], [6,2,[2,6,3]]]),
  sharingLesson(3, 'Pizza party', 'Share equal slices of one pizza.',
    'Show equal cuts on a paper circle. Ask why the slices must be the same size.',
    'Draw a rectangle with eight equal squares. Share them equally between four friends.',
    [[6,2,[2,3,6]], [8,4,[4,8,2]], [9,3,[3,6,9]]]),
  sharingLesson(4, 'Same share, different fractions', 'Find fractions that cover the same amount.',
    'Compare one share with the whole pizza. Keep the size of the whole fixed.',
    'Fold a paper strip in half, then into six equal parts. How many sixths cover half?',
    [[4,2,[1,2,3]], [6,3,[2,3,4]], [8,2,[2,3,4]]]),
  SHOP_LESSON,
  ...SCIENCE_LESSONS,
  ...LIFE_LESSONS,
  ...EXPLORE_LESSONS,
  ...GARDEN_LESSONS,
  ...TIME_LESSONS,
  ...SENTENCE_LESSONS,
  ...MEASURE_LESSONS,
  ...HABITAT_LESSONS,
  ...INVENT_LESSONS,
  ...CREATIVE_LESSONS,
  ...WEATHER_LESSONS,
  ...ROBOT_LESSONS,
  ...RHYTHM_LESSONS,
  ...CLUE_LESSONS,
  ...BLOCK_LESSONS,
  ...FLIPBOOK_LESSONS,
  ...WORD_LESSONS,
  ...PLACE_LESSONS,
  ...MAP_LESSONS,
  ...CHART_LESSONS,
  ...PIPE_LESSONS,
  ...SCENE_LESSONS,
  ...HOP_LESSONS,
  ...MAGNET_LESSONS,
  ...COMIC_LESSONS,
  ...SHELF_LESSONS,
  ...BALANCE_LESSONS,
  ...WEAVE_LESSONS,
  ...LIGHT_LESSONS,
  ...TRAIN_LESSONS,
  ...PIXEL_LESSONS,
  ...MELODY_LESSONS,
  ...CALENDAR_LESSONS,
  ...FLOAT_LESSONS,
  ...ENDING_LESSONS,
  ...PLOT_LESSONS,
  ...RAMP_LESSONS,
  ...TRACK_LESSONS,
  ...TILE_LESSONS,
  ...PICNIC_LESSONS,
  ...JUICE_LESSONS,
  ...POEM_LESSONS,
  ...STATE_LESSONS,
  ...LIFT_LESSONS,
  ...PUPPET_LESSONS,
  ...CHANCE_LESSONS,
  ...MAIL_LESSONS,
  ...WIND_LESSONS,
  ...SORTER_LESSONS,
  ...POT_LESSONS,
  ...TICKET_LESSONS,
  ...POSTER_LESSONS,
  ...SOUND_LESSONS,
  ...LOCK_LESSONS,
  ...PRINT_LESSONS,
  ...MARBLE_LESSONS,
  ...ACTING_LESSONS,
  ...MATERIAL_LESSONS,
  ...BELT_LESSONS,
  ...FOLD_LESSONS,
  ...PEG_LESSONS,
  ...DICTIONARY_LESSONS,
  ...CYCLE_LESSONS,
  ...SIGNAL_LESSONS,
  ...FRAMING_LESSONS,
  ...BUS_LESSONS,
  ...EDIT_LESSONS,
  ...RIVER_LESSONS,
  ...CRANE_LESSONS,
  ...DANCE_LESSONS,
  ...COOKIE_LESSONS,
  ...KITTEN_LESSONS,
  ...MOON_LESSONS,
  ...MAZE_LESSONS,
  ...BOUQUET_LESSONS,
  ...DIAL_LESSONS,
  ...SPELLING_LESSONS,
  ...SEED_LESSONS,
  ...BRIDGE_LESSONS,
  ...KITE_LESSONS,
  ...PYRAMID_LESSONS,
  ...MEANING_LESSONS,
  ...POND_LESSONS,
  ...WHEEL_LESSONS,
  ...GLASS_LESSONS,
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
