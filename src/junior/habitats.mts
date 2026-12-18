import type { Lesson, Stage, Step } from './learning.mts';

export type HabitatScene =
  | 'pond-home'
  | 'tree-home'
  | 'burrow-home'
  | 'desert-shelter'
  | 'polar-warmth'
  | 'rainforest-layers'
  | 'marsh-feet'
  | 'cactus-water'
  | 'bark-camo'
  | 'meadow-chain'
  | 'pond-chain'
  | 'chain-shift'
  | 'pond-drought'
  | 'river-buffer'
  | 'forest-corridor';

export type HabitatVisual = {
  kind: 'habitat';
  scene: HabitatScene;
  start: number;
  result: number;
};

type StepSpec = {
  scene: HabitatScene;
  start: number;
  result: number;
  prompt: string;
  choices: readonly [string, string, string];
  correct: 0 | 1 | 2;
  explanation: string;
  hint: string;
  retryHints: Readonly<Record<number, string>>;
};

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

function habitatLesson(
  grade: 1 | 2 | 3 | 4 | 5,
  details: Omit<Lesson, 'id' | 'version' | 'world' | 'grade' | 'art' | 'steps'>,
  steps: readonly [StepSpec, StepSpec, StepSpec],
): Lesson {
  return {
    ...details,
    id: `habitat-${grade}`,
    version: 1,
    world: 'science',
    grade,
    art: 'habitat',
    steps: steps.map(
      ({ scene, start, result, prompt, choices, correct, explanation, hint, retryHints }, index): Step => ({
        stage: STAGES[index],
        prompt,
        choices: [...choices],
        correct,
        explanation,
        hint,
        retryHints,
        visual: { kind: 'habitat', scene, start, result } as unknown as Step['visual'],
      }),
    ),
  };
}

