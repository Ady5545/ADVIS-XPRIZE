import type { Lesson, Stage, Step } from './learning.mts';

export type DanceMode = 'pose' | 'level' | 'mirror' | 'form' | 'canon';
export type PoseId = 'ready' | 'reach' | 'tuck' | 'tilt';
export type LevelId = 'low' | 'mid' | 'high';
export type MirrorSide = 'in' | 'out' | 'same';
export type FormId = 'col' | 'row' | 'vee' | 'ring';
export type CanonTiming = 'unison' | 'fwd' | 'rev';
export type MirrorCue = 'reachOut' | 'leanIn' | 'kneeArm';
export type DanceCfg = { readonly pose: PoseId; readonly level: LevelId; readonly side: MirrorSide; readonly form: FormId; readonly timing: CanonTiming; readonly beat: number };
export type DanceVisual = { readonly kind: 'dance'; readonly mode: DanceMode; readonly targetPose?: PoseId; readonly flank?: readonly [LevelId, LevelId]; readonly mirrorCue?: MirrorCue; readonly start: DanceCfg; readonly solved: DanceCfg };

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];
const BASE: DanceCfg = { pose: 'ready', level: 'mid', side: 'in', form: 'col', timing: 'fwd', beat: 1 };
const cfg = (patch: Partial<DanceCfg>): DanceCfg => ({ ...BASE, ...patch });
type Spec = [prompt: string, visual: DanceVisual, choices: readonly [string, string, string], correct: 0 | 1 | 2, hint: string, explanation: string];

function workshop(grade: Lesson['grade'], title: string, description: string, teacher: string, transfer: string, steps: [Spec, Spec, Spec]): Lesson {
  return {
    id: `dance-${grade}`, version: 1, world: 'creative', grade, art: 'dancer', title, description, competency: description, teacher, transfer,
    steps: steps.map(([prompt, visual, choices, correct, hint, explanation], i): Step => ({
      stage: STAGES[i], prompt, visual, choices: [...choices], correct, hint, explanation,
    })),
  };
}

