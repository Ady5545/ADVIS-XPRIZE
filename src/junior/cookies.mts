import type {Lesson,Stage} from './learning.mts';

export type CookieVisual={
  kind:'cookies'; task:'count'|'pairs'|'product'|'divide'|'left';
  total:number; width:number;
};
const stages:Stage[]=['Watch','Try together','Try on your own'];

function bakery(grade:Lesson['grade'],title:string,task:CookieVisual['task'],description:string,hint:string,
  transfer:string,trays:[number,number][]):Lesson{
  return {id:'cookies-'+grade,world:'maths',grade,title,art:'cookie',version:1,description,competency:description,
    transfer,teacher:'Point to each full row. Ask what stays the same if the biscuits are put back and packed again.',
    steps:trays.map(([total,width],i)=>{
      const visual:CookieVisual={kind:'cookies',task,total,width};
      const rows=Math.floor(total/width),left=total%width;
      const question=task==='count'?'How many biscuits can you count?':
        task==='pairs'?'How many pairs can you make?':
        task==='product'?rows+' rows of '+width+'. How many biscuits altogether?':
        task==='divide'?total+' biscuits, '+width+' in each row. How many full rows?':
        'Pack '+total+' biscuits in rows of '+width+'. How many are left over?';
      const answer=task==='left'?left:task==='divide'||task==='pairs'?rows:total;
      const choices=[answer-1,answer+1];
      const correct=(grade+2*i)%3;
      choices.splice(correct,0,answer);
      const explanation=task==='count'?'Count each biscuit once. There are '+total+'.':
        task==='pairs'?rows+' pairs make '+total+' biscuits.':
        task==='product'?rows+' × '+width+' = '+total+'.':
        task==='divide'?total+' ÷ '+width+' = '+rows+' full rows.':
        rows+' × '+width+' + '+left+' = '+total+'. The last '+left+' cannot fill another row.';
      return {stage:stages[i],visual,choices:choices.map(String),correct,explanation,hint,
        prompt:['Tray A. ','Tray B. ','Tray C. '][i]+question};
    })};
}

export const COOKIE_LESSONS=[
  bakery(1,'Biscuit counting tray','count','Move one biscuit at a time.',
    'Touch one biscuit for each number you say.','Draw a tray of biscuits and tick each one as you count.',[[3,3],[5,5],[8,4]]),
  bakery(2,'Pack in pairs','pairs','Put two biscuits in each row.',
    'Count the full rows, one pair at a time.','Match six socks into pairs. Draw a ring round each pair.',[[4,2],[8,2],[10,2]]),
  bakery(3,'Rows in the bakery','product','Build equal rows and find the total.',
    'Add the same number once for each row.','Draw four rows of three buttons. Turn the paper and count again.',[[9,3],[12,4],[20,5]]),
  bakery(4,'Fill the biscuit boxes','divide','Divide biscuits into rows of a fixed size.',
    'Pack a full row at a time until the tray is empty.','Group twenty paper circles in fours. Label each group as a box.',[[12,3],[15,5],[24,4]]),
  bakery(5,'Bakery leftovers','left','Separate full rows from the remainder.',
    'Stop when there are too few biscuits to fill a new row.','Pack seventeen paper stars into groups of five. Explain why the extras cannot fill a group.',[[14,4],[21,5],[27,6]]),
];
