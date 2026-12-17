export const planetVertex = /* glsl */ `
  varying vec2 mapUv;
  varying vec3 surfaceNormal, eye;
  void main() {
    mapUv = uv;
    surfaceNormal = normalMatrix * normal;
    vec4 view = modelViewMatrix * vec4(position, 1.);
    eye = -view.xyz;
    gl_Position = projectionMatrix * view;
  }
`;

export const planetFragment = /* glsl */ `
  uniform float phase, energy, voice, opacity, errorMix, breath;
  varying vec2 mapUv;
  varying vec3 surfaceNormal, eye;

  // Vary panel widths by latitude to keep the polar caps legible.
  float hash(vec2 p) {
    vec3 a = fract(p.xyx * vec3(.1031,.1030,.0973));
    a += dot(a, a.yzx + 33.33);
    return fract((a.x + a.y) * a.z);
  }
  void main() {
    vec3 n = normalize(surfaceNormal);
    vec3 v = normalize(eye);
    vec3 sun = normalize(vec3(-.74,.68,.54));
    float light = smoothstep(-.35,1.,dot(n,sun));
    float limb = 1. - clamp(dot(n,v),0.,1.);
    float signal = .11*breath + .26*energy + .45*voice;
    float row = floor(mapUv.y * 14.);
    float sectors = 6. + 2.*floor(9.*sin((row+.5)*3.141593/14.));
    vec2 grid = vec2(mapUv.x*sectors + hash(vec2(row,5.)), mapUv.y*14.);
    vec2 cell = floor(grid);
    vec2 p = fract(grid);
    vec2 edge = min(p,1.-p);
    float id = hash(cell);
    float bevel = min(min(edge.x,edge.y), .71*(edge.x+edge.y-.083));
    float aa = clamp(fwidth(bevel)*.55,.008,.075);
    float plate = smoothstep(.031-aa,.031+aa,bevel);
    float border = 1.-smoothstep(.0,.016+aa,abs(bevel-.065));
    vec3 metal = mix(vec3(.028,.095,.215),vec3(.135,.395,.61),id);
    metal += vec3(.21,.23,.24)*smoothstep(.78,.98,id);
    vec3 color = metal*(.39+.82*light);
    color += vec3(.52,.71,.85)*pow(max(0.,dot(n,normalize(sun+v))),18.)*(.28+.38*id);
    color += border*vec3(.16,.27,.32)*light;
    float pulse = pow(max(0.,cos(12.56637*mapUv.x - phase + row)),6.);
    vec3 cyan = vec3(.12,.81,1.);
    vec3 seam = vec3(.009,.037,.095)+cyan*(.22+pulse*.42+signal)*step(.62,id);
    color = mix(seam,color,plate);
    // Recessed equatorial conduit and short illuminated panel insets.
    float lat = abs(mapUv.y-.5);
    color *= .38+.62*smoothstep(.012,.018,lat);
    color += cyan*(1.-smoothstep(.001,.005,abs(lat-.011)))*(.68+signal);
    float slot = (1.-smoothstep(.014,.055,abs(p.y-.19))) * step(.19,p.x)*step(p.x,.61);
    color += slot*step(.54,id)*mix(cyan,vec3(1.,.74,.37),step(.91,id))*(.8+signal);
    color += vec3(.24,.64,1.) * pow(limb,2.4) * (.81+signal);
    color += vec3(.78,.89,1.) * pow(limb,7.) * (.73+signal);
    gl_FragColor = vec4(mix(color,color.bgr,errorMix),opacity);
  }
`;

export const ringVertex = /* glsl */ `
  varying vec2 disc;
  varying vec3 viewPoint, centre;
  varying float radius;
  void main() {
    disc = position.xy;
    viewPoint = (modelViewMatrix * vec4(position,1.)).xyz;
    centre = modelViewMatrix[3].xyz;
    radius = .95 * length(modelViewMatrix[0].xyz);
    gl_Position = projectionMatrix * vec4(viewPoint,1.);
  }
`;

export const ringFragment = /* glsl */ `
  uniform float opacity, voice, errorMix;
  varying vec2 disc;
  varying vec3 viewPoint, centre;
  varying float radius;
  void main() {
    // The hologram is transparent, so mask the far arc against the globe analytically.
    vec3 ray = normalize(viewPoint);
    float t = dot(centre,ray);
    if (length(viewPoint) > t && length(centre-t*ray) < radius) discard;
    float r = length(disc);
    float angle = atan(disc.y,disc.x);
    float aa = max(.003,fwidth(r)*.55);
    float rail = 1.-smoothstep(.018-aa,.018+aa,abs(r-1.19));
    float trim = 1.-smoothstep(.0,.009+aa,abs(r-1.235));
    float orbit = 1.-smoothstep(.0,.007+aa,abs(r-1.30));
    float section = smoothstep(-.97,-.89,cos(angle*12.));
    float lamp = smoothstep(.59,.63,cos(angle*6.))*section;
    vec3 color = mix(vec3(.08,.25,.42),vec3(.6,.89,1.),lamp);
    color += vec3(.14,.64,.85)*(trim+voice*.25);
    float alpha = rail*section*.97 + trim*.7 + orbit*.48;
    gl_FragColor = vec4(mix(color,color.bgr,errorMix),opacity*alpha);
  }
`;
