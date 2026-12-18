import type {Lesson,Stage} from './learning.mts';

export type PoemVisual={
  kind:'poems';
  lines:string[];
  options:string[];
  sounds:string[];
  solution:number;
  picture:'cat'|'bird'|'sun'|'flower'|'star'|'hat'|'leaf'|'apple'|'butterfly';
};
export function verseLines(v:PoemVisual,pick:number|null){
  return v.lines.map(line=>line.replace('_',pick===null?'…':v.options[pick]));
}
type Verse=[picture:PoemVisual['picture'],lines:string[],words:string[],sounds:string[],answer:number,prompt:string,explanation:string];
const stages:Stage[]=['Watch','Try together','Try on your own'];
function poem(grade:Lesson['grade'],title:string,description:string,hint:string,transfer:string,verses:[Verse,Verse,Verse]):Lesson{
  return {id:'poems-'+grade,world:'story',grade,version:1,title,description,art:'quill',transfer,competency:description,
    teacher:'Read the lines aloud, pausing at the gap. Invite a trial word. Ask which sound or picture makes the word fit.',
    steps:verses.map(([picture,lines,options,sounds,solution,prompt,explanation],i)=>({
      stage:stages[i],visual:{kind:'poems',picture,lines,options,sounds,solution},prompt,choices:options,correct:solution,explanation,hint,
    }))};
}

export const POEM_LESSONS=[
  poem(1,'Rhyming friends','Find a word that ends with the same sound.',
    'Say both words slowly. Listen for matching sounds at the end.',
    'Draw a cat and a hat. Add one more picture whose name rhymes with both.',[
      ['cat',['A sleepy cat','sits on a _.'],['box','mat','rug'],['ox','at','ug'],1,'Which word rhymes with cat?','Cat and mat both end in the sound “at”.'],
      ['sun',['Out comes the sun.','Time for some _!'],['fun','play','food'],['un','ay','ood'],0,'Which word rhymes with sun?','Sun and fun share the ending sound “un”.'],
      ['star',['A little star','shines from _.'],['here','space','far'],['ear','ace','ar'],2,'Which word rhymes with star?','Star and far end with the same sound.'],
    ]),
  poem(2,'Sounds at the start','Repeat a first sound to make a playful line.',
    'Whisper the first sound of each word. Find the one that repeats.',
    'Invent a funny animal name with two words starting with the same sound.',[
      ['bird',['Busy birds','_ by the brook.'],['sing','hop','bounce'],['s','h','b'],2,'Which action repeats the first sound in busy?','Busy, birds, bounce and brook all begin with a b sound.'],
      ['flower',['Five flowers','_ in the wind.'],['flutter','dance','wave'],['f','d','w'],0,'Which action starts like five and flowers?','Five, flowers and flutter start with an f sound.'],
      ['leaf',['Little leaves','_ on the lake.'],['float','land','rest'],['f','l','r'],1,'Which word starts like little and lake?','Little, leaves, land and lake begin with an l sound.'],
    ]),
  poem(3,'Clap the word','Break a word into syllables and count its beats.',
    'Clap once for each spoken part of the word. Count the parts, not the letters.',
    'Pick three words from a page. Draw one dot for each syllable and clap the pattern.',[
      ['apple',['A basket of _','waits by the door.'],['plums','apples','bananas'],['plums','ap·ples','ba·na·nas'],1,'Which fruit name takes two claps?','Apples has two spoken beats, ap and ples.'],
      ['butterfly',['A _ dances','over a rose.'],['bee','beetle','butterfly'],['bee','bee·tle','but·ter·fly'],2,'Which visitor has three syllables?','Butterfly has three beats, but, ter and fly.'],
      ['hat',['I wear my _','out in the rain.'],['hat','jacket','uniform'],['hat','jack·et','u·ni·form'],0,'Which word takes just one clap?','Hat has one syllable. Jacket has two and uniform has three.'],
    ]),
  poem(4,'Paint a line','Choose a comparison that matches the picture.',
    'Look at the shape and colour. Pick the comparison that shares the named feature.',
    'Draw a cloud and finish the line “My cloud looks like…” with a shape you can see.',[
      ['sun',['The sun is round','like a golden _.'],['ladder','fork','coin'],['long','pronged','round'],2,'Which comparison shows the shape of the sun?','A coin has a circular face like the sun in this picture.'],
      ['star',['A star shines bright','like a little _.'],['lamp','sock','stone'],['glows','soft','hard'],0,'Which object gives off light like a star?','A lit lamp shines in the dark, just as a star does.'],
      ['butterfly',['Two wings open','like a _.'],['ball','book','cup'],['round','opens out','hollow'],1,'What opens into two sides like wings?','An open book spreads out on both sides of its spine.'],
    ]),
  poem(5,'The rhyme code','Follow the pattern of matching line endings.',
    'Pair lines with the same letter in the code. Test the last word against its partner.',
    'Write four short lines using an ABAB rhyme pattern. Underline each pair of rhymes.',[
      ['bird',['I watch the sky','beside a tree.','A bird flies by','and sings to _.'],['me','you','us'],['ee','oo','us'],0,'ABAB means lines 2 and 4 rhyme. Which ending fits?','Sky pairs with by. Tree pairs with me, so the pattern is ABAB.'],
      ['cat',['My kitten naps','upon the maps.','She wakes at noon','and spots a _.'],['bird','kite','balloon'],['ird','ite','oon'],2,'Complete the AABB pattern. Which word ends line 4?','Naps and maps rhyme, then noon and balloon rhyme.'],
      ['flower',['Beside the lake','a flower grows.','A soft wind blows.','The petals _.'],['sway','shake','fall'],['ay','ake','all'],1,'Complete the ABBA pattern. Which ending fits?','Lake and shake frame the middle pair, grows and blows.'],
    ]),
];
