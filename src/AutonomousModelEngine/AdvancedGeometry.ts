import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

type Point2 = [number, number];
type Point3 = [number, number, number];
type Section = { y: number; rx: number; rz: number };
export type AdvancedShape = 'lathe' | 'extrude' | 'sweep' | 'loft';
export type AdvancedDefinition =
  | { kind: 'lathe'; profile: Point2[] }
  | { kind: 'extrude'; outline: Point2[]; holes: Point2[][] }
  | { kind: 'sweep'; path: Point3[]; radius: number }
  | { kind: 'loft'; sections: Section[] };

const EPS = 1e-7;
const MAX_COORD = 10000;

export function isAdvancedShape(value: unknown): value is AdvancedShape {
  return value === 'lathe' || value === 'extrude' || value === 'sweep' || value === 'loft';
}

function number(value: unknown, field: string, min = -MAX_COORD): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > MAX_COORD)
    throw new Error(field + ' must be a finite number in the supported range.');
  return value;
}
function points(value: unknown, count: 2, label: string, min: number, max: number): Point2[];
function points(value: unknown, count: 3, label: string, min: number, max: number): Point3[];
function points(value: unknown, count: 2 | 3, label: string, min: number, max: number): (Point2 | Point3)[] {
  if (!Array.isArray(value) || value.length < min || value.length > max)
    throw new Error(label + ' requires ' + min + ' to ' + max + ' points.');
  return value.map((p, i) => {
    if (!Array.isArray(p) || p.length !== count) throw new Error(label + ' point ' + (i + 1) + ' has an invalid dimension.');
    return p.map(v => number(v, label)) as Point2 | Point3;
  });
}
const distance = (a: number[], b: number[]) => Math.hypot(...a.map((v, i) => v - b[i]));
const orient = (a: Point2, b: Point2, c: Point2) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const onSegment = (a: Point2, b: Point2, c: Point2) => Math.abs(orient(a,b,c)) <= EPS &&
  c[0] >= Math.min(a[0],b[0])-EPS && c[0] <= Math.max(a[0],b[0])+EPS &&
  c[1] >= Math.min(a[1],b[1])-EPS && c[1] <= Math.max(a[1],b[1])+EPS;
function intersects(a: Point2, b: Point2, c: Point2, d: Point2) {
  const u = orient(a,b,c), v = orient(a,b,d), w = orient(c,d,a), x = orient(c,d,b);
  return ((u > EPS && v < -EPS || u < -EPS && v > EPS) &&
          (w > EPS && x < -EPS || w < -EPS && x > EPS)) ||
    onSegment(a,b,c) || onSegment(a,b,d) || onSegment(c,d,a) || onSegment(c,d,b);
}
function polygon(value: unknown, label: string): Point2[] {
  const result = points(value,2,label,3,128);
  const n = result.length;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const a = result[i], b = result[(i + 1) % n];
    if (distance(a,b) < EPS) throw new Error(label + ' has a repeated edge point.');
    area += a[0] * b[1] - b[0] * a[1];
    for (let j = i + 1; j < n; j++) {
      if (j === i + 1 || i === 0 && j === n - 1) continue;
      if (intersects(a,b,result[j],result[(j + 1) % n]))
        throw new Error(label + ' must be a simple non-self-intersecting polygon.');
    }
  }
  if (Math.abs(area) < EPS) throw new Error(label + ' has zero area.');
  return result;
}
function inside(p: Point2, poly: Point2[]): boolean {
  let within = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if (onSegment(a,b,p)) return false;
    if ((a[1] > p[1]) !== (b[1] > p[1]) &&
        p[0] < (b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]) within = !within;
  }
  return within;
}
function boundariesCross(a: Point2[], b: Point2[]): boolean {
  return a.some((p,i) => b.some((q,j) => intersects(p,a[(i+1)%a.length],q,b[(j+1)%b.length])));
}

