import type {Lesson,Stage} from './learning.mts';

export type ReliefShape='ring'|'bars'|'frame';
export type StencilPick='cutout'|'mask'|'grille';
export type StencilGoal='leaf'|'moon'|'sun';
export type MirrorGlyph='L'|'R'|'P';
export type AlignScene='house'|'boat'|'cup';
export type LayerScene='leaf'|'beetle'|'flower';

export type PrintVisual=
  |{kind:'prints';mode:'relief';shape:ReliefShape}
  |{kind:'prints';mode:'stencil';target:StencilGoal;goal:StencilPick;options:readonly StencilPick[]}
  |{kind:'prints';mode:'mirror';letter:MirrorGlyph;startMirror:boolean;goalMirror:boolean}
  |{kind:'prints';mode:'align';scene:AlignScene;dx:number;dy:number}
  |{kind:'prints';mode:'layers';scene:LayerScene;startOrder:'base'|'detail';dx:number};

export const STENCIL_LABELS:Record<StencilPick,string>={cutout:'Cutout card',mask:'Solid mask',grille:'Slotted grille'};
const STAGES:readonly Stage[]=['Watch','Try together','Try on your own'];
type Spec=[prompt:string,visual:PrintVisual,choices:readonly [string,string,string],correct:0|1|2,hint:string,explanation:string];

function workshop(grade:Lesson['grade'],title:string,description:string,teacher:string,transfer:string,steps:[Spec,Spec,Spec]):Lesson{
  return {
    id:'prints-'+grade,version:1,world:'creative',grade,title,description,competency:description,art:'roller',teacher,transfer,
    steps:steps.map(([prompt,visual,choices,correct,hint,explanation],i)=>({stage:STAGES[i],prompt,visual,choices:[...choices],correct,hint,explanation})),
  };
}

