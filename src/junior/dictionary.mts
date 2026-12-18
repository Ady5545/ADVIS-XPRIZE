import type {Lesson,Stage} from './learning.mts';

export type DictionaryVisual=
  |{kind:'dictionary';mode:'sort';focus:number;words:readonly [string,string,string];clue:string}
  |{kind:'dictionary';mode:'guide';guides:readonly [string,string];options:readonly [string,string,string];answer:string;clue:string};

export function diffIndex(a:string,b:string){
  const limit=Math.min(a.length,b.length);
  for(let i=0;i<limit;i++)if(a[i]!==b[i])return i;
  return limit;
}

export function compareClue(a:string,b:string){
  const i=diffIndex(a,b);
  if(i>=a.length)return a+' (shorter) < '+b;
  if(i>=b.length)return a+' > '+b+' (shorter)';
  return 'letter '+(i+1)+': '+a[i].toUpperCase()+' '+(a[i]<b[i]?'<':'>')+' '+b[i].toUpperCase();
}

export function sortedWords(words:readonly string[]){
  return [...words].sort((a,b)=>(a<b?-1:a>b?1:0));
}

export function isSortedAZ(words:readonly string[]){
  return words.every((w,i)=>i===0||words[i-1]<=w);
}

const stages:Stage[]=['Watch','Try together','Try on your own'];
type SortSpec=[focus:number,words:readonly [string,string,string],clue:string,prompt:string,choices:readonly [string,string,string],correct:0|1|2,explanation:string];
type GuideSpec=[guides:readonly [string,string],options:readonly [string,string,string],answer:string,clue:string,prompt:string,correct:0|1|2,explanation:string];

function sortLesson(grade:Lesson['grade'],title:string,description:string,hint:string,transfer:string,specs:[SortSpec,SortSpec,SortSpec]):Lesson{
  return {
    id:'dictionary-'+grade,version:1,world:'story',art:'dictionary',grade,title,description,competency:description,
    teacher:'Let learners swap books on the shelf first and point to the deciding letter before picking an answer.',
    transfer,
    steps:specs.map(([focus,words,clue,prompt,choices,correct,explanation],i)=>({
      stage:stages[i],prompt,choices,correct,hint,explanation,
      visual:{kind:'dictionary',mode:'sort',focus,words,clue},
    })),
  };
}

function guideLesson(title:string,description:string,hint:string,transfer:string,specs:[GuideSpec,GuideSpec,GuideSpec]):Lesson{
  return {
    id:'dictionary-5',version:1,world:'story',art:'dictionary',grade:5,title,description,competency:description,
    teacher:'Have learners test each candidate against the left and right guide words before revealing the page.',
    transfer,
    steps:specs.map(([guides,options,answer,clue,prompt,correct,explanation],i)=>({
      stage:stages[i],prompt,choices:options,correct,hint,explanation,
      visual:{kind:'dictionary',mode:'guide',guides,options,answer,clue},
    })),
  };
}

export const DICTIONARY_LESSONS:Lesson[]=[
  sortLesson(1,'First-letter shelf','Put books in A–Z order using their first letter.',
    'Compare the first letter of each word using the alphabet strip.',
    'Write three animal names on paper slips, mix them up, and arrange them from A to Z.',[
      [0,['dog','ant','cat'],'Compare letter 1','Which book goes first on the shelf?',['cat','ant','dog'],1,'A comes before C and D, so ant goes first.'],
      [0,['kite','ball','fish'],'Compare letter 1','Which book sits in the middle?',['fish','ball','kite'],0,'In A–Z order: ball, fish, kite. Fish sits in the middle.'],
      [0,['zebra','mango','leaf'],'Compare letter 1','Which book goes last in A–Z order?',['leaf','mango','zebra'],2,'Z comes after L and M, so zebra goes last.'],
    ]),
  sortLesson(2,'Second-letter tiebreak','Break a first-letter tie by checking the second letter.',
    'The first letters match, so compare the second letter of each word.',
    'List three words starting with S on index cards and order them by their second letter.',[
      [1,['cup','cat','cow'],'Compare letter 2','All start with C. Which book goes first?',['cup','cow','cat'],2,'All start with c. In letter 2, a comes before o and u, so cat is first.'],
      [1,['box','bag','bed'],'Compare letter 2','All start with B. Which book fits in the middle?',['bed','bag','box'],0,'Letter 2 puts bag, bed, box in order, with bed in the middle.'],
      [1,['mug','mat','men'],'Compare letter 2','All start with M. Which book goes last?',['mat','mug','men'],1,'Letter 2 runs a, e, u, so mug goes last.'],
    ]),
  sortLesson(3,'Later-letter shelf','Keep scanning right when the first two or three letters match.',
    'When start letters match, scan right to the first letter that differs.',
    'Write three words starting with TR on paper strips and underline the letter that breaks the tie.',[
      [2,['bat','bad','bag'],'Compare letter 3','All start with BA. Which word goes first?',['bad','bag','bat'],0,'BA matches in all three. In letter 3, d comes before g and t.'],
      [2,['shut','ship','shop'],'Compare letter 3','All start with SH. Which book sits in the middle?',['ship','shut','shop'],2,'Comparing i, o, u puts shop between ship and shut.'],
      [3,['claw','clam','clap'],'Compare letter 4','All start with CLA. Which book goes last?',['clam','claw','clap'],1,'Letter 4 gives m, p, w, so claw goes last.'],
    ]),
  sortLesson(4,'Short word first','Order words when one word is the start of a longer word.',
    'When one word fits inside the start of another, the shorter one goes first.',
    'Fold paper strips for a root word and two longer words starting the same way, then stack shortest to longest.',[
      [3,['bathe','bat','bath'],'Short prefix first','Which book goes first when letters match at the start?',['bath','bat','bathe'],1,'Bat ends first, then bath, then bathe.'],
      [4,['start','star','stars'],'Short prefix first','Which word sits in the middle on the shelf?',['star','start','stars'],2,'Star comes first. Comparing s and t puts stars before start.'],
      [3,['bushes','bush','bus'],'Short prefix first','Which word goes last after sorting by prefix length?',['bushes','bus','bush'],0,'Bus < bush < bushes, so bushes goes last.'],
    ]),
  guideLesson('Guide-word pages','Use dictionary guide words to see which word belongs on a page.',
    'Pick the word that falls after the left guide word and before the right guide word.',
    'Write two guide words at the top of a page and sort five word cards into Before, On this page, and After.',[
      [['bake','bone'],['ant','cake','band'],'band','Guide words: bake — bone','Guide words say bake — bone. Which word is on this page?',2,'Bake < band < bone because ban sits between bak and bon.'],
      [['camp','clay'],['care','cake','coat'],'care','Guide words: camp — clay','The page guide words are camp — clay. Which word belongs here?',0,'Care sits after camp (r > m) and before clay (ca < cl).'],
      [['frog','glow'],['flag','gift','grow'],'gift','Guide words: frog — glow','This page runs from frog to glow. Which word fits between them?',1,'Gift sits after frog (g > f) and before glow (gi < gl).'],
    ]),
];
