import type { Lesson, Stage } from './learning.mts';

export type WoodlandHero = 'squirrel' | 'fox' | 'bear' | 'owl' | 'deer';
export type WoodlandBackdrop = 'brook' | 'oak' | 'twilight' | 'pine' | 'slope' | 'ravine' | 'river' | 'storm' | 'hive' | 'canopy' | 'pond' | 'winter' | 'cache';
export type EndingPose = 'idle' | 'happy' | 'oops' | 'peek';
export type EndingEffect = 'none' | 'splash' | 'glow' | 'wind' | 'rain' | 'sparkle' | 'crack' | 'cozy' | 'leaf' | 'notes';

export interface EndingBranch {
  readonly label: string;
  readonly outcome: string;
  readonly y: number;
  readonly pose: EndingPose;
  readonly effect: EndingEffect;
}

export interface EndingVisual {
  readonly kind: 'endings';
  readonly sceneId: string;
  readonly hero: WoodlandHero;
  readonly backdrop: WoodlandBackdrop;
  readonly setup: string;
  readonly startX: number;
  readonly startY: number;
  readonly branches: readonly [EndingBranch, EndingBranch, EndingBranch];
  readonly answer: 0 | 1 | 2;
}

const HERO_NAME: Record<WoodlandHero, string> = {
  squirrel: 'Pip the squirrel',
  fox: 'Milo the fox',
  bear: 'Bramble the bear',
  owl: 'Sora the owl',
  deer: 'Lina the deer',
};

export function describeEnding(visual: EndingVisual, activeIndex: number | null, revealed: boolean): string {
  const index = revealed ? visual.answer : activeIndex;
  const hero = HERO_NAME[visual.hero];
  if (index === null) return `${hero} at the start. ${visual.setup}`;
  const branch = visual.branches[index];
  return `${hero} tries ${branch.label.toLowerCase()}. ${branch.outcome}`;
}

const stages: Stage[] = ['Watch', 'Try together', 'Try on your own'];

type SceneSpec = [
  backdrop: WoodlandBackdrop,
  setup: string,
  startX: number,
  startY: number,
  branches: readonly [EndingBranch, EndingBranch, EndingBranch],
  answer: 0 | 1 | 2,
  prompt: string,
  choices: readonly [string, string, string],
  correct: 0 | 1 | 2,
  hint: string,
  explanation: string,
];

function adventure(
  grade: Lesson['grade'],
  hero: WoodlandHero,
  title: string,
  description: string,
  competency: string,
  teacher: string,
  transfer: string,
  scenes: readonly [SceneSpec, SceneSpec, SceneSpec],
): Lesson {
  return {
    id: `endings-${grade}`,
    version: 1,
    world: 'story',
    grade,
    art: 'storybook',
    title,
    description,
    competency,
    teacher,
    transfer,
    steps: scenes.map(([backdrop, setup, startX, startY, branches, answer, prompt, choices, correct, hint, explanation], i) => {
      const visual: EndingVisual = {
        kind: 'endings',
        sceneId: `c${grade}-${i}`,
        hero,
        backdrop,
        setup,
        startX,
        startY,
        branches,
        answer,
      };
      return {
        stage: stages[i],
        prompt,
        visual,
        choices,
        correct,
        hint,
        explanation,
      };
    }),
  };
}

