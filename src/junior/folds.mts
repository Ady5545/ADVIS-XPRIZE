import type {Lesson,Stage} from './learning.mts';

export type FoldAxis='V'|'H'|'D';
export type Pt=readonly [number,number];
export type Motif='star'|'tri'|'dot'|'leaf';
export type Stamp={p:Pt;shape:Motif;color:string};
export type ReverseSpot={id:'mid'|'vc'|'hc'|'ctr';label:string;p:Pt};

export type FoldVisual=
  |{kind:'folds';mode:'fold';axis:FoldAxis;marks:readonly Stamp[]}
  |{kind:'folds';mode:'mirror';axis:'V'|'H';stamps:readonly Stamp[]}
  |{kind:'folds';mode:'punch1';axis:FoldAxis;spot:Pt}
  |{kind:'folds';mode:'punch2';folds:readonly ['V','H'];spot:Pt}
  |{kind:'folds';mode:'reverse';targetFolds:readonly FoldAxis[];targetPunches:readonly Pt[]};

export const REVERSE_SPOTS:readonly ReverseSpot[]=[
  {id:'mid',label:'Open middle',p:[-0.55,-0.55]},{id:'vc',label:'V-crease',p:[0,-0.55]},
  {id:'hc',label:'H-crease',p:[-0.55,0]},{id:'ctr',label:'Centre tip',p:[0,0]},
];

export function reflectPt([x,y]:Pt,axis:FoldAxis):Pt{
  return axis==='V'?[-x,y]:axis==='H'?[x,-y]:[-y,-x];
}

export function unfoldHoles(pts:readonly Pt[],folds:readonly FoldAxis[]):Pt[]{
  let out:Pt[]=[...pts];
  for(const axis of [...folds].reverse()){
    const next:Pt[]=[];
    const add=(q:Pt)=>{if(!next.some(([a,b])=>Math.abs(a-q[0])<0.02&&Math.abs(b-q[1])<0.02))next.push(q);};
    for(const p of out){add(p);add(reflectPt(p,axis));}
    out=next;
  }
  return out;
}

const STAGES:readonly Stage[]=['Watch','Try together','Try on your own'];
type Spec=[prompt:string,visual:FoldVisual,choices:readonly [string,string,string],correct:0|1|2,hint:string,explanation:string];
function workshop(grade:Lesson['grade'],title:string,description:string,teacher:string,transfer:string,steps:[Spec,Spec,Spec]):Lesson{
  return {id:'folds-'+grade,version:1,world:'creative',grade,title,description,competency:description,art:'origami',teacher,transfer,
    steps:steps.map(([prompt,visual,choices,correct,hint,explanation],i)=>({stage:STAGES[i],prompt,visual,choices:[...choices],correct,hint,explanation}))};
}

