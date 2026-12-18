import type {Lesson,Stage,Step} from './learning.mts';

export type BeltMode='off'|'straight'|'crossed';
export type WheelSize=1|2|3;
export type DriveState={readonly belt:BeltMode;readonly drive:WheelSize;readonly fan:WheelSize;readonly turns:number};
export type BeltVisual=DriveState&{
  readonly kind:'belts';
  readonly solved:DriveState;
  readonly canCross?:boolean;
  readonly canSize?:boolean;
};

export function fanOutput({belt,drive,fan,turns}:DriveState):number{
  const dir=belt==='straight'?1:belt==='crossed'?-1:0;
  return turns*(drive/fan)*dir;
}

export function fmtTurns(v:number):string{
  const abs=Math.abs(v),whole=Math.floor(abs+1e-6),rem=Math.round((abs-whole)*6);
  const frac=rem===3?'1/2':rem===2?'1/3':rem===4?'2/3':'';
  return frac?(whole?`${whole} ${frac}`:frac):String(whole);
}

type BeltStep=Omit<Step,'stage'|'visual'>&{readonly visual:BeltVisual};
const STAGES:readonly Stage[]=['Watch','Try together','Try on your own'];

function beltLesson(
  grade:Lesson['grade'],title:string,description:string,competency:string,teacher:string,transfer:string,
  steps:readonly [BeltStep,BeltStep,BeltStep],
):Lesson{
  return {
    id:`belts-${grade}`,version:1,world:'invent',grade,art:'pulley',
    title,description,competency,teacher,transfer,
    steps:steps.map((s,i):Step=>({...s,stage:STAGES[i]})),
  };
}

