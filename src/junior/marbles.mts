import type {Lesson,Stage} from './learning.mts';

type Rule=['+'|'−'|'×',number];
export type MarbleVisual={kind:'marbles';input:number;rules:Rule[];missing:boolean};
export const ruleName=([sign,n]:Rule)=>sign+' '+n;
export function runMarbles(count:number,[sign,n]:Rule){
  return sign==='+'?count+n:sign==='−'?count-n:count*n;
}
export function marbleTrail(v:MarbleVisual,input:number){
  const trail=[input];
  for(const rule of v.rules)trail.push(runMarbles(trail[trail.length-1],rule));
  return trail;
}

export function marbleLoads({input,rules}:MarbleVisual){
  const first=input-(rules.length===2?2:input%3);
  return [first,first+1,first+2];
}

type Batch=[input:number,first:Rule,second?:Rule];
const stages:Stage[]=['Watch','Try together','Try on your own'];
function machine(grade:Lesson['grade'],title:string,description:string,hint:string,transfer:string,batches:[Batch,Batch,Batch]):Lesson{
  return {id:'marbles-'+grade,art:'dispenser',grade,title,version:1,world:'maths',description,competency:description,
    teacher:'Ask for a prediction at each wheel. For a missing start, work backwards from the target and check by running the machine.',transfer,
    steps:batches.map(([input,first,second],i)=>{
      const missing=grade===4||(grade===5&&i===2);
      const visual:MarbleVisual={kind:'marbles',input,rules:second?[first,second]:[first],missing};
      const trail=marbleTrail(visual,input);
      const end=trail[trail.length-1];
      const answer=missing?input:end;
      const correct=(i+2*grade)%3;
      const choices=missing?marbleLoads(visual).filter(n=>n!==answer).map(String):[String(answer-1),String(answer+1)];
      choices.splice(correct,0,String(answer));
      const explanation=visual.rules.map((r,j)=>trail[j]+' '+ruleName(r)+' = '+trail[j+1]+'.').join(' ');
      return {stage:stages[i],visual,hint,choices,correct,explanation,
        prompt:missing?'Finish with '+end+' marbles. How many do you load?':
          ['How many marbles come out?','How many will reach the end?','What is the final marble count?'][i]};
    })};
}

export const MARBLE_LESSONS=[
  machine(1,'One more marble','Add or take away one marble.',
    'Count the dots in the first tray. Look for a plus or minus sign.',
    'Show a partner four buttons. Take one away, then ask them to put one back.',[
      [2,['+',1]],[5,['−',1]],[6,['+',1]]]),
  machine(2,'Marble jumps','Make jumps of two, five and ten.',
    'Start with the first tray. Count on for plus and back for minus.',
    'Draw a tray with eight dots. Add five dots and circle the ones you added.',[
      [6,['+',2]],[14,['−',5]],[7,['+',10]]]),
  machine(3,'Marble multiplier','Make equal copies of the starting group.',
    'The number after × tells you how many groups to count.',
    'Sketch three bags with four beads in each. Count by fours.',[
      [4,['×',2]],[5,['×',3]],[6,['×',4]]]),
  machine(4,'Mystery marble input','Recover a missing starting number.',
    'Undo a plus with minus, a minus with plus, or a multiplication with equal groups.',
    'Hide some dots under paper. Say how many you added and how many there are now. Ask a friend how many you hid.',[
      [5,['+',7]],[9,['−',4]],[6,['×',3]]]),
  machine(5,'Twin marble machines','Follow two wheels in order and reverse a pair of rules.',
    'Go left to right. To find a hidden start, undo the right wheel first.',
    'Write a two-step number puzzle. Swap with a partner and check by reversing both steps.',[
      [4,['+',3],['×',2]],[7,['×',3],['−',6]],[5,['×',4],['+',3]]]),
];
