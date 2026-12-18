import type { Lesson, Stage, Step } from './learning.mts';

export type GlassShape = 'arch' | 'diamond' | 'hex';
export type PaneCol = 'R' | 'A' | 'T';
export type GlassTint = 'R' | 'A' | 'B';
export type BlendGoal = 'emerald' | 'tangerine' | 'violet';
export type GlassSymCue = 'topLeaf' | 'twinGems' | 'cornerArc';
export type GlassSymPose = 'blank' | 'mirror' | 'altA' | 'altB';
export type RadialCue = 'hub' | 'petals' | 'rim';
export type RadialId = 'empty' | 'sunHub' | 'edgeDots' | 'oneQuadrant' | 'evenPetals' | 'halfRing' | 'thickBar' | 'scallopRim' | 'lopsided' | 'tinyChip';

export type GlassVisual =
  | { readonly kind: 'glass'; readonly mode: 'shape'; readonly goal: GlassShape; readonly start: GlassShape; readonly solved: GlassShape }
  | { readonly kind: 'glass'; readonly mode: 'sequence'; readonly seq: readonly PaneCol[]; readonly solved: PaneCol }
  | { readonly kind: 'glass'; readonly mode: 'layer'; readonly base: GlassTint; readonly goal: BlendGoal; readonly solved: GlassTint }
  | { readonly kind: 'glass'; readonly mode: 'symmetry'; readonly cue: GlassSymCue; readonly solved: 'mirror' }
  | { readonly kind: 'glass'; readonly mode: 'radial'; readonly radialCue: RadialCue; readonly solved: RadialId };

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];
type Spec = [prompt: string, visual: GlassVisual, choices: readonly [string, string, string], correct: 0 | 1 | 2, hint: string, explanation: string];

function studio(grade: Lesson['grade'], title: string, description: string, teacher: string, transfer: string, steps: [Spec, Spec, Spec]): Lesson {
  return {
    id: `glass-${grade}`, version: 1, world: 'creative', grade, art: 'mosaic', title, description, competency: description, teacher, transfer,
    steps: steps.map(([prompt, visual, choices, correct, hint, explanation], i): Step => ({
      stage: STAGES[i], prompt, visual, choices: [...choices], correct, hint, explanation,
    })),
  };
}