export const HABITAT_LESSONS: Lesson[] = [
  habitatLesson(
    1,
    {
      title: 'Animal Homes',
      description: 'Match animals to safe places to live.',
      competency: 'Match familiar animals to natural homes that suit their bodies and basic needs.',
      teacher:
        'Ask children what each animal needs to stay safe and comfortable—water, branches, or cool soil—before trying each spot in the scene.',
      transfer:
        'Look outside a window or in a park and sketch one real animal home, such as a bird nest, ant hill, or shaded puddle.',
    },
    [
      {
        scene: 'pond-home',
        start: 0,
        result: 1,
        prompt: 'A frog has smooth, damp skin and strong back legs for swimming. Which home suits it best?',
        choices: ['Hot dry sand', 'Cool watery pond', 'High windy branch'],
        correct: 1,
        explanation:
          'A cool watery pond keeps the frog’s skin damp and gives it shallow water for swimming and resting on lily pads.',
        hint: 'Try moving the frog to each spot and see where its smooth skin stays moist beside water.',
        retryHints: {
          0: 'Warm sand dries out smooth skin fast. Look for a spot with shade and splashes.',
          2: 'A high tree twig has no pool for swimming or keeping skin moist.',
        },
      },
      {
        scene: 'tree-home',
        start: 1,
        result: 0,
        prompt: 'A squirrel uses sharp claws to climb and stores acorns for later. Where does it build its home?',
        choices: ['In a leafy tree', 'Deep in the sea', 'On bare desert sand'],
        correct: 0,
        explanation:
          'A leafy tree gives the squirrel sturdy branches to climb, nuts to gather, and a sheltered hollow above the ground.',
        hint: 'Test each place and notice where there are branches to climb and food to tuck away.',
        retryHints: {
          1: 'Open ocean waves have no branches to climb and no acorns to gather.',
          2: 'Open sand has no tall woody trunks or shaded hollows for a climbing animal.',
        },
      },
      {
        scene: 'burrow-home',
        start: 0,
        result: 2,
        prompt: 'An earthworm has a soft body with no legs and dries out in bright sun. Where does it live?',
        choices: ['On a sunny stone', 'Up in high twigs', 'Under damp soil'],
        correct: 2,
        explanation:
          'Under damp soil, an earthworm stays cool, dark, and moist while eating tiny bits of dead leaves.',
        hint: 'Look for a dark, cool shelter away from bright sun where no legs are needed to climb.',
        retryHints: {
          0: 'Bright sunshine heats bare stone and dries out a soft body quickly.',
          1: 'Without legs or claws, a worm cannot grip or climb up into high branches.',
        },
      },
    ],
  ),
  habitatLesson(
    2,
    {
      title: 'What Habitats Provide',
      description: 'See how habitats give food, water, and shelter.',
      competency: 'Explain how contrasting habitats provide shelter, warmth or shade, water, and light for survival.',
      teacher:
        'Ask learners what challenge each habitat brings—blazing noon heat, icy wind, or deep shade—before testing the controls.',
      transfer:
        'Pick one plant or pet near your home and list three things its space gives it: water, food or light, and shelter.',
    },
    [
      {
        scene: 'desert-shelter',
        start: 0,
        result: 2,
        prompt: 'At noon, desert sand gets burning hot. How does a desert lizard stay safe from the midday heat?',
        choices: ['It climbs onto cactus spikes', 'It waits out on sunny sand', 'It rests in rock shade or a burrow'],
        correct: 2,
        explanation:
          'Rock shade and underground burrows block the blazing sun, keeping the ground much cooler than open sand.',
        hint: 'Test the three desert spots and watch how the temperature bar drops out of direct sun.',
        retryHints: {
          0: 'Sharp spines sit right out in the hot midday rays with little cover.',
          1: 'Open sand soaks up heat fast at noon and can overheat small reptiles.',
        },
      },
      {
        scene: 'polar-warmth',
        start: 1,
        result: 0,
        prompt: 'Freezing winds sweep across Arctic sea ice. What helps a polar bear keep body heat inside?',
        choices: ['Thick fur and a fat layer', 'Broad soft green leaves', 'Thin scales with no coat'],
        correct: 0,
        explanation:
          'Dense fur and a thick layer of fat under the skin trap body warmth even in freezing Arctic air and water.',
        hint: 'Compare the three tests to see what stops icy wind from pulling heat out of the body.',
        retryHints: {
          1: 'Thin watery plant blades freeze quickly in sub-zero Arctic air.',
          2: 'Without a dense covering, cold wind pulls warmth straight off the skin.',
        },
      },
      {
        scene: 'rainforest-layers',
        start: 0,
        result: 1,
        prompt: 'Tall treetops block most sunlight from the rainforest floor. Why do floor plants grow extra-wide leaves?',
        choices: ['To push tall trees over', 'To catch as much dim light as possible', 'To dry out the damp soil'],
        correct: 1,
        explanation:
          'Wide, broad leaves work like big light catchers so floor plants can trap scarce dappled sunlight in the shade.',
        hint: 'Switch between the bright treetops and the shady ground below to compare how much sunlight arrives.',
        retryHints: {
          0: 'Soft green blades cannot push over giant wooden tree trunks.',
          2: 'Rainforest floor plants need moisture; wide blades gather energy from above rather than drying ground.',
        },
      },
    ],
  ),
  habitatLesson(
    3,
    {
      title: 'Adaptations in Action',
      description: 'Test how special body parts help living things survive.',
      competency: 'Relate structural adaptations of animals and plants to the physical demands of their habitats.',
      teacher:
        'Invite pupils to predict what will happen in soft mud, dry sand, or rough bark before switching each adaptation on screen.',
      transfer:
        'Examine a real plant leaf, bird feather, or shoe tread and describe one job its shape helps it do.',
    },
    [
      {
        scene: 'marsh-feet',
        start: 1,
        result: 0,
        prompt: 'A marsh bird walks on soft mud and swims through shallow water. Which foot shape stops it from sinking?',
        choices: ['Wide webbed feet', 'Thin pointed claws', 'Hard narrow hooves'],
        correct: 0,
        explanation:
          'Wide webbed feet spread the bird’s weight across soft mud and act like paddles when pushing through water.',
        hint: 'Test all three foot shapes in the soft marsh mud and watch which one stays near the top.',
        retryHints: {
          1: 'Thin toes press all the bird’s weight onto tiny points, making them sink deep.',
          2: 'Hard narrow hooves suit firm grass or rock, not soft wet mud.',
        },
      },
      {
        scene: 'cactus-water',
        start: 0,
        result: 2,
        prompt: 'Desert rain falls only a few times a year. How does a cactus survive long dry weeks between rains?',
        choices: [
          'It grows huge thin wet leaves',
          'It floats above sand without roots',
          'It stores water in a thick waxy stem',
        ],
        correct: 2,
        explanation:
          'A cactus keeps water inside a thick waxy stem and has sharp spines instead of broad leaves so very little moisture escapes.',
        hint: 'Compare how much moisture escapes into the hot air during each plant test.',
        retryHints: {
          0: 'Large thin leaves lose water quickly into hot dry desert air.',
          1: 'Desert plants need shallow spreading roots ready to drink brief rainfall.',
        },
      },
      {
        scene: 'bark-camo',
        start: 0,
        result: 1,
        prompt: 'A speckled brown moth rests still during the day while birds hunt nearby. Where does its pattern hide it best?',
        choices: ['On a bright green leaf', 'On rough brown tree bark', 'On fresh white snow'],
        correct: 1,
        explanation:
          'Matching the colours and rough texture of tree trunks is camouflage, making the moth hard for hungry birds to spot.',
        hint: 'Move the speckled moth onto each background and look where its outline becomes hardest to notice.',
        retryHints: {
          0: 'Dark speckled wings stand out clearly against bright fresh green.',
          2: 'A dark spotted pattern is easy for a passing bird to see on bright white.',
        },
      },
    ],
  ),
  habitatLesson(
    4,
    {
      title: 'Meadow & Pond Food Chains',
      description: 'Trace how energy moves through plants and animals.',
      competency: 'Trace energy transfer from the Sun through producers and consumers, and predict single-link shifts.',
      teacher:
        'Emphasize that food-chain arrows point from the food source toward the eater to show which way energy flows.',
      transfer:
        'Draw a three-step food chain from a nearby park or courtyard, beginning with the Sun and one green plant.',
    },
    [
      {
        scene: 'meadow-chain',
        start: 0,
        result: 1,
        prompt: 'Every meadow food chain begins with sunlight. Which living thing captures sunlight to make its own food?',
        choices: ['Grasshopper', 'Green grass', 'Sparrow'],
        correct: 1,
        explanation:
          'Green grass is a producer: its blades use sunlight, water, and air to make food that fuels the rest of the food chain.',
        hint: 'Follow where the golden sunbeams land first before any animal takes a bite.',
        retryHints: {
          0: 'Insects cannot make food from sunlight; they must munch plants.',
          2: 'Birds get energy by eating insects or seeds, not directly from sunbeams.',
        },
      },
      {
        scene: 'pond-chain',
        start: 0,
        result: 2,
        prompt: 'In this pond chain: Waterweed → Small fish → Heron. What does the arrow between waterweed and small fish mean?',
        choices: [
          'Waterweed chases small fish',
          'Herons only eat waterweed',
          'Food energy passes from waterweed to the small fish',
        ],
        correct: 2,
        explanation:
          'Food-chain arrows point from what is eaten to the eater, showing the path of food energy through the pond.',
        hint: 'Watch which way the glowing pulses travel as each living thing feeds in turn.',
        retryHints: {
          0: 'Plants stay rooted in the pond bed and cannot chase animals.',
          1: 'Follow the second arrow in the chain to see what the tall wading bird actually catches.',
        },
      },
      {
        scene: 'chain-shift',
        start: 1,
        result: 0,
        prompt: 'If most grasshoppers suddenly leave this meadow, what happens first to the frogs that eat them?',
        choices: ['Frogs have much less food', 'Frogs make food from sunbeams', 'Grass vanishes at once'],
        correct: 0,
        explanation:
          'With far fewer grasshoppers to catch, frogs lose their main food supply while uneaten grass grows taller.',
        hint: 'Switch to fewer grasshoppers and compare both the grass height and how many insects remain for the frogs.',
        retryHints: {
          1: 'Animals cannot make their own food from sunlight the way green plants do.',
          2: 'When fewer insects chew the blades, grass actually faces less grazing.',
        },
      },
    ],
  ),
  habitatLesson(
    5,
    {
      title: 'Changing Habitats & Balance',
      description: 'Explore environmental change and habitat recovery.',
      competency:
        'Analyze how drought, river runoff, and habitat fragmentation affect ecosystems and how restoration helps recovery.',
      teacher:
        'Compare the stressed habitat and the restored habitat in each step. Ask pupils to name both a living and non-living change.',
      transfer:
        'Inspect a garden bed, drain edge, or park tree row nearby and note one weather or human change plus one way to protect living things there.',
    },
    [
      {
        scene: 'pond-drought',
        start: 0,
        result: 2,
        prompt: 'After months without rain, a shallow pond shrinks into cracked mud. How does this drought affect the pond community?',
        choices: [
          'Deep ocean whales move in',
          'Bare rocks grow into tall reeds',
          'Water plants wilt and pond animals lose shelter or leave',
        ],
        correct: 2,
        explanation:
          'Drought removes water and wet shelter, so water plants dry out and frogs or fish cannot survive unless they move or shelter in damp mud.',
        hint: 'Step through the dry spell and watch the water edge, reeds, and pond animals as rain stays away.',
        retryHints: {
          0: 'Ocean animals need deep salty seas, not a drying freshwater puddle.',
          1: 'Living plants need moisture to stay upright and green; stones cannot grow.',
        },
      },
      {
        scene: 'river-buffer',
        start: 0,
        result: 1,
        prompt: 'Muddy rainwater washes off bare soil and clouds a river, blocking underwater light. Why does planting reeds along the bank help?',
        choices: [
          'Reeds drink the entire river dry',
          'Reed roots trap mud so water stays clearer',
          'Reeds block sunlight from the whole sky',
        ],
        correct: 1,
        explanation:
          'Dense riverbank reeds slow runoff and trap soil particles with their roots, keeping river water clearer so underwater weeds receive light.',
        hint: 'Compare the bare soil bank with the planted bank and watch what happens to mud particles and underwater light.',
        retryHints: {
          0: 'Healthy riverbank plants slow runoff without emptying a flowing stream.',
          2: 'Shoreline plants do not darken the whole sky; look underwater to see what improves.',
        },
      },
      {
        scene: 'forest-corridor',
        start: 1,
        result: 0,
        prompt: 'A wide bare road splits one large forest into two small patches. Why does planting a strip of trees linking them help wildlife?',
        choices: [
          'Animals can safely cross between patches for food and shelter',
          'It keeps all rain out of both woods',
          'It forces every bird to stay in one tree',
        ],
        correct: 0,
        explanation:
          'A tree corridor reconnects split habitats so animals can travel safely between patches to find berries, nests, and shelter.',
        hint: 'Compare the split forest with the linked forest and track where the animals can travel.',
        retryHints: {
          1: 'Trees welcome rain and hold moisture in soil rather than blocking rain from woods.',
          2: 'Linking two patches opens up more space to roam rather than crowding wildlife.',
        },
      },
    ],
  ),
];
