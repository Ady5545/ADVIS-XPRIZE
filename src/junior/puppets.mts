import type {Lesson,Stage} from './learning.mts';

export type PuppetFace='neutral'|'happy'|'sad'|'surprised';
export type PuppetPose='stand'|'wave'|'bow'|'jump';
export type PuppetProp='none'|'umbrella'|'lantern'|'drum';
export type PuppetSpot='left'|'center'|'right';
export type PuppetCue='plain'|'hush'|'spotlight'|'confetti';

export type PuppetVisual=
  |{kind:'puppets';mode:'face';scene:'gift'|'spill'|'pop';options:readonly ('happy'|'sad'|'surprised')[];goal:'happy'|'sad'|'surprised'}
  |{kind:'puppets';mode:'pose';scene:'welcome'|'applause'|'puddle';options:readonly ('wave'|'bow'|'jump')[];goal:'wave'|'bow'|'jump'}
  |{kind:'puppets';mode:'prop';scene:'rain'|'night'|'music';options:readonly ('umbrella'|'lantern'|'drum')[];goal:'umbrella'|'lantern'|'drum'}
  |{kind:'puppets';mode:'spot';scene:'beam'|'door'|'duet';start:PuppetSpot;options:readonly PuppetSpot[];goal:PuppetSpot}
  |{kind:'puppets';mode:'cue';scene:'sleeper'|'hero'|'finale';options:readonly ('hush'|'spotlight'|'confetti')[];goal:'hush'|'spotlight'|'confetti'};

export const PUPPET_LABELS:Record<string,string>={
  neutral:'Neutral',happy:'Happy',sad:'Sad',surprised:'Surprised',
  stand:'Standing',wave:'Wave',bow:'Bow',jump:'Jump',
  none:'No prop',umbrella:'Umbrella',lantern:'Lantern',drum:'Drum',
  left:'Left',center:'Center',right:'Right',
  plain:'Normal light',hush:'Moonlight hush',spotlight:'Gold spotlight',confetti:'Party confetti',
};

const STAGES:readonly Stage[]=['Watch','Try together','Try on your own'];
type Spec={prompt:string;visual:PuppetVisual;choices:readonly [string,string,string];correct:0|1|2;hint:string;explanation:string};

function puppetLesson(grade:Lesson['grade'],title:string,description:string,teacher:string,transfer:string,steps:[Spec,Spec,Spec]):Lesson{
  return {
    id:'puppets-'+grade,version:1,world:'creative',grade,title,description,competency:description,
    art:'puppet',teacher,transfer,
    steps:steps.map((s,i)=>({stage:STAGES[i],prompt:s.prompt,visual:s.visual,choices:[...s.choices],correct:s.correct,hint:s.hint,explanation:s.explanation})),
  };
}

