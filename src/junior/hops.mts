import type { Lesson, Stage } from './learning.mts';

export type HopVisual = {
  kind:'hops';
  labels:string[];
  start:number;
  hops:number;
};

// All movement uses integer pad indices, including the tenths line.
const multiples=(step:number)=>Array.from({length:7},(_,i)=>String(i*step));
const parts=(n:number)=>Array.from({length:n+1},(_,i)=>i===0?'0':i===n?'1':i+'/'+n);
const tenths=(first:number)=>Array.from({length:7},(_,i)=>((first+i)/10).toFixed(1));
const stages:Stage[]=['Watch','Try together','Try on your own'];
type Trip=[labels:string[],start:number,hops:number,choices:number[],prompt:string,hint:string];

function pond(grade:Lesson['grade'],title:string,description:string,teacher:string,transfer:string,trips:[Trip,Trip,Trip]):Lesson{
  return {
    id:'hops-'+grade,version:1,world:'maths',grade,art:'frog',title,description,teacher,transfer,
    competency:description,
    steps:trips.map(([labels,start,hops,indices,prompt,hint],i)=>{
      const landing=start+hops;
      const route=Array.from({length:Math.abs(hops)+1},(_,j)=>labels[start+j*Math.sign(hops)]);
      return {
        stage:stages[i],prompt,hint,
        visual:{kind:'hops',labels,start,hops},
        choices:indices.map(index=>labels[index]),correct:indices.indexOf(landing),
        explanation:'The frog hops '+(hops>0?'right':'left')+' from '+labels[start]+' to '+labels[landing]+'. '+(hops>0?route.join(' → '):route.reverse().join(' ← ')),
      };
    }),
  };
}

export const HOP_LESSONS=[
  pond(1,'Frog hops','Count forward and back one pad at a time.',
    'Point to the start. Say one number each time the frog lands.',
    'Draw pads numbered 0 to 6. Start a finger on 2 and take three hops to the right.',[
      [multiples(1),1,2,[2,3,4],'Start at 1. Hop right twice. Where are you?','Count each hop after leaving the first pad.'],
      [multiples(1),5,-2,[3,4,6],'Hop left twice from 5. Where do you land?','The numbers get smaller to the left.'],
      [multiples(1),2,3,[4,6,5],'Start at 2. Hop right three times. Where do you land?','Say a new number each time you land.'],
    ]),
  pond(2,'Skip across the pond','Skip count in twos, fives and tens.',
    'Read two neighbours to find how much a hop is worth. Compare the three ponds.',
    'Write a line counting in fives from 0 to 30. Ask a partner to hop back two spaces from 25.',[
      [multiples(2),0,3,[3,2,4],'Hop right from 0 three times in twos. Where do you land?','Each pad adds a pair.'],
      [multiples(5),1,3,[3,5,4],'Start at 5. Take three hops of 5 to the right. Where are you?','Read each landing aloud in fives.'],
      [multiples(10),6,-2,[5,4,3],'Hop left twice from 60 in tens. What number do you reach?','Take away one ten per hop.'],
    ]),
  pond(3,'Equal jumps','Connect equal jumps to multiplication and division.',
    'Ask what the size of one jump tells us and what the number of jumps tells us.',
    'Draw four jumps of six. Write the multiplication and then trace the jumps backwards.',[
      [multiples(3),0,4,[3,5,4],'Four jumps of 3 from zero. What is 4 × 3?','Add a group of three on each hop to the right.'],
      [multiples(4),0,5,[5,4,6],'Five groups of 4. What is 5 × 4?','Use one hop for each group.'],
      [multiples(6),0,3,[2,3,4],'A 30-unit trail has five equal jumps. Where does jump three end?','Find 30 on the line. Each gap is one fifth of that distance.'],
    ]),
  pond(4,'Fraction pond','Read equal parts of the distance from zero to one.',
    'Count gaps between the endpoints to name each fractional step.',
    'Fold a paper strip into four equal parts. Mark zero, one and the three stops between.',[
      [parts(4),0,3,[2,3,4],'Hop right three quarters from 0. Where do you land?','Each gap is one quarter of the whole line.'],
      [parts(6),1,3,[3,5,4],'Start at 1/6. Add three sixths. Where are you?','Count three gaps to the right. Keep the same denominator.'],
      [parts(8),8,-3,[5,6,3],'Hop left three eighths from 1. What fraction remains?','One whole is eight eighths. Move back one eighth at a time.'],
    ]),
  pond(5,'Tenths across one','Add and subtract tenths across whole numbers.',
    'Pause at 1.0 or 2.0 and ask how many tenths remain in the journey.',
    'Draw a number line from 1.7 to 2.3. Show two different journeys ending at 2.1.',[
      [tenths(6),2,3,[5,4,3],'Start at 0.8. Add 0.3. Where do you land?','Every hop is a tenth. Keep going after the whole number.'],
      [tenths(7),6,-4,[3,2,1],'What is 1.3 minus 0.4?','Move left four gaps, even when you reach 1.0.'],
      [tenths(17),1,5,[4,5,6],'Start at 1.8. Where will five tenths more take you?','First reach 2.0, then use the remaining hops.'],
    ]),
];
