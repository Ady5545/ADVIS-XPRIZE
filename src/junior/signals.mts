import type {Lesson,Stage,Step} from './learning.mts';

export type SignalMode='switch'|'pattern'|'code'|'binary'|'parity';
export type CodeEntry={readonly bits:readonly number[];readonly word:string};
export type SignalVisual={
  readonly kind:'signals';readonly mode:SignalMode;readonly start:readonly number[];
  readonly solved:readonly number[];readonly target?:readonly number[];
  readonly goal?:number;readonly codes?:readonly CodeEntry[];
};

export const signalLit=(mode:SignalMode,bits:readonly number[])=>
  mode==='switch'?bits.every(Boolean):bits.some(Boolean);
export const binaryValue=(bits:readonly number[])=>
  bits.reduce((sum,b,i)=>sum+(b?1<<(bits.length-1-i):0),0);
export const parityOk=(bits:readonly number[])=>bits.filter(Boolean).length%2===0;
export const codeMatch=(bits:readonly number[],codes?:readonly CodeEntry[])=>
  codes?.find(c=>c.bits.length===bits.length&&c.bits.every((b,i)=>b===bits[i]));

const STAGES:readonly Stage[]=['Watch','Try together','Try on your own'];
type Spec=[prompt:string,visual:SignalVisual,choices:readonly [string,string,string],correct:0|1|2,hint:string,explanation:string];
function beacon(grade:Lesson['grade'],title:string,description:string,competency:string,teacher:string,transfer:string,specs:readonly [Spec,Spec,Spec]):Lesson{
  return {id:`signals-${grade}`,version:1,world:'invent',grade,art:'beacon',title,description,competency,teacher,transfer,
    steps:specs.map(([prompt,visual,choices,correct,hint,explanation],i):Step=>({stage:STAGES[i],prompt,visual,choices:[...choices],correct,hint,explanation}))};
}

const C2:readonly CodeEntry[]=[{bits:[1,0],word:'Boat'},{bits:[0,1],word:'Rock'},{bits:[1,1],word:'Dock'},{bits:[0,0],word:'Rest'}];
const C3:readonly CodeEntry[]=[{bits:[1,0,0],word:'Boat'},{bits:[0,1,0],word:'Reef'},{bits:[1,1,0],word:'Dock'},{bits:[0,0,1],word:'Fog'}];

