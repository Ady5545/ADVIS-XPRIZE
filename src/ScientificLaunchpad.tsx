import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Atom,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Cpu,
  GitCompare,
  GraduationCap,
  PlayCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { ENGINEERING_CATALOG, MOLECULAR_CATALOG, getCanonicalMoleculeName } from './scientific/ScientificCatalog';

interface ScientificLaunchpadProps {
  onOpenView: (view: 'molecules' | 'engineering' | 'lessons' | 'compare' | 'demonstration') => void;
  onSelectMolecule: (formulaOrKey: string) => void;
  onSelectSpatialObject: (objectId: string) => void;
}

const destinations = [
  {
    id: 'engineering',
    title: 'Explore systems',
    category: 'ENGINEERING',
    description: 'Inspect mechanisms, assemblies and motion.',
    icon: Cpu,
    view: 'engineering',
  },
  {
    id: 'molecules',
    title: 'Molecular library',
    category: 'CHEMISTRY',
    description: 'Explore molecular structure and geometry.',
    icon: Atom,
    view: 'molecules',
  },
  {
    id: 'learning',
    title: 'Learning Studio',
    category: 'GUIDED LEARNING',
    description: 'Build understanding step by step.',
    icon: GraduationCap,
    view: 'lessons',
  },
  {
    id: 'compare',
    title: 'Compare systems',
    category: 'ANALYSIS',
    description: 'Place concepts side by side.',
    icon: GitCompare,
    view: 'compare',
  },
  {
    id: 'demonstration',
    title: 'Demonstrations',
    category: 'INTERACTIVE',
    description: 'Follow a process through motion.',
    icon: PlayCircle,
    view: 'demonstration',
  },
] as const;

const directStartDefinitions = [
  // Curated showcase models only: the precision V8 and V12 assemblies.
  { label: 'V8 Engine', id: 'v8_engine', type: 'spatial' },
  { label: 'V12 Engine', id: 'v12_engine', type: 'spatial' },
  { label: 'Water · H₂O', id: 'H2O', type: 'molecule' },
  { label: 'Carbon dioxide · CO₂', id: 'CO2', type: 'molecule' },
  { label: 'Methane · CH₄', id: 'CH4', type: 'molecule' },
] as const;

const directStarts = directStartDefinitions.filter((item) => {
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

export function ScientificLaunchpad({
  onOpenView,
  onSelectMolecule,
  onSelectSpatialObject,
}: ScientificLaunchpadProps) {
  const [isExpanded, setIsExpanded] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches,
  );
  const [showQuickStarts, setShowQuickStarts] = useState(false);

  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const syncToViewport = () => setIsExpanded(desktopQuery.matches);
    desktopQuery.addEventListener('change', syncToViewport);
    return () => desktopQuery.removeEventListener('change', syncToViewport);
  }, []);

  if (!isExpanded) {
    return (
      <div className="pointer-events-auto">
        <button
          type="button"
          onClick={() => setIsExpanded(true)}
          aria-label="Open ADVIS explorer"
          aria-expanded={false}
          className="flex items-center gap-2.5 rounded-full border border-white/12 bg-[var(--advis-surface)] px-4 py-3 text-left text-sm font-semibold text-[#13283a] shadow-[0_10px_30px_rgba(35,91,133,0.16)] backdrop-blur-2xl transition hover:border-[#006e92]/60 hover:bg-[var(--advis-surface-raised)] focus-visible:outline-offset-4"
        >
          <span className="advis-icon-surface h-8 w-8 shrink-0"><Sparkles size={15} aria-hidden="true" /></span>
          <span>Explore ADVIS</span>
          <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-medium text-slate-400">5 spaces</span>
          <ArrowRight size={15} className="text-rose-500" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <section
      aria-label="ADVIS home workspace"
      className="advis-launchpad advis-surface custom-scrollbar pointer-events-auto"
    >
      <header className="advis-launchpad-header">
        <div className="min-w-0">
          <div className="advis-eyebrow mb-1.5 flex items-center gap-2">
            <Sparkles size={12} aria-hidden="true" />
            <span>ADVIS · Spatial intelligence</span>
          </div>
          <h1 className="text-balance text-lg font-bold tracking-tight text-[var(--advis-text)] sm:text-xl">
            One Core. Every scientific world.
          </h1>
          <p className="mt-1 text-xs leading-5 text-[var(--advis-text-secondary)]">
            Pick a destination; the Core stays in view.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsExpanded(false)}
          aria-label="Collapse explorer"
          className="advis-icon-button advis-launchpad-close"
        >
          <X size={15} aria-hidden="true" />
        </button>
      </header>

      <div className="advis-launchpad-destinations">
        {destinations.map((destination) => {
          const Icon = destination.icon;
          return (
            <button
              key={destination.id}
              type="button"
              onClick={() => onOpenView(destination.view)}
              aria-label={destination.title}
              className="advis-launchpad-card"
            >
              <span className="advis-icon-surface advis-launchpad-card-icon">
                <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span className="advis-launchpad-card-copy">
                <span className="advis-launchpad-card-title">{destination.title}</span>
                <span className="advis-launchpad-card-description">{destination.description}</span>
                <span className="advis-launchpad-card-category">{destination.category}</span>
              </span>
              <ArrowRight size={16} strokeWidth={1.8} className="advis-launchpad-card-arrow" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      {directStarts.length > 0 && (
        <div className="advis-launchpad-quick">
          <button
            type="button"
            aria-expanded={showQuickStarts}
            aria-controls="advis-quick-starts"
            onClick={() => setShowQuickStarts((open) => !open)}
            className="advis-launchpad-quick-toggle"
          >
            <span>Quick starts</span>
            <span className="advis-launchpad-quick-label">Models &amp; molecules</span>
            {showQuickStarts ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
          </button>

          <AnimatePresence initial={false}>
            {showQuickStarts && (
              <motion.div
                id="advis-quick-starts"
                key="advis-quick-starts"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="advis-launchpad-quick-items"
              >
              {directStarts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.type === 'molecule') onSelectMolecule(getCanonicalMoleculeName(item.id));
                    else onSelectSpatialObject(item.id);
                  }}
                  className="advis-button advis-launchpad-quick-item"
                >
                  {item.type === 'molecule' ? (
                    <Atom size={14} className="advis-launchpad-quick-icon" aria-hidden="true" />
                  ) : (
                    <Cpu size={14} className="advis-launchpad-quick-icon" aria-hidden="true" />
                  )}
                  <span>{item.label}</span>
                </button>
              ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      <p className="advis-launchpad-footer">
        You can also ask ADVIS using the command dock below.
      </p>
    </section>
  );
}
