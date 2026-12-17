import * as THREE from 'three';

// Build a repeatable graph once. Neighbour cells keep construction local,
// and the same position attribute drives both endpoints and their lights.
export function createSignalNetwork() {
  let seed = 2401;
  const random = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const positions: number[] = [];
  const edges: number[] = [];
  const strengths: number[] = [];
  const cells = new Map<number, number[]>();
  const key = (x: number, y: number, z: number) => x + 32*y + 1024*z;
  const reach = .34;

  for (let i = 0; i < 1460; i++) {
    const azimuth = random() * Math.PI * 2;
    const h = random()*2 - 1;
    const horizontal = Math.sqrt(1-h*h);
    // A dense heart, loose surface clusters and a few disconnected sparks.
    const radius = i < 780 ? .78 + random()*.23 : i < 1240 ? .09 + random()*.76 : 1.02 + random()*.19;
    const x = radius * horizontal * Math.cos(azimuth);
    const y = radius * h;
    const z = radius * horizontal * Math.sin(azimuth);
    positions.push(x,y,z);
    strengths.push(random());
    if (i >= 1340) continue;
    const cx = Math.floor(x/reach), cy = Math.floor(y/reach), cz = Math.floor(z/reach);
    for (let a = cx-1; a <= cx+1; a++) {
      for (let b = cy-1; b <= cy+1; b++) {
        for (let c = cz-1; c <= cz+1; c++) {
          const nearby = cells.get(key(a,b,c));
          if (!nearby) continue;
          for (const j of nearby) {
            const dx = x-positions[j*3], dy = y-positions[j*3+1], dz = z-positions[j*3+2];
            const distanceSq = dx*dx + dy*dy + dz*dz;
            if (distanceSq < reach*reach && random() < (radius < .55 ? .13 : .39)) edges.push(i,j);
          }
        }
      }
    }
    const cell = key(cx,cy,cz);
    if (!cells.has(cell)) cells.set(cell, []);
    cells.get(cell)!.push(i);
    if (i > 1 && random() < .24) edges.push(i, Math.floor(random()*i));
  }

  const nodes = new THREE.BufferGeometry();
  nodes.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  nodes.setAttribute('strength', new THREE.Float32BufferAttribute(strengths, 1));
  const links = new THREE.BufferGeometry();
  links.setAttribute('position', nodes.getAttribute('position'));
  links.setAttribute('strength', nodes.getAttribute('strength'));
  links.setIndex(edges);
  return { nodes, links };
}

export const signalVertex = /* glsl */ `
  uniform float phase, energy, voice, pointScale, breath, cycle, globe;
  attribute float strength;
  varying float light;
  varying float radius;
  void main() {
    vec3 p = position;
    radius = length(p);
    float wave = sin(dot(p, vec3(4., -3., 5.)) + phase)
               + .65*sin(dot(p, vec3(-5., 7., 1.)) - phase*.71);
    p *= 1. + wave*(.056 + .027*energy) + .066*voice*sin(7.*radius-3.*phase);
    // Outer wisps lag behind the heart. Twist by depth to keep the
    // silhouette changing as the connected inner and outer layers turn.
    float twist = .24*sin(phase + 3.*p.y + 2.*radius) * radius;
    float c = cos(twist), s = sin(twist);
    p.xz = mat2(c,s,-s,c)*p.xz;
    p += .045*sin(p.zxy*8. + phase + strength*6.);
    if (radius > 1.01) p *= 1. + .065*sin(phase*1.4 + strength*7.);
    float pulse = pow(max(0.,cos(6.283185*(cycle-.42*radius)+wave*.31)), 10.);
    vec4 mv = modelViewMatrix * vec4(p,1.);
    float depth = clamp(.5 + .45*(mv.z-modelViewMatrix[3].z)/length(modelViewMatrix[0].xyz),0.,1.);
    float spark = pow(max(0., sin(phase*2.25 + strength*37.)), 8.);
    light = (.19+.81*depth)*(.24+strength*strength+.58*spark) * (.86+.12*breath+.79*pulse);
    // Let only the interior network show through the opening.
    light *= 1. - globe*smoothstep(.96,1.08,radius);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = max(1.5, (2.8+7.*strength*strength+spark*3.+pulse*2.)*pointScale);
  }
`;

export const signalFragment = /* glsl */ `
  varying float light;
  varying float radius;
  uniform float opacity, energy, errorMix, pointScale, phase, globe;
  void main() {
    vec3 color = mix(vec3(.16,.85,1.),vec3(.86,1.,1.),smoothstep(.68,1.05,light));
    color = mix(color,vec3(1.,.18,.23),errorMix);
    #ifdef NODES
      float d = length(gl_PointCoord-.5)*2.;
      float power = .92*exp(-d*d*43.) + .21*exp(-d*d*4.);
      if (radius > 1.01) power *= 1.6;
    #else
      // Interpolated radius carries short glints down the actual links.
      float glint = pow(max(0.,cos(28.*radius - phase*3. + light*4.)), 14.);
      float power = (.84+.86*glint) * (.175+.022*energy) * min(1.,pointScale+.12) * smoothstep(.05,.74,radius);
    #endif
    gl_FragColor = vec4(color, opacity*light*power*(1. - .48*globe));
  }
`;

// A camera-facing falloff keeps fine cyan threads visible over the pale
// workstation. Its luminous centre expands with the speech envelope.
export const heartVertex = /* glsl */ `
  varying vec2 coord;
  void main() {
    coord = position.xy;
    vec4 centre = modelViewMatrix[3];
    centre.xy += coord*length(modelViewMatrix[0].xyz);
    gl_Position = projectionMatrix*centre;
  }
`;

export const heartFragment = /* glsl */ `
  varying vec2 coord;
  uniform float phase, energy, voice, opacity, errorMix, breath, globe;
  void main() {
    vec2 p = coord;
    float r = length(p);
    float a = atan(p.y,p.x);
    float ripple = sin(7.*a+phase)+.55*sin(13.*a-phase);
    float edge = r + .026*ripple;
    float alpha = 1.-smoothstep(.65,1.13,edge);
    vec3 col = vec3(.016,.10,.21) + vec3(.01,.21,.27)*exp(-abs(r-.72)*6.);
    float axis = a + .72 + .23*sin(phase);
    float d = length(vec2(cos(axis)*.72,sin(axis)*1.32))*r;
    float hot = exp(-d*(7.4-voice*2.-breath*1.55))* (1.+.16*ripple);
    col += vec3(.06,.69,1.)*exp(-r*(4.2-.78*breath)) + vec3(1.,1.,.95)*hot*(1.65+energy*.3);
    if (globe > .5) {
      // Nested dipole curves trace the field around the nucleus in the cutaway.
      vec2 q = mat2(.929,-.370,.370,.929)*p;
      float flux = r*r*r / max(.002,q.x*q.x);
      float line = abs(fract(flux*5.8)-.5);
      float width = max(.018,fwidth(flux)*3.);
      float field = (1.-smoothstep(.0,width,line)) * (1.-smoothstep(.14,.38,width));
      float beam = pow(.5+.5*cos(atan(q.y,abs(q.x))*4.-phase*1.45+flux*8.),4.);
      col += vec3(.22,.81,1.) * field * (.32+.62*beam) * smoothstep(.12,.26,r);
    }
    col = mix(col,col.bgr,errorMix);
    // Keep the light inside the silhouette of the dashboard globe.
    alpha = mix(alpha,1.-smoothstep(.88,.95,r),globe);
    gl_FragColor = vec4(col,alpha*opacity);
  }
`;
