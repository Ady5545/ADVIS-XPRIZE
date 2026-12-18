import type { Lesson, Stage, Step } from './learning.mts';

export type PhaseIdx = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type SkyTime = 'sunset' | 'midnight' | 'dawn';
export type MoonVisual =
  | { readonly kind: 'moon'; readonly mode: 'shapes'; readonly start: PhaseIdx; readonly solve: PhaseIdx }
  | { readonly kind: 'moon'; readonly mode: 'sequence'; readonly seq: readonly PhaseIdx[]; readonly days: readonly number[]; readonly gap: number; readonly start: PhaseIdx; readonly solve: PhaseIdx }
  | { readonly kind: 'moon'; readonly mode: 'orbit'; readonly start: PhaseIdx; readonly solve: PhaseIdx }
  | { readonly kind: 'moon'; readonly mode: 'predict'; readonly startDay: number; readonly startPhase: PhaseIdx; readonly jump: number; readonly start: PhaseIdx; readonly solve: PhaseIdx }
  | { readonly kind: 'moon'; readonly mode: 'sky'; readonly startTime: SkyTime; readonly solveTime: SkyTime; readonly start: PhaseIdx; readonly solve: PhaseIdx };

export const PHASES: readonly { readonly name: string; readonly day: number; readonly desc: string }[] = [
  { name: 'New Moon', day: 1, desc: 'dark disc' },
  { name: 'Waxing Crescent', day: 4, desc: 'right edge lit' },
  { name: 'First Quarter', day: 8, desc: 'right half lit' },
  { name: 'Waxing Gibbous', day: 11, desc: 'mostly lit on right' },
  { name: 'Full Moon', day: 15, desc: 'whole circle lit' },
  { name: 'Waning Gibbous', day: 19, desc: 'mostly lit on left' },
  { name: 'Third Quarter', day: 22, desc: 'left half lit' },
  { name: 'Waning Crescent', day: 26, desc: 'left edge lit' },
];

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];
type Spec = [prompt: string, visual: MoonVisual, choices: readonly [string, string, string], correct: 0 | 1 | 2, hint: string, explanation: string];
const moonLesson = (grade: Lesson['grade'], title: string, description: string, competency: string, teacher: string, transfer: string, steps: readonly [Spec, Spec, Spec]): Lesson =>
  ({ id: `moon-${grade}`, version: 1, world: 'science', grade, art: 'moon', title, description, competency, teacher, transfer,
    steps: steps.map(([prompt, visual, choices, correct, hint, explanation], i): Step => ({ stage: STAGES[i], prompt, visual, choices: [...choices], correct, hint, explanation })) });