export const BELT_LESSONS:Lesson[]=[
  beltLesson(1,'Belt the fan','Connect a belt so turning one wheel spins the toy fan.',
    'Predict and test how a connecting belt transfers motion from a driver wheel to a fan.',
    'Let pupils turn the handle with the belt off, then put the belt on. Ask them to watch the fan blades before choosing.',
    'Loop a rubber band around two bottle caps on cardboard. Turn one cap and check when the other spins.',[
      {prompt:'There is no belt on the wheels. If you turn the handle 3 times, what does the fan do?',
        visual:{kind:'belts',belt:'off',drive:2,fan:2,turns:0,solved:{belt:'off',drive:2,fan:2,turns:3}},
        choices:['Spins 3 times','Stays still','Spins backwards'],correct:1,
        hint:'Check the dashed gap between the wheels, then try turning the handle.',
        explanation:'Without a belt to carry the push, the fan stays still at 0 turns.'},
      {prompt:'Put on the straight belt and turn the handle 2 times clockwise. How many turns does the fan make?',
        visual:{kind:'belts',belt:'off',drive:2,fan:2,turns:0,solved:{belt:'straight',drive:2,fan:2,turns:2}},
        choices:['2','0','4'],correct:0,
        hint:'Tap Straight to join the equal wheels, then turn clockwise twice and read the fan.',
        explanation:'The straight belt links both equal wheels, so 2 handle turns make 2 fan turns.'},
      {prompt:'The fan spins when you turn the handle. How do you keep turning the handle while stopping the fan?',
        visual:{kind:'belts',belt:'straight',drive:2,fan:2,turns:0,solved:{belt:'off',drive:2,fan:2,turns:2}},
        choices:['Turn faster','Use a bigger wheel','Take off the belt'],correct:2,
        hint:'Try removing the link between the two wheels and turning the handle again.',
        explanation:'Taking off the belt breaks the link, so the handle turns freely while the fan stops.'},
    ]),
  beltLesson(2,'Which way does it spin?','Compare straight and crossed belts to reverse fan direction.',
    'Predict whether a driven wheel turns the same way or opposite way from belt shape.',
    'Trace the top of the belt with a finger in both setups. Notice whether the top belt runs straight across or crosses.',
    'Loop string straight around two tins, then twist it into an X. Turn one tin clockwise and watch an arrow on the other.',[
      {prompt:'With a straight belt, turn the handle clockwise (↻). Which way does the fan spin?',
        visual:{kind:'belts',belt:'straight',drive:2,fan:2,turns:0,canCross:true,solved:{belt:'straight',drive:2,fan:2,turns:2}},
        choices:['Opposite way (↺)','Same way (↻)','Does not move'],correct:1,
        hint:'Follow the top belt line across and watch the arrow on the fan.',
        explanation:'A straight belt pulls the top of both wheels together, so the fan turns the same way (↻).'},
      {prompt:'Switch to a crossed X-belt and turn the handle clockwise (↻). Which way does the fan turn?',
        visual:{kind:'belts',belt:'crossed',drive:2,fan:2,turns:0,canCross:true,solved:{belt:'crossed',drive:2,fan:2,turns:2}},
        choices:['Opposite way (↺)','Same way (↻)','Stops at once'],correct:0,
        hint:'Notice how the belt crosses from top to bottom, then turn clockwise to test.',
        explanation:'A crossed belt pulls the bottom of the fan wheel, reversing it to the opposite way (↺).'},
      {prompt:'You turn the handle counter-clockwise (↺) and want the fan to spin clockwise (↻). Which belt makes them go opposite ways?',
        visual:{kind:'belts',belt:'straight',drive:2,fan:2,turns:0,canCross:true,solved:{belt:'crossed',drive:2,fan:2,turns:-2}},
        choices:['Straight belt','No belt','Crossed belt'],correct:2,
        hint:'Test both belt shapes while turning ↺ and look for opposite arrows.',
        explanation:'A crossed belt reverses the motion, so turning ↺ drives the fan ↻.'},
    ]),
  beltLesson(3,'Big wheel, small wheel','Explore how changing wheel sizes makes the fan spin faster or slower.',
    'Compare driven speed when the driver wheel is larger, smaller, or equal to the fan wheel.',
    'Have learners count how far the marked fan blade moves during just one turn of the handle.',
    'Trace a large lid and a small coin on paper. Roll the coin around the lid edge and count how many times it turns.',[
      {prompt:'A large wheel (L) drives a small fan wheel (S). Compared to the handle, how fast does the fan spin?',
        visual:{kind:'belts',belt:'straight',drive:3,fan:1,turns:0,canSize:true,solved:{belt:'straight',drive:3,fan:1,turns:1}},
        choices:['Slower than handle','Same speed','Faster than handle'],correct:2,
        hint:'Turn the large handle once and compare the handle turn count with the fan turn count.',
        explanation:'One turn of the large wheel pulls enough belt to spin the small wheel 3 times, so it runs faster.'},
      {prompt:'Now a small wheel (S) drives a large fan wheel (L). Give the handle 1 turn. How does the fan spin?',
        visual:{kind:'belts',belt:'straight',drive:1,fan:3,turns:0,canSize:true,solved:{belt:'straight',drive:1,fan:3,turns:1}},
        choices:['Slower, under 1 turn','Faster, 3 turns','Same, 1 turn'],correct:0,
        hint:'Watch the marked blade after one handle turn to see if it finishes a full circle.',
        explanation:'The small wheel pulls a short length of belt, turning the large fan 1/3 of a turn (slower).'},
      {prompt:'Both wheels are medium (M). To make the fan spin as fast as possible for each handle turn, what should you pick?',
        visual:{kind:'belts',belt:'straight',drive:2,fan:2,turns:0,canSize:true,solved:{belt:'straight',drive:3,fan:1,turns:1}},
        choices:['Driver S, Fan L','Driver L, Fan S','Driver M, Fan M'],correct:1,
        hint:'Test making the driver bigger and the fan wheel smaller, then turn once.',
        explanation:'A large driver (L) with a small fan wheel (S) gives the most fan turns per handle turn.'},
    ]),
  beltLesson(4,'Count the turns','Use wheel size ratios to predict exact fan turns.',
    'Calculate and verify whole-number turn ratios between driver and fan pulleys.',
    'Write the wheel sizes (S=1, M=2, L=3) on the board. Show that one M turn moves twice as much belt as one S turn.',
    'Draw a 2-unit circle and a 1-unit circle on card. Mark equal steps along both edges and match step for step.',[
      {prompt:'Medium wheel (2×) drives Small wheel (1×). If you turn the handle 3 times, how many turns does the fan make?',
        visual:{kind:'belts',belt:'straight',drive:2,fan:1,turns:0,canSize:true,solved:{belt:'straight',drive:2,fan:1,turns:3}},
        choices:['3','6','5'],correct:1,
        hint:'Turn the handle once to find the fan turns per handle turn, then repeat to three.',
        explanation:'Each 2× handle turn drives the 1× fan 2 times, so 3 handle turns make 3 × 2 = 6 fan turns.'},
      {prompt:'Small wheel (1×) drives Medium wheel (2×). How many handle turns give the fan 2 full turns?',
        visual:{kind:'belts',belt:'straight',drive:1,fan:2,turns:0,canSize:true,solved:{belt:'straight',drive:1,fan:2,turns:4}},
        choices:['4','2','1'],correct:0,
        hint:'Keep turning the handle clockwise until the fan readout reaches two whole turns.',
        explanation:'Two 1× handle turns make 1 turn of the 2× fan, so 4 handle turns produce 2 fan turns.'},
      {prompt:'Large wheel (3×) drives Small wheel (1×). Turn the handle 2 times. How many fan turns is that?',
        visual:{kind:'belts',belt:'straight',drive:3,fan:1,turns:0,canSize:true,solved:{belt:'straight',drive:3,fan:1,turns:2}},
        choices:['5','3','6'],correct:2,
        hint:'Find how many fan turns one L handle turn gives, then double it.',
        explanation:'A 3× driver spins a 1× fan 3 times per turn, so 2 turns give 2 × 3 = 6 fan turns.'},
    ]),
  beltLesson(5,'Fix the fan drive','Diagnose and configure belt type and wheel sizes to meet a fan target.',
    'Debug belt connection, direction, and pulley ratio together to reach an exact target output.',
    'Ask pupils to identify which single thing is wrong first—connection, direction, or speed—before adjusting the drive.',
    'Sketch a broken pulley fan for a friend with one wrong belt or wheel size. Ask them to circle what to fix.',[
      {prompt:'Belt is off and wheels are S → M. Target: 2 clockwise handle turns spin the fan 4 turns clockwise. Which setup fixes it?',
        visual:{kind:'belts',belt:'off',drive:1,fan:2,turns:0,canCross:true,canSize:true,solved:{belt:'straight',drive:2,fan:1,turns:2}},
        choices:['Straight, M → S','Crossed, M → S','Straight, L → M'],correct:0,
        hint:'You need same direction (↻) and double turns per handle turn. Test your choice!',
        explanation:'A straight belt keeps clockwise ↻ motion, and M (2×) driving S (1×) doubles 2 turns into 4.'},
      {prompt:'Right now, 1 clockwise turn spins the fan 1 turn clockwise. Target: 3 turns opposite (↺). What setup fixes both?',
        visual:{kind:'belts',belt:'straight',drive:2,fan:2,turns:0,canCross:true,canSize:true,solved:{belt:'crossed',drive:3,fan:1,turns:1}},
        choices:['Straight, L → S','Crossed, L → S','Crossed, S → L'],correct:1,
        hint:'Change the belt to reverse the arrow, and pick wheels with a 3-to-1 size ratio.',
        explanation:'A crossed belt flips ↻ to ↺, and L (3×) to S (1×) makes 1 handle turn give 3 opposite fan turns.'},
      {prompt:'Current drive: Crossed, L → M. Target: 3 clockwise handle turns give 1 fan turn opposite (↺). What is the right drive?',
        visual:{kind:'belts',belt:'crossed',drive:3,fan:2,turns:0,canCross:true,canSize:true,solved:{belt:'crossed',drive:1,fan:3,turns:3}},
        choices:['Straight, S → L','Crossed, M → L','Crossed, S → L'],correct:2,
        hint:'Keep the reverse belt and test which small-to-large pair reaches one whole turn after three handle turns.',
        explanation:'Crossed keeps opposite ↺ spin, and S (1×) driving L (3×) needs 3 handle turns for 1 fan turn.'},
    ]),
];
