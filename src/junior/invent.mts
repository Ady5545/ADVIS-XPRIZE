import type { Lesson, Stage, Step } from './learning.mts';

export type InventWorkshop = 'tower' | 'bridge' | 'brace' | 'gears' | 'circuit';

export type InventVisual = {
  kind: 'invent';
  workshop: InventWorkshop;
  stageIndex: 0 | 1 | 2;
  start: number;
  result: number;
};

type InventStepSpec = {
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

function inventLesson(
  grade: Lesson['grade'],
  workshop: InventWorkshop,
  details: Pick<Lesson, 'title' | 'description' | 'competency' | 'teacher' | 'transfer'>,
  steps: readonly [InventStepSpec, InventStepSpec, InventStepSpec],
): Lesson {
  return {
    ...details,
    id: `invent-${grade}`,
    version: 1,
    grade,
    world: 'invent',
    art: 'tools',
    steps: steps.map(
      (spec, i): Step => ({
        stage: STAGES[i],
        prompt: spec.prompt,
        choices: spec.choices,
        correct: spec.correct,
        explanation: spec.explanation,
        hint: spec.hint,
        retryHints: spec.retryHints,
        visual: {
          kind: 'invent',
          workshop,
          stageIndex: i as 0 | 1 | 2,
          start: spec.start,
          result: spec.result,
        },
      }),
    ),
  };
}

export const INVENT_LESSONS: Lesson[] = [
  inventLesson(
    1,
    'tower',
    {
      title: 'Steady Towers',
      description: 'Stack blocks so towers stand steady.',
      competency: 'Use a wide base and centred blocks to keep a stacked tower balanced.',
      teacher:
        'Give learners wooden blocks or empty boxes on a flat table. Ask where the weight sits before tapping the stack to test stability.',
      transfer:
        'Stack four empty boxes on the floor with the biggest box at the bottom, then tap the top lightly to check if it wobbles.',
    },
    [
      {
        start: 0,
        result: 1,
        prompt: 'Test tower gives a little push. Which base stays steady?',
        choices: ['Wide bottom', 'Narrow bottom', 'No bottom block'],
        correct: 0,
        explanation:
          'A wider base makes the tower harder to tip over.',
        hint: 'Switch between Narrow base and Wide base, then press Test tower to compare.',
        retryHints: {
          1: 'Watch the edge of the narrow base when the tower gets a little push.',
          2: 'Without a bottom block on the bench, the upper blocks have no broad foundation.',
        },
      },
      {
        start: 0,
        result: 1,
        prompt: 'Move the top block across the base and tap Test tower. Where does it balance?',
        choices: ['Hanging off the left', 'In the centre', 'Hanging off the right'],
        correct: 1,
        explanation:
          'Placing the top block in the centre keeps its weight directly over the base below.',
        hint: 'Try Left edge, Centre, and Right edge, and press Test tower each time.',
        retryHints: {
          0: 'When the block hangs off the left edge, its overhanging weight pulls it sideways.',
          2: 'When the block hangs off the right edge, nothing supports the outer half.',
        },
      },
      {
        start: 0,
        result: 2,
        prompt: 'Which stack stays steady after a push? Start at the bottom.',
        choices: ['Small, Medium, Big', 'Medium, Small, Big', 'Big, Medium, Small'],
        correct: 2,
        explanation:
          'Big at the bottom, Medium in the middle, and Small on top gives every block a wider support below.',
        hint: 'Test each stack and watch whether wider blocks sit above narrower ones.',
        retryHints: {
          0: 'Putting Small at the bottom leaves both larger blocks overhanging the thin support.',
          1: 'Putting Big at the very top makes the stack top-heavy over narrower blocks.',
        },
      },
    ],
  ),
  inventLesson(
    2,
    'bridge',
    {
      title: 'Strong Bridges',
      description: 'Span a river so a cart crosses safely.',
      competency: 'Compare bridge spans and see how middle piers and arches stop sagging.',
      teacher:
        'Lay a strip of card across two cups and place coins on the middle. Compare adding a middle cup or curving an arch beneath.',
      transfer:
        'Rest a stiff paper card across two books with a small eraser on the middle, then slide a third book under the centre to test.',
    },
    [
      {
        start: 0,
        result: 1,
        prompt: 'Test the bridge with and without a middle post. What helps the cart cross?',
        choices: ['Remove the banks', 'Add a middle post', 'Use a thinner plank'],
        correct: 1,
        explanation:
          'A middle post holds up the centre of the plank and turns one wide gap into two short, strong spans.',
        hint: 'Test Open span first, then choose Add middle post and press Send cart.',
        retryHints: {
          0: 'The deck needs both river banks at the ends to rest on.',
          2: 'A thinner plank bends even further when the cart rolls onto it.',
        },
      },
      {
        start: 0,
        result: 1,
        prompt: 'Compare the flat strip and the curved arch with Send cart. Which holds the load?',
        choices: ['Only empty air', 'A flat thin strip', 'A curved arch'],
        correct: 2,
        explanation:
          'A curved arch guides the push outward into the two banks so the roadway stays firm.',
        hint: 'Switch between Flat strip and Curved arch, then tap Send cart to compare how the deck behaves.',
        retryHints: {
          0: 'An empty gap gives the cart nothing to roll across.',
          1: 'Watch the flat strip when the cart reaches the middle—it bends downward.',
        },
      },
      {
        start: 0,
        result: 1,
        prompt: 'Move the single support post and send the cart. Where does it keep both sides strong?',
        choices: ['In the middle of the gap', 'Against the left bank', 'Against the right bank'],
        correct: 0,
        explanation:
          'Putting the post in the middle makes both open halves short and equal so neither sags.',
        hint: 'Test the post at each spot and watch which half of the bridge still bends.',
        retryHints: {
          1: 'Putting the post against the left bank leaves a very wide, weak span on the right.',
          2: 'Putting the post against the right bank leaves a long, sagging span on the left.',
        },
      },
    ],
  ),
  inventLesson(
    3,
    'brace',
    {
      title: 'Brace the Frame',
      description: 'Stop square frames from leaning sideways.',
      competency: 'Show why triangles hold firm under sideways push while unbraced rectangles rack.',
      teacher:
        'Pin four cardboard strips into a square and push one top corner. Add one diagonal strip corner-to-corner and compare.',
      transfer:
        'Join four straws into a square, press a top corner gently, then tape one diagonal straw across two opposite corners and test again.',
    },
    [
      {
        start: 1,
        result: 0,
        prompt: 'Try Push side on both frames. Which shape keeps upright without leaning?',
        choices: ['Triangle frame', 'Square frame', 'Unpinned sticks'],
        correct: 0,
        explanation:
          'A triangle locks its three sides together so its corners cannot fold sideways when pushed.',
        hint: 'Press Push side on the Square frame, then switch to Triangle frame and push again.',
        retryHints: {
          1: 'Watch the Square frame under Push side—its corner pins fold sideways.',
          2: 'Sticks without pins or joints cannot stay together as a frame.',
        },
      },
      {
        start: 0,
        result: 1,
        prompt: 'Add the diagonal bar across the square gate and press Push side. What did it form inside?',
        choices: ['Two smaller squares', 'Two triangles', 'A round wheel'],
        correct: 1,
        explanation:
          'A bar from corner to corner divides the square into two rigid triangles that resist leaning.',
        hint: 'Add the Diagonal brace and count the sides of each shape created inside the gate.',
        retryHints: {
          0: 'Notice the diagonal bar cuts from corner to corner—each half has three sides, not four.',
          2: 'All the bars are straight—look at the two three-sided shapes inside the frame.',
        },
      },
      {
        start: 0,
        result: 2,
        prompt: 'Test a flat middle bar and a corner-to-corner brace with Push side. Which stops leaning?',
        choices: ['Leaving the frame open', 'A flat middle bar', 'A corner-to-corner brace'],
        correct: 2,
        explanation:
          'Only the corner-to-corner brace creates triangles; a flat middle bar just leaves two rectangles that still lean.',
        hint: 'Press Push side on both the flat middle bar and the corner-to-corner brace.',
        retryHints: {
          0: 'Without any brace, the four corner pins swing freely sideways.',
          1: 'Notice that the flat middle bar splits the frame into two smaller rectangles that still lean.',
        },
      },
    ],
  ),
  inventLesson(
    4,
    'gears',
    {
      title: 'Turning Gears',
      description: 'Turn linked gears to change direction and speed.',
      competency: 'Predict rotation direction in meshed gears and compare gear tooth ratios.',
      teacher:
        'Pin two toothed cardboard gears on foam board so teeth interlock. Mark one tooth on each wheel to count turns.',
      transfer:
        'Draw two meshed gears on paper with a clockwise arrow on the first gear and trace the push at the touching teeth.',
    },
    [
      {
        start: 0,
        result: 1,
        prompt: 'Turn Gear A clockwise. Which way do its teeth turn meshed Gear B?',
        choices: ['Clockwise too', 'The opposite way (anti-clockwise)', 'Gear B stays still'],
        correct: 1,
        explanation:
          'Where the teeth meet in the middle, Gear A pushes Gear B downward, spinning it the opposite way.',
        hint: 'Tap Turn A and follow the curved arrows and marker dots on both gears.',
        retryHints: {
          0: 'Watch the touching teeth in the centre—pushing one side down spins the second gear the other way.',
          2: 'Because the teeth interlock, turning Gear A must push Gear B.',
        },
      },
      {
        start: 0,
        result: 1,
        prompt: 'Turn Gear A clockwise through Gear B to Gear C. Which way does Gear C spin?',
        choices: ['Anti-clockwise', 'Back and forth', 'Clockwise'],
        correct: 2,
        explanation:
          'Gear A turns clockwise, reverses Gear B to anti-clockwise, and reverses Gear C back to clockwise.',
        hint: 'Tap Turn A and trace the direction step by step from A to B to C.',
        retryHints: {
          0: 'Gear B turns anti-clockwise, and Gear B reverses Gear C once more.',
          1: 'Turning Gear A steadily spins the connected gears in steady directions.',
        },
      },
      {
        start: 0,
        result: 1,
        prompt: 'Turn the 6-tooth gear one full turn. How far does the 12-tooth gear turn?',
        choices: ['Half a turn', 'One full turn', 'Two full turns'],
        correct: 0,
        explanation:
          'Six teeth push 6 of the 12 teeth on the larger gear, so the 12-tooth gear moves half a turn.',
        hint: 'Tap Turn 1 full turn once and watch where the red dot on the 12-tooth gear stops.',
        retryHints: {
          1: 'One full turn of the big gear needs all 12 teeth to pass, while the small gear only has 6.',
          2: 'A larger gear with twice as many teeth completes fewer turns, not more.',
        },
      },
    ],
  ),
  inventLesson(
    5,
    'circuit',
    {
      title: 'Light the Loop',
      description: 'Wire a battery, switch and bulb in a closed loop.',
      competency: 'Verify that electric current lights a bulb only along a complete conductive loop.',
      teacher:
        'Use a 1.5 V cell, wire leads and a torch bulb. Ask learners to trace one unbroken path from + through the bulb back to −.',
      transfer:
        'Draw a battery, switch and bulb on paper and trace one unbroken loop with your finger from + through the bulb back to −.',
    },
    [
      {
        start: 0,
        result: 1,
        prompt: 'Connect the return wire to the battery. Why does the bulb light up?',
        choices: [
          'Electricity flows in a full loop',
          'The bulb makes its own power',
          'Only one wire is ever needed',
        ],
        correct: 0,
        explanation:
          'Electric current flows only when an unbroken loop connects the battery, the bulb, and the return path.',
        hint: 'Toggle between Wire open and Connect wire and trace the path from + to −.',
        retryHints: {
          1: 'Without both wires joined to the battery, the bulb stays completely dark.',
          2: 'Look at Wire open—one wire alone leaves a break in the circuit.',
        },
      },
      {
        start: 0,
        result: 1,
        prompt: 'Flip the switch open and closed. When does the bulb light up?',
        choices: [
          'When the switch is open',
          'When the switch is closed',
          'When the switch blade is lifted',
        ],
        correct: 1,
        explanation:
          'Closing the switch bridges the gap with metal so current can flow around the whole loop.',
        hint: 'Try both Open switch and Close switch and watch the gap at the brass contacts.',
        retryHints: {
          0: 'An open switch leaves an air gap so electricity cannot cross.',
          2: 'Lifting the blade breaks the loop just like unplugging a wire.',
        },
      },
      {
        start: 3,
        result: 2,
        prompt: 'Test each bridge piece in the gap. Which material completes the circuit to light the bulb?',
        choices: ['Wooden stick', 'Plastic ruler', 'Copper strip'],
        correct: 2,
        explanation:
          'Copper is an electrical conductor that lets current pass across the gap, while wood and plastic insulate.',
        hint: 'Place each of the three pieces in the test gap and watch whether the bulb lights.',
        retryHints: {
          0: 'Wood is an insulator—electric current cannot flow through it to close the loop.',
          1: 'Plastic is an insulator—look for a material that lets current cross the gap.',
        },
      },
    ],
  ),
];
