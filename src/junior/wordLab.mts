import type { Lesson, Stage, Token } from './learning.mts';

type Tile = [part:string, meaning:string];
export type WordVisual = {
  kind:'word';
  picture:Token;
  left:string;
  right:string;
  tiles:[Tile,Tile,Tile];
  answer:number;
};
type Puzzle = [picture:Token, pattern:string, tiles:WordVisual['tiles'], answer:number, prompt:string, hint:string];
const stages:Stage[]=['Watch','Try together','Try on your own'];

export function joinWord(visual:WordVisual,index:number) {
  return visual.left+visual.tiles[index][0]+visual.right;
}

function lab(grade:Lesson['grade'],title:string,description:string,teacher:string,transfer:string,
  puzzles:[Puzzle,Puzzle,Puzzle]):Lesson {
  return {
    id:'word-'+grade,version:1,world:'story',grade,title,description,art:'letters',
    competency:description,teacher,transfer,
    steps:puzzles.map(([picture,pattern,tiles,answer,prompt,hint],i)=>{
      const [left,right]=pattern.split('_');
      const visual:WordVisual={kind:'word',picture,left,right,tiles,answer};
      const choices=tiles.map((_,j)=>joinWord(visual,j));
      const parts=[left,tiles[answer][0],right].filter(Boolean);
      return {
        stage:stages[i],prompt,visual,choices,correct:answer,hint,
        explanation:parts.join(' + ')+' makes “'+choices[answer]+'”. '+tiles[answer][1],
      };
    }),
  };
}

export const WORD_LESSONS=[
  lab(1,'First letter magic','Change the first letter to name a picture.',
    'Say the picture name slowly. Listen for the first sound as you swap the first tile.',
    'Draw a sun. Change the first letter of sun to make a word for a little bread roll.',[
    ['sun','_un',[['b','A little bread roll.'],['s','It shines in the sky.'],['r','Move quickly on foot.']],1,
      'Which word names the bright thing in the sky?','Listen for a hissing sound at the start.'],
    ['pen','_en',[['p','Use it to write in ink.'],['h','A bird that lays eggs.'],['t','One more than nine.']],0,
      'Which word names the writing tool?','Say the name of the picture slowly.'],
    ['hat','_at',[['c','An animal that purrs.'],['b','An animal that flies at night.'],['h','You wear it on your head.']],2,
      'Which word names what you wear on your head?','Try each first letter with the ending “at”.'],
  ]),
  lab(2,'Vowel switch','Swap a middle vowel to change a word.',
    'Keep the two end sounds still. Compare the three words aloud.',
    'Write cat on paper. Swap just the middle letter to make a small bed.',[
    ['cat','c_t',[['o','A small bed.'],['u','Divide with scissors.'],['a','A pet that meows.']],2,
      'Which word names a pet that meows?','Listen to the middle sound in “map”.'],
    ['pan','p_n',[['i','A thin pointed fastener.'],['a','A dish used for cooking.'],['e','A tool for writing.']],1,
      'Which word names the cooking tool?','Try the vowel you hear in “jam”.'],
    ['cup','c_p',[['u','A small drinking container.'],['a','A soft hat.'],['o','An informal word for a police officer.']],0,
      'Which word names something you drink from?','Keep the first and last letters fixed.'],
  ]),
  lab(3,'Two words in one','Join two words to make a new meaning.',
    'Read the two smaller words separately, then discuss what they mean together.',
    'Draw two small pictures that combine to make a new word, like rain and coat.',[
    ['sunflower','sun_',[['rise','When the sun appears in the morning.'],['flower','A tall plant with a big yellow flower.'],['light','Light from the sun.']],1,
      'Which word names a tall yellow plant?','Look for a plant name in the second half.'],
    ['cloud','rain_',[['drop','One tiny bead of falling rain.'],['coat','A coat that keeps you dry.'],['bow','An arc of colours in the sky.']],0,
      'Which word means one bead of rain?','Imagine just one tiny splash.'],
    ['book','book_',[['shop','A place that sells books.'],['case','Furniture that holds books.'],['mark','A strip that saves your page.']],2,
      'Which word names a strip that saves your page?','Think about how you find your place tomorrow.'],
  ]),
  lab(4,'Meaning at the front','Explore how a prefix changes a word.',
    'Cover the prefix, read the base word and then try the different beginnings.',
    'Write a direction using re-, then explain what needs doing again.',[
    ['book','_read',[['mis','Read something incorrectly.'],['pre','Read in advance.'],['re','Read again.']],2,
      'You missed a detail. Which word means read again?','Look for a beginning that signals repetition.'],
    ['clock','_paid',[['pre','Paid ahead of time.'],['over','Paid too much.'],['under','Paid too little.']],0,
      'The trip was paid for in advance. Which word fits?','Think about a preview before a film.'],
    ['coin','_count',[['re','Count again.'],['mis','Count incorrectly.'],['over','Count more than the actual number.']],1,
      'You got the number wrong. Which word covers mistakes in either direction?','A mistake can give a total that is too high or too low.'],
  ]),
  lab(5,'Word family workshop','Choose a word form that fits a sentence.',
    'Read each sentence twice. Decide whether the gap calls for a person, a quality or a way of acting.',
    'Build three words from help. Use each in a sentence that shows what it means.',[
    ['book','teach_',[['ing','The activity of giving lessons.'],['er','A person who gives lessons.'],['able','Able to be taught.']],1,
      'Which word fits “Our ___ showed us a new book”?','The gap names a person.'],
    ['bird','care_',[['fully','In a way that avoids mistakes.'],['ful','Taking care to avoid harm.'],['less','Failing to take enough care.']],0,
      'Which word fits “We moved ___ to avoid disturbing the bird”?','Choose a word that describes how we moved.'],
    ['star','hope_',[['less','Without hope.'],['fully','In a way that shows hope.'],['ful','Feeling or showing hope.']],2,
      'Which word fits “The team felt ___ about winning the prize” if they expected good news?','The sentence needs a positive word describing the team.'],
  ]),
];