export const GLASS_LESSONS: Lesson[] = [
  studio(1, 'Stained-Glass Pane Shapes', 'Match stained-glass window panes by comparing round-top arch, four-corner diamond and six-sided hex shapes.',
    'Invite learners to trace the curved or straight edges of the Goal pane before testing each glass cut.',
    'Cut three stained-glass pane silhouettes from coloured paper—an arch, a diamond and a hexagon—and trace their corners on a sunny window.', [
      ['Match the round-top Goal pane. Which glass cut has a curved arch top?',
        { kind: 'glass', mode: 'shape', goal: 'arch', start: 'diamond', solved: 'arch' },
        ['Diamond pane', 'Round-top arch', 'Six-sided hex'], 1, 'Compare the Goal pane’s smooth curved top with each shape button.', 'An arch pane has a smooth rounded top above two straight side walls.'],
      ['Match the four-corner Goal pane. Which glass cut forms a diamond?',
        { kind: 'glass', mode: 'shape', goal: 'diamond', start: 'hex', solved: 'diamond' },
        ['Six-sided hex', 'Round-top arch', 'Diamond pane'], 2, 'Count the four pointed corners of the Goal pane and test the shapes.', 'A diamond pane joins four straight edges at four pointed corners.'],
      ['Match the six-sided Goal pane. Which glass cut shapes a hexagon?',
        { kind: 'glass', mode: 'shape', goal: 'hex', start: 'arch', solved: 'hex' },
        ['Six-sided hex', 'Diamond pane', 'Round-top arch'], 0, 'Count all six straight sides around the Goal frame before choosing.', 'A hexagonal pane fits six equal straight sides neatly into a honeycomb window.'],
    ]),
  studio(2, 'Stained-Glass Colour Bands', 'Extend AB, AAB and ABC translucent colour sequences across a sunlit stained-glass transom.',
    'Have students say the colour pattern aloud from left to right before filling the dashed glass slot.',
    'Tape six coloured cellophane squares in an A-B-A-B-A-B band across a windowpane and ask a friend to place the seventh.', [
      ['Follow the glass band: Ruby, Amber, Ruby, Amber. Which pane goes next?',
        { kind: 'glass', mode: 'sequence', seq: ['R', 'A', 'R', 'A'], solved: 'R' },
        ['Amber gold', 'Ruby red', 'Teal blue'], 1, 'Chant the alternating pair from the left edge to the dashed pane.', 'Ruby and Amber alternate in pairs, so a Ruby red pane completes the band.'],
      ['The transom repeats Amber, Amber, Teal, Amber, Amber. Which glass finishes it?',
        { kind: 'glass', mode: 'sequence', seq: ['A', 'A', 'T', 'A', 'A'], solved: 'T' },
        ['Teal blue', 'Ruby red', 'Amber gold'], 0, 'Group the first three panes together and check what follows two Ambers.', 'In an Amber-Amber-Teal rhythm, a Teal blue pane completes the second group.'],
      ['Read the three-colour border: Ruby, Teal, Amber, Ruby, Teal. Which pane goes last?',
        { kind: 'glass', mode: 'sequence', seq: ['R', 'T', 'A', 'R', 'T'], solved: 'A' },
        ['Ruby red', 'Teal blue', 'Amber gold'], 2, 'Look at the first three panes in order to see what follows Ruby and Teal.', 'Each three-pane cycle finishes with a warm Amber gold glass pane.'],
    ]),
  studio(3, 'Translucent Glass Layering', 'Try the studio palette to match a target colour.',
    'The studio uses preset colour pairs. Real filters can give different colours or block most light.',
    'Draw three overlapping pairs of circles. Colour the overlaps using the studio palette.', [
      ['Which tile over Amber makes Emerald in this studio?',
        { kind: 'glass', mode: 'layer', base: 'A', goal: 'emerald', solved: 'B' },
        ['Ruby glass', 'Blue glass', 'Amber glass'], 1, 'Slide each translucent sheet over the Amber pane and watch the centre lens.', 'The studio pairs Blue and Amber for Emerald.'],
      ['The base pane is glowing Ruby red. Which sheet overlaps it to make warm Tangerine?',
        { kind: 'glass', mode: 'layer', base: 'R', goal: 'tangerine', solved: 'A' },
        ['Amber glass', 'Blue glass', 'Ruby glass'], 0, 'Test all three glass sheets over Ruby to match the bright Tangerine swatch.', 'Our palette pairs Ruby and Amber for Tangerine.'],
      ['Which tile over Blue gives Violet in this palette?',
        { kind: 'glass', mode: 'layer', base: 'B', goal: 'violet', solved: 'R' },
        ['Blue glass', 'Amber glass', 'Ruby glass'], 2, 'Compare the blended centre glow of each overlay against the Violet Goal.', 'Our palette pairs Ruby and Blue for Violet.'],
    ]),
  studio(4, 'Mirror Stained-Glass Windows', 'Balance twin arched window panels by reflecting coloured panes across the vertical lead mullion.',
    'Trace the dashed centre lead line and ask learners to imagine folding the left windowpane onto the right.',
    'Fold tracing paper in half, draw and colour one half of an arched window, then trace the mirror panes on the other half.', [
      ['The left arch has a ruby leaf at the top corner. Where does its mirror pane belong?',
        { kind: 'glass', mode: 'symmetry', cue: 'topLeaf', solved: 'mirror' },
        ['Low bottom corner', 'Top right corner', 'Centre mullion bar'], 1, 'Test the right-arch buttons and imagine folding along the dashed lead line.', 'Mirror symmetry places the matching ruby leaf at the same height on the top right corner.'],
      ['The left panel sets an amber diamond outside and a teal gem near the lead line. Which mirrors it?',
        { kind: 'glass', mode: 'symmetry', cue: 'twinGems', solved: 'mirror' },
        ['Diamond inside, gem outside', 'Leave right panel clear', 'Diamond outside, gem near lead'], 2, 'Check how close each jewel sits to the vertical lead mullion on both sides.', 'A mirror panel keeps the teal gem beside the lead line and the amber diamond outside.'],
      ['The left panel holds a blue wedge pointing inward to the lead line. How should the right wedge point?',
        { kind: 'glass', mode: 'symmetry', cue: 'cornerArc', solved: 'mirror' },
        ['Inward toward lead line', 'Outward to outer frame', 'Straight down to sill'], 0, 'Folding across the middle lead line flips left-pointing and right-pointing wedges.', 'Reflecting across the mullion turns the right blue wedge to point inward toward the centre.'],
    ]),
  studio(5, 'Radial Rose Window Design', 'Compose a balanced circular rose window using central medallions, repeating spokes and full outer rings.',
    'Ask learners whether every slice around the hub shares the same rhythm when spinning the rose window in their mind.',
    'Fold a paper circle into eight slices, draw one petal motif in one slice, and repeat it evenly around the centre to make a paper rose window.', [
      ['Where should a bold golden rosette sit to anchor the entire rose window?',
        { kind: 'glass', mode: 'radial', radialCue: 'hub', solved: 'sunHub' },
        ['One bold rosette at hub', 'Tiny dots on one side', 'Cluster at top edge'], 0, 'Test each layout and notice where all eight lead spokes meet.', 'Placing one golden rosette where every spoke meets anchors the radial window.'],
      ['Which petal layout fills all eight spokes evenly around the rose circle?',
        { kind: 'glass', mode: 'radial', radialCue: 'petals', solved: 'evenPetals' },
        ['Heavy bar across circle', 'Alternating petals all around', 'Petals on left half only'], 1, 'Compare balanced petals around the full circle against lopsided bars or half-rings.', 'Alternating ruby and teal petals around every spoke creates true radial harmony.'],
      ['Which outer ring design frames the golden hub evenly around the rim?',
        { kind: 'glass', mode: 'radial', radialCue: 'rim', solved: 'scallopRim' },
        ['Single chip at bottom', 'Offset blob on right', 'Hub with full outer ring'], 2, 'Try all three finishes to see which frames every slice equally around the rim.', 'A central hub framed by a complete scalloped rim balances the entire rose window.'],
    ]),
];
