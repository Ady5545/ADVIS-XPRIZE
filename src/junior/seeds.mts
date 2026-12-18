import type { Lesson, Stage, Step } from './learning.mts';

export type WindSeed = 'fluff' | 'wing' | 'acorn';
export type WaterSeed = 'coconut' | 'lotus' | 'stone';
export type FurSeed = 'burr' | 'smooth';
export type PodKind = 'green' | 'dry';
export type FairSeed = 'smooth' | 'wing' | 'fluff';
export type FairSetup = { readonly seed: FairSeed; readonly wind: 'gentle' | 'strong'; readonly height: 'low' | 'high' };

export type SeedVisual =
  | { readonly kind: 'seeds'; readonly mode: 'wind'; readonly initial: WindSeed; readonly solution: WindSeed }
  | { readonly kind: 'seeds'; readonly mode: 'water'; readonly initial: WaterSeed; readonly solution: WaterSeed }
  | { readonly kind: 'seeds'; readonly mode: 'fur'; readonly initial: FurSeed; readonly solution: FurSeed }
  | { readonly kind: 'seeds'; readonly mode: 'pod'; readonly initial: PodKind; readonly solution: PodKind }
  | { readonly kind: 'seeds'; readonly mode: 'fair'; readonly a: FairSetup; readonly bStart: FairSetup; readonly bSolution: FairSetup };

export const fairDist = (s: FairSetup): number =>
  s.seed === 'smooth' ? 1 : s.seed === 'wing' ? (s.wind === 'strong' ? 5 : 4) - (s.height === 'low' ? 2 : 0) : (s.wind === 'strong' ? 5 : 3) - (s.height === 'low' ? 1 : 0);

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];
type Spec = [prompt: string, visual: SeedVisual, choices: readonly [string, string, string], correct: 0 | 1 | 2, hint: string, explanation: string];
const seedLesson = (grade: Lesson['grade'], title: string, description: string, competency: string, teacher: string, transfer: string, steps: readonly [Spec, Spec, Spec]): Lesson =>
  ({ id: `seeds-${grade}`, version: 1, world: 'science', grade, art: 'seed', title, description, competency, teacher, transfer,
    steps: steps.map(([prompt, visual, choices, correct, hint, explanation], i): Step => ({ stage: STAGES[i], prompt, visual, choices: [...choices], correct, hint, explanation })) });
const fs = (seed: FairSeed, wind: FairSetup['wind'], height: FairSetup['height']): FairSetup => ({ seed, wind, height });

