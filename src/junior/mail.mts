import type {Lesson,Stage} from './learning.mts';

export const houses=[
  {name:'Mina',sign:'Flower',number:12,street:'Lake',role:'gardener'},
  {name:'Dev',sign:'Star',number:14,street:'Lake',role:'baker'},
  {name:'Tara',sign:'Leaf',number:12,street:'Hill',role:'artist'},
] as const;
export type MailVisual={kind:'mail';note:string;recipient:number;grade:Lesson['grade']};
type Letter=[note:string,recipient:number,reason:string];
const stages:Stage[]=['Watch','Try together','Try on your own'];

function route(grade:Lesson['grade'],title:string,description:string,hint:string,transfer:string,letters:[Letter,Letter,Letter]):Lesson{
  return {id:'mail-'+grade,world:'story',grade,title,description,competency:description,art:'letter',version:1,
    teacher:'Read the letter before revealing the door. Ask the class to point to the sign, address or clue that identifies the reader.',
    transfer,steps:letters.map(([note,recipient,reason],i)=>({
      stage:stages[i],visual:{kind:'mail',note,recipient,grade},
      prompt:['Who gets this letter?','Which door gets this note?','Who is the last letter for?'][i],
      choices:houses.map(h=>h.name),correct:recipient,hint,explanation:houses[recipient].name+' gets the letter. '+reason,
    }))};
}
export const MAIL_LESSONS=[
  route(1,'A letter for you','Match the picture on a letter to a door.',
    'Find the door with the same picture as the stamp.',
    'Draw a stamp and three doors. Give just one door the same picture as your stamp.',[
      ['My stamp has a star.',1,'The two stars match.'],
      ['Look for my leaf.',2,'Both pictures show a leaf.'],
      ['Find my flower.',0,'The same flower is on the door.'],
    ]),
  route(2,'Read the address','Match both a house number and a street.',
    'Read the number and the street together. Two doors have the same number.',
    'Make up two addresses with the same number on different streets. Read them to a partner.',[
      ['Please deliver to 12 Hill Road.',2,'Only this number 12 is on Hill Road.'],
      ['A card for 12 Lake Road.',0,'This door matches both 12 and Lake Road.'],
      ['A letter for number 14 on Lake Road.',1,'This is the only door marked 14.'],
    ]),
  route(3,'A job for the postie','Find the right reader by what they do.',
    'What job needs the tools or supplies in the note?',
    'Write a short request for a gardener or an artist without naming their job.',[
      ['Your new seeds are here. Please plant them in the garden.',0,'A gardener grows plants from seeds.'],
      ['Please paint a picture of our school. I packed your brushes.',2,'The artist can use the brushes to paint.'],
      ['We need fresh bread. Have you put the dough in the oven?',1,'A baker turns dough into bread.'],
    ]),
  route(4,'Who wrote to whom?','Tell the sender and reader apart.',
    'The signature names the writer. Find the person being asked to do something.',
    'Write a note with a greeting and signature. Ask a friend to name the writer and the reader.',[
      ['Dear artist, please draw my new cakes. From Dev.',2,'Dev wrote the note to the artist.'],
      ['From Mina to the baker. Can you bake buns for our picnic?',1,'Mina sent the request to the baker.'],
      ['Please plant roses for my painting, dear gardener. Yours, Tara.',0,'Tara signed the note. The gardener is the reader.'],
    ]),
  route(5,'The missing address','Combine clues to recover an incomplete address.',
    'Try one clue at a time. Cross out any door that breaks either rule.',
    'Draw three addresses. Write two clues that identify just one without using the person’s name.',[
      ['The number is 12. The house is on the same road as Dev.',0,'Dev lives on Lake Road. The door at 12 Lake Road belongs to Mina.'],
      ['This house shares a number with Mina, but it is on a different street.',2,'Both numbers are 12. Tara lives on Hill Road.'],
      ['Two people live on this road. Deliver to the one with the larger house number.',1,'Lake Road has two homes. Number 14 is larger than 12.'],
    ]),
];
