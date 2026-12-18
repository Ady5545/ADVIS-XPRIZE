import type {Lesson,Stage} from './learning.mts';

export const places={basket:'In the basket',bench:'On the bench',tree:'By the tree',table:'Under the table',pot:'Behind the pot'};
type Place=keyof typeof places;
export type KittenVisual={kind:'kitten';trail:[Place,Place,Place];focus:number};
type Scene=[question:string,trail:KittenVisual['trail'],focus:number,why:string];
const stages:Stage[]=['Watch','Try together','Try on your own'];
export const kittenTrail=(v:KittenVisual)=>v.trail.map((p,i)=>(i+1)+'. '+places[p]+'.').join(' ');

function story(grade:Lesson['grade'],title:string,description:string,hint:string,transfer:string,scenes:Scene[]):Lesson{
  return {id:'kitten-'+grade,grade,world:'story',version:1,title,description,competency:description,art:'kitten',
    teacher:'Follow Mili from picture 1 to picture 3. Read the question together. Ask which time word helped.',
    transfer,steps:scenes.map(([prompt,trail,focus,why],i)=>{
      const visual:KittenVisual={kind:'kitten',trail,focus};
      const choices=trail.map(p=>places[p]);
      return {stage:stages[i],prompt,visual,choices,correct:focus,hint,explanation:choices[focus]+'. '+why};
    })};
}

export const KITTEN_LESSONS=[
  story(1,'Meet Mili the kitten','Look at three pictures of Mili.','Follow the numbers from left to right.',
    'Draw a kitten in three places. Tell a friend where she goes first.',[
      ['Where is Mili in picture 1?',['basket','tree','bench'],0,'She starts inside the basket.'],
      ['Where is Mili in picture 3?',['table','basket','tree'],2,'She ends beside the tree.'],
      ['Where is Mili in picture 2?',['tree','bench','basket'],1,'The middle picture shows her sitting on the bench.']]),
  story(2,'Mili’s three stops','Tell a tiny story in order.','Point to the start, then the middle and then the end.',
    'Act out three stops with a toy. Retell them using first, next and last.',[
      ['Mili has three hiding spots. Where is she last?',['pot','table','basket'],2,'The basket is her last stop.'],
      ['Mili starts on the bench. Where does she go next?',['bench','pot','tree'],1,'The pot comes straight after the bench.'],
      ['Mili ends by the tree. Where was she first?',['table','bench','tree'],0,'She begins under the table.']]),
  story(3,'Just before, just after','Use one event to find another.','Find the named place. Move one picture back or forward.',
    'Draw three places on a walk and ask what comes just before the last one.',[
      ['Where is Mili just before she sits on the bench?',['basket','tree','bench'],1,'She walks from the tree to the bench.'],
      ['Where is she right after leaving the basket?',['table','basket','pot'],2,'The pot follows the basket.'],
      ['Where is she just before she hides under the table?',['bench','table','pot'],0,'She leaves the bench to hide under the table.']]),
  story(4,'Mili between two clues','Find the event that fits both time clues.','Find both named stops and follow the order in the pictures.',
    'Write two clues about a morning routine. Ask someone which action fits both.',[
      ['After the tree but before the pot, where does Mili rest?',['tree','basket','pot'],1,'The basket comes between the two stops.'],
      ['Mili visits the bench, then the tree. Where did she start before either visit?',['pot','bench','tree'],0,'Both visits happen after the pot.'],
      ['Mili leaves the table for the basket. Where does she go after both?',['table','basket','bench'],2,'The bench is her third stop.']]),
  story(5,'A story told backwards','Untangle the order in a narrator’s memories.','Separate the order of the words from the order of the pictures.',
    'Describe your last three stops in reverse. Ask a listener to reconstruct your route.',[
      ['“I remember my last stop best. Before that was the tree.” Which stop does Mili remember best?',['basket','tree','table'],2,'Her favourite memory is the stop after the tree.'],
      ['“Before the tree came the bench. I had already napped once by then.” Where was that earlier nap?',['pot','bench','tree'],0,'The nap takes place before the bench.'],
      ['“I ended at the basket and began under the table.” Which stop did Mili leave out?',['table','pot','basket'],1,'The retelling skips the middle stop.']]),
];
