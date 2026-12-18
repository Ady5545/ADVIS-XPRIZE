import type {Lesson,Stage} from './learning.mts';

export type DialVisual={kind:'dials';digits:string;answer:string;task:'next'|'largest'|'smallest'|'even'|'near';target:number};
const stages:Stage[]=['Watch','Try together','Try on your own'];

export function dialNumbers(digits:string):number[]{
  if(digits.length===1)return [Number(digits)];
  return [...digits].flatMap((d,i)=>dialNumbers(digits.slice(0,i)+digits.slice(i+1)).map(n=>Number(d)*10**(digits.length-1)+n));
}

function locks(grade:Lesson['grade'],title:string,task:DialVisual['task'],description:string,hint:string,transfer:string,sets:string[]):Lesson{
  return {id:'dials-'+grade,world:'maths',grade,title,description,competency:description,art:'lockgate',version:1,
    teacher:'Use each digit once. Predict which digit belongs on the left before trying the wheels.',transfer,
    steps:sets.map((digits,i)=>{
      const target=[400,650,820][i];
      const numbers=dialNumbers(digits).sort((a,b)=>a-b);
      const even=numbers.filter(n=>n%2===0);
      const answer=task==='next'?Number(digits)+1:task==='largest'?numbers[numbers.length-1]:
        task==='smallest'?numbers[0]:task==='even'?even[even.length-1]:
        numbers.reduce((a,b)=>Math.abs(a-target)<Math.abs(b-target)?a:b);
      const visual:DialVisual={kind:'dials',digits,task,target,answer:String(answer)};
      const choices=task==='next'?[answer-2,answer+1]:task==='largest'?[numbers[0],Number(digits[0].repeat(2))]:
        numbers.filter(n=>n!==answer).sort((a,b)=>Math.abs(a-answer)-Math.abs(b-answer)).slice(0,2);
      const correct=(grade+i)%3;
      choices.splice(correct,0,answer);
      const rule=task==='next'?'What comes just after '+digits+'?':task==='largest'?'Make the largest two-digit number.':
        task==='smallest'?'Make the smallest three-digit number.':task==='even'?'Make the largest even number.':'Which number is closest to '+target+'?';
      const why=task==='next'?digits+' + 1 = '+answer:task==='near'?answer+' is only '+Math.abs(target-answer)+' away from '+target:
        task==='even'?answer+' ends in an even digit and has the greatest possible value':
        task==='largest'?answer+' has the larger digit in the tens place':answer+' puts the digits in increasing order';
      return {stage:stages[i],visual,hint,prompt:'Lock '+(i+1)+'. '+rule,correct,choices:choices.map(String),explanation:why+'.'};
    })};
}

export const DIAL_LESSONS=[
  locks(1,'One more click','next','Turn a wheel one step forward.','Count on one step from the starting digit.','Make a paper wheel with digits and ask a partner for the next digit.',['2','5','8']),
  locks(2,'Biggest two-digit code','largest','Swap the tens and ones.','Compare the tens first.','Swap two different digit cards. Read the greater number aloud.',['24','39','67']),
  locks(3,'Smallest safe code','smallest','Order three digit cards.','Start with the least digit, then the smaller of the two left.','Use three different nonzero digits to make the least possible code.',['583','742','961']),
  locks(4,'Even number vault','even','Build the largest even code.','Try each even ending. Compare the hundreds you can make.','Arrange 2, 5 and 8 to make two even numbers and compare them.',['628','479','386']),
  locks(5,'Closest code challenge','near','Compare distances from a target.','Try a code below the target and another above. Compare the gaps.','Try all orders of 4, 6 and 9. Mark the nearest to 500 on a number line.',['734','561','287']),
];