export const SIGNAL_LESSONS:Lesson[]=[
  beacon(1,'Lighthouse switch','Close and open switches to light the lighthouse.',
    'Connect a closed switch path to turn a lighthouse lamp on and off.',
    'Have pupils trace the wire loop from battery to lamp and back before flipping switches.',
    'Use a torch switch in a dim corner. Slide it closed and open, and tell a friend when the loop is complete.',[
      ['The switch gap is open. Flip Switch 1 ON—what happens to the lamp?',{kind:'signals',mode:'switch',start:[0],solved:[1]},
        ['Lights up bright','Stays dark','Breaks the wire'],0,
        'Tap Switch 1 to close the wire gap and watch the lantern.','Closing the switch completes the wire loop so power reaches the lamp.'],
      ['The lamp shines now. Flip Switch 1 OFF—why does the light go out?',{kind:'signals',mode:'switch',start:[1],solved:[0]},
        ['Bulb shrunk','Path is broken','Wire got cold'],1,
        'Flip Switch 1 to lift the lever and look closely at the wire loop.','Opening the switch breaks the loop so power stops flowing to the lamp.'],
      ['Two switches sit along one wire. When does the lighthouse lamp light?',{kind:'signals',mode:'switch',start:[1,0],solved:[1,1]},
        ['Only Switch 1 ON','Only Switch 2 ON','Both switches ON'],2,
        'Toggle Switch 1 and Switch 2 in turn to see when the full loop closes.','In a single loop, both switches must be closed together so no gap remains.'],
    ]),
  beacon(2,'Copy the signal','Match 3-lamp harbour patterns with static bulb shapes.',
    'Read and copy multi-lamp on/off patterns accurately.',
    'Have learners read each lamp left to right as ON (sunburst) or OFF (ring) before matching.',
    'Line up three cups: upright means ON and upside-down means OFF. Ask a partner to copy your three-cup signal.',[
      ['Copy the target signal onto your tower. Which lamps must be ON?',{kind:'signals',mode:'pattern',start:[0,0,0],target:[1,0,1],solved:[1,0,1]},
        ['Lamps 1 and 2','Lamps 1 and 3','Lamps 2 and 3'],1,
        'Compare the three target shapes from left to right and toggle your lamps to match.','The target lights the first and third lamps (ON–OFF–ON), which are Lamps 1 and 3.'],
      ['Your tower starts at ON–OFF–OFF. How many lamps flip to match OFF–ON–ON?',{kind:'signals',mode:'pattern',start:[1,0,0],target:[0,1,1],solved:[0,1,1]},
        ['All 3 lamps','Only 1 lamp','2 lamps'],0,
        'Flip each lamp that differs from the target and count how many buttons you pressed.','Lamp 1 turns OFF while Lamps 2 and 3 turn ON, so all 3 lamps change.'],
      ['Match the target pattern ON–ON–OFF. Which lamp stays OFF?',{kind:'signals',mode:'pattern',start:[0,1,0],target:[1,1,0],solved:[1,1,0]},
        ['Lamp 1','Lamp 2','Lamp 3'],2,
        'Check which target slot still shows an empty ring after you copy the pattern.','In ON–ON–OFF, Lamps 1 and 2 shine while Lamp 3 stays OFF.'],
    ]),
  beacon(3,'Picture code','Send harbour messages using a lamp picture code.',
    'Encode and decode messages using a fixed multi-lamp lookup chart.',
    'Ask pupils why lighthouses and ships agree on one shared code chart before sailing.',
    'Make a four-word code card with two coins (heads = ON, tails = OFF) and signal messages silently across a table.',[
      ['Ships need the Dock signal. Set the 2 lamps using the chart—which pattern sends Dock?',{kind:'signals',mode:'code',start:[0,0],solved:[1,1],codes:C2},
        ['OFF – ON','ON – ON','ON – OFF'],1,
        'Toggle Lamp 1 and Lamp 2 until the Dock row lights up on the chart.','On the code chart, having both lamps ON stands for Dock.'],
      ['A sailor sees ON–ON–OFF. Set those 3 lamps on the tower—what message arrives?',{kind:'signals',mode:'code',start:[0,0,0],solved:[1,1,0],codes:C3},
        ['Boat','Reef','Dock'],2,
        'Flip Lamps 1 and 2 ON, leave Lamp 3 OFF, and read the matching word.','ON–ON–OFF matches the Dock entry in the three-lamp code chart.'],
      ['Switch the tower from Boat to warn ships of Fog. Which single lamp should shine?',{kind:'signals',mode:'code',start:[1,0,0],solved:[0,0,1],codes:C3},
        ['Lamp 3','Lamp 2','Lamp 1'],0,
        'Read the Fog row on the chart and test turning only that lamp ON.','Fog is coded as OFF–OFF–ON, so only Lamp 3 shines.'],
    ]),
  beacon(4,'Number beacons','Combine 4, 2 and 1 lamps to send numbers.',
    'Represent whole numbers 0–7 using binary place values (4, 2, 1).',
    'Ask why each lamp doubles the one to its right, and check that every number 0 to 7 has one pattern.',
    'Write 4, 2, and 1 on three cards. Turn cards face up to build 3, 5, and 6 for a partner to add.',[
      ['Send number 3 across the bay. Which lamps add up to 3?',{kind:'signals',mode:'binary',start:[0,0,0],goal:3,solved:[0,1,1]},
        ['4 and 1','2 and 1','4 and 2'],1,
        'Look at the dot counts under 4, 2, and 1, then turn on lamps to reach the target.','Turning on the 2-lamp and 1-lamp makes 2 + 1 = 3.'],
      ['Build target 5 on the 4-2-1 tower. Which lamps are ON?',{kind:'signals',mode:'binary',start:[0,0,0],goal:5,solved:[1,0,1]},
        ['4 and 1','4 and 2','2 and 1'],0,
        'Start with the largest lamp not over 5, then test adding another lamp.','Lamp 4 plus Lamp 1 equals 4 + 1 = 5.'],
      ['Light the lamps to send 6. Which ON/OFF pattern shows 6?',{kind:'signals',mode:'binary',start:[0,0,0],goal:6,solved:[1,1,0]},
        ['ON – OFF – ON','OFF – ON – ON','ON – ON – OFF'],2,
        'Test turning on lamps until the tower total matches 6, then read left to right.','4 + 2 = 6, so the 4 and 2 lamps are ON and the 1 lamp is OFF.'],
    ]),
  beacon(5,'Even check light','Add a check light to spot flipped signals in fog.',
    'Use an even parity check light to keep total ON lamps even and detect errors.',
    'Have learners count all four lit lamps together. An odd total flags an error. An even total can miss two flipped lights.',
    'Set four coins in a row: three for a message and one check coin to keep total heads even. Let a friend flip one coin for you to spot.',[
      ['Lamps A–C show 1 ON light. To keep the total ON count EVEN, what must Check be?',{kind:'signals',mode:'parity',start:[1,0,0,0],solved:[1,0,0,1]},
        ['OFF (total 1)','ON (total 2)','Removed'],1,
        'Toggle Check and watch when the total ON count becomes an even number.','With 1 signal lamp ON, turning Check ON makes 2 ON lights altogether, which is even.'],
      ['Lamps A and C are ON (2 lights), and Check is ON by mistake. Fix Check so the total is EVEN.',{kind:'signals',mode:'parity',start:[1,0,1,1],solved:[1,0,1,0]},
        ['Turn Check OFF','Keep Check ON','Turn Lamp B ON'],0,
        'Leave A and C alone and flip Check to see whether 2 or 3 is even.','Lamps A and C already make 2 (even), so Check must be OFF to keep the total at 2.'],
      ['Storm fog hits! A ship sees ON–ON–ON and Check OFF (3 ON). What does the check rule show?',{kind:'signals',mode:'parity',start:[1,1,1,0],solved:[1,1,1,0]},
        ['Valid — 3 is even','Valid — Check is OFF','Error — total ON is odd'],2,
        'Count all ON lamps across A, B, C, and Check, then test if that count is even or odd.','Three ON lights is odd, breaking the even-check rule and warning of an error.'],
    ]),
];
