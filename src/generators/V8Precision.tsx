import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AdvancedEngineeringModelProps } from './AdvancedEngineeringModels';
import { InstancedPart, MergedPartMesh, pm, useMergedPart, type PartBuilder, type V3 } from './MergedPart';
import { V8_BANK_ANGLE as BANK, V8_CYLINDER_Z as Z, V8_THROW_PHASES as THROW_PHASES, resolveV8PistonKinematics, resolveV8ValveLift } from '../scientific/V8Kinematics';

type State = AdvancedEngineeringModelProps & {
  crankAngleRef?: React.MutableRefObject<number> | null;
  isKinematicPlaying?: boolean;
  kinematicSpeed?: number;
  v8Rpm?: number;
};

// Shared bank, bore and throw references keep the renderer aligned with the V8 telemetry HUD.
//
// Every part is baked into merged geometry (see MergedPart.tsx): a part that moves rigidly
// (crank, camshaft, pulleys, timing gear) is one mesh inside its animated group, and parts whose
// pieces move independently (pistons, rods, valves, spring coils) are one InstancedMesh per kind.
// Colour, metalness, roughness and clearcoat per primitive are unchanged from the per-mesh version.

const HALF_PI = Math.PI / 2;
const ROT_X: V3 = [HALF_PI, 0, 0];

export function V8StudioLightRig() {
  return (
    <group>
      {/* Model-only studio lighting: neutral key, cool rim, warm fill and soft ambient lift. */}
      <hemisphereLight args={['#dce8f5', '#121a22', 0.55]} />
      <ambientLight color="#d8e1eb" intensity={0.12} />
      <directionalLight position={[4.5, 6, 5]} color="#fff1df" intensity={1.15} />
      <directionalLight position={[-4, 2.5, -3]} color="#83cfff" intensity={0.78} />
      <directionalLight position={[1, 3, -5]} color="#f3c28c" intensity={0.38} />
      <pointLight position={[0, 2.2, 1.5]} color="#c4e4ff" intensity={2.0} distance={8} decay={2} />
    </group>
  );
}


/** A static part: one merged mesh, rebuilt only when `deps` change. */
function StaticPart({ state, build, deps = [] }: { state: State; build: (b: PartBuilder) => void; deps?: React.DependencyList }) {
  const data = useMergedPart(build, deps);
  return <MergedPartMesh state={state} data={data} />;
}

function buildPiston(b: PartBuilder) {
  // Machined crown and skirt; the ring pack is separated into real visible bands.
  b.cyl([0.148, 0.143, 0.17, 48], pm('#c4cbd0', 0.72, 0.26));
  b.cyl([0.136, 0.136, 0.075, 48], pm('#929da5', 0.66, 0.32), [0, -0.055, 0]);
  [-0.018, -0.045, -0.071].forEach((y, i) => {
    b.tor([0.143 - i * 0.003, 0.0045, 8, 48], pm(i === 2 ? '#434b51' : '#e0e5e8', 0.9, 0.2, 0.08), [0, y, 0], ROT_X);
    b.tor([0.139 - i * 0.003, 0.003, 8, 48], pm('#30383e', 0.78, 0.34, 0.05), [0, y - 0.007, 0], ROT_X);
  });
  // Wrist pin runs parallel to the crankshaft.
  b.cyl([0.026, 0.026, 0.23, 28], pm('#aab4bb', 0.96, 0.16), undefined, ROT_X);
  b.cyl([0.031, 0.031, 0.018, 24], pm('#515b63', 0.86, 0.22), [0, 0, -0.09], ROT_X);
  b.cyl([0.031, 0.031, 0.018, 24], pm('#515b63', 0.86, 0.22), [0, 0, 0.09], ROT_X);
}

function buildRod(b: PartBuilder) {
  // Forged I/H-beam shank with the small and big ends concentric with their pins.
  b.rbox([0.064, 0.34, 0.046], 0.012, 5, pm('#87939c', 0.91, 0.22));
  b.box([0.026, 0.255, 0.054], pm('#b8c1c7', 0.92, 0.18, 0.08));
  b.tor([0.044, 0.011, 10, 32], pm('#c0c8ce', 0.94, 0.17), [0, 0.16, 0]);
  b.tor([0.063, 0.014, 10, 36], pm('#9ba6ae', 0.93, 0.2), [0, -0.16, 0]);
  b.cyl([0.029, 0.029, 0.066, 24], pm('#252d33', 0.28, 0.62), [0, 0.16, 0], ROT_X);
  b.cyl([0.043, 0.043, 0.074, 24], pm('#252d33', 0.28, 0.62), [0, -0.16, 0], ROT_X);
  [-0.025, 0.025].forEach((x) => b.cyl([0.008, 0.008, 0.012, 8], pm('#d7dee3', 0.95, 0.15), [x, -0.185, 0.026]));
}

