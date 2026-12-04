import * as THREE from 'three';

export interface MeshQualityReport {
  vertices: number;
  triangles: number;
  degenerateTriangles: number;
  boundaryEdges?: number;
  nonManifoldEdges?: number;
  inconsistentEdges?: number;
  signedVolume?: number;
  issues: string[];
}

/**
 * Checks actual triangle data, not the part name or polygon count.
 * Topology mode welds coincident positions within a relative quantization
 * tolerance; it is a diagnostic for seams, not a proof of no self-intersections.
 */
export function inspectTriangleMesh(geometry: THREE.BufferGeometry, topology = false): MeshQualityReport {
  const position=geometry.getAttribute('position'), normal=geometry.getAttribute('normal'), index=geometry.getIndex();
  const count=position?.count??0, elements=index?.count??count;
  const report:MeshQualityReport={vertices:count,triangles:Math.floor(elements/3),degenerateTriangles:0,issues:[]};
  if(!position||position.itemSize!==3||count<3||!position.array.every(Number.isFinite))
    report.issues.push('Missing or non-finite three-dimensional positions.');
  if(!normal||normal.itemSize!==3||normal.count!==count||!normal.array.every(Number.isFinite))
    report.issues.push('Missing or invalid vertex normals.');
  if(elements<3||elements%3!==0)report.issues.push('Triangle element count must be a nonzero multiple of three.');
  if(index&&(index.itemSize!==1||index.array.some(v=>!Number.isInteger(v)||v<0||v>=count)))
    report.issues.push('Triangle index is outside the vertex array.');
  if(report.issues.length)return report;
  geometry.computeBoundingBox();
  const bounds=geometry.boundingBox!;
  const extent=bounds.getSize(new THREE.Vector3());
  if(extent.toArray().some(v=>!Number.isFinite(v)||v<=1e-12)) {
    report.issues.push('Mesh has invalid or collapsed three-dimensional bounds.');
    return report;
  }
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),ab=new THREE.Vector3(),ac=new THREE.Vector3(),cross=new THREE.Vector3();
  const point=(id:number,out:THREE.Vector3)=>out.fromBufferAttribute(position,id).sub(bounds.min).divide(extent);
  let normalizedVolume=0;
  const edges=topology?new Map<string,{count:number;balance:number}>():null;
  const welded=topology?Array.from({length:count},(_,i)=>{
    const p=point(i,a);
    return [p.x,p.y,p.z].map(v=>Math.round(v*1e6)).join(',');
  }):[];
  function edge(from:string,to:string) {
    if(!edges||from===to)return;
    const forward=from<to,key=forward?from+'|'+to:to+'|'+from;
    const previous=edges.get(key)??{count:0,balance:0};
    previous.count++;previous.balance+=forward?1:-1;edges.set(key,previous);
  }
  for(let i=0;i<elements;i+=3) {
    const ia=index?index.getX(i):i,ib=index?index.getX(i+1):i+1,ic=index?index.getX(i+2):i+2;
    point(ia,a);point(ib,b);point(ic,c);
    ab.subVectors(b,a);ac.subVectors(c,a);cross.crossVectors(ab,ac);
    if(cross.lengthSq()<1e-20||(topology&&(welded[ia]===welded[ib]||welded[ib]===welded[ic]||welded[ic]===welded[ia]))) {
      report.degenerateTriangles++;continue;
    }
    normalizedVolume+=a.dot(cross.crossVectors(b,c))/6;
    if(edges){edge(welded[ia],welded[ib]);edge(welded[ib],welded[ic]);edge(welded[ic],welded[ia]);}
  }
  if(report.degenerateTriangles===report.triangles)report.issues.push('Mesh has no non-degenerate triangles.');
  if(edges) {
    report.boundaryEdges=0;report.nonManifoldEdges=0;report.inconsistentEdges=0;
    for(const {count,balance} of edges.values()) {
      if(count===1)report.boundaryEdges++;
      else if(count!==2)report.nonManifoldEdges++;
      else if(balance!==0)report.inconsistentEdges++;
    }
    report.signedVolume=normalizedVolume*extent.x*extent.y*extent.z;
  }
  return report;
}
