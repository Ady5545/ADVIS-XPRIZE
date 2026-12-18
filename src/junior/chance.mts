import type {Lesson,Stage} from './learning.mts';

export const shapes=['star','heart','moon'] as const;
export type Shape=typeof shapes[number];
type Counts=[number,number,number];
export type ChanceVisual={kind:'chance';counts:Counts;target:Shape;remove?:Shape};
export function tokens(v:ChanceVisual,removed:boolean){
  return shapes.flatMap((s,i)=>Array<Shape>(v.counts[i]-Number(removed&&s===v.remove)).fill(s));
}
const stages:Stage[]=['Watch','Try together','Try on your own'];
type Task=[counts:Counts,target:Shape,remove?:Shape];
function bag(grade:Lesson['grade'],title:string,description:string,hint:string,transfer:string,tasks:[Task,Task,Task]):Lesson{
  return {id:'chance-'+grade,grade,title,description,competency:description,world:'maths',art:'pouch',version:1,transfer,
    teacher:'All tokens have the same chance. Predict from the whole bag. Each trial puts the drawn token back. In Class 5 one marked token stays out.',
    steps:tasks.map(([counts,target,remove],i)=>{
      const visual:ChanceVisual={kind:'chance',counts,target,remove};
      const pool=tokens(visual,true);
      const total=pool.length;
      const n=pool.filter(s=>s===target).length;
      const other=pool.find(s=>s!==target);
      const question=grade===1?'Will you pick a '+target+'?':
        grade===2?'Compare a '+target+' with a '+other+'. How likely is the '+target+'?':
        grade===3?'How many tokens would give you a '+target+'?':
        (remove?'Set aside one '+remove+'. ':'')+'What fraction of the '+(remove?'remaining ':'')+'tokens show a '+target+'?';
      const correct=grade===1?(n===0?0:n===total?2:1):grade===2?(2*n<total?0:2*n===total?1:2):(grade+i)%3;
      const choices=grade===1?['Never','Maybe','Always']:grade===2?['Less likely','Equally likely','More likely']:
        [-1,1].map(d=>grade===3?String(n+d):(n+d)+'/'+total);
      if(grade>=3)choices.splice(correct,0,grade===3?String(n):n+'/'+total);
      const explanation=grade===1?(n===0?'There is no '+target+' in the bag.':n===total?'Every token shows a '+target+'.':'Some tokens show a '+target+' and others do not.'):
        grade===2?'There are '+n+' '+target+' tokens and '+(total-n)+' '+other+' tokens. '+(n*2===total?'Both pictures are equally likely.':'The picture with more tokens is more likely.'):
        n+' out of '+total+' tokens show a '+target+'.'+(grade>=4?' That is '+n+'/'+total+'.':'');
      return {stage:stages[i],visual,prompt:question,choices,correct,hint,explanation};
    })};
}
export const CHANCE_LESSONS=[
  bag(1,'Maybe or always','Spot what can come out of a bag.',
    'Look at every picture. Can you find the one you need?','Draw a bag where picking a heart is impossible. Tell someone what you put in it.',[
      [[2,1,0],'star'],[[0,0,4],'moon'],[[3,0,2],'heart'],
    ]),
  bag(2,'Which is more likely?','Compare two kinds of tokens.',
    'Line up the tokens in pairs. Is one kind left over?','Draw three moons and five stars. Add moons until each picture is equally likely.',[
      [[4,2,0],'star'],[[0,2,4],'heart'],[[3,0,3],'moon'],
    ]),
  bag(3,'Count the winning tokens','Count all the ways to pick a given picture.',
    'Sort the pictures, then count just the matching row.','Draw eight tokens. Choose a picture that would win on exactly three of them.',[
      [[2,4,1],'heart'],[[1,2,5],'moon'],[[3,3,2],'star'],
    ]),
  bag(4,'Chance as a fraction','Name matching tokens as a share of all tokens.',
    'Count the matching pictures for the top number. Count every token for the bottom number.',
    'Draw two different bags with half stars. Write the matching fraction for each.',[
      [[3,2,1],'star'],[[3,2,3],'heart'],[[1,4,5],'moon'],
    ]),
  bag(5,'One token stays out','Recalculate a chance after removing one token.',
    'Set the named token aside. Check whether it changes the matching count as well as the total.',
    'Draw a bag with ten tokens. Cross one out and explain which chances went up and which went down.',[
      [[4,3,2],'star','star'],[[3,2,3],'moon','heart'],[[2,5,3],'heart','moon'],
    ]),
];
