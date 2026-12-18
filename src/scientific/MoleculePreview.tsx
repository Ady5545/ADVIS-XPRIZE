import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { CHEMISTRY_DATABASE, ChemicalEntity, resolveChemicalEntity } from '../LearnEngine/ChemistryDatabase';
import { getAtomProps } from '../LearnEngine/ChemistryPrimitives';
import { AtomData, BondData, MOLECULE_REGISTRY, MoleculeData } from '../LearnEngine/MolecularEngine';
import './molecule-preview.css';

export interface MoleculePreviewProps {
  formula: string;
}

type RenderMode = 'ball-and-stick' | 'space-filling';

type Selection =
  | { kind: 'atom'; atomId: string }
  | { kind: 'bond'; bondId: string }
  | null;

type Mat3 = readonly [
  number, number, number,
  number, number, number,
  number, number, number
];

type Quat = readonly [number, number, number, number];

interface ElementVisualSpec {
  name: string;
  atomicNumber?: number;
  highlight: string;
  mid: string;
  shadow: string;
  rim: string;
  stroke: string;
  labelInk: string;
  covalentRadius: number;
  vdwRadius: number;
}

const ELEMENT_SPECS: Record<string, ElementVisualSpec> = {
  H: {
    name: 'Hydrogen',
    atomicNumber: 1,
    highlight: '#ffffff',
    mid: '#dde6f0',
    shadow: '#8ea3b8',
    rim: '#c8dfee',
    stroke: '#5b7288',
    labelInk: '#102436',
    covalentRadius: 0.31,
    vdwRadius: 1.10,
  },
  B: {
    name: 'Boron',
    atomicNumber: 5,
    highlight: '#fbc4b6',
    mid: '#d8705b',
    shadow: '#8b3726',
    rim: '#c9786b',
    stroke: '#6c281a',
    labelInk: '#ffffff',
    covalentRadius: 0.84,
    vdwRadius: 1.92,
  },
  C: {
    name: 'Carbon',
    atomicNumber: 6,
    highlight: '#84919f',
    mid: '#384352',
    shadow: '#151c26',
    rim: '#4b6379',
    stroke: '#0e141d',
    labelInk: '#f8fafc',
    covalentRadius: 0.76,
    vdwRadius: 1.70,
  },
  N: {
    name: 'Nitrogen',
    atomicNumber: 7,
    highlight: '#91b8ff',
    mid: '#2d66d6',
    shadow: '#14337f',
    rim: '#4982db',
    stroke: '#0f2766',
    labelInk: '#ffffff',
    covalentRadius: 0.71,
    vdwRadius: 1.55,
  },
  O: {
    name: 'Oxygen',
    atomicNumber: 8,
    highlight: '#fca0a0',
    mid: '#d93030',
    shadow: '#7c1212',
    rim: '#cb565e',
    stroke: '#610e0e',
    labelInk: '#ffffff',
    covalentRadius: 0.66,
    vdwRadius: 1.52,
  },
  F: {
    name: 'Fluorine',
    atomicNumber: 9,
    highlight: '#bbf7c7',
    mid: '#44b45f',
    shadow: '#1c662f',
    rim: '#5dc27d',
    stroke: '#155024',
    labelInk: '#0a2411',
    covalentRadius: 0.57,
    vdwRadius: 1.47,
  },
  Na: {
    name: 'Sodium',
    atomicNumber: 11,
    highlight: '#d4c6fa',
    mid: '#7a59d3',
    shadow: '#42288a',
    rim: '#8d7ad8',
    stroke: '#321e6c',
    labelInk: '#ffffff',
    covalentRadius: 1.66,
    vdwRadius: 2.27,
  },
  P: {
    name: 'Phosphorus',
    atomicNumber: 15,
    highlight: '#fec78d',
    mid: '#e66712',
    shadow: '#8f3604',
    rim: '#d47c45',
    stroke: '#6e2902',
    labelInk: '#ffffff',
    covalentRadius: 1.07,
    vdwRadius: 1.80,
  },
  S: {
    name: 'Sulfur',
    atomicNumber: 16,
    highlight: '#fef08a',
    mid: '#d4a008',
    shadow: '#825c02',
    rim: '#cfb04a',
    stroke: '#664802',
    labelInk: '#241800',
    covalentRadius: 1.05,
    vdwRadius: 1.80,
  },
  Cl: {
    name: 'Chlorine',
    atomicNumber: 17,
    highlight: '#98f5b8',
    mid: '#1d9952',
    shadow: '#0d572d',
    rim: '#42ad77',
    stroke: '#094221',
    labelInk: '#ffffff',
    covalentRadius: 1.02,
    vdwRadius: 1.75,
  },
};

function getElementVisualSpec(rawElement: string): ElementVisualSpec {
  const trimmed = rawElement.trim();
  const normalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
  if (ELEMENT_SPECS[normalized]) {
    return ELEMENT_SPECS[normalized];
  }
  const fallback = getAtomProps(normalized);
  return {
    name: normalized || 'Element',
    highlight: '#e2ecf5',
    mid: fallback.color,
    shadow: '#334155',
    rim: '#94a3b8',
    stroke: '#1e293b',
    labelInk: '#ffffff',
    covalentRadius: fallback.size,
    vdwRadius: Math.max(1.2, fallback.size * 1.8),
  };
}

function normalizeFormulaLookup(raw: string): string {
  return raw
    .trim()
    .replace(/₀/g, '0')
    .replace(/₁/g, '1')
    .replace(/₂/g, '2')
    .replace(/₃/g, '3')
    .replace(/₄/g, '4')
    .replace(/₅/g, '5')
    .replace(/₆/g, '6')
    .replace(/₇/g, '7')
    .replace(/₈/g, '8')
    .replace(/₉/g, '9')
    .replace(/⁺/g, '+')
    .replace(/⁻/g, '-');
}

function resolveRegistryKey(formula: string): string | null {
  const normalized = normalizeFormulaLookup(formula);
  if (!normalized) return null;
  if (MOLECULE_REGISTRY[normalized]) return normalized;

  const lower = normalized.toLowerCase();
  const directKey = Object.keys(MOLECULE_REGISTRY).find((k) => k.toLowerCase() === lower);
  if (directKey) return directKey;

  const entity = resolveChemicalEntity(normalized, true);
  if (entity && MOLECULE_REGISTRY[entity.formula]) {
    return entity.formula;
  }
  return null;
}

