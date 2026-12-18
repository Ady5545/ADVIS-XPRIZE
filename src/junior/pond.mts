import type { Lesson, Stage, Step } from './learning.mts';

export type PondZone = 'edge' | 'surface' | 'bottom';
export type PondDiner = 'snail' | 'frog' | 'heron';
export type PondAnimal = 'fish' | 'beetle' | 'frog';
export type WebFocus = 'algae' | 'tadpole' | 'heron';
export type PondShift = 'herons' | 'frogs' | 'runoff';

export type PondVisual =
  | { readonly kind: 'pond'; readonly mode: 'zones'; readonly initial: PondZone; readonly solution: PondZone }
  | { readonly kind: 'pond'; readonly mode: 'food'; readonly initial: PondDiner; readonly solution: PondDiner }
  | { readonly kind: 'pond'; readonly mode: 'breathe'; readonly initial: PondAnimal; readonly solution: PondAnimal }
  | { readonly kind: 'pond'; readonly mode: 'web'; readonly initial: WebFocus; readonly solution: WebFocus }
  | { readonly kind: 'pond'; readonly mode: 'change'; readonly initial: PondShift; readonly solution: PondShift };

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];
type Spec = [prompt: string, visual: PondVisual, choices: readonly [string, string, string], correct: 0 | 1 | 2, hint: string, explanation: string];
const pondLesson = (grade: Lesson['grade'], title: string, description: string, competency: string, teacher: string, transfer: string, steps: readonly [Spec, Spec, Spec]): Lesson =>
  ({ id: `pond-${grade}`, version: 1, world: 'science', grade, art: 'frog', title, description, competency, teacher, transfer,
    steps: steps.map(([prompt, visual, choices, correct, hint, explanation], i): Step => ({ stage: STAGES[i], prompt, visual, choices: [...choices], correct, hint, explanation })) });

