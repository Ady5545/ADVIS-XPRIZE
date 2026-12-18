import type { Lesson, Stage, Step } from './learning.mts';

export type BeatToken =
  | 'clap'
  | 'drum'
  | 'rest'
  | 'light'
  | 'clap-accent'
  | 'tap'
  | 'split'
  | 'drum-accent';

export type BeatSlot = BeatToken | null;

export type RhythmVisual = {
  kind: 'rhythm';
  grade: 1 | 2 | 3 | 4 | 5;
  scene: string;
  beats: 3 | 4;
  bpm: number;
  initial: readonly BeatSlot[];
  solution: readonly BeatToken[];
  palette: readonly BeatToken[];
  editableSlots: readonly number[];
};

export interface BeatMeta {
  readonly label: string;
  readonly spoken: string;
  readonly hits: 0 | 1 | 2;
  readonly accent: boolean;
}

export const BEAT_META: Record<BeatToken, BeatMeta> = {
  clap: { label: 'Clap', spoken: 'Clap', hits: 1, accent: false },
  drum: { label: 'Drum', spoken: 'Drum', hits: 1, accent: false },
  rest: { label: 'Rest', spoken: 'Rest', hits: 0, accent: false },
  light: { label: 'Light', spoken: 'Light', hits: 1, accent: false },
  'clap-accent': { label: 'Accent >', spoken: 'Accent', hits: 1, accent: true },
  tap: { label: '1 tap', spoken: '1 tap', hits: 1, accent: false },
  split: { label: 'Split ×2', spoken: 'Split 2 taps', hits: 2, accent: false },
  'drum-accent': { label: 'Drum >', spoken: 'Drum Accent', hits: 1, accent: true },
};

export function describeRhythm(visual: RhythmVisual, slots: readonly BeatSlot[]): string {
  const parts = slots.map((slot, i) => `${i + 1} ${slot ? BEAT_META[slot].spoken : 'open'}`);
  return `${visual.beats}-beat rhythm: ${parts.join(', ')}`;
}

type RhythmStepSpec = {
  scene: string;
  beats?: 3 | 4;
  bpm: number;
  initial: readonly BeatSlot[];
  solution: readonly BeatToken[];
  palette: readonly BeatToken[];
  editableSlots: readonly number[];
  prompt: string;
  choices: readonly [string, string, string];
  correct: 0 | 1 | 2;
  explanation: string;
  hint: string;
  retryHints: Readonly<Record<number, string>>;
};

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

function rhythmLesson(
  grade: 1 | 2 | 3 | 4 | 5,
  details: Omit<Lesson, 'id' | 'version' | 'world' | 'grade' | 'art' | 'steps'>,
  steps: readonly [RhythmStepSpec, RhythmStepSpec, RhythmStepSpec],
): Lesson {
  return {
    ...details,
    id: `rhythm-${grade}`,
    version: 1,
    world: 'creative',
    grade,
    // 'drum' token added in learning.mts by integrator.
    art: 'drum' as Lesson['art'],
    steps: steps.map(
      (spec, index): Step => ({
        stage: STAGES[index],
        prompt: spec.prompt,
        choices: [...spec.choices],
        correct: spec.correct,
        explanation: spec.explanation,
        hint: spec.hint,
        retryHints: spec.retryHints,
        visual: {
          kind: 'rhythm',
          grade,
          scene: spec.scene,
          beats: spec.beats ?? 4,
          bpm: spec.bpm,
          initial: spec.initial,
          solution: spec.solution,
          palette: spec.palette,
          editableSlots: spec.editableSlots,
        },
      }),
    ),
  };
}

