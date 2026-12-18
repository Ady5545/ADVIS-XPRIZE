import type { Lesson, Stage, Step } from './learning.mts';

export type SurfaceSample = { readonly label: string; readonly tex: 'rough' | 'mid' | 'smooth'; readonly marks: 1 | 2 | 4; readonly fill: string };
export type BendSample = { readonly label: string; readonly flex: 'rigid' | 'mid' | 'bend'; readonly fill: string };
export type SoakSample = { readonly label: string; readonly soaked: 0 | 1 | 4; readonly fill: string };
export type StretchSample = { readonly label: string; readonly pullCm: number; readonly releaseCm: number; readonly fill: string };
export type TowelSetup = { readonly sheets: 1 | 2; readonly water: 20 | 40 };
export type MaterialVisual =
  | { readonly kind: 'materials'; readonly mode: 'surface'; readonly samples: readonly SurfaceSample[]; readonly solution: number }
  | { readonly kind: 'materials'; readonly mode: 'bend'; readonly samples: readonly BendSample[]; readonly solution: number }
  | { readonly kind: 'materials'; readonly mode: 'soak'; readonly samples: readonly SoakSample[]; readonly solution: number }
  | { readonly kind: 'materials'; readonly mode: 'stretch'; readonly samples: readonly StretchSample[]; readonly solution: number; readonly revealPhase: 'pull' | 'release' }
  | { readonly kind: 'materials'; readonly mode: 'towel'; readonly a: TowelSetup; readonly bStart: TowelSetup; readonly bSolution: TowelSetup; readonly soakA: number; readonly soakB: number };

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];
type Spec = [prompt: string, visual: MaterialVisual, choices: readonly [string, string, string], correct: 0 | 1 | 2, hint: string, explanation: string];
const matLesson = (grade: Lesson['grade'], title: string, description: string, competency: string, teacher: string, transfer: string, steps: readonly [Spec, Spec, Spec]): Lesson =>
  ({ id: `materials-${grade}`, version: 1, world: 'science', grade, art: 'sponge', title, description, competency, teacher, transfer,
    steps: steps.map(([prompt, visual, choices, correct, hint, explanation], i): Step => ({ stage: STAGES[i], prompt, visual, choices: [...choices], correct, hint, explanation })) });
const srf = (label: string, tex: SurfaceSample['tex'], marks: SurfaceSample['marks'], fill: string): SurfaceSample => ({ label, tex, marks, fill });
const bnd = (label: string, flex: BendSample['flex'], fill: string): BendSample => ({ label, flex, fill });
const sok = (label: string, soaked: SoakSample['soaked'], fill: string): SoakSample => ({ label, soaked, fill });
const str = (label: string, pullCm: number, releaseCm: number, fill: string): StretchSample => ({ label, pullCm, releaseCm, fill });

