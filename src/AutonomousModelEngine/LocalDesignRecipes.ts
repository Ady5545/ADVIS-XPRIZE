import { getModelRequestTarget, parseLocalAssemblySpec, type LocalAssemblySpec } from './LocalAssemblySpec';

type Design = 'mug' | 'vase' | 'lamp' | 'stool' | 'bookcase';
type Request = {design:Design; color?:string};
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
};
export function getLocalDesignRequest(query:string): Request | null {
  const target=(getModelRequestTarget(query) ??
    /^(?:please\s+)?(?:build|create|generate|construct|make|draw|model)\s+(?:(?:a|an|the)\s+)?(.+?)[.!?]*$/i.exec(query.trim())?.[1] ?? '')
    .toLowerCase().replace(/^(?:a|an|the)\s+/,'').replace(/^(?:detailed|realistic|3d)\s+/,'').trim();
  if(!target)return null;
  const tokens=target.split(/\s+/);
  const color=Object.prototype.hasOwnProperty.call(palette,tokens[0])?palette[tokens.shift()!]:undefined;
  const name=tokens.join(' ');
  for(const [design,words] of Object.entries(aliases)) {
    if(words.includes(name))return {design:design as Design,color};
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
  const {design,color}=request;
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
  } else {
    name='Wooden Bookcase';
    const tint=color??'#926b48';
    for(const side of [-1,1])parts.push(primitive(side<0?'left_side':'right_side',side<0?'Left side panel':'Right side panel','rounded-box',[.09,2.6,.75],[side*.76,0,0],[side*.55,0,0],tint,finish.wood,'Frame'));
    for(let i=0;i<5;i++)parts.push(primitive('shelf_'+i,'Shelf '+(i+1),'rounded-box',[1.43,.075,.73],[0,-1.23+i*.615,0],[0,.15*(i-2),.55],tint,finish.wood,'Shelves'));
    parts.push(primitive('back','Rear support panel','box',[1.43,2.50,.045],[0,0,-.35],[0,0,-.70],'#ad8863',finish.wood,'Frame'));
  }
  return parseLocalAssemblySpec('build assembly '+JSON.stringify({name,parts}));
}
