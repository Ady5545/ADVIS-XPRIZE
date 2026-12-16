// The sphere supplies real rim curvature. Project the signal onto the viewing
// plane so it stays readable as gestures turn the glass around it.
export const coreSignal = /* glsl */ `
  uniform float uTime, uVoice, uActivity, uOpacity;
  uniform float uListening, uThinking, uSearching, uError;
  varying vec3 vNormalView;
  varying vec3 vViewPosition;
  varying vec3 vObjectPosition;

  float band(float d, float width) {
    return exp(-abs(d) / width);
  }

  void main() {
    vec3 n = normalize(vNormalView);
    vec3 eye = normalize(vViewPosition);
    float facing = clamp(dot(n, eye), 0., 1.);
    vec2 p = (n - eye * facing).xy;
    float r = length(p);
    float angle = atan(p.y, p.x);
    float pixel = max(fwidth(r), .002);
    float busy = max(uThinking, uSearching);
    float t = uTime * .65;
    vec3 ice = vec3(.44, .90, 1.);
    vec3 blue = vec3(.015, .38, 1.);

    // Sapphire body with a caustic along the lower inside edge.
    vec3 col = vec3(.002, .008, .052) + vec3(.005, .07, .38) * r*r;
    col += vec3(.01,.22,.51) * pow(max(0., -p.y), 3.);
    col += blue * band(r-.89,.10) * (.31 - .22*p.y);
    col += ice * band(r-.958,.019) * (.42 - .36*p.y);
    col += ice * pow(1.-facing, 3.) * 1.4;

    // Three offset wave fronts meet at the voice source. The strands of
    // each front separate with the incoming envelope, then taper at the glass.
    float envelope = (1.-smoothstep(.5, .98, abs(p.x)));
    float gain = .22 + .16*uVoice + .055*uListening + .035*uActivity;
    for (int i=0; i<3; i++) {
      float k = float(i);
      float phase = p.x*(5.1 + .88*k) + t*(1. + k*.34) + k*2.094;
      float wave = sin(phase) * sin(p.x*3.65) * gain;
      float span = (.065 + .04*uVoice) * (1. + .65*cos(phase*1.4));
      float dy = p.y - envelope * wave;
      vec3 tint = mix(vec3(.035,.13,1.), vec3(.015,.74,1.), k*.49);
      col += tint * .19 * band(dy, .108) * envelope;
      for (int j=0; j<5; j++) {
        float strand = (float(j)-2.)*.5;
        float d = dy - strand*span*envelope;
        float w = max(pixel*.72,.005);
        col += tint * band(d,w) * (.44-.27*abs(strand)) * envelope;
      }
      col += ice * band(dy, pixel*.65) * .67 * envelope;
    }

    // The listening aperture widens. A travelling reflection marks work in progress.
    float aperture = .49 + .072*uListening + .03*uVoice;
    float sweep = pow(.5+.5*cos(angle+uTime*(1.4+uSearching)), 12.);
    col += blue * band(r-aperture,.025) * (.12 + .32*uListening);
    col += ice * band(r-aperture,pixel*.70) * (.21 + uListening*.44 + busy*sweep);
    float arc = smoothstep(-.38,.15,cos(angle*4. + .55));
    col += ice * band(r-.79,pixel*.68) * arc * (.29 + busy*sweep*2.);
    col += blue * band(r-.82,.06) * sweep * busy;
    float ticks = smoothstep(.83,.98,cos(72.*angle));
    col += ice * ticks * band(r-.835,.014) * .52;

    // Bright seed, suspended flecks in object space and a curved softbox reflection.
    col += blue * band(r,.15) * (1.18 + uActivity);
    col += ice * band(r,.052 + .018*uVoice) * 2.65;
    col += ice * band(p.y,.009) * band(p.x,.31) * .92;
    vec3 cell = normalize(vObjectPosition)*16.;
    float seed = fract(sin(dot(floor(cell),vec3(13.1,73.7,37.5)))*4375.2);
    col += ice * smoothstep(.86,1.,seed) * band(length(fract(cell)-.5), .085);
    float reflection = length((p-vec2(.12,-.16))*vec2(.93,1.));
    col += ice * band(reflection-1.02,.019) * smoothstep(.21,.8,p.y) * .77;
    col += ice * band(length((p-vec2(-.34,.67))*vec2(1.,2.4)),.125) * .74;
    col = mix(col, col.bgr, uError*.83);
    gl_FragColor = vec4(col, uOpacity);
    #include <colorspace_fragment>
  }
`;
