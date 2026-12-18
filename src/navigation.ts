import {
  LayoutDashboard,
  Atom,
  Cpu,
  GitCompare,
  PlayCircle,
  GraduationCap,
  Sigma,
  Workflow,
  ListChecks,
  Shirt,
  CircuitBoard,
  Bot,
  FileText,
  Hand,
  Activity,
  Settings2,
  Cuboid,
  Lightbulb,
  Info,
  type LucideIcon,
} from 'lucide-react';
import { ENGINEERING_CATALOG, MOLECULAR_CATALOG } from './scientific/ScientificCatalog';

export const orbs = [
  { id: 'explore', label: 'Explore' },
  { id: 'learn', label: 'Learn' },
  { id: 'create', label: 'Create' },
  { id: 'technology', label: 'Technology' },
] as const;

export type OrbId = (typeof orbs)[number]['id'];

type NavigationItem = {
  id: string;
  icon: LucideIcon;
  description?: string;
  label: string;
} & (
  | { section: 'Workspace' | 'System'; orb?: never }
  | { orb: OrbId; section?: never }
);

export const menuItems: NavigationItem[] = [
  { id: 'home', icon: LayoutDashboard, label: 'Dashboard', section: 'Workspace' },
  { id: 'junior', icon: GraduationCap, label: 'ADVIS Junior', section: 'Workspace' },
  { id: 'molecules', icon: Atom, label: 'Molecules', orb: 'explore', description: 'Inspect molecular shapes, bond angles and polarity.' },
  { id: 'engineering', icon: Cpu, label: 'Engineering', orb: 'explore', description: 'Explore 3D assemblies and inspect their parts.' },
  { id: 'cad-lab', icon: Cuboid, label: 'CAD Reference Lab', orb: 'create', description: 'Import CAD files and compare reference models.' },
  { id: 'innovation-lab', icon: Lightbulb, label: 'Innovation Lab', orb: 'create', description: 'Develop a design idea and explore its components.' },
  { id: 'compare', icon: GitCompare, label: 'Compare', orb: 'explore', description: 'Compare two specimens and their properties side by side.' },
  { id: 'demonstration', icon: PlayCircle, label: 'Demonstrations', orb: 'explore', description: 'Watch scientific models demonstrate how a system works.' },
  { id: 'lessons', icon: GraduationCap, label: 'Lessons', orb: 'learn', description: 'Follow a guided lesson with interactive models.' },
  { id: 'physics-explainers', icon: Sigma, label: 'Physics Explainers', orb: 'learn', description: 'Move a load along a beam and see the forces change.' },
  { id: 'flow-explainer', icon: Workflow, label: 'Flow Explainer', orb: 'learn', description: 'Trace fluid or data through a system step by step.' },
  { id: 'practice', icon: ListChecks, label: 'Practice Index', orb: 'learn', description: 'Choose a topic and test your understanding.' },
  { id: 'study', icon: FileText, label: 'Study to Visual', orb: 'learn', description: 'Turn study notes into a visual explanation.' },
  { id: 'pattern-studio', icon: Shirt, label: 'Pattern Studio', orb: 'create', description: 'Draft garment patterns and preview fabric drape.' },
  { id: 'electronics-bench', icon: CircuitBoard, label: 'Electronics Bench', orb: 'technology', description: 'Build a circuit and test how it behaves.' },
  { id: 'robot-templates', icon: Bot, label: 'Robot Templates', orb: 'technology', description: 'Start a robot design from a ready-made template.' },
  { id: 'gestures', icon: Hand, label: 'Gesture Control', section: 'System' },
  { id: 'telemetry', icon: Activity, label: 'Telemetry', section: 'System' },
  { id: 'settings', icon: Settings2, label: 'Settings', section: 'System' },
  { id: 'about', icon: Info, label: 'About ADVIS', section: 'System' },
];

const directStartDefinitions = [
  // Curated showcase models only: the precision V8 and V12 assemblies.
  { label: 'V8 Engine', id: 'v8_engine', type: 'spatial' },
  { label: 'V12 Engine', id: 'v12_engine', type: 'spatial' },
  { label: 'Water · H₂O', id: 'H2O', type: 'molecule' },
  { label: 'Carbon dioxide · CO₂', id: 'CO2', type: 'molecule' },
  { label: 'Methane · CH₄', id: 'CH4', type: 'molecule' },
] as const;

export const directStarts = directStartDefinitions.filter((item) => {
  if (item.type === 'molecule') {
    return MOLECULAR_CATALOG.some(
      ({ id, entity, hasLocalModel }) =>
        hasLocalModel &&
        (id.toLowerCase() === item.id.toLowerCase() ||
          entity.formula.toLowerCase() === item.id.toLowerCase()),
    );
  }

  const entry = ENGINEERING_CATALOG.find(({ id }) => id === item.id);
  const object = entry?.model;
  return Boolean(
    object &&
      object.modelStatus !== 'UNAVAILABLE' &&
      object.modelStatus !== 'AWAITING_ASSET',
  );
});
