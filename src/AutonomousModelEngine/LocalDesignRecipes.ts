import { getModelRequestTarget, parseLocalAssemblySpec, type LocalAssemblySpec, type RequestedDimension } from './LocalAssemblySpec';

import { getSurfacePreset, type SurfacePreset } from './ModelMaterials';
import { physicalMetres, parseStraightPipeDimensions } from './ModelMeasurements';

type Design = 'mug' | 'vase' | 'lamp' | 'stool' | 'bookcase' | 'bottle' | 'mouse' | 'suitcase' | 'pipe' | 'elbow';
type Request = {design:Design; color?:string; targetDimension?:RequestedDimension; pipeMaterial?:SurfacePreset; constraints?:string};
const palette: Record<string,string> = {
  white:'#eee9df',black:'#25292c',blue:'#376b9b',red:'#ab4947',
  green:'#527662',yellow:'#e2b951',grey:'#859097',gray:'#859097',
  brown:'#916545',cream:'#e6d5ba',silver:'#abb5bf',
};
const aliases: Record<Design,string[]> = {
  mug:['mug','coffee mug','ceramic mug','tea mug'],
  vase:['vase','flower vase','ceramic vase'],
  lamp:['table lamp','desk lamp','bedside lamp'],
  stool:['stool','wooden stool','bar stool','round stool'],
  bookcase:['bookcase','bookshelf','wooden bookcase','wooden bookshelf'],
  bottle:['water bottle','reusable bottle','sports bottle','bottle'],
  mouse:['computer mouse','wireless mouse','ergonomic mouse','mouse'],
  suitcase:['suitcase','rolling suitcase','carry-on suitcase','travel suitcase'],
  pipe:['pipe','hollow pipe','straight pipe','metal pipe','steel pipe'],
  elbow:['elbow pipe','curved pipe','pipe elbow'],
};
export function getLocalDesignRequest(query:string): Request | null {
  let target=(getModelRequestTarget(query) ??
    /^(?:please\s+)?(?:build|create|generate|construct|make|draw|model)\s+(?:(?:a|an|the)\s+)?(.+?)[.!?]*$/i.exec(query.trim())?.[1] ?? '')
    .toLowerCase().replace(/^(?:a|an|the)\s+/,'').replace(/^(?:(?:detailed|realistic|3d)\s+)+/,'').trim();
  const clause=target.indexOf(' with ');
  const constraints=clause>=0?target.slice(clause+6).trim():undefined;
  if(clause>=0)target=target.slice(0,clause).trim();
  // An explicit physical dimension is a size constraint, not a product-name
  // token. Preserve proportions and store the unit instead of guessing.
  const dimension=/\s+(-?\d+(?:\.\d+)?)\s*(mm|cm|m|in|inch|inches)\s+(tall|wide|deep|long)$/.exec(target);
  let targetDimension:RequestedDimension|undefined;
  if(dimension) {
    const [,value,unit,axis]=dimension;
    // Do not throw during intent detection; actual validation happens in the compiler.
    const n=Number(value);
    targetDimension={axis:axis==='wide'?0:axis==='tall'?1:2,metres:Number.isFinite(n)?physicalMetres(n,unit):0};
    target=target.slice(0,dimension.index).trim();
  }
  if(!target)return null;
  const tokens=target.split(/\s+/);
  const colorToken=tokens[0];
  const color=/^#[0-9a-f]{6}$/.test(colorToken)?tokens.shift():
    Object.prototype.hasOwnProperty.call(palette,colorToken)?palette[tokens.shift()!]:undefined;
  let name=tokens.join(' ');
  let pipeMaterial:SurfacePreset|undefined;
  // Keep the material vocabulary deliberately bounded and pipe-specific.
  const material=/^(?:(?:hollow|straight)\s+)?(stainless steel|steel|aluminium|aluminum|copper|brass|plastic|pvc|metal)\s+(.+)$/.exec(name);
  if(material&&(aliases.pipe.includes(material[2])||aliases.elbow.includes(material[2]))) {
    pipeMaterial=getSurfacePreset(material[1]);name=material[2];
  }
  for(const [design,words] of Object.entries(aliases)) {
    if(words.includes(name))return {design:design as Design,color,targetDimension,pipeMaterial,constraints};
  }
  return null;
}
export const isLocalDesignRequest=(query:string)=>getLocalDesignRequest(query)!==null;