function V8CrankCore({ state }: { state: State }) {
  const crankRef = useRef<THREE.Group>(null);
  const data = useMergedPart((b) => {
    // Main journal axis and five bearing lands: true Z-axis crankshaft orientation.
    b.cyl([0.052, 0.052, 2.05, 40], pm('#aeb8c0', 0.98, 0.15), undefined, ROT_X);
    Z.forEach((z, i) => {
      const throwAngle = THROW_PHASES[i];
      const x = Math.cos(throwAngle) * 0.108;
      const y = Math.sin(throwAngle) * 0.108;
      // Forged counterweight webs flank each shared crankpin.
      [-0.086, 0.086].forEach((offset) => {
        b.rbox([0.13, 0.235, 0.065], 0.025, 5, pm('#56626b', 0.92, 0.22), [x * 0.45, y * 0.45, z + offset], [0, 0, throwAngle - Math.PI / 2]);
      });
      b.cyl([0.061, 0.061, 0.145, 36], pm('#d1d8dd', 0.99, 0.12, 0.08), [x, y, z], ROT_X);
    });
    [-0.94, -0.47, 0, 0.47, 0.94].forEach((z) => {
      b.cyl([0.075, 0.075, 0.095, 36], pm('#a4afb7', 0.96, 0.19), [0, 0, z], ROT_X);
      b.tor([0.077, 0.006, 8, 40], pm('#65717a', 0.93, 0.26), [0, 0, z + 0.045]);
    });
    // Rear crank flange: the flywheel itself is a separate selectable part.
    b.group([0, 0, 1.015], undefined, () => {
      b.cyl([0.115, 0.115, 0.09, 40], pm('#7a8790', 0.94, 0.18), undefined, ROT_X);
      b.tor([0.112, 0.008, 8, 40], pm('#d0d7dc', 0.97, 0.14));
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        b.bolt([Math.cos(a) * 0.082, Math.sin(a) * 0.082, 0.052], 0.008, 0.014);
      }
    });
  }, []);

  useFrame(() => {
    if (crankRef.current) {
      // The crank is coaxial with Z, matching the cylinder-row direction.
      crankRef.current.rotation.z = state.crankAngleRef?.current ?? 0;
    }
  });

  return (
    <group ref={crankRef}>
      <MergedPartMesh state={state} data={data} />
    </group>
  );
}

function V8BlockShell({ state }: { state: State }) {
  return <StaticPart state={state} build={buildBlockShell} />;
}

function buildBlockShell(b: PartBuilder) {
  // Open-deck crankcase: the cylinder barrels remain visible in the assembled view.
  b.rbox([0.84, 0.20, 1.98], 0.055, 6, pm('#303941', 0.52, 0.52, 0.06), [0, -0.36, 0]);
  [-1, 1].forEach((side) => {
    b.rbox([0.10, 0.34, 1.88], 0.025, 4, pm('#3a454e', 0.62, 0.46, 0.05), [side * 0.405, -0.17, 0]);
    b.rbox([0.035, 0.09, 1.82], 0.012, 3, pm('#68757e', 0.72, 0.36), [side * 0.455, -0.08, 0]);
  });

  // Narrow deck rails follow each 45-degree bank while leaving all four bores open.
  [-1, 1].forEach((sign) => {
    b.group([sign * 0.19, 0.18, sign * 0.035], [0, 0, -sign * BANK], () => {
      [-1, 1].forEach((edge) => {
        b.group([edge * 0.255, 0.035, 0], undefined, () => {
          b.rbox([0.065, 0.105, 1.84], 0.018, 4, pm('#414c55', 0.74, 0.38, 0.06));
          b.rbox([0.078, 0.018, 1.86], 0.008, 3, pm('#89969e', 0.68, 0.32, 0.08), [0, 0.061, 0]);
        });
      });
      Z.forEach((z) => ([-1, 1] as const).forEach((edge) => {
        b.cyl([0.018, 0.018, 0.012, 14], pm('#59656d', 0.8, 0.31), [edge * 0.255, 0.102, z]);
        b.bolt([edge * 0.255, 0.114, z], 0.007, 0.012);
      }));
    });
  });

  // Casting ribs and cross-bolted main-cap structure below the exposed cylinders.
  [-0.73, -0.36, 0, 0.36, 0.73].forEach((z) => {
    b.rbox([0.055, 0.30, 0.09], 0.012, 3, pm('#46525b', 0.68, 0.43, 0.04), [-0.39, -0.17, z], [0, 0, -0.25]);
    b.rbox([0.055, 0.30, 0.09], 0.012, 3, pm('#46525b', 0.68, 0.43, 0.04), [0.39, -0.17, z], [0, 0, 0.25]);
    b.rbox([0.16, 0.12, 0.15], 0.02, 3, pm('#424d56', 0.76, 0.36), [0, -0.31, z]);
    [-0.055, 0.055].forEach((x) => b.bolt([x, -0.285, z], 0.009, 0.016));
  });

  [-1, 1].forEach((side) => {
    b.group([side * 0.465, -0.245, 0], undefined, () => {
      b.rbox([0.026, 0.075, 1.78], 0.012, 3, pm('#68757e', 0.72, 0.36));
      [-0.78, -0.39, 0, 0.39, 0.78].forEach((z) => b.bolt([side * 0.012, 0.014, z], 0.008, 0.014));
    });
  });

  // Core plugs remain on the outer crankcase walls.
  [-1, 1].forEach((side) => {
    [-0.62, -0.20, 0.22, 0.62].forEach((z) => {
      b.group([side * 0.421, -0.17, z], [0, 0, side * HALF_PI], () => {
        b.cyl([0.048, 0.048, 0.014, 32], pm('#69757d', 0.78, 0.31));
        b.tor([0.041, 0.004, 8, 32], pm('#242d34', 0.48, 0.5, 0.03), undefined, ROT_X);
      });
    });
  });

  b.rbox([0.62, 0.72, 0.055], 0.035, 4, pm('#3a444d', 0.74, 0.38), [0, 0.02, 0.96]);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    b.bolt([Math.cos(a) * 0.27, Math.sin(a) * 0.25, 0.995], 0.009, 0.014);
  }
}

