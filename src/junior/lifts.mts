import type {Lesson,Stage,Step} from './learning.mts';

export type Crate={
  readonly id:string;
  readonly from:number;
  readonly to:number;
  readonly wt?:number;
  readonly loaded?:boolean;
};

export type LiftVisual={
  readonly kind:'lifts';
  readonly label:string;
  readonly floors:3|4;
  readonly start:number;
  readonly cap:number;
  readonly unit?:'kg';
  readonly crates:readonly Crate[];
  readonly endFloor:number;
  readonly bestMoves:number;
};

export type CrateState='wait'|'cab'|'done';

export function liftLoad(crates:readonly Crate[],states:readonly CrateState[]){
  return crates.reduce((sum,c,i)=>sum+(states[i]==='cab'?(c.wt??1):0),0);
}

const STAGES:readonly Stage[]=['Watch','Try together','Try on your own'];
type LiftStep=Omit<Step,'stage'|'visual'>&{readonly visual:LiftVisual};

function liftLesson(
  grade:Lesson['grade'],title:string,description:string,competency:string,teacher:string,transfer:string,
  steps:readonly [LiftStep,LiftStep,LiftStep],
):Lesson{
  return {
    id:`lifts-${grade}`,version:1,world:'invent',grade,art:'lift',
    title,description,competency,teacher,transfer,
    steps:steps.map((s,i):Step=>({...s,stage:STAGES[i]})),
  };
}

