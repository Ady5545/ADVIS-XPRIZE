import type { Lesson, Stage, Step } from './learning.mts';

export type KiteShape = 'diamond' | 'delta' | 'hex';
export type BowId = 'R' | 'G' | 'T';
export type SymCue = 'topCorner' | 'outerTip' | 'inwardFlag';
export type SymPose = 'blank' | 'mirror' | 'altA' | 'altB';
export type SkyId = 'paleSun' | 'nightSky' | 'mistSea';
export type ToneId = 'blend' | 'mid' | 'pop';
export type MotifCue = 'center' | 'border' | 'frame';
export type MotifId = 'empty' | 'centerSun' | 'edges' | 'clutter' | 'chevron' | 'blob' | 'oneSide' | 'framedStar' | 'crooked' | 'speck';

export type KiteVisual =
  | { readonly kind: 'kites'; readonly mode: 'shape'; readonly goal: KiteShape; readonly start: KiteShape; readonly solved: KiteShape }
  | { readonly kind: 'kites'; readonly mode: 'tail'; readonly seq: readonly BowId[]; readonly solved: BowId }
  | { readonly kind: 'kites'; readonly mode: 'symmetry'; readonly cue: SymCue; readonly solved: 'mirror' }
  | { readonly kind: 'kites'; readonly mode: 'contrast'; readonly sky: SkyId; readonly solved: 'pop' }
  | { readonly kind: 'kites'; readonly mode: 'motif'; readonly motifCue: MotifCue; readonly solved: MotifId };

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];
type Spec = [prompt: string, visual: KiteVisual, choices: readonly [string, string, string], correct: 0 | 1 | 2, hint: string, explanation: string];

function workshop(grade: Lesson['grade'], title: string, description: string, teacher: string, transfer: string, steps: [Spec, Spec, Spec]): Lesson {
  return {
    id: `kites-${grade}`, version: 1, world: 'creative', grade, art: 'origami', title, description, competency: description, teacher, transfer,
    steps: steps.map(([prompt, visual, choices, correct, hint, explanation], i): Step => ({
      stage: STAGES[i], prompt, visual, choices: [...choices], correct, hint, explanation,
    })),
  };
}

