import type {Lesson,Stage} from './learning.mts';

export type PlotVisual={
  kind:'plots';
  task:'fill'|'rows'|'area'|'fence'|'pond';
  width:number;
  height:number;
  planted:number;
  pondWidth:number;
  pondHeight:number;
};

export function plotSize(v:PlotVisual){
  return v.width*v.height-v.pondWidth*v.pondHeight;
}
export function plotGoal(v:PlotVisual){
  return v.task==='fence'?2*(v.width+v.height):plotSize(v)-v.planted;
}
const stages:Stage[]=['Watch','Try together','Try on your own'];
type Plot=[prompt:string,width:number,height:number,planted?:number,pondWidth?:number,pondHeight?:number];

function garden(grade:Lesson['grade'],title:string,task:PlotVisual['task'],description:string,hint:string,transfer:string,plots:[Plot,Plot,Plot]):Lesson{
  return {id:'plots-'+grade,grade,title,world:'maths',version:1,art:'planter',description,competency:description,
    teacher:'Point to the first space or edge. Ask children what counts as one unit before they predict the total.',
    transfer,steps:plots.map(([prompt,width,height,planted=0,pondWidth=0,pondHeight=0],i)=>{
      const visual:PlotVisual={kind:'plots',task,width,height,planted,pondWidth,pondHeight};
      const answer=plotGoal(visual);
      const correct=(grade+2*i)%3;
      const alternatives=task==='fence'?[width+height,width*height]:task==='pond'?[width*height,answer-1]:[answer-1,answer+1];
      alternatives.splice(correct,0,answer);
      const explanation=task==='fill'?planted+(planted===1?' flower is':' flowers are')+' already there. Plant '+answer+' more to fill all '+width*height+' spots.':
        task==='fence'?'Walk all four sides. '+width+' + '+height+' + '+width+' + '+height+' = '+answer+' fence pieces.':
        task==='pond'?'The whole plot has '+width*height+' squares. Take away '+pondWidth*pondHeight+' pond squares to get '+answer+' planting squares.':
        task==='rows'?Array(height).fill(width).join(' + ')+' = '+answer+'. Each row has the same number of flowers.':
        height+' rows × '+width+' flowers in each row = '+answer+' flowers.';
      return {stage:stages[i],visual,prompt,choices:alternatives.map(String),correct,hint,explanation};
    })};
}

export const PLOT_LESSONS=[
  garden(1,'Fill the flower bed','fill','Count the empty spaces in a flower bed.',
    'Touch each empty spot once. Skip the flowers already there.',
    'Draw five pots and put a flower in two. Ask a partner to fill the rest.',[
      ['How many empty spots need flowers?',4,1,1],
      ['Two flowers are growing. How many more will fit?',3,2,2],
      ['Plant one flower in each empty spot. How many will you add?',4,2,3],
    ]),
  garden(2,'Plant in rows','rows','Add equal groups by planting one row at a time.',
    'Fill one row. Count on by that same amount for the next row.',
    'Draw three rows of four petals. Write an addition to match.',[
      ['Plant two rows of three. How many flowers altogether?',3,2],
      ['Four rows need two flowers each. How many flowers?',2,4],
      ['Fill three rows of four. How many flowers will grow?',4,3],
    ]),
  garden(3,'Multiply the blooms','area','Multiply the number of rows by the flowers per row.',
    'Count rows from top to bottom. Count flowers across one row.',
    'Draw a 3 by 5 flower bed. Turn the paper sideways and write both multiplication facts.',[
      ['Four rows of three flowers. What is the total?',3,4],
      ['Plant five flowers in each of three rows. How many in all?',5,3],
      ['Six flowers fit across. How many fill four rows?',6,4],
    ]),
  garden(4,'Fence the garden','fence','Measure the perimeter in single edge pieces.',
    'Trace the outside edge. Include the two short sides and the two long sides.',
    'Draw two rectangles with the same perimeter but different areas. Count their squares.',[
      ['How many pieces go all the way around this 4 by 3 bed?',4,3],
      ['Fence a 5 by 2 bed. How many unit edges are on the outside?',5,2],
      ['Each edge piece is 1 metre. How many metres fence this 6 by 4 bed?',6,4],
    ]),
  garden(5,'Gardens with ponds','pond','Subtract a rectangular pond from the area of a garden.',
    'Find the whole rectangle first. Count the water squares separately.',
    'Draw a 6 by 5 garden. Mark two different rectangular ponds on separate copies. Leave 24 planting squares in each.',[
      ['A 2 by 2 pond sits in a 5 by 3 plot. How many squares can grow flowers?',5,3,0,2,2],
      ['A 3 by 2 pond takes one corner. How many soil squares remain?',6,4,0,3,2],
      ['Each square is 1 m². How many square metres are outside the pond in this plot?',7,4,0,2,3],
    ]),
];
