import type { Lesson, Stage, Token } from './learning.mts';

type Clue = [picture:Token, text:string];
export type CluesVisual = {
  kind:'clues';
  cards:[Clue,Clue,Clue];
  evidence:number[];
};
type Puzzle = [cards:CluesVisual['cards'], evidence:number[], question:string,
  choices:string[], correct:number, why:string, hint:string];
const stages:Stage[]=['Watch','Try together','Try on your own'];

function mystery(grade:Lesson['grade'],title:string,description:string,teacher:string,transfer:string,
  puzzles:[Puzzle,Puzzle,Puzzle]):Lesson {
  return {
    id:'clues-'+grade,version:1,world:'story',grade,title,description,art:'lens',
    competency:description,teacher,transfer,
    steps:puzzles.map(([cards,evidence,prompt,choices,correct,explanation,hint],i)=>({
      stage:stages[i],visual:{kind:'clues',cards,evidence},prompt,choices,correct,explanation,hint,
    })),
  };
}

export const CLUE_LESSONS=[
  mystery(1,'The tiny visitor','Find a visitor from picture clues.',
    'Point to each picture. Mime the action and ask which clue helped.',
    'Choose an animal and act out two clues. Let a friend guess the animal.',[
    [[['bird','I chirp.'],['leaf','I am green.'],['apple','I am red.']],[0],
      'Who made the chirp?',['The apple','The bird','The leaf'],1,
      'The little bird chirps.','Look for a beak.'],
    [[['star','I shine.'],['book','I have pages.'],['seed','I can grow.']],[2],
      'What can the bird eat?',['A seed','A book','A star'],0,
      'A seed is food for many birds.','Look for a tiny piece of food.'],
    [[['sun','I shine.'],['flower','I smell sweet.'],['bird','I have wings.']],[2],
      'Who can fly away?',['The sun','The flower','The bird'],2,
      'The bird uses its wings to fly.','Find the visitor with feathers.'],
  ]),
  mystery(2,'The lost book','Match a missing object to its clues.',
    'Read the labels together. Ask which details rule out the other books.',
    'Describe an object with two clues. Ask someone to find it without saying its name.',[
    [[['star','Stars on the cover.'],['flower','Flowers on the cover.'],['bird','Birds on the cover.']],[1],
      'Mina lost a book with petals on its cover. Which cover fits?',['Stars','Flowers','Birds'],1,
      'Petals are parts of flowers.','Which picture could grow in a garden?'],
    [[['book','Mina reads outside.'],['leaf','A leaf marks her page.'],['flower','The cover has petals.']],[1],
      'What does Mina use as a bookmark?',['A petal','A page','A leaf'],2,
      'Mina uses the leaf to find her place.','Find the clue about keeping her place.'],
    [[['leaf','A leaf is inside.'],['flower','Flowers are on the cover.'],['book','Mina wrote her name inside.']],[2],
      'Which clue best shows the book is Mina’s?',['Her name','The flowers','The leaf'],0,
      'Her name tells us who owns it. Other books can have flowers or leaves too.','Which detail points to just one person?'],
  ]),
  mystery(3,'The picnic puzzle','Connect clues to explain a change.',
    'Ask which details support a prediction. Distinguish a likely event from something certain.',
    'Draw a picnic before and after a change in weather. Give clues about what happened.',[
    [[['sun','The sun was out.'],['cloud','Dark clouds gathered.'],['mango','The fruit was ready.']],[1],
      'Why did Ravi bring an umbrella?',['Rain looked likely','The fruit was ripe','He heard a bell'],0,
      'Dark clouds can mean rain is coming.','Find the clue about a change in the sky.'],
    [[['cloud','Rain began.'],['book','The pages were dry.'],['leaf','Leaves were dripping.']],[0,1],
      'What probably happened to the book?',['It fell in a pond','It was under cover','It soaked up rain'],1,
      'It rained, yet the pages stayed dry. The book was probably sheltered.','Compare the weather with the state of the pages.'],
    [[['apple','An apple was left.'],['bird','A bird pecked it.'],['sun','The sun came out.']],[0,1],
      'What best explains the tiny holes in the apple?',['Warm sunshine','A missing book','A bird’s beak'],2,
      'The bird pecked the apple with its beak.','Look for an action that could make a hole.'],
  ]),
  mystery(4,'The library trail','Use time clues to reconstruct events.',
    'Write the times in order. Separate when a note was read from when it was written.',
    'Make three time-stamped notes about your morning. Shuffle them for a friend to order.',[
    [[['book','9:20 · A book goes missing.'],['clock','9:00 · The library opens.'],['lens','9:30 · The search begins.']],[1],
      'Which event happened first?',['The search','The book went missing','The library opened'],2,
      '9:00 is earlier than 9:20 and 9:30.','Find the earliest time, wherever it appears.'],
    [[['clock','9:25 · Anu checks a shelf.'],['book','9:15 · Dev borrows a book.'],['lens','9:30 · The search begins.']],[0],
      'What happened after 9:20 but before the search?',['Anu checked a shelf','Dev borrowed a book','The search ended'],0,
      'The shelf check at 9:25 falls between 9:20 and 9:30.','Look for a time inside the gap.'],
    [[['book','The note says “On my desk.”'],['clock','The note was written at 9:10.'],['lens','The book moved at 9:15.']],[1,2],
      'Why might the note mislead a reader at 9:30?',['The desk was missing','The book moved later','No one wrote a note'],1,
      'The book moved five minutes after the note was written.','Compare when the note was written with when the book moved.'],
  ]),
  mystery(5,'Check the headline','Test a claim against the evidence.',
    'Ask students to separate observation from inference and name a missing piece of evidence.',
    'Write a headline about one thing you observed. Underline the words you can prove.',[
    [[['bird','Monday · 2 birds at the pond.'],['bird','Friday · 6 birds at the pond.'],['clock','Both counts lasted 10 minutes.']],[0,1],
      'Which headline is supported?',['Birds double daily','More birds seen Friday','All birds love ponds'],1,
      'Six is more than two. We only have two observations.','Check which days were actually observed.'],
    [[['bird','Six birds visited.'],['seed','Seeds were scattered.'],['cloud','The rain stopped.']],[1,2],
      'Can we be sure the seeds alone attracted the birds?',['Yes, seeds prove it','Yes, rain never matters','No, the weather changed too'],2,
      'Both food and weather changed. We cannot tell which caused the visit.','Look for more than one change.'],
    [[['sun','Both mornings were sunny.'],['clock','Both watches lasted 10 minutes.'],['seed','Only one watch had seeds.']],[0,1,2],
      'What makes this a better comparison?',['Similar weather and time','The result is guaranteed','Both watches had seeds'],0,
      'Keeping weather and watching time similar makes the effect of seeds easier to study.','Which conditions stayed the same?'],
  ]),
];