function V8PistonBankPart({ state, side }: { state: State; side: -1 | 1 }) {
  // The SpatialLibrary parent already supplies this bank's position and 45-degree angle.
  // Keeping this geometry local prevents the old double translation/rotation error.
  const liners = useMergedPart((b) => {
    Z.forEach((z) => {
      b.group([0, 0, z], undefined, () => {
        // Open liner makes the piston/ring pack readable in inspection and X-ray modes.
        b.cyl([0.171, 0.171, 0.44, 48, 1, true], pm('#697781', 0.87, 0.25, 0.08), [0, -0.05, 0]);
        b.tor([0.171, 0.012, 10, 48], pm('#c5cdd2', 0.94, 0.19), [0, 0.17, 0], ROT_X);
        b.tor([0.166, 0.005, 8, 48], pm('#2b3339', 0.75, 0.34), [0, 0.15, 0], ROT_X);
      });
    });
  }, []);
  const pistons = useMergedPart(buildPiston, []);
  const rods = useMergedPart(buildRod, []);
  const mat = React.useMemo(() => new THREE.Matrix4(), []);
  const q = React.useMemo(() => new THREE.Quaternion(), []);
  const pos = React.useMemo(() => new THREE.Vector3(), []);
  const one = React.useMemo(() => new THREE.Vector3(1, 1, 1), []);
  const zAxis = React.useMemo(() => new THREE.Vector3(0, 0, 1), []);

  return (
    <group>
      <MergedPartMesh state={state} data={liners} />
      <InstancedPart
        state={state}
        data={pistons}
        count={Z.length}
        update={(set) => {
          const angle = state.crankAngleRef?.current ?? 0;
          Z.forEach((z, index) => {
            // Keep piston TDC positions synchronized with the representative firing order in the HUD.
            const { pistonY } = resolveV8PistonKinematics(angle, side, index);
            set(index, mat.makeTranslation(0, pistonY, z));
          });
        }}
      />
      <InstancedPart
        state={state}
        data={rods}
        count={Z.length}
        update={(set) => {
          const angle = state.crankAngleRef?.current ?? 0;
          Z.forEach((z, index) => {
            const { crankX, crankY, pistonY, rodAngle } = resolveV8PistonKinematics(angle, side, index);
            q.setFromAxisAngle(zAxis, rodAngle);
            pos.set(crankX * 0.5, (pistonY + crankY) * 0.5, z);
            set(index, mat.compose(pos, q, one));
          });
        }}
      />
    </group>
  );
}

const VALVE_SLOTS = [-0.68, -0.22, 0.22, 0.68].flatMap((z, index) => (
  [-0.075, 0.075].map((x, valveIndex) => ({ z, x, index, valveIndex }))
));

function buildValve(b: PartBuilder) {
  b.cyl([0.008, 0.008, 0.145, 12], pm('#abb6be', 0.96, 0.18), [0, -0.01, 0]);
  b.cyl([0.022, 0.022, 0.012, 20], pm('#d1d8dd', 0.93, 0.22), [0, -0.082, 0]);
  b.cyl([0.035, 0.035, 0.014, 20], pm('#aeb8bf', 0.9, 0.2), [0, 0.052, 0]);
}

function V8CylinderHeadPart({ state, side }: { state: State; side: -1 | 1 }) {
  const body = useMergedPart((b) => {
    // Dark compressed head gasket and bright machined deck seam beneath the casting.
    b.rbox([0.545, 0.018, 1.89], 0.018, 3, pm('#303941', 0.28, 0.68, 0.02), [0, -0.119, 0]);
    b.rbox([0.535, 0.012, 1.88], 0.014, 3, pm('#b1bbc1', 0.84, 0.24, 0.08), [0, -0.132, 0]);
    // Cast-aluminium OHV head: ports and 2 valves per cylinder, not an overhead cam head.
    b.rbox([0.52, 0.22, 1.86], 0.045, 6, pm('#89969d', 0.48, 0.42, 0.08));
    [-0.68, -0.22, 0.22, 0.68].forEach((z) => {
      // Machined combustion-chamber/seat recess cues on the underside.
      [-0.075, 0.075].forEach((x) => {
        b.cyl([0.044, 0.039, 0.014, 28], pm('#717e87', 0.65, 0.38), [x, -0.097, z]);
        b.tor([0.034, 0.004, 8, 28], pm('#cfd6db', 0.82, 0.25), [x, -0.106, z], ROT_X);
      });
      // Spark plug with ceramic insulator and a steel hex base, placed at each chamber.
      b.group([-side * 0.165, 0.005, z], [0, 0, side * 0.12], () => {
        b.cyl([0.022, 0.022, 0.075, 18], pm('#c3cbd1', 0.92, 0.2), [0, 0.035, 0]);
        b.cyl([0.014, 0.014, 0.068, 16], pm('#e5e7eb', 0.1, 0.28, 0.3), [0, 0.094, 0]);
        b.cyl([0.008, 0.008, 0.025, 12], pm('#8b969e', 0.92, 0.18), [0, 0.14, 0]);
      });
      // Rocker arms and pushrod tips make the classic in-block-cam OHV architecture legible.
      [-0.08, 0.08].forEach((x, j) => {
        b.cyl([0.009, 0.009, 0.25, 12], pm('#c3ccd2', 0.94, 0.2), [-side * 0.15, -0.04, z + (j ? 0.035 : -0.035)], [0, 0, side * 0.08]);
        b.rbox([0.12, 0.026, 0.045], 0.009, 3, pm('#68757e', 0.9, 0.24), [x, 0.118, z + (j ? 0.04 : -0.04)], [0, 0, side * 0.13]);
        b.cyl([0.011, 0.011, 0.02, 10], pm('#d2d9de', 0.95, 0.17), [x, 0.13, z + (j ? 0.04 : -0.04)]);
      });
      // Machined port covers / casting ribs on the outside edge.
      [-1, 1].forEach((s) => b.box([0.032, 0.06, 0.30], pm('#8b989f', 0.68, 0.37), [s * 0.205, -0.01, z]));
    });
    [-0.72, -0.24, 0.24, 0.72].forEach((z) => {
      b.bolt([-0.18, 0.094, z], 0.009, 0.014);
      b.bolt([0.18, 0.094, z], 0.009, 0.014);
    });
  }, [side]);
  const valve = useMergedPart(buildValve, []);
  const coil = useMergedPart((b) => {
    b.tor([0.027, 0.0032, 7, 24], pm('#8c989f', 0.91, 0.25), undefined, ROT_X);
  }, []);
  const mat = React.useMemo(() => new THREE.Matrix4(), []);

  // Valve lift follows the same 720-degree cylinder cycle as the HUD's firing reference.
  const liftOf = (slot: (typeof VALVE_SLOTS)[number]) => resolveV8ValveLift(state.crankAngleRef?.current ?? 0, side, slot.index, slot.valveIndex);

  return (
    <group>
      <MergedPartMesh state={state} data={body} />
      <InstancedPart
        state={state}
        data={valve}
        count={VALVE_SLOTS.length}
        update={(set) => {
          // Valve opens down toward the combustion chamber.
          VALVE_SLOTS.forEach((slot, i) => set(i, mat.makeTranslation(slot.x, -liftOf(slot), slot.z)));
        }}
      />
      {/* Individual coil turns compress progressively toward the moving retainer. */}
      <InstancedPart
        state={state}
        data={coil}
        count={VALVE_SLOTS.length * 5}
        update={(set) => {
          VALVE_SLOTS.forEach((slot, v) => {
            const lift = liftOf(slot);
            for (let c = 0; c < 5; c++) set(v * 5 + c, mat.makeTranslation(slot.x, -0.022 + c * 0.017 - lift * (c / 4), slot.z));
          });
        }}
      />
    </group>
  );
}

