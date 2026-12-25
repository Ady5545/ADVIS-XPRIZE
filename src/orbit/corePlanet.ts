// A continuous surface in object space keeps the curved opening and grain
// attached to the rotating globe, with no UV seam or repeated panel texture.
export const planetVertex = /* glsl */ `
  varying vec3 local, surfaceNormal, eye;
  void main() {
    local = normal;
    surfaceNormal = normalMatrix * normal;
    vec4 view = modelViewMatrix * vec4(position, 1.);
    eye = -view.xyz;
    gl_Position = projectionMatrix * view;
  }
`;

export const planetFragment = /* glsl */ `
  uniform float phase, energy, voice, opacity, errorMix, breath, aperture;
  varying vec3 local, surfaceNormal, eye;

  // Brushed flow lines fade out before they become smaller than a pixel.
  float sweep(float x, float frequency) {
    float a = x*frequency;
    return sin(a)*(1.-smoothstep(1.,3.1,fwidth(a)));
  }

  void main() {
    vec3 p = normalize(local);
    vec3 n = normalize(surfaceNormal);
    vec3 v = normalize(eye);
    vec3 sun = normalize(vec3(-.65,.78,.34));
    float day = smoothstep(-.48,1.,dot(n,sun));
    float facing = clamp(dot(n,v),0.,1.);
    float limb = 1.-facing;
    float pulse = .5+.5*breath;
    float activity = .12*pulse + .24*energy + .48*voice;

    // A changing section cut exposes the independently animated signal layer.
    float axis = p.y + .17*p.x*p.z + .055*(p.x*p.x-p.z*p.z);
    float opening = .19 + .14*facing*facing + .016*breath + .065*voice + aperture;
    float d = abs(axis) - opening;
    float aa = max(.003, fwidth(d)*.6);
    float shell = smoothstep(-aa,aa,d);
    float slope = abs(axis) + .07*p.x*p.x + .085*p.z*p.x + .045*p.z;
    float flow = slope + .013*sin(9.*slope+3.*p.x) + .008*sin(12.*p.z+2.*p.y);
    float grain = .032*sweep(flow,88.) + .024*sweep(flow,157.) + .017*sweep(flow,245.);
    vec3 satin = mix(vec3(.021,.056,.143), vec3(.10,.38,.62), day);
    satin += vec3(.29,.41,.46) * pow(max(0.,dot(n,normalize(sun+v))), 7.);
    // Wide reflected light rolls across the shell as it turns, keeping the cutaway dominant.
    float shellSheen = pow(max(0.,dot(n,normalize(sun+v))), 18.);
    satin += vec3(.045,.078,.10) * shellSheen;
    satin += vec3(.06,.12,.16)*pow(max(0.,dot(n,normalize(vec3(.67,-.84,.12)))),4.);
    satin *= 1. + grain + .068*sweep(flow,24.);
    float strata = flow + .04*sin(5.*p.x+2.*p.z);
    satin += vec3(.075,.14,.19)*pow(.5+.5*sweep(strata,32.),8.)*(.25+.75*day);
    // A narrow rim catches the light from the inner emitter.
    vec3 ice = vec3(.23,.82,1.);
    satin *= .63+.37*smoothstep(.0,.095,d);
    satin += ice*(.19+activity)*exp(-max(0.,d)*12.);
    satin += vec3(.49,.83,1.)*(1.-smoothstep(.002,.013+aa,abs(d-.009)));
    satin += vec3(.18,.53,.81)*pow(limb,2.6) + vec3(.48,.79,.93)*pow(limb,6.);
    // The translucent inner envelope is visible between the two lips.
    float inset = .036+.05*limb+.036*abs(p.x);
    float lip = smoothstep(-inset-aa,-inset+aa,d);
    float trail = pow(.5+.5*cos(6.*p.x-phase*1.35+axis*4.),5.);
    vec3 haze = ice*(.24+activity+.27*trail)*exp(-abs(d+inset)*40.);
    float veil = .02 + .64*pow(limb,2.) + .34*exp(-abs(d+inset)*18.) + .68*lip;
    vec3 windowColor = vec3(.01,.08,.20) + haze + ice*.39*limb;
    vec3 color = mix(windowColor,satin,shell);
    gl_FragColor = vec4(mix(color,color.bgr,errorMix),opacity*mix(min(1.,veil),1.,shell));
  }
`;
