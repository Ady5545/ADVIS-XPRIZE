import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { GeneratedAssemblyPayload } from './GeometryGenerator';
import type { ComponentMetadata } from '../SpatialLibrary';

type Vec3 = [number, number, number];

// Nominal AX7L dimensions, in metres. Body contours and service parts are authored approximations.
export const THAR_ROXX = { length: 4.428, width: 1.870, height: 1.923, wheelbase: 2.850, track: 1.580 } as const;

type Finish = readonly [color: string, roughness: number, metalness: number];
const paint: Finish = ['#edece6', 0.24, 0.19];
const trim: Finish = ['#272c30', 0.58, 0.10];
const rubber: Finish = ['#26282a', 0.85, 0];
const glass: Finish = ['#253a45', 0.18, 0.28];
const alloy: Finish = ['#9aa3ab', 0.33, 0.73];
const cabin: Finish = ['#ada08c', 0.72, 0];
const lamp: Finish = ['#f3f1dc', 0.22, 0.11];
const red: Finish = ['#d22d36', 0.28, 0.14];

export function generateTharRoxx(): GeneratedAssemblyPayload {
  const components: ComponentMetadata[] = [];
  const geometries: GeneratedAssemblyPayload['geometries'] = {};
  const meshSpecs: GeneratedAssemblyPayload['meshSpecs'] = {};

  function part(id: string, name: string, geometry: THREE.BufferGeometry, position: Vec3,
    offset: Vec3, finish: Finish, category: string) {
    geometry.computeBoundingBox();
    const size = geometry.boundingBox!.getSize(new THREE.Vector3()).toArray();
    const color = new THREE.Color(finish[0]);
    const tones = new Float32Array(geometry.getAttribute('position').count * 3);
    for (let i = 0; i < tones.length; i += 3) color.toArray(tones, i);
    geometry.setAttribute('color', new THREE.BufferAttribute(tones, 3));
    geometry.userData.pbr = { roughness: finish[1], metalness: finish[2], clearcoat: finish === paint ? 0.4 : 0.05 };
    components.push({
      id, name, category, description: 'Part of the reference-based THAR ROXX visualization.',
      shape: 'custom', position, explodedOffset: offset, size, color: finish[0],
    });
    geometries[id] = geometry;
    meshSpecs[id] = { id, name, meshType: 'CUSTOM_PRIMITIVE', parameters: {}, color: finish[0] };
  }

  function box(id: string, name: string, size: Vec3, position: Vec3, offset: Vec3, finish: Finish, group: string, radius = 0.035, tilt = 0) {
    const geometry = new RoundedBoxGeometry(...size, 2, radius);
    if (tilt) geometry.rotateX(tilt);
    part(id, name, geometry, position, offset, finish, group);
  }

  // A bevelled plate in the Y/Z plane, with its origin at the named panel centre.
  function panel(id: string, name: string, outline: [number, number][], depth: number,
    position: Vec3, offset: Vec3, finish: Finish, group: string) {
    const shape = new THREE.Shape(outline.map(([z, y]) => new THREE.Vector2(-z, y)));
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth, steps: 1, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2,
    });
    geometry.translate(0, 0, -depth / 2);
    geometry.rotateY(Math.PI / 2);
    part(id, name, geometry, position, offset, finish, group);
  }

  // Surface profiles are in the same metre coordinate frame as the wheels.
  // A bevelled silhouette, rather than a box per body panel, closes the body
  // without covering the wheel openings or fusing inspectable components.
  function profilePanel(id: string, name: string, outline: [number, number][],
    x: number, depth: number, offset: Vec3, finish: Finish, group: string) {
    const zs = outline.map(point => point[0]);
    const ys = outline.map(point => point[1]);
    const cz = (Math.min(...zs) + Math.max(...zs)) / 2;
    const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    panel(id, name, outline.map(([z, y]) => [z - cz, y - cy]), depth, [x, cy, cz], offset, finish, group);
  }

  // A closed, convex cross-section loft. Stations run rear-to-front. Taper,
  // shoulder breaks and curvature are authored in metres; no photo textures.
  function loft(id: string, name: string,
    stations: { z: number; width: number; low: number; high: number; shoulder: number }[],
    offset: Vec3, finish: Finish, group: string) {
    const vertices: number[] = [];
    const indices: number[] = [];
    for (const { z, width: w, low, high, shoulder } of stations) {
      const ring = [
        [-w * .91, low], [w * .91, low],
        [w, low + (high - low) * .24], [w, shoulder],
        [w * .88, high], [-w * .88, high],
        [-w, shoulder], [-w, low + (high - low) * .24],
      ];
      ring.forEach(([x, y]) => vertices.push(x, y, z));
    }
    const n = 8;
    for (let station = 0; station < stations.length - 1; station++) {
      for (let j = 0; j < n; j++) {
        const a = station * n + j;
        const b = station * n + (j + 1) % n;
        indices.push(a, b, b + n, a, b + n, a + n);
      }
    }
    const end = (stations.length - 1) * n;
    for (let j = 1; j < n - 1; j++) indices.push(0, j + 1, j, end, end + j, end + j + 1);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    const centre = geometry.boundingBox!.getCenter(new THREE.Vector3());
    geometry.translate(-centre.x, -centre.y, -centre.z);
    part(id, name, geometry, centre.toArray() as Vec3, offset, finish, group);
  }

  const axles = [-THAR_ROXX.wheelbase / 2, THAR_ROXX.wheelbase / 2];
  const tyreRadius = (19 * 0.0254) / 2 + 0.255 * 0.60;
  const ground = -THAR_ROXX.height / 2;
  const wheelY = ground + tyreRadius;

  box('chassis', 'Ladder chassis', [1.22, 0.14, 3.68], [0, -0.62, 0], [0, -0.64, 0], trim, 'Chassis');
  box('floor', 'Cabin floor', [1.53, 0.10, 2.66], [0, -0.43, -0.38], [0, -0.29, 0], trim, 'Cabin');
  loft('roof', 'Contoured contrast hardtop roof', [
    { z: -1.91, width: .75, low: .835, high: .91, shoulder: .88 },
    { z: -1.83, width: .792, low: .83, high: .95, shoulder: .91 },
    { z: -1.30, width: .805, low: .83, high: .9615, shoulder: .92 },
    { z: -.30, width: .805, low: .83, high: .9615, shoulder: .92 },
    { z: .48, width: .787, low: .83, high: .949, shoulder: .91 },
    { z: .64, width: .76, low: .84, high: .91, shoulder: .88 },
  ], [0, .88, 0], trim, 'Body');
  box('front_apron', 'Front radiator support panel', [1.56, 0.49, 0.23], [0, -0.11, 1.99], [0, 0.12, 0.38], paint, 'Body', 0.06);
  loft('hood', 'Sculpted bonnet with raised shoulders', [
    { z: .78, width: .756, low: .12, high: .232, shoulder: .192 },
    { z: .88, width: .775, low: .13, high: .254, shoulder: .203 },
    { z: 1.25, width: .777, low: .115, high: .255, shoulder: .20 },
    { z: 1.75, width: .768, low: .10, high: .229, shoulder: .184 },
    { z: 2.01, width: .735, low: .077, high: .19, shoulder: .15 },
    { z: 2.055, width: .706, low: .072, high: .149, shoulder: .121 },
  ], [0, .60, .56], paint, 'Body');
  box('cowl', 'Windscreen cowl', [1.55, 0.17, 0.28], [0, 0.17, 0.82], [0, 0.21, 0.31], paint, 'Body');
  box('windscreen', 'Upright windscreen', [1.49, .65, .052], [0, .535, .716], [0, .40, .55], glass, 'Glazing', .023, -.27);
  box('windscreen_base', 'Windscreen lower frame', [1.57, .075, .095], [0, .218, .794], [0, .34, .46], trim, 'Glazing', .016);
  box('windscreen_header', 'Windscreen upper frame', [1.54, .065, .09], [0, .837, .634], [0, .45, .50], trim, 'Glazing', .016);
  for (const side of [-1, 1]) {
    box((side < 0 ? 'left' : 'right') + '_wiper', 'Windscreen wiper', [.48, .019, .023], [side * .36, .267, .825], [side * .14, .38, .56], trim, 'Glazing', .007);
  }
  box('rear_glass', 'Rear window', [1.37, 0.54, 0.06], [0, 0.54, -1.84], [0, 0.50, -0.83], glass, 'Glazing', 0.025);
  box('tailgate', 'Side-hinged tailgate', [1.48, 0.60, 0.14], [0, -0.04, -1.87], [0, 0.03, -0.92], paint, 'Body');
  loft('front_bumper', 'Sculpted full-width front bumper', [
    { z: 1.84, width: .91, low: -.53, high: -.31, shoulder: -.345 },
    { z: 1.95, width: .93, low: -.56, high: -.28, shoulder: -.325 },
    { z: 2.10, width: .90, low: -.56, high: -.31, shoulder: -.36 },
    { z: 2.214, width: .81, low: -.50, high: -.35, shoulder: -.39 },
  ], [0, -.13, .80], trim, 'Body');
  box('lower_intake', 'Lower bumper air intake', [.78, .135, .04], [0, -.415, 2.194], [0, -.12, .91], ['#101214', .86, 0], 'Front fascia', .022);
  box('skid_trim', 'Lower skid trim', [.76, .065, .14], [0, -.54, 2.095], [0, -.32, .78], alloy, 'Body', .022);
  box('rear_bumper', 'Rear bumper', [1.86, 0.24, 0.27], [0, -0.48, -1.94], [0, -0.14, -0.92], trim, 'Body', 0.065);
  // The signature split grille is modeled as an actual perforated face,
  // not black bars attached to a solid block. Each mesh insert is selectable.
  const fascia = new THREE.Shape([
    new THREE.Vector2(-.79, -.255), new THREE.Vector2(.79, -.255),
    new THREE.Vector2(.815, -.20), new THREE.Vector2(.815, .115),
    new THREE.Vector2(.75, .185), new THREE.Vector2(-.75, .185),
    new THREE.Vector2(-.815, .115), new THREE.Vector2(-.815, -.20),
  ]);
  const aperture = (x: number, y: number, w: number, h: number) => {
    const hole = new THREE.Path();
    const r = .012;
    hole.moveTo(x - w / 2 + r, y - h / 2);
    hole.lineTo(x + w / 2 - r, y - h / 2);
    hole.quadraticCurveTo(x + w / 2, y - h / 2, x + w / 2, y - h / 2 + r);
    hole.lineTo(x + w / 2, y + h / 2 - r);
    hole.quadraticCurveTo(x + w / 2, y + h / 2, x + w / 2 - r, y + h / 2);
    hole.lineTo(x - w / 2 + r, y + h / 2);
    hole.quadraticCurveTo(x - w / 2, y + h / 2, x - w / 2, y + h / 2 - r);
    hole.lineTo(x - w / 2, y - h / 2 + r);
    hole.quadraticCurveTo(x - w / 2, y - h / 2, x - w / 2 + r, y - h / 2);
    fascia.holes.push(hole);
  };
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * .142;
    aperture(x, .055, .112, .175);
    aperture(x, -.160, .103, .105);
    const upper = new RoundedBoxGeometry(.118, .181, .028, 2, .009).translate(0, .055, 0);
    const lower = new RoundedBoxGeometry(.109, .111, .028, 2, .009).translate(0, -.160, 0);
    const inserts = mergeGeometries([upper, lower]);
    upper.dispose(); lower.dispose();
    if (!inserts) throw new Error('Unable to generate split grille insert');
    part('grille_slot_' + (i + 1), 'Upper and lower grille mesh insert ' + (i + 1),
      inserts, [x, 0, 2.087], [0, .06, .75], ['#141719', .83, .06], 'Front fascia');
  }
  for (const side of [-1, 1]) {
    const headlampOpening = new THREE.Path();
    headlampOpening.absarc(side * .641, -.025, .145, 0, Math.PI * 2, false);
    fascia.holes.push(headlampOpening);
  }
  const grilleGeometry = new THREE.ExtrudeGeometry(fascia, { depth: .054, bevelEnabled: true,
    bevelSize: .004, bevelThickness: .004, bevelSegments: 2, curveSegments: 24, steps: 1 });
  grilleGeometry.translate(0, 0, -.027);
  part('grille', 'Double-stacked six-slot grille and headlight surround', grilleGeometry,
    [0, 0, 2.10], [0, .06, .68], paint, 'Front fascia');
  box('dashboard', 'Dashboard', [1.48, 0.18, 0.38], [0, 0.065, 0.64], [0, 0.37, 0.10], trim, 'Cabin');
  box('display', 'Center display', [0.31, 0.19, 0.035], [0, 0.13, 0.438], [0, 0.52, 0.04], glass, 'Cabin', 0.012);
  box('engine', 'Illustrative engine bay power unit', [0.60, 0.41, 0.67], [0, -0.14, 1.15], [0, 0.83, 0.10], alloy, 'Powertrain', 0.07);
  box('radiator', 'Radiator', [0.93, 0.40, 0.09], [0, -0.13, 1.87], [0, 0.38, 0.33], trim, 'Powertrain', 0.019);
  box('rear_bench', 'Rear bench cushion', [1.34, 0.16, 0.49], [0, -0.22, -0.86], [0, 0.49, -0.37], cabin, 'Cabin', 0.06);
  box('rear_backrest', 'Rear bench backrest', [1.34, 0.47, 0.16], [0, 0.02, -1.12], [0, 0.62, -0.43], cabin, 'Cabin', 0.06, -0.12);

  for (const side of [-1, 1]) {
    const label = side === -1 ? 'Left' : 'Right';
    const prefix = label.toLowerCase();
    const away = (distance: number): Vec3 => [side * distance, 0, 0];
    // Shared silhouette stations close the doors, fenders and glazing at
    // their seams. The arch shoulders follow the opening rather than filling it.
    const skin = side * .803;
    profilePanel(prefix + '_front_door', label + ' front door',
      [[-.165, -.422], [.744, -.422], [.779, -.338], [.779, .203], [-.165, .203]],
      skin, .096, away(.84), paint, 'Body');
    profilePanel(prefix + '_rear_door', label + ' rear door',
      [[-1.106, -.08], [-.99, -.283], [-.94, -.423], [-.195, -.423], [-.195, .203], [-1.106, .203]],
      skin, .096, away(.88), paint, 'Body');
    profilePanel(prefix + '_front_window', label + ' front window',
      [[-.148, .213], [.766, .213], [.604, .829], [-.148, .829]],
      side * .763, .044, [side * .83, .30, 0], glass, 'Glazing');
    profilePanel(prefix + '_rear_window', label + ' rear door window',
      [[-1.092, .213], [-.190, .213], [-.190, .829], [-.966, .829]],
      side * .763, .044, [side * .86, .30, 0], glass, 'Glazing');
    profilePanel(prefix + '_quarter_window', label + ' triangular fixed rear quarter window',
      [[-1.79, .213], [-1.167, .213], [-1.37, .829], [-1.79, .829]],
      side * .763, .044, [side * .92, .36, -.15], glass, 'Glazing');
    profilePanel(prefix + '_a_pillar', label + ' raked windscreen pillar',
      [[.746, .188], [.84, .188], [.684, .847], [.592, .847]],
      side * .765, .073, [side * .88, .25, .10], trim, 'Body');
    box(prefix + '_b_pillar', label + ' centre pillar', [.073, .657, .073],
      [side * .765, .52, -.170], [side * .86, .28, 0], trim, 'Body', .012);
    profilePanel(prefix + '_c_pillar', label + ' wide angled rear door pillar',
      [[-1.186, .196], [-1.056, .196], [-.939, .837], [-1.385, .837]],
      side * .764, .065, [side * .92, .27, -.13], trim, 'Body');
    box(prefix + '_rear_pillar', label + ' rear body pillar', [.095, .64, .145],
      [side * .764, .523, -1.824], [side * .91, .26, -.28], trim, 'Body', .019);
    box(prefix + '_beltline', label + ' continuous window belt seal', [.077, .035, 2.59],
      [side * .786, .202, -.52], [side * .83, .24, 0], trim, 'Glazing', .007);
    box(prefix + '_roof_rail', label + ' hardtop lower frame', [.088, .047, 2.47],
      [side * .769, .836, -.60], [side * .85, .46, -.14], trim, 'Body', .010);
    box(prefix + '_rocker', label + ' rocker cladding', [.12, .14, 1.91],
      [side * .842, -.476, -.095], away(.64), trim, 'Body', .023);
    box(prefix + '_side_step', label + ' side running board', [.18, .07, 1.89],
      [side * .839, -.583, -.09], away(.72), trim, 'Body', .022);
    for (const doorZ of [.725, -.22]) {
      const door = doorZ > 0 ? 'front' : 'rear';
      for (const y of [-.28, .10]) {
        box(prefix + '_' + door + '_hinge_' + (y > 0 ? 'upper' : 'lower'), label + ' ' + door + ' external hinge',
          [.034, .062, .12], [side * .858, y, doorZ], away(.89), paint, 'Body', .009);
      }
    }
    box(prefix + '_mirror', label + ' mirror housing', [0.14, 0.15, 0.25], [side * 0.86, 0.28, 0.76], away(0.95), trim, 'Body', 0.046);
    box(prefix + '_front_handle', label + ' front door handle', [0.035, 0.034, 0.155], [side * 0.864, 0.083, 0.015], away(0.91), trim, 'Body', 0.012);
    box(prefix + '_rear_handle', label + ' vertical rear door handle', [.035, .14, .050], [side * .811, .34, -1.06], away(.93), trim, 'Body', .015);
    box(prefix + '_seat_cushion', label + ' front seat cushion', [0.48, 0.16, 0.50], [side * 0.38, -0.24, 0.25], [side * 0.48, 0.36, 0], cabin, 'Cabin', 0.068);
    box(prefix + '_seat_back', label + ' front backrest', [0.47, 0.51, 0.17], [side * 0.38, 0.04, 0.01], [side * 0.48, 0.49, 0], cabin, 'Cabin', 0.075, -0.16);
    box(prefix + '_tail_lamp', label + ' rear lamp', [0.15, 0.33, 0.073], [side * 0.79, -0.025, -1.942], [side * 0.17, 0.12, -1.04], red, 'Lighting', 0.036);
    part(prefix + '_headlamp_bezel', label + ' round black headlamp bezel',
      new THREE.CylinderGeometry(.146, .146, .045, 64).rotateX(Math.PI / 2),
      [side * .641, -.025, 2.116], [side * .12, .12, .82], trim, 'Lighting');
    part(prefix + '_projector', label + ' recessed headlamp projector',
      new THREE.CylinderGeometry(.072, .092, .037, 48).rotateX(Math.PI / 2),
      [side * .641, -.025, 2.146], [side * .14, .15, .88], ['#b4c2c7', .16, .32], 'Lighting');
    const drl = new THREE.TorusGeometry(.122, .012, 12, 60, Math.PI * 1.62)
      .rotateZ(side === -1 ? Math.PI * .19 : Math.PI * 1.19);
    part(prefix + '_drl', label + ' C-shaped running light', drl,
      [side * .641, -.025, 2.151], [side * .16, .18, .96], lamp, 'Lighting');
    box(prefix + '_indicator', label + ' rectangular front indicator', [.12, .065, .055],
      [side * .795, .03, 1.99], [side * .24, .13, .72], lamp, 'Lighting', .012);
    part(prefix + '_fog_bezel', label + ' circular bumper fog-lamp housing',
      new THREE.CylinderGeometry(.077, .077, .045, 36).rotateX(Math.PI / 2),
      [side * .695, -.419, 2.186], [side * .18, -.13, .85], trim, 'Lighting');
    part(prefix + '_fog_lamp', label + ' fog lamp',
      new THREE.CylinderGeometry(.049, .059, .035, 36).rotateX(Math.PI / 2),
      [side * .695, -.419, 2.201], [side * .18, -.13, .94], lamp, 'Lighting');

    for (const z of axles) {
      const axle = z > 0 ? 'front' : 'rear';
      const id = prefix + '_' + axle;
      const wheelX = side * THAR_ROXX.track / 2;
      // Trapezoidal wheel openings are a defining ROXX silhouette cue.
      panel(id + '_arch', label + ' ' + axle + ' trapezoidal arch cladding',
        [[-.50,.065],[-.47,.285],[-.34,.52],[.34,.52],[.47,.285],[.50,.065],
         [.435,.065],[.40,.26],[.275,.423],[-.275,.423],[-.40,.26],[-.435,.065]],
        .106, [side * .872, wheelY, z], [side * .57, .23, 0], trim, 'Body');
      if (axle === 'front') {
        profilePanel(id + '_fender', label + ' front wing and fender shoulder',
          [[.798,-.43],[.94,-.44],[.956,-.29],[1.085,wheelY+.51],
           [1.765,wheelY+.51],[1.894,-.29],[1.928,-.41],[2.01,-.35],
           [2.03,.145],[1.90,.202],[.798,.203]],
          skin, .11, [side * .60, .43, 0], paint, 'Body');
      } else {
        profilePanel(id + '_fender', label + ' rear quarter panel and fender shoulder',
          [[-2.00,-.393],[-1.925,-.43],[-1.895,-.29],[-1.765,wheelY+.51],
           [-1.106,wheelY+.51],[-1.106,.203],[-1.93,.203],[-2.00,.155]],
          skin, .11, [side * .60, .43, 0], paint, 'Body');
      }
      const treadBlocks = Array.from({ length: 40 }, (_, index) => {
        const theta = index * Math.PI * 2 / 40;
        return new THREE.BoxGeometry(0.155, 0.010, 0.032)
          .translate(0, tyreRadius - 0.003, 0).rotateX(theta);
      });
      const tread = mergeGeometries(treadBlocks);
      treadBlocks.forEach(block => block.dispose());
      if (tread) part(id + '_tread', label + ' ' + axle + ' all-terrain tread', tread,
        [wheelX, wheelY, z], [side * 0.92, -0.20, 0], rubber, 'Wheels');
      part(id + '_wheel', label + ' ' + axle + ' wheel tyre',
        new THREE.LatheGeometry([
          [0.24, -0.11], [0.33, -0.125], [0.375, -0.11], [tyreRadius, -0.091], [tyreRadius, 0.091],
          [0.375, 0.11], [0.33, 0.125], [0.24, 0.11], [0.24, -0.11],
        ].map(([r, x]) => new THREE.Vector2(r, x)), 56).rotateZ(-Math.PI / 2),
        [wheelX, wheelY, z], [side * 0.92, -0.20, 0], rubber, 'Wheels');
      part(id + '_rim', label + ' ' + axle + ' alloy rim',
        new THREE.CylinderGeometry(0.244, 0.244, 0.074, 48).rotateZ(Math.PI / 2),
        [wheelX + side * 0.052, wheelY, z], [side * 1.04, -0.20, 0], trim, 'Wheels');
      for (let i = 0; i < 5; i++) {
        const theta = (i / 5) * Math.PI * 2;
        const spokeShape = new THREE.Shape([
          new THREE.Vector2(-.025,.049), new THREE.Vector2(.025,.049),
          new THREE.Vector2(.067,.196), new THREE.Vector2(.037,.231),
          new THREE.Vector2(.004,.138), new THREE.Vector2(-.027,.231),
          new THREE.Vector2(-.065,.196),
        ]);
        const spoke = new THREE.ExtrudeGeometry(spokeShape, { depth: .025, bevelEnabled: true,
          bevelThickness: .004, bevelSize: .004, bevelSegments: 2, steps: 1 });
        spoke.translate(0, 0, -.0125);
        spoke.rotateY(Math.PI / 2);
        spoke.rotateX(theta);
        part(id + '_spoke_' + i, label + ' ' + axle + ' diamond-cut split alloy spoke ' + (i + 1), spoke,
          [wheelX + side * .099, wheelY, z], [side * 1.04, -.20, 0], alloy, 'Wheels');
      }
      part(id + '_hub', label + ' ' + axle + ' wheel hub',
        new THREE.CylinderGeometry(0.067, 0.067, 0.032, 28).rotateZ(Math.PI / 2),
        [wheelX + side * 0.107, wheelY, z], [side * 1.04, -0.20, 0], alloy, 'Wheels');
    }
  }
  part('spare_wheel', 'Tailgate-mounted spare wheel', new THREE.TorusGeometry(0.295, 0.089, 16, 64),
    [0.13, -0.13, -2.125], [0, 0, -1.24], rubber, 'Wheels');
  part('spare_rim', 'Spare wheel rim', new THREE.CylinderGeometry(0.227, 0.227, 0.062, 42).rotateX(Math.PI / 2),
    [0.13, -0.13, -2.15], [0, 0, -1.30], alloy, 'Wheels');
  part('steering_wheel', 'Right-hand steering wheel', new THREE.TorusGeometry(0.156, 0.023, 10, 40).rotateX(-0.44),
    [0.39, 0.13, 0.39], [0.38, 0.53, 0.09], trim, 'Cabin');

  return { components, geometries, meshSpecs };
}
