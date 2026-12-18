import type { Lesson, Stage, Token } from './learning.mts';

export type SentenceVisual = {
  kind:'sentence';
  picture:Token;
  parts:readonly string[];
  order:readonly number[];
};
type Puzzle = [picture:Token, sentence:string, question:string, choices:string[], correct:number, explanation:string, hint:string];
const stages:Stage[] = ['Watch','Try together','Try on your own'];

// The same tile order is used for sight, speech and projection until reveal.
export function displayedSentence(visual:SentenceVisual,revealed:boolean) {
  return revealed ? visual.parts.join(' ') : visual.order.map(i=>visual.parts[i]).join(' … ');
}

function lesson(grade:Lesson['grade'],title:string,description:string,teacher:string,transfer:string,
  puzzles:[Puzzle,Puzzle,Puzzle]):Lesson {
  return {
    id:'sentence-'+grade, version:1, grade, world:'story', title, description,
    competency:description, art:puzzles[0][0], teacher, transfer,
    steps:puzzles.map(([picture,sentence,prompt,choices,correct,explanation,hint],i)=>{
      const parts=sentence.split('|');
      const order=parts.length===3 ? [[1,2,0],[2,0,1],[2,1,0]][i]
        : [[2,0,3,1],[3,1,0,2],[1,3,2,0]][i];
      return {stage:stages[i],prompt,choices,correct,explanation,hint,
        visual:{kind:'sentence',picture,parts,order}};
    }),
  };
}

export const SENTENCE_LESSONS = [
  lesson(1,'Who does what?','Match a picture to an action.',
    'Say each tile aloud. Mime the action and ask who is doing it.',
    'Act like an animal. Ask a friend to make a sentence about you.',[
    ['bird','A|bird|flies.','Who flies?',['A seed','A bird','A book'],1,'The bird is the one flying.','Look for a pair of wings.'],
    ['sprout','A|plant|grows.','What does the plant do?',['Grows','Sings','Swims'],0,'Grows tells us what the plant does.','Think about what happens to a little sprout over time.'],
    ['caterpillar','A|caterpillar|crawls.','How does it move?',['It flies','It hops','It crawls'],2,'The caterpillar crawls along the ground.','Find the action at the end.'],
  ]),
  lesson(2,'Paint with words','Spot words that describe things.',
    'Read the sentence without its describing word. Ask which detail disappears.',
    'Describe a hidden object with two clues so a friend can guess it.',[
    ['apple','The|red|apple|falls.','Which word gives a colour?',['Red','Apple','Falls'],0,'Red tells us the colour of the apple.','Imagine painting the fruit.'],
    ['seed','A|tiny|seed|sprouts.','Which word tells us the size?',['Seed','Sprouts','Tiny'],2,'Tiny means very small.','Look for a word that could change to huge.'],
    ['leaf','The|soft|leaf|tickles.','Which sense helps you notice “soft”?',['Hearing','Touch','Sight'],1,'You can feel softness with your skin.','Imagine brushing the leaf against your hand.'],
  ]),
  lesson(3,'Time detectives','Use time words to put events in order.',
    'Trace the two events with your fingers. Read the linking word again.',
    'Describe two things you did this morning using before and after.',[
    ['book','I read|before|I sleep.','Which happens first?',['Sleeping','Reading','Both together'],1,'Reading comes before sleep.','Look for the word that means earlier.'],
    ['flower','A bud opens|after|the sun rises.','Which happens earlier?',['Sunrise','The bud opens','Neither'],0,'The bud opens later, so sunrise comes first.','The first event you read about can happen later.'],
    ['bird','I hear|a bird sing|while|I draw.','When do the two things happen?',['On different days','One after the other','At the same time'],2,'While shows that the sounds and the drawing overlap.','Imagine drawing without stopping to listen.'],
  ]),
  lesson(4,'The reason why','Connect a cause to its effect.',
    'Ask why the action happened. Then swap because for so and change the order.',
    'Turn a because sentence into a so sentence about a rainy day.',[
    ['cloud','We went inside|because|rain began.','Why did we go inside?',['To eat','To sleep','It started raining'],2,'Because introduces the reason we went inside.','Which event made us change our plans?'],
    ['torch','The room was dark,|so|I used a torch.','What was the effect?',['Using a torch','Darkness','A broken torch'],0,'So introduces the action that followed the darkness.','Find what someone did about the problem.'],
    ['water','Mira watered|the garden|because|the soil was dry.','Which retelling keeps the meaning?',['Water dried the soil','Dry soil led Mira to water it','Rain watered the garden'],1,'The dry soil was the reason for watering.','Check which event caused the other.'],
  ]),
  lesson(5,'Surprises in a sentence','Find the contrast between two ideas.',
    'Pause at the linking word and predict the ending. Compare it with the actual ending.',
    'Write a surprising ending to a sentence starting with Although.',[
    ['book','The book was thick,|yet|I finished it|in a day.','What surprises the reader?',['The cover','The reading speed','The price'],1,'A thick book might take longer than one day to finish.','What might you expect from a long book?'],
    ['sun','Although|the sun shone,|the air felt cold.','Which expectation changed?',['Sunshine means warmth','Nights are dark','Winter is cold'],0,'Bright sunshine can suggest warmth, but the air was cold.','What might you expect to feel in sunshine?'],
    ['star','The star looks tiny,|but|it is actually|enormous.','What two ideas are contrasted?',['Heat and light','Night and day','Appearance and reality'],2,'Looks describes an impression. Actually tells us what is true.','Compare what someone sees with what they know.'],
  ]),
];
