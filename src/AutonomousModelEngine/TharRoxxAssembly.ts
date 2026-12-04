import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { GeneratedAssemblyPayload } from './GeometryGenerator';
import type { ComponentMetadata } from '../SpatialLibrary';

type Vec3 = [number, number, number];

// Nominal AX7L dimensions, in metres. Body contours and service parts are authored approximations.
export const THAR_ROXX = { length: 4.428, width: 1.870, height: 1.923, wheelbase: 2.850, track: 1.580 } as const;

type Finish = readonly [color: string, roughness: number, metalness: number];
const paint: Finish = ['#626b59', 0.28, 0.45];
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

  const axles = [-THAR_ROXX.wheelbase / 2, THAR_ROXX.wheelbase / 2];
  const tyreRadius = (19 * 0.0254) / 2 + 0.255 * 0.60;
  const ground = -THAR_ROXX.height / 2;
  const wheelY = ground + tyreRadius;

  box('chassis', 'Ladder chassis', [1.22, 0.14, 3.68], [0, -0.62, 0], [0, -0.64, 0], trim, 'Chassis');
  box('floor', 'Cabin floor', [1.53, 0.10, 2.66], [0, -0.43, -0.38], [0, -0.29, 0], trim, 'Cabin');
  box('roof', 'Hardtop roof', [1.61, 0.10, 2.58], [0, 0.9115, -0.51], [0, 0.88, 0], trim, 'Body');
  box('front_apron', 'Front radiator support panel', [1.56, 0.49, 0.23], [0, -0.11, 1.99], [0, 0.12, 0.38], paint, 'Body', 0.06);
  box('hood', 'Bonnet', [1.58, 0.12, 1.20], [0, 0.20, 1.53], [0, 0.60, 0.56], paint, 'Body', 0.055);
  box('cowl', 'Windscreen cowl', [1.55, 0.17, 0.28], [0, 0.17, 0.82], [0, 0.21, 0.31], paint, 'Body');
  box('windscreen', 'Windscreen', [1.48, 0.62, 0.05], [0, 0.56, 0.70], [0, 0.40, 0.55], glass, 'Glazing', 0.024, -0.26);
  box('rear_glass', 'Rear window', [1.37, 0.54, 0.06], [0, 0.54, -1.84], [0, 0.50, -0.83], glass, 'Glazing', 0.025);
  box('tailgate', 'Side-hinged tailgate', [1.48, 0.60, 0.14], [0, -0.04, -1.87], [0, 0.03, -0.92], paint, 'Body');
  box('front_bumper', 'Sculpted front bumper', [1.86, 0.28, 0.35], [0, -0.45, 2.017], [0, -0.13, 0.80], trim, 'Body', 0.085);
  box('rear_bumper', 'Rear bumper', [1.86, 0.24, 0.27], [0, -0.48, -1.94], [0, -0.14, -0.92], trim, 'Body', 0.065);
  box('grille', 'Six-slot grille surround', [1.63, 0.43, 0.13], [0, -0.083, 2.075], [0, 0.06, 0.68], paint, 'Front fascia', 0.055);
  for (let i = 0; i < 6; i++) {
    box('grille_slot_' + (i + 1), 'Grille slot ' + (i + 1), [0.112, 0.275, 0.034],
      [(i - 2.5) * 0.145, -0.083, 2.145], [0, 0.06, 0.75], trim, 'Front fascia', 0.016);
  }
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
    box(prefix + '_front_door', label + ' front door', [0.11, 0.59, 0.92], [side * 0.80, -0.13, 0.30], away(0.84), paint, 'Body');
    box(prefix + '_rear_door', label + ' rear door', [0.11, 0.59, 0.88], [side * 0.80, -0.13, -0.63], away(0.88), paint, 'Body');
    panel(prefix + '_front_window', label + ' front window',
      [[-0.43, -0.29], [0.44, -0.29], [0.29, 0.28], [-0.43, 0.28]],
      0.05, [side * 0.77, 0.53, 0.30], [side * 0.83, 0.30, 0], glass, 'Glazing');
    panel(prefix + '_rear_window', label + ' rear door window',
      [[-0.43, -0.29], [0.41, -0.29], [0.41, 0.28], [-0.20, 0.28]],
      0.05, [side * 0.77, 0.53, -0.62], [side * 0.86, 0.30, 0], glass, 'Glazing');
    panel(prefix + '_quarter_window', label + ' fixed rear quarter window',
      [[-0.35, -0.28], [0.36, -0.28], [0.55, 0.28], [-0.35, 0.28]],
      0.05, [side * 0.77, 0.53, -1.40], [side * 0.92, 0.36, -0.15], glass, 'Glazing');
    panel(prefix + '_a_pillar', label + ' windscreen pillar',
      [[-0.10, -0.34], [0.01, -0.34], [-0.14, 0.32], [-0.24, 0.32]],
      0.066, [side * 0.758, 0.53, 0.79], [side * 0.88, 0.25, 0.10], trim, 'Body');
    box(prefix + '_b_pillar', label + ' centre pillar', [0.066, 0.68, 0.075],
      [side * 0.758, 0.52, -0.143], [side * 0.86, 0.28, 0], trim, 'Body', 0.016);
    box(prefix + '_rear_pillar', label + ' rear body pillar', [0.085, 0.83, 0.15],
      [side * 0.755, 0.409, -1.795], [side * 0.91, 0.26, -0.28], trim, 'Body', 0.026);
    box(prefix + '_rocker', label + ' rocker cladding', [0.11, 0.15, 2.08], [side * 0.844, -0.46, -0.20], away(0.64), trim, 'Body');
    box(prefix + '_mirror', label + ' mirror housing', [0.14, 0.15, 0.25], [side * 0.86, 0.28, 0.76], away(0.95), trim, 'Body', 0.046);
    box(prefix + '_front_handle', label + ' front door handle', [0.035, 0.034, 0.155], [side * 0.864, 0.083, 0.015], away(0.91), trim, 'Body', 0.012);
    box(prefix + '_rear_handle', label + ' rear pillar handle', [0.035, 0.14, 0.050], [side * 0.81, 0.32, -0.92], away(0.93), trim, 'Body', 0.015);
    box(prefix + '_seat_cushion', label + ' front seat cushion', [0.48, 0.16, 0.50], [side * 0.38, -0.24, 0.25], [side * 0.48, 0.36, 0], cabin, 'Cabin', 0.068);
    box(prefix + '_seat_back', label + ' front backrest', [0.47, 0.51, 0.17], [side * 0.38, 0.04, 0.01], [side * 0.48, 0.49, 0], cabin, 'Cabin', 0.075, -0.16);
    box(prefix + '_tail_lamp', label + ' rear lamp', [0.15, 0.33, 0.073], [side * 0.79, -0.025, -1.942], [side * 0.17, 0.12, -1.04], red, 'Lighting', 0.036);
    part(prefix + '_projector', label + ' headlamp projector',
      new THREE.CylinderGeometry(0.094, 0.113, 0.035, 40).rotateX(Math.PI / 2),
      [side * 0.66, -0.065, 2.15], [side * 0.14, 0.15, 0.88], lamp, 'Lighting');
    const drl = new THREE.TorusGeometry(0.131, 0.014, 10, 44, Math.PI * 1.60)
      .rotateZ(side === -1 ? Math.PI * 0.2 : Math.PI * 1.2);
    part(prefix + '_drl', label + ' C-shaped running light', drl,
      [side * 0.66, -0.065, 2.174], [side * 0.16, 0.18, 0.96], lamp, 'Lighting');

    for (const z of axles) {
      const axle = z > 0 ? 'front' : 'rear';
      const id = prefix + '_' + axle;
      const wheelX = side * THAR_ROXX.track / 2;
      const lip = new THREE.TorusGeometry(0.425, 0.047, 12, 40, Math.PI).rotateY(Math.PI / 2);
      part(id + '_arch', label + ' ' + axle + ' arch cladding', lip,
        [side * 0.86, wheelY + 0.017, z], [side * 0.57, 0.23, 0], trim, 'Body');
      box(id + '_fender', label + ' ' + axle + ' fender shoulder', [0.18, 0.16, 0.85],
        [side * 0.78, 0.02, z], [side * 0.60, 0.43, 0], paint, 'Body', 0.043);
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
        const spoke = new RoundedBoxGeometry(0.028, 0.164, 0.047, 1, 0.012).rotateX(theta);
        part(id + '_spoke_' + i, label + ' ' + axle + ' alloy spoke ' + (i + 1), spoke,
          [wheelX + side * 0.099, wheelY + 0.139 * Math.cos(theta), z + 0.139 * Math.sin(theta)],
          [side * 1.04, -0.20, 0], alloy, 'Wheels');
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
