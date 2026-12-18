import type {Lesson,Stage} from './learning.mts';

export const actions={
  hop:'One little jump',fly:'Up in the sky',sing:'A tune floats out',nap:'Eyes closed, fast asleep',
  hide:'Behind the bush',dash:'A speedy run',creep:'One careful, quiet step',
  beam:'A great big smile',cry:'Tears roll down',shake:'Shivering all over',
};
type Pose=keyof typeof actions;
export type ActingVisual={kind:'acting';line:string;poses:Pose[];answer:Pose};
type Act=[line:string,answer:Pose,other:Pose,another:Pose,reason:string];
const stages:Stage[]=['Watch','Try together','Try on your own'];
function direct(grade:Lesson['grade'],title:string,description:string,hint:string,transfer:string,script:[Act,Act,Act]):Lesson{
  return {id:'acting-'+grade,version:1,world:'story',art:'clapper',grade,title,description,competency:description,
    teacher:'Let the class act the line before revealing Pip. Ask which words helped them decide.',transfer,
    steps:script.map(([line,answer,other,another,reason],i)=>{
      const correct=(grade+i)%3;
      const poses=[other,another];
      poses.splice(correct,0,answer);
      return {stage:stages[i],visual:{kind:'acting',line,poses,answer},correct,hint,explanation:reason,
        prompt:['What should Pip do?','Which action fits this line?','How should Pip act this out?'][i],
        choices:poses.map(p=>p[0].toUpperCase()+p.slice(1))};
    })};
}
export const ACTING_LESSONS=[
  direct(1,'Pip takes the stage','Match a short line to an action.',
    'Try each picture. Look at the wings, feet and eyes.',
    'Take turns pretending to be a bird. Say one word for each action.',[
      ['Pip jumps up.','hop','nap','sing','A hop is a little jump. Both feet leave the ground.'],
      ['Pip shuts both eyes to rest.','nap','fly','hop','Pip closes both eyes for a short sleep.'],
      ['Pip flaps up to the clouds.','fly','hide','cry','Wings lift Pip high into the sky.']]),
  direct(2,'Another word for it','Find a word with a similar meaning.',
    'Try swapping the action word. Does the sentence still mean the same thing?',
    'Draw a bird running fast. Write two words that would fit the drawing.',[
      ['Pip sprints across the grass.','dash','creep','hop','Sprint and dash both mean to run fast.'],
      ['Pip weeps over a lost toy.','cry','shake','beam','Weep means to cry.'],
      ['Pip grins at a friend.','beam','nap','sing','To beam at someone is to give a big smile.']]),
  direct(3,'Choose a vivid verb','Use clues about speed, movement and sound.',
    'Look for a clue about how fast, how high or how quietly Pip moves.',
    'Act out two ways of crossing a room. Ask a partner to describe the difference.',[
      ['Pip moves slowly past a sleeping kitten without a sound.','creep','dash','sing','To creep is to move quietly and carefully.'],
      ['Both feet leave the path for a moment to clear a tiny puddle.','hop','fly','nap','A quick jump over a small puddle is a hop.'],
      ['Pip opens his beak and fills the garden with a tune.','sing','cry','hide','A tune is a melody. Pip sings it.']]),
  direct(4,'Pip follows the clues','Use clues to decide what Pip does next.',
    'Imagine the next moment. What would fit everything that just happened?',
    'Write a line about a missing snack without naming a feeling. Let a friend act it out.',[
      ['The seeker calls “Ready or not!” A leafy bush stands nearby. Pip wants to stay out of sight.','hide','sing','fly','A bush can keep Pip out of sight during hide-and-seek.'],
      ['A cold wind blows through wet feathers. Pip’s beak chatters.','shake','beam','nap','The cold and chattering beak suggest a shiver.'],
      ['The race has started. Pip wants to reach the ribbon first, on foot.','dash','creep','fly','To win a running race, Pip needs speed on the ground.']]),
  direct(5,'Pip speaks in idioms','Act out what an everyday expression means.',
    'Picture the situation first. Which action shows the meaning of the whole phrase?',
    'Sketch the literal and intended meanings of “on cloud nine”. Ask a friend to explain both.',[
      ['Pip won first prize and was on cloud nine.','beam','fly','cry','On cloud nine means extremely happy. The prize explains the smile.'],
      ['After a long hike, Pip decided to catch forty winks.','nap','dash','hide','To catch forty winks means to take a short sleep.'],
      ['At the first drop of rain, Pip made a beeline for home at top speed.','dash','creep','sing','To make a beeline means to go straight to a place. Pip runs directly home.']]),
];