function formatFormulaParts(formula: string): Array<{ text: string; kind: 'base' | 'sub' | 'sup' }> {
  const parts: Array<{ text: string; kind: 'base' | 'sub' | 'sup' }> = [];
  for (let i = 0; i < formula.length; i += 1) {
    const ch = formula[i];
    if (ch === '+' || ch === '-') {
      parts.push({ text: ch, kind: 'sup' });
    } else if (/\d/.test(ch)) {
      parts.push({ text: ch, kind: 'sub' });
    } else {
      parts.push({ text: ch, kind: 'base' });
    }
  }
  return parts;
}

function renderFormattedFormula(formula: string) {
  return formatFormulaParts(formula).map((part, idx) => {
    if (part.kind === 'sub') return <sub key={idx}>{part.text}</sub>;
    if (part.kind === 'sup') return <sup key={idx}>{part.text}</sup>;
    return <React.Fragment key={idx}>{part.text}</React.Fragment>;
  });
}

function rotX(angle: number): Mat3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [1, 0, 0, 0, c, -s, 0, s, c];
}

function rotY(angle: number): Mat3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [c, 0, s, 0, 1, 0, -s, 0, c];
}

function mulMat3(a: Mat3, b: Mat3): Mat3 {
  return [
    a[0] * b[0] + a[1] * b[3] + a[2] * b[6],
    a[0] * b[1] + a[1] * b[4] + a[2] * b[7],
    a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
    a[3] * b[0] + a[4] * b[3] + a[5] * b[6],
    a[3] * b[1] + a[4] * b[4] + a[5] * b[7],
    a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
    a[6] * b[0] + a[7] * b[3] + a[8] * b[6],
    a[6] * b[1] + a[7] * b[4] + a[8] * b[7],
    a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
  ];
}

function orthonormalizeMat3(m: Mat3): Mat3 {
  let x0 = m[0], x1 = m[1], x2 = m[2];
  const xLen = Math.hypot(x0, x1, x2) || 1;
  x0 /= xLen; x1 /= xLen; x2 /= xLen;

  let y0 = m[3], y1 = m[4], y2 = m[5];
  const dotXY = x0 * y0 + x1 * y1 + x2 * y2;
  y0 -= dotXY * x0; y1 -= dotXY * x1; y2 -= dotXY * x2;
  const yLen = Math.hypot(y0, y1, y2) || 1;
  y0 /= yLen; y1 /= yLen; y2 /= yLen;

  const z0 = x1 * y2 - x2 * y1;
  const z1 = x2 * y0 - x0 * y2;
  const z2 = x0 * y1 - x1 * y0;

  return [x0, x1, x2, y0, y1, y2, z0, z1, z2];
}

function mat3ToQuat(m: Mat3): Quat {
  const trace = m[0] + m[4] + m[8];
  if (trace > 0) {
    const s = Math.sqrt(trace + 1.0) * 2;
    return [0.25 * s, (m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s];
  }
  if (m[0] > m[4] && m[0] > m[8]) {
    const s = Math.sqrt(1.0 + m[0] - m[4] - m[8]) * 2;
    return [(m[7] - m[5]) / s, 0.25 * s, (m[1] + m[3]) / s, (m[2] + m[6]) / s];
  }
  if (m[4] > m[8]) {
    const s = Math.sqrt(1.0 + m[4] - m[0] - m[8]) * 2;
    return [(m[2] - m[6]) / s, (m[1] + m[3]) / s, 0.25 * s, (m[5] + m[7]) / s];
  }
  const s = Math.sqrt(1.0 + m[8] - m[0] - m[4]) * 2;
  return [(m[3] - m[1]) / s, (m[2] + m[6]) / s, (m[5] + m[7]) / s, 0.25 * s];
}

function quatToMat3(q: Quat): Mat3 {
  const [w, x, y, z] = q;
  const xx = x * x, yy = y * y, zz = z * z;
  const xy = x * y, xz = x * z, yz = y * z;
  const wx = w * x, wy = w * y, wz = w * z;
  return [
    1 - 2 * (yy + zz), 2 * (xy - wz), 2 * (xz + wy),
    2 * (xy + wz), 1 - 2 * (xx + zz), 2 * (yz - wx),
    2 * (xz - wy), 2 * (yz + wx), 1 - 2 * (xx + yy),
  ];
}

function slerpQuat(a: Quat, b: Quat, t: number): Quat {
  let [aw, ax, ay, az] = a;
  let [bw, bx, by, bz] = b;
  let dot = aw * bw + ax * bx + ay * by + az * bz;
  if (dot < 0) {
    dot = -dot;
    bw = -bw; bx = -bx; by = -by; bz = -bz;
  }
  if (dot > 0.9995) {
    const len = Math.hypot(
      aw + t * (bw - aw),
      ax + t * (bx - ax),
      ay + t * (by - ay),
      az + t * (bz - az),
    ) || 1;
    return [
      (aw + t * (bw - aw)) / len,
      (ax + t * (bx - ax)) / len,
      (ay + t * (by - ay)) / len,
      (az + t * (bz - az)) / len,
    ];
  }
  const theta0 = Math.acos(Math.min(1, Math.max(-1, dot)));
  const theta = theta0 * t;
  const sinTheta = Math.sin(theta);
  const sinTheta0 = Math.sin(theta0);
  const s0 = Math.cos(theta) - (dot * sinTheta) / sinTheta0;
  const s1 = sinTheta / sinTheta0;
  return [
    s0 * aw + s1 * bw,
    s0 * ax + s1 * bx,
    s0 * ay + s1 * by,
    s0 * az + s1 * bz,
  ];
}

const DEFAULT_ROTATION: Mat3 = orthonormalizeMat3(mulMat3(rotX(-0.30), rotY(0.46)));
const MIN_ZOOM = 0.6;
const MAX_ZOOM = 2.4;

function clampZoom(z: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));
}

function matricesApproxEqual(a: Mat3, b: Mat3, eps = 0.008): boolean {
  for (let i = 0; i < 9; i += 1) {
    if (Math.abs(a[i] - b[i]) > eps) return false;
  }
  return true;
}

function getAtomDisplayRadius(spec: ElementVisualSpec, mode: RenderMode): number {
  if (mode === 'space-filling') {
    return spec.vdwRadius * 0.62;
  }
  return 0.21 + Math.pow(spec.covalentRadius, 0.55) * 0.22;
}

function getBondLabel(bond: BondData): string {
  if (bond.type === 'ionic') return 'Ionic Bond';
  if (bond.type === 'aromatic' || bond.order === 1.5) return 'Aromatic Bond (1.5)';
  if (bond.type === 'hydrogen') return 'Hydrogen Bond';
  if (bond.order === 3) return 'Triple Covalent';
  if (bond.order === 2) return 'Double Covalent';
  return 'Single Covalent';
}

