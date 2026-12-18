import type { Lesson, Stage, Step } from './learning.mts';

export type SlopeDir = 'left' | 'right' | 'center';
export type RainZone = 'L' | 'M' | 'R';
export type TraySetup = { readonly slope: 'gentle' | 'steep'; readonly rain: 'light' | 'heavy'; readonly cover: 'bare' | 'planted' };
export type RiverVisual =
  | { readonly kind: 'rivers'; readonly mode: 'slope'; readonly high: SlopeDir }
  | { readonly kind: 'rivers'; readonly mode: 'watershed'; readonly midTo: 'A' | 'B'; readonly revealRain: readonly RainZone[] }
  | { readonly kind: 'rivers'; readonly mode: 'erosion'; readonly focus: 'upper' | 'mouth' | 'compare'; readonly revealFlow: 'slow' | 'fast' }
  | { readonly kind: 'rivers'; readonly mode: 'cover'; readonly startCover: 'bare' | 'planted'; readonly revealCover: 'bare' | 'planted' }
  | { readonly kind: 'rivers'; readonly mode: 'fair'; readonly a: TraySetup; readonly bStart: TraySetup; readonly bSolution: TraySetup; readonly siltA: number; readonly siltB: number };

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];
type Spec = [prompt: string, visual: RiverVisual, choices: readonly [string, string, string], correct: 0 | 1 | 2, hint: string, explanation: string];
const riverLesson = (grade: Lesson['grade'], title: string, description: string, competency: string, teacher: string, transfer: string, steps: readonly [Spec, Spec, Spec]): Lesson =>
  ({ id: `rivers-${grade}`, version: 1, world: 'science', grade, art: 'river', title, description, competency, teacher, transfer,
    steps: steps.map(([prompt, visual, choices, correct, hint, explanation], i): Step => ({ stage: STAGES[i], prompt, visual, choices: [...choices], correct, hint, explanation })) });
const setup = (slope: TraySetup['slope'], rain: TraySetup['rain'], cover: TraySetup['cover']): TraySetup => ({ slope, rain, cover });

