import type {Lesson,Stage} from './learning.mts';

export type Snack='apple'|'cup'|'hat'|'book'|'mango'|'pen'|'pan'|'flower';
type Trio=[Snack,Snack,Snack];
export type PicnicVisual={kind:'picnic'; items:Trio; order:Snack[]; clue:string};
type Puzzle=[clue:string,items:Trio,order:Snack[],ask:number];
const stages:Stage[]=['Watch','Try together','Try on your own'];
const positions=['first','second','third'];

function picnic(grade:Lesson['grade'],title:string,description:string,hint:string,transfer:string,tasks:[Puzzle,Puzzle,Puzzle]):Lesson{
  return {id:'picnic-'+grade,grade,world:'story',title,description,competency:description,art:'basket',version:1,transfer,
    teacher:'Read the note aloud. Point to the numbered spaces from left to right. Ask which word helped decide what goes where.',
    steps:tasks.map(([clue,items,order,ask],i)=>{
      const correct=items.indexOf(order[ask]);
      const prompt=grade===1?['What does Mira need?','What should Ravi take?','Which thing does Tara want?'][i]:
        ['Mira','Ravi','Tara'][i]+' is packing. What goes '+positions[ask]+'?';
      return {stage:stages[i],prompt,visual:{kind:'picnic',items,order,clue},choices:items.map(n=>n[0].toUpperCase()+n.slice(1)),correct,hint,
        explanation:grade===1?['A cup holds a drink.','A hat shades your head.','A book has pages to read.'][i]:
          'Pack in this order — '+order.join(', ')+'. The '+order[ask]+' goes '+positions[ask]+'.'};
    })};
}

export const PICNIC_LESSONS=[
  picnic(1,'My picnic bag','Match a picture to a need.','Act out the note. What would you hold?',
    'Draw a picnic bag. Add something for a sunny day and say why you picked it.',[
      ['I need a drink.',['apple','cup','flower'],['cup'],0],
      ['Keep the sun off my head.',['hat','pan','mango'],['hat'],0],
      ['I want to read a story.',['cup','pen','book'],['book'],0],
    ]),
  picnic(2,'First, then pack','Follow a two-part note in order.','Point to the first space. Then move one place right.',
    'Tell a partner two things to pack in order. Ask them to repeat your directions.',[
      ['First a mango, then a cup.',['cup','hat','mango'],['mango','cup'],0],
      ['Pack a pen. Next add a book.',['book','pen','apple'],['pen','book'],1],
      ['Start with a hat. Finish with a flower.',['hat','flower','cup'],['hat','flower'],1],
    ]),
  picnic(3,'Before and after','Use time words to put three items in order.','Say each clue in your own words. Before means earlier.',
    'Write a three-item note using both before and after. Swap notes and act it out.',[
      ['The cup goes after the apple. The book goes last.',['cup','apple','book'],['apple','cup','book'],1],
      ['The mango goes first. Pack the pen before the hat.',['pen','mango','hat'],['mango','pen','hat'],2],
      ['The flower goes after the book but before the pan.',['pan','book','flower'],['book','flower','pan'],0],
    ]),
  picnic(4,'Picnic riddles','Match descriptions to objects and place them in sequence.','Name each object by its job. Then read the order again.',
    'Write clues for three familiar objects without naming them. Ask someone to draw the order.',[
      ['Pack the fruit first. The thing with pages goes just before the cup.',['book','cup','apple'],['apple','book','cup'],1],
      ['The writing tool follows the hat. The flower is last.',['flower','hat','pen'],['hat','pen','flower'],0],
      ['The fruit goes between the pan and the thing you wear. The pan is first.',['pan','mango','hat'],['pan','mango','hat'],2],
    ]),
  picnic(5,'If this, pack that','Combine a condition with an ordering clue.','Check which condition is true. Follow only that instruction and then use the other clue.',
    'Write two packing plans, one for rain and one for sun. Give a weather clue and ask a partner to pick the right plan.',[
      ['If it rains, pack the book first. Otherwise start with the hat. It is sunny. The cup is last.',['book','cup','hat'],['hat','book','cup'],0],
      ['If a pen is packed, the book goes last. Pack all three. The apple goes before the pen.',['book','pen','apple'],['apple','pen','book'],1],
      ['For a hot meal, start with the pan. For a cold meal, start with the cup. Lunch is cold. The mango goes before the pan.',['pan','mango','cup'],['cup','mango','pan'],2],
    ]),
];
