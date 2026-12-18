import type { Lesson, Stage } from './learning.mts';

export type TrackAnimal = 'duck' | 'dog' | 'cat' | 'deer' | 'rabbit' | 'bird';
export const ANIMAL_INFO: Record<TrackAnimal, { name: string; trait: string }> = {
  duck: { name: 'Duck', trait: '3 front toes joined by smooth webbing' },
  dog: { name: 'Dog', trait: '4 toes with blunt claws ahead of each pad' },
  cat: { name: 'Cat', trait: '4 round toes with claws tucked away' },
  deer: { name: 'Deer', trait: '2 pointed hoof halves in a split shape' },
  rabbit: { name: 'Rabbit', trait: '2 long hind prints ahead of 2 small front paws' },
  bird: { name: 'Sparrow', trait: '3 thin front toes and 1 back toe' },
};
export type TrackClue = { readonly label: string; readonly x: number; readonly y: number; readonly order: 1 | 2 | 3; readonly note: string };
export type TrackVisual =
  | { readonly kind: 'tracks'; readonly mode: 'match'; readonly target: TrackAnimal; readonly options: readonly [TrackAnimal, TrackAnimal, TrackAnimal] }
  | { readonly kind: 'tracks'; readonly mode: 'direction'; readonly animal: TrackAnimal; readonly dir: 'left' | 'right' }
  | { readonly kind: 'tracks'; readonly mode: 'stride'; readonly animal: TrackAnimal; readonly gap: 1 | 2 | 4 }
  | { readonly kind: 'tracks'; readonly mode: 'overlap'; readonly trailA: TrackAnimal; readonly trailB: TrackAnimal; readonly top: 'A' | 'B' }
  | { readonly kind: 'tracks'; readonly mode: 'timeline'; readonly scene: 0 | 1 | 2; readonly clues: readonly TrackClue[] };

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];
type TrackStep = { readonly prompt: string; readonly visual: TrackVisual; readonly choices: readonly [string, string, string]; readonly correct: 0 | 1 | 2; readonly hint: string; readonly explanation: string };

function makeTrackLesson(grade: Lesson['grade'], title: string, description: string, competency: string, teacher: string, transfer: string, steps: readonly [TrackStep, TrackStep, TrackStep]): Lesson {
  return { id: `tracks-${grade}`, version: 1, world: 'science', grade, art: 'paw', title, description, competency, teacher, transfer, steps: steps.map((s, i) => ({ stage: STAGES[i], ...s })) };
}

