import type { Lesson, Stage, Step } from './learning.mts';

export type SoundMode = 'vibrate' | 'loud' | 'pitch' | 'length' | 'fair';
export type SoundAction = 'still' | 'tap' | 'hold';
export type Pluck = 'rest' | 'soft' | 'hard';
export type Pitch = 'low' | 'mid' | 'high';
export type StrLen = 'long' | 'medium' | 'short';
export type SoundState = { readonly action: SoundAction; readonly pluck: Pluck; readonly pitch: Pitch; readonly len: StrLen };
export type SoundVisual = {
  readonly kind: 'sound'; readonly mode: SoundMode;
  readonly initial: SoundState; readonly solution: SoundState; readonly compare?: SoundState;
};

export const st = (action: SoundAction = 'still', pluck: Pluck = 'soft', pitch: Pitch = 'mid', len: StrLen = 'long'): SoundState =>
  ({ action, pluck, pitch, len });
export const waveCount = (mode: 'pitch' | 'length', s: SoundState): number =>
  mode === 'pitch' ? ({ low: 2, mid: 4, high: 6 }[s.pitch]) : ({ long: 2, medium: 4, short: 6 }[s.len]);
export const soundBars = (p: Pluck): 0 | 1 | 3 => (p === 'rest' ? 0 : p === 'soft' ? 1 : 3);
export const soundDiffs = (a: SoundState, b: SoundState): string[] =>
  [...(a.len !== b.len ? ['length'] : []), ...(a.pluck !== b.pluck ? ['pluck'] : [])];

const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];
type SoundStep = Omit<Step, 'stage' | 'visual'> & { readonly visual: SoundVisual };
const soundLesson = (grade: Lesson['grade'], title: string, description: string, competency: string, teacher: string, transfer: string, steps: readonly [SoundStep, SoundStep, SoundStep]): Lesson =>
  ({ id: `sound-${grade}`, version: 1, world: 'science', grade, art: 'bell', title, description, competency, teacher, transfer,
    steps: steps.map((item, i): Step => ({ ...item, stage: STAGES[i] })) });

