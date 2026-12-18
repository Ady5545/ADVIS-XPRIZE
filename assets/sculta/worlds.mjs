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
const lamp='ffcf72', glass='174767', brass='bf762a'
// Swept pipes, handrails and conduits, all anchored to the same local coordinates.
function pipe(c,points,r){
  for(let i=1;i<points.length;i++)beam(c,points[i-1],points[i],r,6)
}
function terrace(r,y,count,angle,c){
  const edge=(i,h)=>[r*Math.sin(i*angle/count),h,r*Math.cos(i*angle/count)]
  for(let i=-count;i<count;i++){
    beam(ink,edge(i,y),edge(i+1,y),.042,6)
    beam(c,edge(i,y+.055),edge(i+1,y+.055),.009,5)
    beam(steel,edge(i,y),edge(i,y+.06),.009,5)
    if(i%2===0)ball(lamp,...edge(i,y+.06),.022,6)
  }
}
function trees(){
  for(const side of [-1,1])for(let i=0;i<5;i++){
    const x=side*(.39+i*.06), z=.59-i*.076
    const y=Math.sqrt(.83**2-x*x-z*z)-.19
    const h=.185+.046*Math.cos(i*4+side)
    for(let j=0;j<3;j++){
      const r=.079-j*.017
      part(`cone(${r},.002,${h*.67},segs=7)`,['0d3837','126054','36926b'][j],x,y+h*(.21+j*.22),z)
    }
  }
}
function explore(){
  deck(teal,.49)
  terrace(.837,-.012,7,1.23,steel)
  for(const s of [-1,1]){
    // Observatory outbuildings cantilevered over the cliff.
    box(ink,s*.462,.052,.653,.213,.177,.151)
    box(steel,s*.462,.148,.653,.243,.03,.175)
    for(let i=-1;i<=1;i++)box(lamp,s*.462+i*.055,.068,.735,.032,.053,.01)
    beam(steel,[s*.46,-.164,.628],[s*.46,.02,.712],.034)
  }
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
  ball(steel,0,.423,0,.414,32)
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    const rib=Array.from({length:6},(_,j)=>{
      const t=.13+j*.275
      return [.416*Math.cos(t)*Math.sin(a),.423+.416*Math.sin(t),.416*Math.cos(t)*Math.cos(a)]
    })
    pipe(ink,rib,.009)
  }
  cyl(ink,0,.832,0,.091,.038)
  cyl(teal,0,.856,0,.064,.014)
  for(const y of [.5,.522])cyl(ivory,0,y,0,.418,.012,32)
  cyl(ink,0,.464,0,.425,.052,24)
  // A stepped optical tube with a recessed objective and brass retaining rings.
  const axis=t=>[-.79*t,.57+.435*t,.47*t]
  for(const [a,b,r,c] of [[.16,.48,.195,ink],[.46,.78,.162,ivory],[.48,.52,.18,gold],[.75,.86,.19,ink],[.84,.89,.195,gold],[.889,.895,.154,blue],[.895,.9,.111,'193a85']])
    beam(c,axis(a),axis(b),r,20)
  for(let i=0;i<4;i++)beam(steel,axis(.562+.041*i),axis(.575+.041*i),.17,20)
  beam(teal,axis(.901),axis(.906),.074,20)
  beam('082859',axis(.906),axis(.909),.061,20)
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
  // The lower arcade carries the library over the waterfall.
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const x=s*(.304+i*.108),z=Math.sqrt(.827**2-x*x)
      box('bca682',x,.015,z,.127,.232,.124)
      box(wood,x,.028,z+.067,.068,.154,.018)
      wheel(wood,x,.103,z+.068,.034,.02,10)
      box(lamp,x,.042,z+.078,.037,.098,.014)
      box(ivory,x,.167,z,.133,.032,.156)
      cyl('177159',x,.2,z,.06,.057,8)
    }
    for(let i=0;i<5;i++)box(brass,s*(.058+i*.083),.976-i*.046,0,.014,.053,.936,-s*29)
  }
  box(brass,0,.745,.428,.87,.015,.024)
  wheel(brass,0,.838,.431,.065,.024,24)
  wheel(ink,0,.838,.446,.051,.018,20)
  joint='hands'
  beam(lamp,[0,.838,.46],[0,.878,.46],.007)
  joint='hands'
  beam(lamp,[0,.838,.46],[.029,.823,.46],.007)
  joint=''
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
  joint=''
  box(wood,0,.454,.197,.6,.38,.045)
  joint='door'
  box(ink,0,.412,.235,.203,.335,.04)
  for(const s of [-1,1])for(const y of [.362,.492]){
    box(brass,s*.047,y,.259,.074,.11,.012)
    box(glass,s*.047,y,.268,.055,.088,.009)
  }
  box(gold,.066,.416,.28,.018,.08,.02)
  joint=''
  for(const x of [-.31,-.195,.195,.31]){
    cyl(ivory,x,.47,.324,.041,.433,10)
    for(const y of [.311,.636])cyl(brass,x,y,.324,.052,.022,12)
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
  // Tie rods support the jib. The second lattice sits behind the operator cab.
  pipe(ink,[[-.69,1.027,0],[-.412,1.116,0],[.623,1.027,0]],.012)
  for(const x of [-.505,-.32])beam(gold,[x,1.02,0],[-.412,1.116,0],.021)
  ball(red,-.412,1.125,0,.032,8)
  for(let i=0;i<6;i++)box(ink,-.405,.35+i*.083,.104,.105,.014,.026)
  for(const x of [-.085,.226]){
    for(let j=0;j<2;j++){
      const y=.267+j*.193
      beam(brass,[x,y,.244],[x+.289,y+.142,.244],.013)
      beam(brass,[x+.289,y,.244],[x,y+.142,.244],.013)
    }
  }
  for(let j=0;j<3;j++)box(gold,.216,.249+j*.195,.266,.696,.016,.024)
  for(const x of [-.491,-.359]){
    for(let i=0;i<5;i++)cyl(i%2?steel:red,x,.21+i*.044,.628,.056,.047,10)
    cyl(ink,x,.429,.628,.066,.028,10)
  }
  for(let i=-2;i<=2;i++)box(ink,.223+i*.05,.021,.888,.012,.134,.013)
  for(const s of [-1,1])pipe(steel,[[.223+s*.189,.102,.844],[.223+s*.234,.092,.82],[.223+s*.246,-.11,.773],[.223+s*.171,-.21,.774]],.025)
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
  box(ink,.296,.938,.085,.148,.083,.171)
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
  joint='arm'
  // Insulated cable harness, strain relief and a telescoping actuator.
  pipe(ink,[[.49,.376,-.105],[.52,.684,-.105],[.335,1.004,-.105],[.139,1.039,-.105],[-.224,.839,-.105],[-.29,.69,-.105]],.026)
  beam(steel,[.274,.508,.038],[.123,.755,.038],.032)
  beam(ink,[.274,.508,.038],[.21,.612,.038],.052)
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const x=s*(.488+i*.08),z=.669-i*.082
    box(ink,x,.042,z,.108,.245,.102)
    for(const h of [-.014,.048,.11])box(steel,x,h,z+.059,.093,.022,.022)
    box(teal,x,.176,z,.077,.024,.08)
  }
  const shoulder=[.38,.47,-.06], elbow=[.161,.882,-.06], wrist=[-.254,.657,-.06]
  for(const [a,b] of [[shoulder,elbow],[elbow,wrist]])beam(white,a,b,.102,12)
  for(const [x,y,z] of [shoulder,elbow,wrist]){
    wheel(ink,x,y,z,.128,.25)
    wheel(steel,x,y,.074,.089,.03)
    wheel(teal,x,y,.094,.052,.02)
    wheel(ink,x,y,.106,.038,.017,8)
    for(let i=0;i<6;i++)wheel(white,x+.07*Math.cos(i*Math.PI/3),y+.07*Math.sin(i*Math.PI/3),.097,.01,.018,6)
  }
  joint=''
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
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3
    wheel(ink,x+Math.cos(a)*r*.703,y+Math.sin(a)*r*.703,z+.066,r*.124,.014,10)
    wheel(steel,x+Math.cos(a)*r*.703,y+Math.sin(a)*r*.703,z+.077,r*.064,.014,6)
  }
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    box(c,x+Math.cos(a)*r,y+Math.sin(a)*r,z,r*.315,r*.275,.13,i*30)
  }
}
function screen(x,y,w,h,c=ink){
  for(const s of [-1,1]){
    box(ink,x+s*(w/2+.035),y,0,.034,h+.093,.12)
    for(const t of [-1,1])box(teal,x+s*(w/2-.056),y+t*(h/2-.031),.066,.09,.011,.01)
  }
  box(ink,x,y-h/2-.034,.066,w,.057,.026)
  for(let i=0;i<3;i++)wheel(i===0?teal:steel,x+w*.35-i*.046,y-h/2-.032,.088,.013,.026,6)
  box(steel,x,y,0,w+.072,h+.072,.078)
  box(c,x,y,.046,w,h,.026)
  for(const s of [-1,1])box(ink,x+s*w*.34,.325,0,.052,.229,.07)
}
function book(x,y,z,w){
  for(const s of [-1,1]){
    box(brass,x+s*w*.25,y+.019,z,w*.527,.081,w*.635,s*16)
    box(wood,x+s*w*.25,y,z,w*.52,.095,w*.61,s*16)
    box(ivory,x+s*w*.25,y+.052,z,w*.49,.076,w*.57,s*16)
    for(let i=0;i<4;i++)box('907558',x+s*w*.25,y+.094,z+(i-1.5)*w*.112,w*.31,.01,.018,s*16)
  }
}
function rover(){
  box(steel,0,.474,0,.714,.19,.48)
  box(gold,0,.54,0,.66,.091,.505)
  for(const s of [-1,1])for(const z of [-.252,.252]){
    joint=s<0?'rear':'front'
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6
      box('263544',s*.283+.165*Math.cos(a),.388+.165*Math.sin(a),z,.028,.05,.143,i*30)
    }
    wheel(ink,s*.283,.388,z,.167,.133)
    wheel(steel,s*.283,.388,z*1.29,.093,.03)
    wheel(gold,s*.283,.388,z*1.39,.045,.024)
  }
  joint=''
  for(const s of [-1,1]){
    beam(steel,[s*.179,.407,.296],[s*.082,.566,.296],.023)
    wheel(lamp,s*.119,.552,.268,.031,.043,8)
    beam(ink,[s*.278,.586,-.14],[s*.379,.847,-.14],.012)
    ball(red,s*.379,.847,-.14,.025,6)
  }
  cyl(ink,.025,.691,0,.046,.23)
  joint='camera'
  box(white,.025,.84,0,.413,.19,.215)
  for(const x of [-.08,.13]){
    wheel(ink,x,.843,.119,.084,.068)
    wheel(teal,x,.843,.16,.048,.027)
  }
  joint=''
  for(let i=0;i<5;i++)box(steel,0,.226-i*.042,.654+i*.064,.652,.071,.096)
}
const moons={
  molecules(){
    ball(glass,0,.214,0,.335,20)
    for(let i=-4;i<=4;i++){
      const a=i*.338
      pipe(steel,Array.from({length:4},(_,j)=>[.34*Math.sin(a)*Math.cos(j*.38),.221+.34*Math.sin(j*.38),.34*Math.cos(a)*Math.cos(j*.38)]),.011)
    }
    for(const y of [.264,.36])cyl(teal,0,y,0,y===.264?.342:.311,.019,24)
    cyl(steel,0,.432,0,.266,.042)
    joint='molecule'
    ball('f82335',0,.79,0,.219,18)
    for(const s of [-1,1]){
      beam(steel,[0,.79,0],[s*.424,.456,0],.061)
      ball(white,s*.424,.456,0,.155,16)
      beam(steel,[s*.424,.456,0],[0,.403,0],.018)
    }
  },
  engineering(){
    for(let i=0;i<4;i++){
      box(ink,.026,.242,.312-i*.067,.813,.048,.046)
      box(gold,.026,.271,.312-i*.067,.745,.016,.014)
    }
    for(const s of [-1,1]){
      const x=s*.556
      cyl(ink,x,.326,-.085,.063,.269,10)
      cyl(steel,x,.488,-.085,.036,.126,10)
      beam(brass,[x,.541,-.085],[s*.396,.6,-.085],.036)
    }
    joint='drive'
    gear(-.205,.592,0,.309,gold)
    joint='idler'
    gear(.323,.452,0,.185,steel)
    joint=''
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
      else {
        joint='specimen'
        box(gold,x,.648,.214,.254,.254,.239,22)
        joint=''
      }
      box(s<0?teal:gold,x,.285,.26,.363,.128,.153)
    }
  },
  demonstration(){
    for(const s of [-1,1]){
      box(ink,s*.593,.593,.046,.097,.666,.123)
      for(let i=0;i<3;i++)wheel(steel,s*.593,.439+i*.162,.108,.038,.024,10)
      beam(steel,[s*.563,.953,.05],[s*.42,1.024,.05],.026)
      wheel(lamp,s*.42,1.024,.063,.054,.082)
    }
    screen(0,.662,1.073,.504,'144982')
    for(const s of [-1,1])for(let i=0;i<3;i++){
      box(wood,s*.478,.209-i*.029,.225+i*.149,.071,.068,.15)
      box(lamp,s*.478,.245-i*.029,.225+i*.149,.046,.012,.043)
    }
    box(ink,0,.47,.083,.95,.028,.02)
    joint='playhead'
    wheel(lamp,-.446,.47,.097,.036,.028,12)
    joint=''
    part('cyl(.193,.04,segs=3)',white,0,.665,.088,front)
    for(let i=0;i<3;i++)box(ink,0,.246-i*.029,.233+i*.149,.848,.061,.144)
    for(let i=0;i<3;i++)for(let j=-2;j<=2;j++)
      box(red,j*.177,.3-i*.048,.233+i*.149,.143,.159,.087)
  },
  lessons(){
    cyl(wood,0,.373,0,.281,.284)
    cyl(gold,0,.51,0,.325,.055)
    for(let i=-3;i<=3;i++){
      const x=i*.118
      box(i%2?wood:leaf,x,.293,.422,.103,.15,.119)
      box(gold,x,.319,.486,.087,.014,.013)
    }
    book(0,.621,0,1.108)
    joint='page'
    box('ffe8ac',.262,.74,0,.541,.017,.597,16)
    for(let i=-2;i<3;i++)box(wood,.26,.753,i*.086,.348,.007,.018,16)
    joint=''
    for(const s of [-1,1]){
      cyl(ink,s*.475,.455,-.32,.023,.467)
      ball(gold,s*.475,.713,-.32,.073)
    }
  },
  'physics-explainers'(){
    for(const s of [-1,1])for(const z of [-.15,.15])cyl(gold,s*.538,.599,z,.039,.752)
    for(const z of [-.15,.15])box(gold,0,.975,z,1.15,.067,.071)
    for(const s of [-1,1]){
      box(ink,s*.528,.272,0,.124,.08,.443)
      box(steel,s*.53,.975,0,.107,.096,.412)
    }
    for(let i=-8;i<=8;i++)box(ink,i*.058,.249,.329,.014,.031,i%2?.044:.096)
    for(let i=-2;i<=2;i++){
      joint=i===-2?'left':i===2?'right':''
      const x=i*.157,y=.489
      for(const z of [-.15,.15])beam(steel,[i*.157,.966,z],[x,y,0],.012,5)
      ball(white,x,y,0,.078,12)
    }
  },
  'flow-explainer'(){
    for(const s of [-1,1]){
      cyl(steel,s*.414,.358,0,.144,.263)
      for(const h of [.276,.49,.735])cyl(ink,s*.414,h,0,h===.735?.084:.154,.025)
      wheel(ink,s*.414,.42,.153,.087,.047)
      wheel(ivory,s*.414,.42,.182,.065,.022)
      beam(red,[s*.414,.42,.199],[s*.414+.031,.459,.199],.008)
      cyl(teal,s*.414,.414,0,.153,.055)
      beam(teal,[0,.761,0],[s*.414,.761,0],.054)
      cyl(blue,s*.414,.618,0,.051,.282)
    }
    cyl(ink,0,.523,0,.095,.615)
    for(const s of [-1,1]){
      joint=s<0?'inlet':'outlet'
      ball(lamp,s*.414,.56,0,.078,10)
    }
    joint=''
    ball(gold,0,.786,0,.177)
    for(let i=0;i<3;i++)cyl(steel,0,.323+i*.117,0,.121,.038)
  },
  practice(){
    for(let i=0;i<4;i++){
      const h=.129+i*.156
      box(ink,-.4+i*.263,.228+h,0,.257,.036,.421)
      for(let j=0;j<=i;j++)box(lamp,-.4+i*.263,.284+j*.133,.204,.136,.031,.021)
      box([blue,teal,leaf,gold][i],-.4+i*.263,.228+h/2,0,.251,h,.391)
    }
    cyl(ink,.405,.986,0,.02,.213)
    joint='flag'
    box(red,.502,1.032,0,.185,.107,.028)
  },
  study(){
    pipe(lamp,[[-.167,.662,.113],[.052,.745,.113],[.223,.721,.113],[.458,.879,.113]],.018)
    screen(.17,.681,.869,.479)
    for(let i=0;i<4;i++){
      joint=['first','second','third','fourth'][i]
      box([blue,teal,gold,red][i],-.125+i*.191,.511+i*.048,.075,.111,.093+i*.096,.024)
    }
    joint=''
    book(-.207,.35,.26,.731)
  },
  'cad-lab'(){
    gear(-.092,.523,0,.252,steel)
    box(ivory,0,.899,0,1.18,.126,.119)
    for(let i=0;i<19;i++)box(ink,i*.06-.54,.87,.065,.013,i%3?.044:.08,.016)
    box(white,-.431,.699,0,.086,.481,.16)
    joint='caliper'
    box(white,.247,.699,0,.086,.481,.16)
    box(ink,.247,.921,0,.267,.186,.175)
    box(teal,.247,.921,.093,.201,.103,.016)
    for(let i=0;i<3;i++)box(ink,.188+i*.052,.921,.106,.029,.051,.012)
    cyl(steel,.247,1.041,0,.063,.075)
    joint=''
    for(const s of [-1,1])beam(ink,[s*.477,.224,.168],[s*.477,.836,0],.028)
  },
  'innovation-lab'(){
    // Bench-scale additive manufacturing gantry building a stepped prototype.
    for(const s of [-1,1])box(ink,s*.468,.58,0,.085,.716,.159)
    box(steel,0,.935,0,1.047,.095,.176)
    for(const s of [-1,1]){
      cyl(steel,s*.399,.572,0,.026,.665)
      box(blue,s*.468,.448,0,.122,.141,.173)
      box(ink,0,.868,s*.08,.931,.023,.021)
    }
    pipe(ink,[[-.434,.962,0],[-.204,1.053,0],[.083,1.037,0],[.083,.929,0]],.022)
    joint='printhead'
    box(ink,.083,.833,.125,.185,.154,.046)
    wheel(steel,.083,.833,.163,.063,.04)
    wheel(ink,.083,.833,.191,.039,.018)
    box(teal,.083,.737,.147,.115,.022,.029)
    box(gold,.083,.842,0,.269,.235,.231)
    part('cone(.024,.079,.114,segs=8)',ink,.083,.683,0)
    joint=''
    for(let i=0;i<6;i++)cyl(teal,0,.262+i*.062,0,.321-i*.035,.058,8)
  },
  'pattern-studio'(){
    // Sewing machine with a flywheel, spool, needle and fabric feed.
    box(ink,0,.28,0,1.015,.103,.417)
    box(ivory,.26,.532,0,.282,.486,.32)
    box(ivory,-.046,.733,0,.872,.232,.326)
    joint='flywheel'
    wheel(gold,.365,.712,0,.161,.369)
    wheel(ink,.365,.712,.195,.086,.024)
    wheel(steel,.478,.712,.196,.027,.035)
    joint=''
    box(ivory,-.365,.622,0,.23,.264,.31)
    joint='needle'
    cyl(steel,-.365,.411,0,.016,.186)
    joint=''
    for(const y of [.865,1.048])cyl(wood,.06,y,0,.098,.022)
    for(const y of [.555,.658])wheel(steel,.21,y,.175,.042,.043)
    pipe(red,[[.053,1.044,.044],[-.371,.9,.107],[-.365,.422,.02]],.009)
    for(let i=0;i<6;i++)box(ivory,-.389+i*.054,.364,.372,.034,.014,.025)
    cyl(red,.06,.947,0,.075,.211)
    box(red,-.252,.343,.155,.432,.021,.577)
    box(red,-.252,.247,.456,.432,.205,.023)
    box(steel,-.351,.348,.149,.082,.02,.087)
  },
  'electronics-bench'(){
    box(leaf,0,.319,0,.939,.16,.648)
    for(let i=-3;i<=3;i++){
      box(gold,i*.097,.331,.331,.045,.039,.047)
      box(ink,i*.097,.417,.285,.061,.047,.057)
    }
    chip(-.081,.442,0,.45)
    for(let i=0;i<3;i++){
      cyl(blue,.317,.528,.207-i*.207,.078,.275)
      cyl(steel,.317,.664,.207-i*.207,.066,.015)
    }
    for(const [i,c] of [red,gold,teal].entries()){
      const x=-.429+i*.222
      cyl(steel,x,.595,-.195,.022,.451)
      joint=['red','amber','green'][i]
      cyl(c,x,.776,-.195,.088,.161)
      ball(c,x,.854,-.195,.088)
      joint=''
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
    joint=''
    lines.length=0
    lines.push(`terrain = sphere(1,segs=${moon?36:56},rings=${moon?20:32})`)
    const parent=Object.keys(family).find(key=>family[key].includes(id))
    if(moon)terrace(.833,-.001,5,1.01,{explore:steel,learn:brass,create:gold,technology:teal}[parent])
    if(moon)deck({explore:'9d86ff',learn:leaf,create:gold,technology:teal}[parent],.607)
    build()
    yield {file:(moon?'moons/':'')+id,source:lines.join('\n')+'\n',moon,id,parent}
  }
}