export const POND_LESSONS: Lesson[] = [
  pondLesson(1, 'Pond Zones', 'Explore the reedy edge, floating lily surface, and muddy bottom of a pond.',
    'Match pond plants and animals to the pond zone where they live.',
    'Point to the bank, water surface, and muddy floor before tapping Explore zone.',
    'Draw a side-view bowl of pond water, add one reed at the edge, a floating leaf on top, and a snail shell on the floor.', [
      ['Explore the Lily surface. Which broad leaf floats right on top of the water?', { kind: 'pond', mode: 'zones', initial: 'surface', solution: 'surface' },
        ['Tall cattail reed', 'Flat lily pad', 'Sunken pebble'], 1, 'Tap Explore zone while Lily surface is selected.', 'Wide flat lily pads float on the sunny pond surface to catch light.'],
      ['Check the Reedy edge. Which flying hunter rests on tall cattail stems?', { kind: 'pond', mode: 'zones', initial: 'surface', solution: 'edge' },
        ['Dragonfly', 'Bottom clam', 'Deep carp'], 0, 'Select Reedy edge and tap Explore zone to inspect the reeds.', 'Dragonflies perch on sunny cattail reeds along the shallow bank.'],
      ['Compare all three zones. Where do snails graze on soft mud and fallen leaves?', { kind: 'pond', mode: 'zones', initial: 'edge', solution: 'bottom' },
        ['High in dry reeds', 'Above the sunbeams', 'Along the muddy bottom'], 2, 'Try Muddy bottom with Explore zone and check the pond floor.', 'Pond snails crawl across the cool muddy bottom grazing on soft decay and algae.'],
    ]),
  pondLesson(2, 'Pond Meals', 'Watch pond animals feed to match grazers and hunters with their food.',
    'Distinguish plant-eating pond grazers from insect and fish hunters.',
    'Ask learners to predict what each animal eats before tapping Watch feed.',
    'Sort three paper cards—snail, frog, and heron—beside sketches of pondweed, a fly, and a minnow.', [
      ['Watch the Pond snail feed. What does it nibble off underwater stems?', { kind: 'pond', mode: 'food', initial: 'snail', solution: 'snail' },
        ['Buzzing pond flies', 'Green algae coating', 'Wading herons'], 1, 'Tap Watch feed with Pond snail selected.', 'Pond snails scrape soft green algae off stems and stones.'],
      ['Switch to Green frog and tap Watch feed. How does the frog catch its meal?', { kind: 'pond', mode: 'food', initial: 'snail', solution: 'frog' },
        ['Flicks its tongue at flies', 'Chews submerged pebbles', 'Drinks only rainwater'], 0, 'Choose Green frog, tap Watch feed, and follow the dashed arc.', 'A frog flicks its sticky tongue out to snag passing pond flies.'],
      ['Test Grey heron and compare all diners. Which bird stalks small fish in shallows?', { kind: 'pond', mode: 'food', initial: 'frog', solution: 'heron' },
        ['Pond snail', 'Tadpole', 'Grey heron'], 2, 'Select Grey heron and tap Watch feed to watch its beak.', 'A tall heron stands still in shallow water and dips its sharp beak for minnows.'],
    ]),
  pondLesson(3, 'Life Underwater', 'Dive below the surface to see how fish, diving beetles, and frogs breathe and move.',
    'Connect gills, trapped air bubbles, and webbed feet to underwater survival.',
    'Compare breathing underwater with gills against carrying or returning for air.',
    'Cup your hand like a webbed foot and push through a basin of water beside a straight finger to feel the extra push.', [
      ['Dive & watch Pond fish. How does a fish breathe without coming up for air?', { kind: 'pond', mode: 'breathe', initial: 'fish', solution: 'fish' },
        ['Through dry lungs', 'Using gills in water', 'With hollow feathers'], 1, 'Tap Dive & watch while Pond fish is active.', 'Water flows over feathery red gills that pull dissolved oxygen into the fish.'],
      ['Switch to Diving beetle and tap Dive & watch. How does it breathe below?', { kind: 'pond', mode: 'breathe', initial: 'fish', solution: 'beetle' },
        ['Carries a surface air bubble', 'Grows red fish gills', 'Sips oxygen from mud'], 0, 'Select Diving beetle and tap Dive & watch to inspect its shell.', 'A diving beetle traps a shiny air bubble at the surface and carries it underwater.'],
      ['Watch Pond frog swim underwater. Which feature gives its kick strong thrust?', { kind: 'pond', mode: 'breathe', initial: 'beetle', solution: 'frog' },
        ['Hard pointed beak', 'Tiny smooth scales', 'Wide webbed hind feet'], 2, 'Try Pond frog with Dive & watch and look at its back legs.', 'Skin stretched between its toes turns each frog kick into a wide paddle.'],
    ]),
  pondLesson(4, 'Pond Food Web', 'Trace golden energy arrows through connected plants, grazers, and hunters.',
    'Explain how energy starts with sunlight and branches across multiple links in a food web.',
    'Remind learners that one animal can feed more than one predator in a web.',
    'Loop yarn between sun, algae, snail, tadpole, frog, fish, and heron paper badges to build a branching web.', [
      ['Trace web on Algae. Where does the energy for every pond food path begin?', { kind: 'pond', mode: 'web', initial: 'algae', solution: 'algae' },
        ['Sunlight feeding green algae', 'Herons diving for fish', 'Mud settling at night'], 0, 'Tap Trace web with Algae focused and look at the top-left arrows.', 'Green algae and pondweed capture sunlight to make food at the base of the web.'],
      ['Focus Tadpole and tap Trace web. Why is this a web instead of one straight chain?', { kind: 'pond', mode: 'web', initial: 'algae', solution: 'tadpole' },
        ['Herons eat pond stones', 'Multiple hunters eat tadpoles', 'Algae hunts frogs'], 1, 'Select Tadpole, tap Trace web, and count the arrows leaving it.', 'Both frogs and fish feed on small grazers, branching energy along several paths.'],
      ['Focus Heron in the web. If frogs leave the pond, what can the heron still eat?', { kind: 'pond', mode: 'web', initial: 'tadpole', solution: 'heron' },
        ['Only dry reeds', 'Pure sunlight beams', 'Fish in the pond'], 2, 'Select Heron and tap Trace web to trace both arrows pointing to it.', 'Because a heron eats both fish and frogs, it can rely on fish when frogs drop.'],
    ]),
  pondLesson(5, 'Pond Balance', 'Test what happens to pond populations when one species or nutrient level shifts.',
    'Predict ripple effects across connected populations in a pond ecosystem.',
    'Compare the baseline bars with the shifted bars and look for up and down arrows.',
    'Place 4 bean counters each for algae, bugs, and frogs; remove half the frogs and adjust bugs by hand to model the ripple.', [
      ['Run More herons. Why do pond bugs rise when extra herons move in?', { kind: 'pond', mode: 'change', initial: 'herons', solution: 'herons' },
        ['Herons scatter bug eggs', 'Fewer frogs remain to eat bugs', 'Bugs chase the herons away'], 1, 'Tap Test change with More herons and compare the Frogs and Bugs bars.', 'Extra herons eat more frogs, leaving fewer frogs to keep pond bug numbers down.'],
      ['Test Fewer frogs. Which population grows quickly when frog numbers drop?', { kind: 'pond', mode: 'change', initial: 'herons', solution: 'frogs' },
        ['Pond bugs increase', 'Herons double at once', 'Algae turns to ice'], 0, 'Select Fewer frogs, tap Test change, and read the arrows.', 'With fewer frogs hunting them, pond insects survive and multiply quickly.'],
      ['Run Extra runoff. What happens first when fertilizer washes into the pond?', { kind: 'pond', mode: 'change', initial: 'frogs', solution: 'runoff' },
        ['Fish grow tall legs', 'Sunlight vanishes in the sky', 'Algae blooms thick on top'], 2, 'Try Extra runoff with Test change and look at the pond surface and Algae bar.', 'Extra nutrients make surface algae bloom thickly, shading deeper plants below.'],
    ]),
];
