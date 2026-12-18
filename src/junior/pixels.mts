import type { Lesson, Stage } from './learning.mts';

type Move='Copy'|'Swap filled and empty'|'Mirror left to right'|'Mirror top to bottom'|'Slide right'|'Slide down'|'Slide left'|'Turn clockwise'|'Turn anticlockwise'|'Half turn';
export type PixelVisual={kind:'pixels';move:Move;source:string[];row:number};
const stages:Stage[]=['Watch','Try together','Try on your own'];

// Read each destination cell from its corresponding source position.
export function pixelGoal({source,move}:PixelVisual):string[]{
  const end=source.length-1;
  return source.map((line,r)=>[...line].map((bit,c)=>{
    switch(move){
      case 'Copy':return bit;
      case 'Swap filled and empty':return bit==='1'?'0':'1';
      case 'Mirror left to right':return line[end-c];
      case 'Mirror top to bottom':return source[end-r][c];
      case 'Slide right':return line[c-1]??'0';
      case 'Slide left':return line[c+1]??'0';
      case 'Slide down':return source[r-1]?.[c]??'0';
      case 'Turn clockwise':return source[end-c][r];
      case 'Turn anticlockwise':return source[c][end-r];
      case 'Half turn':return source[end-r][end-c];
    }
  }).join(''));
}

type Design=[move:Move,source:string[],row:number];
function studio(grade:Lesson['grade'],title:string,description:string,hint:string,transfer:string,
  designs:[Design,Design,Design]):Lesson{
  return {
    id:'pixels-'+grade,version:1,world:'creative',art:'pixels',grade,title,description,competency:description,
    teacher:'Trace the first tile with a finger. Ask which other tiles must move and which can stay still.',
    transfer,
    steps:designs.map(([move,source,row],i)=>{
      const visual:PixelVisual={kind:'pixels',source,move,row};
      const result=pixelGoal(visual)[row];
      const count=[...result].filter(bit=>bit==='1').length;
      const correct=(grade+i)%3;
      const other=[count-1,count+1,count-2,count+2].filter(n=>n>=0&&n<=source.length).slice(0,2);
      other.splice(correct,0,count);
      const instruction=move.startsWith('Slide')?move+' one square':move.startsWith('Turn')?move+' a quarter turn':move;
      return {stage:stages[i],visual,hint,choices:other.map(String),correct,
        prompt:instruction+'. How many filled tiles in row '+(row+1)+'?',
        explanation:'Read row '+(row+1)+' from the left. '+[...result].map(bit=>bit==='1'?'filled':'empty').join(', ')+'. Total filled = '+count+'.'};
    }),
  };
}

export const PIXEL_LESSONS=[
  studio(1,'Copy the tiles','Copy a small picture one row at a time.',
    'Start at the top. Tap a square to fill it. Tap again to erase it.',
    'Draw a tiny picture on nine squares. Ask a friend to copy it.',[
      ['Copy',['010','111','010'],0],['Copy',['101','111','010'],1],['Copy',['010','010','101'],2],
    ]),
  studio(2,'Make a negative','Switch the filled and empty parts of a picture.',
    'Leave the filled tiles blank. Paint only the gaps.',
    'Draw a checkerboard and its opposite. Compare the corners.',[
      ['Swap filled and empty',['100','110','111'],0],['Swap filled and empty',['111','101','111'],1],['Swap filled and empty',['010','101','000'],2],
    ]),
  studio(3,'Mirror mosaics','Reflect tiles across a vertical or horizontal line.',
    'For a sideways flip, swap the left and right edges. For a top to bottom flip, swap the first and last rows.',
    'Fold squared paper along the middle and draw matching shapes on opposite sides.',[
      ['Mirror left to right',['1000','1100','1110','1000'],1],
      ['Mirror top to bottom',['1111','0110','0010','0010'],0],
      ['Mirror top to bottom',['0010','0111','0010','0010'],2],
    ]),
  studio(4,'Sliding stamps','Slide a whole shape one square without turning it.',
    'Move every tile the same way. Leave the edge you moved away from empty.',
    'Draw a stamp on a grid and copy it exactly two squares lower.',[
      ['Slide right',['0100','1110','0100','0100'],1],
      ['Slide down',['1110','0100','0100','0000'],0],
      ['Slide left',['0010','0111','0010','0010'],3],
    ]),
  studio(5,'Turn the tile art','Rotate a square design around its centre.',
    'Track the top left corner first. It moves to the top right on a clockwise quarter turn.',
    'Draw a letter L on a square card. Predict the new corners before turning the card twice.',[
      ['Turn clockwise',['1000','1000','1000','1110'],0],
      ['Turn anticlockwise',['1110','0100','0100','0100'],2],
      ['Half turn',['1000','1100','0111','0001'],1],
    ]),
];
