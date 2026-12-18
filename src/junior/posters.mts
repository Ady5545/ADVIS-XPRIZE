import type {Lesson,Stage,Token} from './learning.mts';

type Strips=[string,string];
export type PosterVisual={kind:'posters';art:Token;brief:string;top:Strips;bottom:Strips;solution:Strips};
type Design=[art:Token,brief:string,headline:string,detail:string,otherHeadline:string,otherDetail:string,why:string];
const stages:Stage[]=['Watch','Try together','Try on your own'];
function studio(grade:Lesson['grade'],title:string,description:string,hint:string,transfer:string,designs:[Design,Design,Design]):Lesson{
  return {id:'posters-'+grade,world:'story',art:'poster',grade,title,version:1,description,competency:description,transfer,
    teacher:'Read the request. Try changing one strip. Ask what a visitor would do after reading each version.',
    steps:designs.map(([art,brief,a,b,c,d,why],i)=>{
      const top:Strips=(i+grade)%2?[a,c]:[c,a];
      const bottom:Strips=i===1?[b,d]:[d,b];
      const correct=(i+grade+1)%3;
      const choices=[a+' · '+d,c+' · '+b];
      choices.splice(correct,0,a+' · '+b);
      return {stage:stages[i],visual:{kind:'posters',art,brief,top,bottom,solution:[a,b]},choices,correct,hint,
        prompt:['Which sign fits?','Which poster should we put up?','Which message fits both clues?'][i],
        explanation:why};
    })};
}

export const POSTER_LESSONS=[
  studio(1,'Picture signs','Use a picture to choose a name and a clue.',
    'Name the picture. What can you see or hear it do?','Draw a pet sign. Add its name and the sound it makes.',[
      ['cat','Name it and give its sound.','Cat','Meow','Frog','Croak','A cat says meow.'],
      ['bird','Name it and give its sound.','Bird','Tweet','Cat','Meow','A bird can tweet.'],
      ['frog','Name it and give its sound.','Frog','Croak','Bird','Tweet','A frog can croak.']]),
  studio(2,'Action signs','Write a short instruction with an action and an object.',
    'Think about what to do and what to use.','Make two signs for tidying up with a different action on each.',[
      ['book','The library wants its books back.','Return','your books','Keep','your toys','Return means to give back. The library needs books.'],
      ['seed','Help new plants grow in soil.','Plant','the seeds','Eat','the stones','A seed can grow in soil when you plant it.'],
      ['cup','The cups are dirty. Make them clean.','Wash','the cups','Stack','the plates','Washing removes dirt from the cups.']]),
  studio(3,'Invitation makers','Give guests a clear time and meeting place.',
    'Check where to go and when to arrive.','Invite a friend to a pretend show. Circle the place and underline the time.',[
      ['puppet','Puppet show in the hall at noon.','Hall','12 pm','Garden','12 am','Noon means 12 pm. The show is in the hall.'],
      ['drum','Drums by the lake at four in the afternoon.','Lake','4 pm','Stage','4 am','Four in the afternoon is 4 pm. Meet at the lake.'],
      ['palette','Art in Room 2 at half past nine in the morning.','Room 2','9:30 am','Room 9','9:15 am','Half past nine is 9:30. The room number is 2.']]),
  studio(4,'Facts on display','Separate checkable details from opinions.',
    'Could two people check both claims by looking or counting?','Write two facts and one opinion about a classroom exhibit. Ask a friend to spot the opinion.',[
      ['flower','Report two facts about our flower show.','Six pots','Open at noon','Best pots','Perfect time','Visitors can count the pots and check the opening time.'],
      ['book','Give two checkable details of the book fair.','20 books','Free entry','Great books','Lovely event','We can count books and check whether entry costs money.'],
      ['train','Use two facts for the toy train display.','Two tracks','Ten seats','Cool tracks','Comfy seats','Tracks and seats can both be counted.']]),
  studio(5,'Clear directions','Edit vague notices so visitors know exactly what to do.',
    'Imagine you just arrived. Would you know exactly what, where or when?','Swap a vague sign with a partner. Replace two vague words with precise details.',[
      ['basket','Tell visitors exactly what to bring and where.','Bring fruit','to Gate 3','Bring things','to that gate','Fruit names the item. Gate 3 identifies one meeting point.'],
      ['letter','Give a specific hand-in place and deadline.','At Desk 2','by Friday noon','Over there','by later','Desk 2 and Friday noon give a named place and an exact deadline.'],
      ['ruler','Tell each team the exact supply and quantity.','Bring 3','15 cm rulers','Bring some','long things','Three sets the number. The length and item tell us which rulers to bring.']]),
];