function V8PushrodAndRocker({ state, side }: { state: State; side: -1 | 1 }) {
  return (
    <StaticPart state={state} deps={[side]} build={(b) => {
      Z.forEach((z) => [-0.085, 0.085].forEach((x, j) => {
        b.cyl([0.009, 0.009, 0.34, 12], pm('#c6cfd5', 0.94, 0.19), [-side * 0.12, -0.01, z + (j ? 0.055 : -0.055)]);
        b.rbox([0.095, 0.028, 0.045], 0.008, 3, pm('#67747d', 0.9, 0.24), [x, 0.17, z + (j ? 0.055 : -0.055)]);
      }));
    }} />
  );
}

function V8CamshaftPart({ state }: { state: State }) {
  const camRef = useRef<THREE.Group>(null);
  const data = useMergedPart((b) => {
    // Single in-block camshaft appropriate to this representative pushrod V8.
    b.cyl([0.034, 0.034, 1.95, 32], pm('#9eaab2', 0.97, 0.18), undefined, ROT_X);
    Z.forEach((z, index) => [-0.16, -0.055, 0.055, 0.16].forEach((offset, lobe) => {
      const phase = THROW_PHASES[index] + (lobe % 2 ? Math.PI * 0.74 : 0.18) + (lobe > 1 ? 0.22 : 0);
      b.group([0, 0, z + offset], [0, 0, phase], () => {
        b.sph([0.048, 24, 16], pm('#b9c3ca', 0.93, 0.2), [0, 0.043, 0], undefined, [0.75, 1.35, 0.72]);
      });
    }));
    b.cyl([0.085, 0.085, 0.08, 32], pm('#59656d', 0.9, 0.24), [0, 0, -0.96], ROT_X);
    b.tor([0.078, 0.009, 8, 36], pm('#c2cbd1', 0.91, 0.2), [0, 0, -1.005]);
  }, []);

  useFrame(() => {
    if (camRef.current) camRef.current.rotation.z = (state.crankAngleRef?.current ?? 0) * 0.5;
  });

  return (
    <group ref={camRef}>
      <MergedPartMesh state={state} data={data} />
    </group>
  );
}

function V8IntakePart({ state }: { state: State }) {
  return (
    <StaticPart state={state} build={(b) => {
      // Cast aluminium intake manifold spans the V valley, with eight individual runners.
      b.rbox([0.53, 0.21, 1.65], 0.065, 7, pm('#46525b', 0.42, 0.48, 0.08), [0, 0.055, 0]);
      b.rbox([0.40, 0.05, 1.42], 0.022, 4, pm('#67737b', 0.48, 0.45), [0, 0.17, 0]);
      Z.forEach((z, i) => ([-1, 1] as const).forEach((side) => {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.10, 0.025, z),
          new THREE.Vector3(side * 0.14, -0.04, z + (i - 1.5) * 0.025),
          new THREE.Vector3(side * 0.22, -0.16, z + side * 0.02),
          new THREE.Vector3(side * 0.25, -0.23, z + side * 0.035),
        ]);
        b.tube(curve, 28, 0.032, 12, false, pm('#8e7760', 0.62, 0.40, 0.05));
        b.cyl([0.018, 0.018, 0.055, 16], pm('#b8833d', 0.72, 0.28), [side * 0.20, -0.15, z], [0, 0, side * 0.38]);
      }));
      // Throttle body, bore lip and butterfly plate at the front of the manifold.
      b.group([0, 0.12, -0.83], undefined, () => {
        b.cyl([0.105, 0.12, 0.16, 40], pm('#9aa5ad', 0.86, 0.22), undefined, ROT_X);
        b.tor([0.103, 0.012, 10, 40], pm('#d4dade', 0.95, 0.16), [0, 0, -0.085]);
        b.cyl([0.072, 0.072, 0.012, 32], pm('#333e46', 0.35, 0.52), [0, 0, -0.088], ROT_X);
        b.box([0.012, 0.13, 0.014], pm('#7d8992', 0.82, 0.25), [0, 0, -0.097], [0, 0, 0.28]);
      });
      [-0.56, -0.28, 0, 0.28, 0.56].forEach((z) => b.bolt([0, 0.15, z], 0.008, 0.012));
    }} />
  );
}

