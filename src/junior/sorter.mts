import type {Lesson,Stage,Step} from './learning.mts';

export type ToyShape='star'|'circle'|'square'|'triangle';
export type ToySize='big'|'small';
export type Toy={readonly shape:ToyShape;readonly size:ToySize;readonly fill:string};
export type Atom={readonly shape?:ToyShape;readonly size?:ToySize};
export type SortRule={
  readonly id:string;
  readonly label:string;
  readonly op?:'and'|'or';
  readonly a:Atom;
  readonly b?:Atom;
};
export type SorterVisual={
  readonly kind:'sorter';
  readonly goal:string;
  readonly toys:readonly Toy[];
  readonly rules:readonly SortRule[];
  readonly solution:SortRule;
  readonly buggy?:SortRule;
};

const hit=(t:Toy,a:Atom)=>(!a.shape||t.shape===a.shape)&&(!a.size||t.size===a.size);
export function matchesRule(t:Toy,r:SortRule){
  const first=hit(t,r.a);
  if(!r.b)return first;
  const second=hit(t,r.b);
  return r.op==='or'?first||second:first&&second;
}
export function runSorter(toys:readonly Toy[],r:SortRule){
  const binA:Toy[]=[],binB:Toy[]=[];
  for(const t of toys)(matchesRule(t,r)?binA:binB).push(t);
  return {binA,binB};
}

const [C,T,G,V]=['#ff708d','#4cd4c0','#ffd15c','#8896ff'];
const toy=(size:ToySize,shape:ToyShape,fill:string):Toy=>({size,shape,fill});
const R={
  star:{id:'star',label:'Star',a:{shape:'star'}},
  circle:{id:'circle',label:'Circle',a:{shape:'circle'}},
  square:{id:'square',label:'Square',a:{shape:'square'}},
  tri:{id:'tri',label:'Triangle',a:{shape:'triangle'}},
  big:{id:'big',label:'Big',a:{size:'big'}},
  small:{id:'small',label:'Small',a:{size:'small'}},
  bigStar:{id:'big-star',label:'Big AND Star',op:'and',a:{size:'big'},b:{shape:'star'}},
  smCircle:{id:'sm-circle',label:'Small AND Circle',op:'and',a:{size:'small'},b:{shape:'circle'}},
  bigCircle:{id:'big-circle',label:'Big AND Circle',op:'and',a:{size:'big'},b:{shape:'circle'}},
  bigSquare:{id:'big-square',label:'Big AND Square',op:'and',a:{size:'big'},b:{shape:'square'}},
  starOrSm:{id:'star-or-sm',label:'Star OR Small',op:'or',a:{shape:'star'},b:{size:'small'}},
  starAndSm:{id:'star-and-sm',label:'Star AND Small',op:'and',a:{shape:'star'},b:{size:'small'}},
  circleOrBig:{id:'circle-or-big',label:'Circle OR Big',op:'or',a:{shape:'circle'},b:{size:'big'}},
  circleAndBig:{id:'circle-and-big',label:'Circle AND Big',op:'and',a:{shape:'circle'},b:{size:'big'}},
  smOrSquare:{id:'sm-or-square',label:'Small OR Square',op:'or',a:{size:'small'},b:{shape:'square'}},
  triOrBig:{id:'tri-or-big',label:'Triangle OR Big',op:'or',a:{shape:'triangle'},b:{size:'big'}},
  triAndBig:{id:'tri-and-big',label:'Triangle AND Big',op:'and',a:{shape:'triangle'},b:{size:'big'}},
  smOrTri:{id:'sm-or-tri',label:'Small OR Triangle',op:'or',a:{size:'small'},b:{shape:'triangle'}},
  triOrSm:{id:'tri-or-sm',label:'Triangle OR Small',op:'or',a:{shape:'triangle'},b:{size:'small'}},
  triAndSm:{id:'tri-and-sm',label:'Triangle AND Small',op:'and',a:{shape:'triangle'},b:{size:'small'}},
} satisfies Record<string,SortRule>;

const STAGES:readonly Stage[]=['Watch','Try together','Try on your own'];
type SorterStep=Omit<Step,'stage'|'visual'>&{readonly visual:SorterVisual};
function sorterLesson(
  grade:Lesson['grade'],title:string,description:string,competency:string,teacher:string,transfer:string,
  steps:readonly [SorterStep,SorterStep,SorterStep],
):Lesson{
  return {
    id:`sorter-${grade}`,version:1,world:'invent',grade,art:'sorter',
    title,description,competency,teacher,transfer,
    steps:steps.map((s,i):Step=>({...s,stage:STAGES[i]})),
  };
}

