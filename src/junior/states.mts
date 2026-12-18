import type { Lesson, Stage, Step } from './learning.mts';

export type IceSetup = { readonly matter: 'ice' | 'liquid'; readonly tilted: boolean };
export type ShapeSetup = { readonly vessel: 'cup' | 'bowl' | 'jar'; readonly matter: 'liquid' | 'ice' };
export type DishSetup = { readonly shape: 'narrow' | 'wide'; readonly place: 'shade' | 'sun' };

export type StateVisual =
  | { readonly kind: 'states'; readonly mode: 'ice'; readonly initial: IceSetup; readonly solution: IceSetup }
  | { readonly kind: 'states'; readonly mode: 'shape'; readonly initial: ShapeSetup; readonly solution: ShapeSetup; readonly allowMatter?: boolean }
  | { readonly kind: 'states'; readonly mode: 'cycle'; readonly initial: 'cold' | 'warm'; readonly solution: 'cold' | 'warm' }
  | { readonly kind: 'states'; readonly mode: 'air'; readonly scene: 'puddle' | 'bottle' | 'glass'; readonly initial: boolean; readonly solution: boolean }
  | { readonly kind: 'states'; readonly mode: 'fair'; readonly a: DishSetup; readonly initial: DishSetup; readonly solution: DishSetup };

export const evapLoss = (d: DishSetup) => (d.shape === 'wide' ? 2 : 1) + (d.place === 'sun' ? 1 : 0);

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];
type StateStep = Omit<Step, 'stage' | 'visual'> & { readonly visual: StateVisual };

function lesson(
  grade: Lesson['grade'], title: string, description: string, competency: string, teacher: string, transfer: string,
  steps: readonly [StateStep, StateStep, StateStep],
): Lesson {
  return {
    id: `states-${grade}`, version: 1, world: 'science', grade, art: 'ice',
    title, description, competency, teacher, transfer,
    steps: steps.map((s, i): Step => ({ ...s, stage: STAGES[i] })),
  };
}