export const DANCE_LESSONS: Lesson[] = [
  workshop(1, 'Copy the Dance Pose', 'Match a partner’s arm and leg shapes by stepping through poses.',
    'Ask pupils to copy the leader’s arms and knees with their own bodies before picking a pose button.',
    'Play pose freeze with a partner: one makes a statue shape and the other copies the arms and knees without touching.', [
      ['Look at the leader’s tall V-shaped arms and straight legs. Which pose matches the leader?',
        { kind: 'dance', mode: 'pose', targetPose: 'reach', start: cfg({ pose: 'ready' }), solved: cfg({ pose: 'reach' }) },
        ['Tuck', 'Reach', 'Tilt'], 1, 'Try each pose button and compare arm height and knee bend with the leader.', 'Reach lifts both arms overhead in a tall V while keeping both feet together.'],
      ['Test poses to match the leader’s compact crouch. Which pose copies the leader?',
        { kind: 'dance', mode: 'pose', targetPose: 'tuck', start: cfg({ pose: 'ready' }), solved: cfg({ pose: 'tuck' }) },
        ['Reach', 'Tilt', 'Tuck'], 2, 'Watch for bent knees and elbows tucked close to the waist.', 'Tuck bends both knees low and pulls both arms in close.'],
      ['Copy the one-leg balance with wide wings. Which pose matches the leader?',
        { kind: 'dance', mode: 'pose', targetPose: 'tilt', start: cfg({ pose: 'ready' }), solved: cfg({ pose: 'tilt' }) },
        ['Tilt', 'Tuck', 'Reach'], 0, 'Count how many feet touch the floor and check how wide the arms stretch.', 'Tilt balances on one standing foot with wide arms and a lifted back leg.'],
    ]),
  workshop(2, 'High, Middle and Low', 'Move dancers between high, middle and low stage levels.',
    'Point to the dashed High, Mid and Low guide lines and ask how height changes the trio’s shape.',
    'Draw three height lines on scrap paper. Sketch stick dancers crouching low, standing middle and leaping high.', [
      ['The music lifts upward! Which level puts the centre dancer’s hands above the High line?',
        { kind: 'dance', mode: 'level', flank: ['mid', 'mid'], start: cfg({ level: 'mid' }), solved: cfg({ level: 'high' }) },
        ['High', 'Middle', 'Low'], 0, 'Test Low, Middle and High and watch the centre dancer against the top dashed line.', 'High lifts the dancer onto tiptoes with arms reaching past the top guide line.'],
      ['Both side partners are tall. Which centre level makes the strongest contrast near the floor?',
        { kind: 'dance', mode: 'level', flank: ['high', 'high'], start: cfg({ level: 'high' }), solved: cfg({ level: 'low' }) },
        ['High', 'Middle', 'Low'], 2, 'Compare all three levels to see which one drops beneath the Low line.', 'Setting the centre dancer Low creates clear height contrast beneath two High partners.'],
      ['Left is Low and Right is High. Which centre level turns the trio into a rising staircase?',
        { kind: 'dance', mode: 'level', flank: ['low', 'high'], start: cfg({ level: 'low' }), solved: cfg({ level: 'mid' }) },
        ['Low', 'Middle', 'High'], 1, 'Set the centre dancer halfway between the floor crouch and the tall reach.', 'Middle steps evenly between Low on the left and High on the right.'],
    ]),
  workshop(3, 'Mirror Partners', 'Reflect a partner’s arms, leans and steps across a mirror line.',
    'Have learners imagine folding the stage along the dashed centre line so both dancers meet like butterfly wings.',
    'Face a partner across a chalk line or ribbon. Take turns reaching one hand outward while the other mirrors it.', [
      ['Partner A reaches outward away from the mirror line. How must Partner B reach to make a true mirror?',
        { kind: 'dance', mode: 'mirror', mirrorCue: 'reachOut', start: cfg({ side: 'in' }), solved: cfg({ side: 'out' }) },
        ['Inward toward the mirror', 'Outward away from the mirror', 'Both left in the same direction'], 1, 'Test all three choices and check whether both outer arms open like matching wings.', 'When Partner A reaches away on the left, Partner B mirrors by reaching away on the right.'],
      ['Partner A leans inward toward the mirror line. Which lean reflects Partner A across the centre?',
        { kind: 'dance', mode: 'mirror', mirrorCue: 'leanIn', start: cfg({ side: 'same' }), solved: cfg({ side: 'in' }) },
        ['Lean inward toward the mirror', 'Lean outward away from the mirror', 'Tilt in the same screen direction'], 0, 'Imagine folding the stage along the dashed line so both partners’ raised hands meet.', 'Leaning inward makes both partners tilt symmetrically toward the centre mirror line.'],
      ['Partner A lifts an inner knee and stretches an outer arm. Which match makes Partner B a true mirror?',
        { kind: 'dance', mode: 'mirror', mirrorCue: 'kneeArm', start: cfg({ side: 'in' }), solved: cfg({ side: 'out' }) },
        ['Inner arm and outer knee', 'Same screen-left arm and knee', 'Outer arm and inner knee'], 2, 'Check both limbs across the dashed line: each keeps the same distance from the mirror.', 'Keeping the raised knee close to the mirror and the long arm away reflects every part accurately.'],
    ]),
  workshop(4, 'Group Formations', 'Arrange five dancers into columns, lines, wedges and circles.',
    'Ask pupils to look from the Audience edge at the bottom to check whether front dancers hide those behind.',
    'Place five bottle caps on paper. Arrange a column, a V-shape and a circle, checking which ones hide from the bottom edge.', [
      ['From the audience edge, Dancer 1 blocks Dancers 2 to 5! Which formation lets everyone be seen side-by-side?',
        { kind: 'dance', mode: 'form', start: cfg({ form: 'col' }), solved: cfg({ form: 'row' }) },
        ['Single column', 'Tight corner stack', 'Horizontal line'], 2, 'Switch formations and check the audience sightlines from the bottom edge.', 'A horizontal line spreads all five dancers across the stage so nobody blocks a partner.'],
      ['Put Dancer 1 at the front point with open wings angled behind. Which formation builds this wedge?',
        { kind: 'dance', mode: 'form', start: cfg({ form: 'row' }), solved: cfg({ form: 'vee' }) },
        ['V-Shape', 'Single column', 'Horizontal line'], 0, 'Compare the formations and see how Dancers 2 to 5 step outward behind Dancer 1.', 'A V-Shape puts Dancer 1 at the tip with angled sightlines for every wing dancer.'],
      ['Which formation gives all five dancers equal spacing around a shared centre with nobody in front?',
        { kind: 'dance', mode: 'form', start: cfg({ form: 'vee' }), solved: cfg({ form: 'ring' }) },
        ['Single column', 'Circle', 'V-Shape'], 1, 'Check each formation for equal spacing around the middle marker.', 'A circle places all five dancers at equal distance around a shared centre.'],
    ]),
  workshop(5, 'Staggered Canon Beats', 'Step through four beats to compare unison with forward and reverse canons.',
    'Count four steady beats aloud as pupils press Next beat so they see one dancer leap per beat.',
    'Line up four toys on a table. Tap Beats 1, 2, 3, 4 and lift one toy per beat in order, then reverse from 4 to 1.', [
      ['Step Next beat through Beats 1 to 4 in Forward canon. On which beat does Dancer 3 leap?',
        { kind: 'dance', mode: 'canon', start: cfg({ timing: 'fwd', beat: 1 }), solved: cfg({ timing: 'fwd', beat: 3 }) },
        ['Beat 1', 'Beat 3', 'Beat 4'], 1, 'Keep Forward 1→4 active and press Next beat until Dancer 3 jumps.', 'In a 1-beat forward canon, Dancer 1 jumps on Beat 1, Dancer 2 on Beat 2, and Dancer 3 on Beat 3.'],
      ['Compare Unison with Forward 1→4 across Beats 1 to 4. What makes a canon different from unison?',
        { kind: 'dance', mode: 'canon', start: cfg({ timing: 'unison', beat: 1 }), solved: cfg({ timing: 'fwd', beat: 2 }) },
        ['Everyone leaps on Beat 1 only', 'Dancers stay still on every beat', 'Dancers start the same leap one beat apart'], 2, 'Step through Beats 1 to 4 under Unison, then switch to Forward 1→4 and step again.', 'Unison launches all dancers on Beat 1 together, while a canon staggers the same leap beat by beat.'],
      ['Switch to Reverse 4→1 where Dancer 4 leaps on Beat 1. On which beat does Dancer 1 finally leap?',
        { kind: 'dance', mode: 'canon', start: cfg({ timing: 'rev', beat: 1 }), solved: cfg({ timing: 'rev', beat: 4 }) },
        ['Beat 4', 'Beat 2', 'Beat 1'], 0, 'Select Reverse 4→1 and step Next beat from 1 toward 4 while watching Dancer 1.', 'Counting backward 4, 3, 2, 1 brings Dancer 1 into the leap on Beat 4.'],
    ]),
];
