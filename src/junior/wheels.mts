import type { Lesson, Stage, Step } from './learning.mts';

export type FlowLevel = 'shut' | 'gentle' | 'fast';
export type SpoutSide = 'off' | 'left' | 'right';
export type HitSpot = 'hub' | 'mid' | 'rim';
export type LoadSetup = { readonly flow: 1 | 2 | 3; readonly load: 1 | 2 | 3 };
export type OptSetup = { readonly flow: 'low' | 'high'; readonly aim: 'hub' | 'rim'; readonly blade: 'flat' | 'cup' };

export type WheelVisual =
  | { readonly kind: 'wheels'; readonly mode: 'flow'; readonly initial: FlowLevel; readonly solution: FlowLevel }
  | { readonly kind: 'wheels'; readonly mode: 'dir'; readonly initial: SpoutSide; readonly solution: SpoutSide }
  | { readonly kind: 'wheels'; readonly mode: 'contact'; readonly initial: HitSpot; readonly solution: HitSpot }
  | { readonly kind: 'wheels'; readonly mode: 'load'; readonly initial: LoadSetup; readonly solution: LoadSetup }
  | { readonly kind: 'wheels'; readonly mode: 'opt'; readonly initial: OptSetup; readonly solution: OptSetup };

export const loadRpm = (s: LoadSetup): number => Math.min(40, Math.max(0, (s.flow * 2 - s.load) * 10));
export const optWatts = (s: OptSetup): number => (s.flow === 'high' ? 10 : 5) * (s.aim === 'rim' ? 2 : 1) * (s.blade === 'cup' ? 2 : 1);

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];
type Spec = [prompt: string, visual: WheelVisual, choices: readonly [string, string, string], correct: 0 | 1 | 2, hint: string, explanation: string];
const wheelLesson = (grade: Lesson['grade'], title: string, description: string, competency: string, teacher: string, transfer: string, steps: readonly [Spec, Spec, Spec]): Lesson => ({
  id: `wheels-${grade}`, version: 1, world: 'invent', grade, art: 'pulley', title, description, competency, teacher, transfer,
  steps: steps.map(([prompt, visual, choices, correct, hint, explanation], i): Step => ({
    stage: STAGES[i], prompt, visual, choices: [...choices], correct, hint, explanation,
  })),
});

