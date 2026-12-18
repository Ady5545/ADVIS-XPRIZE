import type {Lesson,Stage} from './learning.mts';

export type CalendarVisual = {kind:'calendar'; start:string; days:number; weekday:boolean};
const stages:Stage[]=['Watch','Try together','Try on your own'];
export const week=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
export const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export function dateAt(start:string,days:number){
  const date=new Date(start+'T00:00:00Z');
  date.setUTCDate(date.getUTCDate()+days);
  return date;
}
export function dateLabel(date:Date,weekday=false){
  return weekday ? week[(date.getUTCDay()+6)%7] : date.getUTCDate()+' '+months[date.getUTCMonth()];
}

type Trip=[start:string, days:number, prompt:string];
function calendar(grade:Lesson['grade'],title:string,description:string,hint:string,transfer:string,trips:[Trip,Trip,Trip]):Lesson{
  const weekday=grade===1;
  return {id:'calendar-'+grade,world:'maths',art:'calendar',version:1,grade,title,description,competency:description,
    teacher:'Mark the start with a star. Count the jumps together, leaving the starting day at zero.',transfer,
    steps:trips.map(([start,days,prompt],index)=>{
      const target=dateAt(start,days);
      const correct=(index+grade)%3;
      const choices=[-1,1].map(delta=>dateLabel(dateAt(start,days+delta),weekday));
      choices.splice(correct,0,dateLabel(target,weekday));
      const jumps=Math.abs(days);
      const reason=grade===5 ? (dateAt(start,1).getUTCDate()===29?'February has 29 days this year. ':'February has 28 days this year. '):'';
      return {stage:stages[index],prompt,visual:{kind:'calendar',start,days,weekday},choices,correct,hint,
        explanation:reason+jumps+(jumps===1?' jump':' jumps')+(days<0?' back':' forward')+' from '+dateLabel(dateAt(start,0))+' lands on '+dateLabel(target,true)+', '+dateLabel(target)+'.'};
    })};
}

export const CALENDAR_LESSONS=[
  calendar(1,'Yesterday and tomorrow','Find the day before or after today.','The star is today. Move just one box.',
    'Name today. Ask someone to clap once for tomorrow and point back for yesterday.',[
      ['2026-06-01',1,'Today is Monday. Which day comes next?'],
      ['2026-06-05',-1,'Today is Friday. Which day was yesterday?'],
      ['2026-06-07',1,'Today is Sunday. Which day is tomorrow?'],
    ]),
  calendar(2,'Count the sleeps','Count days forward and back.','Count the first hop as one. Start at the star.',
    'Draw seven boxes for a week. Mark a picnic three sleeps after Monday.',[
      ['2026-07-07',2,'The picnic is two sleeps away. What date is it?'],
      ['2026-07-11',3,'Seeds sprout in three days. On what date?'],
      ['2026-07-16',-4,'The show was four days ago. What was the date?'],
    ]),
  calendar(3,'Seven-day jumps','Hop whole weeks and extra days.','One week takes you to the same column in the next row.',
    'On a paper calendar circle two dates exactly two weeks apart.',[
      ['2026-08-04',7,'The library opens again in one week. What date is that?'],
      ['2026-08-23',-14,'Which date was exactly two weeks earlier?'],
      ['2026-08-12',10,'A trip starts in a week and three days. Which date?'],
    ]),
  calendar(4,'Across the month','Cross a month or year boundary.','After the last day of a month comes day one. Watch the month name change.',
    'Make a strip showing the last three days of April and the first three of May.',[
      ['2026-04-29',3,'Which date is three days after 29 April?'],
      ['2026-10-02',-4,'Which date is four days before 2 October?'],
      ['2026-12-28',9,'Camp starts in one week and two days. Which date?'],
    ]),
  calendar(5,'Leap day detectives','Compare February in different years.','Check the year and look for an extra day before March.',
    'Draw the end of February for 2027 and 2028. Show two jumps from the 28th on each strip.',[
      ['2027-02-28',1,'In 2027, which date follows 28 February?'],
      ['2028-02-28',1,'In 2028, which date follows 28 February?'],
      ['2028-02-28',7,'A book is due a week after 28 February 2028. Which date?'],
    ]),
];