export const RIVER_LESSONS: Lesson[] = [
  riverLesson(1, 'Downhill Stream', 'Pour rain on high peaks and trace how water moves toward low basins.',
    'Observe that water always flows downhill from higher land to lower land.',
    'Point to HIGH and LOW markers before pouring rain. Ask learners which way a floating leaf travels.',
    'Prop one end of a folded cardboard tray on two books, place dry beans at the top, and spoon water onto the peak to trace the downhill path.', [
      ['Pour rain on the high hill. Which way does the water flow?', { kind: 'rivers', mode: 'slope', high: 'left' },
        ['Down to the low valley', 'Up over the cloud', 'Stops halfway up'], 0, 'Tap Pour rain and follow the stream arrows between HIGH and LOW.', 'Water runs downhill from the high left peak into the low right basin.'],
      ['Now the high peak sits on the right. Where does the rainwater pool?', { kind: 'rivers', mode: 'slope', high: 'right' },
        ['At the right peak', 'In the low left basin', 'Floating in mid-air'], 1, 'Pour rain and watch where the leaf floats and the blue pool fills.', 'Because the right side is higher, the stream flows left and pools in the low basin.'],
      ['Rain lands on the middle ridge. Why do streams run down both sides?', { kind: 'rivers', mode: 'slope', high: 'center' },
        ['Wind pushes water sideways', 'Water climbs up tall peaks', 'Water always flows downhill'], 2, 'Pour rain on the center peak and look at the arrows on both slopes.', 'Both slopes drop away from the peak, so water flows downhill both ways.'],
    ]),
  riverLesson(2, 'Streams & Watersheds', 'Test where rain falls around a ridge and watch small streams join into rivers.',
    'Trace how a watershed divide separates rivers and how tributaries add flow downstream.',
    'Trace the dashed RIDGE line with a finger first so learners see which slope drains into River A or River B.',
    'Crumple a sheet of paper into a ridge, trace its crest with a crayon, and drop water on each side to map two separate watersheds.', [
      ['Pour rain on West and Mid. What happens where the two streams meet?', { kind: 'rivers', mode: 'watershed', midTo: 'A', revealRain: ['L', 'M'] },
        ['They dry up at once', 'They join into one wider river', 'They jump over the ridge'], 1, 'Turn on Rain West and Rain Mid, then look at the fork marked Join.', 'Both tributary streams meet at the join and combine into a wider River A.'],
      ['Now the ridge lies west of Mid. Tap Rain Mid—which river catches that water?', { kind: 'rivers', mode: 'watershed', midTo: 'B', revealRain: ['M'] },
        ['River A on the west', 'Neither river', 'River B on the east'], 2, 'Check which side of the dashed RIDGE line holds Mid, then tap Rain Mid.', 'Mid sits on the east side of the ridge divide, so its water drains into River B.'],
      ['Rain West and Mid into River A while East stays dry. Which river carries more water?', { kind: 'rivers', mode: 'watershed', midTo: 'A', revealRain: ['L', 'M'] },
        ['River A (2 streams joined)', 'River B (0 streams)', 'Both carry the same'], 0, 'Turn on West and Mid, leave East off, and compare the 2x and 0x gauges.', 'Two joined streams fill River A to 2x while River B stays at 0x across the ridge.'],
    ]),
  riverLesson(3, 'Carve or Drop Sand', 'Switch between slow and fast river flow to compare erosion and deposition.',
    'Distinguish erosion on steep fast banks from deposition where flow slows at flat mouths.',
    'Ask learners to compare the steep bank edge and the flat river mouth before and after tapping Fast flow.',
    'Pour slow then fast spoonfuls of water down a tray of sand and pebbles; sketch where sand washes away and where it piles up.', [
      ['Run Fast flow. What happens to the soil along the steep upper bank?', { kind: 'rivers', mode: 'erosion', focus: 'upper', revealFlow: 'fast' },
        ['Sand piles higher on the cliff', 'Fast water wears soil away', 'Nothing moves at all'], 1, 'Tap Fast flow and watch the dashed circle at the steep upper bank.', 'Fast water erodes the steep bank, carving a notch and sweeping pebbles downstream.'],
      ['Watch pebbles reach the flat mouth where flow slows. What forms there?', { kind: 'rivers', mode: 'erosion', focus: 'mouth', revealFlow: 'fast' },
        ['They drop into a sandbar', 'They climb back up the hill', 'They turn into clouds'], 0, 'Run Fast flow and look inside the dashed circle at the wide flat mouth.', 'When fast water hits flat ground and slows down, it deposits sand and pebbles into a bar.'],
      ['Compare Slow flow and Fast flow. Which flow carries larger pebbles farther downstream?', { kind: 'rivers', mode: 'erosion', focus: 'compare', revealFlow: 'fast' },
        ['Slow flow only', 'Neither moves any grains', 'Fast flow carries more'], 2, 'Switch between Slow flow and Fast flow and compare the bank notch and mouth pile.', 'Fast flow has stronger moving water, so it erodes and moves more pebbles than slow flow.'],
    ]),
  riverLesson(4, 'Roots Hold the Soil', 'Test bare soil against a planted slope under rain and inspect the runoff jar.',
    'Explain how plant leaves and roots slow runoff and reduce soil erosion.',
    'Have learners compare the underground roots and the silt specks inside the runoff jar after pouring rain.',
    'Line two foil trays with soil, press grass clippings onto one, tilt both equally, and pour one cup of water down each to compare runoff jars.', [
      ['Choose Bare soil and pour rain. What collects inside the runoff jar?', { kind: 'rivers', mode: 'cover', startCover: 'bare', revealCover: 'bare' },
        ['Clear water with zero soil', 'Ice blocks from the hill', 'Muddy water with washed soil'], 2, 'Keep Bare soil selected, tap Pour rain, and read the jar.', 'Without roots to hold it, rain splashes bare soil downhill and leaves muddy silt in the jar.'],
      ['Switch to Planted slope and pour rain. How does the runoff change?', { kind: 'rivers', mode: 'cover', startCover: 'bare', revealCover: 'planted' },
        ['Slower flow and clearer water', 'Faster mudslide into the jar', 'All rain vanishes in air'], 0, 'Tap Planted then Pour rain, and compare the flow arrows and jar specks.', 'Leaves break the rain impact and roots grip the earth, giving slower, clearer runoff.'],
      ['Compare Bare soil and Planted after rain. Why did less soil wash from the planted hill?', { kind: 'rivers', mode: 'cover', startCover: 'planted', revealCover: 'planted' },
        ['Trees shaded out the rain', 'Roots held soil and slowed water', 'Soil became solid rock'], 1, 'Toggle between Bare soil and Planted with rain on, looking under the grass.', 'Plant roots bind soil grains together and slow surface water so little dirt washes away.'],
    ]),
  riverLesson(5, 'Fair Runoff Test', 'Match slope steepness and rainfall so only ground cover differs between two trays.',
    'Design and read single-variable fair comparisons of soil runoff.',
    'Check both Slope and Rain on Tray B against Tray A before reading the sediment spoons.',
    'Draw two river-tray test cards keeping slope angle and water amount identical while changing only bare vs planted ground, then record both jars.', [
      ['Tray A is Gentle with Heavy rain; Tray B starts Steep with Heavy rain. Why is this unfair?', { kind: 'rivers', mode: 'fair', a: setup('gentle', 'heavy', 'planted'), bStart: setup('steep', 'heavy', 'bare'), bSolution: setup('steep', 'heavy', 'bare'), siltA: 1, siltB: 4 },
        ['Tray A has green plants', 'Slopes are not equal', 'Both use Heavy rain'], 1, 'Compare Slope and Rain on Tray A and Tray B, then press Test both.', 'Tray B starts Steep while Tray A is Gentle, mixing slope steepness with plant cover.'],
      ['Tray A uses Steep slope and Light rain. Set Tray B so only plant cover differs.', { kind: 'rivers', mode: 'fair', a: setup('steep', 'light', 'planted'), bStart: setup('gentle', 'heavy', 'bare'), bSolution: setup('steep', 'light', 'bare'), siltA: 1, siltB: 4 },
        ['Gentle slope, Heavy rain', 'Gentle slope, Light rain', 'Steep slope, Light rain'], 2, 'Match Tray B slope and rain to Tray A before pressing Test both.', 'Setting Tray B to Steep slope and Light rain keeps both controls equal to Tray A.'],
      ['Make the test fair for Gentle slope and Heavy rain, then press Test both. Which washes more soil?', { kind: 'rivers', mode: 'fair', a: setup('gentle', 'heavy', 'planted'), bStart: setup('steep', 'heavy', 'bare'), bSolution: setup('gentle', 'heavy', 'bare'), siltA: 1, siltB: 4 },
        ['Tray B Bare (4 spoons)', 'Tray A Planted (1 spoon)', 'Both wash 2 spoons'], 0, 'Set Tray B to Gentle and Heavy first, then press Test both and compare jars.', 'In the fair Gentle + Heavy test, bare Tray B washed 4 spoons of silt while planted Tray A washed 1.'],
    ]),
];