export const STATE_LESSONS: Lesson[] = [
  lesson(1, 'Solid Ice and Liquid Water', 'Compare solid ice cubes and runny liquid water on a flat or tilted tray.',
    'Distinguish solid ice (keeps its own shape) from liquid water (flows and spreads on a tray).',
    'Ask learners to predict whether an ice cube or puddle will spread before tapping the tray controls.',
    'Place one ice cube on a saucer on your desk, draw its block shape, then draw the flat puddle after it melts.', [
      { prompt: 'Warm the solid ice cube in the tray. What happens to its shape?', visual: { kind: 'states', mode: 'ice', initial: { matter: 'ice', tilted: false }, solution: { matter: 'liquid', tilted: false } },
        choices: ['It grows taller', 'It melts into a flat puddle', 'It turns into wood'], correct: 1, hint: 'Tap Liquid water to watch the block change on the tray.',
        explanation: 'The ice melts. The liquid water spreads across the tray.' },
      { prompt: 'The tray is tilted. Switch from ice to water. Which flows to the low corner?', visual: { kind: 'states', mode: 'ice', initial: { matter: 'ice', tilted: true }, solution: { matter: 'liquid', tilted: true } },
        choices: ['Only the solid cube flattens', 'Neither moves at all', 'Liquid water flows downhill'], correct: 2, hint: 'Keep Tilt tray pressed on and compare Solid ice with Liquid water.',
        explanation: 'Liquid water flows to fill the low end of the tilted tray, whereas solid ice stays a rigid cube.' },
      { prompt: 'Freeze the water in a cube mould. How does the ice behave?', visual: { kind: 'states', mode: 'ice', initial: { matter: 'liquid', tilted: false }, solution: { matter: 'ice', tilted: false } },
        choices: ['It becomes a solid block that holds its shape', 'It flows faster across the tray', 'It disappears forever'], correct: 0, hint: 'Press Solid ice and Tilt tray to check if the frozen cube stays together.',
        explanation: 'Freezing turns liquid water into solid ice that keeps its own corners and shape.' },
    ]),
  lesson(2, 'Shaped by the Container', 'Pour the same water between a cup, wide bowl, and tall jar, and compare with solid ice.',
    'Observe that liquid water takes the shape of its container while keeping the same amount, unlike a solid cube.',
    'Point out the "Same amount" label as learners switch containers so they focus on shape rather than amount.',
    'Pour one cup of water into a wide bowl and a tall bottle, then move a wooden block between them to compare.', [
      { prompt: 'Pour the cup of water into the wide bowl. How does the water look?', visual: { kind: 'states', mode: 'shape', initial: { vessel: 'cup', matter: 'liquid' }, solution: { vessel: 'bowl', matter: 'liquid' } },
        choices: ['Wide and shallow like the bowl', 'Tall and narrow like a tower', 'Still shaped like a cup'], correct: 0, hint: 'Tap Wide bowl and watch how the blue liquid settles inside it.',
        explanation: 'Liquid water has no fixed shape of its own, so it spreads out to match the wide bowl.' },
      { prompt: 'Now pour the exact same water into the tall jar. What changes?', visual: { kind: 'states', mode: 'shape', initial: { vessel: 'bowl', matter: 'liquid' }, solution: { vessel: 'jar', matter: 'liquid' } },
        choices: ['Half the water vanishes', 'The water turns solid', 'Its shape becomes tall and narrow'], correct: 2, hint: 'Switch from Wide bowl to Tall jar and watch the water column rise.',
        explanation: 'The amount of water stays the same, while its shape changes to fit the tall narrow jar.' },
      { prompt: 'Place the solid ice cube in the wide bowl. Does it flatten like liquid water?', visual: { kind: 'states', mode: 'shape', initial: { vessel: 'cup', matter: 'ice' }, solution: { vessel: 'bowl', matter: 'ice' }, allowMatter: true },
        choices: ['Yes, it fills every corner', 'No, the solid cube keeps its own shape', 'It doubles in size'], correct: 1, hint: 'Move the ice to Wide bowl, then try Liquid water to see the difference.',
        explanation: 'A solid ice cube keeps its cube shape in any container, unlike liquid water which flows to match.' },
    ]),
  lesson(3, 'Warm, Cool, and Back Again', 'Warm solid ice and cool liquid water to explore reversible state changes.',
    'Recognize melting and freezing as reversible changes caused by warming and cooling without creating a new substance.',
    'Keep warming gentle (warm room or sunlight, never a stove or flame). Ask whether any new material is created.',
    'Freeze a spoonful of water overnight, let it melt on a saucer by morning, and draw a two-way arrow between ice and water.', [
      { prompt: 'Move the ice cube from the freezer into a warm sunny room. What causes it to melt?', visual: { kind: 'states', mode: 'cycle', initial: 'cold', solution: 'warm' },
        choices: ['Cutting it with light', 'Making the tray wider', 'Warming from the room air'], correct: 2, hint: 'Tap Warm (room) and watch the indicator and ice cube change.',
        explanation: 'Gentle warming in a warm room turns solid ice into liquid water—melting.' },
      { prompt: 'Can melted water turn back into solid ice when cooled in a freezer?', visual: { kind: 'states', mode: 'cycle', initial: 'warm', solution: 'cold' },
        choices: ['Yes, cooling freezes it back to ice', 'No, melting cannot be undone', 'Only if you stir it'], correct: 0, hint: 'Switch between Warm (room) and Cool (freezer) to test if the change goes both ways.',
        explanation: 'Water can freeze into ice again. Melting and freezing are reversible.' },
      { prompt: 'After melting and refreezing the water, what is true about the material?', visual: { kind: 'states', mode: 'cycle', initial: 'warm', solution: 'cold' },
        choices: ['It became a brand-new substance', 'It is still the exact same water', 'It turned into air forever'], correct: 1, hint: 'Test Cool (freezer) and Warm (room) and check the cycle label.',
        explanation: 'A reversible state change only changes how water is arranged—it is still the exact same water.' },
    ]),
  lesson(4, 'Vanishing Puddles and Cold Drops', 'Observe liquid water evaporating into invisible air vapour and condensing on cool surfaces.',
    'Explain evaporation (liquid to invisible water vapour) and condensation (invisible vapour cooling into liquid drops).',
    'Stress that water vapour in air is invisible; avoid calling visible mist "steam gas". Use sunlight and a chilled closed bottle.',
    'Wipe a damp sponge stripe across a chalkboard to watch it dry into air, and check a chilled bottle for outside drops.', [
      { prompt: 'Wait in gentle sunlight until the puddle dries up. Where did the water go?', visual: { kind: 'states', mode: 'air', scene: 'puddle', initial: false, solution: true },
        choices: ['It turned into solid salt', 'It evaporated as invisible vapour in air', 'It soaked through solid stone'], correct: 1, hint: 'Press Wait in sun and follow the upward arrows above the stone.',
        explanation: 'Liquid water slowly evaporates into invisible water vapour that mixes into the air.' },
      { prompt: 'Compare the room-warm and chilled closed bottles in humid air. Which collects outer drops?', visual: { kind: 'states', mode: 'air', scene: 'bottle', initial: false, solution: true },
        choices: ['The chilled bottle', 'The room-warm bottle', 'Neither bottle'], correct: 0, hint: 'Toggle between Room-warm and Chilled and look closely at the bottle surface.',
        explanation: 'Water droplets condense on the cool outside of the chilled bottle, while the warm bottle stays dry.' },
      { prompt: 'A closed chilled jar gets wet on the outside. Where did those droplets come from?', visual: { kind: 'states', mode: 'air', scene: 'glass', initial: false, solution: true },
        choices: ['Water leaked through sealed glass', 'The glass slowly melted', 'Water vapour in the air cooled into drops'], correct: 2, hint: 'Press Chilled jar and notice the lid stays sealed while droplets appear outside.',
        explanation: 'Invisible water vapour in the surrounding air cools on the cold jar and condenses into liquid drops.' },
    ]),
  lesson(5, 'Fair Tests for Drying Water', 'Change one variable at a time to test how container width and sunlight affect evaporation.',
    'Design a fair test by changing only one variable while keeping the starting water amount constant.',
    'Check that Dish A and Dish B match on every setting except the one tested variable before pressing Wait & compare.',
    'Set two equal spoonfuls of water—one on a wide saucer and one in a narrow cup—in the same sunny spot and note which dries first.', [
      { prompt: 'Keep both dishes sunny. Why does the wide plate dry faster?', visual: { kind: 'states', mode: 'fair', a: { shape: 'narrow', place: 'sun' }, initial: { shape: 'narrow', place: 'sun' }, solution: { shape: 'wide', place: 'sun' } },
        choices: ['Wide plates block all air', 'Narrow cups always dry faster', 'Wide plates dry faster with more open surface'], correct: 2, hint: 'Set Dish B to Wide plate while keeping Sunny, then press Wait & compare.',
        explanation: 'With the same water and sunlight, a wide plate exposes more water surface to air, so it dries faster.' },
      { prompt: 'Dish A is a wide plate in shade. Set Dish B to fairly test how sunshine changes drying.', visual: { kind: 'states', mode: 'fair', a: { shape: 'wide', place: 'shade' }, initial: { shape: 'narrow', place: 'shade' }, solution: { shape: 'wide', place: 'sun' } },
        choices: ['Wide plate in sunlight', 'Narrow cup in sunlight', 'Narrow cup in shade'], correct: 0, hint: 'Match Dish A’s Wide plate so only Shade vs Sunny changes, then press Wait & compare.',
        explanation: 'Use two wide plates so only the sunlight changes. In this model, the sunny plate dries faster.' },
      { prompt: 'Dish A is wide and sunny, while Dish B starts narrow and shaded. Why is this comparison unfair?', visual: { kind: 'states', mode: 'fair', a: { shape: 'wide', place: 'sun' }, initial: { shape: 'narrow', place: 'shade' }, solution: { shape: 'narrow', place: 'sun' } },
        choices: ['Both dishes hold water', 'Both width and sunlight changed at once', 'Wide dishes hold warmer glass'], correct: 1, hint: 'Count how many settings differ between A and B, then fix B to test only width.',
        explanation: 'Changing both container width and sunlight mixes two causes. Keep Sunny on both to test width fairly.' },
    ]),
];
