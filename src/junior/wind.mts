import type { Lesson, Stage, Step } from './learning.mts';

export type WindDir = 'calm' | 'right' | 'left';
export type WindPower = 'calm' | 'gentle' | 'strong';
export type SailSize = 'none' | 'small' | 'wide';
export type ShelterKind = 'open' | 'low' | 'tall';
export type WindMode = 'sock' | 'push' | 'sail' | 'shelter' | 'fair';
export type WindState = { readonly dir: WindDir; readonly power: WindPower; readonly sail: SailSize; readonly shelter: ShelterKind };
export type WindVisual = { readonly kind: 'wind'; readonly mode: WindMode; readonly initial: WindState; readonly solution: WindState; readonly compare?: WindState };

const s = (dir: WindDir, power: WindPower, sail: SailSize = 'none', shelter: ShelterKind = 'open'): WindState => ({ dir, power, sail, shelter });
export function windReach(mode: WindMode, st: WindState): 0 | 1 | 2 | 3 {
  const p = st.dir === 'calm' || st.power === 'calm' ? 0 : st.power === 'gentle' ? 1 : 2;
  if (!p || st.shelter === 'tall') return 0;
  if (st.shelter === 'low') return 1;
  if (mode !== 'fair' && mode !== 'sail') return p;
  const g = st.sail === 'none' ? 0 : st.sail === 'small' ? 1 : 2;
  if (mode === 'sail') return g;
  return g === 0 ? 0 : p === 2 && g === 2 ? 3 : p === 1 && g === 1 ? 1 : 2;
}
export const fairDiffs = (a: WindState, b: WindState): string[] =>
  [...(a.sail !== b.sail ? ['sail'] : []), ...(a.power !== b.power ? ['wind'] : []), ...(a.shelter !== b.shelter ? ['path'] : [])];

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];
type WindStep = Omit<Step, 'stage' | 'visual'> & { readonly visual: WindVisual };
const windLesson = (grade: Lesson['grade'], title: string, description: string, competency: string, teacher: string, transfer: string, steps: readonly [WindStep, WindStep, WindStep]): Lesson =>
  ({ id: `wind-${grade}`, version: 1, world: 'science', grade, art: 'windsock', title, description, competency, teacher, transfer,
    steps: steps.map((item, i): Step => ({ ...item, stage: STAGES[i] })) });

