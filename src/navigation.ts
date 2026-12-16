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
  label: string;
} & (
  | { section: 'Workspace' | 'System'; orb?: never }
  | { orb: OrbId; section?: never }
);

export const menuItems: NavigationItem[] = [
  { id: 'home', icon: LayoutDashboard, label: 'Dashboard', section: 'Workspace' },
  { id: 'junior', icon: GraduationCap, label: 'ADVIS Junior', section: 'Workspace' },
  { id: 'molecules', icon: Atom, label: 'Molecules', orb: 'explore' },
  { id: 'engineering', icon: Cpu, label: 'Engineering', orb: 'explore' },
  { id: 'cad-lab', icon: Cuboid, label: 'CAD Reference Lab', orb: 'create' },
  { id: 'innovation-lab', icon: Lightbulb, label: 'Innovation Lab', orb: 'create' },
  { id: 'compare', icon: GitCompare, label: 'Compare', orb: 'explore' },
  { id: 'demonstration', icon: PlayCircle, label: 'Demonstrations', orb: 'explore' },
  { id: 'lessons', icon: GraduationCap, label: 'Lessons', orb: 'learn' },
  { id: 'physics-explainers', icon: Sigma, label: 'Physics Explainers', orb: 'learn' },
  { id: 'flow-explainer', icon: Workflow, label: 'Flow Explainer', orb: 'learn' },
  { id: 'practice', icon: ListChecks, label: 'Practice Index', orb: 'learn' },
  { id: 'study', icon: FileText, label: 'Study to Visual', orb: 'learn' },
  { id: 'pattern-studio', icon: Shirt, label: 'Pattern Studio', orb: 'create' },
  { id: 'electronics-bench', icon: CircuitBoard, label: 'Electronics Bench', orb: 'technology' },
  { id: 'robot-templates', icon: Bot, label: 'Robot Templates', orb: 'technology' },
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