export function parseAdvancedDefinition(shape: AdvancedShape, raw: Record<string, unknown>, label: string): AdvancedDefinition {
  if (shape === 'extrude') {
    const outline = polygon(raw.outline, label + ' outline');
    if (raw.holes !== undefined && (!Array.isArray(raw.holes) || raw.holes.length > 16))
      throw new Error(label + ' accepts at most 16 holes.');
    const holes = ((raw.holes ?? []) as unknown[]).map((h,i) => polygon(h,label + ' hole ' + (i+1)));
    holes.forEach((hole,i) => {
      if (hole.some(p => !inside(p,outline)) || boundariesCross(hole,outline))
        throw new Error(label + ' hole must lie strictly inside its outline.');
      for (let j=0; j<i; j++) {
        if (boundariesCross(hole,holes[j]) || inside(hole[0],holes[j]) || inside(holes[j][0],hole))
          throw new Error(label + ' holes must not overlap.');
      }
    });
    return { kind: shape, outline, holes };
  }
  if (shape === 'lathe') {
    const profile = points(raw.profile,2,label + ' radial profile',3,128);
    if (profile.some(p=>p[0]<0) || !profile.some(p=>p[0]>EPS))
      throw new Error(label + ' profile requires non-negative radii and a positive outer radius.');
    // A radial solid closes on the axis; a shell can instead close its
    // profile away from the axis (for example an open lampshade).
    const axisClosed = profile[0][0] === 0 && profile[profile.length-1][0] === 0;
    const ringClosed = distance(profile[0],profile[profile.length-1])<EPS &&
      profile.every(p=>p[0]>EPS);
    if (!axisClosed && !ringClosed)
      throw new Error(label + ' profile must close on the axis or repeat its starting point to form a shell.');
    if (profile.some((p,i)=>i>0 && distance(p,profile[i-1])<EPS))
      throw new Error(label + ' profile has repeated consecutive points.');
    if (profile.slice(1,-1).some(p=>p[0] <= EPS))
      throw new Error(label + ' only the profile endpoints may lie on the axis.');
    for(let i=0;i<profile.length-1;i++) for(let j=i+2;j<profile.length-1;j++) {
      if (ringClosed && i===0 && j===profile.length-2) continue;
      if (intersects(profile[i],profile[i+1],profile[j],profile[j+1]))
        throw new Error(label + ' radial profile self-intersects.');
    }
    return { kind: shape, profile };
  }
  if (shape === 'sweep') {
    const path = points(raw.path,3,label + ' sweep path',2,64);
    const radius = number(raw.radius,label + ' tube radius',0.0001);
    if (path.some((p,i)=>i>0 && distance(p,path[i-1])<EPS))
      throw new Error(label + ' sweep path has repeated consecutive points.');
    return { kind: shape, path, radius };
  }
  if (!Array.isArray(raw.sections) || raw.sections.length<2 || raw.sections.length>64)
    throw new Error(label + ' loft requires 2 to 64 sections.');
  const sections = raw.sections.map((section,i) => {
    if (!section || typeof section !== 'object' || Array.isArray(section)) throw new Error(label + ' invalid loft section.');
    const s = section as Record<string,unknown>;
    return {y:number(s.y,label+' section height'),rx:number(s.rx,label+' section x radius',0.0001),rz:number(s.rz,label+' section z radius',0.0001)};
  });
  if(sections.some((s,i)=>i>0 && s.y<=sections[i-1].y))
    throw new Error(label + ' loft section heights must be strictly increasing.');
  return {kind:shape,sections};
}

function makeLoft(sections: Section[]): THREE.BufferGeometry {
  const n=64, vertices:number[]=[], indices:number[]=[];
  for(const s of sections) for(let i=0;i<n;i++) {
    const a=i*Math.PI*2/n;
    vertices.push(s.rx*Math.cos(a),s.y,s.rz*Math.sin(a));
  }
  for(let j=0;j<sections.length-1;j++) for(let i=0;i<n;i++) {
    const a=j*n+i,b=j*n+(i+1)%n;
    indices.push(a,a+n,b,b,a+n,b+n);
  }
  // Separate cap vertices keep the cap normals from smoothing into the side wall.
  for(const top of [false,true]) {
    const section=sections[top?sections.length-1:0], base=vertices.length/3;
    for(let i=0;i<n;i++) {
      const a=i*Math.PI*2/n;vertices.push(section.rx*Math.cos(a),section.y,section.rz*Math.sin(a));
    }
    const center=vertices.length/3;vertices.push(0,section.y,0);
    for(let i=0;i<n;i++) {
      const a=base+i,b=base+(i+1)%n;
      if(top)indices.push(center,b,a);else indices.push(center,a,b);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
}

export function buildAdvancedGeometry(definition: AdvancedDefinition): THREE.BufferGeometry {
  switch(definition.kind) {
    case 'lathe': return new THREE.LatheGeometry(definition.profile.map(([r,y])=>new THREE.Vector2(r,y)),96);
    case 'extrude': {
      const shape=new THREE.Shape(definition.outline.map(p=>new THREE.Vector2(...p)));
      shape.holes=definition.holes.map(h=>new THREE.Path(h.map(p=>new THREE.Vector2(...p))));
      return new THREE.ExtrudeGeometry(shape,{depth:1,steps:1,bevelEnabled:false});
    }
    case 'loft':return makeLoft(definition.sections);
    case 'sweep': {
      const p=definition.path.map(v=>new THREE.Vector3(...v));
      const curve: THREE.Curve<THREE.Vector3>=p.length===2?new THREE.LineCurve3(p[0],p[1]):new THREE.CatmullRomCurve3(p,false,'centripetal');
      const tube=new THREE.TubeGeometry(curve,Math.max(48,p.length*8),definition.radius,20,false);
      const caps=[0,1].map(t=>{
        const cap=new THREE.CircleGeometry(definition.radius,20);
        const tangent=curve.getTangentAt(t).normalize().multiplyScalar(t===0?-1:1);
        cap.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),tangent));
        cap.translate(...curve.getPointAt(t).toArray());
        return cap;
      });
      const merged=mergeGeometries([tube,...caps]);
      tube.dispose();caps.forEach(cap=>cap.dispose());
      if(!merged)throw new Error('Tube and end-cap geometry could not be merged.');
      return merged;
    }
  }
}