export const KITE_LESSONS: Lesson[] = [
  workshop(1, 'Kite Frame Shapes', 'Match kite silhouettes by comparing four-corner diamond, three-edge delta and six-sided hex frames.',
    'Have learners trace the corners of the Goal kite in the air before testing each frame shape.',
    'Fold three scrap paper shapes—a four-point diamond, a triangle and a hexagon—and label how many corners each kite frame has.', [
      ['Match the four-corner Goal kite. Which frame has four pointed corners?',
        { kind: 'kites', mode: 'shape', goal: 'diamond', start: 'delta', solved: 'diamond' },
        ['Delta triangle', 'Diamond frame', 'Six-sided hex'], 1, 'Count the sharp tips around the Goal kite and try each shape button.', 'A diamond kite joins two wooden spars to make four pointed corners.'],
      ['Match the wide triangular Goal kite. Which frame has three straight sides?',
        { kind: 'kites', mode: 'shape', goal: 'delta', start: 'hex', solved: 'delta' },
        ['Six-sided hex', 'Diamond frame', 'Delta triangle'], 2, 'Compare the Goal outline’s three corners with each shape in your studio.', 'A delta kite uses three straight edges to form a wide gliding triangle.'],
      ['Match the six-sided Goal kite. Which frame shapes a hexagon?',
        { kind: 'kites', mode: 'shape', goal: 'hex', start: 'delta', solved: 'hex' },
        ['Six-sided hex', 'Delta triangle', 'Diamond frame'], 0, 'Count all six flat edges around the Goal card before picking a shape.', 'A hexagonal kite balances six equal outer edges around its frame.'],
    ]),
  workshop(2, 'Repeating Kite Tails', 'Extend AB, AAB and ABC ribbon-bow patterns along a fluttering kite tail.',
    'Ask students to chant the bow shapes and colours aloud from top to bottom before filling the dashed slot.',
    'Tie six paper scraps along a piece of string in an A-B-A-B-A-B colour pattern and test if a partner can tie the seventh.', [
      ['Look at the bows on the tail: Coral, Gold, Coral, Gold. Which bow comes next?',
        { kind: 'kites', mode: 'tail', seq: ['R', 'G', 'R', 'G'], solved: 'R' },
        ['Gold diamond', 'Teal circle', 'Coral triangle'], 2, 'Say the repeating pair aloud from the top of the tail down to the dashed slot.', 'Coral and Gold alternate in pairs, so a Coral triangle bow comes next.'],
      ['The tail repeats Gold, Gold, Teal, Gold, Gold. Which bow completes the group?',
        { kind: 'kites', mode: 'tail', seq: ['G', 'G', 'T', 'G', 'G'], solved: 'T' },
        ['Teal circle', 'Coral triangle', 'Gold diamond'], 0, 'Group the first three bows together and spot what follows two Gold bows.', 'In a Gold-Gold-Teal pattern, a Teal circle bow finishes the second group.'],
      ['Follow the three-bow pattern: Coral, Teal, Gold, Coral, Teal. Which bow goes last?',
        { kind: 'kites', mode: 'tail', seq: ['R', 'T', 'G', 'R', 'T'], solved: 'G' },
        ['Coral triangle', 'Gold diamond', 'Teal circle'], 1, 'Check the first three bows in order to see what follows Coral and Teal.', 'Each three-bow cycle ends with a Gold diamond bow.'],
    ]),
  workshop(3, 'Mirror Kite Wings', 'Balance left and right kite wings by reflecting markings across the centre spine.',
    'Point to the dashed vertical spine and ask learners to imagine folding the kite in half so left meets right.',
    'Draw a diamond on folded paper, colour one wing’s corner and edge, then open it and trace the matching mirror wing.', [
      ['The left wing has a coral patch at the top corner. Where should its mirror twin sit on the right wing?',
        { kind: 'kites', mode: 'symmetry', cue: 'topCorner', solved: 'mirror' },
        ['At the top right corner', 'At the low bottom tip', 'Right on the centre spine'], 0, 'Test the right-wing buttons and imagine folding the kite along the dashed spine.', 'Mirror symmetry puts the matching coral patch at the same height on the top right corner.'],
      ['The left wing puts a gold star at the outer tip and a teal dot near the spine. Which right wing mirrors it?',
        { kind: 'kites', mode: 'symmetry', cue: 'outerTip', solved: 'mirror' },
        ['Star near spine, dot outside', 'Leave right wing plain', 'Star at outer tip, dot near spine'], 2, 'Check each shape’s distance from the centre spine on both wings.', 'A mirror wing keeps the teal dot close to the spine and the gold star at the outer tip.'],
      ['The left wing carries a flag pointing inward toward the spine. Which way should the right flag point?',
        { kind: 'kites', mode: 'symmetry', cue: 'inwardFlag', solved: 'mirror' },
        ['Outward away from spine', 'Inward toward the spine', 'Straight down the tail'], 1, 'Folding across the vertical spine flips left-pointing and right-pointing flags.', 'Mirroring across the spine turns the right flag to point inward toward the middle.'],
    ]),
  workshop(4, 'Sky and Kite Contrast', 'Choose high-contrast kite sail colours so a kite stands out clearly against bright, dark or misty skies.',
    'Have learners squint slightly at the sky—colours close to the backdrop fade while contrasting sails stay crisp.',
    'Cut three bright and pale paper kites and hold them against white paper and dark blue card to test which pops farthest away.', [
      ['The kite flies in a bright cream-yellow sun sky. Which sail colour stands out sharpest?',
        { kind: 'kites', mode: 'contrast', sky: 'paleSun', solved: 'pop' },
        ['Pale cream', 'Deep crimson', 'Soft peach'], 1, 'Try all three colours against the bright sky to see which edges stay boldest.', 'Deep crimson gives strong light-and-dark contrast against a pale sunny sky.'],
      ['At twilight in a deep indigo night sky, which kite sail shines clearest?',
        { kind: 'kites', mode: 'contrast', sky: 'nightSky', solved: 'pop' },
        ['Bright gold', 'Dark navy', 'Dusk purple'], 0, 'Compare dark blues with bright warm colours against the dark sky.', 'Bright gold pops vividly against deep twilight indigo.'],
      ['Against a cool misty blue-teal sky, which sail creates bold warm-cool contrast?',
        { kind: 'kites', mode: 'contrast', sky: 'mistSea', solved: 'pop' },
        ['Sky blue', 'Cool lilac', 'Warm tangerine'], 2, 'Test each sail colour to spot which warm shade separates cleanly from misty blue.', 'Warm tangerine contrasts cleanly against cool misty sky blue.'],
    ]),
  workshop(5, 'Decorative Kite Motifs', 'Anchor kite sails with purposeful focal emblems and balanced border motifs.',
    'Ask learners where their eye lands first on the kite sail and whether the motif follows the frame’s lines.',
    'Sketch a large diamond kite and add one bold sun or star at the spar crossing framed by neat corner chevrons.', [
      ['Where should one bold sun emblem sit to anchor the whole kite sail?',
        { kind: 'kites', mode: 'motif', motifCue: 'center', solved: 'centerSun' },
        ['Tiny dots on one edge', 'One bold sun at the spar crossing', 'Crowded marks in one corner'], 1, 'Try each motif layout and notice where the spars cross in the middle.', 'Placing one bold sun where the kite spars cross anchors the entire sail.'],
      ['Which border motif follows the kite’s outer edges evenly without crowding one side?',
        { kind: 'kites', mode: 'motif', motifCue: 'border', solved: 'chevron' },
        ['Even chevron along all edges', 'Heavy blob in one corner', 'Stripe on left edge only'], 0, 'Compare even edge chevrons against lopsided blobs and one-sided stripes.', 'An even chevron border echoes all four kite edges cleanly.'],
      ['Which star motif frames the kite sail cleanly around the centre?',
        { kind: 'kites', mode: 'motif', motifCue: 'frame', solved: 'framedStar' },
        ['Tiny speck at bottom tip', 'Crooked stack on one wing', 'Star framed by twin wave arcs'], 2, 'Test all three motifs to see which uses the centre and both wings in harmony.', 'A central star framed by twin wave arcs balances the full kite sail.'],
    ]),
];