export const LIFT_LESSONS:Lesson[]=[
  liftLesson(1,'Cargo lift match','Move the lift up and down to match numbered floors.',
    'Count floor steps between starting and target floors using lift controls.',
    'Point to the floor numbers beside the shaft. Count the spaces moved between floors, not the floor labels alone.',
    'Label four stairs 1 to 4 with sticky notes. Move a toy box from step 1 to step 3 and count each step.',[
      {prompt:'Crate A is inside the lift at Floor 1. How many moves UP reach Floor 3?',
        visual:{kind:'lifts',label:'3 floors · Start F1 · Drop at F3',floors:3,start:1,cap:1,crates:[{id:'A',from:1,to:3,loaded:true}],endFloor:3,bestMoves:2},
        choices:['2','3','1'],correct:0,
        hint:'Tap Up until the lift lines up with Floor 3, then count the moves.',
        explanation:'Moving from Floor 1 to Floor 2 and then Floor 3 takes 2 Up moves.'},
      {prompt:'Start at Floor 4 and drop Crate B at Floor 1. How many moves DOWN?',
        visual:{kind:'lifts',label:'4 floors · Start F4 · Drop at F1',floors:4,start:4,cap:1,crates:[{id:'B',from:4,to:1,loaded:true}],endFloor:1,bestMoves:3},
        choices:['4','3','2'],correct:1,
        hint:'Drive Down floor by floor to the bottom and watch the move counter.',
        explanation:'Going from Floor 4 down to Floor 1 passes 3 floors: 3, 2, and 1.'},
      {prompt:'Start at Floor 1. Load Crate C at Floor 2 and drop it at Floor 4. Total moves?',
        visual:{kind:'lifts',label:'4 floors · Start F1 · Load F2 → F4',floors:4,start:1,cap:1,crates:[{id:'C',from:2,to:4}],endFloor:4,bestMoves:3},
        choices:['4','2','3'],correct:2,
        hint:'Go Up to load the crate first, then keep going Up to its target bay.',
        explanation:'1 move to reach Floor 2 plus 2 more moves to reach Floor 4 makes 3 moves.'},
    ]),
  liftLesson(2,'Plan lift stops','Order pickup and drop stops along one smooth trip.',
    'Sequence stops along a route so cargo is collected and delivered without backtracking.',
    'Ask learners which stop is on the way before pressing Up or Down. Compare a direct trip with turning back.',
    'Draw four shelves on paper with two toy deliveries. Trace the shortest line visiting pickup shelves before drop shelves.',[
      {prompt:'Pick up at Floor 2 and Floor 3, then drop both at Floor 4. Fewest moves?',
        visual:{kind:'lifts',label:'4 floors · Start F1 · Max 2 crates',floors:4,start:1,cap:2,crates:[{id:'A',from:2,to:4},{id:'B',from:3,to:4}],endFloor:4,bestMoves:3},
        choices:['3','5','4'],correct:0,
        hint:'Collect each crate on the way up so you never turn back.',
        explanation:'Floor 1 → 2 → 3 → 4 collects both crates along one climb in 3 moves.'},
      {prompt:'Start at Floor 4. Both crates go to Floor 1. Which pickup should come first?',
        visual:{kind:'lifts',label:'4 floors · Start F4 · Max 2 crates',floors:4,start:4,cap:2,crates:[{id:'A',from:3,to:1},{id:'B',from:2,to:1}],endFloor:1,bestMoves:3},
        choices:['Floor 2','Floor 3','Floor 1'],correct:1,
        hint:'Check which waiting crate you pass right after leaving the top floor.',
        explanation:'Stopping at Floor 3 first and Floor 2 next delivers both at Floor 1 in 3 moves.'},
      {prompt:'Move Crate A (F2 → F3) and Crate B (F3 → F4) in one climb. Total moves?',
        visual:{kind:'lifts',label:'4 floors · Start F1 · Max 2 crates',floors:4,start:1,cap:2,crates:[{id:'A',from:2,to:3},{id:'B',from:3,to:4}],endFloor:4,bestMoves:3},
        choices:['4','5','3'],correct:2,
        hint:'At the middle stop, drop the first crate before loading the next one.',
        explanation:'Climb 1 → 2 → 3 → 4, swapping crates at Floor 3, for 3 moves total.'},
    ]),
  liftLesson(3,'Lift load limits','Plan multiple trips when the lift carries only a limited number of crates.',
    'Respect cabin capacity limits and count the extra return moves needed.',
    'Point out the slots inside the cab. Ask why a full cab must unload before loading another crate.',
    'Use a small cup that holds only 2 spoons. Move 3 spoons from one bowl to another and count your trips.',[
      {prompt:'The lift holds Max 1 crate. Deliver both Floor 1 crates to Floor 3. Total moves?',
        visual:{kind:'lifts',label:'3 floors · Start F1 · Max 1 crate',floors:3,start:1,cap:1,crates:[{id:'A',from:1,to:3},{id:'B',from:1,to:3}],endFloor:3,bestMoves:6},
        choices:['4','6','2'],correct:1,
        hint:'Remember the empty return trip to fetch the second crate.',
        explanation:'Up 2 moves, back down 2 moves, and up 2 moves again equals 6 moves.'},
      {prompt:'Max 2 crates fit at once. Move all 3 crates from Floor 1 to Floor 2. Fewest moves?',
        visual:{kind:'lifts',label:'3 floors · Start F1 · Max 2 crates',floors:3,start:1,cap:2,crates:[{id:'A',from:1,to:2},{id:'B',from:1,to:2},{id:'C',from:1,to:2}],endFloor:2,bestMoves:3},
        choices:['3','4','2'],correct:0,
        hint:'Fill both cab slots on your first trip, then come back for the last crate.',
        explanation:'Carry 2 crates up (1), return empty (1), and carry the 3rd crate up (1) = 3 moves.'},
      {prompt:'Start at Floor 2. With room for one crate, which first pickup saves moves?',
        visual:{kind:'lifts',label:'3 floors · Start F2 · Max 1 crate',floors:3,start:2,cap:1,crates:[{id:'A',from:1,to:3},{id:'B',from:3,to:2}],endFloor:2,bestMoves:4},
        choices:['Both take the same','Floor 3 crate','Floor 1 crate'],correct:2,
        hint:'Test both starting directions and compare the final move count.',
        explanation:'Go 2 → 1 → 3 → 2 for 1 + 2 + 1 = 4 moves. Picking up on Floor 3 first takes 5 moves.'},
    ]),
  liftLesson(4,'Weight limit planner','Combine crate weights without exceeding the elevator weight limit.',
    'Add cargo weights and choose pairings that stay within a safe load limit.',
    'Have learners add the weights inside the cab before pressing Load at the next floor.',
    'Pack a tote bag with a 4 kg limit using books marked 1 kg, 2 kg, and 3 kg. Find two pairs that fit.',[
      {prompt:'Max load is 4 kg. Can A (2 kg) and B (3 kg) ride together to Floor 3?',
        visual:{kind:'lifts',label:'3 floors · Start F1 · Max 4 kg',floors:3,start:1,cap:4,unit:'kg',crates:[{id:'A',from:1,to:3,wt:2},{id:'B',from:1,to:3,wt:3}],endFloor:3,bestMoves:6},
        choices:['Yes, 4 moves','No, 6 moves','No, 5 moves'],correct:1,
        hint:'Add the two crate weights and try loading both into the cab.',
        explanation:'2 kg + 3 kg = 5 kg, which exceeds 4 kg. Two separate trips take 6 moves.'},
      {prompt:'Max 4 kg, start at Floor 2. Which second stop lets two crates share the first trip?',
        visual:{kind:'lifts',label:'4 floors · Start F2 · Max 4 kg',floors:4,start:2,cap:4,unit:'kg',crates:[{id:'A',from:1,to:4,wt:2},{id:'B',from:2,to:4,wt:2},{id:'C',from:3,to:4,wt:3}],endFloor:4,bestMoves:6},
        choices:['Floor 1','Floor 3','Floor 4'],correct:0,
        hint:'Load the 2 kg crate here, then check which nearby floor holds a matching weight.',
        explanation:'A (2 kg) + B (2 kg) = 4 kg fits! Visit F2 → F1 → F4, then F4 → F3 → F4 (6 moves).'},
      {prompt:'Max 5 kg, start at Floor 1. Deliver all 3 crates in the fewest moves.',
        visual:{kind:'lifts',label:'4 floors · Start F1 · Max 5 kg',floors:4,start:1,cap:5,unit:'kg',crates:[{id:'A',from:1,to:4,wt:3},{id:'B',from:2,to:4,wt:2},{id:'C',from:3,to:4,wt:2}],endFloor:4,bestMoves:5},
        choices:['6','9','5'],correct:2,
        hint:'Pair the heaviest crate on your first climb so the return trip is short.',
        explanation:'Carry A+B (5 kg) from F1→F2→F4 (3 moves), then F4→F3→F4 for C (2 moves) = 5 moves.'},
    ]),
  liftLesson(5,'Smart route lift','Find the shortest multi-floor route while obeying weight limits.',
    'Optimize pickup and delivery order across floors to minimize total travel distance.',
    'Ask learners why doubling back wastes moves, and how pairing return-trip cargo cuts total travel.',
    'Plan a hallway errand list for rooms 1 to 4 with a 2-item bag. Pick an order with zero wasted steps.',[
      {prompt:'Max 4 kg, start at Floor 1. Deliver A, B, and C in the fewest moves.',
        visual:{kind:'lifts',label:'4 floors · Start F1 · Max 4 kg',floors:4,start:1,cap:4,unit:'kg',crates:[{id:'A',from:1,to:3,wt:2},{id:'B',from:2,to:4,wt:2},{id:'C',from:3,to:1,wt:3}],endFloor:1,bestMoves:6},
        choices:['6','8','5'],correct:0,
        hint:'Carry both upward crates first, then grab the downward crate on your return.',
        explanation:'Load A (F1) and B (F2), drop at F3 and F4 (3 moves), then fetch C at F3 to F1 (3 more) = 6.'},
      {prompt:'Max 3 kg, start at Floor 2. What is the fewest moves to deliver all 3 crates?',
        visual:{kind:'lifts',label:'4 floors · Start F2 · Max 3 kg',floors:4,start:2,cap:3,unit:'kg',crates:[{id:'A',from:1,to:4,wt:2},{id:'B',from:3,to:4,wt:1},{id:'C',from:4,to:1,wt:2}],endFloor:1,bestMoves:7},
        choices:['6','7','8'],correct:1,
        hint:'Fetch the bottom crate first so you can add the Floor 3 crate on the climb up.',
        explanation:'F2→F1 (1), F1→F3→F4 carrying A+B (3), then F4→F1 carrying C (3) = 7 moves.'},
      {prompt:'Max 4 kg, start at Floor 3. Which first stop gives the shortest 7-move route?',
        visual:{kind:'lifts',label:'4 floors · Start F3 · Max 4 kg',floors:4,start:3,cap:4,unit:'kg',crates:[{id:'A',from:4,to:1,wt:2},{id:'B',from:2,to:1,wt:2},{id:'C',from:1,to:4,wt:3}],endFloor:4,bestMoves:7},
        choices:['Floor 1','Floor 2','Floor 4'],correct:2,
        hint:'Pair the two downward crates together before taking the heavy crate up.',
        explanation:'Go up to F4 first to pair A and B (4 kg) down to F1 (4 moves), then carry C up to F4 (3) = 7.'},
    ]),
];
