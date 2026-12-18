import type { Lesson, Stage, Step } from './learning.mts';

export type ExploreScene = 'coast' | 'waters' | 'relief' | 'fulcrum' | 'leverage' | 'ramp';

export type ExploreVisual = {
  kind: 'explore';
  scene: ExploreScene;
  start: number;
  result: number;
};

type StepSpec = {
  scene: ExploreScene;
  start: number;
  result: number;
  prompt: string;
  choices: string[];
  correct: number;
  explanation: string;
  hint: string;
  retryHints: Readonly<Record<number, string>>;
};

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

function exploreLesson(
  id: 'land-water' | 'machines',
  details: Omit<Lesson, 'id' | 'version' | 'world' | 'steps'>,
  steps: readonly [StepSpec, StepSpec, StepSpec],
): Lesson {
  return {
    ...details,
    id,
    version: 1,
    world: 'science',
    steps: steps.map(
      ({ scene, start, result, prompt, choices, correct, explanation, hint, retryHints }, index): Step => ({
        stage: STAGES[index],
        prompt,
        choices,
        correct,
        explanation,
        hint,
        retryHints,
        visual: { kind: 'explore', scene, start, result },
      }),
    ),
  };
}

export const EXPLORE_LESSONS: Lesson[] = [
  exploreLesson(
    'land-water',
    {
      grade: 3,
      title: 'Land and Water',
      art: 'island',
      description: 'Explore landforms and bodies of water.',
      competency: 'Distinguish landforms (island, peninsula, plateau, plain) and bodies of water (lake, river) by how land and water meet.',
      teacher: 'Ask learners to trace where blue water touches green land before revealing. Contrast an island (water on every side) with a peninsula (water on three sides), a lake with a river, and a flat-topped plateau with a pointed mountain.',
      transfer: 'Shape damp sand or clay in a shallow tray with water. Build an island, connect one edge to make a peninsula, and scoop a hollow for a lake.',
    },
    [
      {
        scene: 'coast',
        start: 0,
        result: 2,
        prompt: 'Water surrounds Land B. What is it?',
        choices: ['Peninsula', 'Island', 'Mountain'],
        correct: 1,
        explanation: 'Land B has water on every side, so it is an island. Land A has water on three sides and joins the mainland, making it a peninsula.',
        hint: 'Trace the edge of Land B in the sea. Can you walk onto the mainland without crossing water?',
        retryHints: {
          0: 'Check Land A instead: it has water on three sides and connects to the mainland by land. Land B is separated on every side.',
          2: 'A mountain is tall land rising to a peak, even far inland. Notice how sea water surrounds Land B completely.',
        },
      },
      {
        scene: 'waters',
        start: 0,
        result: 2,
        prompt: 'Land surrounds Water B. What is it?',
        choices: ['River', 'Ocean', 'Lake'],
        correct: 2,
        explanation: 'Water B is a lake because land surrounds it on every side. Water A flows downhill in a channel to the sea as a river.',
        hint: 'Compare Water A and Water B. One flows along a channel toward the sea, while the other is closed in by shore.',
        retryHints: {
          0: 'Water A travels downhill along a narrow channel toward the coast. Look at Water B, which stays enclosed by green shore.',
          1: 'An ocean is a huge body of salt water stretching past the coast. Water B is a smaller pool tucked inside dry land.',
        },
      },
      {
        scene: 'relief',
        start: 0,
        result: 2,
        prompt: 'Look at B. What do we call high land with a flat top?',
        choices: ['Plateau', 'Valley', 'Island'],
        correct: 0,
        explanation: 'A plateau is high land with steep sides and a wide, flat top. Peak A is a pointed mountain, and Lowland C is a flat plain.',
        hint: 'Measure Feature B to check both its height above the plain and the shape of its top.',
        retryHints: {
          1: 'A valley is low ground tucked down between hills, not high ground rising above the plain.',
          2: 'An island is land surrounded by water on every side. Look at Feature B rising high above dry land.',
        },
      },
    ],
  ),
  exploreLesson(
    'machines',
    {
      grade: 4,
      title: 'Simple Machines',
      art: 'lever',
      description: 'Test levers and ramps to lift heavy loads.',
      competency: 'Identify the fulcrum of a lever and explain how lever arm length and ramp slope change the push needed.',
      teacher: 'Invite learners to predict which side moves or which setup needs less push before revealing. Act it out with a stiff ruler over a pencil and a heavy eraser.',
      transfer: 'Balance a stiff ruler across a pencil on a table. Lift a book with the pencil close to the book, then far from the book, and feel the change in push.',
    },
    [
      {
        scene: 'fulcrum',
        start: 0,
        result: 1,
        prompt: 'Tilt the beam. What is its turning point called?',
        choices: ['Fulcrum', 'Ramp', 'Axle'],
        correct: 0,
        explanation: 'The triangular support is the fulcrum. A lever turns around its fulcrum so pushing one end lifts the load on the other.',
        hint: 'Watch the triangle beneath the beam while the crate and handle tilt up and down.',
        retryHints: {
          1: 'A ramp is a sloped surface used to slide or roll loads upward, not the turning support under a bar.',
          2: 'An axle is a rod passing through the center of a wheel. Look at the triangular block holding up this bar.',
        },
      },
      {
        scene: 'leverage',
        start: 1,
        result: 0,
        prompt: 'Where should the fulcrum go to make lifting easier?',
        choices: ['In the middle', 'Close to the rock', 'Close to your hand'],
        correct: 1,
        explanation: 'Placing the fulcrum close to the rock gives your hand a longer lever arm, so a smaller push lifts the heavy load.',
        hint: 'Move the fulcrum to all three spots and compare the length of the handle arm and the push gauge.',
        retryHints: {
          0: 'With the fulcrum in the middle, both sides of the bar are equal in length, so the push stays medium.',
          2: 'When the fulcrum sits near your hand, the handle side is short and lifting takes a much harder push.',
        },
      },
      {
        scene: 'ramp',
        start: 0,
        result: 2,
        prompt: 'Which ramp needs less force to reach the same height?',
        choices: ['The short, steep ramp', 'Both need the same force', 'The long, gentle ramp'],
        correct: 2,
        explanation: 'A long, gentle ramp spreads the same climb over a longer distance, so each part of the climb needs a smaller push.',
        hint: 'Compare how steeply each ramp climbs to the same height. Think of walking up a gentle path versus a steep step.',
        retryHints: {
          0: 'The shorter ramp is steeper. Compare the two push gauges.',
          1: 'The ramps reach the same height. Look at how far each one goes.',
        },
      },
    ],
  ),
];
