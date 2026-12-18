import type {Lesson,Stage} from './learning.mts';

export type PyramidVisual={kind:'pyramids';flag:number;base:number[];gap:number;tiles:number[]};
export function pyramidRows(base:number[]){
  const rows=[base];
  while(base.length>1){
    base=base.slice(1).map((n,i)=>n+base[i]);
    rows.push(base);
  }
  return rows;
}
const stages:Stage[]=['Watch','Try together','Try on your own'];
function tower(grade:Lesson['grade'],title:string,description:string,hint:string,transfer:string,bases:number[][]):Lesson{
  return {id:'pyramids-'+grade,world:'maths',art:'cubes',version:1,grade,title,description,competency:description,transfer,
    teacher:'Point to a brick and its two neighbours below. Try a tile. Ask what must add up before checking the answer.',
    steps:bases.map((base,i)=>{
      const rows=pyramidRows(base);
      const gap=grade<=2?rows.flat().length-1:grade===3?i%2:grade===4?base.length+i%2:1+i%2;
      const answer=rows.flat()[gap];
      const correct=(grade+i)%3;
      const tiles=[answer-1,answer+2];
      tiles.splice(correct,0,answer);
      const visual:PyramidVisual={kind:'pyramids',flag:i,base,tiles,gap};
      const explanation=rows.slice(0,-1).map((row,r)=>row.slice(1).map((n,j)=>row[j]+' + '+n+' = '+rows[r+1][j]).join(', ')).join('. ')+'.';
      return {stage:stages[i],visual,choices:tiles.map(String),correct,hint,explanation,
        prompt:['Red','Blue','Gold'][i]+' flag. '+(grade<=2?'Add the two bricks below. What goes on top?':'Each brick adds the two below. What fits the gap?')};
    })};
}
export const PYRAMID_LESSONS=[
  tower(1,'Two bricks make one','Add two small groups.','Count all the dots in the bottom bricks.','Draw two bricks with dots. Draw the matching total on top.',[[1,2],[3,2],[4,4]]),
  tower(2,'Top brick totals','Add two numbers across ten.','Start at the bigger number and count on.','Build a paper tower with a top brick of fifteen. Find two different bases.',[[7,6],[9,8],[14,9]]),
  tower(3,'Missing base brick','Work backwards from a sum.','Take the known bottom number away from the top.','Write two numbers with a sum of thirty. Cover one and ask a partner to find it.',[[11,7],[16,9],[24,18]]),
  tower(4,'Repair the middle row','Use a missing sum in two rows.','Add the pair below the gap. Check the row above it too.','Build a pyramid from three prices. Hide a middle sum and check it two ways.',[[12,9,16],[18,15,22],[26,24,19]]),
  tower(5,'Double-check the base','Use both sums above a missing brick.','Subtract each neighbour from the sum above it. Do both checks agree?','Start a four-brick base with 11, 22, 33 and 44. Build up, then cover one inner base brick.',[[11,14,16,13],[21,17,19,23],[34,27,18,25]]),
];
