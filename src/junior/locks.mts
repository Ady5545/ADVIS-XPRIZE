import type {Lesson,Stage,Step} from './learning.mts';

export type LockZone='left'|'lock'|'right';
export type LockVisual={
  readonly kind:'locks';
  readonly left:number;
  readonly right:number;
  readonly startLevel:number;
  readonly startPos:LockZone;
  readonly goal:'left'|'right';
  readonly gateA?:boolean;
  readonly gateB?:boolean;
  readonly fault?:'noDrain'|'noFill';
  readonly bestWater:number;
};

type LockStep=Omit<Step,'stage'|'visual'>&{readonly visual:LockVisual};
const STAGES:readonly Stage[]=['Watch','Try together','Try on your own'];

function lockLesson(
  grade:Lesson['grade'],title:string,description:string,competency:string,teacher:string,transfer:string,
  steps:readonly [LockStep,LockStep,LockStep],
):Lesson{
  return {
    id:`locks-${grade}`,version:1,world:'invent',grade,art:'lockgate',
    title,description,competency,teacher,transfer,
    steps:steps.map((s,i):Step=>({...s,visual:s.visual,stage:STAGES[i]})),
  };
}

export const LOCK_LESSONS:Lesson[]=[
  lockLesson(1,'Float up and down','Match the lock water level to float a boat safely out.',
    'Raise or lower water levels step by step until two water heights match.',
    'Point to the L1–L4 depth marks on the lock walls. Ask whether the boat needs to float higher or lower before opening the gate.',
    'Float a plastic lid in a clear cup marked 1 to 4 on the side. Add or spoon out water to match a target mark.',[
      {prompt:'The boat is inside the lock at L1. How many Fill steps raise it to Right L2?',
        visual:{kind:'locks',left:1,right:2,startLevel:1,startPos:'lock',goal:'right',bestWater:1},
        choices:['1','2','3'],correct:0,
        hint:'Tap Fill until the lock water reaches L2, then open Gate B and sail.',
        explanation:'Raising the water from L1 to L2 takes 1 Fill step before Gate B unlocks.'},
      {prompt:'Start at L3 and lower the boat to Right L1. How many Drain steps?',
        visual:{kind:'locks',left:3,right:1,startLevel:3,startPos:'lock',goal:'right',bestWater:2},
        choices:['3','2','1'],correct:1,
        hint:'Use Drain step by step until both water levels line up at L1.',
        explanation:'Lowering from L3 to L2 and then L1 takes 2 Drain steps.'},
      {prompt:'Float the boat from L1 up to Right L4 and sail out. How many Fill steps?',
        visual:{kind:'locks',left:1,right:4,startLevel:1,startPos:'lock',goal:'right',bestWater:3},
        choices:['2','4','3'],correct:2,
        hint:'Count each Fill tap from L1 until Gate B unlocks at L4.',
        explanation:'Climbing from L1 to L4 takes 3 Fill steps: L2, L3, and L4.'},
    ]),
  lockLesson(2,'Gate and water order','Order gates, sailing, and water changes to cross a lock.',
    'Sequence gate open/shut and water fill/drain actions safely.',
    'Ask why the entry gate must shut before changing water. Have learners act out each step before tapping.',
    'Line up three paper strips for Left, Lock, and Right. Move a paper boat across using two pencil gates.',[
      {prompt:'Sail from Left L1 to Right L3. What must you do right after sailing into the lock?',
        visual:{kind:'locks',left:1,right:3,startLevel:1,startPos:'left',goal:'right',bestWater:2},
        choices:['Shut Gate A','Open Gate B','Drain'],correct:0,
        hint:'Sail the boat into the lock first, then check which action lets Fill work.',
        explanation:'Both gates must be shut before filling, so Shut Gate A comes right after sailing in.'},
      {prompt:'Boat waits at Right L4 going to Left L2. Which gate opens first?',
        visual:{kind:'locks',left:2,right:4,startLevel:4,startPos:'right',goal:'left',bestWater:2},
        choices:['Gate A','Gate B','Both gates'],correct:1,
        hint:'Check which side holds the boat and matches the lock water level.',
        explanation:'The boat starts at Right L4 matching lock L4, so Gate B opens first.'},
      {prompt:'Cross all the way from Left L1 to Right L4. How many total moves?',
        visual:{kind:'locks',left:1,right:4,startLevel:1,startPos:'left',goal:'right',bestWater:3},
        choices:['6','7','8'],correct:2,
        hint:'Guide the boat to Right and read the Moves counter when it docks.',
        explanation:'Open A, Sail, Shut A, 3 Fills, Open B, and Sail makes 8 moves total.'},
    ]),
  lockLesson(3,'Match before entry','Adjust an empty lock chamber to meet the boat, then carry it across.',
    'Plan two-stage water changes when the empty lock does not match the boat side.',
    'Ask why Gate A stays locked at the start. Trace both the empty adjustment and the crossing change.',
    'Draw two stairs and a middle box on grid paper. Shade the water height before and after a toy boat enters.',[
      {prompt:'Lock starts at L2 while the boat waits at Left L1. Total water steps to Right L3?',
        visual:{kind:'locks',left:1,right:3,startLevel:2,startPos:'left',goal:'right',bestWater:3},
        choices:['3','2','4'],correct:0,
        hint:'Lower the empty lock to L1 first so Gate A unlocks, then raise the boat to L3.',
        explanation:'1 Drain to meet the boat at L1 plus 2 Fills to reach L3 equals 3 water steps.'},
      {prompt:'Boat waits at Right L1 and lock starts at L4. Water steps to reach Left L3?',
        visual:{kind:'locks',left:3,right:1,startLevel:4,startPos:'right',goal:'left',bestWater:5},
        choices:['4','5','3'],correct:1,
        hint:'Drain the lock down to L1 to collect the boat, then Fill up to L3.',
        explanation:'3 Drains (L4 to L1) plus 2 Fills (L1 to L3) makes 5 water steps.'},
      {prompt:'Cross from Left L4 to Right L3 starting from lock L1. Fewest water steps?',
        visual:{kind:'locks',left:4,right:3,startLevel:1,startPos:'left',goal:'right',bestWater:4},
        choices:['3','5','4'],correct:2,
        hint:'Fill the empty chamber to L4 to let the boat in, then adjust to L3.',
        explanation:'3 Fills (L1 to L4) to collect the boat and 1 Drain (L4 to L3) equals 4 water steps.'},
    ]),
  lockLesson(4,'Lock safety interlocks','Test gate and valve interlocks that stop unsafe flooding.',
    'Identify which level or gate interlock blocks an action and clear it.',
    'Let learners test a locked control and read the status reason aloud before choosing.',
    'Use two cardboard gate cards and a water strip to act out why two gates stay shut when levels differ.',[
      {prompt:'Boat is in the lock at L1 with Gate A open. Why is Fill locked?',
        visual:{kind:'locks',left:1,right:3,startLevel:1,startPos:'lock',goal:'right',gateA:true,bestWater:2},
        choices:['Gate A is open','Lock is at L1','Right is full'],correct:0,
        hint:'Look at the open gate symbol and read the status bar below the lock.',
        explanation:'The valve interlock blocks Fill and Drain whenever either gate is open.'},
      {prompt:'Lock is at L3 between Left L2 and Right L4. Both gates are shut. Which gate can open now?',
        visual:{kind:'locks',left:2,right:4,startLevel:3,startPos:'left',goal:'right',bestWater:3},
        choices:['Gate A only','Neither gate','Gate B only'],correct:1,
        hint:'Compare L3 with L2 and L4 on the depth marks before touching a gate.',
        explanation:'L3 matches neither L2 nor L4, so the level interlock keeps both gates shut.'},
      {prompt:'Even at matching L2 water, Gate B will not open yet. What clears the block?',
        visual:{kind:'locks',left:2,right:2,startLevel:2,startPos:'lock',goal:'right',gateA:true,bestWater:0},
        choices:['Fill to L3','Drain to L1','Shut Gate A'],correct:2,
        hint:'Only one gate may open at a time. Check the gate controls.',
        explanation:'The gate interlock allows only one gate open at once, so Shut Gate A unlocks Gate B.'},
    ]),
  lockLesson(5,'Troubleshoot the lock','Diagnose stuck valves and open gates to rescue stranded boats.',
    'Plan around one-way valve faults and clear jammed lock states without stranding the boat.',
    'Ask what mistake would strand the boat when Fill or Drain is out of service.',
    'Sketch a lock puzzle with the Drain pipe taped shut. Challenge a partner to cross without overshooting.',[
      {prompt:'Boat waits at Left L2 while Gate B sits open at L3. What first move starts the rescue?',
        visual:{kind:'locks',left:2,right:3,startLevel:3,startPos:'left',goal:'right',gateB:true,bestWater:2},
        choices:['Shut Gate B','Drain to L2','Open Gate A'],correct:0,
        hint:'Check why Drain and Gate A are both blocked at the start.',
        explanation:'Gate B is open, locking the water valves. Shutting Gate B lets you Drain to L2.'},
      {prompt:'Drain is jammed! From lock L1, how many Fill steps before opening Gate A at Left L2?',
        visual:{kind:'locks',left:2,right:4,startLevel:1,startPos:'left',goal:'right',fault:'noDrain',bestWater:3},
        choices:['2','1','3'],correct:1,
        hint:'If you fill past L2 without the boat, you cannot lower back down. Stop at L2 first.',
        explanation:'Fill 1 step to L2 to collect the boat first, then Fill 2 more to L4.'},
      {prompt:'Fill is offline! Boat waits at Right L3 going to Left L1. How many Drain steps in all?',
        visual:{kind:'locks',left:1,right:3,startLevel:4,startPos:'right',goal:'left',fault:'noFill',bestWater:3},
        choices:['2','4','3'],correct:2,
        hint:'Pause draining at L3 to load the boat, then drain down to L1.',
        explanation:'1 Drain (L4 to L3) to fetch the boat plus 2 Drains (L3 to L1) makes 3 Drains.'},
    ]),
];