export const WIND_LESSONS: Lesson[] = [
  windLesson(1, 'Follow the Windsock', 'Watch how a windsock and leaves show which way air moves.',
    'Read wind direction from how a windsock points and droops.',
    'Ask learners which edge air enters from before checking which way the sock points.',
    'Draw a striped windsock on a pole with arrows entering from the left, and point the sock to match.', [
      { prompt: 'Tap From left. Which way does the windsock point?', visual: { kind: 'wind', mode: 'sock', initial: s('calm', 'calm'), solution: s('right', 'gentle') },
        choices: ['Straight down', 'To the right', 'To the left'], correct: 1, hint: 'Watch the orange tip when air blows from the left.',
        explanation: 'Moving air pushes the sock away from the wind, so air from the left points it right.' },
      { prompt: 'Make the windsock point toward the left. Where must the wind blow from?', visual: { kind: 'wind', mode: 'sock', initial: s('right', 'gentle'), solution: s('left', 'gentle') },
        choices: ['From the right', 'From the left', 'Calm air'], correct: 0, hint: 'Try each direction button and see which turns the sock tip toward the left edge.',
        explanation: 'Air blowing from the right fills the sock and points it toward the left.' },
      { prompt: 'Set the air to Calm. What happens to the windsock and leaves?', visual: { kind: 'wind', mode: 'sock', initial: s('left', 'gentle'), solution: s('calm', 'calm') },
        choices: ['They fly higher', 'They spin in circles', 'The sock droops and leaves rest'], correct: 2, hint: 'Press Calm air and watch both the sock and the leaves.',
        explanation: 'Without moving air to lift it, the windsock hangs down and the leaves stay still.' },
    ]),
  windLesson(2, 'Gentle Breeze, Strong Gust', 'Compare how calm air, a gentle breeze, and a strong gust push objects.',
    'Connect stronger moving air with faster spinning and farther movement.',
    'Have learners compare both the pinwheel spin marks and where the cart stops along the track.',
    'Sketch a pinwheel and cart in calm air beside a second sketch showing a strong gust.', [
      { prompt: 'Switch from Calm to Strong gust. How do the pinwheel and cart change?', visual: { kind: 'wind', mode: 'push', initial: s('right', 'calm'), solution: s('right', 'strong') },
        choices: ['Spins fast and rolls far', 'Stays still at start', 'Rolls backward'], correct: 0, hint: 'Tap Strong gust and check both the pinwheel blades and the track flags.',
        explanation: 'A strong gust gives a bigger push, spinning the pinwheel fast and rolling the cart to the far mark.' },
      { prompt: 'Compare Gentle breeze with Strong gust. Where does a gentle breeze stop the cart?', visual: { kind: 'wind', mode: 'push', initial: s('right', 'strong'), solution: s('right', 'gentle') },
        choices: ['Past the far mark', 'At the near mark', 'At the start'], correct: 1, hint: 'Tap Gentle breeze and look at which track flag the cart stops beside.',
        explanation: 'A gentle breeze gives a lighter push than a gust, moving the cart to the near mark.' },
      { prompt: 'Which air setting leaves the pinwheel completely still?', visual: { kind: 'wind', mode: 'push', initial: s('right', 'gentle'), solution: s('right', 'calm') },
        choices: ['Strong gust', 'Gentle breeze', 'Calm air'], correct: 2, hint: 'Test all three settings and look for zero motion lines around the blades.',
        explanation: 'Calm air has no flow to push the blades, so the pinwheel stays still at start.' },
    ]),
  windLesson(3, 'Sail Size Catches Wind', 'Test how sail width changes how far a boat glides in a steady breeze.',
    'Explain that a wider sail catches more moving air and carries a boat farther.',
    'Point out that the breeze stays steady in every trial so only the sail changes.',
    'Draw two sailboats side by side, one with a small sail and one with a wide sail, and circle the stronger catch.', [
      { prompt: 'Keep the steady breeze and test all sails. Which boat glides farthest?', visual: { kind: 'wind', mode: 'sail', initial: s('right', 'gentle', 'none'), solution: s('right', 'gentle', 'wide') },
        choices: ['No sail', 'Small sail', 'Wide sail'], correct: 2, hint: 'Try each sail button and compare how far across the pond the hull reaches.',
        explanation: 'A wide sail spans more moving air, catching a stronger push across the pond.' },
      { prompt: 'Switch from Wide sail to Small sail. Why does the boat stop sooner?', visual: { kind: 'wind', mode: 'sail', initial: s('right', 'gentle', 'wide'), solution: s('right', 'gentle', 'small') },
        choices: ['It catches less wind', 'The pond shrank', 'The breeze stopped'], correct: 0, hint: 'Look at the steady breeze lines and compare the cloth area of both sails.',
        explanation: 'A smaller sail meets less moving air, so the steady breeze moves it only partway.' },
      { prompt: 'Choose No sail in the steady breeze. What happens to the boat?', visual: { kind: 'wind', mode: 'sail', initial: s('right', 'gentle', 'small'), solution: s('right', 'gentle', 'none') },
        choices: ['It glides even farther', 'It barely drifts', 'It sails backward'], correct: 1, hint: 'Tap No sail and see how little surface stands above the hull to catch air.',
        explanation: 'With only a bare mast, very little air pushes the boat, so it stays near the start.' },
    ]),
  windLesson(4, 'Windbreaks and Shelter', 'Explore how barriers block or deflect moving air to create shelter.',
    'Predict how barrier height changes the wind reaching an object behind it.',
    'Trace how the wind curves rise over a tall wall and leave a calm pocket behind it.',
    'Sketch a young plant behind a tall brick wall with air entering from the left, and shade the calm zone.', [
      { prompt: 'Place the Tall wall in front of the pinwheel. What happens behind it?', visual: { kind: 'wind', mode: 'shelter', initial: s('right', 'strong', 'none', 'open'), solution: s('right', 'strong', 'none', 'tall') },
        choices: ['Wind speeds up', 'The wall blocks the breeze', 'The pinwheel spins backward'], correct: 1, hint: 'Tap Tall wall and follow where the blue wind curves go.',
        explanation: 'The tall solid wall deflects moving air upward, leaving a calm sheltered pocket behind it.' },
      { prompt: 'Swap to the Low hedge. Why does the pinwheel still turn slowly?', visual: { kind: 'wind', mode: 'shelter', initial: s('right', 'strong', 'none', 'tall'), solution: s('right', 'strong', 'none', 'low') },
        choices: ['Air flows over the short top', 'Hedges blow air out', 'The hedge is behind it'], correct: 0, hint: 'Compare the height of the hedge with the height of the pinwheel.',
        explanation: 'A short barrier blocks air near the ground while upper air passes over to turn the blades.' },
      { prompt: 'Which setup lets the pinwheel catch full wind and spin fastest?', visual: { kind: 'wind', mode: 'shelter', initial: s('right', 'strong', 'none', 'tall'), solution: s('right', 'strong', 'none', 'open') },
        choices: ['Tall wall', 'Low hedge', 'Open path'], correct: 2, hint: 'Test all three options and compare the spin arcs around the pinwheel.',
        explanation: 'With an open path and no barrier in front, the full breeze reaches the pinwheel.' },
    ]),
  windLesson(5, 'Fair Wind Tests', 'Change one variable at a time to test sail size and shelter fairly.',
    'Spot confounded comparisons and isolate a single variable between two tracks.',
    'Compare Track A and Track B piece by piece before deciding if a comparison is fair.',
    'Draw Track A and Track B to test adding a wall fairly, keeping sail width and wind equal.', [
      { prompt: 'Track A is Small sail, Gentle wind. Track B starts Wide sail, Strong wind. Why is this sail test unfair?', visual: { kind: 'wind', mode: 'fair', compare: s('right', 'gentle', 'small'), initial: s('right', 'strong', 'wide'), solution: s('right', 'gentle', 'wide') },
        choices: ['Both sail and wind changed', 'Both tracks hold water', 'Both boats face right'], correct: 0, hint: 'Compare every setting on Track B against Track A to count what differs.',
        explanation: 'Changing both sail and wind mixes two causes. Match Gentle wind on Track B to test only the sail.' },
      { prompt: 'Tune Track B to fairly test whether a Wide sail glides farther than Track A.', visual: { kind: 'wind', mode: 'fair', compare: s('right', 'gentle', 'small'), initial: s('right', 'strong', 'wide', 'tall'), solution: s('right', 'gentle', 'wide') },
        choices: ['Wide sail, Strong, Open', 'Wide sail, Gentle, Open', 'Small sail, Gentle, Wall'], correct: 1, hint: 'Change only the sail compared with Track A; match wind and path to Track A.',
        explanation: 'Keeping Gentle wind and Open path equal while changing only Small to Wide sail makes a fair test.' },
      { prompt: 'Track A is Wide sail, Strong wind, Open path. Set Track B to fairly test adding a Wall.', visual: { kind: 'wind', mode: 'fair', compare: s('right', 'strong', 'wide'), initial: s('right', 'gentle', 'small', 'tall'), solution: s('right', 'strong', 'wide', 'tall') },
        choices: ['Small sail, Strong, Wall', 'Wide sail, Gentle, Wall', 'Wide sail, Strong, Wall'], correct: 2, hint: 'Match Track A’s sail and wind, and change only the path to add the barrier.',
        explanation: 'Matching Wide sail and Strong wind while changing only Open to Wall isolates the shelter effect.' },
    ]),
];
