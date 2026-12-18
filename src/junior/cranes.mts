import type {Lesson,Stage,Step} from './learning.mts';

export type CraneCrate={readonly id:string;readonly from:number;readonly to:number;readonly held?:boolean};
export type CraneVisual={
  readonly kind:'cranes';readonly cols:4|5;readonly startX:number;readonly startH:0|1|2;
  readonly obs:readonly number[];readonly crates:readonly CraneCrate[];
  readonly endX:number;readonly endH:0|1|2;readonly bestMoves:number;
};
export type CratePos=number|'hook';

const STAGES:readonly Stage[]=['Watch','Try together','Try on your own'];
type Spec=[prompt:string,visual:CraneVisual,choices:readonly [string,string,string],correct:0|1|2,hint:string,explanation:string];
function craneLesson(grade:Lesson['grade'],title:string,description:string,competency:string,teacher:string,transfer:string,specs:readonly [Spec,Spec,Spec]):Lesson{
  return {id:`cranes-${grade}`,version:1,world:'invent',grade,art:'crane',title,description,competency,teacher,transfer,
    steps:specs.map(([prompt,visual,choices,correct,hint,explanation],i):Step=>({stage:STAGES[i],prompt,visual,choices:[...choices],correct,hint,explanation}))};
}

export const CRANE_LESSONS:Lesson[]=[
  craneLesson(1,'Slide and drop','Slide the crane trolley along the rail and lower the hook to place crates.',
    'Count horizontal rail moves and hook lowers to deliver a crate to a target bay.',
    'Have pupils trace the trolley along the top beam first, then point straight down to the target bay.',
    'Draw four numbered mats in a row on paper. Slide a coin along a ruler above them and drop it onto Mat 4.',[
      ['Crate A hangs at Bay 1 (Mid). Slide right to Bay 4 and lower to drop it. How many Right moves?',
        {kind:'cranes',cols:4,startX:1,startH:1,obs:[0,0,0,0],crates:[{id:'A',from:1,to:4,held:true}],endX:4,endH:0,bestMoves:4},
        ['2','3','4'],1,'Count each bay the trolley passes from Bay 1 until it sits directly over Bay 4.',
        'Bay 1 to 2, 3, and 4 takes 3 Right moves, then 1 Down move drops Crate A.'],
      ['Start over Bay 4 (Mid) with Crate B. Deliver it to Bay 2. How many total moves?',
        {kind:'cranes',cols:4,startX:4,startH:1,obs:[0,0,0,0],crates:[{id:'B',from:4,to:2,held:true}],endX:2,endH:0,bestMoves:3},
        ['3','4','2'],0,'Count the Left moves to reach Bay 2, plus lowering the hook once to set the crate down.',
        '2 Left moves reach Bay 2 and 1 Down move lowers the crate: 2 + 1 = 3 moves.'],
      ['Start empty at Bay 1 (Mid). Grab Crate C at Bay 2 and deliver it to Bay 4. Total moves?',
        {kind:'cranes',cols:4,startX:1,startH:1,obs:[0,0,0,0],crates:[{id:'C',from:2,to:4}],endX:4,endH:0,bestMoves:6},
        ['4','5','6'],2,'Remember to lift back to Mid after grabbing so the crate travels above the dock.',
        'Right (1), Down to grab (1), Up to travel (1), Right twice (2), and Down to drop (1) = 6 moves.'],
    ]),
  craneLesson(2,'Clear the barrier','Raise the hook high enough to carry crates safely over dock barriers.',
    'Choose the lowest safe hook height that clears barriers along a crane rail.',
    'Ask learners to look across the obstacle height line before pressing Left or Right.',
    'Stand a tall cup and a short eraser between two coasters. Lift a pencil just high enough to pass each one.',[
      ['A low barrier blocks Bay 2. Which hook height lets Crate A pass safely over Bay 2?',
        {kind:'cranes',cols:4,startX:1,startH:0,obs:[0,1,0,0],crates:[{id:'A',from:1,to:4}],endX:4,endH:0,bestMoves:5},
        ['Low only','Mid or High','Cannot pass'],1,'Raise the hook from Low until the Right button unlocks and watch where the crate hangs.',
        'At Low the dock blocks travel, so lifting to Mid (or High) clears Bay 2.'],
      ['A tall tower stands at Bay 3. Crate B starts at Mid. What must you do to cross Bay 3?',
        {kind:'cranes',cols:5,startX:1,startH:1,obs:[0,0,2,0,0],crates:[{id:'B',from:1,to:5,held:true}],endX:5,endH:0,bestMoves:7},
        ['Raise to High','Drop to Low','Stay at Mid'],0,'Try sliding toward Bay 3 at Mid height to see why the trolley stops.',
        'The tall tower reaches past Mid height, so the hook must rise to High before crossing Bay 3.'],
      ['Deliver Crate C from Bay 1 past both barriers to Bay 5. Which height clears the tallest obstacle?',
        {kind:'cranes',cols:5,startX:1,startH:0,obs:[0,1,0,2,0],crates:[{id:'C',from:1,to:5}],endX:5,endH:0,bestMoves:8},
        ['Low','Mid','High'],2,'Compare the low barrier at Bay 2 with the tower at Bay 4 as you test moving across.',
        'Mid clears Bay 2, but the tall tower at Bay 4 requires High height.'],
    ]),
  craneLesson(3,'Shortest lift path','Clear barriers without climbing higher or travelling farther than needed.',
    'Calculate and test the minimum total moves across horizontal travel and vertical lifts.',
    'Compare a High trip over a low wall with a Mid trip so pupils count the two wasted vertical steps.',
    'Sketch a 5-box strip with one 1-block wall in box 3. Trace the shortest path from box 1 to box 5 without extra rows.',[
      ['Grab Crate A at Bay 1 and deliver it over the low barrier at Bay 2 to Bay 4. Fewest moves?',
        {kind:'cranes',cols:4,startX:1,startH:0,obs:[0,1,0,0],crates:[{id:'A',from:1,to:4}],endX:4,endH:0,bestMoves:5},
        ['7','5','6'],1,'Stop raising once the hook clears the low barrier so you do not add extra Up and Down steps.',
        'Up to Mid (1), Right 3 bays (3), and Down to Bay 4 (1) gives 5 moves.'],
      ['Start at Bay 2 (Mid). Fetch Crate B at Bay 1 and clear the tall tower at Bay 3 to Bay 4. Fewest moves?',
        {kind:'cranes',cols:5,startX:2,startH:1,obs:[0,0,2,0,0],crates:[{id:'B',from:1,to:4}],endX:4,endH:0,bestMoves:9},
        ['9','10','8'],0,'Count the trip back to Bay 1, then climb straight to High for the tall tower.',
        'Left and Down to Bay 1 (2), Up to High (2), Right 3 bays to Bay 4 (3), and Down twice (2) = 9 moves.'],
      ['Start at Bay 3 (Mid). Pick up Crate C at Bay 1 and cross both low barriers to Bay 5. Fewest moves?',
        {kind:'cranes',cols:5,startX:3,startH:1,obs:[0,1,0,1,0],crates:[{id:'C',from:1,to:5}],endX:5,endH:0,bestMoves:9},
        ['11','8','9'],2,'Stay at Mid height when crossing low barriers instead of climbing all the way to High.',
        'Bay 3 to 1 and Down takes 3 moves; Up to Mid, Right 4 bays, and Down takes 6 more: 3 + 6 = 9 moves.'],
    ]),
  craneLesson(4,'Two-crate planner','Choose which crate to deliver first to cut empty return trips.',
    'Compare two delivery orders and pick the sequence with minimum empty crane travel.',
    'Have learners trace both routes with a finger before moving the trolley, watching where each drop leaves the hook.',
    'Draw 5 dock boxes on paper with two pickup-to-drop arrows. Trace both orders and count the empty arrows between them.',[
      ['Start at Bay 1 (Low). Deliver A (1→4) and B (5→2) over the Bay 3 barrier. Which crate first?',
        {kind:'cranes',cols:5,startX:1,startH:0,obs:[0,0,1,0,0],crates:[{id:'A',from:1,to:4},{id:'B',from:5,to:2}],endX:2,endH:0,bestMoves:13},
        ['Crate A first','Crate B first','Either order'],0,'Notice which waiting crate is right below the hook and which drop bay sits next to the other crate.',
        'Delivering A first drops you at Bay 4 right beside B, finishing in 13 moves instead of 19.'],
      ['Start at Bay 5 (Low). Deliver A (5→1) and B (2→4) past Bay 3. Fewest total moves?',
        {kind:'cranes',cols:5,startX:5,startH:0,obs:[0,0,1,0,0],crates:[{id:'A',from:5,to:1},{id:'B',from:2,to:4}],endX:4,endH:0,bestMoves:13},
        ['18','13','15'],1,'Grab the crate at your starting bay first so you cross the dock only twice.',
        'Sending A (5→1) takes 6 moves and leaves you beside B (2→4) for 7 more = 13 moves.'],
      ['Start at Bay 2 (Mid). A tall tower blocks Bay 3. Deliver A (1→4) and B (5→2) in the fewest moves.',
        {kind:'cranes',cols:5,startX:2,startH:1,obs:[0,0,2,0,0],crates:[{id:'A',from:1,to:4},{id:'B',from:5,to:2}],endX:2,endH:0,bestMoves:19},
        ['23','22','19'],2,'Pick up the nearby crate at Bay 1 first so you reach Bay 4 right next to Bay 5.',
        'Delivering A (1→4) takes 9 moves, then moving to Bay 5 and delivering B (5→2) takes 10 more: 9 + 10 = 19 moves.'],
    ]),
  craneLesson(5,'Clear and swap crates','Clear occupied target bays and use a spare bay to swap two crates.',
    'Plan multi-step crate deliveries when a target bay is blocked or two crates must swap places.',
    'Ask pupils why the crane cannot drop a crate onto an occupied bay, and let them point to the free bay first.',
    'Draw 4 squares with a red block on Square 1, a blue block on Square 4, and Square 3 empty. Swap them in the fewest slides on paper.',[
      ['Crate A wants Bay 3, where Crate B is sitting. Which crate must be delivered first?',
        {kind:'cranes',cols:4,startX:1,startH:0,obs:[0,1,0,0],crates:[{id:'A',from:1,to:3},{id:'B',from:3,to:4}],endX:3,endH:0,bestMoves:16},
        ['Crate A first','Crate B first','Park A at Bay 2'],1,'Check which target bay is empty right now and whether Bay 2 has room to park.',
        'Bay 4 is empty for Crate B, so moving B (3→4) clears Bay 3 for Crate A.'],
      ['Crates A and B must swap between Bay 1 and Bay 4. How can the crane swap them?',
        {kind:'cranes',cols:4,startX:3,startH:0,obs:[0,1,0,0],crates:[{id:'A',from:1,to:4},{id:'B',from:4,to:1}],endX:1,endH:0,bestMoves:22},
        ['Park one at Bay 3','Park one at Bay 2','Swap in mid-air'],0,'A crane holds one crate at a time. Look for an empty floor bay without a barrier.',
        'Bay 3 is a clear floor bay, so parking one crate there frees the hook to move the other.'],
      ['Start at Bay 4 (Low). Deliver B (4→3), then carry A (1→4) over the tall Bay 2 tower. Fewest moves?',
        {kind:'cranes',cols:4,startX:4,startH:0,obs:[0,2,0,0],crates:[{id:'A',from:1,to:4},{id:'B',from:4,to:3}],endX:4,endH:0,bestMoves:16},
        ['13','19','16'],2,'Deliver Crate B beside you first, then climb to High only when crossing Bay 2.',
        'Moving B to Bay 3 takes 3 moves; crossing Bay 2 at High to fetch and deliver A takes 13 more: 3 + 13 = 16.'],
    ]),
];