function V8ValveCoversPart({ state, side }: { state: State; side: -1 | 1 }) {
  return (
    <StaticPart state={state} deps={[side]} build={(b) => {
      // Satin enamel valve covers in deep engine-blue, with restrained machined ribs.
      b.rbox([0.32, 0.145, 1.84], 0.045, 6, pm('#103c69', 0.34, 0.34, 0.32));
      b.rbox([0.21, 0.035, 1.57], 0.018, 4, pm('#1d5684', 0.38, 0.31, 0.3), [0, 0.072, 0]);
      [-0.63, -0.42, -0.21, 0, 0.21, 0.42, 0.63].forEach((z) => b.box([0.20, 0.012, 0.022], pm('#4f87ad', 0.5, 0.24, 0.2), [0, 0.094, z]));
      [-0.72, -0.24, 0.24, 0.72].forEach((z) => {
        b.bolt([-0.095, 0.083, z], 0.008, 0.012);
        b.bolt([0.095, 0.083, z], 0.008, 0.012);
      });
      b.rbox([0.13, 0.035, 0.24], 0.012, 3, pm('#c2cbd2', 0.86, 0.2), [0, 0.104, -0.48]);
      // One bank carries a real-looking service filler cap; the opposing bank gets a breather.
      b.group([0, 0.088, side < 0 ? 0.49 : -0.49], undefined, () => {
        b.cyl([0.052, 0.052, 0.025, 32], pm('#182a39', 0.44, 0.34, 0.28), [0, 0.012, 0]);
        b.tor([0.044, 0.0045, 8, 32], pm('#c3ccd2', 0.9, 0.18), [0, 0.026, 0]);
        b.cyl([0.034, 0.034, 0.012, 8], pm(side < 0 ? '#c5cdd2' : '#263c4c', 0.62, 0.29), [0, 0.033, 0]);
        [-1, 1].forEach((x) => b.box([0.009, 0.006, 0.055], pm('#d2d9de', 0.9, 0.2), [x * 0.025, 0.041, 0]));
      });
    }} />
  );
}

function V8ExhaustPart({ state, side }: { state: State; side: -1 | 1 }) {
  return (
    <StaticPart state={state} deps={[side]} build={(b) => {
      Z.forEach((z) => b.rbox([0.10, 0.085, 0.12], 0.012, 3, pm('#73716b', 0.72, 0.38), [side * 0.15, 0.015, z]));
      Z.forEach((z, i) => {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.16, 0.015, z),
          new THREE.Vector3(side * 0.26, -0.055, z + (i - 1.5) * 0.035),
          new THREE.Vector3(side * 0.36, -0.17, -0.42 + i * 0.28),
          new THREE.Vector3(side * 0.43, -0.22, -0.30 + i * 0.20),
        ]);
        b.tube(curve, 32, 0.026, 12, false, pm('#7b766e', 0.86, 0.31, 0.08));
      });
      // Four primary pipes merge into a collector rather than ending as disconnected tubes.
      b.cyl([0.067, 0.073, 0.82, 28], pm('#55585b', 0.84, 0.36), [side * 0.43, -0.22, 0.10], ROT_X);
      // Machined collector lips and subtle weld seams at both pipe ends.
      b.tor([0.069, 0.006, 8, 32], pm('#c0b29e', 0.78, 0.3), [side * 0.43, -0.22, -0.305]);
      b.tor([0.069, 0.006, 8, 32], pm('#9b8c7b', 0.78, 0.32), [side * 0.43, -0.22, 0.505]);
      b.tor([0.068, 0.009, 8, 32], pm('#b0a18e', 0.82, 0.28), [side * 0.43, -0.22, -0.315]);
      [-0.25, 0.25].forEach((z) => b.bolt([side * 0.44, -0.22, z], 0.008, 0.014));
    }} />
  );
}

function V8TimingPart({ state }: { state: State }) {
  const gearRef = useRef<THREE.Group>(null);
  const cover = useMergedPart((b) => {
    // Front timing cover is local to the library's front-face transform.
    b.rbox([0.58, 0.72, 0.075], 0.04, 6, pm('#3a454e', 0.69, 0.38, 0.08));
    b.rbox([0.48, 0.61, 0.018], 0.03, 4, pm('#2b343c', 0.62, 0.43, 0.06), [0, 0, -0.045]);
    [-0.26, 0.26].forEach((x) => [-0.31, 0.31].forEach((y) => b.bolt([x, y, 0.04], 0.009, 0.014)));
    b.tor([0.12, 0.009, 8, 40], pm('#1c242a', 0.38, 0.56), [0, -0.01, -0.085]);
  }, []);
  const gear = useMergedPart((b) => {
    b.tor([0.22, 0.028, 12, 64], pm('#262e34', 0.45, 0.53));
    b.cyl([0.18, 0.18, 0.055, 48], pm('#7c8992', 0.94, 0.19), undefined, ROT_X);
    b.cyl([0.055, 0.055, 0.062, 32], pm('#b7c1c8', 0.96, 0.16), [0, 0, -0.03], ROT_X);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      b.bolt([Math.cos(a) * 0.22, Math.sin(a) * 0.27, 0], 0.009, 0.014);
    }
  }, []);

  useFrame(() => {
    if (gearRef.current) gearRef.current.rotation.z = state.crankAngleRef?.current ?? 0;
  });

  return (
    <group>
      <MergedPartMesh state={state} data={cover} />
      <group ref={gearRef} position={[0, 0, -0.072]}>
        <MergedPartMesh state={state} data={gear} />
      </group>
    </group>
  );
}

