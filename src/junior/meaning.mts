import type {Lesson,Stage,Token} from './learning.mts';
import type {SpellingVisual} from './spelling.mts';
export type MeaningVisual=Omit<SpellingVisual,'kind'>&{kind:'meaning'};
type Card=[Token,string,string[],number,string];
const stages:Stage[]=['Watch','Try together','Try on your own'];
function words(grade:Lesson['grade'],title:string,description:string,hint:string,transfer:string,cards:Card[]):Lesson{
  return {id:'meaning-'+grade,version:1,world:'story',art:'book',title,description,competency:description,transfer,grade,
    teacher:'Read the line once with a pause. Try each word and ask which clue helped.',
    steps:cards.map(([icon,pattern,tiles,solution,reason],i)=>{
      const visual:MeaningVisual={kind:'meaning',pattern,tiles,solution,icon};
      return {stage:stages[i],prompt:['Try a word.','Read it together.','Your turn.'][i]+' '+description,
        correct:solution,visual,choices:tiles,hint,explanation:pattern.replace('_',tiles[solution])+' '+reason};
    })};
}
export const MEANING_LESSONS=[
  words(1,'What can it do?','Pick the action.','Imagine the picture moving.','Draw an animal and act out one verb for it.',[
    ['frog','A frog can _.',['read','hop','write'],1,'Its back legs help it jump.'],
    ['bird','A bird with wings can _.',['fly','spell','cook'],0,'Wings help many birds fly.'],
    ['boat','A boat can _ on water.',['bark','sing','float'],2,'A floating boat stays on the surface.']]),
  words(2,'Opposites in pictures','Find the opposite.','Look for a word that reverses the first idea.','Draw an open book and a closed book. Write opposite labels.',[
    ['sun','Ice is cold. The sun is _.',['cold','wet','hot'],2,'Hot and cold are opposites.'],
    ['book','I open my book, then I _ it.',['close','read','open'],0,'Closing undoes opening.'],
    ['moon','Day is bright. Night is _.',['loud','dark','bright'],1,'Dark means there is little light.']]),
  words(3,'Say it another way','Keep the same meaning.','Read both sentences. Which word keeps the idea the same?','Write about a tiny seed, then replace tiny with a similar word.',[
    ['kitten','Mili is tiny. She is very _.',['big','small','fast'],1,'Tiny means very small.'],
    ['train','The train is quick. It is _.',['slow','long','fast'],2,'Quick and fast both describe speed.'],
    ['flower','The flower is lovely. It is _.',['pretty','prickly','dry'],0,'Lovely describes its beauty here.']]),
  words(4,'One word, two meanings','Use the clues around the word.','Think about what is happening in the scene.','Draw a tree trunk and an elephant trunk. Give each a caption.',[
    ['river','A frog rests on the river bank. Bank means _.',['land by water','money shop','a boat'],0,'River tells us which bank.'],
    ['leaf','I leaf through a book. I _.',['plant it','water it','turn pages'],2,'Leaf is an action here.'],
    ['clock','The clock has two hands. They are _.',['fingers','pointers','gloves'],1,'They point to the time.']]),
  words(5,'Hidden meanings','What does the saying mean?','Look at what the speaker wants to say, beyond the literal words.','Draw the literal and intended meanings of a piece of cake.',[
    ['book','“Hit the books” means _.',['drop them','bang them','start studying'],2,'The speaker wants you to study.'],
    ['ice','A joke broke the ice. People felt _.',['frozen','more relaxed','thirsty'],1,'The joke helped people feel comfortable.'],
    ['clock','Time flew at the fair. It seemed to _.',['pass quickly','stop','grow wings'],0,'The fair felt short because it was fun.']]),
];
