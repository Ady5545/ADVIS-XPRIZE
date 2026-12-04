import { offsetPolygon } from './print';
import type { Pattern, Point, PatternPiece } from './drafting';

export interface MarkerPiece {
  id:string; pieceId:PatternPiece['id']; label:string;
  x:number;y:number;width:number;height:number;outline:Point[];
}
export interface FabricMarker {
  widthCm:number;lengthCm:number;pieces:MarkerPiece[];cutAreaCm2:number;utilization:number;
}
const polygonArea=(p:Point[])=>Math.abs(p.reduce((a,[x,y],i)=>{
  const next=p[(i+1)%p.length];return a+x*next[1]-y*next[0];
},0))/2;

/** Conservative upright shelf marker. No 90-degree rotation; bounding boxes never overlap.
 *  This estimates material only, not a production-grade nesting or grain certification.
 */
export function buildFabricMarker(pattern:Pattern,widthCm:number,seamCm:number):FabricMarker{
  if(!Number.isFinite(widthCm)||widthCm<60||widthCm>240)throw new RangeError('Fabric width must be 60 to 240 cm.');
  if(!Number.isFinite(seamCm)||seamCm<0||seamCm>2.5)throw new RangeError('Seam allowance must be 0 to 2.5 cm.');
  const gap=1,edge=1;
  const candidates=pattern.pieces.flatMap(piece=>{
    const outline=offsetPolygon(piece.outline,seamCm);
    const minX=Math.min(...outline.map(p=>p[0])),minY=Math.min(...outline.map(p=>p[1]));
    const width=Math.max(...outline.map(p=>p[0]))-minX,height=Math.max(...outline.map(p=>p[1]))-minY;
    if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)throw new RangeError('Invalid cut outline.');
    if(width>widthCm-2*edge+1e-8)throw new RangeError(piece.name+' is too wide for this fabric. Increase fabric width or revise the design.');
    const copies=piece.id==='sleeve'?2:1;
    return Array.from({length:copies},(_,i)=>({id:piece.id+'-'+(i+1),pieceId:piece.id,label:piece.name+(copies>1?' '+(i+1):''),width,height,
      outline:outline.map(([x,y])=>[x-minX,y-minY] as Point)}));
  }).sort((a,b)=>b.height-a.height||b.width-a.width||a.id.localeCompare(b.id));
  let x=edge,y=edge,rowHeight=0;
  const pieces:MarkerPiece[]=[];
  for(const piece of candidates){
    if(x+piece.width>widthCm-edge+1e-8){x=edge;y+=rowHeight+gap;rowHeight=0;}
    pieces.push({...piece,x,y});x+=piece.width+gap;rowHeight=Math.max(rowHeight,piece.height);
  }
  const lengthCm=Math.ceil((y+rowHeight+edge)*10)/10;
  const cutAreaCm2=pieces.reduce((a,p)=>a+polygonArea(p.outline),0);
  return {widthCm,lengthCm,pieces,cutAreaCm2,utilization:cutAreaCm2/(widthCm*lengthCm)};
}
export function fabricMarkerSvg(marker:FabricMarker):string{
  const w=marker.widthCm,h=marker.lengthCm;
  const n=(v:number)=>v.toFixed(4);
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'cm" height="'+h+'cm" viewBox="0 0 '+w+' '+h+'">'+
    '<rect width="'+w+'" height="'+h+'" fill="#faf7ed" stroke="#71717a" stroke-width=".2"/>'+
    marker.pieces.map(p=>'<g transform="translate('+n(p.x)+' '+n(p.y)+')"><polygon points="'+p.outline.map(([x,y])=>n(x)+','+n(y)).join(' ')+'" fill="#e0eaf2" stroke="#25455d" stroke-width=".18"/>'+
      '<line x1="'+n(p.width/2)+'" x2="'+n(p.width/2)+'" y1="'+n(p.height*.3)+'" y2="'+n(p.height*.7)+'" stroke="#527083" stroke-dasharray=".8 .5" stroke-width=".15"/>'+
      '<text x="'+n(p.width/2)+'" y="'+n(p.height*.52)+'" font-family="sans-serif" font-size="2" text-anchor="middle" fill="#172a38">'+p.label+'</text></g>').join('')+'</svg>';
}
