import type { Lesson, Stage } from './learning.mts';

export const crops=['Apples','Carrots','Pears'];
const harvests=['Apples · AM','Apples · PM','Pears · AM','Pears · PM'];
type Task='read'|'most'|'least'|'gap'|'sum';
export type ChartVisual={
  kind:'charts'; style:'pictures'|'bars'; labels:string[]; counts:number[];
  unit:number; evidence:number[]; task:Task;
};
type Round=[counts:number[],unit:number,task:Task,rows:number[],prompt:string,choices:string[]];
const stages:Stage[]=['Watch','Try together','Try on your own'];
const hints={
  read:'Find the named row. Count its pictures and check what one picture stands for.',
  most:'Compare where the rows end. Look for the one that reaches furthest.',
  least:'Match one picture in each row until one row runs out.',
  gap:'Line up the guide with the shorter bar. Count the extra steps to the longer one and check the scale.',
  sum:'Read both bar ends using the scale. Add the two amounts.',
};

function chart(grade:Lesson['grade'],title:string,description:string,teacher:string,transfer:string,
  rounds:[Round,Round,Round]):Lesson {
  return {
    id:'charts-'+grade,version:1,world:'maths',grade,art:'chart',title,description,teacher,transfer,
    competency:description,
    steps:rounds.map(([counts,unit,task,rows,prompt,choices],i)=>{
      const labels=grade===5?harvests:crops;
      const extreme=task==='most'?Math.max(...counts):Math.min(...counts);
      const evidence=task==='most'||task==='least'?[counts.indexOf(extreme)]:rows;
      const visual:ChartVisual={kind:'charts',style:grade<4?'pictures':'bars',counts,labels,unit,evidence,task};
      const [a,b]=evidence.map(index=>counts[index]*unit);
      const answer=task==='read'?String(a):task==='gap'?String(a-b):task==='sum'?String(a+b):labels[evidence[0]];
      const explanation=task==='read'
        ? unit===1?'Count one for each picture. There are '+answer+' '+labels[rows[0]].toLowerCase()+'.'
          : labels[rows[0]]+' have '+counts[rows[0]]+' pictures. '+counts[rows[0]]+' × '+unit+' = '+answer+'.'
        :task==='most'||task==='least'
          ? answer+' have the '+(task==='most'?'longest':'shortest')+' row with '+extreme+' pictures.'
          : labels[rows[0]]+' and '+labels[rows[1]]+' give '+a+(task==='gap'?' − ':' + ')+b+' = '+answer+'.';
      return {stage:stages[i],visual,prompt,choices,correct:choices.indexOf(answer),explanation,hint:grade===1?'Move the line one picture at a time. Stop at the end of the row.':hints[task]};
    }),
  };
}

export const CHART_LESSONS=[
  chart(1,'Count the harvest','Count one picture for each fruit or vegetable.',
    'Point to one row and move the guide one picture at a time.',
    'Draw apples and pears in separate rows. Ask a friend to count one row.',[
      [[3,2,4],1,'read',[0],'How many apples are there?',['2','3','4']],
      [[2,5,3],1,'read',[1],'How many carrots can you count?',['5','3','4']],
      [[4,3,2],1,'read',[2],'How many pears do you see?',['3','4','2']],
    ]),
  chart(2,'Compare garden rows','Find the most or the fewest in a picture chart.',
    'Align the first pictures. Ask what a longer row means when one picture counts as one.',
    'Line up three kinds of stationery. Tell someone which kind has the fewest items.',[
      [[2,3,5],1,'most',[],'Which crop has the most?',[...crops]],
      [[2,4,3],1,'least',[],'Which crop has the fewest?',[...crops]],
      [[4,6,5],1,'most',[],'Which crop has the longest row?',[...crops]],
    ]),
  chart(3,'Picture chart keys','Use a key to count in twos, fives and tens.',
    'Read the key together before each question. Ask what changes when a picture stands for more.',
    'Draw a picture chart for twelve pencils with each picture standing for two pencils.',[
      [[4,3,5],2,'read',[0],'Each picture stands for 2. How many apples?',['8','4','6']],
      [[2,5,3],5,'read',[2],'Each picture stands for 5. How many pears?',['3','10','15']],
      [[3,4,6],10,'read',[1],'Each picture stands for 10. How many carrots?',['4','40','60']],
    ]),
  chart(4,'Read the bar gap','Use the scale to compare two bar lengths.',
    'Ask learners to locate both ends and count the intervals between them before subtracting.',
    'Draw two bars for eight and fourteen seeds using two seeds per square. Explain the gap.',[
      [[5,2,4],2,'gap',[0,1],'How many more apples than carrots?',['3','6','10']],
      [[2,3,5],5,'gap',[2,0],'How many more pears than apples?',['2','25','15']],
      [[4,6,3],10,'gap',[1,0],'How many fewer apples than carrots?',['20','2','40']],
    ]),
  chart(5,'Two harvests','Combine and compare morning and afternoon data.',
    'AM means morning and PM means afternoon. Identify the two relevant bars before choosing an operation.',
    'Chart two days of reading time, split into morning and afternoon. Compare the daily totals.',[
      [[3,5,2,4],5,'sum',[0,1],'How many apples were picked all day?',['25','30','40']],
      [[4,2,3,6],10,'gap',[3,2],'How many more pears in the afternoon (PM) than the morning (AM)?',['30','3','90']],
      [[2,4,5,3],5,'sum',[0,2],'How many apples and pears were picked in the morning (AM) altogether?',['30','35','40']],
    ]),
];