function getBondSymbol(bond: BondData): string {
  if (bond.type === 'ionic') return '···';
  if (bond.type === 'aromatic' || bond.order === 1.5) return '≒';
  if (bond.order === 3) return '≡';
  if (bond.order === 2) return '=';
  return '–';
}

interface CenteredAtom {
  atom: AtomData;
  cx: number;
  cy: number;
  cz: number;
  spec: ElementVisualSpec;
}

interface ProjectedAtom {
  kind: 'atom';
  atom: AtomData;
  spec: ElementVisualSpec;
  rx: number;
  ry: number;
  rz: number;
  sx: number;
  sy: number;
  sr: number;
  depthNorm: number;
}

interface ProjectedBond {
  kind: 'bond';
  bond: BondData;
  atomA: ProjectedAtom;
  atomB: ProjectedAtom;
  z: number;
}

export function MoleculePreview({ formula }: MoleculePreviewProps) {
  const uid = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [viewport, setViewport] = useState({ width: 420, height: 340 });
  const [mode, setMode] = useState<RenderMode>('ball-and-stick');
  const [rotation, setRotation] = useState<Mat3>(DEFAULT_ROTATION);
  const [zoom, setZoom] = useState<number>(1);
  const [selection, setSelection] = useState<Selection>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const rotationRef = useRef<Mat3>(rotation);
  rotationRef.current = rotation;
  const zoomRef = useRef<number>(zoom);
  zoomRef.current = zoom;
  const velocityRef = useRef<{ vx: number; vy: number }>({ vx: 0, vy: 0 });
  const inertiaRafRef = useRef<number | null>(null);
  const resetRafRef = useRef<number | null>(null);
  const justDraggedRef = useRef(false);
  const dragRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    moved: boolean;
  }>({ pointerId: null, startX: 0, startY: 0, lastX: 0, lastY: 0, moved: false });

  // Track prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Track container dimensions so projection fills 100% of variable parent sizes cleanly
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setViewport({ width: rect.width, height: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const stopAnimations = useCallback(() => {
    if (inertiaRafRef.current !== null) {
      cancelAnimationFrame(inertiaRafRef.current);
      inertiaRafRef.current = null;
    }
    if (resetRafRef.current !== null) {
      cancelAnimationFrame(resetRafRef.current);
      resetRafRef.current = null;
    }
  }, []);

  useEffect(() => stopAnimations, [stopAnimations]);

  const resolvedKey = useMemo(() => resolveRegistryKey(formula), [formula]);

  const moleculeInfo = useMemo<{
    data: MoleculeData | null;
    entity: ChemicalEntity | null;
    centeredAtoms: CenteredAtom[];
    uniqueElements: Array<{ element: string; spec: ElementVisualSpec }>;
  }>(() => {
    if (!resolvedKey) {
      return { data: null, entity: null, centeredAtoms: [], uniqueElements: [] };
    }
    const generator = MOLECULE_REGISTRY[resolvedKey];
    const data = generator ? generator() : null;
    const entity = CHEMISTRY_DATABASE[resolvedKey] ?? resolveChemicalEntity(resolvedKey, true);
    if (!data || data.atoms.length === 0) {
      return { data, entity, centeredAtoms: [], uniqueElements: [] };
    }

    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    let minZ = Infinity, maxZ = -Infinity;
    for (const a of data.atoms) {
      if (a.position.x < minX) minX = a.position.x;
      if (a.position.x > maxX) maxX = a.position.x;
      if (a.position.y < minY) minY = a.position.y;
      if (a.position.y > maxY) maxY = a.position.y;
      if (a.position.z < minZ) minZ = a.position.z;
      if (a.position.z > maxZ) maxZ = a.position.z;
    }
    const ox = (minX + maxX) * 0.5;
    const oy = (minY + maxY) * 0.5;
    const oz = (minZ + maxZ) * 0.5;

    const elMap = new Map<string, ElementVisualSpec>();
    const centeredAtoms: CenteredAtom[] = data.atoms.map((atom) => {
      const spec = getElementVisualSpec(atom.element);
      if (!elMap.has(atom.element)) {
        elMap.set(atom.element, spec);
      }
      return {
        atom,
        cx: atom.position.x - ox,
        cy: atom.position.y - oy,
        cz: atom.position.z - oz,
        spec,
      };
    });

    const uniqueElements = Array.from(elMap.entries()).map(([element, spec]) => ({
      element,
      spec,
    }));

    return { data, entity, centeredAtoms, uniqueElements };
  }, [resolvedKey]);

  // Reset camera & selection when switching formulas
  useEffect(() => {
    stopAnimations();
    velocityRef.current = { vx: 0, vy: 0 };
    setRotation(DEFAULT_ROTATION);
    setZoom(1);
    setSelection(null);
  }, [resolvedKey, stopAnimations]);

  // Clear bond selection when switching to space-filling where bonds are hidden
  const handleModeChange = useCallback((nextMode: RenderMode) => {
    setMode(nextMode);
    if (nextMode === 'space-filling') {
      setSelection((prev) => (prev?.kind === 'bond' ? null : prev));
    }
  }, []);

  const handleReset = useCallback(() => {
    stopAnimations();
    velocityRef.current = { vx: 0, vy: 0 };
    if (reducedMotion) {
      setRotation(DEFAULT_ROTATION);
      setZoom(1);
      return;
    }
    const startQ = mat3ToQuat(rotationRef.current);
    const endQ = mat3ToQuat(DEFAULT_ROTATION);
    const startZoom = zoomRef.current;
    const duration = 300;
    const t0 = performance.now();

    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setRotation(orthonormalizeMat3(quatToMat3(slerpQuat(startQ, endQ, eased))));
      setZoom(startZoom + (1 - startZoom) * eased);
      if (p < 1) {
        resetRafRef.current = requestAnimationFrame(step);
      } else {
        resetRafRef.current = null;
      }
    };
    resetRafRef.current = requestAnimationFrame(step);
  }, [reducedMotion, stopAnimations]);

  const applyIncrementalRotation = useCallback((yawDelta: number, pitchDelta: number) => {
    const delta = mulMat3(rotX(pitchDelta), rotY(yawDelta));
    setRotation((prev) => orthonormalizeMat3(mulMat3(delta, prev)));
  }, []);

  const startInertia = useCallback(() => {
    if (reducedMotion) return;
    const step = () => {
      const { vx, vy } = velocityRef.current;
      if (Math.hypot(vx, vy) < 0.00045) {
        velocityRef.current = { vx: 0, vy: 0 };
        inertiaRafRef.current = null;
        return;
      }
      applyIncrementalRotation(vx, vy);
      velocityRef.current = { vx: vx * 0.91, vy: vy * 0.91 };
      inertiaRafRef.current = requestAnimationFrame(step);
    };
    inertiaRafRef.current = requestAnimationFrame(step);
  }, [applyIncrementalRotation, reducedMotion]);

  // Non-passive wheel zoom inside stage
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * 0.0014);
      setZoom((prev) => clampZoom(prev * factor));
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [moleculeInfo.data]);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    stopAnimations();
    justDraggedRef.current = false;
    velocityRef.current = { vx: 0, vy: 0 };
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false,
    };
  }, [stopAnimations]);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag.pointerId !== e.pointerId) return;
    const totalDist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
    if (!drag.moved && totalDist >= 4) {
      drag.moved = true;
      setIsDragging(true);
      stageRef.current?.setPointerCapture(e.pointerId);
    }
    if (!drag.moved) return;

    const dx = e.clientX - drag.lastX;
    const dy = e.clientY - drag.lastY;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;

    const sensitivity = 0.0095;
    const yawDelta = dx * sensitivity;
    const pitchDelta = dy * sensitivity;
    applyIncrementalRotation(yawDelta, pitchDelta);
    velocityRef.current = {
      vx: velocityRef.current.vx * 0.45 + yawDelta * 0.55,
      vy: velocityRef.current.vy * 0.45 + pitchDelta * 0.55,
    };
  }, [applyIncrementalRotation]);

  const handlePointerUpOrCancel = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag.pointerId !== e.pointerId) return;
    const wasMoved = drag.moved;
    drag.pointerId = null;
    drag.moved = false;
    setIsDragging(false);
    if (stageRef.current?.hasPointerCapture(e.pointerId)) {
      stageRef.current.releasePointerCapture(e.pointerId);
    }
    if (wasMoved) {
      justDraggedRef.current = true;
      requestAnimationFrame(() => {
        justDraggedRef.current = false;
      });
      startInertia();
    } else if (
      e.type === 'pointerup' &&
      !(e.target as Element | null)?.closest('.advis-mol-preview__interactive')
    ) {
      setSelection(null);
    }
  }, [startInertia]);

  const handleStageKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== stageRef.current) return;
    const step = e.shiftKey ? 0.06 : 0.14;
    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        stopAnimations();
        applyIncrementalRotation(-step, 0);
        break;
      case 'ArrowRight':
        e.preventDefault();
        stopAnimations();
        applyIncrementalRotation(step, 0);
        break;
      case 'ArrowUp':
        e.preventDefault();
        stopAnimations();
        applyIncrementalRotation(0, -step);
        break;
      case 'ArrowDown':
        e.preventDefault();
        stopAnimations();
        applyIncrementalRotation(0, step);
        break;
      case '+':
      case '=':
        e.preventDefault();
        setZoom((z) => clampZoom(z * 1.15));
        break;
      case '-':
      case '_':
        e.preventDefault();
        setZoom((z) => clampZoom(z / 1.15));
        break;
      case '0':
      case 'r':
      case 'R':
        e.preventDefault();
        handleReset();
        break;
      case 'Escape':
        if (selection) {
          e.preventDefault();
          setSelection(null);
        }
        break;
      default:
        break;
    }
  }, [applyIncrementalRotation, handleReset, selection, stopAnimations]);

  // Project 3D coordinates into SVG screen space
  const projection = useMemo(() => {
    const { data, centeredAtoms } = moleculeInfo;
    if (!data || centeredAtoms.length === 0) return null;

    const topReserve = 44;
    const bottomReserve = 46;
    const availW = Math.max(120, viewport.width - 20);
    const availH = Math.max(120, viewport.height - topReserve - bottomReserve);
    const centerX = viewport.width * 0.5;
    const centerY = topReserve + availH * 0.48;

    let maxExtent = 0.85;
    for (const item of centeredAtoms) {
      const r = getAtomDisplayRadius(item.spec, mode);
      const dist = Math.hypot(item.cx, item.cy, item.cz) + r;
      if (dist > maxExtent) maxExtent = dist;
    }

    const fitScale = (Math.min(availW, availH) * 0.42) / maxExtent;
    const cameraDist = Math.max(maxExtent * 4.4, 8.5);

    const rotated = centeredAtoms.map((item) => {
      const rx = rotation[0] * item.cx + rotation[1] * item.cy + rotation[2] * item.cz;
      const ry = rotation[3] * item.cx + rotation[4] * item.cy + rotation[5] * item.cz;
      const rz = rotation[6] * item.cx + rotation[7] * item.cy + rotation[8] * item.cz;
      return { item, rx, ry, rz };
    });

    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const p of rotated) {
      if (p.rz < minZ) minZ = p.rz;
      if (p.rz > maxZ) maxZ = p.rz;
    }
    const zSpan = Math.max(0.001, maxZ - minZ);

    const atomMap = new Map<string, ProjectedAtom>();
    const projectedAtoms: ProjectedAtom[] = rotated.map(({ item, rx, ry, rz }) => {
      const persp = cameraDist / Math.max(cameraDist - rz, cameraDist * 0.35);
      const displayR = getAtomDisplayRadius(item.spec, mode);
      const proj: ProjectedAtom = {
        kind: 'atom',
        atom: item.atom,
        spec: item.spec,
        rx,
        ry,
        rz,
        sx: centerX + rx * fitScale * zoom * persp,
        sy: centerY - ry * fitScale * zoom * persp,
        sr: Math.max(4, displayR * fitScale * zoom * persp),
        depthNorm: (rz - minZ) / zSpan,
      };
      atomMap.set(item.atom.id, proj);
      return proj;
    });

    const projectedBonds: ProjectedBond[] =
      mode === 'ball-and-stick'
        ? data.bonds
            .map((bond): ProjectedBond | null => {
              const a = atomMap.get(bond.atomA);
              const b = atomMap.get(bond.atomB);
              if (!a || !b) return null;
              return {
                kind: 'bond',
                bond,
                atomA: a,
                atomB: b,
                z: (a.rz + b.rz) * 0.5,
              };
            })
            .filter((b): b is ProjectedBond => b !== null)
        : [];

    const drawList: Array<ProjectedAtom | ProjectedBond> = [
      ...projectedBonds,
      ...projectedAtoms,
    ].sort((u, v) => {
      const uz = u.kind === 'atom' ? u.rz : u.z;
      const vz = v.kind === 'atom' ? v.rz : v.z;
      if (Math.abs(uz - vz) > 1e-4) return uz - vz;
      // Draw bonds before atoms on coplanar ties so sphere contours cap bond ends cleanly
      if (u.kind !== v.kind) return u.kind === 'bond' ? -1 : 1;
      return 0;
    });

    // Ground shadow bounds
    let minSX = Infinity, maxSX = -Infinity, maxSY = -Infinity;
    for (const a of projectedAtoms) {
      if (a.sx - a.sr < minSX) minSX = a.sx - a.sr;
      if (a.sx + a.sr > maxSX) maxSX = a.sx + a.sr;
      if (a.sy + a.sr > maxSY) maxSY = a.sy + a.sr;
    }
    const shadowCX = (minSX + maxSX) * 0.5;
    const shadowCY = Math.min(viewport.height - 48, maxSY + Math.max(8, fitScale * 0.2));
    const shadowRX = Math.max(22, (maxSX - minSX) * 0.48);
    const shadowRY = Math.max(5.5, shadowRX * 0.16);

    return {
      centerX,
      centerY,
      fitScale,
      cameraDist,
      atomMap,
      drawList,
      shadow: { cx: shadowCX, cy: shadowCY, rx: shadowRX, ry: shadowRY },
    };
  }, [moleculeInfo, mode, rotation, viewport.height, viewport.width, zoom]);

  // Contextual facts for selected atom or bond (strictly derived from project data)
  const selectedAtomDetails = useMemo(() => {
    if (selection?.kind !== 'atom' || !moleculeInfo.data) return null;
    const atom = moleculeInfo.data.atoms.find((a) => a.id === selection.atomId);
    if (!atom) return null;
    const spec = getElementVisualSpec(atom.element);
    const incidentBonds = moleculeInfo.data.bonds.filter(
      (b) => b.atomA === atom.id || b.atomB === atom.id,
    );
    const totalOrder = incidentBonds.reduce((sum, b) => sum + b.order, 0);
    const neighborSymbols = incidentBonds
      .map((b) => {
        const otherId = b.atomA === atom.id ? b.atomB : b.atomA;
        return moleculeInfo.data?.atoms.find((a) => a.id === otherId)?.element;
      })
      .filter((el): el is string => Boolean(el));
    const functionalGroups = (moleculeInfo.data.functionalGroups || [])
      .filter((fg) => fg.atomIds.includes(atom.id))
      .map((fg) => fg.type);

    return {
      atom,
      spec,
      bondCount: incidentBonds.length,
      totalOrder,
      neighborSymbols,
      functionalGroups,
    };
  }, [moleculeInfo.data, selection]);

  const selectedBondDetails = useMemo(() => {
    if (selection?.kind !== 'bond' || !moleculeInfo.data) return null;
    const bond = moleculeInfo.data.bonds.find((b) => b.id === selection.bondId);
    if (!bond) return null;
    const a = moleculeInfo.data.atoms.find((at) => at.id === bond.atomA);
    const b = moleculeInfo.data.atoms.find((at) => at.id === bond.atomB);
    if (!a || !b) return null;
    return {
      bond,
      elementA: a.element,
      elementB: b.element,
      length: bond.length || a.position.distanceTo(b.position),
    };
  }, [moleculeInfo.data, selection]);

  const isDefaultView = matricesApproxEqual(rotation, DEFAULT_ROTATION) && Math.abs(zoom - 1) < 0.01;
  const displayFormula = resolvedKey || formula.trim() || '—';

  if (!moleculeInfo.data || !projection) {
    return (
      <div className="advis-mol-preview" ref={containerRef}>
        <div className="advis-mol-preview__empty">
          <div className="advis-mol-preview__empty-card">
            3D coordinates unavailable for <strong>{displayFormula}</strong>
          </div>
        </div>
      </div>
    );
  }

  const { entity, uniqueElements } = moleculeInfo;
  const geometryLabel = entity?.molecularGeometry || moleculeInfo.data.geometry;
  const angleLabel = entity?.bondAngles;

  return (
    <div className="advis-mol-preview" ref={containerRef}>
      {/* Top quiet header pill or contextual selection inspector */}
      <div className="advis-mol-preview__hud">
        {selectedAtomDetails ? (
          <div className="advis-mol-preview__inspector" role="status" aria-live="polite">
            <div className="advis-mol-preview__inspector-head">
              <span
                className="advis-mol-preview__swatch"
                style={{ backgroundColor: selectedAtomDetails.spec.mid }}
                aria-hidden="true"
              />
              <span className="advis-mol-preview__inspector-title">
                {selectedAtomDetails.spec.name} ({selectedAtomDetails.atom.element})
              </span>
              {selectedAtomDetails.spec.atomicNumber !== undefined && (
                <span className="advis-mol-preview__badge">
                  Z={selectedAtomDetails.spec.atomicNumber}
                </span>
              )}
              {selectedAtomDetails.atom.hybridization && (
                <span className="advis-mol-preview__badge">
                  {selectedAtomDetails.atom.hybridization}
                </span>
              )}
              <button
                type="button"
                className="advis-mol-preview__close"
                aria-label="Clear atom selection"
                onClick={() => setSelection(null)}
              >
                <X size={13} strokeWidth={2.2} />
              </button>
            </div>
            <div className="advis-mol-preview__inspector-facts">
              <span>
                Bonds: <strong>{selectedAtomDetails.bondCount}</strong>
                {selectedAtomDetails.totalOrder !== selectedAtomDetails.bondCount
                  ? ` (order ${selectedAtomDetails.totalOrder})`
                  : ''}
              </span>
              {selectedAtomDetails.neighborSymbols.length > 0 && (
                <span>
                  Bonded to <strong>{selectedAtomDetails.neighborSymbols.join(', ')}</strong>
                </span>
              )}
              {selectedAtomDetails.functionalGroups.length > 0 && (
                <span>
                  Group: <strong>{selectedAtomDetails.functionalGroups.join(', ')}</strong>
                </span>
              )}
              <span className="advis-mol-preview__coords">
                ({selectedAtomDetails.atom.position.x.toFixed(2)},{' '}
                {selectedAtomDetails.atom.position.y.toFixed(2)},{' '}
                {selectedAtomDetails.atom.position.z.toFixed(2)}) Å
              </span>
            </div>
          </div>
        ) : selectedBondDetails ? (
          <div className="advis-mol-preview__inspector" role="status" aria-live="polite">
            <div className="advis-mol-preview__inspector-head">
              <span className="advis-mol-preview__inspector-title">
                {selectedBondDetails.elementA} {getBondSymbol(selectedBondDetails.bond)}{' '}
                {selectedBondDetails.elementB}
              </span>
              <span className="advis-mol-preview__badge">
                {getBondLabel(selectedBondDetails.bond)}
              </span>
              <button
                type="button"
                className="advis-mol-preview__close"
                aria-label="Clear bond selection"
                onClick={() => setSelection(null)}
              >
                <X size={13} strokeWidth={2.2} />
              </button>
            </div>
            <div className="advis-mol-preview__inspector-facts">
              <span>
                Length: <strong>{selectedBondDetails.length.toFixed(2)} Å</strong>
              </span>
              <span>
                Order: <strong>{selectedBondDetails.bond.order}</strong>
              </span>
              <span>
                {selectedBondDetails.bond.type === 'ionic'
                  ? 'Electrostatic interaction'
                  : `Shared e⁻: ${selectedBondDetails.bond.order * 2}`}
              </span>
            </div>
          </div>
        ) : (
          <div className="advis-mol-preview__pill">
            <span className="advis-mol-preview__formula">
              {renderFormattedFormula(displayFormula)}
            </span>
            {entity?.name && (
              <>
                <span className="advis-mol-preview__sep" aria-hidden="true">·</span>
                <span className="advis-mol-preview__meta">{entity.name}</span>
              </>
            )}
            {geometryLabel && (
              <>
                <span className="advis-mol-preview__sep" aria-hidden="true">·</span>
                <span className="advis-mol-preview__meta">{geometryLabel}</span>
              </>
            )}
            {angleLabel && (
              <span className="advis-mol-preview__angle-meta advis-mol-preview__meta">
                <span className="advis-mol-preview__sep" aria-hidden="true"> · </span>
                {angleLabel}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Interactive 3D SVG Projection Stage */}
      <div
        ref={stageRef}
        className={`advis-mol-preview__stage${isDragging ? ' advis-mol-preview__stage--dragging' : ''}`}
        tabIndex={0}
        role="region"
        aria-label={`Interactive 3D molecule preview for ${entity?.name ? `${entity.name} (${displayFormula})` : displayFormula}. Drag or use arrow keys to rotate, plus and minus to zoom, Tab to select atoms or bonds, 0 to reset.`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onKeyDown={handleStageKeyDown}
      >
        <svg
          className="advis-mol-preview__svg"
          viewBox={`0 0 ${viewport.width} ${viewport.height}`}
          width={viewport.width}
          height={viewport.height}
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {/* Soft drafting-plane contact shadow */}
            <radialGradient id={`${uid}-ground-shadow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#102436" stopOpacity="0.18" />
              <stop offset="58%" stopColor="#102436" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#102436" stopOpacity="0" />
            </radialGradient>

            {/* Shared cylindrical specular gradient (oriented with top-left light) */}
            <linearGradient id={`${uid}-bond-cyl`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#7a90a6" />
              <stop offset="28%" stopColor="#e6eff7" />
              <stop offset="65%" stopColor="#94a8bc" />
              <stop offset="100%" stopColor="#465b70" />
            </linearGradient>

            <linearGradient id={`${uid}-bond-cyl-selected`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#005674" />
              <stop offset="30%" stopColor="#7bdff6" />
              <stop offset="70%" stopColor="#008eb8" />
              <stop offset="100%" stopColor="#00445c" />
            </linearGradient>

            {/* Publication-grade 3D sphere shading per element */}
            {uniqueElements.map(({ element, spec }) => (
              <radialGradient
                key={element}
                id={`${uid}-atom-${element}`}
                cx="50%"
                cy="50%"
                r="56%"
                fx="33%"
                fy="28%"
              >
                <stop offset="0%" stopColor={spec.highlight} />
                <stop offset="28%" stopColor={spec.mid} />
                <stop offset="78%" stopColor={spec.shadow} />
                <stop offset="100%" stopColor={spec.rim} />
              </radialGradient>
            ))}
          </defs>

          {/* Soft contact shadow on the pale blue drafting plane */}
          <ellipse
            cx={projection.shadow.cx}
            cy={projection.shadow.cy}
            rx={projection.shadow.rx}
            ry={projection.shadow.ry}
            fill={`url(#${uid}-ground-shadow)`}
            pointerEvents="none"
          />

          {/* Depth-sorted bonds and atoms */}
          {projection.drawList.map((entry) => {
            if (entry.kind === 'bond') {
              const { bond, atomA, atomB } = entry;
              const back = atomA.rz <= atomB.rz ? atomA : atomB;
              const front = atomA.rz <= atomB.rz ? atomB : atomA;

              const dx3 = front.rx - back.rx;
              const dy3 = front.ry - back.ry;
              const dz3 = front.rz - back.rz;
              const dist3 = Math.hypot(dx3, dy3, dz3);
              if (dist3 < 1e-4) return null;

              const ux = dx3 / dist3;
              const uy = dy3 / dist3;
              const uz = dz3 / dist3;

              const rBack3 = getAtomDisplayRadius(back.spec, mode);
              const rFront3 = getAtomDisplayRadius(front.spec, mode);
              const clipBack = Math.min(dist3 * 0.42, rBack3 * 0.68);
              const clipFront = Math.min(dist3 * 0.42, rFront3 * 0.36);

              const p1x = back.rx + ux * clipBack;
              const p1y = back.ry + uy * clipBack;
              const p1z = back.rz + uz * clipBack;

              const p2x = front.rx - ux * clipFront;
              const p2y = front.ry - uy * clipFront;
              const p2z = front.rz - uz * clipFront;

              const persp1 = projection.cameraDist / Math.max(projection.cameraDist - p1z, projection.cameraDist * 0.35);
              const persp2 = projection.cameraDist / Math.max(projection.cameraDist - p2z, projection.cameraDist * 0.35);

              const x1 = projection.centerX + p1x * projection.fitScale * zoom * persp1;
              const y1 = projection.centerY - p1y * projection.fitScale * zoom * persp1;
              const x2 = projection.centerX + p2x * projection.fitScale * zoom * persp2;
              const y2 = projection.centerY - p2y * projection.fitScale * zoom * persp2;

              const sdx = x2 - x1;
              const sdy = y2 - y1;
              const len = Math.hypot(sdx, sdy);
              if (len < 1.5) return null;

              const mx = (x1 + x2) * 0.5;
              const my = (y1 + y2) * 0.5;
              // Normalize angle to [-90, 90] so top-left cylinder highlight stays consistent
              let angleDeg = (Math.atan2(sdy, sdx) * 180) / Math.PI;
              if (angleDeg > 90) angleDeg -= 180;
              if (angleDeg < -90) angleDeg += 180;

              const perspMid = (persp1 + persp2) * 0.5;
              const baseHalfThick = Math.max(2.1, Math.min(5.2, 0.085 * projection.fitScale * zoom * perspMid));
              const isSelected = selection?.kind === 'bond' && selection.bondId === bond.id;
              const cylFill = isSelected
                ? `url(#${uid}-bond-cyl-selected)`
                : `url(#${uid}-bond-cyl)`;
              const strokeColor = isSelected ? '#004963' : '#4a6075';

              const selectBond = () => {
                setSelection((prev) =>
                  prev?.kind === 'bond' && prev.bondId === bond.id
                    ? null
                    : { kind: 'bond', bondId: bond.id },
                );
              };

              // Compute aromatic inner direction (towards projected molecular center)
              const radAngle = (angleDeg * Math.PI) / 180;
              const perpX = -Math.sin(radAngle);
              const perpY = Math.cos(radAngle);
              const toCenterX = projection.centerX - mx;
              const toCenterY = projection.centerY - my;
              const innerSign = perpX * toCenterX + perpY * toCenterY >= 0 ? 1 : -1;

              const multiOffset =
                bond.order >= 3 ? baseHalfThick * 1.65 : baseHalfThick * 1.3;
              const cylHalfR =
                bond.order >= 3
                  ? baseHalfThick * 0.62
                  : bond.order >= 2 || bond.type === 'aromatic' || bond.order === 1.5
                    ? baseHalfThick * 0.72
                    : baseHalfThick;

              return (
                <g
                  key={bond.id}
                  className="advis-mol-preview__interactive"
                  role="button"
                  tabIndex={0}
                  aria-label={`${atomA.atom.element} to ${atomB.atom.element} ${getBondLabel(bond)}, length ${bond.length.toFixed(2)} angstroms`}
                  aria-pressed={isSelected}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    if (!justDraggedRef.current) selectBond();
                  }}
                  onKeyDown={(ev) => {
                    if (ev.key === 'Enter' || ev.key === ' ') {
                      ev.preventDefault();
                      ev.stopPropagation();
                      selectBond();
                    }
                  }}
                >
                  {/* Generous invisible tap target */}
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="transparent"
                    strokeWidth={18}
                    strokeLinecap="round"
                  />

                  <g transform={`translate(${mx}, ${my}) rotate(${angleDeg})`}>
                    {/* Keyboard focus halo */}
                    <rect
                      className="advis-mol-preview__focus-halo"
                      x={-len * 0.5 - 3}
                      y={-baseHalfThick * 2.4}
                      width={len + 6}
                      height={baseHalfThick * 4.8}
                      rx={baseHalfThick * 2}
                      fill="none"
                      stroke="#006e92"
                      strokeWidth={2}
                      opacity={0}
                    />

                    {bond.type === 'ionic' ? (
                      <>
                        {isSelected && (
                          <line
                            x1={-len * 0.5}
                            y1={0}
                            x2={len * 0.5}
                            y2={0}
                            stroke="rgba(0, 110, 146, 0.32)"
                            strokeWidth={baseHalfThick * 3.2}
                            strokeLinecap="round"
                          />
                        )}
                        <line
                          x1={-len * 0.5}
                          y1={0}
                          x2={len * 0.5}
                          y2={0}
                          stroke={isSelected ? '#006e92' : '#4a6280'}
                          strokeWidth={Math.max(2, baseHalfThick * 0.85)}
                          strokeDasharray="4 4"
                          strokeLinecap="round"
                        />
                      </>
                    ) : bond.type === 'aromatic' || bond.order === 1.5 ? (
                      <>
                        {isSelected && (
                          <rect
                            x={-len * 0.5 - 2}
                            y={-multiOffset - cylHalfR - 2.5}
                            width={len + 4}
                            height={(multiOffset + cylHalfR) * 2 + 5}
                            rx={cylHalfR + 2.5}
                            fill="rgba(0, 110, 146, 0.22)"
                          />
                        )}
                        {/* Outer solid sigma-like cylinder */}
                        <rect
                          x={-len * 0.5}
                          y={-innerSign * multiOffset * 0.65 - cylHalfR}
                          width={len}
                          height={cylHalfR * 2}
                          rx={cylHalfR}
                          fill={cylFill}
                          stroke={strokeColor}
                          strokeWidth={0.55}
                        />
                        {/* Inner dashed aromatic pi bond */}
                        <line
                          x1={-len * 0.44}
                          y1={innerSign * multiOffset * 0.9}
                          x2={len * 0.44}
                          y2={innerSign * multiOffset * 0.9}
                          stroke={isSelected ? '#006e92' : '#3d5369'}
                          strokeWidth={Math.max(1.8, cylHalfR * 1.15)}
                          strokeDasharray="4 3.5"
                          strokeLinecap="round"
                        />
                      </>
                    ) : bond.order >= 3 ? (
                      <>
                        {isSelected && (
                          <rect
                            x={-len * 0.5 - 2}
                            y={-multiOffset - cylHalfR - 2.5}
                            width={len + 4}
                            height={(multiOffset + cylHalfR) * 2 + 5}
                            rx={cylHalfR + 2.5}
                            fill="rgba(0, 110, 146, 0.22)"
                          />
                        )}
                        {[-multiOffset, 0, multiOffset].map((offsetY, idx) => (
                          <rect
                            key={idx}
                            x={-len * 0.5}
                            y={offsetY - cylHalfR}
                            width={len}
                            height={cylHalfR * 2}
                            rx={cylHalfR}
                            fill={cylFill}
                            stroke={strokeColor}
                            strokeWidth={0.5}
                          />
                        ))}
                      </>
                    ) : bond.order === 2 ? (
                      <>
                        {isSelected && (
                          <rect
                            x={-len * 0.5 - 2}
                            y={-multiOffset - cylHalfR - 2.5}
                            width={len + 4}
                            height={(multiOffset + cylHalfR) * 2 + 5}
                            rx={cylHalfR + 2.5}
                            fill="rgba(0, 110, 146, 0.22)"
                          />
                        )}
                        {[-multiOffset * 0.85, multiOffset * 0.85].map((offsetY, idx) => (
                          <rect
                            key={idx}
                            x={-len * 0.5}
                            y={offsetY - cylHalfR}
                            width={len}
                            height={cylHalfR * 2}
                            rx={cylHalfR}
                            fill={cylFill}
                            stroke={strokeColor}
                            strokeWidth={0.55}
                          />
                        ))}
                      </>
                    ) : (
                      <>
                        {isSelected && (
                          <rect
                            x={-len * 0.5 - 2}
                            y={-cylHalfR - 2.5}
                            width={len + 4}
                            height={cylHalfR * 2 + 5}
                            rx={cylHalfR + 2.5}
                            fill="rgba(0, 110, 146, 0.24)"
                          />
                        )}
                        <rect
                          x={-len * 0.5}
                          y={-cylHalfR}
                          width={len}
                          height={cylHalfR * 2}
                          rx={cylHalfR}
                          fill={cylFill}
                          stroke={strokeColor}
                          strokeWidth={0.55}
                        />
                      </>
                    )}
                  </g>
                </g>
              );
            }

            // Render atom sphere
            const { atom, spec, sx, sy, sr, depthNorm } = entry;
            const isSelected = selection?.kind === 'atom' && selection.atomId === atom.id;
            const showSymbol =
              (mode === 'ball-and-stick' && sr >= 10.5) ||
              (mode === 'space-filling' && sr >= 18) ||
              isSelected;
            const selectAtom = () => {
              setSelection((prev) =>
                prev?.kind === 'atom' && prev.atomId === atom.id
                  ? null
                  : { kind: 'atom', atomId: atom.id },
              );
            };

            return (
              <g
                key={atom.id}
                className="advis-mol-preview__interactive"
                role="button"
                tabIndex={0}
                aria-label={`${spec.name} (${atom.element}) atom${atom.hybridization ? `, ${atom.hybridization}` : ''}`}
                aria-pressed={isSelected}
                onClick={(ev) => {
                  ev.stopPropagation();
                  if (!justDraggedRef.current) selectAtom();
                }}
                onKeyDown={(ev) => {
                  if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    ev.stopPropagation();
                    selectAtom();
                  }
                }}
              >
                {/* Minimum touch target */}
                <circle cx={sx} cy={sy} r={Math.max(sr + 5, 16)} fill="transparent" />

                {/* Selection ring */}
                {isSelected && (
                  <>
                    <circle
                      cx={sx}
                      cy={sy}
                      r={sr + 4.5}
                      fill="none"
                      stroke="#006e92"
                      strokeWidth={2}
                    />
                    <circle
                      cx={sx}
                      cy={sy}
                      r={sr + 2}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth={1.3}
                      opacity={0.92}
                    />
                  </>
                )}

                {/* Keyboard focus halo */}
                <circle
                  className="advis-mol-preview__focus-halo"
                  cx={sx}
                  cy={sy}
                  r={sr + 5.5}
                  fill="none"
                  stroke="#006e92"
                  strokeWidth={2}
                  strokeDasharray="3 2"
                  opacity={0}
                />

                {/* Shaded 3D sphere */}
                <circle
                  cx={sx}
                  cy={sy}
                  r={sr}
                  fill={`url(#${uid}-atom-${atom.element})`}
                  stroke={isSelected ? '#005674' : spec.stroke}
                  strokeWidth={isSelected ? 1.2 : 0.85}
                />

                {/* Subtle atmospheric depth veil on far-back atoms for depth clarity */}
                {depthNorm < 0.45 && (
                  <circle
                    cx={sx}
                    cy={sy}
                    r={Math.max(0.5, sr - 0.5)}
                    fill="#d7ecf9"
                    opacity={(0.45 - depthNorm) * 0.22}
                    pointerEvents="none"
                  />
                )}

                {/* Subtle specular glint */}
                <ellipse
                  cx={sx - sr * 0.34}
                  cy={sy - sr * 0.34}
                  rx={Math.max(1.2, sr * 0.22)}
                  ry={Math.max(0.9, sr * 0.14)}
                  transform={`rotate(-32 ${sx - sr * 0.34} ${sy - sr * 0.34})`}
                  fill="#ffffff"
                  opacity={0.55}
                  pointerEvents="none"
                />

                {/* Crisp element symbol when legible */}
                {showSymbol && (
                  <text
                    x={sx}
                    y={sy + 0.5}
                    className="advis-mol-preview__atom-label"
                    fill={spec.labelInk}
                    fontSize={Math.max(9, Math.min(13, sr * 0.72))}
                    opacity={0.92}
                  >
                    {atom.element}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Compact bottom toolbar */}
      <div className="advis-mol-preview__toolbar-wrap">
        <div className="advis-mol-preview__toolbar" role="toolbar" aria-label="Molecule view controls">
          <div className="advis-mol-preview__segmented" role="group" aria-label="Representation mode">
            <button
              type="button"
              className="advis-mol-preview__seg-btn"
              aria-pressed={mode === 'ball-and-stick'}
              onClick={() => handleModeChange('ball-and-stick')}
            >
              <span className="advis-mol-preview__label-full">Ball &amp; Stick</span>
              <span className="advis-mol-preview__label-short">Stick</span>
            </button>
            <button
              type="button"
              className="advis-mol-preview__seg-btn"
              aria-pressed={mode === 'space-filling'}
              onClick={() => handleModeChange('space-filling')}
            >
              <span className="advis-mol-preview__label-full">Space-Fill</span>
              <span className="advis-mol-preview__label-short">Space</span>
            </button>
          </div>

          <span className="advis-mol-preview__divider" aria-hidden="true" />

          <button
            type="button"
            className="advis-mol-preview__icon-btn"
            aria-label="Zoom out"
            title="Zoom out"
            disabled={zoom <= MIN_ZOOM + 0.01}
            onClick={() => setZoom((z) => clampZoom(z / 1.18))}
          >
            <ZoomOut size={14} strokeWidth={2.1} />
          </button>

          <span className="advis-mol-preview__zoom-readout" aria-hidden="true">
            {Math.round(zoom * 100)}%
          </span>

          <button
            type="button"
            className="advis-mol-preview__icon-btn"
            aria-label="Zoom in"
            title="Zoom in"
            disabled={zoom >= MAX_ZOOM - 0.01}
            onClick={() => setZoom((z) => clampZoom(z * 1.18))}
          >
            <ZoomIn size={14} strokeWidth={2.1} />
          </button>

          <span className="advis-mol-preview__divider" aria-hidden="true" />

          <button
            type="button"
            className="advis-mol-preview__icon-btn"
            aria-label="Reset view"
            title="Reset view"
            disabled={isDefaultView}
            onClick={handleReset}
          >
            <RotateCcw size={13.5} strokeWidth={2.1} />
          </button>
        </div>
      </div>
    </div>
  );
}
