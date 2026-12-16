// Sculta-Pipe authoring helpers. Coordinates here are glTF (X right, Y up, Z toward viewer).
const ivory='f6ebcd', steel='91afc6', ink='172b45', gold='ffad28', teal='1ed9de',
  red='ed4731', blue='2569bb', white='eefaff', wood='ae5730', leaf='138565'
const lines=[]
let joint=''
const tuple = values => '('+values.map(x=>Number(x.toFixed(5))).join(',')+')'
function part(shape,c,x,y,z,rotation='') {
  const rgb=c.match(/../g).map(v=>parseInt(v,16)/255)
  const metal=[steel,gold,ink].includes(c)
  lines.push(`${joint || 'body'}${lines.length} = ${shape}${rotation} | move${tuple([x,-z,y])} | mat("m${c}",color=${tuple(rgb)},metallic=${metal?.52:0},roughness=${metal?.32:.72})`)
}
function box(c,x,y,z,w,h,d,angle=0) {
  part('box'+tuple([w,d,h]),c,x,y,z,angle?' | rot'+tuple([0,-angle,0]):'')
}
function cyl(c,x,y,z,r,h,n=16,rot=''){
  part(`cyl(${r},${h},segs=${n})`,c,x,y,z,rot)
}
function ball(c,x,y,z,r,n=12) {
  part(`sphere(${r},segs=${n},rings=${n/2})`,c,x,y,z)
}
function beam(c,a,b,r,n=8){
  const [x,y,z]=a, [u,v,w]=b
  const dx=u-x,dy=v-y,dz=w-z
  const pitch=Math.atan2(Math.hypot(dx,dz),dy)*180/Math.PI
  const yaw=Math.atan2(-dz,dx)*180/Math.PI
  cyl(c,(x+u)/2,(y+v)/2,(z+w)/2,r,Math.hypot(dx,dy,dz),n,
    ' | rot'+tuple([0,pitch,0])+' | rot'+tuple([0,0,yaw]))
}
const front=' | rot(90,0,0)'
function wheel(c,x,y,z,r,d,n=16){cyl(c,x,y,z,r,d,n,front)}
function deck(c,r=.66){
  cyl(ink,0,.155,0,r,.105,32)
  cyl(c,0,.208,0,r+.008,.032,32)
  cyl(steel,0,.225,0,r-.026,.018,32)
}
function trees(){
  for(const side of [-1,1])for(let i=0;i<5;i++){
    const x=side*(.39+i*.06), z=.59-i*.076
    const y=Math.sqrt(.83**2-x*x-z*z)-.19
    part('cone(.058,.003,.19,segs=7)',i%2?leaf:'10534c',x,y+.06,z)
  }
}
function explore(){
  deck(teal,.49)
  cyl(ivory,0,.33,0,.44,.21,24)
  for(let i=0;i<18;i++){
    const a=i*Math.PI/9
    cyl(ink,.435*Math.cos(a),.33,.435*Math.sin(a),.035,.125,6)
  }
  cyl(gold,0,.44,0,.46,.032,24)
  // The observation terrace follows the cap, with short stanchions and a rail.
  for(let i=0;i<12;i++){
    const edge=t=>[.552*Math.sin(t),.222,.552*Math.cos(t)]
    const t=(i-6)*.172
    const [x,y,z]=edge(t)
    beam(steel,edge(t),edge(t+.172),.012,5)
    cyl(ink,x,.18,z,.012,.086,5)
  }
  joint='scope'
  ball(steel,0,.423,0,.414,24)
  cyl(ink,0,.464,0,.425,.052,24)
  // A stepped optical tube with a recessed objective and brass retaining rings.
  const axis=t=>[-.79*t,.57+.435*t,.47*t]
  for(const [a,b,r,c] of [[.16,.48,.195,ink],[.46,.78,.162,ivory],[.48,.52,.18,gold],[.75,.86,.19,ink],[.84,.89,.195,gold],[.889,.895,.154,blue],[.895,.9,.111,'193a85']])
    beam(c,axis(a),axis(b),r,20)
  joint=''
  for(const s of [-1,1]){
    cyl(steel,s*.56,.223,.14,.027,.23)
    part('cone(.038,.16,.094,segs=16)',white,s*.56,.35,.14,' | rot(25,-22,0)')
    beam(gold,[s*.56,.35,.14],[s*.51,.49,.21],.013)
  }
  trees()
}
function learn(){
  deck(gold,.64)
  // Library wings, exposed stacks and cornices.
  for(const s of [-1,1]){
    box(wood,s*.48,.41,0,.34,.38,.48)
    for(let i=0;i<3;i++){
      box(ivory,s*.48,.255+i*.145,0,.36,.032,.54)
      for(let j=0;j<6;j++) box([red,teal,gold,blue][(i+j)%4],s*(.345+j*.052),.32+i*.145,.25,.039,.106,.036)
    }
    box(leaf,s*.48,.614,0,.38,.05,.54)
  }
  box(ivory,0,.47,-.055,.71,.48,.48)
  box(wood,0,.454,.197,.6,.38,.045)
  joint='door'
  box(ink,0,.412,.235,.203,.335,.04)
  box(gold,.066,.416,.26,.018,.08,.02)
  joint=''
  for(const x of [-.31,-.195,.195,.31]){
    cyl(ivory,x,.47,.324,.041,.433,10)
    for(const y of [.268,.677])box(white,x,y,.324,.105,.051,.106)
  }
  box(ivory,0,.727,0,.85,.075,.84)
  part('cyl(.5,.84,segs=3) | rot(0,0,90) | scale(1,.39,1)',ivory,0,.822,0,front)
  for(const s of [-1,1])box('237572',s*.222,.858,0,.527,.055,.92,-s*29)
  for(let i=0;i<8;i++)box(i%2?ivory:'d4b895',0,.239-i*.042,.699+i*.033,.364+i*.012,.087,.105)
  for(const s of [-1,1]){
    beam(ivory,[s*.192,.296,.637],[s*.24,-.012,.93],.022,8)
    for(let i=0;i<4;i++)cyl(gold,s*(.192+i*.016),.239-i*.093,.646+i*.092,.014,.12,6)
  }
  trees()
}
function create(){
  deck(gold)
  for(const x of [-.1,.22,.54])for(const z of [-.22,.225])
    box(steel,x,.436,z,.047,.45,.05)
  for(const y of [.247,.44,.636])box(steel,.22,y,0,.713,.045,.516)
  for(const x of [-.1,.54])beam(steel,[x,.245,-.21],[x,.631,.215],.022)
  box(wood,-.4,.26,0,.315,.085,.32)
  for(const x of [-.49,-.32])for(const z of [-.087,.087])box(gold,x,.633,z,.038,.74,.038)
  for(let i=0;i<4;i++){
    const a=i%2?-.49:-.32
    beam(gold,[a,.3+i*.167,.088],[-.81-a,.467+i*.167,.088],.021,6)
  }
  for(const y of [.902,1.012])box(gold,-.01,y,0,1.43,.031,.142)
  for(let i=0;i<12;i++)beam(gold,[-.72+i*.118,i%2?.9:1.01,.068],[-.602+i*.118,i%2?1.01:.9,.068],.016,5)
  box(ink,-.623,.935,0,.21,.158,.185)
  box(gold,-.268,.845,0,.185,.172,.182)
  box(ink,-.26,.862,.095,.128,.092,.015)
  // Hot metal pours from a furnace set into the near side of the crust.
  for(const x of [-.491,-.359]){
    cyl(ink,x,.094,.628,.061,.311,10)
    cyl(steel,x,.211,.628,.066,.038,10)
  }
  box(ink,.223,.028,.767,.414,.216,.121)
  box(wood,.223,.039,.843,.318,.151,.044)
  box(gold,.223,.021,.869,.249,.116,.024)
  for(const x of [.137,.223,.309])box('fb5613',x,-.104,.865,.044,.248,.024)
  joint='hoist'
  for(const s of [-1,1])beam(ink,[.296,.908,.11],[.296+s*.16,.735,.11],.013)
  box(red,.296,.715,.11,.443,.06,.076)
  joint=''
}
function chip(x,y,z,size){
  box(ink,x,y,z,size,.076,size)
  for(let i=-2;i<=2;i++)for(const s of [-1,1]){
    box(gold,x+i*size*.18,y-.015,z+s*size*.53,.025,.028,.084)
    box(gold,x+s*size*.53,y-.015,z+i*size*.18,.084,.028,.025)
  }
}
function technology(){
  deck(teal)
  cyl('106656',0,.24,0,.62,.025,32)
  chip(-.21,.294,.086,.385)
  for(let i=0;i<5;i++)box(gold,-.21+(i-2)*.067,.257,.442,.024,.015,.217)
  cyl(ink,.38,.315,-.06,.195,.13)
  cyl(steel,.38,.407,-.06,.166,.077)
  const shoulder=[.38,.47,-.06], elbow=[.161,.882,-.06], wrist=[-.254,.657,-.06]
  for(const [a,b] of [[shoulder,elbow],[elbow,wrist]])beam(white,a,b,.102,12)
  for(const [x,y,z] of [shoulder,elbow,wrist]){
    wheel(ink,x,y,z,.128,.25)
    wheel(steel,x,y,.074,.089,.03)
    wheel(teal,x,y,.094,.052,.02)
  }
  // Edge connectors for the tracks that turn down the front of the world.
  for(let i=0;i<5;i++)box(gold,-.21+(i-2)*.067,.19,.604,.03,.117,.133)
  for(let i=0;i<3;i++){
    const x=.206+i*.127,z=.804-i*.046
    box(ink,x,.016,z,.123,.237,.102)
    box(steel,x,.117,z,.128,.052,.11)
    for(const y of [-.03,.027,.084])box(teal,x,y,z+.055,.071,.022,.014)
  }
  joint='grip'
  cyl(ink,-.25,.565,.028,.065,.175)
  box(steel,-.25,.474,.028,.28,.044,.085)
  for(const x of [-.37,-.13])box(ink,x,.44,.028,.038,.118,.098)
  joint=''
  for(const s of [-1,1])for(let i=0;i<3;i++){
    box(ink,s*(.33+i*.077),.243,.384-i*.056,.066,.16,.122)
    box(teal,s*(.33+i*.077),.282,.45-i*.056,.036,.056,.015)
  }
}

