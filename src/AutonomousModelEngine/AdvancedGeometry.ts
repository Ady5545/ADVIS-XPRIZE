import * as THREE from 'three';

type Point2 = [number, number];
type Point3 = [number, number, number];
type Section = { y: number; rx: number; rz: number; cx: number; cz: number; exponent: number; twist: number };
export type AdvancedShape = 'lathe' | 'extrude' | 'sweep' | 'loft';
export type AdvancedDefinition =
  | { kind: 'lathe'; profile: Point2[] }
  | { kind: 'extrude'; outline: Point2[]; holes: Point2[][] }
  | { kind: 'sweep'; path: Point3[]; radius: number; innerRadius?: number }
  | { kind: 'loft'; sections: Section[]; smooth: boolean };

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
    // Three's lathe expects a bottom-to-top exterior profile. Normalize either
    // winding supplied by the author without changing its silhouette.
    let area=0;
    for(let i=0;i<profile.length;i++) {
      const a=profile[i], b=profile[(i+1)%profile.length];
      area+=a[0]*b[1]-b[0]*a[1];
    }
    if(Math.abs(area)<EPS)throw new Error(label+' radial profile encloses zero area.');
    return { kind: shape, profile: area<0?[...profile].reverse():profile };
  }
  if (shape === 'sweep') {
    const path = points(raw.path,3,label + ' sweep path',2,64);
    const radius = number(raw.radius,label + ' tube radius',0.0001);
    if (path.some((p,i)=>i>0 && distance(p,path[i-1])<EPS))
      throw new Error(label + ' sweep path has repeated consecutive points.');
    const innerRadius=number(raw.innerRadius??0,label+' inner radius',0);
    if(innerRadius>=radius||radius-innerRadius<radius*1e-4)
      throw new Error(label+' inner radius must be smaller than outer radius with a positive wall thickness.');
    if(distance(path[0],path[path.length-1])<EPS)
      throw new Error(label+' sweep must have distinct open endpoints.');
    return { kind: shape, path, radius, innerRadius };
  }
  if (!Array.isArray(raw.sections) || raw.sections.length<2 || raw.sections.length>64)
    throw new Error(label + ' loft requires 2 to 64 sections.');
  const sections = raw.sections.map((section,i) => {
    if (!section || typeof section !== 'object' || Array.isArray(section)) throw new Error(label + ' invalid loft section.');
    const s = section as Record<string,unknown>;
    const exponent=number(s.exponent??2,label+' section exponent',2);
    if(exponent>12)throw new Error(label+' section exponent must be from 2 to 12.');
    const angle=number(s.twist??0,label+' section twist',-720);
    if(angle>720)throw new Error(label+' section twist must be from -720 to 720 degrees.');
    return {y:number(s.y,label+' section height'),rx:number(s.rx,label+' section x radius',0.0001),rz:number(s.rz,label+' section z radius',0.0001),
      cx:number(s.cx??0,label+' section x offset'),cz:number(s.cz??0,label+' section z offset'),
      exponent,twist:THREE.MathUtils.degToRad(angle)};
  });
  if(sections.some((s,i)=>i>0 && s.y<=sections[i-1].y))
    throw new Error(label + ' loft section heights must be strictly increasing.');
  if(raw.smooth!==undefined && typeof raw.smooth!=='boolean')throw new Error(label+' smooth must be a boolean.');
  return {kind:shape,sections,smooth:raw.smooth===true};
}

// Monotone cubic Hermite interpolation preserves station values and does
// not overshoot radius/shape extrema. Tangents use physical station spacing.
const interpolatedKeys=['rx','rz','cx','cz','exponent','twist'] as const;
type SectionKey=typeof interpolatedKeys[number];
function sampleSections(sections:Section[],smooth:boolean):Section[] {
  if(!smooth||sections.length<3)return sections;
  const tangents=(key:SectionKey)=>{
    const slopes=sections.slice(1).map((s,i)=>(s[key]-sections[i][key])/(s.y-sections[i].y));
    return sections.map((s,i)=>{
      if(i===0)return slopes[0];
      if(i===sections.length-1)return slopes[slopes.length-1];
      const left=slopes[i-1],right=slopes[i];
      if(left*right<=0)return 0;
      const h0=s.y-sections[i-1].y,h1=sections[i+1].y-s.y;
      const w0=2*h1+h0,w1=h1+2*h0;
      return (w0+w1)/(w0/left+w1/right);
    });
  };
  const derivatives=Object.fromEntries(interpolatedKeys.map(key=>[key,tangents(key)])) as Record<SectionKey,number[]>;
  const result:Section[]=[];
  // Limit total ring count even for densely specified profiles.
  const steps=Math.max(2,Math.min(8,Math.floor(384/(sections.length-1))));
  for(let i=0;i<sections.length-1;i++) {
    const a=sections[i],b=sections[i+1],h=b.y-a.y;
    for(let j=0;j<steps;j++) {
      const t=j/steps,t2=t*t,t3=t2*t;
      const row={...a,y:a.y+h*t};
      for(const key of interpolatedKeys) {
        const v=(2*t3-3*t2+1)*a[key]+(t3-2*t2+t)*h*derivatives[key][i]+
          (-2*t3+3*t2)*b[key]+(t3-t2)*h*derivatives[key][i+1];
        row[key]=THREE.MathUtils.clamp(v,Math.min(a[key],b[key]),Math.max(a[key],b[key]));
      }
      result.push(row);
    }
  }
  result.push(sections[sections.length-1]);return result;
}