export const RHYTHM_LESSONS: Lesson[] = [
  rhythmLesson(
    1,
    {
      title: 'Clap and Rest Beats',
      description: 'Feel a steady 4-beat pulse with claps and silent rests.',
      competency: 'Count 4 steady beats and distinguish sounded claps from silent rests.',
      teacher:
        'Pat knees together to keep a steady 4-beat pulse before revealing. Invite learners to whisper "shh" on each Rest beat.',
      transfer:
        'Tap a 4-beat pattern on your knees with one silent rest. Ask a partner to point out which beat stayed quiet.',
    },
    [
      {
        scene: 'r1-steady-claps',
        bpm: 84,
        initial: ['clap', 'clap', null, null],
        solution: ['clap', 'clap', 'clap', 'clap'],
        palette: ['clap', 'rest'],
        editableSlots: [2, 3],
        prompt: 'Fill beats 3 and 4 with Clap, then play. How many claps fill one full bar?',
        choices: ['2 claps', '4 claps', '6 claps'],
        correct: 1,
        explanation: 'Four steady beats make one 4-beat bar: Clap, Clap, Clap, Clap.',
        hint: 'Fill the empty beats with Clap and count 1, 2, 3, 4.',
        retryHints: {
          0: 'Two beats are already filled. Keep counting through beats 3 and 4.',
          2: 'Count the beat boxes on the rail—there are fewer than six.',
        },
      },
      {
        scene: 'r1-silent-rest',
        bpm: 84,
        initial: ['clap', 'rest', 'clap', null],
        solution: ['clap', 'rest', 'clap', 'rest'],
        palette: ['clap', 'rest'],
        editableSlots: [3],
        prompt: 'Add a Rest in the gap. Which beats have claps?',
        choices: ['Beats 1 and 3', 'Beats 2 and 4', 'All 4 beats'],
        correct: 0,
        explanation: 'A rest is a silent beat. Clapping on 1 and 3 leaves beats 2 and 4 quiet.',
        hint: 'Put Rest on beat 4, then step from 1 to 4 and see which beats stay quiet.',
        retryHints: {
          1: 'Look closely at beats 2 and 4—both hold the quiet Rest symbol.',
          2: 'A Rest beat makes no sound, so not every beat is clapped.',
        },
      },
      {
        scene: 'r1-count-around-rest',
        bpm: 84,
        initial: ['clap', null, 'clap', 'clap'],
        solution: ['clap', 'rest', 'clap', 'clap'],
        palette: ['clap', 'rest'],
        editableSlots: [1],
        prompt: 'Fill beat 2 with a Rest. How many claps sound across the 4 beats?',
        choices: ['2 claps', '3 claps', '4 claps'],
        correct: 1,
        explanation: 'Beats 1, 3 and 4 have claps while beat 2 is a silent rest, making 3 claps.',
        hint: 'Place Rest in beat 2 and count only the beats marked Clap.',
        retryHints: {
          0: 'Check beats 1, 3 and 4—more than two beats have Clap pads.',
          2: 'Beat 2 has a silent Rest, so one beat has no clap.',
        },
      },
    ],
  ),
  rhythmLesson(
    2,
    {
      title: 'Repeating Beat Motifs',
      description: 'Build repeating drum and clap motifs across 4 beats.',
      competency: 'Identify and complete repeating two-sound percussion motifs (ABAB, AABB and ABC).',
      teacher:
        'Have the class chant "Drum, Clap" aloud while pointing at each pad so the repeating motif stands out before revealing.',
      transfer:
        'Create a 4-beat table-drum and hand-clap pattern, repeat it twice, and have a friend echo it back.',
    },
    [
      {
        scene: 'r2-abab-motif',
        bpm: 88,
        initial: ['drum', 'clap', 'drum', null],
        solution: ['drum', 'clap', 'drum', 'clap'],
        palette: ['drum', 'clap', 'rest'],
        editableSlots: [3],
        prompt: 'Keep the Drum, Clap pattern going on beat 4. Which sound finishes it?',
        choices: ['Drum', 'Clap', 'Rest'],
        correct: 1,
        explanation: 'Drum, Clap repeats in pairs: beat 1 Drum, beat 2 Clap, beat 3 Drum, beat 4 Clap.',
        hint: 'Look at beats 1 and 2 as a pair, then repeat that exact pair on beats 3 and 4.',
        retryHints: {
          0: 'Beat 3 already has Drum. This pattern alternates between two different sounds.',
          2: 'No quiet beat appears in the first pair—both sounds repeat.',
        },
      },
      {
        scene: 'r2-aabb-motif',
        bpm: 88,
        initial: ['drum', 'drum', 'clap', null],
        solution: ['drum', 'drum', 'clap', 'clap'],
        palette: ['drum', 'clap', 'rest'],
        editableSlots: [3],
        prompt: 'Play each sound twice. What completes beat 4?',
        choices: ['Clap', 'Drum', 'Rest'],
        correct: 0,
        explanation: 'Two Drums are followed by two Claps, so beat 4 needs another Clap.',
        hint: 'Beats 1 and 2 are twin Drums. Make beats 3 and 4 match as a twin pair too.',
        retryHints: {
          1: 'Putting Drum on beat 4 breaks the twin pair started on beat 3.',
          2: 'Every beat in this doubled motif makes a sound—no silence here.',
        },
      },
      {
        scene: 'r2-motif-rest-tail',
        bpm: 88,
        initial: ['drum', 'clap', null, 'rest'],
        solution: ['drum', 'clap', 'clap', 'rest'],
        palette: ['drum', 'clap', 'rest'],
        editableSlots: [2],
        prompt: 'Fill the gap with a Clap. Which beat stays silent?',
        choices: ['Beat 2', 'Beat 3', 'Beat 4'],
        correct: 2,
        explanation: 'Beat 1 has Drum, beats 2 and 3 have Claps, and beat 4 holds the silent Rest.',
        hint: 'Put Clap on beat 3, then check which beat shows the Rest symbol.',
        retryHints: {
          0: 'Beat 2 holds a sounded Clap, not a quiet Rest.',
          1: 'You are adding a Clap to beat 3, so it is not silent.',
        },
      },
    ],
  ),
  rhythmLesson(
    3,
    {
      title: 'Accented Strong Beats',
      description: 'Feel strong accented beats in 4-beat and 3-beat bars.',
      competency: 'Distinguish strong accented beats (>) from light unaccented beats in 4/4 and 3/4 meter.',
      teacher:
        'Ask learners to clap loudly on > accented beats and tap two fingers gently on Light beats. Compare the 4-beat march with the 3-beat waltz.',
      transfer:
        'Clap 3 beats like a waltz or 4 beats like a march, making only the accented beats loud and the rest soft.',
    },
    [
      {
        scene: 'r3-march-accent',
        bpm: 92,
        initial: ['clap-accent', 'light', null, 'light'],
        solution: ['clap-accent', 'light', 'clap-accent', 'light'],
        palette: ['clap-accent', 'light', 'rest'],
        editableSlots: [2],
        prompt: 'Repeat the strong, light pattern. Which beats have an accent (>)?',
        choices: ['Beats 1 and 3', 'Beats 2 and 4', 'Beats 1 and 4'],
        correct: 0,
        explanation: 'A march stresses beats 1 and 3: STRONG-light-STRONG-light.',
        hint: 'Start with a strong clap and alternate strong and light.',
        retryHints: {
          1: 'Beats 2 and 4 carry light beats in a march.',
          2: 'Beat 4 ends the bar lightly rather than taking an accent.',
        },
      },
      {
        scene: 'r3-backbeat-accent',
        bpm: 92,
        initial: ['light', 'clap-accent', 'light', null],
        solution: ['light', 'clap-accent', 'light', 'clap-accent'],
        palette: ['clap-accent', 'light', 'rest'],
        editableSlots: [3],
        prompt: 'Repeat the first pair of beats. Which beats sound stronger?',
        choices: ['Beats 1 and 3', 'Beats 2 and 4', 'Only beat 1'],
        correct: 1,
        explanation: 'Accenting beats 2 and 4 creates a bouncy backbeat: light-STRONG-light-STRONG.',
        hint: 'Check which beat already carries the > mark before filling beat 4.',
        retryHints: {
          0: 'Beats 1 and 3 are light beats in a backbeat groove.',
          2: 'Beat 1 is light here, and two beats share the accent.',
        },
      },
      {
        scene: 'r3-waltz-three',
        beats: 3,
        bpm: 96,
        initial: [null, 'light', 'light'],
        solution: ['clap-accent', 'light', 'light'],
        palette: ['clap-accent', 'light', 'rest'],
        editableSlots: [0],
        prompt: 'A waltz has one strong beat in each group of three. Which beat needs the accent?',
        choices: ['Beat 1', 'Beat 2', 'Beat 3'],
        correct: 0,
        explanation: 'A 3-beat waltz accents beat 1 followed by two light beats: ONE-two-three.',
        hint: 'A 3-beat waltz starts strong and is followed by two light beats.',
        retryHints: {
          1: 'Beat 2 is already set to a soft Light beat.',
          2: 'Beat 3 is the second soft Light beat at the end of the bar.',
        },
      },
    ],
  ),
  rhythmLesson(
    4,
    {
      title: 'Split-Beat Subdivisions',
      description: 'Divide a beat into two even half-beats (1 &).',
      competency: 'Subdivide a steady beat into two equal eighth-note taps and count total sounds.',
      teacher:
        'Keep the foot tapping steady quarter beats 1-2-3-4 while hands play two even taps ("1 and") inside each Split ×2 box.',
      transfer:
        'Say "ta" for single steps and "ti-ti" for two quick jog steps while walking 4 steady beats across the room.',
    },
    [
      {
        scene: 'r4-one-split',
        bpm: 80,
        initial: ['tap', null, 'tap', 'tap'],
        solution: ['tap', 'split', 'tap', 'tap'],
        palette: ['tap', 'split', 'rest'],
        editableSlots: [1],
        prompt: 'Put Split ×2 on beat 2. How many total taps sound in this 4-beat bar?',
        choices: ['4 taps', '5 taps', '6 taps'],
        correct: 1,
        explanation: 'Three single beats plus one split beat of 2 equal taps make 1 + 2 + 1 + 1 = 5 taps.',
        hint: 'Place Split ×2 on beat 2 and count each beat tap plus both halves of the split.',
        retryHints: {
          0: 'Splitting beat 2 adds an extra tap beyond four single beats.',
          2: 'Only one beat is split into two, while the other three stay single.',
        },
      },
      {
        scene: 'r4-two-splits',
        bpm: 80,
        initial: ['split', 'tap', null, 'tap'],
        solution: ['split', 'tap', 'split', 'tap'],
        palette: ['tap', 'split', 'rest'],
        editableSlots: [2],
        prompt: 'Make beat 3 a Split ×2 to match beat 1. How many taps sound across all 4 beats?',
        choices: ['5 taps', '6 taps', '8 taps'],
        correct: 1,
        explanation: 'Two split beats (2 + 2 = 4) and two single beats (1 + 1 = 2) total 6 taps.',
        hint: 'Put Split ×2 on beat 3, then add the taps in all four boxes.',
        retryHints: {
          0: 'With two beats split into pairs, there are more than five taps.',
          2: 'Eight taps would mean every single beat is split, which is not the case here.',
        },
      },
      {
        scene: 'r4-split-with-rest',
        bpm: 80,
        initial: ['split', 'split', null, 'rest'],
        solution: ['split', 'split', 'tap', 'rest'],
        palette: ['tap', 'split', 'rest'],
        editableSlots: [2],
        prompt: 'Put 1 tap on beat 3, keeping beat 4 as Rest. How many taps fit in the bar?',
        choices: ['4 taps', '5 taps', '6 taps'],
        correct: 1,
        explanation: 'Beats 1 and 2 give 2 taps each, beat 3 gives 1 tap, and beat 4 rests (0): 2 + 2 + 1 + 0 = 5.',
        hint: 'Put 1 tap on beat 3 and remember that Rest on beat 4 adds zero taps.',
        retryHints: {
          0: 'Beats 1 and 2 already add up to four taps before beat 3 sounds.',
          2: 'Beat 4 is a silent Rest, so it contributes zero taps.',
        },
      },
    ],
  ),
  rhythmLesson(
    5,
    {
      title: 'Percussion Patterns',
      description: 'Combine drum accents, claps and split subdivisions into one groove.',
      competency: 'Construct and analyze multi-beat rhythmic grooves combining timbre, accents and eighth-note subdivisions.',
      teacher:
        'Split the class into two groups—one keeping the low Drum > beats while the other adds Split ×2 taps—before revealing.',
      transfer:
        'Layer a low foot stomp on beat 1 with hand claps and two-tap finger clicks to compose your own 4-beat groove.',
    },
    [
      {
        scene: 'r5-groove-starter',
        bpm: 86,
        initial: ['drum-accent', null, 'clap', 'rest'],
        solution: ['drum-accent', 'split', 'clap', 'rest'],
        palette: ['drum-accent', 'clap', 'split', 'rest'],
        editableSlots: [1],
        prompt: 'Put Split ×2 on beat 2. How many sounds play before the beat-4 Rest?',
        choices: ['3 sounds', '4 sounds', '5 sounds'],
        correct: 1,
        explanation: 'Beat 1 Drum > (1), beat 2 Split ×2 (2), and beat 3 Clap (1) make 4 sounds before beat 4 rests.',
        hint: 'Place Split ×2 on beat 2 and add the hits across beats 1, 2 and 3.',
        retryHints: {
          0: 'Beat 2 splits into two quick hits, giving more than one sound per beat.',
          2: 'Beat 4 rests silently, and only beat 2 is split into two.',
        },
      },
      {
        scene: 'r5-pickup-groove',
        bpm: 86,
        initial: ['drum-accent', 'clap', null, 'clap'],
        solution: ['drum-accent', 'clap', 'split', 'clap'],
        palette: ['drum-accent', 'clap', 'split', 'rest'],
        editableSlots: [2],
        prompt: 'Add two quick taps just before the final clap. Which beat do they fill?',
        choices: ['Beat 2', 'Beat 3', 'Beat 4'],
        correct: 1,
        explanation: 'Beat 3 carries the Split ×2 subdivision (3 &), lifting cleanly into the Clap on beat 4.',
        hint: 'Fill the empty beat before the final Clap with Split ×2 and step through.',
        retryHints: {
          0: 'Beat 2 holds a single Clap, not a split.',
          2: 'Beat 4 finishes the bar with a single Clap.',
        },
      },
      {
        scene: 'r5-pocket-groove',
        bpm: 86,
        initial: ['drum-accent', 'split', 'drum-accent', null],
        solution: ['drum-accent', 'split', 'drum-accent', 'split'],
        palette: ['drum-accent', 'clap', 'split', 'rest'],
        editableSlots: [3],
        prompt: 'Finish beat 4 with Split ×2 to mirror beat 2. How many total sounds are in this groove?',
        choices: ['4 sounds', '6 sounds', '8 sounds'],
        correct: 1,
        explanation: 'Beats 1 and 3 each play 1 Drum > hit, and beats 2 and 4 each play 2 Split taps: 1 + 2 + 1 + 2 = 6.',
        hint: 'Place Split ×2 on beat 4, then add the sounds on beats 1, 2, 3 and 4.',
        retryHints: {
          0: 'Two beats are split into pairs, so the total exceeds four sounds.',
          2: 'Beats 1 and 3 play one Drum hit each, not two.',
        },
      },
    ],
  ),
];
