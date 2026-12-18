import type {Lesson,Stage} from './learning.mts';

export type Rides=[wheel:number,boat:number];
export type TicketVisual={
  kind:'tickets'; prices:Rides; goal:Rides;
  wallet?:number; triple?:number; exact?:boolean;
};
export function fare({prices:[wheel,boat],triple}:TicketVisual,[w,b]:Rides){
  const wheels=triple ? Math.floor(w/3)*triple+(w%3)*wheel : w*wheel;
  return wheels+b*boat;
}

const stages:Stage[]=['Watch','Try together','Try on your own'];
type Order=[prices:Rides,goal:Rides,setting?:number];
function booth(grade:Lesson['grade'],title:string,description:string,hint:string,transfer:string,orders:[Order,Order,Order]):Lesson{
  return {id:'tickets-'+grade,grade,world:'maths',art:'ticket',version:1,title,description,competency:description,
    teacher:'Sketch one ticket per ride. Ask for a quick estimate, then compare the bill with the sketch.',transfer,
    steps:orders.map(([prices,goal,setting],i)=>{
      const visual:TicketVisual={kind:'tickets',prices,goal,
        wallet:grade===2?setting:undefined,triple:grade===4?setting:undefined,exact:grade===5};
      const [w,b]=goal;
      const cost=fare(visual,goal);
      const target=visual.exact?w:visual.wallet?visual.wallet-cost:cost;
      const correct=(grade+i)%3;
      const choices=[target-1,target+1,target];
      [choices[correct],choices[2]]=[choices[2],choices[correct]];
      const names=[w && w+' wheel',b && b+' boat'].filter(Boolean).join(' and ');
      const bill=visual.triple ? [visual.triple,(w-3)*prices[0],b*prices[1]].filter(Boolean).join(' + ')
        : grade===1 ? w+' + '+b : [w && w+' × '+prices[0],b && b+' × '+prices[1]].filter(Boolean).join(' + ');
      return {stage:stages[i],visual,hint,correct,choices:choices.map(String),
        prompt:visual.exact?'Buy '+(w+b)+' rides for exactly '+cost+' stars. How many wheel rides?'
          :'Buy '+names+'. '+(visual.wallet?'How many stars are left?':'How many stars do you pay?'),
        explanation:visual.wallet?'The rides cost '+cost+' stars. '+visual.wallet+' − '+cost+' = '+target+'.'
          :(visual.exact?names+' rides fit. ':'')+bill+' = '+cost+' stars.'};
    })};
}

export const TICKET_LESSONS=[
  booth(1,'Fairground stars','Count one star for every ride.',
    'Put one ticket under each ride as you count.','Draw a ticket for each of two boat trips and three wheel rides. Count them all.',[
      [[1,1],[1,2]],[[1,1],[3,1]],[[1,1],[2,4]]]),
  booth(2,'My ride budget','Subtract the cost from your star purse.',
    'Add the fares first. Cross that many stars out of your purse.','Use ten paper stars. Buy two pretend rides and count what you keep.',[
      [[3,2],[1,1],8],[[4,2],[1,2],10],[[5,3],[2,1],18]]),
  booth(3,'Group ride tickets','Find the fare for equal groups of riders.',
    'Count in jumps of the price of one ticket.','Draw four boats of three passengers. Count the passengers in jumps of three.',[
      [[4,3],[3,0]],[[5,6],[0,4]],[[3,5],[4,2]]]),
  booth(4,'Three-ride deals','Use a bundle price for every three wheel rides.',
    'Circle three wheel tickets together. Price the rest one at a time.','Make a sign for a three-ride deal. Work out the cost of five rides.',[
      [[5,3],[3,1],12],[[6,4],[4,1],15],[[7,5],[5,2],18]]),
  booth(5,'Exact fare puzzle','Match both a ride count and a total fare.',
    'Start with all boat rides. Swap one for a wheel ride and check the difference.','Invent two unequal ticket prices. Give a friend a ride count and a bill to decode.',[
      [[5,2],[2,2]],[[7,3],[3,2]],[[8,5],[4,2]]]),
];
