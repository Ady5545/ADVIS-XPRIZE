import type { Lesson, Stage } from './learning.mts';

const toys=['book','hat','apple','clock','cup','frog','star','drum','cat'] as const;
export type ShelfVisual={
  kind:'shelf';
  items:(typeof toys[number])[];
  route:number[];
  pictureClue:boolean;
};
type Puzzle=[route:number[],options:number[],clue:string];
const stages:Stage[]=['Watch','Try together','Try on your own'];
const name=(s:string)=>s[0].toUpperCase()+s.slice(1);

function shelf(grade:Lesson['grade'],title:string,description:string,hint:string,transfer:string,
  puzzles:[Puzzle,Puzzle,Puzzle]):Lesson{
  return {
    id:'shelf-'+grade,grade,world:'story',art:'shelf',version:1,title,description,competency:description,
    teacher:'Read one clue at a time. Ask learners to point to each stop and explain the final choice.',
    transfer,
    steps:puzzles.map(([route,options,clue],i)=>{
      const items=toys.map((_,j)=>toys[(j+2*(grade-1)+(grade===1?0:3*i))%9]);
      const visual:ShelfVisual={kind:'shelf',items,route,pictureClue:grade<=3};
      const path=route.map(pos=>items[pos]);
      return {stage:stages[i],visual,hint,prompt:clue.replace('@',path[0]),
        choices:options.map(pos=>name(items[pos])),correct:options.indexOf(route[route.length-1]),
        explanation:'Follow the pictures in order. '+path.map(name).join(' → ')+'.'};
    }),
  };
}

export const SHELF_LESSONS=[
  shelf(1,'Above and below','Find a picture one shelf up or down.',
    'Find the first picture. Keep your finger in the same column.',
    'Draw two toys one above the other. Ask someone to name the lower toy.',[
      [[4,1],[0,1,7],'What is just above the @?'],
      [[2,5],[5,1,8],'What is just below the @?'],
      [[6,3],[7,0,3],'What is one shelf above the @?'],
    ]),
  shelf(2,'Left and right','Use direction words to find neighbours.',
    'Stay on the same shelf. Read which way to move before you tap.',
    'Line up three toys. Describe the toy to the left of the middle one.',[
      [[3,4],[0,5,4],'What is just right of the @?'],
      [[7,6],[6,8,4],'What is just left of the @?'],
      [[0,1,2],[1,2,5],'Start at the @. What is two spaces to the right?'],
    ]),
  shelf(3,'Two clues to follow','Follow two directions in order.',
    'Tap the starting picture and each stop. The numbers show the order.',
    'Draw nine symbols in a square. Give a partner two directions to follow.',[
      [[0,3,4],[4,3,1],'From the @, go down once and right once. What is there?'],
      [[7,6,3],[4,6,3],'Go left once from the @, then up once. Where are you?'],
      [[3,4,1],[0,1,5],'Start at the @. Go right once, then up once. What do you find?'],
    ]),
  shelf(4,'Follow the little note','Read a route with turns and repeated moves.',
    'Split the note into short instructions. Trace every space, including repeated moves.',
    'Write a route with two turns on a paper grid. Let someone trace it and check the last stop.',[
      [[1,4,7,8],[4,8,7],'From the @, go down two spaces and right one. Where do you stop?'],
      [[6,3,4,5,2],[2,5,1],'From the @, go up one, right two, then up one. What is there?'],
      [[5,4,3,6,7],[6,4,7],'From the @, go left two, down one, then right one. Where do you finish?'],
    ]),
  shelf(5,'Read the route backwards','Reverse a set of directions to discover the starting point.',
    'Begin at the finish. Undo the last move first and reverse its direction.',
    'Write a two-turn route. Give only the finish and the moves to a partner who must find the start.',[
      [[5,4,1],[2,4,1],'I went down one and right one to the @. Where did I start?'],
      [[6,3,4,5],[4,5,8],'I went left two and down one to the @. Where did I start?'],
      [[2,1,4,7,8],[8,7,5],'I went left one, up two and right one to the @. Where did I start?'],
    ]),
];
