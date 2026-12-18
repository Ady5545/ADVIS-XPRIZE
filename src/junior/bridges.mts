import type { Lesson, Stage, Step } from './learning.mts';

export type BoatDir = 'right' | 'left';
export type BridgeVisual = {
  readonly kind: 'bridges';
  readonly startLift: 0 | 1 | 2;
  readonly startRoadShut: boolean;
  readonly boat?: { readonly need: 1 | 2; readonly start: 'wait' | 'across'; readonly dir: BoatDir };
  readonly car?: { readonly start: 'wait' | 'across' };
  readonly gateControl?: boolean;
  readonly closeAtEnd?: boolean;
  readonly bestLift: 0 | 1 | 2;
  readonly bestRoadShut: boolean;
  readonly bestMoves: number;
};

type BridgeStep = Omit<Step, 'stage' | 'visual'> & { readonly visual: BridgeVisual };
const STAGES: readonly Stage[] = ['Watch', 'Try together', 'Try on your own'];

function bridgeLesson(
  grade: Lesson['grade'], title: string, description: string, competency: string, teacher: string, transfer: string,
  steps: readonly [BridgeStep, BridgeStep, BridgeStep],
): Lesson {
  return {
    id: `bridges-${grade}`, version: 1, world: 'invent', grade, art: 'lever', title, description, competency, teacher, transfer,
    steps: steps.map((s, i): Step => ({ ...s, stage: STAGES[i] })),
  };
}
const s = (
  prompt: string, visual: BridgeVisual, choices: [string, string, string], correct: 0 | 1 | 2, hint: string, explanation: string,
): BridgeStep => ({ prompt, visual, choices, correct, hint, explanation });