export const SORTER_LESSONS:Lesson[]=[
  sorterLesson(1,'Shape sorter','Sort toys into Bin A and Bin B by matching one shape rule.',
    'Classify objects by shape regardless of size or colour.',
    'Point out that two stars can have different sizes and colours, yet share the same shape.',
    'Place four cut-out paper shapes on a tray and ask a friend to pull out only the triangles.',[
      {prompt:'Test the Star rule. How many stars land in Bin A?',
        visual:{kind:'sorter',goal:'Bin A: Stars',toys:[toy('big','star',G),toy('small','circle',G),toy('small','star',T),toy('big','square',C)],rules:[R.star,R.circle,R.square],solution:R.star},
        choices:['2','1','3'],correct:0,
        hint:'Select Star, press Test, and count the toys inside Bin A.',
        explanation:'Both the big star and small star match Star, so 2 toys go into Bin A.'},
      {prompt:'Which rule puts only the circles into Bin A?',
        visual:{kind:'sorter',goal:'Bin A: Circles',toys:[toy('big','circle',C),toy('small','triangle',C),toy('small','circle',T),toy('big','star',G)],rules:[R.star,R.circle,R.tri],solution:R.circle},
        choices:['Triangle','Circle','Star'],correct:1,
        hint:'Test each shape rule and check that every toy in Bin A is round.',
        explanation:'The Circle rule sends both round toys into Bin A and keeps the others in Bin B.'},
      {prompt:'Sort the triangles into Bin A. Which toys stay in Bin B?',
        visual:{kind:'sorter',goal:'Bin A: Triangles',toys:[toy('big','square',V),toy('big','triangle',T),toy('small','circle',G),toy('small','triangle',C)],rules:[R.square,R.circle,R.tri],solution:R.tri},
        choices:['Big and small triangles','Only small toys','Square and circle'],correct:2,
        hint:'Set the Triangle rule and press Test, then look inside Bin B.',
        explanation:'Triangles go to Bin A, leaving the square and circle behind in Bin B.'},
    ]),
  sorterLesson(2,'Size scanner','Sort toys by size even when their shapes and colours differ.',
    'Compare and group objects using a size rule independent of shape.',
    'Remind learners to compare each toy size against the gate, ignoring its shape and colour.',
    'Gather four spoons and buttons of two sizes. Sort every small item onto one napkin.',[
      {prompt:'Test the Big rule. Which shapes end up together in Bin A?',
        visual:{kind:'sorter',goal:'Bin A: Big toys',toys:[toy('big','star',G),toy('small','star',C),toy('big','triangle',T),toy('small','circle',V)],rules:[R.big,R.small,R.star],solution:R.big},
        choices:['Star and circle','Star and triangle','Only stars'],correct:1,
        hint:'Run the Big rule and check the two large toys that land in Bin A.',
        explanation:'The Big rule checks size only, so both the big star and big triangle enter Bin A.'},
      {prompt:'Test Small. How many toys land in Bin A?',
        visual:{kind:'sorter',goal:'Bin A: Small toys',toys:[toy('big','circle',T),toy('small','square',G),toy('small','star',C),toy('small','triangle',V)],rules:[R.big,R.small,R.square],solution:R.small},
        choices:['1','2','3'],correct:2,
        hint:'Select Small, press Test, and count all toys inside Bin A.',
        explanation:'Three toys are small (square, star, and triangle), so 3 toys go to Bin A.'},
      {prompt:'Why does the Circle rule fail the goal "Big toys only"?',
        visual:{kind:'sorter',goal:'Test Circle against big toys only',toys:[toy('small','circle',C),toy('big','square',G),toy('small','star',T),toy('big','circle',V)],rules:[R.circle,R.small,R.big],solution:R.circle},
        choices:['It lets Small Circle into Bin A','It puts Big Square in Bin A','It sorts by size only'],correct:0,
        hint:'Test Circle and see which small toy sneaks into Bin A.',
        explanation:'Circle lets the small circle into Bin A and leaves the big square out in Bin B.'},
    ]),
  sorterLesson(3,'Two-part AND gate','Use AND rules so a toy enters Bin A only when both checks are true.',
    'Apply logical AND to filter objects matching both size and shape.',
    'Ask learners to test both checks on one toy aloud: Is it big? Is it a star?',
    'Draw four cards showing big or small apples and leaves. Circle cards that are both big and a leaf.',[
      {prompt:'Compare Big with Big AND Star. What does Big AND Star send to Bin A?',
        visual:{kind:'sorter',goal:'Bin A: Big AND Star',toys:[toy('big','star',G),toy('small','star',C),toy('big','circle',T),toy('small','square',V)],rules:[R.bigStar,R.big,R.star],solution:R.bigStar},
        choices:['All big toys','All stars','Only the big star'],correct:2,
        hint:'Test Big AND Star and look at which single toy passes both checks.',
        explanation:'With AND, a toy must be both big and a star—only the big star passes.'},
      {prompt:'Which rule puts ONLY the small circle into Bin A?',
        visual:{kind:'sorter',goal:'Bin A: Small Circle only',toys:[toy('big','circle',G),toy('small','circle',C),toy('small','triangle',T),toy('big','square',V)],rules:[R.smCircle,R.bigCircle,R.small],solution:R.smCircle},
        choices:['Small AND Circle','Small','Big AND Circle'],correct:0,
        hint:'Test each rule and watch out for the small triangle or big circle slipping into Bin A.',
        explanation:'Small AND Circle rejects both the big circle and the small triangle.'},
      {prompt:'Test Big AND Square. How many toys enter Bin A?',
        visual:{kind:'sorter',goal:'Bin A: Big AND Square',toys:[toy('big','square',C),toy('big','square',T),toy('small','square',G),toy('big','star',V)],rules:[R.square,R.bigSquare,R.big],solution:R.bigSquare},
        choices:['1','2','3'],correct:1,
        hint:'Colour does not matter—check size and shape for every toy.',
        explanation:'Both big squares match Big AND Square regardless of colour, putting 2 toys in Bin A.'},
    ]),
  sorterLesson(4,'Either-or gate','Use OR rules so a toy enters Bin A if either check is true.',
    'Distinguish inclusive OR from AND when sorting toys by two properties.',
    'Contrast AND (needs both) with OR (needs at least one) using the same toy belt.',
    'Write a toy-box rule: "Keep items that are round OR soft." Name one item matching just one part.',[
      {prompt:'Test Star OR Small. How many toys pass into Bin A?',
        visual:{kind:'sorter',goal:'Bin A: Star OR Small',toys:[toy('big','star',G),toy('small','circle',C),toy('big','square',T),toy('small','star',V)],rules:[R.starOrSm,R.starAndSm,R.bigStar],solution:R.starOrSm},
        choices:['1','3','2'],correct:1,
        hint:'Run Star OR Small and count every toy that is a star, small, or both.',
        explanation:'Big star, small circle, and small star all pass Star OR Small: 3 toys.'},
      {prompt:'Which rule puts everything EXCEPT Small Square into Bin A?',
        visual:{kind:'sorter',goal:'Bin B: Small square only',toys:[toy('small','circle',G),toy('big','triangle',C),toy('small','square',T),toy('big','circle',V)],rules:[R.circleAndBig,R.smOrSquare,R.circleOrBig],solution:R.circleOrBig},
        choices:['Circle AND Big','Small OR Square','Circle OR Big'],correct:2,
        hint:'Test each rule. Look for just one toy in Bin B.',
        explanation:'Small circle, big triangle, and big circle match Circle OR Big, leaving Small Square in Bin B.'},
      {prompt:'Why does Triangle AND Big put 0 toys in Bin A?',
        visual:{kind:'sorter',goal:'Test Triangle AND Big',toys:[toy('small','triangle',C),toy('big','square',T),toy('small','circle',G),toy('big','star',V)],rules:[R.triOrBig,R.triAndBig,R.smOrTri],solution:R.triAndBig},
        choices:['No toy is both big and a triangle','There are no triangles','There are no big toys'],correct:0,
        hint:'Run Triangle AND Big first, then check each toy on the belt.',
        explanation:'The belt has a small triangle and big non-triangles, so zero toys satisfy both checks.'},
    ]),
  sorterLesson(5,'Debug the sorter','Find why a conveyor rule mis-sorts toys and choose the fix.',
    'Debug logical rules by comparing expected bin outputs against faulty test runs.',
    'Have learners run the starter buggy rule first and point to the exact toy that landed in the wrong bin.',
    'Write a broken rule for sorting coins or bottle caps, swap it with a classmate, and fix the rule.',[
      {prompt:'Test starter rule Star AND Small. Which toys wrongly land in Bin B?',
        visual:{kind:'sorter',goal:'Fix A: Every star plus every small toy',toys:[toy('big','star',G),toy('small','circle',C),toy('big','square',T),toy('small','star',V)],rules:[R.starAndSm,R.starOrSm,R.small],solution:R.starOrSm,buggy:R.starAndSm},
        choices:['Big star and small circle','Only big square','Only small star'],correct:0,
        hint:'Run Star AND Small and compare Bin A against the goal at the top.',
        explanation:'AND blocks big star and small circle because neither has both traits; OR is needed.'},
      {prompt:'Starter rule Triangle OR Small lets extras into Bin A. Which fix keeps only Small Triangle?',
        visual:{kind:'sorter',goal:'Fix Bin A: Small Triangle only',toys:[toy('big','triangle',T),toy('small','triangle',C),toy('small','circle',G),toy('big','square',V)],rules:[R.triOrSm,R.triAndSm,R.tri],solution:R.triAndSm,buggy:R.triOrSm},
        choices:['Triangle','Triangle AND Small','Keep Triangle OR Small'],correct:1,
        hint:'Test the starter rule to see Big Triangle and Small Circle sneak in, then tighten it.',
        explanation:'Changing OR to AND requires both traits, so only Small Triangle enters Bin A.'},
      {prompt:'Starter rule Big misses Small Circle. Which repaired rule puts all 3 target toys in Bin A?',
        visual:{kind:'sorter',goal:'Fix A: Every circle plus every big toy',toys:[toy('small','circle',G),toy('big','square',C),toy('small','star',T),toy('big','triangle',V)],rules:[R.big,R.circleAndBig,R.circleOrBig],solution:R.circleOrBig,buggy:R.big},
        choices:['Keep Big','Circle AND Big','Circle OR Big'],correct:2,
        hint:'Test each rule and check that Small Circle, Big Square, and Big Triangle all reach Bin A.',
        explanation:'Circle OR Big accepts both the small circle and the big toys, leaving Small Star in Bin B.'},
    ]),
];