type Vec=[number,number,number];
const finish={
  ceramic:{roughness:.23,metalness:0,clearcoat:.46},
  metal:{roughness:.34,metalness:.75,clearcoat:.1},
  wood:{roughness:.57,metalness:0,clearcoat:.12},
  fabric:{roughness:.9,metalness:0,clearcoat:0},
};
type RawPart = Record<string,unknown>;
function primitive(id:string,name:string,shape:string,size:Vec,position:Vec,explode:Vec,color:string,
  material:typeof finish.ceramic,category:string):RawPart {
  return {id,name,shape,size,position,explode,color,finish:material,category};
}
export function compileLocalDesign(query:string): LocalAssemblySpec | null {
  const request=getLocalDesignRequest(query);
  if(!request)return null;
  const {design,color,targetDimension,pipeMaterial,constraints}=request;
  if(constraints!==undefined&&(design!=='pipe'||targetDimension))throw new Error('Explicit outer diameter, length and wall thickness are supported for a straight pipe without a separate overall size constraint.');
  const pipeDimensions=constraints!==undefined?parseStraightPipeDimensions(constraints):undefined;
  let name:string;
  const parts:RawPart[]=[];
  if(design==='mug') {
    name='Ceramic Mug';
    const tint=color??'#376b9b';
    parts.push({...primitive('cup_body','Glazed hollow cup','lathe',[1.20,1.35,1.20],[-.16,0,0],[-.28,0,0],tint,finish.ceramic,'Ceramic body'),
      profile:[[0,-.64],[.40,-.64],[.53,-.59],[.58,-.43],[.60,.36],[.60,.64],[.57,.675],[.525,.64],[.52,.36],[.50,-.40],[.45,-.53],[0,-.53]]});
    parts.push({...primitive('handle','Curved ceramic handle','sweep',[.57,.89,.20],[.64,.055,0],[.65,.10,0],tint,finish.ceramic,'Ceramic body'),
      path:[[0,.37,0],[.26,.44,0],[.47,.23,0],[.46,-.17,0],[.24,-.42,0],[0,-.38,0]],radius:.092});
    parts.push({...primitive('base_ring','Raised ceramic foot ring','torus',[.86,.86,.07],[-.16,-.66,0],[0,-.32,0],tint,finish.ceramic,'Ceramic body'),rotation:[90,0,0]});
  } else if(design==='vase') {
    name='Sculpted Ceramic Vase';
    parts.push({...primitive('vase_body','Hollow sculpted vase','lathe',[1.46,2.40,1.46],[0,0,0],[0,.15,0],color??'#d0c3ac',finish.ceramic,'Ceramic body'),
      profile:[[0,-1.2],[.40,-1.2],[.52,-1.15],[.63,-.92],[.72,-.57],[.73,-.18],[.67,.18],[.49,.52],[.32,.78],[.26,1.04],[.32,1.16],[.32,1.20],[.26,1.20],[.21,1.05],[.25,.75],[.43,.48],[.61,.16],[.66,-.18],[.65,-.55],[.56,-.89],[.43,-1.10],[0,-1.10]]});
  } else if(design==='lamp') {
    name='Table Lamp';
    const tint=color??'#ded0b6';
    parts.push({...primitive('base','Weighted metal base','lathe',[1.25,.20,1.25],[0,-1.28,0],[0,-.44,0],'#727b82',finish.metal,'Support'),
      profile:[[0,0],[.54,0],[.62,.03],[.625,.10],[.57,.17],[.30,.20],[0,.20]]});
    parts.push(primitive('stem','Metal support stem','cylinder',[.12,1.55,.12],[0,-.435,0],[0,-.20,0],'#adb5ba',finish.metal,'Support'));
    parts.push(primitive('socket','Lamp socket','cylinder',[.24,.23,.24],[0,.43,0],[0,.12,0],'#333b40',finish.metal,'Lighting'));
    parts.push(primitive('bulb','Diffuser bulb','sphere',[.42,.52,.42],[0,.72,0],[0,.40,0],'#f6eee1',finish.ceramic,'Lighting'));
    // Closed radial wall section, open at both ends; the bulb remains inspectable.
    parts.push({...primitive('shade','Tapered shade','lathe',[1.46,1.04,1.46],[0,.75,0],[0,.85,0],tint,finish.fabric,'Shade'),
      profile:[[.73,0],[.72,.03],[.43,1.04],[.40,1.04],[.69,.035],[.70,0],[.73,0]]});
  } else if(design==='stool') {
    name='Wooden Round Stool';
    const tint=color??'#9c714b';
    parts.push({...primitive('seat','Rounded seat','lathe',[1.22,.16,1.22],[0,.65,0],[0,.45,0],tint,finish.wood,'Seat'),
      profile:[[0,0],[.54,0],[.60,.028],[.61,.075],[.57,.15],[.49,.16],[0,.16]]});
    for(let i=0;i<4;i++) {
      const a=Math.PI/4+i*Math.PI/2,x=Math.cos(a),z=Math.sin(a);
      parts.push({...primitive('leg_'+i,'Tapered leg '+(i+1),'loft',[.17,1.25,.17],[x*.42,-.03,z*.42],[x*.50,-.35,z*.50],tint,finish.wood,'Frame'),
        sections:[{y:0,rx:.055,rz:.055},{y:.08,rx:.06,rz:.06},{y:1.15,rx:.085,rz:.085},{y:1.25,rx:.078,rz:.078}],
        rotation:[z*6,0,-x*6]});
      const next=a+Math.PI/2,nx=Math.cos(next),nz=Math.sin(next);
      parts.push({...primitive('brace_'+i,'Frame brace '+(i+1),'sweep',[Math.abs(nx-x)*.43+.08,.08,Math.abs(nz-z)*.43+.08],[(x+nx)*.215,-.26,(z+nz)*.215],[(x+nx)*.30,-.10,(z+nz)*.30],tint,finish.wood,'Frame'),
        path:[[x,0,z],[nx,0,nz]],radius:.065});
    }
  } else if(design==='bookcase') {
    name='Wooden Bookcase';
    const tint=color??'#926b48';
    for(const side of [-1,1])parts.push(primitive(side<0?'left_side':'right_side',side<0?'Left side panel':'Right side panel','rounded-box',[.09,2.6,.75],[side*.76,0,0],[side*.55,0,0],tint,finish.wood,'Frame'));
    for(let i=0;i<5;i++)parts.push(primitive('shelf_'+i,'Shelf '+(i+1),'rounded-box',[1.43,.075,.73],[0,-1.23+i*.615,0],[0,.15*(i-2),.55],tint,finish.wood,'Shelves'));
    parts.push(primitive('back','Rear support panel','box',[1.43,2.50,.045],[0,0,-.35],[0,0,-.70],'#ad8863',finish.wood,'Frame'));
  } else if(design==='bottle') {
    name='Reusable Water Bottle';
    const tint=color??'#467e87';
    // Continuous wall, rounded shoulder, open neck and closed bottom.
    parts.push({...primitive('body','Hollow formed bottle shell','lathe',[.90,2.18,.90],[0,-.08,0],[0,-.12,0],tint,finish.metal,'Vessel'),
      profile:[[0,-1.09],[.31,-1.09],[.42,-1.05],[.45,-.95],[.45,.62],[.44,.73],[.40,.83],[.31,.92],[.235,.98],[.235,1.09],[.196,1.09],[.196,.96],[.29,.87],[.36,.77],[.40,.62],[.405,-.90],[.36,-1.02],[0,-1.02]]});
    parts.push({...primitive('lid','Screw-cap shell','lathe',[.55,.30,.55],[0,1.15,0],[0,.72,0],'#30363b',finish.fabric,'Closure'),
      profile:[[.225,-.15],[.275,-.15],[.275,.09],[.245,.15],[0,.15],[0,.085],[.225,.085],[.225,-.15]]});
    // A capped lid needs an axis-closed profile, not a duplicated radial loop.
    parts[1].profile=[[0,.085],[.225,.085],[.225,-.15],[.275,-.15],[.275,.09],[.245,.15],[0,.15]];
    for(let i=0;i<24;i++) {
      const a=i*Math.PI/12;
      parts.push({...primitive('grip_'+i,'Cap grip ridge '+(i+1),'rounded-box',[.035,.20,.026],[.271*Math.cos(a),1.14,.271*Math.sin(a)],[.12*Math.cos(a),.62,.12*Math.sin(a)],'#3a4147',finish.fabric,'Closure'),rotation:[0,-a*180/Math.PI,0]});
    }
    parts.push({...primitive('seal','Lid sealing ring','torus',[.43,.43,.035],[0,1.035,0],[0,.42,0],'#c5bcb0',finish.fabric,'Closure'),rotation:[90,0,0]});
  } else if(design==='mouse') {
    name='Ergonomic Computer Mouse';
    const tint=color??'#596e83';
    // Build longitudinal cross sections, then turn that axis into depth.
    const shell=(id:string,label:string,size:Vec,pos:Vec,sections:Record<string,number>[],colorValue:string,explode:Vec)=>({...primitive(id,label,'loft',size,pos,explode,colorValue,{roughness:.38,metalness:.06,clearcoat:.12},'Housing'),sections,smooth:true,rotation:[90,0,0]});
    parts.push(shell('lower','Rounded lower chassis',[1.22,2.03,.28],[0,-.18,0],[
      {y:-1,rx:.30,rz:.10,exponent:3},{y:-.72,rx:.53,rz:.13,exponent:4},{y:0,rx:.61,rz:.14,exponent:4},{y:.72,rx:.50,rz:.13,exponent:3},{y:1,rx:.23,rz:.10,exponent:2}
    ],'#292e34',[0,-.40,0]));
    parts.push(shell('upper','Sculpted palm-rest shell',[1.20,1.98,.63],[0,.265,0],[
      {y:-1,rx:.29,rz:.09,cz:.18,exponent:3},{y:-.68,rx:.52,rz:.21,cz:.08,exponent:3.2},{y:-.22,rx:.60,rz:.315,cz:-.03,exponent:2.7},{y:.40,rx:.53,rz:.23,cz:.09,exponent:3},{y:.83,rx:.38,rz:.10,cz:.19,exponent:3},{y:1,rx:.21,rz:.055,cz:.22,exponent:2}
    ],tint,[0,.55,0]));
    for(const side of [-1,1])parts.push(primitive(side<0?'left_click':'right_click',side<0?'Left click panel':'Right click panel','rounded-box',[.43,.075,.61],[side*.25,.22,.61],[side*.23,.52,.21],tint,{roughness:.34,metalness:.04,clearcoat:.12},'Controls'));
    parts.push({...primitive('wheel','Scroll wheel','cylinder',[.30,.15,.30],[0,.27,.60],[0,.70,.1],'#25292d',finish.fabric,'Controls'),rotation:[0,0,90]});
    parts.push(primitive('sensor','Optical sensor window','rounded-box',[.22,.025,.30],[0,-.327,.02],[0,-.56,0],'#bc7767',finish.ceramic,'Electronics'));
    for(const side of [-1,1])parts.push(primitive(side<0?'rear_glide':'front_glide','Low-friction glide pad','rounded-box',[.70,.035,.22],[0,-.33,side*.67],[0,-.43,side*.13],'#c7c8c4',finish.fabric,'Housing'));
  } else if(design==='pipe'||design==='elbow') {
    const curved=design==='elbow';
    name=curved?'Hollow Elbow Pipe':'Hollow Straight Pipe';
    const radius=pipeDimensions?pipeDimensions.outerDiameter/2:.20;
    const innerRadius=pipeDimensions?radius-pipeDimensions.wallThickness:.155;
    const length=pipeDimensions?.length??2;
    const path=curved?Array.from({length:7},(_,i)=>{
      const a=i*Math.PI/12;
      return [.8*(1-Math.cos(a)),.8*Math.sin(a),0];
    }):[[0,-length/2,0],[0,length/2,0]];
    const material=pipeMaterial??getSurfacePreset('steel')!;
    parts.push({...primitive('pipe','Continuous hollow pipe wall','sweep',curved?[1,1,.4]:[2*radius,length,2*radius],[0,0,0],[0,length*.1,0],color??material.color,material.finish,'Pipe wall'),path,radius,innerRadius});
  } else {
    name='Rolling Travel Suitcase';
    const tint=color??'#546b83';
    const shell=(id:string,label:string,z:number,offset:number)=>({...primitive(id,label,'loft',[1.43,2.04,.46],[0,.14,z],[0,.06,offset],tint,{roughness:.35,metalness:.08,clearcoat:.24},'Shell'),smooth:true,
      sections:[{y:-1,rx:.59,rz:.16,exponent:4},{y:-.85,rx:.70,rz:.22,exponent:5},{y:0,rx:.715,rz:.23,exponent:5.5},{y:.85,rx:.70,rz:.22,exponent:5},{y:1,rx:.59,rz:.16,exponent:4}]});
    parts.push(shell('front','Contoured front shell',.24,.58),shell('rear','Contoured rear shell',-.24,-.58));
    parts.push({...primitive('zipper','Continuous joining seal','extrude',[1.43,2.04,.06],[0,.14,0],[0,.10,0],'#24292e',finish.fabric,'Shell'),
      outline:[[-.58,-1.02],[.58,-1.02],[.715,-.87],[.715,.87],[.58,1.02],[-.58,1.02],[-.715,.87],[-.715,-.87]],
      holes:[[[-.51,-.95],[.51,-.95],[.645,-.80],[.645,.80],[.51,.95],[-.51,.95],[-.645,.80],[-.645,-.80]]]});
    for(let i=0;i<5;i++)parts.push(primitive('rib_'+i,'Raised shell rib '+(i+1),'rounded-box',[.075,1.60,.065],[(i-2)*.21,.14,.455],[0,0,.74],tint,{roughness:.32,metalness:.08,clearcoat:.18},'Shell'));
    for(const x of [-1,1]) {
      parts.push(primitive('rail_'+x,'Telescopic handle rail','rounded-box',[.085,.62,.085],[x*.31,1.36,-.38],[x*.20,.60,-.25],'#aab3ba',finish.metal,'Handle'));
      for(const z of [-1,1]){
        parts.push(primitive('mount_'+x+'_'+z,'Caster mounting block','rounded-box',[.21,.19,.20],[x*.51,-.90,z*.28],[x*.25,-.36,z*.20],'#343c41',finish.fabric,'Wheels'));
        parts.push({...primitive('wheel_'+x+'_'+z,'Spinner wheel','cylinder',[.28,.14,.28],[x*.51,-1.08,z*.28],[x*.38,-.53,z*.27],'#22272c',finish.fabric,'Wheels'),rotation:[0,0,90]});
      }
    }
    parts.push(primitive('handle','Telescopic handle grip','rounded-box',[.74,.13,.16],[0,1.69,-.38],[0,.60,-.25],'#25292d',finish.fabric,'Handle'));
  }
  return parseLocalAssemblySpec('build assembly '+JSON.stringify({name,parts,units:targetDimension||pipeDimensions?'m':'model units',targetDimension}));
}
