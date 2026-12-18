import type { Lesson, Stage } from './learning.mts';

export type ClockVisual = { kind:'clock'; start:number; duration:number; tick:number };
const stages: Stage[] = ['Watch','Try together','Try on your own'];
export function clockTime(minutes:number) {
  return (Math.floor(minutes / 60) % 12 || 12) + ':' + String(minutes % 60).padStart(2,'0');
}

// Each row gives the event, starting minute, elapsed minutes and answer position.
type Event = [string, number, number, number];
function clockLesson(
  grade:Lesson['grade'], title:string, description:string, tick:number,
  teacher:string, transfer:string, events:[Event,Event,Event],
):Lesson {
  return {
    id:'clock-'+grade, version:1, grade, world:'maths', art:'clock', title, description,
    competency:description, teacher, transfer,
    steps:events.map(([event,start,duration,correct],i)=>{
      const end=start+duration;
      const distance=grade===1 ? duration/60+' hour'+(duration===60?'':'s') : duration+' minutes';
      const choices=[clockTime(end-tick),clockTime(end+tick)];
      choices.splice(correct,0,clockTime(end));
      const hint = [
        'The short hand counts hours. Keep the long hand at 12.',
        'A half turn of the long hand takes half an hour.',
        'Count 15 minutes each time the long hand moves a quarter turn.',
        'Count five minutes from one number to the next. Watch for 12.',
        'Count up to the next hour first. Then add the minutes left.',
      ][grade-1];
      const untilHour=60-start%60;
      const explanation=grade===5
        ? untilHour+' min to '+clockTime(start+untilHour)+', then '+(duration-untilHour)+' more brings us to '+clockTime(end)+'.'
        : 'From '+clockTime(start)+', move ahead '+distance+' to reach '+clockTime(end)+'.';
      return {
        stage:stages[i], prompt:event+' starts at '+clockTime(start)+'. What time is it '+distance+' later?',
        visual:{kind:'clock',start,duration,tick}, choices,correct,hint,explanation,
      };
    }),
  };
}

export const TIME_LESSONS = [
  clockLesson(1,'Hop by an hour','Follow the short hand.',60,
    'Point to the short hand. Move it one number for each hour.',
    'Use your arms as clock hands. Show three o’clock and then one hour later.',
    [['Art',120,60,1],['School',480,60,2],['Playtime',180,120,0]]),
  clockLesson(2,'Half past the hour','Move in half-hour jumps.',30,
    'Trace a half circle from 12 to 6. Notice the short hand between numbers.',
    'Fold a paper clock into halves. Mark where the long hand stops after half an hour.',
    [['Lunch',720,30,0],['Dance',270,30,2],['Reading',540,30,1]]),
  clockLesson(3,'Quarter turns','Count quarter hours.',15,
    'Mark 12, 3, 6 and 9. Count quarter turns around the dial.',
    'Draw a clock and shade the 45 minutes after 3 o’clock.',
    [['Music',240,15,2],['Practice',375,30,0],['A show',510,45,1]]),
  clockLesson(4,'Five-minute trail','Count in fives past 12.',5,
    'Count the spaces between clock numbers. Keep counting through 12.',
    'Choose a start time ending in five. Draw the clock 20 minutes later.',
    [['A race',490,15,1],['A film',575,25,0],['A bus ride',645,35,2]]),
  clockLesson(5,'Across the hour','Split elapsed time at the next hour.',5,
    'Break the interval into minutes before the hour and minutes after it.',
    'Plan a journey that crosses noon. Show both parts on a timeline.',
    [['A trip',700,45,2],['A workshop',585,80,1],['A match',615,95,0]]),
];