export const BRIDGE_LESSONS: Lesson[] = [
  bridgeLesson(1, 'Open for the boat', 'Raise the drawbridge span so boats pass, then lower it flat again.',
    'Connect lifting and lowering a movable bridge span with opening and closing the water path.',
    'Act out the bridge arm with a ruler hinged at one end of a desk before children test the screen controls.',
    'Tape a cardboard strip to the edge of a book as a hinged bridge. Lift it for a toy boat, then close it flat for a paper car.', [
      s('A 4 m tugboat is waiting. How many Lift + steps open the bridge for it?',
        { kind: 'bridges', startLift: 0, startRoadShut: true, boat: { need: 1, start: 'wait', dir: 'right' }, bestLift: 1, bestRoadShut: true, bestMoves: 2 },
        ['0', '1', '2'], 1, 'Tap Lift + until the Sail button unlocks, then let the boat pass.',
        '1 Lift + step raises the span from 0 m to 4 m so the tugboat can sail through.'),
      s('The tall boat has already crossed. How many Lower − steps bring the bridge flat?',
        { kind: 'bridges', startLift: 2, startRoadShut: true, boat: { need: 2, start: 'across', dir: 'right' }, closeAtEnd: true, bestLift: 0, bestRoadShut: true, bestMoves: 2 },
        ['2', '1', '3'], 0, 'Count each Lower − tap from Full (8 m) down to Closed (0 m).',
        'Lowering from 8 m to 4 m and then to 0 m takes 2 Lower − steps.'),
      s('Lift the bridge, sail the tugboat across, and close the bridge flat. How many total moves?',
        { kind: 'bridges', startLift: 0, startRoadShut: true, boat: { need: 1, start: 'wait', dir: 'left' }, closeAtEnd: true, bestLift: 0, bestRoadShut: true, bestMoves: 3 },
        ['2', '4', '3'], 2, 'Watch the Moves counter as you lift, sail, and lower back to 0 m.',
        'Lift +, Sail ←, and Lower − takes 3 moves in all.'),
    ]),
  bridgeLesson(2, 'Match the clearance', 'Compare boat mast height with bridge clearance levels so every vessel clears safely.',
    'Select the minimum bridge lift level that exceeds a vessel clearance requirement.',
    'Point to the 4 m and 8 m gauge marks on the pier. Ask why lifting higher than needed wastes energy.',
    'Hold a pencil bridge over two toy boats of different heights. Measure the lowest gap that lets each boat pass without touching.', [
      s('This sailboat is 8 m tall. What is the lowest bridge setting that lets it pass?',
        { kind: 'bridges', startLift: 0, startRoadShut: true, boat: { need: 2, start: 'wait', dir: 'right' }, bestLift: 2, bestRoadShut: true, bestMoves: 3 },
        ['Closed (0 m)', 'Half (4 m)', 'Full (8 m)'], 2, 'Test Lift + once to see if Half (4 m) unlocks Sail, then try Full (8 m).',
        'An 8 m mast is taller than the 4 m Half gap, so it needs Full (8 m) clearance.'),
      s('A 4 m tugboat is waiting. Does Half (4 m) give enough clearance?',
        { kind: 'bridges', startLift: 0, startRoadShut: true, boat: { need: 1, start: 'wait', dir: 'left' }, bestLift: 1, bestRoadShut: true, bestMoves: 2 },
        ['Yes, at Half (4 m)', 'No, needs Full (8 m)', 'No, stays blocked'], 0, 'Raise the bridge one step to 4 m and check the Sail button.',
        'Half (4 m) matches the 4 m tugboat height, so one lift is enough.'),
      s('The bridge sits at Half (4 m), and an 8 m sailboat waits. What should you do next?',
        { kind: 'bridges', startLift: 1, startRoadShut: true, boat: { need: 2, start: 'wait', dir: 'right' }, bestLift: 2, bestRoadShut: true, bestMoves: 2 },
        ['Lower to 0 m', 'Lift to Full (8 m)', 'Sail right now'], 1, 'Compare the 8 m sailboat badge with the 4 m gauge mark.',
        'Raising one more step from 4 m to Full (8 m) clears the tall mast.'),
    ]),
  bridgeLesson(3, 'Share the crossing', 'Coordinate road vehicles and river boats using closed and lifted bridge states.',
    'Sequence bridge positions to move both road and river traffic safely.',
    'Have learners name who moves when the span is flat versus raised before pressing any control.',
    'Draw a road crossing a river on paper. Move a coin car and a paper boat across using a ruler bridge that only lets one path work at a time.', [
      s('The bridge is lifted to 4 m. Who can cross safely right now?',
        { kind: 'bridges', startLift: 1, startRoadShut: true, boat: { need: 1, start: 'wait', dir: 'right' }, car: { start: 'wait' }, bestLift: 0, bestRoadShut: false, bestMoves: 3 },
        ['Only the boat', 'Only the car', 'Both at once'], 0, 'Look at the red road barrier and check which button is ready.',
        'When the bridge is lifted, the river is open for the boat while the road is closed.'),
      s('Both wait with the bridge flat. Drive the car, sail the boat, then flatten the bridge. Total moves?',
        { kind: 'bridges', startLift: 0, startRoadShut: false, boat: { need: 1, start: 'wait', dir: 'left' }, car: { start: 'wait' }, closeAtEnd: true, bestLift: 0, bestRoadShut: false, bestMoves: 4 },
        ['3', '4', '5'], 1, 'Count Drive →, Lift +, Sail ←, and Lower − to return to 0 m.',
        'Driving the car, lifting to 4 m, sailing the boat, and lowering back to 0 m takes 4 moves.'),
      s('Bridge starts at 4 m with an 8 m sailboat and a car waiting. Fewest moves for both to cross?',
        { kind: 'bridges', startLift: 1, startRoadShut: true, boat: { need: 2, start: 'wait', dir: 'right' }, car: { start: 'wait' }, bestLift: 0, bestRoadShut: false, bestMoves: 5 },
        ['4', '6', '5'], 2, 'Finish raising to 8 m for the sailboat first, then lower twice for the car.',
        'Lift + (8 m), Sail →, two Lower − steps (0 m), and Drive → solves it in 5 moves.'),
    ]),
  bridgeLesson(4, 'Drawbridge safety gates', 'Follow gate and bridge interlocks that stop cars from reaching an open gap.',
    'Identify which gate or span interlock blocks an action and clear it in order.',
    'Let pupils test the locked button first and observe which barrier or span state clears the block.',
    'Use two craft sticks as road barriers and a ruler as the bridge. Practise saying "Gate shut before lift; span down before gate open."', [
      s('The road is open and Lift + is locked! What clears the interlock so the bridge can rise?',
        { kind: 'bridges', gateControl: true, startLift: 0, startRoadShut: false, boat: { need: 1, start: 'wait', dir: 'right' }, bestLift: 1, bestRoadShut: true, bestMoves: 3 },
        ['Press Reset', 'Shut road gate', 'Sail the boat'], 1, 'Look at the raised red-and-white barrier on the road before lifting.',
        'The safety interlock blocks Lift + until you Shut road so cars cannot drive into the river.'),
      s('The 8 m boat is across and a car waits, yet Open road is locked. Why?',
        { kind: 'bridges', gateControl: true, startLift: 2, startRoadShut: true, boat: { need: 2, start: 'across', dir: 'right' }, car: { start: 'wait' }, bestLift: 0, bestRoadShut: false, bestMoves: 4 },
        ['The car is too heavy', 'The road is empty', 'The bridge is still lifted'], 2, 'Check the bridge height before trying to raise the road barriers.',
        'The interlock keeps the road shut until the span lowers all the way to Closed (0 m).'),
      s('Cross the 4 m boat first, then the car. How many road gate changes (Shut or Open) are needed?',
        { kind: 'bridges', gateControl: true, startLift: 0, startRoadShut: false, boat: { need: 1, start: 'wait', dir: 'left' }, car: { start: 'wait' }, bestLift: 0, bestRoadShut: false, bestMoves: 6 },
        ['2', '1', '3'], 0, 'Count how many times you press Shut road and Open road to send the boat first.',
        'You Shut road once before lifting for the boat, then Open road once after lowering for the car: 2 gate changes.'),
    ]),
  bridgeLesson(5, 'Drawbridge sequence', 'Plan minimum-move sequences across clearance levels, traffic, and safety interlocks.',
    'Optimize multi-step drawbridge schedules from any starting state.',
    'Compare both orders (boat first vs car first) and count total moves from the starting state.',
    'Write two action lists on paper for a busy river crossing with a car and tall sailboat. Count steps to pick the shorter schedule.', [
      s('Bridge is at 4 m with road shut; an 8 m sailboat and car wait. Which first move takes fewer total moves?',
        { kind: 'bridges', gateControl: true, startLift: 1, startRoadShut: true, boat: { need: 2, start: 'wait', dir: 'right' }, car: { start: 'wait' }, bestLift: 0, bestRoadShut: false, bestMoves: 6 },
        ['Lift + to 8 m', 'Lower − to 0 m', 'Open road'], 0, 'Count moves if you finish raising to 8 m first versus lowering to let the car cross first.',
        'Since the road is already shut and bridge at 4 m, Lift + to 8 m finishes both in 6 moves instead of 7.'),
      s('Bridge starts flat with road open. Both an 8 m sailboat and car wait. Fewest moves for both to cross?',
        { kind: 'bridges', gateControl: true, startLift: 0, startRoadShut: false, boat: { need: 2, start: 'wait', dir: 'left' }, car: { start: 'wait' }, bestLift: 2, bestRoadShut: true, bestMoves: 5 },
        ['7', '5', '8'], 1, 'Send the waiting car across while the road is already open before shutting the gate.',
        'Drive →, Shut road, Lift +, Lift +, Sail ← gets both across in 5 moves instead of 8.'),
      s('Bridge sits at 4 m with road shut; a 4 m tugboat and car wait. Which 4-move sequence works?',
        { kind: 'bridges', gateControl: true, startLift: 1, startRoadShut: true, boat: { need: 1, start: 'wait', dir: 'right' }, car: { start: 'wait' }, bestLift: 0, bestRoadShut: false, bestMoves: 4 },
        ['Lower −, Open road, Drive →, Sail →', 'Open road, Drive →, Lift +, Sail →', 'Sail →, Lower −, Open road, Drive →'], 2,
        'The 4 m tugboat already fits right now—let it sail before lowering for the car.',
        'Sail →, Lower −, Open road, Drive → obeys every interlock and finishes in 4 moves.'),
    ]),
];
