import type { Lesson, Stage } from './learning.mts';

export const pitchNames=['C','D','E','F','G'] as const;
export type MelodyVisual={
  kind:'melody';
  notes:readonly number[];
  gap:number;
};
type Tune=[notes:number[],gap:number,prompt:string,why:string];
const stages:Stage[]=['Watch','Try together','Try on your own'];

function song(grade:Lesson['grade'],title:string,description:string,hint:string,transfer:string,
  tunes:[Tune,Tune,Tune]):Lesson{
  return {
    id:'melody-'+grade,grade,world:'creative',art:'song',title,description,competency:description,
    version:1,transfer,teacher:'Trace the notes from left to right. Ask children to show each pitch with a hand. Sound is optional.',
    steps:tunes.map(([notes,gap,prompt,why],i)=>{
      const answer=notes[gap];
      const correct=(grade+i)%3;
      const options=[answer-1,answer+1,answer-2,answer+2].filter(n=>n>=1&&n<=5).slice(0,2);
      options.splice(correct,0,answer);
      return {stage:stages[i],prompt,hint,visual:{kind:'melody',notes,gap},
        choices:options.map(n=>'Row '+n),correct,explanation:why+' The missing note is on row '+answer+'.'};
    }),
  };
}

export const MELODY_LESSONS=[
  song(1,'High and low birds','Match a sound to a high or low perch.',
    'Trace the wires with your finger. Start counting at the bottom.',
    'Draw five wires. Put a bird on the lowest wire and one on the highest.',[
      [[1,3,5],2,'Which row puts the last bird on the highest wire?','The top wire makes the highest sound.'],
      [[5,3,1],2,'Which row gives the last bird the lowest sound?','The bottom wire makes the lowest sound.'],
      [[4,2,4],2,'Match the last bird to the first. Which row?','The first and last birds sit on the same wire.'],
    ]),
  song(2,'Singing stairs','Move up or down one row at a time.',
    'Each step goes to the very next wire. Leave no gaps.',
    'Draw four steps and sing a little higher on each step. Then come down.',[
      [[1,2,3,4],3,'Go up one row each time. Where does the tune end?','Each bird sits one wire higher.'],
      [[5,4,3,2],3,'Go down one row each time. Where does the tune end?','Each bird sits one wire lower.'],
      [[2,3,4,3],1,'Climb one row at a time to the third bird. Which row is missing?','The missing bird sits between the first and third heights.'],
    ]),
  song(3,'Steps and skips','Skip over one wire to jump two rows.',
    'For a skip, pass one wire and land on the next.',
    'Draw a tune with one step and one skip. Ask a partner to point to the skip.',[
      [[1,3,5],1,'Skip up twice. Which row goes in the middle?','Both jumps go up two rows.'],
      [[5,3,1],2,'Skip down two rows again. Where do you land?','The second skip matches the first.'],
      [[2,4,3,5],3,'Skip up, step down, skip up. Which row comes last?','After the step down, the final jump climbs two rows.'],
    ]),
  song(4,'Echo patterns','Complete a repeated three-note phrase.',
    'Compare the two groups. Match each bird to the same place in the first group.',
    'Write a three-note pattern twice. Cover one note and ask someone to restore it.',[
      [[2,5,3,2,5,3],5,'Repeat the first three notes. Which row ends the echo?','The last note copies the third.'],
      [[4,1,2,4,1,2],4,'Repeat the whole phrase. Which row is missing in the echo?','The middle bird of each group has the same pitch.'],
      [[1,3,5,5,3,1],5,'Play the first three notes backwards. Which row finishes the reply?','The reply ends where the first phrase began.'],
    ]),
  song(5,'Shift the tune','Move a phrase by the same number of scale rows.',
    'Compare the first note in each group. Apply that same change to every note.',
    'Write three row numbers between 1 and 4. Move each up one row and compare the patterns.',[
      [[1,3,2,2,4,3],5,'Move each note up one row. Where does the second phrase end?','The original last note moves up from two to three.'],
      [[5,3,4,3,1,2],4,'Shift the phrase down two rows. Which row fills the gap?','The original middle note moves down two rows.'],
      [[1,2,3,3,4,5],5,'Find the shift from the first two pairs. Which row comes last?','Both earlier pairs rise two rows. The third pair does too.'],
    ]),
];