export const SEED_LESSONS: Lesson[] = [
  seedLesson(1, 'Fly on the Breeze', 'Test how wind carries light fluffy and winged seeds away from a parent plant.',
    'Connect light fluff and wing shapes with wind dispersal.',
    'Have learners blow gently on tissue paper beside a pebble before testing each seed on screen.',
    'Fold a tiny paper wing and drop it beside a dry bean from shoulder height; sketch where each lands.', [
      ['Tap Blow breeze with Dandelion fluff. Where does the fluffy seed land?', { kind: 'seeds', mode: 'wind', initial: 'fluff', solution: 'fluff' },
        ['Straight under the stem', 'Far across the meadow', 'Underground beside roots'], 1, 'Tap Blow breeze and follow the dashed flight arc.', 'Silky fluff catches moving air like a parachute and floats far across the meadow.'],
      ['Test Heavy acorn in the breeze. Why does it fall straight down?', { kind: 'seeds', mode: 'wind', initial: 'acorn', solution: 'acorn' },
        ['It is too heavy with no wings', 'Moving air lifts it backward', 'Hooks lock it to the stem'], 0, 'Switch to Heavy acorn, tap Blow breeze, and compare its shape.', 'A heavy acorn has no fluff or wing to catch moving air, so it drops below the stem.'],
      ['Compare Maple wing and Heavy acorn in the breeze. How does the wing help?', { kind: 'seeds', mode: 'wind', initial: 'wing', solution: 'wing' },
        ['It makes the seed heavier', 'It stops moving air', 'It catches air and spins away'], 2, 'Tap Blow breeze with Maple wing selected and watch where it lands.', 'The flat blade catches moving air and spins partway across the meadow away from shade.'],
    ]),
  seedLesson(2, 'Float Across the Stream', 'Drop seeds into moving water to see which ones float downstream to a new bank.',
    'Explain how trapped air helps water-dispersed seeds float to distant shores.',
    'Ask learners why riverside palms drop fruit into water rather than straight into crowded shade.',
    'Float a hollow walnut half and sink a small pebble in a bowl of water; draw both positions.', [
      ['Drop the Coconut in the water. Where does the stream carry it?', { kind: 'seeds', mode: 'water', initial: 'coconut', solution: 'coconut' },
        ['Straight to the riverbed', 'Floating to the far bank', 'Back up onto the branch'], 1, 'Tap Drop in water and watch the water surface ripples.', 'Air pockets in a fibrous coconut husk keep it floating so the stream carries it to the far shore.'],
      ['Try the Solid pit and drop it in water. What happens to a dense seed with no air pockets?', { kind: 'seeds', mode: 'water', initial: 'stone', solution: 'stone' },
        ['It glides to the island', 'It bounces back onto land', 'It sinks to the riverbed'], 2, 'Select Solid pit, tap Drop in water, and check the riverbed.', 'With no trapped air inside, the dense solid pit sinks straight down to the riverbed.'],
      ['Compare Lotus pod and Solid pit in water. Why can the lotus pod travel downstream?', { kind: 'seeds', mode: 'water', initial: 'lotus', solution: 'lotus' },
        ['Air spaces keep it floating', 'Sharp hooks grab river fish', 'Sunlight pulls it across'], 0, 'Drop Lotus pod in water and inspect the spongy holes inside it.', 'Spongy air spaces make the lotus pod light enough to ride the stream current.'],
    ]),
  seedLesson(3, 'Hitch a Ride on Fur', 'Watch how hooked burrs cling to passing animal fur while smooth seeds slide off.',
    'Relate tiny seed hooks to animal-fur dispersal across distance.',
    'Let learners press a strip of hook tape against wool fabric and compare it with a smooth marble.',
    'Press a small felt burr and a smooth bead against a wool sock; write which rides along when you walk.', [
      ['Tap Brush past when the bush holds Hooked burrs. What happens as the fox walks away?', { kind: 'seeds', mode: 'fur', initial: 'burr', solution: 'burr' },
        ['Burrs catch on fur and ride far', 'Burrs sink under the bush', 'Burrs dissolve in sunlight'], 0, 'Tap Brush past and check the fox’s coat in the far meadow.', 'Tiny hooks snag onto soft fur, letting the burrs ride to a new meadow before dropping off.'],
      ['Test Smooth bean with Brush past. Why does the smooth seed drop near the bush?', { kind: 'seeds', mode: 'fur', initial: 'smooth', solution: 'smooth' },
        ['It flies high in the breeze', 'It has no hooks to grip fur', 'The fox hides it in a stream'], 1, 'Select Smooth bean, tap Brush past, and check where the bean lands.', 'Without hooks or sticky coats, smooth beans slip right off fur beside the parent bush.'],
      ['Compare Hooked burr and Smooth bean. Which seed feature carries seeds to distant fields by fur?', { kind: 'seeds', mode: 'fur', initial: 'burr', solution: 'burr' },
        ['Extra-thick rock shell', 'Wide smooth water hull', 'Tiny hooks that snag fur'], 2, 'Test both seeds with Brush past and look closely at the burr edge.', 'Curved hooks catch on passing animal fur so seeds travel far from the parent plant.'],
    ]),
  seedLesson(4, 'Bursting Seed Pods', 'Test damp green and sun-dried pods to see how popping tension flings seeds outward.',
    'Describe how drying builds spring tension inside pods to launch seeds past parent shade.',
    'Compare a floppy green leaf strip with a bent dry twig to model stored spring tension.',
    'Bend a dry craft stick gently and watch a paper confetti bit hop off; sketch the launch arc.', [
      ['Tap Test pod on the sun-dried pod. Where do the seeds land?', { kind: 'seeds', mode: 'pod', initial: 'dry', solution: 'dry' },
        ['Under the parent shade', 'Flung out into open ground', 'Floating down a stream'], 1, 'Tap Test pod and follow the orange launch arcs.', 'The sun-dried pod snaps open with stored tension, flinging seeds out into open sunlit soil.'],
      ['Test the Green pod. Why does it fail to fling its seeds far?', { kind: 'seeds', mode: 'pod', initial: 'green', solution: 'green' },
        ['Damp walls lack snap tension', 'Animal fur holds it shut', 'Wind pushes seeds inward'], 0, 'Keep Green pod selected, tap Test pod, and read how the pod opens.', 'A damp green pod is too soft to build spring tension, so seeds drop beneath the stem.'],
      ['Compare Green and Dry pods. How does bursting help young seedlings grow?', { kind: 'seeds', mode: 'pod', initial: 'green', solution: 'dry' },
        ['It freezes soil around roots', 'It hides seeds inside bark', 'It spaces seeds past parent shade'], 2, 'Try Dry pod then Test pod and compare Shade with Open soil.', 'Launching seeds beyond the shaded canopy gives seedlings open light, water, and room to grow.'],
    ]),
  seedLesson(5, 'Fair Seed Wind Test', 'Keep wind speed and drop height equal between two tracks to test seed shape fairly.',
    'Identify confounded comparisons and isolate seed shape in a fair dispersal test.',
    'Compare both Wind and Drop height on Track B against Track A before reading distances.',
    'Design two paper-clip drop cards keeping release height and fan speed identical while testing only winged vs plain paper.', [
      ['Track A drops a Smooth seed in Gentle wind; Track B drops a Winged seed in Strong wind. Press Test both. Why is this unfair?',
        { kind: 'seeds', mode: 'fair', a: fs('smooth', 'gentle', 'high'), bStart: fs('wing', 'strong', 'high'), bSolution: fs('wing', 'strong', 'high') },
        ['Both seed shape and wind changed', 'Track A uses a smooth seed', 'Both tracks drop from High'], 0, 'Press Test both and check which Track B setting differs from Track A besides seed shape.', 'Track B changed wind speed too, mixing strong wind with the wing shape.'],
      ['Track A uses Strong wind and High drop. Tune Track B so only the seed type differs.',
        { kind: 'seeds', mode: 'fair', a: fs('smooth', 'strong', 'high'), bStart: fs('fluff', 'gentle', 'low'), bSolution: fs('fluff', 'strong', 'high') },
        ['B: Gentle wind, Low drop', 'B: Strong wind, Low drop', 'B: Strong wind, High drop'], 2, 'Match both wind speed and drop height on Track B to Track A, then press Test both.', 'Setting Track B to Strong wind and High drop leaves only seed shape different from Track A.'],
      ['Make the test fair for Gentle wind and High drop, then press Test both. How much farther does the Winged seed glide?',
        { kind: 'seeds', mode: 'fair', a: fs('smooth', 'gentle', 'high'), bStart: fs('wing', 'strong', 'low'), bSolution: fs('wing', 'gentle', 'high') },
        ['1 m farther (2 m vs 1 m)', '3 m farther (4 m vs 1 m)', 'Same distance (1 m vs 1 m)'], 1, 'Set Track B to Gentle and High first, press Test both, and subtract the two meter readings.', 'In the fair Gentle + High test, the Winged seed glides 4 m while the Smooth seed drops at 1 m (3 m farther).'],
    ]),
];