function makeLoft(sections: Section[],smooth:boolean): THREE.BufferGeometry {
  const rings=sampleSections(sections,smooth);
  // More angular samples keep rounded-square sections smooth. The same
  // perimeter correspondence is preserved across every section.
  const n=rings.some(s=>s.exponent>2)?96:64, vertices:number[]=[], indices:number[]=[];
  const signedPower=(v:number,p:number)=>Math.sign(v)*Math.pow(Math.abs(v)<1e-12?0:Math.abs(v),p);
  function ring(s:Section) {
    const c=Math.cos(s.twist), d=Math.sin(s.twist);
    for(let i=0;i<n;i++) {
      const a=i*Math.PI*2/n;
      const x=s.rx*signedPower(Math.cos(a),2/s.exponent),z=s.rz*signedPower(Math.sin(a),2/s.exponent);
      vertices.push(s.cx+x*c+z*d,s.y,s.cz-x*d+z*c);
    }
  }
  rings.forEach(ring);
  for(let j=0;j<rings.length-1;j++) for(let i=0;i<n;i++) {
    const a=j*n+i,b=j*n+(i+1)%n;
    indices.push(a,a+n,b,b,a+n,b+n);
  }
  // Separate caps provide hard end normals, while the side surface is smooth.
  for(const top of [false,true]) {
    const section=rings[top?rings.length-1:0], base=vertices.length/3;
    ring(section);
    const center=vertices.length/3;vertices.push(section.cx,section.y,section.cz);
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
    case 'loft':return makeLoft(definition.sections,definition.smooth);
    case 'sweep': return makeSweep(definition);
  }
}

/** Solid or hollow sweep with common side and cap perimeter coordinates. */
function makeSweep(definition: Extract<AdvancedDefinition,{kind:'sweep'}>):THREE.BufferGeometry {
  const points=definition.path.map(v=>new THREE.Vector3(...v));
  const curve:THREE.Curve<THREE.Vector3>=points.length===2?new THREE.LineCurve3(points[0],points[1]):new THREE.CatmullRomCurve3(points,false,'centripetal');
  const segments=Math.max(48,points.length*8), sides=32;
  const frames=curve.computeFrenetFrames(segments,false);
  const centers=Array.from({length:segments+1},(_,i)=>curve.getPointAt(i/segments));
  const inner=definition.innerRadius??0,outer=definition.radius;
  const vertices:number[]=[],indices:number[]=[];
  function ring(i:number,radius:number) {
    const base=vertices.length/3,p=centers[i],n=frames.normals[i],b=frames.binormals[i];
    for(let j=0;j<sides;j++){
      const t=j*Math.PI*2/sides,c=Math.cos(t)*radius,s=Math.sin(t)*radius;
      vertices.push(p.x+n.x*c+b.x*s,p.y+n.y*c+b.y*s,p.z+n.z*c+b.z*s);
    }
    return base;
  }
  function surface(radius:number,inward:boolean) {
    const base=vertices.length/3;
    for(let i=0;i<=segments;i++)ring(i,radius);
    for(let i=0;i<segments;i++)for(let j=0;j<sides;j++){
      const a=base+i*sides+j,b=base+i*sides+(j+1)%sides,c=a+sides,d=b+sides;
      if(inward)indices.push(a,c,b,b,c,d);else indices.push(a,b,c,b,d,c);
    }
  }
  surface(outer,false);if(inner>0)surface(inner,true);
  for(const atEnd of [false,true]){
    const station=atEnd?segments:0;
    // Copy the exact same ring positions; separate vertices give sharp cap normals.
    const outerBase=ring(station,outer);
    if(inner>0){
      const innerBase=ring(station,inner);
      for(let j=0;j<sides;j++){
        const k=(j+1)%sides,a=outerBase+j,b=outerBase+k,c=innerBase+j,d=innerBase+k;
        if(atEnd)indices.push(a,b,d,a,d,c);else indices.push(a,d,b,a,c,d);
      }
    }else{
      const center=vertices.length/3;vertices.push(...centers[station].toArray());
      for(let j=0;j<sides;j++){
        const a=outerBase+j,b=outerBase+(j+1)%sides;
        if(atEnd)indices.push(center,a,b);else indices.push(center,b,a);
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  return geometry;
}
