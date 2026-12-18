import type {Lesson,Stage,Token} from './learning.mts';

type Line=[string,string,string];
export type EditVisual={kind:'edits';icon:Token;draft:Line;swaps:Line;fix:number};
export function editLine(v:EditVisual,slot:number|null){
  return v.draft.map((part,i)=>i===slot?v.swaps[i]:part).join(' ')+'.';
}
type Proof=[icon:Token,draft:Line,swaps:Line,fix:number,reason:string];
const stages:Stage[]=['Watch','Try together','Try on your own'];
function desk(grade:Lesson['grade'],title:string,description:string,hint:string,transfer:string,proofs:[Proof,Proof,Proof]):Lesson{
  return {id:'edits-'+grade,version:1,world:'story',grade,title,description,competency:description,art:'eraser',transfer,
    teacher:'Read the draft aloud. Change just one part and ask children to explain what the change does.',
    steps:proofs.map(([icon,draft,swaps,fix,reason],i)=>{
      const visual:EditVisual={kind:'edits',icon,draft,swaps,fix};
      return {stage:stages[i],visual,hint,correct:fix,choices:swaps,
        prompt:['Which change fixes the line?','Which swap makes this right?','Which edit should we keep?'][i],
        explanation:editLine(visual,fix)+' '+reason};
    })};
}

export const EDIT_LESSONS=[
  desk(1,'Capital letter rescue','Spot a missing capital at the start or in a name.',
    'Look for the first word or a person’s name.',
    'Write your name and a pet’s name. Circle their first letters.',[
      ['cat',['a','cat','naps'],['A','Cat','Naps'],0,'Start a sentence with a capital.'],
      ['book',['I','read with','tara'],['i','Read with','Tara'],2,'Tara is a name.'],
      ['hat',['My friend','dev','has a hat'],['my friend','Dev','Has a hat'],1,'Dev starts with a capital D.']]),
  desk(2,'One or many','Repair the word that tells us about more than one thing.',
    'Find the number. Check whether the naming word fits it.',
    'Draw one box and then three boxes. Write a label for each picture.',[
      ['apple',['I see','two','apple'],['i see','Two','apples'],2,'Two means more than one apple.'],
      ['shelf',['Three box','sit','on a shelf'],['Three boxes','sits','on a shelves'],0,'Add es after the x in box.'],
      ['leaf',['Five','leaf','fall'],['Six','leaves','falls'],1,'More than one leaf becomes leaves.']]),
  desk(3,'Make the verb fit','Match each action with the person or thing doing it.',
    'Who does the action? Read the line with that subject and the verb together.',
    'Write a sentence about one bird. Rewrite it for two birds and underline the changed verb.',[
      ['frog',['The frog','jump','into water'],['A frog','jumps','into a pond'],1,'One frog jumps.'],
      ['train',['At noon','the trains','arrives'],['At dusk','two trains','arrive'],2,'Several trains arrive.'],
      ['drum',['We plays','the drum','at school'],['We play','three drums','at home'],0,'Use play after the word we.']]),
  desk(4,'Words that sound alike','Use the meaning of a sentence to fix a sound-alike.',
    'Say the words, then ask what each spelling means in this sentence.',
    'Draw a pair of pears. Write a caption using both pair and pear.',[
      ['sun',['The son','shines','in the sky'],['The sun','glows','above us'],0,'The sun gives us light. A son is a child.'],
      ['boat',['The boat','sails on','the see'],['A boat','floats on','the sea'],2,'Sea names a body of water. See means to look.'],
      ['flower',['Bees visit','a flour','for nectar'],['A bee visits','a flower','for food'],1,'Flowers have nectar. Flour is used in baking.']]),
  desk(5,'The ownership mark','Place an apostrophe to show who owns something.',
    'Find the owner. For one owner add ’s. For a plural already ending in s, add just the apostrophe.',
    'Draw a bag shared by two players. Label it, then change the label for a single owner.',[
      ['hat',['One','girls','hat fell'],['A','girl’s','cap fell'],1,'One girl owns the hat.'],
      ['bird',['Two birds','shared nest','is high'],['Two birds’','small nest','is low'],0,'Both birds share the nest. Put the apostrophe after the plural s.'],
      ['book',['I found','the','childrens books'],['We found','some','children’s books'],2,'Children is already plural and ends in n, so add ’s.']]),
];