function V8OilPanPart({ state }: { state: State }) {
  return (
    <StaticPart state={state} build={(b) => {
      // Pressed steel sump with stepped lower bowl, flange and drain plug.
      b.rbox([0.78, 0.15, 1.90], 0.045, 5, pm('#20272d', 0.48, 0.5, 0.04), [0, 0.015, 0]);
      b.rbox([0.49, 0.16, 1.36], 0.05, 5, pm('#161d22', 0.4, 0.58, 0.03), [0, -0.12, 0.02]);
      [-0.34, 0, 0.34].forEach((x) => Z.forEach((z) => b.bolt([x, 0.10, z], 0.008, 0.014)));
      [-0.62, -0.22, 0.22, 0.62].forEach((z) => b.box([0.045, 0.018, 0.20], pm('#3b454c', 0.46, 0.52), [0.24, -0.19, z]));
      b.cyl([0.024, 0.024, 0.065, 16], pm('#a8b2b9', 0.92, 0.22), [0.16, -0.21, 0.64], [0, 0, HALF_PI]);
      b.tor([0.029, 0.004, 8, 24], pm('#d1d8dc', 0.9, 0.22), [0.195, -0.21, 0.64], [0, HALF_PI, 0]);
    }} />
  );
}

function RotatingPulley({
  state,
  radius,
  position,
  ribCount = 6,
}: {
  state: State;
  radius: number;
  position: [number, number, number];
  ribCount?: number;
}) {
  const pulleyRef = useRef<THREE.Group>(null);
  // Belt-driven accessories turn faster as driven-pulley radius decreases.
  const speedRatio = 0.245 / radius;
  const data = useMergedPart((b) => {
    b.cyl([radius, radius, 0.075, 48], pm('#59656d', 0.86, 0.25), undefined, ROT_X);
    for (let i = 0; i < ribCount; i++) {
      b.tor([radius * (0.65 + i * 0.045), 0.0045, 6, 40], pm('#252d33', 0.36, 0.58), [0, 0, -0.042]);
    }
    b.cyl([radius * 0.30, radius * 0.30, 0.095, 12], pm('#c3cbd1', 0.97, 0.15), [0, 0, -0.01], ROT_X);
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      b.cyl([0.008, 0.008, 0.012, 8], pm('#e0e6ea', 0.92, 0.18), [Math.cos(angle) * radius * 0.48, Math.sin(angle) * radius * 0.48, -0.044], ROT_X);
    }
  }, [radius, ribCount]);
  useFrame(() => {
    if (pulleyRef.current) pulleyRef.current.rotation.z = (state.crankAngleRef?.current ?? 0) * speedRatio;
  });

  return (
    <group ref={pulleyRef} position={position}>
      <MergedPartMesh state={state} data={data} />
    </group>
  );
}

function V8AccessoriesPart({ state }: { state: State }) {
  return (
    <group>
      <StaticPart state={state} build={(b) => {
        const beltPoints = [
          [-0.54, 0.19, -0.182], [-0.49, 0.38, -0.182], [-0.27, 0.49, -0.182],
          [0.08, 0.49, -0.182], [0.24, 0.34, -0.182], [0.27, 0.02, -0.182],
          [0.25, -0.36, -0.182], [0.10, -0.51, -0.182], [-0.12, -0.49, -0.182],
          [-0.29, -0.34, -0.182], [-0.49, -0.14, -0.182], [-0.56, 0.02, -0.182],
        ].map((p) => new THREE.Vector3(p[0], p[1], p[2]));
        const beltCurve = new THREE.CatmullRomCurve3(beltPoints, true, 'centripetal');
        // Alternator, coolant-pump housing, crank damper and a continuous rubber belt.
        b.group([-0.42, 0.20, 0], undefined, () => {
          b.cyl([0.15, 0.15, 0.22, 40], pm('#7d8a92', 0.62, 0.42), undefined, ROT_X);
          b.cyl([0.115, 0.115, 0.23, 32], pm('#5c6871', 0.84, 0.3), [0, 0, 0.015], ROT_X);
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            b.box([0.018, 0.072, 0.16], pm('#3b454d', 0.62, 0.4), [Math.cos(a) * 0.125, Math.sin(a) * 0.125, 0.0], [0, 0, a]);
          }
        });
        b.group([0, 0.31, 0], undefined, () => {
          b.cyl([0.17, 0.19, 0.15, 40], pm('#55636c', 0.52, 0.46), undefined, ROT_X);
          b.tor([0.17, 0.012, 8, 44], pm('#c4cbd0', 0.9, 0.2), [0, 0, -0.08]);
        });
        b.tube(beltCurve, 96, 0.018, 10, true, pm('#171c20', 0.08, 0.83, 0.02));
        // Bracket and tensioner support.
        b.rbox([0.08, 0.48, 0.12], 0.015, 3, pm('#545f67', 0.79, 0.34), [0.26, -0.10, 0.02]);
        b.bolt([0.26, 0.12, 0.09], 0.009, 0.014);
        b.bolt([0.26, -0.31, 0.09], 0.009, 0.014);
      }} />
      <RotatingPulley state={state} radius={0.145} position={[-0.42, 0.20, -0.14]} ribCount={5} />
      <RotatingPulley state={state} radius={0.185} position={[0, 0.31, -0.12]} ribCount={5} />
      <RotatingPulley state={state} radius={0.245} position={[0, -0.28, -0.10]} ribCount={7} />
      <RotatingPulley state={state} radius={0.082} position={[0.25, 0.04, -0.10]} ribCount={4} />
    </group>
  );
}

function V8FlywheelPart({ state }: { state: State }) {
  return (
    <StaticPart state={state} build={(b) => {
      // Heavy flywheel and toothed starter ring at the rear crank flange.
      b.cyl([0.39, 0.39, 0.075, 64], pm('#59656d', 0.72, 0.34), undefined, ROT_X);
      b.tor([0.365, 0.022, 10, 64], pm('#323a40', 0.52, 0.48));
      b.tor([0.29, 0.012, 8, 64], pm('#a8b2b8', 0.72, 0.3), [0, 0, -0.042]);
      b.cyl([0.22, 0.22, 0.025, 48], pm('#77848c', 0.7, 0.36), [0, 0, -0.044], ROT_X);
      b.tor([0.155, 0.006, 8, 48], pm('#d1d8dd', 0.94, 0.17), [0, 0, -0.06]);
      b.cyl([0.105, 0.105, 0.025, 40], pm('#929ea6', 0.86, 0.24), [0, 0, -0.062], ROT_X);
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        b.box([0.024, 0.038, 0.07], pm('#a5afb5', 0.72, 0.32), [Math.cos(a) * 0.39, Math.sin(a) * 0.39, 0], [0, 0, a]);
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        b.bolt([Math.cos(a) * 0.245, Math.sin(a) * 0.245, 0.045], 0.012, 0.02);
      }
    }} />
  );
}