export const MATERIAL_LESSONS: Lesson[] = [
  matLesson(1, 'Rough or Smooth?', 'Slide a wooden block across tested strips and compare how far it moves.', 'Compare rough and smooth surface samples by observing texture and sliding distance.',
    'Let learners trace the bumps or flat line first, then describe only the tested strips rather than all objects of that material.',
    'Slide one wooden block across a table, a towel, and a sheet of sandpaper using the same gentle push. Mark with chalk where the block stops on each.', [
      ['Push the block gently on each strip. On which tested sample does it slide farthest?',
        { kind: 'materials', mode: 'surface', solution: 2, samples: [srf('Sandpaper', 'rough', 1, '#f59e0b'), srf('Paper card', 'mid', 2, '#fde047'), srf('Ceramic tile', 'smooth', 4, '#7dd3fc')] },
        ['Sandpaper', 'Paper card', 'Ceramic tile'], 2, 'Tap all three samples and compare the surface bumps with the distance marks.', 'The tested ceramic tile strip is flat and smooth, so the block glides to 4 marks.'],
      ['Test all three strips. Which tested sample stops the sliding block earliest?',
        { kind: 'materials', mode: 'surface', solution: 0, samples: [srf('Wool felt', 'rough', 1, '#fb7185'), srf('Kraft board', 'mid', 2, '#eab308'), srf('Wax paper', 'smooth', 4, '#a5f3fc')] },
        ['Wool felt', 'Kraft board', 'Wax paper'], 0, 'Test each strip and check which block stops closest to Start.', 'The tested wool felt strip has tall bumps that grip the block and stop it at 1 mark.'],
      ['Compare the three strips. Why did the block stop at 1 mark on the bark strip?',
        { kind: 'materials', mode: 'surface', solution: 1, samples: [srf('Plastic sheet', 'smooth', 4, '#67e8f9'), srf('Bark strip', 'rough', 1, '#d97706'), srf('Linen cloth', 'mid', 2, '#fcd34d')] },
        ['The bark strip was shorter', 'Rough ridges caught the block', 'The block gained weight'], 1, 'Look at the surface shape along the bark strip compared with the plastic sheet.', 'Every strip is the same length, and the tested bark strip’s rough ridges slowed the block early.'],
    ]),
  matLesson(2, 'Bend or Stay Rigid?', 'Clamp material strips and press the tip to see which bend and which stay rigid.', 'Distinguish flexible samples from rigid samples under the same gentle tip press.',
    'Point to the dashed flat line before pressing. Remind learners we are testing these thin strips under a gentle press only.',
    'Hold a plastic spoon, a wooden pencil, and a paper strip over a desk edge. Gently press each overhanging tip to see which bends and which stays rigid.', [
      ['Clamp each sample and press the tip. Which tested sample curves far below the dashed line?',
        { kind: 'materials', mode: 'bend', solution: 1, samples: [bnd('Wooden stick', 'rigid', '#eab308'), bnd('Rubber strip', 'bend', '#fb7185'), bnd('Ceramic tile', 'rigid', '#93c5fd')] },
        ['Wooden stick', 'Rubber strip', 'Ceramic tile'], 1, 'Turn on Press tip, then test each sample against the flat dashed line.', 'Under this gentle press, the tested rubber strip curves downward while the wooden stick and tile stay rigid.'],
      ['Test all three strips with Press tip. Which tested sample stays flat and rigid?',
        { kind: 'materials', mode: 'bend', solution: 2, samples: [bnd('Foam strip', 'bend', '#f472b6'), bnd('Thick card', 'mid', '#fde047'), bnd('Steel ruler', 'rigid', '#94a3b8')] },
        ['Foam strip', 'Thick card', 'Steel ruler'], 2, 'Compare where each pressed tip sits relative to the dashed horizontal line.', 'The tested steel ruler stays straight along the dashed line, whereas the foam strip and thick card sag.'],
      ['You need a straight edge for drawing lines. Which tested sample stays rigid when pressed?',
        { kind: 'materials', mode: 'bend', solution: 0, samples: [bnd('Wooden ruler', 'rigid', '#f59e0b'), bnd('Cloth ribbon', 'bend', '#a78bfa'), bnd('Foam strip', 'bend', '#f472b6')] },
        ['Wooden ruler', 'Cloth ribbon', 'Foam strip'], 0, 'Press the tip on each sample and look for the strip that does not droop.', 'The tested wooden ruler holds its straight line under this press while the ribbon and foam strip bend.'],
    ]),
  matLesson(3, 'Soak or Bead Up?', 'Add four water drops onto sample pads to see which soak in or bead on top.', 'Classify tested samples as absorbent, partly absorbent, or water-repelling from droplet behaviour.',
    'Ask whether drops vanish into pores inside the sample or stay sitting as round domes on top.',
    'Place three dry drops of water on a foil wrapper, a piece of cotton cloth, and a scrap of cardboard. Sketch which drops bead on top and which soak in.', [
      ['Drop water onto each sample. Which tested sample soaks all 4 drops inside?',
        { kind: 'materials', mode: 'soak', solution: 2, samples: [sok('Plastic sheet', 0, '#bae6fd'), sok('Wax paper', 0, '#fef9c3'), sok('Kitchen sponge', 4, '#fde047')] },
        ['Plastic sheet', 'Wax paper', 'Kitchen sponge'], 2, 'Turn on Drop water and test each sample to count how many drops soak inside.', 'Tiny pores in the tested kitchen sponge pull all 4 drops inside, while drops bead on the other two samples.'],
      ['You want a cover that keeps drops sitting on top. Which tested sample repels all 4 drops?',
        { kind: 'materials', mode: 'soak', solution: 0, samples: [sok('Foil sheet', 0, '#cbd5e1'), sok('Cotton cloth', 4, '#fca5a5'), sok('Paper napkin', 4, '#fff1f2')] },
        ['Foil sheet', 'Cotton cloth', 'Paper napkin'], 0, 'Test all three with Drop water and check which leaves round domes on top.', 'The tested foil sheet blocks water so all 4 drops bead on top, while the cloth and napkin soak them in.'],
      ['Test all three pads. Which sample soaked only 1 drop while 3 stayed beaded on top?',
        { kind: 'materials', mode: 'soak', solution: 1, samples: [sok('Cellulose sponge', 4, '#fcd34d'), sok('Cardboard', 1, '#d97706'), sok('Plastic film', 0, '#e0f2fe')] },
        ['Cellulose sponge', 'Cardboard', 'Plastic film'], 1, 'Compare the soaked and beaded counts for each sample after dropping water.', 'In this test, the cardboard sample soaked 1 drop and left 3 beaded, between sponge (4) and film (0).'],
    ]),
  matLesson(4, 'Stretch & Return', 'Pull sample bands beside a centimetre ruler, then release to check return.', 'Compare elastic return, lasting stretch, and non-stretching behaviour across tested samples.',
    'Have learners read both Pull and Release against the dashed 2 cm Start line before answering.',
    'Loop a rubber band and a piece of cotton string over two fingers. Pull each down beside a ruler, let go, and note which returns to its starting length.', [
      ['Pull and release each sample. Which tested sample stretches far and springs back to 2 cm?',
        { kind: 'materials', mode: 'stretch', solution: 1, revealPhase: 'release', samples: [str('Cotton twine', 2, 2, '#fde68a'), str('Rubber band', 6, 2, '#fb7185'), str('Putty strip', 5, 5, '#a78bfa')] },
        ['Cotton twine', 'Rubber band', 'Putty strip'], 1, 'Press Pull then Release on each sample and watch the cm mark beside Start.', 'The tested rubber band stretched to 6 cm under the pull and sprang back to 2 cm when released.'],
      ['Pull and release the putty strip. What happens after you let go?',
        { kind: 'materials', mode: 'stretch', solution: 0, revealPhase: 'release', samples: [str('Putty strip', 5, 5, '#a78bfa'), str('Rubber band', 6, 2, '#fb7185'), str('Cotton twine', 2, 2, '#fde68a')] },
        ['It stays stretched at 5 cm', 'It snaps back to 2 cm', 'It never stretches at all'], 0, 'Compare the putty strip’s mark during Pull and right after Release.', 'Unlike the elastic rubber band, the tested putty strip stayed stretched at 5 cm after release.'],
      ['We need a tie that holds tight without stretching longer. Which tested sample stays at 2 cm?',
        { kind: 'materials', mode: 'stretch', solution: 2, revealPhase: 'pull', samples: [str('Silicone band', 6, 2, '#38bdf8'), str('Putty strip', 5, 5, '#a78bfa'), str('Cotton twine', 2, 2, '#fde68a')] },
        ['Silicone band', 'Putty strip', 'Cotton twine'], 2, 'Press Pull on each sample and watch which bottom ring stays on the 2 cm Start line.', 'Under this pull, the tested cotton twine remained at 2 cm while both other samples lengthened.'],
    ]),
  matLesson(5, 'Fair Towel Test', 'Match sheet count and water amount so only the paper towel brand differs.', 'Design and read single-variable fair comparisons between two paper towel samples.',
    'Check both Sheets and Water on Brand B against Brand A before reading the soaked mL cups.',
    'Cut two different paper towels to the exact same square size. Dip each for five seconds into matching cups with 30 mL water and compare the water left.', [
      ['A uses 1 sheet and 20 mL water; B starts with 2 sheets and 20 mL. Why is this test unfair?',
        { kind: 'materials', mode: 'towel', a: { sheets: 1, water: 20 }, bStart: { sheets: 2, water: 20 }, bSolution: { sheets: 2, water: 20 }, soakA: 10, soakB: 15 },
        ['Sheet count is not equal', 'Both use 20 mL water', 'They are different brands'], 0, 'Compare sheets and water under A and B, then press Test both to check the verdict.', 'Brand B starts with 2 sheets while Brand A has 1 sheet, mixing towel size with towel brand.'],
      ['A uses 1 sheet and 40 mL water. Set B so the test compares only the two brands.',
        { kind: 'materials', mode: 'towel', a: { sheets: 1, water: 40 }, bStart: { sheets: 2, water: 20 }, bSolution: { sheets: 1, water: 40 }, soakA: 18, soakB: 28 },
        ['2 sheets, 40 mL', '1 sheet, 20 mL', '1 sheet, 40 mL'], 2, 'Match B’s sheet count and water volume to A before pressing Test both.', 'Setting B to 1 sheet and 40 mL keeps size and water equal so only the tested brand differs.'],
      ['Make the test fair for 1 sheet and 40 mL, then run it. Which tested sample soaked more?',
        { kind: 'materials', mode: 'towel', a: { sheets: 1, water: 40 }, bStart: { sheets: 2, water: 40 }, bSolution: { sheets: 1, water: 40 }, soakA: 18, soakB: 28 },
        ['Both soaked the same', 'Brand B sample (28 mL)', 'Brand A sample (18 mL)'], 1, 'Match 1 sheet and 40 mL on B first, then press Test both and compare the cup marks.', 'In this fair 1-sheet, 40 mL test, the Brand B sample soaked 28 mL while the Brand A sample soaked 18 mL.'],
    ]),
];