export const TRACK_LESSONS: Lesson[] = [
  makeTrackLesson(1, 'Animal Track Match', 'Match mud prints by counting toes, claws, webbing, and hooves.',
    'Identify animals from illustrated track shapes using toe, claw, web, and hoof clues.',
    'Ask learners to describe the mud print before pressing an animal button to compare.',
    'Press a hand lightly into damp sand, then draw a webbed bird foot beside it on paper.', [
      { prompt: 'Which animal matches this webbed print?',
        visual: { kind: 'tracks', mode: 'match', target: 'duck', options: ['duck', 'dog', 'deer'] },
        choices: ['Duck', 'Dog', 'Deer'], correct: 0,
        hint: 'Count the three front toes joined by smooth skin for swimming.',
        explanation: 'Three front toes joined by smooth webbing belong to a duck.' },
      { prompt: 'Four round toes and zero claw marks! Who walked past?',
        visual: { kind: 'tracks', mode: 'match', target: 'cat', options: ['dog', 'cat', 'duck'] },
        choices: ['Dog', 'Cat', 'Duck'], correct: 1,
        hint: 'Compare both four-toed paws closely. One pet tucks its claws inside while walking.',
        explanation: 'Cats retract their claws as they walk, leaving four round toe pads without claw tips.' },
      { prompt: 'Two pointed halves split down the middle. Whose track is this?',
        visual: { kind: 'tracks', mode: 'match', target: 'deer', options: ['bird', 'rabbit', 'deer'] },
        choices: ['Sparrow', 'Rabbit', 'Deer'], correct: 2,
        hint: 'Look for the woodland runner with a two-part pointed hoof.',
        explanation: 'A deer has a split cloven hoof that leaves two pointed halves.' },
    ]),
  makeTrackLesson(2, 'Which Way Did It Go?', 'Use toe tips, hoof points, and hind feet to find travel direction.',
    'Determine an animal’s direction of travel from track orientation and foot placement.',
    'Have learners line up the test arrow with the sharp tips or front toes of the mud prints.',
    'Stamp shoe prints across newspaper toward one wall and ask a partner which way you walked.', [
      { prompt: 'Deer hooves narrow to a sharp point at the front. Which way did this deer walk?',
        visual: { kind: 'tracks', mode: 'direction', animal: 'deer', dir: 'right' },
        choices: ['Walked left ←', 'Walked right →', 'Stood still'], correct: 1,
        hint: 'Test both direction arrows and check which way the pointed hoof tips aim.',
        explanation: 'Every split hoof narrows toward the right, showing the deer walked right.' },
      { prompt: 'A duck’s three webbed toes point forward as it waddles. Where was it heading?',
        visual: { kind: 'tracks', mode: 'direction', animal: 'duck', dir: 'left' },
        choices: ['Walked left ←', 'Walked right →', 'Flew straight up'], correct: 0,
        hint: 'Line up the wide fan of three webbed toes against the left and right test stamps.',
        explanation: 'All three webbed toes fan toward the left, showing the duck waddled left.' },
      { prompt: 'In each rabbit hop, the two long hind feet land ahead of the small front paws. Which way did it hop?',
        visual: { kind: 'tracks', mode: 'direction', animal: 'rabbit', dir: 'right' },
        choices: ['Hopped up ↑', 'Hopped left ←', 'Hopped right →'], correct: 2,
        hint: 'Spot the pair of long oval prints in each hop cluster—they land in front.',
        explanation: 'The two long hind prints sit on the right side of each hop cluster, so the rabbit hopped right.' },
    ]),
  makeTrackLesson(3, 'Walk, Trot, or Bound?', 'Match gaps to a model of three paces.',
    'Compare stride spacing along a scale to tell slow walks, steady trots, and fast bounds apart.',
    'Use this model key only. In nature, the space between tracks alone cannot tell us the exact pace.',
    'Chalk five slow heel-to-toe marks and five big leaps outdoors, then compare both gap sizes.', [
      { prompt: 'Each dog print sits 1 mark apart on the mud ruler. Which pace left this trail?',
        visual: { kind: 'tracks', mode: 'stride', animal: 'dog', gap: 1 },
        choices: ['Fast bound', 'Steady trot', 'Slow walk'], correct: 2,
        hint: 'Try each pace arc from the first paw. Tight 1-mark spacing means unhurried steps.',
        explanation: 'In this model, the walk arc lands on every mark, just like the paws.' },
      { prompt: 'Look at the wide 4-mark gaps between hoof prints. How was the deer moving?',
        visual: { kind: 'tracks', mode: 'stride', animal: 'deer', gap: 4 },
        choices: ['Fast bound', 'Slow walk', 'Standing still'], correct: 0,
        hint: 'Test the pace arcs along the ruler and notice how far the animal leapt between prints.',
        explanation: 'The bound arc spans four marks in this model. It matches the hoof prints.' },
      { prompt: 'These paw prints land evenly 2 marks apart, between a walk and a bound. Which model pace fits?',
        visual: { kind: 'tracks', mode: 'stride', animal: 'dog', gap: 2 },
        choices: ['Slow walk', 'Steady trot', 'Fast bound'], correct: 1,
        hint: 'Check which stride arc lands cleanly on every paw at marks 1, 3, 5, 7, and 9.',
        explanation: 'Even 2-mark spacing matches a steady trot—longer than a walk yet shorter than a bound.' },
    ]),
  makeTrackLesson(4, 'Who Crossed First?', 'Inspect overlapping prints where two trails cross to order them.',
    'Infer which animal passed earlier or later by checking which overlapping print is unbroken on top.',
    'Focus on the crossing ring: the later animal stamps an unbroken print across the earlier one.',
    'Draw two crossing chalk paths, then draw one whole footprint over the crossing to show who came second.', [
      { prompt: 'Deer and dog trails cross in the middle. Who walked past FIRST?',
        visual: { kind: 'tracks', mode: 'overlap', trailA: 'deer', trailB: 'dog', top: 'B' },
        choices: ['Dog', 'Deer', 'Both at once'], correct: 1,
        hint: 'Inspect the middle crossing. The earlier print is cut underneath the unbroken one.',
        explanation: 'The dog paw lies whole on top of the deer hoof, proving the deer walked past first.' },
      { prompt: 'A duck and a cat crossed the wet bank. Which animal arrived SECOND?',
        visual: { kind: 'tracks', mode: 'overlap', trailA: 'duck', trailB: 'cat', top: 'A' },
        choices: ['Cat', 'Neither animal', 'Duck'], correct: 2,
        hint: 'Inspect the crossing and find the print whose outline stays completely whole.',
        explanation: 'The duck’s webbed print cuts cleanly across the cat paw below, so the duck arrived second.' },
      { prompt: 'Sparrow and rabbit tracks meet in the centre. What proves the rabbit came later?',
        visual: { kind: 'tracks', mode: 'overlap', trailA: 'bird', trailB: 'rabbit', top: 'B' },
        choices: ['The rabbit print lies whole on top of the bird print', 'Sparrows only fly', 'Rabbit prints are smaller'], correct: 0,
        hint: 'Check the overlap ring and compare which track edge is unbroken.',
        explanation: 'Because the rabbit’s hind print is crisp and unbroken on top of the sparrow track, the rabbit passed later.' },
    ]),
  makeTrackLesson(5, 'Mud Detective Timeline', 'Combine rain pits, stride shifts, and overlaps to order events.',
    'Reconstruct a sequence of riverbank events using weather marks, stride changes, and track overlap.',
    'Inspect all three clue spots before placing the events in order from earliest to latest.',
    'Sketch a three-clue mud mystery with rain dots, a jump shift, and an overlap for a friend to decode.', [
      { prompt: 'A rain shower pitted the soft mud. Which event happened LAST?',
        visual: { kind: 'tracks', mode: 'timeline', scene: 0, clues: [
          { label: 'Rain dots', x: 180, y: 44, order: 2, note: 'Raindrop pits dot the open mud.' },
          { label: 'Deer print', x: 96, y: 102, order: 1, note: 'Deer hoof hollow has raindrop pits inside.' },
          { label: 'Dog print', x: 264, y: 102, order: 3, note: 'Dog paw edges are smooth with no rain pits.' }] },
        choices: ['The deer walked past', 'The rain fell', 'The dog walked past'], correct: 2,
        hint: 'Check inside both prints for tiny raindrop pits—only tracks made before rain get pitted.',
        explanation: 'Rain pitted the deer print, whereas the dog print is smooth, so the dog walked past after the rain.' },
      { prompt: 'The rabbit went right. What can we tell from the crossing?',
        visual: { kind: 'tracks', mode: 'timeline', scene: 1, clues: [
          { label: 'Left hops', x: 76, y: 102, order: 1, note: 'Rabbit hops sit close together on the left.' },
          { label: 'Middle crossing', x: 176, y: 102, order: 2, note: 'Crisp dog paw sits whole on top of the rabbit track.' },
          { label: 'Right leaps', x: 288, y: 102, order: 3, note: 'Rabbit tracks jump far apart toward the right.' }] },
        choices: ['Rain washed away the rabbit', 'The dog crossed after the rabbit passed that spot', 'The rabbit walked backwards'], correct: 1,
        hint: 'Compare the middle overlap edges with how the rabbit spacing changes to the right.',
        explanation: 'The dog paw covers a rabbit print. This puts the dog later at the crossing.' },
      { prompt: 'Which order fits the prints and rain marks?',
        visual: { kind: 'tracks', mode: 'timeline', scene: 2, clues: [
          { label: 'Cat overlap', x: 204, y: 102, order: 3, note: 'Cat paw lies whole and smooth on top of sparrow toes.' },
          { label: 'Deer & rain', x: 76, y: 102, order: 1, note: 'Deer hoof has rain pits dotted inside.' },
          { label: 'Sparrow print', x: 154, y: 102, order: 2, note: 'Sparrow toes are smooth, cut under the cat paw.' }] },
        choices: ['Deer → Rain → Sparrow → Cat', 'Cat → Sparrow → Rain → Deer', 'Rain → Cat → Deer → Sparrow'], correct: 0,
        hint: 'Begin with the print pitted by rain, then check which smooth track lies whole on top.',
        explanation: 'Deer walked before rain (pitted hoof), sparrow walked after rain (smooth toes), and cat stepped last on top of the sparrow print.' },
    ]),
];
