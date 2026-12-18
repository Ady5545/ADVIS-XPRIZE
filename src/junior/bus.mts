import type {Lesson,Stage} from './learning.mts';

export type BusVisual={
  kind:'bus';start:number;changes:number[];seats:number;
  task:'riders'|'empty'|'missing'|'peak';loads:number[];
};
export function busCounts(v:BusVisual,load=v.changes[0]){
  const counts=[v.start];
  v.changes.forEach((delta,i)=>counts.push(counts[i]+(v.task==='missing'&&!i?load:delta)));
  return counts;
}
const stages:Stage[]=['Watch','Try together','Try on your own'];
type Route=[start:number,changes:number[],seats:number];
function route(grade:Lesson['grade'],title:string,task:BusVisual['task'],description:string,hint:string,transfer:string,routes:[Route,Route,Route]):Lesson{
  return {id:'bus-'+grade,grade,title,world:'maths',version:1,art:'bus',description,competency:description,transfer,
    teacher:'Count the passengers before moving to a stop. Ask how each group changes the number on board.',
    steps:routes.map(([start,changes,seats],i)=>{
      const correct=(i+grade)%3;
      const visual:BusVisual={kind:'bus',start,changes,seats,task,loads:[]};
      const counts=busCounts(visual);
      const end=counts[counts.length-1];
      const peak=Math.max(...counts);
      const answer=task==='peak'?peak:task==='missing'?changes[0]:task==='empty'?seats-end:end;
      const options=[answer-2,answer+1];
      options.splice(correct,0,answer);
      if(task==='missing')visual.loads=options;
      const question=task==='peak'?'What is the most riders on board at one time?':
        task==='missing'?'Finish with '+end+' riders. How many get on at A?':
        task==='empty'?'How many seats are free at the end?':'How many riders are on the bus at the end?';
      const sum=start+changes.map(n=>n<0?' − '+Math.abs(n):' + '+n).join('')+' = '+end+'.';
      return {stage:stages[i],visual,hint,correct,choices:options.map(String),
        prompt:['First trip. ','Next trip. ','Last trip. '][i]+question,
        explanation:task==='peak'?'The counts are '+counts.join(', ')+'. The largest is '+peak+'.':
          task==='empty'?sum+' Free seats = '+seats+' − '+end+' = '+answer+'.':sum};
    })};
}

export const BUS_LESSONS=[
  route(1,'Hop on the bus','riders','Count the new passengers as they climb aboard.',
    'Start with the faces in the windows. Count on as friends get in.',
    'Draw a bus with two riders. Add three friends and count everyone.',[
      [2,[1],6],[3,[2],6],[4,[3],8]]),
  route(2,'On and off at stops','riders','Add riders who board and subtract those who leave.',
    'A plus means friends get on. A minus means friends get off.',
    'Use buttons as passengers. Start with six, let two off and add three.',[
      [4,[3,-2],8],[7,[-4,5],10],[8,[-2,4,-3],12]]),
  route(3,'Find the free seats','empty','Compare passengers with the number of seats.',
    'Finish the route first. Count the empty windows or subtract the riders from the seats.',
    'Draw two rows of six seats. Cross out the nine that are taken. Count the rest.',[
      [5,[4,-1],12],[9,[-3,5],16],[12,[-5,4,3],20]]),
  route(4,'Mystery bus stop','missing','Work backwards to find a missing group.',
    'Undo the last stop first. Add back riders who left and take away riders who joined.',
    'Make up a ride with a secret first stop. Give a friend the starting and finishing counts and the other stops.',[
      [6,[4,-3],12],[8,[6,-4,2],16],[5,[7,3,-6],20]]),
  route(5,'Busiest point on the route','peak','Track the highest passenger count across several stops.',
    'Include the starting count. Compare each new total with the highest count so far.',
    'Draw a line graph of passenger counts from an imaginary bus route. Mark the busiest point.',[
      [6,[7,-3,2],16],[15,[-6,4,-2],18],[9,[5,-6,8,-3],20]]),
];