export const PRINT_LESSONS:Lesson[]=[
  workshop(1,'Inked relief blocks','Roll ink onto raised shapes and press them onto paper.',
    'Have learners trace the raised ridges with a finger before rolling ink so they predict which carved hollows stay blank.',
    'Carve a simple ring or bars into a potato half with a blunt pencil, brush paint on the raised parts, and stamp it on paper.',[
      ['Roll ink on this carved block and press it onto paper. Which shape prints?',{kind:'prints',mode:'relief',shape:'ring'},
        ['Hollow ring','Solid circle','Cross shape'],0,'Ink only coats the raised wood rim. The carved hollow middle stays dry.',
        'Only the raised outer ring picks up ink from the roller, leaving the carved centre blank.'],
      ['Look at the raised ridges and carved grooves. What prints onto the paper?',{kind:'prints',mode:'relief',shape:'bars'},
        ['One solid square','Four small dots','Three separate bars'],2,'Count the raised ridges that sit above the carved grooves.',
        'The three raised bars transfer ink onto the paper while the two recessed grooves leave blank gaps.'],
      ['Roll ink and press the square block. Which mark appears on the paper?',{kind:'prints',mode:'relief',shape:'frame'},
        ['Solid tilted diamond','Open square frame','Triangle border'],1,'Check whether the middle of the block is raised up or carved down.',
        'The raised outer border prints as an open square frame around the carved-out centre.'],
    ]),
  workshop(2,'Stencil windows and masks','Compare open cutout stencils, solid masks and slotted grilles.',
    'Ask learners where the paper stays bare and where ink passes through before dabbing with the sponge.',
    'Cut a leaf window from folded scrap card and tape the leftover leaf cutout as a mask; sponge paint over both to compare positive and negative prints.',[
      ['Test a stencil and dab ink. Which stencil prints an inked leaf on blank paper?',{kind:'prints',mode:'stencil',target:'leaf',goal:'cutout',options:['mask','cutout','grille']},
        ['Solid mask','Cutout card','Slotted grille'],1,'To print ink in the middle only, the middle must be an open window.',
        'The cutout card blocks the edges and lets ink pass straight through the leaf-shaped window.'],
      ['Match the target card with a white moon in an inked sky. Which stencil works?',{kind:'prints',mode:'stencil',target:'moon',goal:'mask',options:['cutout','grille','mask']},
        ['Cutout card','Slotted grille','Solid mask'],2,'Look for the tool that covers the moon shape so ink only lands around it.',
        'A solid mask shields the moon from ink so the surrounding sky prints dark while the moon stays blank.'],
      ['Match the striped sun print on the target card. Which stencil creates those bars?',{kind:'prints',mode:'stencil',target:'sun',goal:'grille',options:['grille','mask','cutout']},
        ['Slotted grille','Solid mask','Cutout card'],0,'Count the narrow open gaps in the card where ink can pass through.',
        'Ink travels only through the parallel open slots of the grille to stamp striped sun bars.'],
    ]),
  workshop(3,'Mirrored letter blocks','Predict how a carved letter block reverses when pressed onto paper.',
    'Compare closing an inked block onto paper to folding a wet-ink page so learners feel why left and right swap.',
    'Write your first initial in thick glue or clay on cardboard, let it dry, paint it, and press onto paper to see how letters mirror.',[
      ['This block has a normal L carved on it. Press it onto paper—which way does the foot point?',{kind:'prints',mode:'mirror',letter:'L',startMirror:false,goalMirror:false},
        ['Right (normal L)','Left (backwards)','Straight up'],1,'Imagine turning the inked face of the block over onto the paper like closing a book.',
        'Pressing a forward L flips left and right, so the foot prints pointing backwards to the left.'],
      ['We want the paper to print a readable R. How must the letter be carved on the block?',{kind:'prints',mode:'mirror',letter:'R',startMirror:false,goalMirror:true},
        ['Carved forwards','Turned upside down','Carved backwards'],2,'Flip the block and press to test which carving turns readable on paper.',
        'Carving R backwards on the block lets the left-right flip turn it into a readable R on paper.'],
      ['To print a normal P with its loop on the right, where must the loop face on the block?',{kind:'prints',mode:'mirror',letter:'P',startMirror:false,goalMirror:true},
        ['To the left','To the right','To the bottom'],0,'Pressing flips left and right. Test flipping the block before you press.',
        'Carving the loop facing left on the wood block prints it facing right on the paper.'],
    ]),
  workshop(4,'Two-plate alignment','Line up corner registration marks to print two matching layers.',
    'Remind learners to watch the four corner cross marks on the plate rather than guessing from the middle alone.',
    'Cut two cardboard shapes—a boat hull and a sail—mark matching corner dots on your paper, and line up both prints one over the other.',[
      ['The roof plate sits off-centre. Line up the corner marks and press. Which move aligns it?',{kind:'prints',mode:'align',scene:'house',dx:-1,dy:0},
        ['1 step right','1 step left','1 step down'],0,'Watch which way the corner cross marks move until they sit right on the paper marks.',
        'Shifting the roof plate 1 step right locks all four corner marks directly over the house paper.'],
      ['Align the sail plate with the boat hull before pressing. Which move lines up the marks?',{kind:'prints',mode:'align',scene:'boat',dx:0,dy:-1},
        ['1 step up','1 step left','1 step down'],2,'Look at the top gap between the sail’s corner marks and the paper’s corner marks.',
        'Moving the sail plate 1 step down seats the mast cleanly onto the boat hull.'],
      ['Move the lid plate until all four corner marks lock onto the cup’s paper. Which moves align it?',{kind:'prints',mode:'align',scene:'cup',dx:1,dy:1},
        ['1 right, 1 down','1 left, 1 up','1 left, 1 down'],1,'Fix the sideways offset first, then bring the vertical corner marks together.',
        'Shifting 1 step left and 1 step up centres the lid cleanly on top of the cup.'],
    ]),
  workshop(5,'Layered order & registration','Combine layer order and horizontal alignment for crisp multi-plate prints.',
    'Let learners see how an opaque solid block printed second hides fine lines before testing order and alignment together.',
    'Stamp a solid leaf shape in light paint first, let it dry, then press a leaf with raised veins on top in dark paint to compare layer order.',[
      ['Test both layer orders and press. Which order keeps the leaf veins sharp?',{kind:'prints',mode:'layers',scene:'leaf',startOrder:'detail',dx:0},
        ['Solid base first, then veins','Veins first, then solid base','Order makes no difference'],0,'Remember that opaque solid ink printed second covers up thin lines underneath.',
        'Printing the solid leaf base first lets the fine dark veins sit cleanly on top.'],
      ['The detail plate is shifted off the shell. Align it with the target card and press. What move fixes it?',{kind:'prints',mode:'layers',scene:'beetle',startOrder:'base',dx:1},
        ['Swap order only','Shift 1 step right','Shift 1 step left'],2,'Check which side the legs and spots overhang, then nudge back toward the centre.',
        'Shifting the detail plate 1 step left centres the legs and spots on the beetle shell.'],
      ['Match the crisp centred blossom on the target card. What needs fixing before pressing?',{kind:'prints',mode:'layers',scene:'flower',startOrder:'detail',dx:-1},
        ['Only shift 1 left','Base first and shift 1 right','Detail first and shift 1 left'],1,'Check both which plate prints on top and which way the line plate is shifted.',
        'Swapping to base first and shifting 1 step right keeps the flower details centred and sharp.'],
    ]),
];