export const MOON_LESSONS: Lesson[] = [
  moonLesson(1, 'Moon Shapes in the Sky', 'Step through the night sky to observe how the Moon’s bright shape changes across days.',
    'Observe and describe basic Moon shapes (New, Crescent, Quarter, Full) from visual sky observations.',
    'Ask learners to trace the glowing edge in the air with a finger before naming whether a shape is thin, half, or round.',
    'Look outside with an adult on three clear evenings this month and sketch the Moon’s bright shape beside a rooftop or tree.', [
      ['Move through the pictures. What shape do you see on Day 15?',
        { kind: 'moon', mode: 'shapes', start: 0, solve: 4 },
        ['Full Moon', 'Thin crescent', 'Dark sky'], 0, 'Tap Next phase until Day 15 and look at the bright disc.', 'On Day 15, the whole circle of the Moon faces us lit up as a Full Moon.'],
      ['Step back from Day 15 to Day 8. Which half is lit in our picture?',
        { kind: 'moon', mode: 'shapes', start: 4, solve: 2 },
        ['Bottom half only', 'Right half only', 'All four edges'], 1, 'Tap Prev phase to reach Day 8 and check which side glows.', 'On Day 8 (First Quarter), the right half of the Moon glows brightly.'],
      ['Step back to Day 4 just before the half-lit Moon. What shape do you see?',
        { kind: 'moon', mode: 'shapes', start: 2, solve: 1 },
        ['A bright ring', 'A flat square', 'A thin crescent'], 2, 'Tap Prev phase to Day 4 and look at the narrow bright curve.', 'On Day 4, only a slim curved sliver on the right is lit — a Waxing Crescent.'],
    ]),
  moonLesson(2, 'Growing & Shrinking Moon', 'Fill missing cards in a month-long strip as the Moon waxes from right to full and wanes to left.',
    'Sequence waxing and waning Moon phases across a 29-day lunar cycle.',
    'Point out that the light grows from the right side first (waxing), then shrinks away toward the left side (waning).',
    'Cut four paper circles, shade a crescent, half, full, and waning half, and lay them in order across a table.', [
      ['Test phases in the blank Day 8 card between Crescent and Full Moon. Which side is lit?',
        { kind: 'moon', mode: 'sequence', seq: [0, 1, 2, 4], days: [1, 4, 8, 15], gap: 2, start: 1, solve: 2 },
        ['Only the top rim', 'The right half', 'The left half'], 1, 'Compare Day 4 (right edge) and Day 15 (whole circle) around the gap.', 'As the Moon grows toward full, the right half lights up at First Quarter on Day 8.'],
      ['After Day 15 Full Moon, the bright part shrinks. Fill Day 22 between Day 19 and Day 26.',
        { kind: 'moon', mode: 'sequence', seq: [4, 5, 6, 7], days: [15, 19, 22, 26], gap: 2, start: 5, solve: 6 },
        ['Left half lit', 'Right half lit', 'Completely dark'], 0, 'Look at Day 19 losing light on the right and Day 26 glowing only on the left.', 'At Third Quarter on Day 22, the left half stays lit while the right half is dark.'],
      ['Follow the shrinking crescent on Day 26 to the new sliver on Day 4. What sits at Day 29?',
        { kind: 'moon', mode: 'sequence', seq: [6, 7, 0, 1], days: [22, 26, 29, 4], gap: 2, start: 7, solve: 0 },
        ['Full Moon', 'First Quarter', 'New Moon'], 2, 'Step forward from the fading left sliver before the new right sliver starts.', 'Between waning and waxing crescents sits the dark New Moon to restart the cycle.'],
    ]),
  moonLesson(3, 'Sunlight on the Orbiting Moon', 'Move the Moon around Earth to compare its sunlit half in space with what skywatchers see.',
    'Explain that Moon phases result from our changing viewing angle of the Moon’s sunlit half, not Earth’s shadow.',
    'Keep pointing to the Moon ball in space: half stays yellow at every spot, even at New Moon.',
    'Shine one lamp on a ball in a darkened room while turning slowly in place to see crescent, half, and full shapes.', [
      ['Step the Moon around Earth. How much of the Moon does the Sun light at each stop?',
        { kind: 'moon', mode: 'orbit', start: 0, solve: 2 },
        ['Half is always lit', 'Sun turns off weekly', 'Earth blocks the Sun'], 0, 'Tap Move ahead several times and watch the Moon ball on the left diagram.', 'The Sun always lights half of the Moon; only our viewing angle from Earth changes.'],
      ['Move the Moon between the Sun and Earth. Why does it look dark from Earth?',
        { kind: 'moon', mode: 'orbit', start: 2, solve: 0 },
        ['Earth’s shadow hits it', 'Lit half faces away', 'Clouds hide the Moon'], 1, 'Step to the spot closest to the Sun and check which side faces Earth.', 'Between Sun and Earth, the sunlit half faces the Sun, leaving the dark side toward us.'],
      ['Orbit the Moon to the far side opposite the Sun. What appears in the Earth sky view?',
        { kind: 'moon', mode: 'orbit', start: 1, solve: 4 },
        ['A dark New Moon', 'A narrow sliver', 'A bright Full Moon'], 2, 'Move the Moon to the right of Earth, far from the Sun and inspect the Sky view.', 'Opposite the Sun, the Moon’s entire sunlit half faces Earth, giving a Full Moon.'],
    ]),
  moonLesson(4, 'Predict Next Week’s Moon', 'Use the ~29.5-day rhythm (about 7 days per quarter) to forecast future Moon phases.',
    'Predict Moon phases 7 or 14 days ahead using the ~29.5-day lunar cycle.',
    'Remind learners that each quarter step (New → First Quarter → Full → Third Quarter) takes about one week.',
    'Mark tonight’s Moon shape on a paper calendar and draw your prediction for the exact same weekday next week.', [
      ['Day 1 begins with a New Moon. Test phases to predict the sky 7 days later on Day 8.',
        { kind: 'moon', mode: 'predict', startDay: 1, startPhase: 0, jump: 7, start: 0, solve: 2 },
        ['Full Moon', 'First Quarter', 'Waning Crescent'], 1, 'Seven days is one quarter of a ~29-day month; step two phases past dark.', 'About one week after New Moon, the right half is lit as a First Quarter Moon.'],
      ['On Day 8 you spot a First Quarter Moon. Predict the phase 7 days later on Day 15.',
        { kind: 'moon', mode: 'predict', startDay: 8, startPhase: 2, jump: 7, start: 2, solve: 4 },
        ['New Moon', 'Third Quarter', 'Full Moon'], 2, 'Add one more week of growing brightness on the right side.', 'Two weeks into the cycle (7 days after First Quarter), the Moon reaches Full Moon.'],
      ['A Full Moon shines on Day 15. Predict what appears 14 days (two weeks) later on Day 29.',
        { kind: 'moon', mode: 'predict', startDay: 15, startPhase: 4, jump: 14, start: 6, solve: 0 },
        ['New Moon', 'First Quarter', 'Waxing Gibbous'], 0, 'Fourteen days is half of the ~29-day cycle after Full Moon.', 'About two weeks after Full Moon, the lit portion has waned away to a New Moon.'],
    ]),
  moonLesson(5, 'Time & Direction Detective', 'Match Moon phase, sky direction (East–South–West), and time of night in the Northern Hemisphere.',
    'Relate a Moon phase’s lit side and horizon position to the Sun’s direction at sunset, midnight, and dawn.',
    'In our simplified mid-northern sky model, face south: East is on the left and West is on the right, so the lit Moon edge points toward the Sun.',
    'Note the time and compass direction (East, South, or West) when you next spot a daytime or twilight Moon.', [
      ['At Sunset, the Sun sits just below West on the right. Step to Waxing Crescent—which side shines?',
        { kind: 'moon', mode: 'sky', startTime: 'sunset', solveTime: 'sunset', start: 0, solve: 1 },
        ['The left side', 'Only the bottom rim', 'The right side'], 2, 'Check which side of the Waxing Crescent faces the warm West glow.', 'In the western evening sky, the Moon’s right edge faces the setting Sun and shines.'],
      ['Switch to Midnight. Which phase is high in the south in this model?',
        { kind: 'moon', mode: 'sky', startTime: 'sunset', solveTime: 'midnight', start: 2, solve: 4 },
        ['Full Moon', 'New Moon', 'Waning Crescent'], 0, 'Select Midnight and step phases until the Moon sits high at the South peak.', 'Directly opposite the Sun at midnight, the Full Moon rides highest in the South sky.'],
      ['Switch to Dawn and step to Waning Crescent low in the East. Why is its left edge bright?',
        { kind: 'moon', mode: 'sky', startTime: 'midnight', solveTime: 'dawn', start: 4, solve: 7 },
        ['Stars light the left', 'Left faces rising Sun', 'Earth shadow hides right'], 1, 'Compare the crescent’s glowing edge with the Dawn Sun glow on the East horizon.', 'Before sunrise, the Moon sits in the eastern sky with its left side facing the rising Sun.'],
    ]),
];
