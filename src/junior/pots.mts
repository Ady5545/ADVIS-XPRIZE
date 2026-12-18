import type {Lesson,Stage} from './learning.mts';

export type PotShape='lump'|'bowl'|'jar'|'vase';
export type PotHandle='none'|'ears'|'loops'|'wings';
export type PotPattern='plain'|'dots'|'zigzag'|'waves';
export type PotSpec={shape:PotShape;neck:0|1|2;base:0|1|2;handles:PotHandle;pattern:PotPattern};

export type PotVisual=
  |{kind:'pots';mode:'shape';start:PotSpec;goal:PotSpec;options:readonly PotShape[]}
  |{kind:'pots';mode:'neck'|'base';start:PotSpec;goal:PotSpec}
  |{kind:'pots';mode:'handles';start:PotSpec;goal:PotSpec;options:readonly PotHandle[]}
  |{kind:'pots';mode:'pattern';start:PotSpec;goal:PotSpec;options:readonly PotPattern[]};

export const POT_LABELS:Record<string,string>={
  lump:'Clay lump',bowl:'Wide bowl',jar:'Round jar',vase:'Tall vase',
  none:'No handles',ears:'Ear handles',loops:'Loop handles',wings:'Wing handles',
  plain:'Plain clay',dots:'Dot band',zigzag:'Zigzag band',waves:'Wave band',
};
export const WIDTH_LABELS=['Narrow','Medium','Wide'] as const;

const STAGES:readonly Stage[]=['Watch','Try together','Try on your own'];
const pot=(shape:PotShape,neck:0|1|2=1,base:0|1|2=1,handles:PotHandle='none',pattern:PotPattern='plain'):PotSpec=>({shape,neck,base,handles,pattern});
type StepSpec={prompt:string;visual:PotVisual;choices:readonly [string,string,string];correct:0|1|2;hint:string;explanation:string};

function potLesson(grade:Lesson['grade'],title:string,description:string,teacher:string,transfer:string,steps:[StepSpec,StepSpec,StepSpec]):Lesson{
  return {
    id:'pots-'+grade,version:1,world:'creative',grade,title,description,competency:description,
    art:'vase',teacher,transfer,
    steps:steps.map((s,i)=>({stage:STAGES[i],prompt:s.prompt,visual:s.visual,choices:[...s.choices],correct:s.correct,hint:s.hint,explanation:s.explanation})),
  };
}