export const FOLD_LESSONS:Lesson[]=[
  workshop(1,'Simple paper folds','Fold squares along vertical, horizontal and diagonal creases.',
    'Have learners crease a scrap square one way at a time and point to where a corner shape lands before folding.',
    'Fold a square paper napkin in half two different ways, then corner-to-corner. Name each folded shape you make.',[
      ['Fold this square along the up-down vertical crease. What shape does the folded paper make?',
        {kind:'folds',mode:'fold',axis:'V',marks:[{p:[-0.55,-0.5],shape:'star',color:'#ff5d73'}]},['Tall rectangle','Flat rectangle','Triangle'],0,
        'Imagine bringing the right edge straight over to meet the left edge.',
        'Folding a square in half across a vertical line makes a tall rectangle half as wide.'],
      ['Fold bottom-to-top across the horizontal crease. Which corner does the triangle land on?',
        {kind:'folds',mode:'fold',axis:'H',marks:[{p:[-0.6,0.6],shape:'tri',color:'#ff5d73'}]},['Bottom-right corner','Top-left corner','Middle of the paper'],1,
        'Folding across a flat crease swaps top and bottom while keeping left on the left.',
        'The bottom-left triangle folds straight up onto the top-left corner.'],
      ['Fold corner-to-corner along the diagonal crease. What happens to the opposite corners?',
        {kind:'folds',mode:'fold',axis:'D',marks:[{p:[0.6,0.6],shape:'dot',color:'#20948b'},{p:[-0.6,-0.6],shape:'star',color:'#ffb703'}]},
        ['Paper turns into a strip','Corners miss each other','A triangle forms and corners meet'],2,
        'Test the diagonal fold and watch whether the bottom-right dot lands on the top-left star.',
        'A diagonal fold makes a right triangle and brings opposite corners directly together.'],
    ]),
  workshop(2,'Mirror ink prints','Fold wet paint across a crease to print symmetric shapes.',
    'Let learners press a wet-paint fold open with both hands and check that each print matches its distance from the crease.',
    'Dab three dots of paint on one half of a folded card, press it shut, and open it to spot the mirror twin of each dot.',[
      ['Wet paint sits left of the vertical crease. Fold, press and open—where does the star print?',
        {kind:'folds',mode:'mirror',axis:'V',stamps:[{p:[-0.28,-0.45],shape:'dot',color:'#20948b'},{p:[-0.72,0.38],shape:'star',color:'#ff5d73'}]},
        ['Right on the crease','Near the right outer edge','In the bottom-left corner'],1,
        'Notice how far the wet star sits from the centre crease before you fold.',
        'Mirror printing keeps the same distance from the crease, so the outer left star prints near the outer right edge.'],
      ['The wet flag points right toward the vertical crease. When pressed and opened, which way does the print point?',
        {kind:'folds',mode:'mirror',axis:'V',stamps:[{p:[-0.48,0],shape:'leaf',color:'#e03c68'}]},
        ['Left toward the crease','Right away from the crease','Straight down'],0,
        'Closing the card flips left and right across the crease like looking in a mirror.',
        'Across a vertical crease, a right-pointing flag prints pointing left back toward the crease.'],
      ['Wet shapes sit above the horizontal fold. Fold bottom-to-top and open—where does the mirror print appear?',
        {kind:'folds',mode:'mirror',axis:'H',stamps:[{p:[-0.42,-0.5],shape:'tri',color:'#ff7a2f'},{p:[0.45,-0.3],shape:'dot',color:'#20948b'}]},
        ['To the right of the shapes','In the top corners only','Below the crease, flipped upside down'],2,
        'A horizontal fold reflects top onto bottom across the flat crease.',
        'Pressing across a horizontal crease stamps the shapes below the line, flipped upside down.'],
    ]),
  workshop(3,'One-fold punch art','Predict hole counts and positions from a single fold and punch.',
    'Ask children to hold up one or two fingers for the expected hole count before opening a punched single fold.',
    'Fold a strip of scrap paper once, punch one hole near the edge and one on the crease, then open it to count the holes.',[
      ['This square is folded right-to-left and punched once near the edge. Unfold it—how many holes appear?',
        {kind:'folds',mode:'punch1',axis:'V',spot:[-0.55,-0.45]},['1 hole','2 matching holes','4 holes'],1,
        'Count how many layers of paper the punch cuts through when folded in half once.',
        'Because the punch goes through two folded layers away from the crease, unfolding opens 2 symmetric holes.'],
      ['Folded bottom-to-top, the punch cuts a half-circle right ON the crease. What appears when unfolded?',
        {kind:'folds',mode:'punch1',axis:'H',spot:[0.35,0]},['1 whole hole on the crease','2 separate holes','No holes at all'],0,
        'When you open a notch cut straight onto a crease, the two cut halves join together.',
        'Unfolding across the horizontal crease opens the half-notch into 1 whole round hole on the line.'],
      ['Folded diagonally from bottom-left to top-right, the punch sits near the top edge. Where do the holes land?',
        {kind:'folds',mode:'punch1',axis:'D',spot:[-0.2,-0.7]},['Both along the top edge','Left edge and bottom edge','Top edge and right edge'],2,
        'Imagine unfolding across the diagonal: the top half swings out to meet the right side.',
        'Reflecting across the diagonal sends the top-edge punch onto the right edge, making holes on the top and right edges.'],
    ]),
  workshop(4,'Two-fold punch patterns','Fold twice into quarters to make 1, 2 or 4 holes from one punch.',
    'Compare punching the folded centre tip, a crease edge, and the open middle on real quarter-folded squares.',
    'Fold a paper square into quarters and snip just the folded centre corner to cut a single central window.',[
      ['Folded twice into quarters, the punch cuts through the open middle. Unfold completely—how many holes appear?',
        {kind:'folds',mode:'punch2',folds:['V','H'],spot:[-0.55,-0.55]},['2 holes','4 holes','1 hole'],1,
        'First unfold doubles the hole to 2; the second unfold doubles those again.',
        'Punching through all four quarter-folded layers opens into 4 matching holes, one in each quadrant.'],
      ['On this quarter-folded sheet, the punch cuts right onto the vertical crease edge. How many holes open up?',
        {kind:'folds',mode:'punch2',folds:['V','H'],spot:[0,-0.55]},['2 holes','4 holes','1 hole'],0,
        'Cutting on one folded edge joins two layers into one hole, then the other unfold copies it once.',
        'The punch lies on the vertical crease only, so unfolding twice produces 2 holes along the vertical midline.'],
      ['Snip just the folded centre corner where both creases meet. What shows when you unfold?',
        {kind:'folds',mode:'punch2',folds:['V','H'],spot:[0,0]},['4 corner holes','2 edge holes','1 hole in the exact centre'],2,
        'All four quarters meet at that inner corner tip. Opening both folds joins all four snips.',
        'Every quarter shares the centre corner, so snipping that tip creates 1 single hole in the centre.'],
    ]),
  workshop(5,'Reverse punch design','Deduce the folds and punch spots from a finished hole pattern.',
    'Challenge pairs to plan their fold and punch spots on paper first, then test once to match a partner’s pattern.',
    'Draw a four-hole pattern for a friend and ask them to fold scrap paper and punch it in a single cut.',[
      ['Look at the target with holes in two opposite corners. Which single fold and punch creates it?',
        {kind:'folds',mode:'reverse',targetFolds:['D'],targetPunches:[[-0.55,-0.55]]},
        ['Diagonal fold, punch open middle','Vertical fold, punch open middle','Horizontal fold, punch open middle'],0,
        'Test which fold mirrors the top-left corner straight onto the bottom-right corner.',
        'Only a diagonal fold reflects the top-left middle onto the bottom-right corner in one punch.'],
      ['The target has four matching holes, one in each quarter. How do you make it with one punch?',
        {kind:'folds',mode:'reverse',targetFolds:['V','H'],targetPunches:[[-0.55,-0.55]]},
        ['One fold, punch the crease','Two folds (V + H), punch the open middle','Two folds (V + H), punch the centre tip'],1,
        'You need four stacked layers under one punch without landing on either crease.',
        'Folding V and H stacks four layers, and punching the open middle makes all 4 holes at once.'],
      ['With a quarter-folded square (V + H), which two punches produce 1 centre hole plus 4 outer holes?',
        {kind:'folds',mode:'reverse',targetFolds:['V','H'],targetPunches:[[0,0],[-0.55,-0.55]]},
        ['V-crease + H-crease','Open middle + V-crease','Centre tip + open middle'],2,
        'Pick one spot that stays 1 hole at the centre and a second spot that multiplies into 4.',
        'The centre tip opens into 1 middle hole and the open middle punch unfolds into the 4 outer holes.'],
    ]),
];