function V8StarterPart({ state }: { state: State }) {
  return (
    <group rotation={[0.15, 0.1, -0.18]}>
      <StaticPart state={state} build={(b) => {
        b.cyl([0.112, 0.112, 0.34, 36], pm('#354047', 0.48, 0.52), undefined, ROT_X);
        b.cyl([0.075, 0.075, 0.10, 28], pm('#9aa4aa', 0.68, 0.38), [0, 0, -0.205], ROT_X);
        b.rbox([0.10, 0.15, 0.25], 0.025, 4, pm('#29343b', 0.32, 0.56), [0.085, 0.11, 0.015]);
        b.cyl([0.046, 0.046, 0.14, 24], pm('#b8c1c6', 0.75, 0.3), [0.085, 0.19, 0.035]);
        b.rbox([0.25, 0.06, 0.19], 0.018, 3, pm('#59666f', 0.54, 0.48), [0, -0.12, 0.10]);
        [-0.075, 0.075].forEach((x) => b.bolt([x, -0.155, 0.16], 0.011, 0.02));
      }} />
    </group>
  );
}

function V8FuelSystemPart({ state }: { state: State }) {
  return (
    <StaticPart state={state} build={(b) => {
      ([-1, 1] as const).forEach((side) => {
        b.rbox([0.075, 0.075, 1.48], 0.022, 4, pm('#737f87', 0.68, 0.38), [side * 0.29, 0.015, 0]);
        Z.forEach((z) => {
          b.group([side * 0.245, -0.09, z], undefined, () => {
            b.cyl([0.024, 0.018, 0.13, 18], pm('#d3a65f', 0.55, 0.36), undefined, [0, 0, side * 0.24]);
            b.cyl([0.012, 0.012, 0.035, 16], pm('#26343d', 0.2, 0.54), [0, -0.078, 0]);
            b.box([0.048, 0.045, 0.07], pm('#45545e', 0.55, 0.44), [side * 0.04, 0.055, 0]);
          });
        });
        b.cyl([0.035, 0.035, 0.08, 20], pm('#9faab0', 0.65, 0.35), [side * 0.29, 0.015, -0.78], ROT_X);
      });
    }} />
  );
}

function V8IgnitionPart({ state }: { state: State }) {
  return (
    <StaticPart state={state} build={(b) => {
      ([-1, 1] as const).forEach((side) => Z.forEach((z, i) => {
        const coilX = side * 0.57;
        const coilY = 0.08;
        const wireCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(coilX, coilY, z),
          new THREE.Vector3(side * 0.51, coilY + 0.055, z + (i % 2 ? -0.04 : 0.04)),
          new THREE.Vector3(side * 0.43, coilY + 0.12, z),
          new THREE.Vector3(side * 0.35, coilY + 0.15, z + 0.02),
        ]);
        b.rbox([0.105, 0.09, 0.17], 0.018, 4, pm('#20272d', 0.22, 0.6), [coilX, coilY, z]);
        b.box([0.078, 0.022, 0.14], pm('#37434b', 0.28, 0.52), [coilX, coilY + 0.05, z]);
        b.tube(wireCurve, 18, 0.009, 8, false, pm(i % 2 ? '#b83a32' : '#252b30', 0.08, 0.68));
        b.cyl([0.019, 0.019, 0.055, 14], pm('#4e5b64', 0.42, 0.48), [side * 0.35, coilY + 0.145, z + 0.02], [0, 0, side * 0.18]);
      }));
    }} />
  );
}

function V8OilFilterPart({ state }: { state: State }) {
  return (
    <group rotation={[0.2, 0.05, -0.24]}>
      <StaticPart state={state} build={(b) => {
        b.cyl([0.105, 0.11, 0.29, 40], pm('#b52d25', 0.22, 0.44, 0.12));
        b.cyl([0.108, 0.108, 0.018, 40], pm('#7c201b', 0.28, 0.48), [0, 0.15, 0]);
        b.tor([0.075, 0.006, 8, 32], pm('#aeb8be', 0.48, 0.42), [0, -0.15, 0]);
        b.cyl([0.038, 0.038, 0.035, 24], pm('#aeb8be', 0.78, 0.3), [0, 0.17, 0]);
      }} />
    </group>
  );
}

function V8EngineMountsPart({ state }: { state: State }) {
  return (
    <StaticPart state={state} build={(b) => {
      ([-1, 1] as const).forEach((side) => {
        b.group([side * 0.46, 0, 0], undefined, () => {
          b.rbox([0.14, 0.20, 0.28], 0.025, 4, pm('#414b52', 0.54, 0.5), [0, 0.04, 0]);
          b.rbox([0.18, 0.09, 0.25], 0.03, 4, pm('#252a2e', 0.08, 0.82), [0, -0.07, 0]);
          b.rbox([0.24, 0.035, 0.32], 0.012, 3, pm('#6a767e', 0.66, 0.4), [0, -0.12, 0]);
          [-0.10, 0.10].forEach((z) => b.bolt([0, -0.14, z], 0.01, 0.018));
        });
      });
    }} />
  );
}