export const ENDING_LESSONS: Lesson[] = [
  adventure(
    1,
    'squirrel',
    'Pip’s Acorn Walk',
    'See what happens next after each choice in Pip’s woodland walk.',
    'Identify concrete next events from story actions.',
    'Read the starting clues together before picking an action. Ask what changes in the picture right away.',
    'Act out a short woodland walk with three toy objects and show two different endings.',
    [
      [
        'brook',
        'The log is wet. The stones are dry. The twig bends.',
        68, 108,
        [
          { label: 'Mossy log', outcome: 'Wet moss slips! Pip splashes into the shallow brook.', y: 118, pose: 'oops', effect: 'splash' },
          { label: 'Flat stones', outcome: 'Dry stones hold firm! Pip crosses with every acorn safe.', y: 102, pose: 'happy', effect: 'sparkle' },
          { label: 'Thin twig', outcome: 'The thin twig bends down and dips Pip in the water.', y: 116, pose: 'oops', effect: 'crack' },
        ],
        1,
        'Pip picks the flat stones. What happens next?',
        ['Pip crosses dry', 'Moss flips Pip', 'The twig snaps'],
        0,
        'Check which crossing stays firm under tiny paws.',
        'The story clues tell us flat stones are dry and firm, so Pip crosses without getting wet.',
      ],
      [
        'oak',
        'Rain falls. The hollow stump is dry inside.',
        80, 108,
        [
          { label: 'Wait in puddle', outcome: 'Rainwater splashes all over Pip’s fluffy tail.', y: 114, pose: 'oops', effect: 'splash' },
          { label: 'Hide in grass', outcome: 'Wet grass brushes Pip’s nose.', y: 110, pose: 'peek', effect: 'leaf' },
          { label: 'Duck in stump', outcome: 'Pip stays snug inside the dry oak stump while rain falls.', y: 104, pose: 'happy', effect: 'cozy' },
        ],
        2,
        'Pip ducks into the oak stump. What happens next?',
        ['Mud stains Pip', 'Pip stays dry inside', 'Grass hides acorns'],
        1,
        'Look for the shelter that keeps out the rain.',
        'The hollow oak stump is dry and sheltered, so Pip stays safe inside.',
      ],
      [
        'twilight',
        'It is getting dark. Pip needs a warm bed.',
        72, 108,
        [
          { label: 'Warm burrow', outcome: 'Golden light glows and the burrow door opens wide.', y: 104, pose: 'happy', effect: 'glow' },
          { label: 'Cold rock', outcome: 'Chilly night wind sweeps across the open stone.', y: 110, pose: 'oops', effect: 'wind' },
          { label: 'Ant hill', outcome: 'Busy ants carry off three crumbs right away.', y: 110, pose: 'peek', effect: 'leaf' },
        ],
        0,
        'Pip knocks on the burrow door. What happens next?',
        ['Ants take crumbs', 'Wind blows cold', 'The burrow opens warm'],
        2,
        'Compare the cold rock and ant hill with the cozy doorway.',
        'Knocking on the burrow door brings Pip inside where warm light awaits.',
      ],
    ],
  ),
  adventure(
    2,
    'fox',
    'Milo’s Lantern Trail',
    'Test each woodland path to see what causes the outcome.',
    'Connect story actions to clear cause-and-effect outcomes.',
    'Ask learners to explain the "why" behind each change using evidence from the scene.',
    'Draw one lantern spot that stays lit in the wind and tell a partner why it works.',
    [
      [
        'pine',
        'Milo sets down a paper lantern. A windy gap blows hard, a thick pine trunk blocks gusts, and wet ferns drip.',
        74, 108,
        [
          { label: 'Windy gap', outcome: 'A strong gust blows the paper lantern dark.', y: 108, pose: 'oops', effect: 'wind' },
          { label: 'Behind pine', outcome: 'The wide pine trunk blocks the wind so the flame stays lit.', y: 104, pose: 'happy', effect: 'glow' },
          { label: 'Under wet fern', outcome: 'Heavy dew drips down and soaks the lantern rim.', y: 112, pose: 'oops', effect: 'rain' },
        ],
        1,
        'Why does the lantern stay lit behind the pine?',
        ['Dew dries paper', 'The trunk blocks wind', 'Wind feeds fire'],
        1,
        'Think about what shields the flame from moving air.',
        'The wide pine trunk stops the gust, which keeps the lantern flame glowing.',
      ],
      [
        'slope',
        'Milo carries clay pots down a hill. Loose pebbles roll, wet clay slides, and rough pine bark grips.',
        70, 102,
        [
          { label: 'Loose pebbles', outcome: 'Round stones roll underfoot and tip Milo sideways.', y: 112, pose: 'oops', effect: 'crack' },
          { label: 'Wet clay', outcome: 'Slick clay slides out and splashes Milo’s paws.', y: 114, pose: 'oops', effect: 'splash' },
          { label: 'Pine bark', outcome: 'Rough bark grips Milo’s paws so every pot stays upright.', y: 106, pose: 'happy', effect: 'sparkle' },
        ],
        2,
        'Why do Milo’s pots stay safe on pine bark?',
        ['Pebbles roll fast', 'Clay turns hard', 'Rough bark gives grip'],
        2,
        'Notice what keeps paws from sliding on the sloped ground.',
        'Rough pine bark creates grip underfoot, preventing slips on the hillside.',
      ],
      [
        'ravine',
        'Milo drops a nut near the den. Bare stone clatters loudly, hollow wood drums, and thick moss cushions.',
        76, 108,
        [
          { label: 'Thick moss', outcome: 'Soft moss cushions the drop in peaceful quiet.', y: 106, pose: 'happy', effect: 'cozy' },
          { label: 'Bare stone', outcome: 'Hard stone bounces the nut with a sharp clatter.', y: 110, pose: 'peek', effect: 'notes' },
          { label: 'Hollow log', outcome: 'The hollow log booms like a drum in the ravine.', y: 108, pose: 'oops', effect: 'wind' },
        ],
        0,
        'Why does the nut land quietly on the moss?',
        ['Soft moss cushions it', 'Stone stops echoes', 'Log hides sound'],
        0,
        'Compare soft ground with hard wood and stone.',
        'Soft moss absorbs the bump so no loud sound bounces across the ravine.',
      ],
    ],
  ),
  adventure(
    3,
    'bear',
    'Bramble’s River Raft',
    'Use woodland clues to predict how each plan will end.',
    'Predict story outcomes from character clues and setting details.',
    'Ask learners to explain their prediction before you reveal the outcome.',
    'Draw two endings for Bramble. Ask a partner which clue led to each ending.',
    [
      [
        'river',
        'Bramble packs berries to cross the river. Dry cedar floats high, soggy bark sinks, and twigs scatter.',
        72, 106,
        [
          { label: 'Dry cedar', outcome: 'Light cedar logs ride high and carry the berries across.', y: 100, pose: 'happy', effect: 'sparkle' },
          { label: 'Soggy bark', outcome: 'Heavy wet bark sinks low into the ripples.', y: 118, pose: 'oops', effect: 'splash' },
          { label: 'Leafy twigs', outcome: 'Loose twigs drift apart in the swirling current.', y: 114, pose: 'oops', effect: 'leaf' },
        ],
        0,
        'Which raft keeps Bramble’s berry basket dry?',
        ['Leafy twigs', 'Soggy bark', 'Dry cedar logs'],
        2,
        'Pick the wood that stays solid and high on top of the water.',
        'Dry cedar logs float together as a steady raft, keeping the berries above water.',
      ],
      [
        'storm',
        'Dark storm clouds roll over a steep mud chute, a tall lone pine, and a dry stone cave.',
        74, 108,
        [
          { label: 'Stone cave', outcome: 'Deep rock walls keep Bramble snug while rain pours outside.', y: 106, pose: 'happy', effect: 'cozy' },
          { label: 'Lone pine', outcome: 'Cold rain drips straight through the shaking pine needles.', y: 110, pose: 'oops', effect: 'rain' },
          { label: 'Mud chute', outcome: 'Rain turns the dirt slick and slides Bramble downhill.', y: 116, pose: 'oops', effect: 'splash' },
        ],
        2,
        'If rain falls, what happens on the mud chute?',
        ['Rain makes it slick', 'Mud turns to stone', 'Sun dries it fast'],
        0,
        'Think about what water mixed with steep dirt does.',
        'Rain wets the dirt slope, turning the chute slippery so Bramble slides back down.',
      ],
      [
        'hive',
        'Bees hum inside an oak hive. Sweet clover grows peacefully in a sunny patch far away.',
        72, 108,
        [
          { label: 'Tap the hive', outcome: 'Startled bees swarm out and chase Bramble down the trail.', y: 108, pose: 'oops', effect: 'wind' },
          { label: 'Far clover', outcome: 'Bramble snacks on clover calmly while the hive hums in peace.', y: 106, pose: 'happy', effect: 'sparkle' },
          { label: 'Poke trunk', outcome: 'Shaking the trunk sends bees buzzing low over the grass.', y: 112, pose: 'oops', effect: 'crack' },
        ],
        1,
        'What will happen if Bramble picks the far clover?',
        ['Bees chase Bramble', 'Bramble eats calmly', 'The oak falls down'],
        1,
        'Check how far the clover is from the humming hive.',
        'Leaving the hive undisturbed lets Bramble gather sweet clover safely.',
      ],
    ],
  ),
  adventure(
    4,
    'owl',
    'Sora’s Quiet Nest',
    'Choose actions that help Sora reach her woodland goals.',
    'Infer character goals and match actions to motives.',
    'Ask what Sora wants in each scene and why the other paths get in the way.',
    'Tell a three-sentence story where a helper picks the right tool to reach a clear goal.',
    [
      [
        'canopy',
        'Sora wants a quiet spot for sleeping chicks. Jays chatter at the crossroads; the cedar nook sits still; a post stands bare.',
        74, 88,
        [
          { label: 'Cedar nook', outcome: 'Thick cedar needles hush the breeze for peaceful rest.', y: 82, pose: 'happy', effect: 'cozy' },
          { label: 'Crossroads', outcome: 'Noisy jays chatter loudly right beside the branch.', y: 88, pose: 'oops', effect: 'notes' },
          { label: 'Bare post', outcome: 'Harsh glare and open gusts leave no shelter.', y: 92, pose: 'peek', effect: 'wind' },
        ],
        0,
        'Which perch fits Sora’s goal of quiet sleep?',
        ['Cedar nook', 'Crossroads branch', 'Bare post'],
        0,
        'Look for shelter that blocks both noise and strong wind.',
        'The cedar nook gives Sora’s chicks quiet shade away from the chattering jays.',
      ],
      [
        'pine',
        'Sora wants to keep drizzle off her nest before dusk. Layered bark sheds water; thin petals tear; smooth pebbles roll.',
        74, 92,
        [
          { label: 'Flower petals', outcome: 'First drops tear the soft petals right away.', y: 96, pose: 'oops', effect: 'rain' },
          { label: 'Smooth pebbles', outcome: 'Round pebbles roll down off the slanted twigs.', y: 98, pose: 'oops', effect: 'crack' },
          { label: 'Layered bark', outcome: 'Sturdy bark tiles shed rain neatly past the nest.', y: 88, pose: 'happy', effect: 'cozy' },
        ],
        2,
        'What helps Sora keep drizzle off her nest?',
        ['Smooth pebbles', 'Soft petals', 'Layered bark tiles'],
        2,
        'Choose the sturdy material that stays in place and sheds drops.',
        'Overlapping bark tiles stay put and steer rainwater away from the nest.',
      ],
      [
        'twilight',
        'Sora wants to return Pip’s whistle before dark without waking the sleeping badgers below.',
        74, 84,
        [
          { label: 'Swoop high', outcome: 'Silent wingbeats glide over the treetops straight to Pip.', y: 82, pose: 'happy', effect: 'sparkle' },
          { label: 'Blow whistle', outcome: 'Loud notes echo across the den and wake the badgers.', y: 94, pose: 'oops', effect: 'notes' },
          { label: 'Drop whistle', outcome: 'The reed whistle tumbles into thick thorny brush.', y: 102, pose: 'oops', effect: 'leaf' },
        ],
        0,
        'Which action satisfies both of Sora’s goals?',
        ['Blowing the whistle', 'Gliding high silently', 'Dropping it in brush'],
        1,
        'Sora must deliver the whistle safely while keeping the woods quiet.',
        'Gliding high above the trees returns the whistle to Pip without waking the badgers.',
      ],
    ],
  ),
  adventure(
    5,
    'deer',
    'Lina’s Winter Clues',
    'Weigh every clue to find the ending backed by story evidence.',
    'Evaluate competing endings against multiple textual clues.',
    'Have learners cite at least two clues from the story beat before revealing the ending.',
    'Write two mystery clues about a lost hat and ask a classmate which ending fits both clues.',
    [
      [
        'winter',
        'Lina’s apple basket is empty. Clues: small hoofprints head north, apple peel lies by the creek, and no feathers appear.',
        72, 108,
        [
          { label: 'Crows flew south', outcome: 'No feathers or south tracks match the creekside clues.', y: 104, pose: 'oops', effect: 'leaf' },
          { label: 'Fawn went north', outcome: 'Tiny hoofprints and fresh peel lead straight to a cousin fawn.', y: 104, pose: 'happy', effect: 'sparkle' },
          { label: 'Gust blew basket', outcome: 'Wind cannot peel apples neatly beside the water.', y: 112, pose: 'oops', effect: 'wind' },
        ],
        1,
        'Which ending fits every clue by the basket?',
        ['Crows carried them', 'A fawn walked north', 'Wind peeled them'],
        1,
        'Match both the footprints and the creekside peel to the right animal.',
        'Hoofprints heading north and peeled apples point directly to a fawn, not crows or wind.',
      ],
      [
        'pond',
        'Lina must cross. Clues: sunny center ice cracks, reeds bend in warm mist, while a plank bridge spans the narrow bank.',
        70, 108,
        [
          { label: 'Plank bridge', outcome: 'Solid planks carry Lina safely above the thawing pond.', y: 100, pose: 'happy', effect: 'sparkle' },
          { label: 'Sunny center', outcome: 'Thin warm ice cracks under Lina’s hooves with a splash.', y: 116, pose: 'oops', effect: 'splash' },
          { label: 'Bending reeds', outcome: 'Wide water splashes deep past the soft reeds.', y: 114, pose: 'oops', effect: 'crack' },
        ],
        0,
        'Which ending does the thaw evidence support?',
        ['Center ice holds', 'Reeds freeze hard', 'Plank bridge is safe'],
        2,
        'Watch out for clues showing warm water and thin ice.',
        'Cracking ice and warm mist warn of a thaw, making the plank bridge the only safe crossing.',
      ],
      [
        'cache',
        'Lina hides winter seeds. Clues: rising creek floods sand, mice tunnel under pine roots, and high oak bark seals tight.',
        72, 108,
        [
          { label: 'High oak hollow', outcome: 'Above the flood and sealed from mice, every seed stays dry.', y: 98, pose: 'happy', effect: 'cozy' },
          { label: 'Riverbank sand', outcome: 'Rising creek water floods over the sandy bank at dawn.', y: 116, pose: 'oops', effect: 'splash' },
          { label: 'Low pine roots', outcome: 'Hungry mice tunnel straight into the open root cache.', y: 114, pose: 'oops', effect: 'crack' },
        ],
        0,
        'Which ending keeps the seeds safe from all hazards?',
        ['High oak hollow', 'Riverbank sand', 'Low pine roots'],
        0,
        'Check which spot avoids both flooding water and tunneling mice.',
        'The high oak hollow sits above the floodwater and keeps mice out with tight bark.',
      ],
    ],
  ),
];