export const WHEEL_LESSONS: Lesson[] = [
  wheelLesson(1, 'Spin the Waterwheel', 'Open and adjust a sluice gate to see how moving water turns a wheel.',
    'Connect water flow rate with whether and how fast a waterwheel spins.',
    'Pour water gently then steadily from a jug onto a paper pinwheel over a basin before testing the sluice.',
    'Hold a foil pinwheel under a trickling tap and then a steady tap; draw how fast each stream turns it.', [
      ['Tap Gentle to open the sluice. What makes the wheel turn?', { kind: 'wheels', mode: 'flow', initial: 'shut', solution: 'gentle' },
        ['Sunlight on wood', 'Moving water pushing paddles', 'Dry air above'], 1, 'Tap Gentle and watch the water stream hit the paddles.', 'Falling water pushes each paddle downward, spinning the wheel around its axle.'],
      ['Compare Gentle and Fast flow. What happens when flow increases?', { kind: 'wheels', mode: 'flow', initial: 'gentle', solution: 'fast' },
        ['Fast flow spins the wheel faster', 'Fast flow locks the wheel', 'Water flows backward'], 0, 'Tap Fast and watch the speed gauge and splash arcs.', 'A stronger stream pushes harder every second, so the wheel spins faster.'],
      ['Close the sluice to Shut. Why does the wheel stop?', { kind: 'wheels', mode: 'flow', initial: 'fast', solution: 'shut' },
        ['Paddles grow heavier', 'No moving water hits paddles', 'The axle freezes'], 1, 'Tap Shut and check the sluice gate and paddles.', 'With the gate shut, no water pushes the paddles, so the wheel stops turning.'],
    ]),
  wheelLesson(2, 'Reverse the Waterwheel', 'Switch water between the left and right sides to control spin direction.',
    'Predict clockwise or counter-clockwise wheel rotation from which side water strikes.',
    'Push the right edge then the left edge of a cardboard wheel downward so pupils feel both spin directions.',
    'Spin a toy bicycle wheel by tapping down on its right side then its left side; label each arrow.', [
      ['Tap Right side to drop water on the right paddles. Which way does it spin?', { kind: 'wheels', mode: 'dir', initial: 'off', solution: 'right' },
        ['Clockwise (↻)', 'Counter-clockwise (↺)', 'Stays still'], 0, 'Tap Right side and follow the curved arrow beside the wheel.', 'Pushing the right side downward turns the wheel clockwise (↻).'],
      ['Move the stream to Left side. Which way does the wheel turn now?', { kind: 'wheels', mode: 'dir', initial: 'right', solution: 'left' },
        ['Stays still', 'Same clockwise way', 'Counter-clockwise (↺)'], 2, 'Tap Left side and compare the spin arrow with Right side.', 'Dropping water on the left side pushes the left paddles down, turning it counter-clockwise (↺).'],
      ['A grain grinder needs a clockwise (↻) spin. Which side must water strike?', { kind: 'wheels', mode: 'dir', initial: 'left', solution: 'right' },
        ['Shut the stream', 'Right side paddles', 'Left side paddles'], 1, 'Test both sides and match the ↻ CW arrow.', 'Water striking the right side drives the wheel clockwise (↻).'],
    ]),
  wheelLesson(3, 'Strike the Outer Paddle', 'Move the water nozzle from the hub to the rim to test paddle leverage.',
    'Explain why striking near the outer rim produces stronger turning force than hitting near the hub.',
    'Have learners push a classroom door near the hinges versus at the handle to feel leverage distance.',
    'Push a hinged ruler near its tape hinge then at its far tip using one finger; write which turns easier.', [
      ['Move the nozzle from Hub to Outer rim. Where does the stream spin strongest?', { kind: 'wheels', mode: 'contact', initial: 'hub', solution: 'rim' },
        ['Near the centre hub', 'At the outer rim', 'Above the wooden frame'], 1, 'Test Hub, Middle, and Outer rim and compare the force badge.', 'Hitting the outer rim gives the longest lever arm, turning the wheel strongest.'],
      ['Compare Hub and Middle strikes. Why is a Hub strike so weak?', { kind: 'wheels', mode: 'contact', initial: 'mid', solution: 'hub' },
        ['Hub water is colder', 'Hub paddles vanish', 'Short distance gives weak push'], 2, 'Tap Hub and look at the short dashed lever line from the axle.', 'Near the centre axle, the short lever distance creates very little turning push.'],
      ['A heavy pump needs top force from the same jet. Where should it aim?', { kind: 'wheels', mode: 'contact', initial: 'hub', solution: 'rim' },
        ['Outer rim for full leverage', 'Straight on the centre pin', 'Behind the wooden post'], 0, 'Tap Outer rim and check the 3× Strong reading.', 'Aiming at the outer rim maximizes leverage and force from the same stream.'],
    ]),
  wheelLesson(4, 'Heavy Load on the Wheel', 'Balance water flow against lifted sack weight to keep the wheel turning.',
    'Relate added mechanical load to slower wheel speed and match water flow to overcome load.',
    'Ask pupils what happens when a bicycle meets a hill unless you pedal harder.',
    'Wind string onto a pencil to lift one eraser then three erasers; note how much harder you must twist.', [
      ['Keep Flow 2 and raise Load from 1 kg to 3 kg. What happens to speed?', { kind: 'wheels', mode: 'load', initial: { flow: 2, load: 1 }, solution: { flow: 2, load: 3 } },
        ['Drops to 10 rpm', 'Jumps to 40 rpm', 'Reverses direction'], 0, 'Keep Flow 2 pressed and tap Load 3 kg.', 'Heavier load resists turning, slowing the wheel from 30 rpm down to 10 rpm.'],
      ['Flow 1 stalls the 2 kg sack at 0 rpm. Which flow lifts it at 20 rpm?', { kind: 'wheels', mode: 'load', initial: { flow: 1, load: 2 }, solution: { flow: 2, load: 2 } },
        ['Keep Flow 1', 'Raise to Flow 2', 'Add Load 3 kg'], 1, 'Try Flow 2 with Load 2 kg and watch the sack rise.', 'Raising water to Flow 2 gives enough push to lift 2 kg at 20 rpm.'],
      ['The hoist must lift a 3 kg sack at 30 rpm. What flow is needed?', { kind: 'wheels', mode: 'load', initial: { flow: 1, load: 3 }, solution: { flow: 3, load: 3 } },
        ['Flow 1', 'Flow 2', 'Flow 3'], 2, 'With Load 3 kg selected, test Flow 2 then Flow 3.', 'Only Flow 3 supplies enough power to lift 3 kg at 30 rpm.'],
    ]),
  wheelLesson(5, 'Tune the Mill Wheel', 'Combine stream level, paddle aim, and blade shape to maximise mill power.',
    'Optimise multi-variable waterwheel efficiency while avoiding wasted water.',
    'Compare catching water in a flat ruler versus a spoon before adjusting aim and blade shape.',
    'Scoop poured sand with a flat popsicle stick versus a plastic spoon; record which catches more to turn a cup.', [
      ['Keep Low water (2 L/s) and switch to Rim aim and Cup blades. What power results?', { kind: 'wheels', mode: 'opt', initial: { flow: 'low', aim: 'hub', blade: 'flat' }, solution: { flow: 'low', aim: 'rim', blade: 'cup' } },
        ['10 W', '20 W', '40 W'], 1, 'Tap Rim aim and Cup blade with Low water selected.', 'Rim leverage (2×) and Cup blades (2×) quadruple Low water output from 5 W to 20 W.'],
      ['High water with Hub + Flat gives only 10 W and wastes splash. Which pair reaches 40 W?', { kind: 'wheels', mode: 'opt', initial: { flow: 'high', aim: 'hub', blade: 'flat' }, solution: { flow: 'high', aim: 'rim', blade: 'cup' } },
        ['Rim aim + Cup blade', 'Hub aim + Flat blade', 'Low water + Flat blade'], 0, 'With High water active, switch both Aim and Blade.', 'Rim aim and Cup blades capture High water cleanly to reach the 40 W peak.'],
      ['Stream limits water to Low (2 L/s), yet the lamp needs 20 W. Which setup works?', { kind: 'wheels', mode: 'opt', initial: { flow: 'low', aim: 'hub', blade: 'flat' }, solution: { flow: 'low', aim: 'rim', blade: 'cup' } },
        ['Low + Hub + Cup (10 W)', 'Low + Rim + Flat (10 W)', 'Low + Rim + Cup (20 W)'], 2, 'Keep Low water and test Rim aim with Cup blades.', 'Optimising both Rim aim and Cup blades delivers 20 W even on Low water.'],
    ]),
];