function gear(x,y,z,r,c){
  part(`cyl(${r},.13,segs=24) | cut(cyl(${r*.4},.22,segs=18))`,c,x,y,z,front)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    box(c,x+Math.cos(a)*r,y+Math.sin(a)*r,z,r*.315,r*.275,.13,i*30)
  }
}
function screen(x,y,w,h,c=ink){
  box(steel,x,y,0,w+.072,h+.072,.078)
  box(c,x,y,.046,w,h,.026)
  for(const s of [-1,1])box(ink,x+s*w*.34,.325,0,.052,.229,.07)
}
function book(x,y,z,w){
  for(const s of [-1,1]){
    box(wood,x+s*w*.25,y,z,w*.52,.095,w*.61,s*16)
    box(ivory,x+s*w*.25,y+.052,z,w*.49,.076,w*.57,s*16)
    for(let i=0;i<4;i++)box('907558',x+s*w*.25,y+.094,z+(i-1.5)*w*.112,w*.31,.01,.018,s*16)
  }
}
function rover(){
  box(steel,0,.474,0,.714,.19,.48)
  box(gold,0,.54,0,.66,.091,.505)
  for(const s of [-1,1])for(const z of [-.252,.252]){
    wheel(ink,s*.283,.388,z,.167,.133)
    wheel(steel,s*.283,.388,z*1.29,.093,.03)
    wheel(gold,s*.283,.388,z*1.39,.045,.024)
  }
  cyl(ink,.025,.691,0,.046,.23)
  box(white,.025,.84,0,.413,.19,.215)
  for(const x of [-.08,.13]){
    wheel(ink,x,.843,.119,.084,.068)
    wheel(teal,x,.843,.16,.048,.027)
  }
  for(let i=0;i<5;i++)box(steel,0,.226-i*.042,.654+i*.064,.652,.071,.096)
}
const moons={
  molecules(){
    ball(blue,0,.214,0,.335)
    cyl(steel,0,.432,0,.266,.042)
    ball('f82335',0,.79,0,.219,18)
    for(const s of [-1,1]){
      beam(steel,[0,.79,0],[s*.424,.456,0],.061)
      ball(white,s*.424,.456,0,.155,16)
      beam(ink,[s*.424,.25,0],[s*.424,.379,0],.042)
    }
  },
  engineering(){
    gear(-.205,.592,0,.309,gold)
    gear(.323,.452,0,.185,steel)
    for(const [x,y] of [[-.205,.592],[.323,.452]]){
      box(ink,x,(y+.225)/2,-.125,.113,y-.225,.117)
      wheel(steel,x,y,0,.066,.31)
    }
  },
  compare(){
    for(const s of [-1,1]){
      const x=s*.331
      screen(x,.648,.504,.535)
      if(s<0)ball(teal,x,.648,.115,.177)
      else box(gold,x,.648,.119,.292,.292,.14,22)
      box(s<0?teal:gold,x,.285,.26,.363,.128,.153)
    }
  },
  demonstration(){
    screen(0,.662,1.073,.504,'144982')
    part('cyl(.193,.04,segs=3)',white,0,.665,.088,front)
    for(let i=0;i<3;i++)for(let j=-2;j<=2;j++)
      box(red,j*.177,.3-i*.048,.233+i*.149,.143,.159,.087)
  },
  lessons(){
    cyl(wood,0,.373,0,.281,.284)
    cyl(gold,0,.51,0,.325,.055)
    book(0,.621,0,1.108)
    for(const s of [-1,1]){
      cyl(ink,s*.475,.455,-.32,.023,.467)
      ball(gold,s*.475,.713,-.32,.073)
    }
  },
  'physics-explainers'(){
    for(const s of [-1,1])for(const z of [-.15,.15])cyl(gold,s*.538,.599,z,.039,.752)
    for(const z of [-.15,.15])box(gold,0,.975,z,1.15,.067,.071)
    for(let i=-2;i<=2;i++){
      const x=i*.157+(i===2?.278:0),y=i===2?.648:.489
      for(const z of [-.15,.15])beam(steel,[i*.157,.966,z],[x,y,0],.012,5)
      ball(white,x,y,0,.078,12)
    }
  },
  'flow-explainer'(){
    for(const s of [-1,1]){
      cyl(steel,s*.414,.358,0,.144,.263)
      cyl(teal,s*.414,.414,0,.153,.055)
      beam(teal,[0,.761,0],[s*.414,.761,0],.054)
      cyl(blue,s*.414,.618,0,.051,.282)
    }
    cyl(ink,0,.523,0,.095,.615)
    ball(gold,0,.786,0,.177)
    for(let i=0;i<3;i++)cyl(steel,0,.323+i*.117,0,.121,.038)
  },
  practice(){
    for(let i=0;i<4;i++){
      const h=.129+i*.156
      box([blue,teal,leaf,gold][i],-.4+i*.263,.228+h/2,0,.251,h,.391)
    }
    cyl(ink,.405,1.031,0,.02,.267)
    box(red,.502,1.105,0,.185,.107,.028)
  },
  study(){
    screen(.17,.681,.869,.479)
    for(let i=0;i<4;i++)box([blue,teal,gold,red][i],-.125+i*.191,.511+i*.048,.075,.111,.093+i*.096,.024)
    book(-.207,.35,.26,.731)
  },
  'cad-lab'(){
    gear(-.092,.523,0,.252,steel)
    box(ivory,0,.899,0,1.18,.126,.119)
    for(let i=0;i<19;i++)box(ink,i*.06-.54,.87,.065,.013,i%3?.044:.08,.016)
    for(const x of [-.431,.247])box(white,x,.699,0,.086,.481,.16)
    box(ink,.247,.921,0,.267,.186,.175)
    box(teal,.247,.921,.093,.201,.103,.016)
  },
  'innovation-lab'(){
    // Bench-scale additive manufacturing gantry building a stepped prototype.
    for(const s of [-1,1])box(ink,s*.468,.58,0,.085,.716,.159)
    box(steel,0,.935,0,1.047,.095,.176)
    box(gold,.083,.842,0,.269,.235,.231)
    part('cone(.024,.079,.114,segs=8)',ink,.083,.683,0)
    for(let i=0;i<6;i++)cyl(teal,0,.262+i*.062,0,.321-i*.035,.058,8)
  },
  'pattern-studio'(){
    // Sewing machine with a flywheel, spool, needle and fabric feed.
    box(ink,0,.28,0,1.015,.103,.417)
    box(ivory,.26,.532,0,.282,.486,.32)
    box(ivory,-.046,.733,0,.872,.232,.326)
    wheel(gold,.365,.712,0,.161,.369)
    wheel(ink,.365,.712,.195,.086,.024)
    box(ivory,-.365,.622,0,.23,.264,.31)
    cyl(steel,-.365,.411,0,.016,.186)
    cyl(red,.06,.947,0,.075,.211)
    box(red,-.252,.343,.155,.432,.021,.577)
    box(red,-.252,.214,.452,.432,.272,.023)
  },
  'electronics-bench'(){
    box(leaf,0,.319,0,.939,.16,.648)
    chip(-.081,.442,0,.45)
    for(let i=0;i<3;i++){
      cyl(blue,.317,.528,.207-i*.207,.078,.275)
      cyl(steel,.317,.664,.207-i*.207,.066,.015)
    }
    for(const [i,c] of [red,gold,teal].entries()){
      const x=-.429+i*.222
      cyl(steel,x,.595,-.195,.022,.451)
      cyl(c,x,.776,-.195,.088,.161)
      ball(c,x,.854,-.195,.088)
    }
  },
  'robot-templates':rover,
}
const family = {
  explore: ['molecules','engineering','compare','demonstration'],
  learn: ['lessons','physics-explainers','flow-explainer','practice','study'],
  create: ['cad-lab','innovation-lab','pattern-studio'],
  technology: ['electronics-bench','robot-templates'],
}
export function* worlds(){
  const parents={explore,learn,create,'technology-orb':technology}
  for(const [id,build] of Object.entries({...parents,...moons})){
    const moon=Object.hasOwn(moons,id)
    lines.length=0
    lines.push(`terrain = sphere(1,segs=${moon?36:56},rings=${moon?20:32})`)
    const parent=Object.keys(family).find(key=>family[key].includes(id))
    if(moon)deck({explore:'9d86ff',learn:leaf,create:gold,technology:teal}[parent],.607)
    build()
    yield {file:(moon?'moons/':'')+id,source:lines.join('\n')+'\n',moon,id,parent}
  }
}