function V8SensorsPart({ state }: { state: State }) {
  return (
    <StaticPart state={state} build={(b) => {
      const cable = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.36, -0.12, -0.40),
        new THREE.Vector3(-0.5, -0.05, -0.25),
        new THREE.Vector3(-0.49, 0.04, -0.05),
        new THREE.Vector3(-0.40, 0.06, 0.10),
      ]);
      b.group([-0.39, -0.12, -0.42], undefined, () => {
        b.cyl([0.042, 0.042, 0.095, 20], pm('#9aa6ad', 0.62, 0.38), undefined, [0, 0, HALF_PI]);
        b.box([0.07, 0.07, 0.08], pm('#20272d', 0.12, 0.62), [0.045, 0, 0]);
      });
      b.group([0.38, -0.10, 0.60], undefined, () => {
        b.cyl([0.035, 0.035, 0.08, 18], pm('#c0c9ce', 0.72, 0.32), undefined, [0, 0, HALF_PI]);
        b.box([0.06, 0.06, 0.065], pm('#20272d', 0.12, 0.62), [-0.04, 0, 0]);
      });
      b.tube(cable, 22, 0.012, 8, false, pm('#242b30', 0.04, 0.86));
      b.rbox([0.16, 0.055, 0.24], 0.015, 3, pm('#3b464e', 0.48, 0.52), [0, -0.28, 0.05]);
    }} />
  );
}

function V8PistonBankSide({ state, side }: { state: State; side: -1 | 1 }) {
  return <V8PistonBankPart state={state} side={side} />;
}

function V8Assembly({ state }: { state: State }) {
  return (
    <group rotation={[0.12, -0.46, 0.02]}>
      <V8BlockShell state={state} />
      <V8PistonBankPart state={state} side={-1} />
      <V8PistonBankPart state={state} side={1} />
      <V8CylinderHeadPart state={state} side={-1} />
      <V8CylinderHeadPart state={state} side={1} />
      <V8PushrodAndRocker state={state} side={-1} />
      <V8PushrodAndRocker state={state} side={1} />
      <V8CamshaftPart state={state} />
      <V8IntakePart state={state} />
      <V8ValveCoversPart state={state} side={-1} />
      <V8ValveCoversPart state={state} side={1} />
      <V8ExhaustPart state={state} side={-1} />
      <V8ExhaustPart state={state} side={1} />
      <V8CrankCore state={state} />
      <V8TimingPart state={state} />
      <V8OilPanPart state={state} />
      <V8AccessoriesPart state={state} />
    </group>
  );
}

export function V8Block({ state }: { state: State }) {
  return <V8BlockShell state={state} />;
}

export function V8Crankshaft({ state }: { state: State }) {
  return <V8CrankCore state={state} />;
}

export function V8PistonBank({ state }: { state: State }) {
  return <V8PistonBankSide state={state} side={-1} />;
}

export function V8Head({ state }: { state: State }) {
  return <V8CylinderHeadPart state={state} side={-1} />;
}

export function V8ValveCover({ state }: { state: State }) {
  return <V8ValveCoversPart state={state} side={-1} />;
}

export function V8Camshaft({ state }: { state: State }) {
  return <V8CamshaftPart state={state} />;
}

export function V8IntakeManifold({ state }: { state: State }) {
  return <V8IntakePart state={state} />;
}

export function V8ExhaustManifold({ state }: { state: State }) {
  return <V8ExhaustPart state={state} side={-1} />;
}

export function V8TimingCover({ state }: { state: State }) {
  return <V8TimingPart state={state} />;
}

export function V8OilPan({ state }: { state: State }) {
  return <V8OilPanPart state={state} />;
}

export function V8Accessories({ state }: { state: State }) {
  return <V8AccessoriesPart state={state} />;
}

export function renderV8PrecisionComponent(
  objectId: string,
  componentId: string,
  state: State
): React.ReactNode | null {
  if (objectId !== 'v8_engine') return null;

  // The collapsed component is intentionally still the complete hero assembly.
  // Individual component selections return the same coherent subsystem while the
  // parent transform/metadata controls its isolation and explode behavior.
  switch (componentId) {
    case 'v8_block':
      return <V8Block state={state} />;
    case 'v8_crankshaft':
      return <V8Crankshaft state={state} />;
    case 'v8_pistons_a':
      return <V8PistonBankSide state={state} side={-1} />;
    case 'v8_pistons_b':
      return <V8PistonBankSide state={state} side={1} />;
    case 'v8_head_a':
      return <V8CylinderHeadPart state={state} side={-1} />;
    case 'v8_head_b':
      return <V8CylinderHeadPart state={state} side={1} />;
    case 'v8_valve_cover_a':
      return <V8ValveCoversPart state={state} side={-1} />;
    case 'v8_valve_cover_b':
      return <V8ValveCoversPart state={state} side={1} />;
    case 'v8_camshaft':
      return <V8CamshaftPart state={state} />;
    case 'v8_intake':
      return <V8IntakeManifold state={state} />;
    case 'v8_exhaust_a':
      return <V8ExhaustPart state={state} side={-1} />;
    case 'v8_exhaust_b':
      return <V8ExhaustPart state={state} side={1} />;
    case 'v8_timing_cover':
      return <V8TimingCover state={state} />;
    case 'v8_oil_pan':
      return <V8OilPanPart state={state} />;
    case 'v8_accessories':
      return <V8AccessoriesPart state={state} />;
    case 'v8_flywheel':
      return <V8FlywheelPart state={state} />;
    case 'v8_starter':
      return <V8StarterPart state={state} />;
    case 'v8_fuel_system':
      return <V8FuelSystemPart state={state} />;
    case 'v8_ignition':
      return <V8IgnitionPart state={state} />;
    case 'v8_oil_filter':
      return <V8OilFilterPart state={state} />;
    case 'v8_mounts':
      return <V8EngineMountsPart state={state} />;
    case 'v8_sensors':
      return <V8SensorsPart state={state} />;
    default:
      return null;
  }
}
