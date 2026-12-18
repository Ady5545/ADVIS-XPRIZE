import type {Lesson,Stage} from './learning.mts';

export type Peg=[x:number,y:number];
export type PegVisual={kind:'pegs';mode:'sides'|'length'|'corners'|'perimeter'|'area';points:Peg[]};
const stages:Stage[]=['Watch','Try together','Try on your own'];
const rectangle=(w:number,h:number):Peg[]=>[[0,0],[w,0],[w,h],[0,h]];
const notch=(w:number,h:number,x:number,y:number):Peg[]=>[[0,0],[x,0],[x,y],[w,y],[w,h],[0,h]];
export function pegCounts({mode,points}:PegVisual){
  if(mode==='area'){
    // Each row of these L shapes begins at the left edge.
    const [,top,,elbow,base]=points;
    return Array.from({length:base[1]},(_,y)=>y<elbow[1]?top[0]:base[0]);
  }
  if(mode==='length')return Array.from({length:points[1][0]},()=>1);
  return points.map(([x,y],i)=>{
    const [nx,ny]=points[(i+1)%points.length];
    if(mode==='sides')return 1;
    if(mode==='perimeter')return Math.abs(nx-x)+Math.abs(ny-y);
    const [px,py]=points[(i+points.length-1)%points.length];
    return (px-x)*(nx-x)+(py-y)*(ny-y)===0?1:0;
  });
}
function workshop(grade:Lesson['grade'],mode:PegVisual['mode'],title:string,prompt:string,hint:string,transfer:string,shapes:[Peg[],Peg[],Peg[]]):Lesson{
  return {id:'pegs-'+grade,world:'maths',art:'pegboard',title,grade,version:1,
    description:prompt,competency:hint,teacher:'Trace the shape with a finger first. Compare your count with the marks on the board.',transfer,
    steps:shapes.map((points,i)=>{
      const visual:PegVisual={kind:'pegs',mode,points};
      const counts=pegCounts(visual);
      const total=counts.reduce((a,b)=>a+b,0);
      const correct=(grade+i)%3;
      const choices=[String(Math.max(0,total-1)),String(total+1)];
      choices.splice(correct,0,String(total));
      const unit={sides:'sides',length:'unit gaps',corners:'right angles',perimeter:'units around the edge',area:'square units'}[mode];
      return {stage:stages[i],visual,correct,choices,hint,prompt:['','Look again. ','Your turn. '][i]+prompt,
        explanation:mode==='area'||mode==='perimeter'?counts.join(' + ')+' = '+total+' '+unit+'.':
          total===1?'Only one corner fits the square.':'The marked shape has '+total+' '+unit+'.'};
    })};
}
export const PEG_LESSONS=[
  workshop(1,'sides','Trace the rubber band','How many straight sides are there?',
    'Follow the band. Start a new side each time it turns.','Draw a house outline without the door. Trace each straight side once.',[
      [[0,4],[3,0],[6,4]],rectangle(5,3),[[0,2],[3,0],[6,2],[6,4],[0,4]]]),
  workshop(2,'length','Gaps between pegs','How many unit gaps span the top edge?',
    'Count the spaces between pegs. Start at the star.','Draw five dots in a line. Mark each gap between neighbours.',[
      rectangle(3,3),rectangle(6,2),rectangle(4,4)]),
  workshop(3,'corners','Square corner hunt','How many right angles can you find?',
    'A right angle fits a square corner exactly. Check every turn.','Use the corner of a page to check three corners in the room.',[
      rectangle(5,3),[[0,0],[4,0],[0,4]],[[0,0],[3,0],[6,4],[0,4]]]),
  workshop(4,'perimeter','Walk the outline','How long is the whole outline in units?',
    'Count every unit along the band, including the turns into the notch.','Draw a step shape on squared paper. Label its sides and add their lengths.',[
      rectangle(4,3),notch(5,3,2,1),notch(6,4,4,3)]),
  workshop(5,'area','Squares inside the band','How many square units lie inside the band?',
    'Count filled squares in each row. Leave the cut-out corner empty.','Sketch a rectangle of 20 squares. Remove a corner and check the area two ways.',[
      notch(4,3,2,1),notch(6,4,3,2),notch(6,4,2,3)]),
];
