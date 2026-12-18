import type {Lesson,Stage,Token} from './learning.mts';

export type SpellingVisual={kind:'spelling';icon:Token;pattern:string;tiles:string[];solution:number};
export const spell=(v:Pick<SpellingVisual,'pattern'|'tiles'>,index:number|null)=>v.pattern.replace('_',index===null?'…':v.tiles[index]);
type Puzzle=[Token,string,string,string[],number];
function workshop(grade:Lesson['grade'],title:string,description:string,hint:string,transfer:string,puzzles:Puzzle[]):Lesson{
  const stages:Stage[]=['Watch','Try together','Try on your own'];
  return {id:'spelling-'+grade,grade,world:'story',title,description,competency:description,art:'letters',version:1,
    teacher:'Name the picture first. Try each tile in the gap and read the new word aloud.',transfer,
    steps:puzzles.map(([icon,prompt,pattern,tiles,solution],i)=>{
      const visual:SpellingVisual={kind:'spelling',icon,pattern,tiles,solution};
      const word=spell(visual,solution);
      return {stage:stages[i],visual,prompt,hint,choices:tiles,correct:solution,
        explanation:'The word is '+word+'. '+prompt.replace('___',word)};
    })};
}

export const SPELLING_LESSONS=[
  workshop(1,'First sound tiles','Match the first sound to a letter.','Say the picture name slowly. Listen to the start.',
    'Draw a cat and a hat. Write just the first letter beside each.',[
      ['cat','I see a ___.','_at',['h','c','b'],1],
      ['sun','The ___ shines.','_un',['s','r','f'],0],
      ['cup','I drink from a ___.','_up',['p','s','c'],2]]),
  workshop(2,'Middle vowel tiles','Listen for the vowel between two sounds.','Say the word and stretch the middle sound.',
    'Write hat and hot. Circle the vowel that changes.',[
      ['hat','I wear a ___.','h_t',['i','o','a'],2],
      ['pan','We cook in a ___.','p_n',['e','a','i'],1],
      ['pen','I write with a ___.','p_n',['e','a','i'],0]]),
  workshop(3,'Two vowels together','Find the pair of vowels in a word.','Read the whole word with each pair. Think of the spelling you know.',
    'Draw a boat and a leaf. Underline the two vowels that sit together in each name.',[
      ['boat','The ___ floats.','b_t',['oa','ee','oo'],0],
      ['leaf','A ___ grows on a branch.','l_f',['oo','ai','ea'],2],
      ['seed','A plant grows from a ___.','s_d',['oa','ee','ai'],1]]),
  workshop(4,'Tricky plural endings','Choose a spelling for more than one.','Check the last letter of the singular word before adding an ending.',
    'Write one butterfly and two butterflies. Mark the letters that change.',[
      ['butterfly','Two ___ flutter past.','butterfl_',['ys','ies','is'],1],
      ['leaf','Green ___ cover the tree.','lea_',['fs','fes','ves'],2],
      ['book','Three ___ sit on the shelf.','book_',['s','es','ies'],0]]),
  workshop(5,'Adding action endings','Notice when a final letter changes before a suffix.','Start with the verb. Check the final vowel or consonant before adding the ending.',
    'Compare hopping and hoping. Write one sentence with each spelling.',[
      ['frog','The frog is ___ across the path.','hop_',['ing','ping','eing'],1],
      ['dancer','The group is ___ together.','danc_',['ing','eing','cing'],0],
      ['bird','The bird ___ away each day.','fl_',['ys','yes','ies'],2]]),
];
