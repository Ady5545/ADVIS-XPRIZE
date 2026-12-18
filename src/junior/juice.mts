import type {Lesson,Stage} from './learning.mts';

export type JuiceVisual={
  kind:'juice'; capacity:number; start:number; target:number;
  cup:number; mode:'level'|'count'|'measure'|'difference'|'mix';
};
export function pours(v:JuiceVisual){
  const gap=v.target-v.start;
  if(v.mode!=='mix')return Array<number>(Math.abs(gap)/v.cup).fill(Math.sign(gap)*v.cup);
  return [...Array<number>(Math.floor(gap/500)).fill(500),...Array<number>((gap%500)/250).fill(250)];
}
export function juiceAnswer(v:JuiceVisual){
  switch(v.mode){
    case 'level':return v.target===0?'Empty':v.target===v.capacity?'Full':'Half full';
    case 'measure':return v.target+' mL';
    case 'difference':return (v.target-v.start)+' mL';
    default:return String(pours(v).length);
  }
}
const stages:Stage[]=['Watch','Try together','Try on your own'];
type Recipe=[prompt:string,start:number,target:number,capacity:number,cup:number];
function lesson(grade:Lesson['grade'],mode:JuiceVisual['mode'],title:string,description:string,hint:string,transfer:string,recipes:[Recipe,Recipe,Recipe]):Lesson{
  return {id:'juice-'+grade,version:1,grade,world:'maths',art:'jug',title,description,competency:description,transfer,
    teacher:'Point to the starting level. Predict the ending level and draw each pour as a jump. Only whole cups are used.',
    steps:recipes.map(([prompt,start,target,capacity,cup],i)=>{
      const visual:JuiceVisual={kind:'juice',mode,start,target,capacity,cup};
      const answer=juiceAnswer(visual);
      const units=mode==='measure'||mode==='difference';
      const n=parseInt(answer,10);
      const choices=mode==='level'?['Empty','Half full','Full']:[-1,1].map(sign=>
        String(n+sign*(units?cup:1))+(units?' mL':''));
      if(mode!=='level')choices.splice((grade+i)%3,0,answer);
      const explanation=mode==='level'?['One cup fills one of two equal spaces.','Two cups fill both spaces.','Pour the last cup out and no juice remains.'][i]:
        mode==='count'?pours(visual).length+' equal cups reach the dotted line.':
        mode==='measure'?pours(visual).length+' × '+cup+' mL = '+answer+'.':
        mode==='difference'?target+' mL − '+start+' mL = '+answer+'.':
        'Use the largest cup that fits each time. '+pours(visual).join(' + ')+' = '+target+' mL.';
      return {stage:stages[i],prompt,hint,visual,choices,correct:choices.indexOf(answer),explanation};
    })};
}
export const JUICE_LESSONS=[
  lesson(1,'level','Empty, half or full','Discover what a cup of juice does to the level.',
    'Look at the middle mark. The jug holds two cups.',
    'Draw three matching jugs. Shade one halfway, one all the way and leave one empty.',[
      ['Add one cup to the empty jug. How full is it now?',0,1,2,1],
      ['Add one cup to this half-full jug. How full is it now?',1,2,2,1],
      ['Take one cup out of the half-full jug. What is left?',1,0,2,1],
    ]),
  lesson(2,'count','Count the pours','Use equal cups to reach a line.',
    'One cup moves the juice up one space. Count from where the juice starts.',
    'Draw five equal steps on a jug. Ask a partner how many pours go from step two to step five.',[
      ['How many cups reach the dotted line?',0,3,5,1],
      ['One cup is in already. How many more reach the line?',1,5,6,1],
      ['How many cups fill the space from here to the top?',3,5,5,1],
    ]),
  lesson(3,'measure','Millilitre mixer','Measure a drink with a known cup size.',
    'Check how much one cup holds. Add that same amount for every pour.',
    'Draw three 100 mL cups and one jug. Write the level after each pour.',[
      ['Pour three 100 mL cups. How much juice is in the jug?',0,300,500,100],
      ['Pour four 50 mL cups. How much juice is there?',0,200,300,50],
      ['Five 150 mL cups go into an empty jug. What is the total?',0,750,900,150],
    ]),
  lesson(4,'difference','Top up the jug','Find how much liquid is missing.',
    'Find the two levels in millilitres. Count the gap between them.',
    'Draw a one-litre bottle with 600 mL in it. Label the amount needed to fill it.',[
      ['The jug has 300 mL. How much more reaches 800 mL?',300,800,1000,100],
      ['How much must you add to 500 mL to make 1 litre?',500,1000,1000,250],
      ['Raise the level from 450 mL to 750 mL. How much do you add?',450,750,900,150],
    ]),
  lesson(5,'mix','Fewest pours challenge','Combine 250 mL and 500 mL cups using as few pours as possible.',
    'Use full cups. Try large cups first and check if a small cup fits the gap.',
    'Sketch two different ways to measure 1 litre with 250 mL and 500 mL cups. Circle the shorter way.',[
      ['Make 750 mL exactly. How few pours can you use?',0,750,1000,250],
      ['Reach 1 L 250 mL exactly. How few pours can you use?',0,1250,1500,250],
      ['Make 1.75 L without pouring any out. What is the minimum number of pours?',0,1750,2000,250],
    ]),
];