export const PUPPET_LESSONS:Lesson[]=[
  puppetLesson(1,'Puppet faces','Match a puppet’s facial expression to the story moment on stage.',
    'Ask learners to show the feeling on their own faces first, then check Pip’s eyebrows and mouth on stage.',
    'Make a paper-plate or sock puppet and act out happy, sad, and surprised moments for a partner to guess.',[
      {prompt:'Pip loves the gift! Which face shows a big smile?',
        visual:{kind:'puppets',mode:'face',scene:'gift',options:['happy','sad','surprised'],goal:'happy'},choices:['Happy','Sad','Surprised'],correct:0,
        hint:'Tap each face button and look at the brightly wrapped gift beside Pip.',explanation:'A wide grin and rosy cheeks show Pip is happy to see a gift.'},
      {prompt:'Pip feels like crying over the dropped ice cream. Which face fits?',
        visual:{kind:'puppets',mode:'face',scene:'spill',options:['happy','surprised','sad'],goal:'sad'},choices:['Happy','Surprised','Sad'],correct:2,
        hint:'Look at the spilled scoop on the floor, then test each expression on Pip.',explanation:'Droopy brows, a frown, and a teardrop show Pip feels sad about the spill.'},
      {prompt:'A star pops out! Which face shows wide eyes and a round, open mouth?',
        visual:{kind:'puppets',mode:'face',scene:'pop',options:['sad','surprised','happy'],goal:'surprised'},choices:['Sad','Surprised','Happy'],correct:1,
        hint:'Watch what just popped out of the box and test which mouth and eyes fit best.',explanation:'Wide eyes, raised brows, and an O-shaped mouth show Pip is surprised.'},
    ]),
  puppetLesson(2,'Puppet poses','Choose an expressive body pose to match what happens on stage.',
    'Invite learners to act out greeting, leaping, and thanking with their hands as puppets before choosing.',
    'Put on a three-pose silent finger-puppet show: greet a friend, leap over a pencil river, and take a bow.',[
      {prompt:'A friend peeks through the open stage doorway! Which pose greets them?',
        visual:{kind:'puppets',mode:'pose',scene:'welcome',options:['bow','wave','jump'],goal:'wave'},choices:['Bow','Wave','Jump'],correct:1,
        hint:'Look at the open doorway sign and test which arm motion greets someone arriving.',explanation:'Raising one hand high to wave welcomes friends and the audience to the stage.'},
      {prompt:'Clapping hands and roses fill the front edge! How does Pip thank the crowd?',
        visual:{kind:'puppets',mode:'pose',scene:'applause',options:['wave','jump','bow'],goal:'bow'},choices:['Wave','Jump','Bow'],correct:2,
        hint:'Look at the clapping hands and roses at the front edge, then try each pose.',explanation:'Leaning forward with arms swept wide in a bow thanks a cheering audience.'},
      {prompt:'A wide blue puddle sits right under Pip’s boots! Which pose clears it?',
        visual:{kind:'puppets',mode:'pose',scene:'puddle',options:['jump','bow','wave'],goal:'jump'},choices:['Jump','Bow','Wave'],correct:0,
        hint:'Check what sits right under Pip’s boots and test which pose lifts off the floor.',explanation:'Springing upward into a jump lifts both boots clear over the stage puddle.'},
    ]),
  puppetLesson(3,'Props on stage','Pick the right stage prop to match the backdrop and scene.',
    'Have children link the backdrop clues—rain, night sky, or music notes—to what the puppet holds.',
    'Cut three small cardboard props (umbrella, lantern, drum) and tape them to pencils to act out scenes.',[
      {prompt:'Raindrops are falling from the clouds! Which prop keeps Pip dry on stage?',
        visual:{kind:'puppets',mode:'prop',scene:'rain',options:['lantern','drum','umbrella'],goal:'umbrella'},choices:['Lantern','Drum','Umbrella'],correct:2,
        hint:'Look at the sky behind Pip and test which prop shields from above.',explanation:'An open umbrella held overhead blocks the falling raindrops from wetting Pip.'},
      {prompt:'The stage turns dark under the moon and stars. Which prop lights Pip’s way?',
        visual:{kind:'puppets',mode:'prop',scene:'night',options:['lantern','umbrella','drum'],goal:'lantern'},choices:['Lantern','Umbrella','Drum'],correct:0,
        hint:'Notice how dark the night backdrop is and test which prop lights the stage.',explanation:'A glowing lantern casts warm golden light across the dark night stage.'},
      {prompt:'Colourful music notes float across the backdrop! Which prop joins the song?',
        visual:{kind:'puppets',mode:'prop',scene:'music',options:['umbrella','drum','lantern'],goal:'drum'},choices:['Umbrella','Drum','Lantern'],correct:1,
        hint:'Look at the floating music notes and test which prop makes rhythm and beats.',explanation:'A hand drum with sticks lets Pip keep a lively beat with the music.'},
    ]),
  puppetLesson(4,'Stage blocking','Place a puppet in the best spot for light, props, and balance.',
    'Explain that stage blocking means placing puppets clearly in light, beside props, or balanced with partners.',
    'Arrange two toys on a table stage in three scenes: solo center light, beside a book prop, and a balanced duet.',[
      {prompt:'A bright beam shines on the middle of the stage. Where should Pip stand?',
        visual:{kind:'puppets',mode:'spot',scene:'beam',start:'left',options:['left','center','right'],goal:'center'},choices:['Left','Center','Right'],correct:1,
        hint:'Move Pip across the floor marks until Pip stands squarely inside the bright beam.',explanation:'Standing in the center places Pip right inside the main spotlight beam.'},
      {prompt:'Pip needs to knock on the tall castle door. Which stage spot puts Pip beside it?',
        visual:{kind:'puppets',mode:'spot',scene:'door',start:'right',options:['left','center','right'],goal:'left'},choices:['Left','Center','Right'],correct:0,
        hint:'Check which side of the stage holds the castle door and test moving Pip there.',explanation:'Moving to the left stage spot places Pip right beside the castle door.'},
      {prompt:'Buddy Owl already stands on the left. Where should Pip stand to balance the duet?',
        visual:{kind:'puppets',mode:'spot',scene:'duet',start:'center',options:['left','center','right'],goal:'right'},choices:['Left','Center','Right'],correct:2,
        hint:'Try all three spots and find where both puppets have open space without crowding.',explanation:'With Buddy Owl on the left, standing on the right balances both sides of the stage.'},
    ]),
  puppetLesson(5,'Stage cues and mood','Choose lighting and stage cues that match the drama of the moment.',
    'Discuss how directors combine lighting and visual cues to tell the audience when a scene is quiet, dramatic, or festive.',
    'Use a torch and coloured paper scraps at home to direct a quiet entrance, hero beam, and confetti finale.',[
      {prompt:'A tiny cat sleeps on a cushion while Pip tiptoes past. Which stage cue fits?',
        visual:{kind:'puppets',mode:'cue',scene:'sleeper',options:['spotlight','confetti','hush'],goal:'hush'},choices:['Gold spotlight','Party confetti','Moonlight hush'],correct:2,
        hint:'Look at the sleeping cat on the cushion and test which cue feels calm and quiet.',explanation:'Soft blue moonlight and quiet hush waves keep the scene gentle so the cat stays asleep.'},
      {prompt:'Pip wears a starry cape, ready for a grand entrance! Which cue highlights the hero?',
        visual:{kind:'puppets',mode:'cue',scene:'hero',options:['spotlight','hush','confetti'],goal:'spotlight'},choices:['Gold spotlight','Moonlight hush','Party confetti'],correct:0,
        hint:'Test the cues to see which one focuses dramatic light right onto the hero.',explanation:'A bright gold spotlight cuts through the dim stage to focus every eye on the hero.'},
      {prompt:'The finale banner drops as Pip takes a final bow! Which cue ends the show?',
        visual:{kind:'puppets',mode:'cue',scene:'finale',options:['hush','confetti','spotlight'],goal:'confetti'},choices:['Moonlight hush','Party confetti','Gold spotlight'],correct:1,
        hint:'Check the celebration banner overhead and test which cue bursts with festive celebration.',explanation:'Falling confetti and twinkling stars give the puppet show a joyful grand finale.'},
    ]),
];