export const POT_LESSONS:Lesson[]=[
  potLesson(1,'Shape the clay pot','Shape a clay lump on the wheel to match a target vessel silhouette.',
    'Have learners trace each target silhouette in the air—broad and low, rounded in the middle, or stretched high—before shaping the clay lump.',
    'Roll playdough into three balls and pinch one into a wide bowl, one into a round jar, and one into a tall vase.',[
      {prompt:'Test each silhouette on the wheel. Which shape matches the low, open target sketch?',
        visual:{kind:'pots',mode:'shape',start:pot('lump'),goal:pot('bowl'),options:['bowl','jar','vase']},
        choices:['Wide bowl','Round jar','Tall vase'],correct:0,
        hint:'Look at how short and open the top of the sketch is, then tap the shape buttons to compare.',
        explanation:'A wide bowl stays low on the wheel and opens broad at the rim to match the sketch.'},
      {prompt:'Shape the clay lump on the wheel. Which vessel has a rounded belly like the sketch?',
        visual:{kind:'pots',mode:'shape',start:pot('lump'),goal:pot('jar'),options:['vase','jar','bowl']},
        choices:['Tall vase','Round jar','Wide bowl'],correct:1,
        hint:'Check the curved middle in the target card and test each clay silhouette on the wheel.',
        explanation:'A round jar curves out gently in the middle and tucks back in below a neat rim.'},
      {prompt:'Match the target sketch on the left. Which silhouette stretches upward and slender?',
        visual:{kind:'pots',mode:'shape',start:pot('lump'),goal:pot('vase'),options:['bowl','jar','vase']},
        choices:['Wide bowl','Round jar','Tall vase'],correct:2,
        hint:'Compare the height on the wheel against the stretched, slender outline in the sketch card.',
        explanation:'A tall vase rises high above the wheel with slender sides and a graceful neck.'},
    ]),
  potLesson(2,'Pinch and widen the neck','Adjust a vessel’s neck width on the wheel to match a target profile.',
    'Ask learners to hold two hands apart to show slim, medium, and broad openings before pinching or widening the neck.',
    'Compare a slim bottleneck, a medium jar mouth, and a broad pouring rim using paper cups or clay rings.',[
      {prompt:'Pinch or widen the neck to match the slim bottle sketch. Which neck width matches?',
        visual:{kind:'pots',mode:'neck',start:pot('jar',2),goal:pot('jar',0)},
        choices:['Medium neck','Narrow neck','Wide neck'],correct:1,
        hint:'Tap Pinch neck to draw the clay rim inward until the opening matches the slim sketch.',
        explanation:'Pinching the clay inward creates a narrow neck that matches the slim bottle sketch.'},
      {prompt:'Pull the neck open on the wheel to match the target card. Which neck width fits?',
        visual:{kind:'pots',mode:'neck',start:pot('jar',0),goal:pot('jar',2)},
        choices:['Narrow neck','Medium neck','Wide neck'],correct:2,
        hint:'Tap Widen neck to pull the top opening broad and flared like the sketch.',
        explanation:'Pulling the clay outward opens a wide neck that matches the broad sketch rim.'},
      {prompt:'Bring the flared rim one step inward to match the sketch. Which neck width matches?',
        visual:{kind:'pots',mode:'neck',start:pot('jar',2),goal:pot('jar',1)},
        choices:['Medium neck','Wide neck','Narrow neck'],correct:0,
        hint:'Pinch the rim once inward, then check that it is neither pinched tight nor flared broad.',
        explanation:'One pinch inward brings the broad rim to a balanced medium neck.'},
    ]),
  potLesson(3,'Shape the base width','Compare narrow, medium, and wide bases to match a target vessel design.',
    'Focus learners’ eyes on the bottom foot touching the wheel bat: broad bases spread flat while slim bases taper to a pedestal.',
    'Draw one rounded jar three times with the same top rim but a slim pedestal, a medium foot, and a broad sturdy base.',[
      {prompt:'Widen the pot’s foot on the wheel to match the sturdy sketch. Which base width matches?',
        visual:{kind:'pots',mode:'base',start:pot('jar',1,0),goal:pot('jar',1,2)},
        choices:['Narrow base','Medium base','Wide base'],correct:2,
        hint:'Look at how broadly the target pot sits on the wheel and broaden the foot to match.',
        explanation:'A wide base spreads broadly across the wheel head for a steady, grounded shape.'},
      {prompt:'Trim the bottom foot inward to match the goblet-style sketch. Which base width matches?',
        visual:{kind:'pots',mode:'base',start:pot('jar',1,2),goal:pot('jar',1,0)},
        choices:['Narrow base','Wide base','Medium base'],correct:0,
        hint:'Tap Slimmer base until the clay tapers down to a small pedestal foot like the sketch.',
        explanation:'Trimming the foot inward forms a narrow base beneath the rounded belly.'},
      {prompt:'Adjust the slim foot outward until it matches the balanced sketch. Which base width matches?',
        visual:{kind:'pots',mode:'base',start:pot('jar',1,0),goal:pot('jar',1,1)},
        choices:['Wide base','Medium base','Narrow base'],correct:1,
        hint:'Compare the bottom width to the belly—the target sits halfway between slim and broad.',
        explanation:'Stepping outward once gives a medium base balanced neatly under the pot’s belly.'},
    ]),
  potLesson(4,'Attach paired handles','Add symmetric paired handles to a clay vessel to match a target design.',
    'Point out that pottery handles work in balanced pairs on opposite sides—check where each pair attaches and how far it curves.',
    'Sketch a symmetric clay pitcher and test adding two small ear lugs, two C-shaped loops, or two upward-sweeping wings.',[
      {prompt:'Attach paired handles on both sides. Which pair matches the small upper lugs in the sketch?',
        visual:{kind:'pots',mode:'handles',start:pot('jar'),goal:pot('jar',1,1,'ears'),options:['ears','loops','wings']},
        choices:['Ear handles','Loop handles','Wing handles'],correct:0,
        hint:'Look at the tiny rounded lugs tucked high on the shoulder of the sketch.',
        explanation:'Ear handles are small rounded lugs placed symmetrically near the pot’s upper shoulder.'},
      {prompt:'Test each handle pair on the wheel. Which pair curves out cleanly from shoulder to belly?',
        visual:{kind:'pots',mode:'handles',start:pot('jar'),goal:pot('jar',1,1,'loops'),options:['wings','loops','ears']},
        choices:['Wing handles','Loop handles','Ear handles'],correct:1,
        hint:'Check the mid-body curved C-shape on each side of the target sketch.',
        explanation:'Loop handles arch out in balanced C-curves from the shoulder to the middle belly.'},
      {prompt:'Fit handles to this tall vase. Which pair sweeps upward to meet the rim like the sketch?',
        visual:{kind:'pots',mode:'handles',start:pot('vase'),goal:pot('vase',1,1,'wings'),options:['ears','loops','wings']},
        choices:['Ear handles','Loop handles','Wing handles'],correct:2,
        hint:'Watch where the top of the pair in the sketch rises high beside the vase’s rim.',
        explanation:'Wing handles rise gracefully above the shoulder and curve inward to join the rim.'},
    ]),
  potLesson(5,'Carve clay decorations','Carve repeating geometric bands around a clay vessel to match a target pattern.',
    'Ask learners to name the carved motif—circles, pointed peaks, or flowing curves—before pressing the band into the clay.',
    'Press a pencil tip, a flat stick edge, and a curved spoon rim into soft clay or dough to make three distinct textured bands.',[
      {prompt:'Carve a band around the belly. Which pattern matches the stamped circles in the sketch?',
        visual:{kind:'pots',mode:'pattern',start:pot('jar'),goal:pot('jar',1,1,'none','dots'),options:['zigzag','dots','waves']},
        choices:['Zigzag band','Dot band','Wave band'],correct:1,
        hint:'Look at the row of separate round stamps spaced evenly across the target belly.',
        explanation:'A dot band stamps a neat row of evenly spaced circles around the clay belly.'},
      {prompt:'Score the clay band on the wheel. Which geometric pattern uses sharp pointed peaks like the sketch?',
        visual:{kind:'pots',mode:'pattern',start:pot('vase',1,1,'ears'),goal:pot('vase',1,1,'ears','zigzag'),options:['dots','waves','zigzag']},
        choices:['Dot band','Wave band','Zigzag band'],correct:2,
        hint:'Test each carving tool and look for straight lines meeting in sharp V-shaped corners.',
        explanation:'A zigzag band joins straight diagonal strokes into sharp alternating peaks.'},
      {prompt:'Finish the handled jar with a carved band. Which pattern flows in smooth curves like the sketch?',
        visual:{kind:'pots',mode:'pattern',start:pot('jar',1,1,'loops'),goal:pot('jar',1,1,'loops','waves'),options:['waves','dots','zigzag']},
        choices:['Wave band','Dot band','Zigzag band'],correct:0,
        hint:'Compare the smooth rolling curves in the target card with each carved band on the wheel.',
        explanation:'A wave band glides across the clay in gentle, continuous curves without sharp corners.'},
    ]),
];
