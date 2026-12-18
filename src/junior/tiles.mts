import type {Lesson,Stage} from './learning.mts';

export type TileShape='tri'|'sq'|'dia'|'hex'|'trap'|'rtri'|'pent'|'oct'|'circ';
export type TileVisual=
  |{kind:'tiles';mode:'fit';scene:'rocket'|'boat'|'flower';options:readonly TileShape[];goal:TileShape}
  |{kind:'tiles';mode:'border';strip:readonly (TileShape|null)[];options:readonly TileShape[];goal:TileShape}
  |{kind:'tiles';mode:'turn';scene:'roof'|'square'|'arch';startTurns:number;goalTurns:number}
  |{kind:'tiles';mode:'fill';piece:'trap'|'dia'|'tri';preset:number;goal:number;max:number}
  |{kind:'tiles';mode:'tess';options:readonly TileShape[];goal:TileShape};

export const TILE_LABELS:Record<TileShape,string>={
  tri:'Triangle',sq:'Square',dia:'Diamond',hex:'Hexagon',trap:'Trapezoid',
  rtri:'Right triangle',pent:'Pentagon',oct:'Octagon',circ:'Circle',
};

const stages:Stage[]=['Watch','Try together','Try on your own'];
type Spec={prompt:string;visual:TileVisual;choices:readonly [string,string,string];correct:0|1|2;hint:string;explanation:string};

function mosaic(grade:Lesson['grade'],title:string,description:string,teacher:string,transfer:string,steps:[Spec,Spec,Spec]):Lesson{
  return {
    id:'tiles-'+grade,version:1,world:'creative',grade,title,description,competency:description,
    art:'mosaic',teacher,transfer,
    steps:steps.map((s,i)=>({stage:stages[i],prompt:s.prompt,visual:s.visual,choices:[...s.choices],correct:s.correct,hint:s.hint,explanation:s.explanation})),
  };
}