export const SOUND_LESSONS: Lesson[] = [
  soundLesson(1, 'See the Shake', 'Watch a drum skin and beads show when sound starts and stops.',
    'Connect visible back-and-forth vibration with sound and stillness with silence.',
    'Have learners touch their throats gently as they hum, then pause, before checking the drum beads.',
    'Sprinkle dry rice on a bowl covered tightly with paper. Tap the rim and watch the grains jump.', [
      { prompt: 'Tap the drum. What happens to the beads on top?', visual: { kind: 'sound', mode: 'vibrate', initial: st('still'), solution: st('tap') },
        choices: ['They stay flat', 'They jump as the skin shakes', 'They sink inside'], correct: 1, hint: 'Press Tap drum and watch the drum skin and motion arcs.',
        explanation: 'Tapping makes the drum skin shake back and forth, bouncing the beads into the air.' },
      { prompt: 'The drum is buzzing. Press Hold still—what changes?', visual: { kind: 'sound', mode: 'vibrate', initial: st('tap'), solution: st('hold') },
        choices: ['Shaking and bouncing stop', 'The beads jump higher', 'More arcs appear'], correct: 0, hint: 'Press Hold still to rest a hand on top and check the motion arcs.',
        explanation: 'Holding the drum stops the shaking, so the arcs vanish and the beads rest still.' },
      { prompt: 'What must an object do to make a sound?', visual: { kind: 'sound', mode: 'vibrate', initial: st('hold'), solution: st('tap') },
        choices: ['Stay flat and still', 'Change its colour', 'Shake back and forth'], correct: 2, hint: 'Try Still, Tap drum, and Hold still to spot what appears only during sound.',
        explanation: 'Objects make sound when they vibrate—shaking rapidly back and forth.' },
    ]),
  soundLesson(2, 'Soft & Loud Plucks', 'Compare how gentle and strong plucks change vibration width and loudness.',
    'Relate bigger pluck strength to wider vibrations and more sound bars.',
    'Ask learners to predict how many loudness bars will light up before testing Soft and Hard pluck.',
    'Stretch a rubber band around an open box. Pluck it gently, then firmly, and compare how wide it blurs.', [
      { prompt: 'Try Hard pluck. How do the string wiggle and sound bars look?', visual: { kind: 'sound', mode: 'loud', initial: st('still', 'rest'), solution: st('still', 'hard') },
        choices: ['Wide wiggle and 3 bars', 'Tiny wiggle and 1 bar', 'Flat string and 0 bars'], correct: 0, hint: 'Press Hard pluck and count the lit bars on the right meter.',
        explanation: 'A strong pluck pulls the string far, making a wide vibration and 3 loud bars.' },
      { prompt: 'Switch from Hard pluck to Soft pluck. What changes?', visual: { kind: 'sound', mode: 'loud', initial: st('still', 'hard'), solution: st('still', 'soft') },
        choices: ['Sound bars grow to 3', 'Wiggle shrinks to 1 bar', 'String stops completely'], correct: 1, hint: 'Compare the wiggle width and sound arcs between Hard pluck and Soft pluck.',
        explanation: 'A gentle pluck gives a smaller vibration, dropping loudness from 3 bars to 1.' },
      { prompt: 'Which setting leaves the string flat with 0 sound bars?', visual: { kind: 'sound', mode: 'loud', initial: st('still', 'soft'), solution: st('still', 'rest') },
        choices: ['Hard pluck', 'Soft pluck', 'Rest'], correct: 2, hint: 'Test the buttons until both the wiggle arcs and bars drop to zero.',
        explanation: 'At Rest, the string does not vibrate, so no sound waves travel out.' },
    ]),
  soundLesson(3, 'Fast Shakes, High Pitch', 'Count waves to compare low and high sounds.',
    'Compare vibration rates over equal intervals to explain differences in pitch.',
    'Each graph shows the same slice of time. Count the dots on the peaks at each pitch.',
    'Hold a plastic ruler flat on a desk edge with a short overhang, then a long one, and flick both.', [
      { prompt: 'Switch from Low to High. How does the number of waves change?', visual: { kind: 'sound', mode: 'pitch', initial: st('still', 'soft', 'low'), solution: st('still', 'soft', 'high') },
        choices: ['Drops from 6 to 2', 'Jumps from 2 to 6', 'Stays at 2 waves'], correct: 1, hint: 'Try Low and High and count the dots at the top of the waves.',
        explanation: 'High pitch means faster shaking. Six waves fit in the time it takes Low to make two.' },
      { prompt: 'Select Mid. How many waves do you see?', visual: { kind: 'sound', mode: 'pitch', initial: st('still', 'soft', 'high'), solution: st('still', 'soft', 'mid') },
        choices: ['4 waves', '2 waves', '6 waves'], correct: 0, hint: 'Press Mid and count each wave peak dot inside the window.',
        explanation: 'Count the four peaks. Mid makes more waves than Low and fewer than High in the same time.' },
      { prompt: 'Which pitch comes from the slowest vibration?', visual: { kind: 'sound', mode: 'pitch', initial: st('still', 'soft', 'mid'), solution: st('still', 'soft', 'low') },
        choices: ['High', 'Mid', 'Low'], correct: 2, hint: 'Find the setting with the fewest, widest waves in the graph.',
        explanation: 'Low pitch vibrates the slowest, completing only 2 wide waves in the same time.' },
    ]),
  soundLesson(4, 'String Length & Pitch', 'Slide a bridge along a string to see how vibrating length changes pitch.',
    'Predict that shortening the vibrating part of a string raises its vibration rate and pitch.',
    'Point out that only the left side between peg and bridge vibrates. The dashed right end stays still.',
    'Stretch a rubber band over two pencils on a book. Slide one pencil closer and watch the vibration speed.', [
      { prompt: 'Slide the bridge from Long to Short. What happens to the waves?', visual: { kind: 'sound', mode: 'length', initial: st('still', 'soft', 'mid', 'long'), solution: st('still', 'soft', 'mid', 'short') },
        choices: ['More waves, higher pitch', 'Fewer waves, lower pitch', 'Vibrations stop'], correct: 0, hint: 'Press Short and compare the active wave count with Long.',
        explanation: 'A shorter string swings faster, jumping from 2 waves to 6 for a higher pitch.' },
      { prompt: 'Move the bridge to Medium. Compared with Short, how is the pitch?', visual: { kind: 'sound', mode: 'length', initial: st('still', 'soft', 'mid', 'short'), solution: st('still', 'soft', 'mid', 'medium') },
        choices: ['Higher with 6 waves', 'Lower with 4 waves', 'Silent with 0 waves'], correct: 1, hint: 'Switch between Short and Medium and check the wave count label.',
        explanation: 'Lengthening the string from Short to Medium slows the shaking from 6 waves down to 4.' },
      { prompt: 'Which vibrating length gives the lowest pitch?', visual: { kind: 'sound', mode: 'length', initial: st('still', 'soft', 'mid', 'medium'), solution: st('still', 'soft', 'mid', 'long') },
        choices: ['Short string', 'Medium string', 'Long string'], correct: 2, hint: 'Test all three bridge spots and look for the fewest peaks in the graph.',
        explanation: 'The long string vibrates slowest. Its graph has just two peaks, so its pitch is lowest.' },
    ]),
  soundLesson(5, 'Fair Sound Tests', 'Keep one setting steady while changing only one variable between two strings.',
    'Spot confounded sound comparisons and build single-variable fair tests.',
    'Check both Length and Pluck on String A against String B before deciding if the comparison is fair.',
    'Use two identical cups with rubber bands: change only band thickness on one cup, keeping size and pluck equal.', [
      { prompt: 'A is Long + Soft. B starts Short + Hard. Why is testing length unfair?', visual: { kind: 'sound', mode: 'fair', compare: st('still', 'soft', 'mid', 'long'), initial: st('still', 'hard', 'mid', 'short'), solution: st('still', 'soft', 'mid', 'short') },
        choices: ['Both length and pluck changed', 'String A sits on top', 'Both use the same pegs'], correct: 0, hint: 'Compare Length and Pluck on B against A to count what differs.',
        explanation: 'Changing both length and pluck mixes two causes. Match Soft pluck on B to test length fairly.' },
      { prompt: 'A is Long + Soft. Set B to fairly test whether Hard pluck is louder.', visual: { kind: 'sound', mode: 'fair', compare: st('still', 'soft', 'mid', 'long'), initial: st('still', 'hard', 'mid', 'short'), solution: st('still', 'hard', 'mid', 'long') },
        choices: ['Short + Hard', 'Long + Hard', 'Long + Soft'], correct: 1, hint: 'To compare how hard you pluck, what must stay the same?',
        explanation: 'Keeping Long string equal while changing Soft to Hard isolates pluck strength.' },
      { prompt: 'A is Short + Hard. Tune B to fairly test how a Long string changes pitch.', visual: { kind: 'sound', mode: 'fair', compare: st('still', 'hard', 'mid', 'short'), initial: st('still', 'soft', 'mid', 'long'), solution: st('still', 'hard', 'mid', 'long') },
        choices: ['Short + Soft', 'Long + Soft', 'Long + Hard'], correct: 2, hint: 'Test one change at a time. Which control sets the length?',
        explanation: 'Keeping Hard pluck equal while changing Short to Long gives a fair test of string length.' },
    ]),
];