export const TILE_LESSONS:Lesson[]=[
  mosaic(1,'Picture mosaics','Fit colourful shape tiles into a picture outline.',
    'Let learners place each candidate tile on the dashed outline and check if corners and edges match.',
    'Cut paper triangles, squares and hexagons to fill a drawn rocket or flower outline without overhang.',[
      {prompt:'Try tiles on the rocket tip. Which shape fits the pointed nose?',
        visual:{kind:'tiles',mode:'fit',scene:'rocket',options:['hex','tri','sq'],goal:'tri'},
        choices:['Hexagon','Triangle','Square'],correct:1,
        hint:'Tap each shape button and watch which tile matches the three-sided top outline.',
        explanation:'A triangle has three straight sides that meet at a point, matching the rocket nose.'},
      {prompt:'Test tiles on the boat deck. Which shape fits the cabin outline?',
        visual:{kind:'tiles',mode:'fit',scene:'boat',options:['dia','tri','sq'],goal:'sq'},
        choices:['Diamond','Triangle','Square'],correct:2,
        hint:'Test the tiles in the cabin space and look for four equal sides and straight corners.',
        explanation:'A square has four equal straight sides and four right corners, filling the cabin cleanly.'},
      {prompt:'Fill the middle of the mosaic flower. Which tile matches the six-sided space?',
        visual:{kind:'tiles',mode:'fit',scene:'flower',options:['hex','sq','tri'],goal:'hex'},
        choices:['Hexagon','Square','Triangle'],correct:0,
        hint:'Count the straight edges around the flower centre before trying each tile.',
        explanation:'A hexagon has six equal edges, so each petal meets one side of the centre tile.'},
    ]),
  mosaic(2,'Mosaic borders','Continue repeating geometric tile borders.',
    'Say the shape names in rhythm from left to right before testing a tile in the gap.',
    'Lay out bottle caps and folded paper triangles in a repeating doorway border at home.',[
      {prompt:'Check the alternating border. Which tile finishes space 6?',
        visual:{kind:'tiles',mode:'border',strip:['sq','tri','sq','tri','sq',null],options:['sq','tri','dia'],goal:'tri'},
        choices:['Square','Triangle','Diamond'],correct:1,
        hint:'Read the border aloud from left to right and notice how two shapes take turns.',
        explanation:'Square and Triangle alternate along the border, so Triangle follows Square in space 6.'},
      {prompt:'Follow the three-tile pattern. Which shape fills space 5?',
        visual:{kind:'tiles',mode:'border',strip:['dia','dia','sq','dia',null,'sq'],options:['tri','hex','dia'],goal:'dia'},
        choices:['Triangle','Hexagon','Diamond'],correct:2,
        hint:'Look at the first three tiles as a group, then match that same trio in the second half.',
        explanation:'Each group of three is Diamond, Diamond, Square, so Diamond goes in space 5.'},
      {prompt:'Extend the three-shape mosaic strip. Which tile completes space 6?',
        visual:{kind:'tiles',mode:'border',strip:['hex','tri','sq','hex','tri',null],options:['sq','dia','tri'],goal:'sq'},
        choices:['Square','Diamond','Triangle'],correct:0,
        hint:'Find the three-tile group at the start and see which shape comes third.',
        explanation:'The repeating trio is Hexagon, Triangle, Square, so Square finishes space 6.'},
    ]),
  mosaic(3,'Quarter-turn mosaics','Rotate a tile by quarter turns so its edges lock in.',
    'Ask learners to point where the top edge moves on each 90° clockwise turn before clicking.',
    'Cut a paper right triangle, trace its outline on a page, turn it one quarter turn and trace again.',[
      {prompt:'Turn the green triangle clockwise until it caps the orange square. How many quarter turns?',
        visual:{kind:'tiles',mode:'turn',scene:'roof',startTurns:2,goalTurns:2},
        choices:['1','2','3'],correct:1,
        hint:'Tap Turn 90° one click at a time and count each click until the point faces straight up.',
        explanation:'Starting upside down takes 2 clockwise quarter turns (180°) to point straight up.'},
      {prompt:'Turn the coral triangle clockwise to complete the square. How many quarter turns?',
        visual:{kind:'tiles',mode:'turn',scene:'square',startTurns:1,goalTurns:3},
        choices:['1','2','3'],correct:2,
        hint:'Watch the long diagonal edge turn clockwise until both halves form one neat square.',
        explanation:'Turning clockwise 3 quarter turns (270°) locks the coral triangle against the teal half.'},
      {prompt:'Turn the coral trapezoid clockwise to close the top arch. How many quarter turns?',
        visual:{kind:'tiles',mode:'turn',scene:'arch',startTurns:3,goalTurns:1},
        choices:['1','2','3'],correct:0,
        hint:'Turn the coral tile clockwise until its flat base meets the amber base cleanly.',
        explanation:'Just 1 clockwise quarter turn (90°) swings the trapezoid upright onto the top half.'},
    ]),
  mosaic(4,'Fill the hexagon','Combine smaller tiles to cover a hexagon mosaic.',
    'Compare how many smaller tiles make one whole hexagon before moving from halves to thirds and sixths.',
    'Draw a big hexagon on paper, fold it in half, and colour two matching trapezoids.',[
      {prompt:'Add red trapezoids to the hexagon frame. How many fill it with no gaps?',
        visual:{kind:'tiles',mode:'fill',piece:'trap',preset:0,goal:2,max:3},
        choices:['3','2','4'],correct:1,
        hint:'Add tiles one at a time until the outline is full without any tile sticking out.',
        explanation:'Each trapezoid covers half of the hexagon, so 2 trapezoids fill the whole frame.'},
      {prompt:'Cover the hexagon using blue diamonds. How many diamonds fill the whole frame?',
        visual:{kind:'tiles',mode:'fill',piece:'dia',preset:0,goal:3,max:4},
        choices:['3','2','6'],correct:0,
        hint:'Count each blue diamond as you add it until the whole centre is covered.',
        explanation:'Three 60° diamonds meet neatly at the centre to fill all 360° of the hexagon.'},
      {prompt:'One trapezoid fills the top half. How many green triangles fill the bottom half?',
        visual:{kind:'tiles',mode:'fill',piece:'tri',preset:3,goal:3,max:4},
        choices:['2','4','3'],correct:2,
        hint:'Add green triangles into the open bottom half until no white space remains.',
        explanation:'Three equilateral triangles fit side by side to fill one half of a hexagon.'},
    ]),
  mosaic(5,'Tessellate with no gaps','Test which shapes tile flat with zero gaps or overlaps.',
    'Focus on the centre vertex where corners meet. Shapes tessellate when their angles add to 360°.',
    'Trace around a cardboard square or hexagon repeatedly on scrap paper to test if any gaps appear.',[
      {prompt:'Test tiles around the centre dot. Which shape tiles flat with no gaps?',
        visual:{kind:'tiles',mode:'tess',options:['sq','pent','circ'],goal:'sq'},
        choices:['Square','Pentagon','Circle'],correct:0,
        hint:'Test each shape around the centre dot and check which leaves zero open gaps.',
        explanation:'Four 90° square corners add up to 360°, meeting cleanly with no gaps.'},
      {prompt:'Three tiles meet at a corner. Which shape fills all 360° with no wedge gap?',
        visual:{kind:'tiles',mode:'tess',options:['pent','hex','oct'],goal:'hex'},
        choices:['Pentagon','Hexagon','Octagon'],correct:1,
        hint:'Try each tile and look closely for any glowing wedge gap between the edges.',
        explanation:'Three 120° hexagon corners make 360°, while pentagons and octagons leave wedge gaps.'},
      {prompt:'Six pointy tiles meet at one point. Which shape tessellates smoothly?',
        visual:{kind:'tiles',mode:'tess',options:['pent','circ','tri'],goal:'tri'},
        choices:['Pentagon','Circle','Triangle'],correct:2,
        hint:'Test the shapes around the vertex until six edges meet seamlessly at the dot.',
        explanation:'Six 60° equilateral triangle corners total 360°, tiling around the vertex without gaps.'},
    ]),
];
