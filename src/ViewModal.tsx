import React, { useState, useEffect } from 'react';
import { 
  X, 
  Atom, 
  Cpu, 
  GraduationCap, 
  Hand, 
  Activity, 
  Settings2, 
  Play, 
  Eye, 
  Sparkles, 
  CheckCircle2, 
  ChevronRight, 
  Layers, 
  Sliders,
  GitCompare,
  PlayCircle,
  Wrench,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatMessage } from './App';
import { getEngineeringCatalog, getEngineeringCategories, MOLECULAR_CATALOG, MOLECULAR_CATEGORIES, filterEngineeringCatalog, filterMolecularCatalog } from './scientific/ScientificCatalog';
import { SPATIAL_LIBRARY } from './SpatialLibrary';
import { HandTrackingData } from './useHandTracking';
import { LearningSession } from './LearnEngine/LearnTypes';
const ScientificComparator = React.lazy(() => import('./ScientificComparator').then((m) => ({ default: m.ScientificComparator })));
const DemonstrationMode = React.lazy(() => import('./DemonstrationMode').then((m) => ({ default: m.DemonstrationMode })));
const CADLab = React.lazy(() => import('./cad/CADLab').then((m) => ({ default: m.CADLab })));
const ParametricInnovationLab = React.lazy(() => import('./cad/ParametricInnovationLab').then((m) => ({ default: m.ParametricInnovationLab })));


export function ViewModal({ 
  currentView, 
  setView, 
  messages, 
  hologramIntensity = 1, 
  setHologramIntensity, 
  soundEnabled = true, 
  setSoundEnabled, 
  themeColor, 
  setThemeColor, 
  speechRate = 1.05, 
  setSpeechRate,
  strictSecurity = false,
  setStrictSecurity,
  triggerBarnDoor,
  triggerCleanSlate,
  cvEnabled,
  setCvEnabled,
  onSelectMolecule,
  onLoadMoleculeBuilder,
  onSelectSpatialObject,
  onStartLesson,
  handTracking,
  activeSpatialObject,
  activeLearningSession,
  spatialMode = 'INSPECTION',
  isExploded = false,
  selectedComponentId = null
}: { 
  currentView: string, 
  setView: (id: string) => void, 
  messages: ChatMessage[], 
  hologramIntensity?: number, 
  setHologramIntensity?: (val: number) => void, 
  soundEnabled?: boolean, 
  setSoundEnabled?: (val: boolean) => void, 
  themeColor?: string, 
  setThemeColor?: (val: string) => void, 
  speechRate?: number, 
  setSpeechRate?: (val: number) => void,
  strictSecurity?: boolean,
  setStrictSecurity?: (val: boolean) => void,
  triggerBarnDoor?: () => void,
  triggerCleanSlate?: () => void,
  cvEnabled?: boolean,
  setCvEnabled?: (val: boolean) => void,
  onSelectMolecule?: (formulaOrKey: string) => void,
  onLoadMoleculeBuilder?: (formulaOrKey: string) => void,
  onSelectSpatialObject?: (objectId: string, mode?: 'INSPECTION' | 'EXPLODED') => void,
  onStartLesson?: (subject: string, intent?: string) => void,
  handTracking?: HandTrackingData,
  activeSpatialObject?: string | string[] | null,
  activeLearningSession?: LearningSession | null,
  spatialMode?: string,
  isExploded?: boolean,
  selectedComponentId?: string | null
}) {
  const [perfTime, setPerfTime] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedGeometry, setSelectedGeometry] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTabPerCard, setActiveTabPerCard] = useState<Record<string, 'structure' | 'operation' | 'analysis'>>({});

  useEffect(() => {
    setSelectedCategory('ALL');
    setSelectedGeometry('ALL');
    setSearchQuery('');
  }, [currentView]);

  useEffect(() => {
    const interval = setInterval(() => {
      setPerfTime(performance.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const renderContent = () => {
    switch (currentView) {
      case 'molecules': {
        const categories = MOLECULAR_CATEGORIES;
        const molecules = filterMolecularCatalog(selectedCategory, searchQuery).filter(
          ({ entity }) => selectedGeometry === 'ALL' || entity.geometry === selectedGeometry,
        );

        return (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-blue-700 font-bold tracking-wider text-base flex items-center gap-2">
                  <Atom size={20} className="text-blue-700" />
                  INTERACTIVE MOLECULAR REFERENCE SYSTEM
                </h3>
                <p className="text-xs text-blue-700 font-mono">
                  {MOLECULAR_CATALOG.length} chemistry records · {MOLECULAR_CATALOG.filter((entry) => entry.hasLocalModel).length} ADVIS local 3D teaching models.
                </p>
              </div>
              <input
                type="text"
                placeholder="Search formula or name (e.g. H2O, SF6, Benzene)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="px-3 py-1.5 bg-white/88 border border-slate-200 rounded text-xs font-mono text-blue-800 placeholder:text-blue-900 focus:outline-none focus:border-blue-300 w-full md:w-72"
              />
            </div>

            {/* Category Filter Chips */}
            <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded text-xs font-mono whitespace-nowrap transition-all border cursor-pointer ${
                    selectedCategory === cat 
                      ? 'bg-cyan-500/20 text-blue-700 border-blue-300 font-bold' 
                      : 'bg-slate-50/85 text-slate-500 border-slate-200 hover:text-blue-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 overflow-y-auto max-h-[60vh] pr-1 custom-scrollbar">
              {molecules.map(({ id: key, entity: item, hasLocalModel }) => {
                return (
                  <article
                    aria-label={item.name}
                    key={key} 
                    className="bg-white/88 p-4 rounded-xl border border-slate-200 hover:border-blue-200 transition-all flex flex-col justify-between group hover:bg-blue-50/70 shadow-[0_0_20px_rgba(6,182,212,0.05)]"
                  >
                    <div>
                      {/* Top Header */}
                      <div className="flex justify-between items-start mb-2.5">
                        <div>
                          <div className="text-slate-800 font-bold font-mono text-sm group-hover:text-blue-800 transition-colors">
                            {item.name}
                          </div>
                          <div className="text-xs font-mono text-blue-700 font-bold tracking-wider">
                            {item.formula}
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1.5 text-[9px] font-mono">
                            <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-slate-600">{item.category}</span>
                            <span className="rounded border border-blue-100 bg-blue-50/70 px-1.5 py-0.5 text-blue-700">{hasLocalModel ? 'ADVIS LOCAL 3D MODEL' : 'STRUCTURE LOOKUP ON OPEN'}</span>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 border border-slate-200 text-blue-700 font-bold">
                          {item.hybridization || 'sp³'}
                        </span>
                      </div>
                      
                      {/* Scientific Metrics Table */}
                      <div className="space-y-1 my-2.5 text-[11px] font-mono bg-white/90 p-2.5 rounded-lg border border-slate-200">
                        <div className="flex justify-between text-blue-700">
                          <span>VSEPR Geometry:</span>
                          <span className="text-blue-800 font-bold">{item.geometry}</span>
                        </div>
                        <div className="flex justify-between gap-2 text-blue-700">
                          <span className="shrink-0">Bond Angle:</span>
                          <span className="min-w-0 text-right text-blue-800 font-bold">{item.bondAngles || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between text-blue-700">
                          <span>Valence Electrons:</span>
                          <span className="text-blue-800 font-bold">{item.valenceElectrons} e⁻</span>
                        </div>
                        <div className="flex justify-between text-blue-700">
                          <span>Lone Pairs:</span>
                          <span className="text-blue-800 font-bold">{item.lonePairs ?? 0}</span>
                        </div>
                        <div className="flex justify-between text-blue-700">
                          <span>Net Polarity:</span>
                          <span className="text-blue-800 font-bold">
                            {item.dipoleMoment !== undefined && parseFloat(item.dipoleMoment) > 0 ? `Polar (${item.dipoleMoment})` : 'Non-Polar'}
                          </span>
                        </div>
                      </div>

                      {/* Lewis Structure Preview */}
                      {item.lewisStructure && (
                        <div className="my-2 p-2 rounded bg-blue-50/80 border border-slate-200 text-[10px] font-mono">
                          <span className="text-blue-700 block mb-0.5">Lewis Representation:</span>
                          <span className="text-blue-800 font-bold block truncate">{typeof item.lewisStructure === 'string' ? item.lewisStructure : (item.lewisStructure?.diagram || item.lewisStructure?.description || "Available")}</span>
                        </div>
                      )}
                      
                      <p className="text-[11px] text-blue-700 font-sans leading-relaxed line-clamp-3 mb-3">
                        {item.description}
                      </p>
                    </div>

                    {/* Action Bar */}
                    <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-200">
                      <button
                        type="button"
                        aria-label={`Inspect ${item.name} 3D model`}
                        onClick={() => {
                          if (onSelectMolecule) onSelectMolecule(item.name);
                          setView('home');
                        }}
                        className="flex items-center justify-center gap-1.5 py-1.5 px-2 bg-cyan-500/20 hover:bg-cyan-500/40 text-slate-800 text-xs font-mono rounded border border-blue-200 hover:border-cyan-300 transition-all font-bold cursor-pointer"
                      >
                        <Eye size={13} />
                        <span>Inspect 3D</span>
                      </button>
                      <button
                        onClick={() => {
                          if (onLoadMoleculeBuilder) onLoadMoleculeBuilder(item.name);
                          setView('home');
                        }}
                        className="flex items-center justify-center gap-1.5 py-1.5 px-2 bg-white hover:bg-blue-50 text-blue-700 text-xs font-mono rounded border border-slate-200 hover:border-blue-300 transition-all font-medium cursor-pointer"
                      >
                        <Wrench size={13} />
                        <span>In Builder</span>
                      </button>
                    </div>
                  </article>
                );
              })}
              {molecules.length === 0 && (
                <div className="col-span-full rounded-xl border border-dashed border-slate-300 bg-white/70 px-4 py-8 text-center text-xs font-mono text-slate-500">
                  No chemistry records match this search. Try another name, formula, property, or category.
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'engineering': {
        const engineeringCatalog = getEngineeringCatalog();
        const categories = getEngineeringCategories(engineeringCatalog);
        const models = filterEngineeringCatalog(selectedCategory, searchQuery, engineeringCatalog);
        const inspectableCount = engineeringCatalog.filter(
          ({ model }) => model.modelStatus === 'AVAILABLE' || model.modelStatus === 'FALLBACK',
        ).length;

        return (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-blue-700 font-bold tracking-wider text-base flex items-center gap-2">
                  <Cpu size={20} className="text-blue-700" />
                  ENGINEERING INSPECTION SYSTEM
                </h3>
                <p className="text-xs text-blue-700 font-mono">
                  {engineeringCatalog.length} spatial models across {categories.length - 1} categories · {inspectableCount} directly inspectable now.
                </p>
              </div>
              <input
                type="text"
                placeholder="Search models, disciplines, components, or specifications..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="px-3 py-1.5 bg-white/88 border border-slate-200 rounded text-xs font-mono text-blue-800 placeholder:text-blue-900 focus:outline-none focus:border-blue-300 w-full md:w-72"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded text-xs font-mono whitespace-nowrap transition-all border cursor-pointer ${
                    selectedCategory === cat 
                      ? 'bg-cyan-500/20 text-blue-700 border-blue-300 font-bold' 
                      : 'bg-slate-50/85 text-slate-500 border-slate-200 hover:text-blue-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 overflow-y-auto max-h-[60vh] pr-1 custom-scrollbar">
              {models.map(({ id, model }) => {
                const cardTab = activeTabPerCard[id] || 'structure';
                const specs = model.educationalInformation?.specifications || {};
                const specEntries = Object.entries(specs);
                const modelCanOpen = model.modelStatus === 'AVAILABLE' || model.modelStatus === 'FALLBACK';
                const modelStatusLabel = model.modelStatus.replace(/_/g, ' ');

                return (
                  <div 
                    key={id} 
                    className="bg-white/88 p-4 rounded-xl border border-slate-200 hover:border-blue-200 transition-all flex flex-col justify-between group hover:bg-blue-50/70 shadow-[0_0_20px_rgba(6,182,212,0.05)]"
                  >
                    <div>
                      {/* Title Header */}
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="text-slate-800 font-bold font-mono text-sm group-hover:text-blue-800 transition-colors">
                            {model.name}
                          </div>
                          <div className="text-[10px] font-mono text-blue-700 uppercase tracking-wider font-bold">
                            {model.category}
                          <div className="mt-1 text-[9px] font-mono font-semibold tracking-wider text-slate-500">{modelStatusLabel}</div>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 border border-slate-200 text-blue-700 font-bold">
                          {model.components?.length ?? 0} Parts
                        </span>
                      </div>

                      {/* Subsystem mini tabs */}
                      <div className="grid grid-cols-3 gap-1 bg-white p-1 rounded-lg border border-slate-200 text-[9px] font-bold mb-2.5">
                        <button
                          onClick={() => setActiveTabPerCard(prev => ({ ...prev, [id]: 'structure' }))}
                          className={`py-0.5 rounded text-center cursor-pointer transition-all ${
                            cardTab === 'structure' ? 'bg-cyan-500/30 text-slate-800 border border-blue-200' : 'text-blue-700'
                          }`}
                        >
                          Hierarchy
                        </button>
                        <button
                          onClick={() => setActiveTabPerCard(prev => ({ ...prev, [id]: 'operation' }))}
                          className={`py-0.5 rounded text-center cursor-pointer transition-all ${
                            cardTab === 'operation' ? 'bg-cyan-500/30 text-slate-800 border border-blue-200' : 'text-blue-700'
                          }`}
                        >
                          Operation
                        </button>
                        <button
                          onClick={() => setActiveTabPerCard(prev => ({ ...prev, [id]: 'analysis' }))}
                          className={`py-0.5 rounded text-center cursor-pointer transition-all ${
                            cardTab === 'analysis' ? 'bg-cyan-500/30 text-slate-800 border border-blue-200' : 'text-blue-700'
                          }`}
                        >
                          Specs
                        </button>
                      </div>

                      {/* Tab Content */}
                      {cardTab === 'structure' && (
                        <div className="space-y-1 my-2 text-[10px] font-mono bg-white/90 p-2 rounded border border-slate-200 min-h-[90px]">
                          <div className="text-[9px] text-blue-700 uppercase font-bold mb-1">Assembly Hierarchy:</div>
                          {model.components?.slice(0, 3).map((c, i) => (
                            <div key={i} className="truncate flex items-center justify-between text-blue-800">
                              <span>• {c.name}</span>
                              <span className="text-blue-700 text-[9px]">[{c.shape}]</span>
                            </div>
                          ))}
                          {(model.components?.length || 0) > 3 && (
                            <div className="text-blue-700 text-[9px] pt-0.5">
                              +{(model.components?.length || 0) - 3} additional sub-elements
                            </div>
                          )}
                        </div>
                      )}

                      {cardTab === 'operation' && (
                        <div className="my-2 p-2 rounded bg-white/90 border border-slate-200 min-h-[90px]">
                          <p className="text-[11px] text-blue-700 font-sans leading-relaxed line-clamp-4">
                            {model.educationalInformation?.workingPrinciple || model.description}
                          </p>
                        </div>
                      )}

                      {cardTab === 'analysis' && (
                        <div className="space-y-1 my-2 text-[10px] font-mono bg-white/90 p-2 rounded border border-slate-200 min-h-[90px]">
                          {specEntries.length > 0 ? (
                            specEntries.slice(0, 3).map(([k, v]) => (
                              <div key={k} className="flex justify-between text-blue-700">
                                <span className="truncate max-w-[100px]">{k}:</span>
                                <span className="text-blue-800 font-bold truncate max-w-[120px]">{v}</span>
                              </div>
                            ))
                          ) : (
                            <div className="text-blue-700 text-[10px] py-4 text-center">Nominal CAD spec</div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Action Bar */}
                    <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={!modelCanOpen}
                        aria-label={`Inspect ${model.name} 3D model`}
                        title={modelCanOpen ? `Inspect ${model.name}` : `This model is ${modelStatusLabel.toLowerCase()} and cannot be opened yet.`}
                        onClick={() => {
                          if (onSelectSpatialObject) onSelectSpatialObject(id, 'INSPECTION');
                          setView('home');
                        }}
                        className="flex items-center justify-center gap-1.5 py-1.5 px-2 bg-cyan-500/20 hover:bg-cyan-500/40 text-slate-800 text-xs font-mono rounded border border-blue-200 hover:border-cyan-300 transition-all font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Eye size={13} />
                        <span>Inspect 3D</span>
                      </button>
                      <button
                        type="button"
                        disabled={!modelCanOpen}
                        aria-label={`Explode ${model.name} model`}
                        title={modelCanOpen ? `Explode ${model.name}` : `This model is ${modelStatusLabel.toLowerCase()} and cannot be opened yet.`}
                        onClick={() => {
                          if (onSelectSpatialObject) onSelectSpatialObject(id, 'EXPLODED');
                          setView('home');
                        }}
                        className="flex items-center justify-center gap-1.5 py-1.5 px-2 bg-white hover:bg-blue-50 text-blue-700 text-xs font-mono rounded border border-slate-200 hover:border-blue-300 transition-all font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Layers size={13} />
                        <span>Explode</span>
                      </button>
                    </div>
                  </div>
                );
              })}
              {models.length === 0 && (
                <div className="col-span-full rounded-xl border border-dashed border-slate-300 bg-white/70 px-4 py-8 text-center text-xs font-mono text-slate-500">
                  No engineering models match this search. Try another component, system name, discipline, or specification.
                </div>
              )}
            </div>
          </div>
        );
      }

      case 'cad-lab':
        return (
          <CADLab />
        );

      case 'innovation-lab':
        return (
          <ParametricInnovationLab />
        );

      case 'compare':
        return (
          <ScientificComparator
            onSelectMolecule={(id) => {
              if (onSelectMolecule) onSelectMolecule(id);
            }}
            onSelectSpatialObject={(id) => {
              if (onSelectSpatialObject) onSelectSpatialObject(id as any, 'INSPECTION');
            }}
            onClose={() => setView('home')}
          />
        );

      case 'demonstration':
        return (
          <DemonstrationMode
            onSelectMolecule={(id) => {
              if (onSelectMolecule) onSelectMolecule(id);
            }}
            onSelectSpatialObject={(id) => {
              if (onSelectSpatialObject) onSelectSpatialObject(id as any, 'INSPECTION');
            }}
            onClose={() => setView('home')}
          />
        );

      case 'lessons': {
        const curatedLessons = [
          {
            id: 'bf3_hybridization',
            subject: 'BF3',
            title: 'Trigonal Planar & sp² Hybridization (Boron Trifluoride)',
            discipline: 'Chemistry / Molecular Orbitals',
            duration: '5 Mins',
            objectives: 'Explore 120° bond angles, empty 2p unhybridized orbital, and Lewis acidity of BF₃.',
            intent: 'HYBRIDIZATION'
          },
          {
            id: 'water_vsepr',
            subject: 'H2O',
            title: 'Bent Molecular Geometry & Lone Pair Repulsion (H₂O)',
            discipline: 'Inorganic Chemistry / VSEPR',
            duration: '4 Mins',
            objectives: 'Understand why two lone pairs compress the H-O-H bond angle to 104.5°.',
            intent: 'VSEPR'
          },
          {
            id: 'glucose_chair',
            subject: 'C6H12O6',
            title: 'Carbohydrate Conformations & Chair Inversion (α-D-Glucose)',
            discipline: 'Organic Chemistry / Biochemistry',
            duration: '7 Mins',
            objectives: 'Inspect pyranose chair geometry, equatorial vs axial OH groups, and steric minimization.',
            intent: 'CHAIR_CONFORMATION'
          },
          {
            id: 'v12_cycle',
            subject: 'v12_engine',
            title: 'V12 Engine 4-Stroke Mechanical Cycle',
            discipline: 'Mechanical Engineering / Thermodynamics',
            duration: '6 Mins',
            objectives: 'Disassemble cylinder banks, observe synchronized intake/exhaust valve timing and crankshaft rotation.',
            intent: 'ENGINEERING_LESSON',
            isEngineering: true
          }
        ];

        return (
          <div className="flex flex-col gap-4">
            <div className="border-b border-slate-200 pb-3">
              <h3 className="text-blue-700 font-bold tracking-wider text-base flex items-center gap-2">
                <GraduationCap size={20} className="text-blue-700" />
                INTERACTIVE LESSONS & GUIDED SESSIONS
              </h3>
              <p className="text-xs text-blue-700 font-mono">
                Structured pedagogical modules synchronizing 3D camera sweeps, orbital overlays, and voice explanations.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto max-h-[60vh] pr-1 custom-scrollbar">
              {curatedLessons.map((lesson) => (
                <div 
                  key={lesson.id} 
                  className="bg-white/82 p-4 rounded-xl border border-slate-200 hover:border-blue-200 transition-all flex flex-col justify-between group hover:bg-blue-50/70 shadow-[0_0_15px_rgba(0,255,255,0.03)]"
                >
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-100/70 text-blue-700 border border-slate-200">
                        {lesson.discipline}
                      </span>
                      <span className="text-[10px] font-mono text-blue-700">
                        {lesson.duration}
                      </span>
                    </div>

                    <h4 className="text-blue-800 font-bold font-mono text-sm group-hover:text-slate-800 transition-colors mb-2">
                      {lesson.title}
                    </h4>

                    <p className="text-xs text-blue-700 font-mono leading-relaxed mb-4">
                      {lesson.objectives}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      if (lesson.isEngineering) {
                        setView('demonstration');
                      } else {
                        if (onStartLesson) onStartLesson(lesson.subject, lesson.intent);
                      }
                      setView('home');
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-cyan-500/20 hover:bg-cyan-500/40 text-slate-800 text-xs font-mono font-semibold rounded border border-blue-200 hover:border-cyan-300 transition-all cursor-pointer"
                  >
                    <Play size={14} />
                    <span>LAUNCH INTERACTIVE LESSON</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'gestures': {
        const detected = (handTracking?.handsDetected ?? 0) > 0;
        const gesture = handTracking?.gesture || 'NONE';
        const pinchDist = handTracking?.pinchDistance;

        return (
          <div className="flex flex-col gap-5">
            <div className="border-b border-slate-200 pb-3">
              <h3 className="text-blue-700 font-bold tracking-wider text-base flex items-center gap-2">
                <Hand size={20} className="text-blue-700" />
                GESTURE CONTROL & CALIBRATION
              </h3>
              <p className="text-xs text-blue-700 font-mono">
                Real-time optical computer vision tracking for spatial 3D model rotation, zooming, component isolation, and workspace reset.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Telemetry Panel */}
              <div className="bg-white/82 p-4 rounded-lg border border-slate-200 space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <span className="text-xs font-mono text-blue-700">VISION TRACKING:</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-mono font-bold ${cvEnabled ? 'text-green-400' : 'text-red-400'}`}>
                      {cvEnabled ? 'ENABLED' : 'DISABLED'}
                    </span>
                    <button
                      onClick={() => setCvEnabled && setCvEnabled(!cvEnabled)}
                      className="px-2 py-0.5 bg-cyan-500/20 hover:bg-cyan-500/40 text-blue-700 text-[10px] font-mono rounded border border-slate-200 cursor-pointer"
                    >
                      {cvEnabled ? 'TURN OFF' : 'ENABLE'}
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-blue-700">HAND STATUS:</span>
                  <span className={detected ? 'text-green-400 font-semibold' : 'text-yellow-400'}>
                    {detected ? 'DETECTED & LOCKED' : 'AWAITING HAND IN FRAME'}
                  </span>
                </div>

                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-blue-700">ACTIVE GESTURE:</span>
                  <span className="text-blue-800 font-bold px-2 py-0.5 bg-blue-100/70 rounded border border-slate-200">
                    {gesture}
                  </span>
                </div>

                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-blue-700">PINCH PROXIMITY:</span>
                  <span className="text-blue-700">
                    {pinchDist !== undefined ? `${(pinchDist * 100).toFixed(0)}%` : 'N/A'}
                  </span>
                </div>
              </div>

              {/* Quick Calibration Guide */}
              <div className="bg-white/82 p-4 rounded-lg border border-slate-200 space-y-2">
                <div className="text-xs font-mono text-blue-700 font-bold uppercase tracking-wider mb-2">
                  SPATIAL GESTURE REFERENCE
                </div>
                                <div className="space-y-1.5 text-[11px] font-mono text-blue-700">
                  <div className="flex items-center gap-2">
                    <span className="text-blue-700 font-bold w-36">🤏 PINCH (1 Hand):</span>
                    <span>Component Selection / Manipulation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-blue-700 font-bold w-36">🖐️ OPEN PALM (1 Hand):</span>
                    <span>Rotate / Orbit Spatial Model</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-blue-700 font-bold w-36">👐 PINCH (2 Hands):</span>
                    <span>Scale / Zoom Spatial Model</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-blue-700 font-bold w-36">☝️ INDEX POINTER:</span>
                    <span>Raycast Hover / Inspect</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-blue-700 font-bold w-36">✊ FIST:</span>
                    <span>Isolate Focused Component (Coming Soon)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }

      case 'telemetry': {
        const objName = Array.isArray(activeSpatialObject)
          ? activeSpatialObject.map(id => SPATIAL_LIBRARY[id]?.name || id).join(', ')
          : (activeSpatialObject ? SPATIAL_LIBRARY[activeSpatialObject]?.name || activeSpatialObject : 'Hologram Core (Idle)');

        return (
          <div className="flex flex-col gap-5">
            <div className="border-b border-slate-200 pb-3">
              <h3 className="text-blue-700 font-bold tracking-wider text-base flex items-center gap-2">
                <Activity size={20} className="text-blue-700" />
                SCIENTIFIC TELEMETRY & SYSTEM DIAGNOSTICS
              </h3>
              <p className="text-xs text-blue-700 font-mono">
                Real-time execution status of 3D spatial rendering, chemistry engines, and computer vision pipelines.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-white/82 p-3.5 rounded border border-slate-200 text-center">
                <div className="text-slate-500 text-[10px] font-mono mb-1">WORKSPACE UPTIME</div>
                <div className="text-xl font-bold text-blue-700 font-mono">{(perfTime / 1000).toFixed(0)}s</div>
              </div>
              <div className="bg-white/82 p-3.5 rounded border border-slate-200 text-center">
                <div className="text-slate-500 text-[10px] font-mono mb-1">WEBGL RENDER ENGINE</div>
                <div className="text-xl font-bold text-green-400 font-mono">ACTIVE (60 FPS)</div>
              </div>
              <div className="bg-white/82 p-3.5 rounded border border-slate-200 text-center">
                <div className="text-slate-500 text-[10px] font-mono mb-1">SPATIAL MODE</div>
                <div className="text-xl font-bold text-blue-700 font-mono">{spatialMode}</div>
              </div>
              <div className="bg-white/82 p-3.5 rounded border border-slate-200 text-center">
                <div className="text-slate-500 text-[10px] font-mono mb-1">AUDIO FEEDBACK</div>
                <div className={`text-xl font-bold font-mono ${soundEnabled ? 'text-green-400' : 'text-yellow-400'}`}>
                  {soundEnabled ? 'ONLINE' : 'MUTED'}
                </div>
              </div>
            </div>

            <div className="bg-white/82 p-4 rounded border border-slate-200 space-y-3 font-mono text-xs">
              <div className="text-blue-700 font-bold border-b border-slate-200 pb-2">
                ACTIVE WORKSPACE TARGETS
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="text-slate-500">3D SPATIAL OBJECT:</span>
                  <span className="text-blue-800 font-semibold">{objName}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="text-slate-500">ACTIVE LESSON:</span>
                  <span className="text-blue-800">{activeLearningSession ? activeLearningSession.context?.entity || activeLearningSession.context?.topic : 'NONE'}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="text-slate-500">EXPLODED VIEW STATE:</span>
                  <span className="text-blue-800">{isExploded ? 'EXPLODED ASSEMBLY' : 'NOMINAL ASSEMBLY'}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="text-slate-500">SELECTED COMPONENT:</span>
                  <span className="text-blue-800">{selectedComponentId || 'NONE'}</span>
                </div>
              </div>
            </div>

            <div className="bg-white/82 p-4 rounded border border-slate-200 space-y-2 font-mono text-xs">
              <div className="text-blue-700 font-bold border-b border-slate-200 pb-2">
                SUBSYSTEM VERIFICATION
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="flex justify-between items-center py-1 px-2 rounded bg-blue-50/80">
                  <span className="text-blue-700">Molecular Visualizer</span>
                  <span className="text-green-400">READY</span>
                </div>
                <div className="flex justify-between items-center py-1 px-2 rounded bg-blue-50/80">
                  <span className="text-blue-700">Engineering Inspector</span>
                  <span className="text-green-400">READY</span>
                </div>
                <div className="flex justify-between items-center py-1 px-2 rounded bg-blue-50/80">
                  <span className="text-blue-700">MediaPipe CV Adapter</span>
                  <span className={cvEnabled ? "text-green-400" : "text-blue-900"}>{cvEnabled ? "ACTIVE" : "STANDBY"}</span>
                </div>
                <div className="flex justify-between items-center py-1 px-2 rounded bg-blue-50/80">
                  <span className="text-blue-700">Scientific AI Assistant</span>
                  <span className="text-green-400">ONLINE</span>
                </div>
              </div>
            </div>
          </div>
        );
      }


      case 'about':
        return (
          <div className="flex max-h-[72vh] flex-col gap-6 overflow-y-auto pr-1 text-slate-200 custom-scrollbar">
            <section className="relative overflow-hidden rounded-2xl border border-rose-500/20 bg-gradient-to-br from-[#1b1117] via-[#121215] to-[#101013] p-6 sm:p-8">
              <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full border border-rose-500/10" />
              <div className="pointer-events-none absolute -right-2 -top-6 h-36 w-36 rounded-full border border-rose-500/10" />
              <div className="relative max-w-3xl">
                <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-rose-300">The platform & its purpose</div>
                <h3 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">ADVIS</h3>
                <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">Aadyant's Visual Intelligence System</p>
                <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-300">ADVIS is an interactive scientific and engineering exploration platform. It brings ideas, structures and mechanisms into a visual workspace where they can be explored, inspected and understood — not just read about.</p>
              </div>
            </section>
            <section className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-[#151518] p-5">
                <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-rose-300">01 · What it is</div>
                <h4 className="mt-2 text-base font-semibold text-white">A space to see how things work</h4>
                <p className="mt-2 text-sm leading-6 text-slate-400">ADVIS brings scientific subjects and engineering systems into one interactive environment, with visual references, 3D exploration, demonstrations and guided learning experiences.</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#151518] p-5">
                <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-rose-300">02 · Why it was made</div>
                <h4 className="mt-2 text-base font-semibold text-white">Make complex ideas easier to explore</h4>
                <p className="mt-2 text-sm leading-6 text-slate-400">Many concepts become clearer when their structures, relationships and moving parts can be seen. ADVIS was created to make learning more visual, interactive and connected to the way systems behave.</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#151518] p-5">
                <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-rose-300">03 · What it brings together</div>
                <h4 className="mt-2 text-base font-semibold text-white">Science, engineering & interaction</h4>
                <p className="mt-2 text-sm leading-6 text-slate-400">From molecular structures to mechanical assemblies, ADVIS is designed around visualisation, inspection, comparison, simulation-led demonstrations and learning workflows.</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#151518] p-5">
                <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-rose-300">04 · The direction</div>
                <h4 className="mt-2 text-base font-semibold text-white">One system, many fields of discovery</h4>
                <p className="mt-2 text-sm leading-6 text-slate-400">The long-term idea is a unified visual workspace that can support curiosity across scientific and technical disciplines while keeping exploration approachable and meaningful.</p>
              </div>
            </section>
            <section className="rounded-2xl border border-white/10 bg-[#151518] p-5 sm:p-6">
              <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-rose-300">The name</div>
              <div className="mt-2 text-xl font-semibold text-white">Aadyant's Visual Intelligence System</div>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">ADVIS takes its name from its creator, Aadyant, and the idea at its centre: using visual intelligence to make complex subjects easier to understand and explore.</p>
            </section>
            <section className="flex flex-col gap-3 rounded-2xl border border-rose-500/20 bg-[#171216] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-rose-300">Created by</div>
                <h4 className="mt-2 text-xl font-semibold text-white">Aadyant Bansal</h4>
                <p className="mt-1 text-sm text-slate-400">Creator of ADVIS · Aadyant's Visual Intelligence System</p>
              </div>
              <div className="rounded-lg border border-white/10 px-4 py-2 text-xs font-medium tracking-wide text-slate-300">An independent creation</div>
            </section>
          </div>
        );

      case 'settings':
        return (
          <div className="flex flex-col gap-4">
            <h3 className="text-blue-700 font-bold mb-2 flex items-center gap-2">
              <Settings2 size={20} className="text-blue-700" />
              SYSTEM & DISPLAY PREFERENCES
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-slate-200 pb-4 hover:bg-blue-50/80 p-2 rounded transition-colors">
                <div>
                  <div className="text-slate-800 text-sm">Hologram Spectral Theme</div>
                  <div className="text-slate-500 text-xs">Select ambient scientific projection palette.</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setThemeColor && setThemeColor('#22d3ee')} className={`w-6 h-6 rounded-full bg-[#22d3ee] ${themeColor === '#22d3ee' ? 'ring-2 ring-white scale-110' : 'opacity-50'} transition-all cursor-pointer`} title="Cyan Spectral" />
                  <button onClick={() => setThemeColor && setThemeColor('#fb923c')} className={`w-6 h-6 rounded-full bg-[#fb923c] ${themeColor === '#fb923c' ? 'ring-2 ring-white scale-110' : 'opacity-50'} transition-all cursor-pointer`} title="Amber Resonance" />
                  <button onClick={() => setThemeColor && setThemeColor('#ef4444')} className={`w-6 h-6 rounded-full bg-[#ef4444] ${themeColor === '#ef4444' ? 'ring-2 ring-white scale-110' : 'opacity-50'} transition-all cursor-pointer`} title="Crimson Vector" />
                </div>
              </div>
              <div className="flex justify-between items-center border-b border-slate-200 pb-4 hover:bg-blue-50/80 p-2 rounded transition-colors">
                <div>
                  <div className="text-slate-800 text-sm">Hologram Bloom & Emission Intensity</div>
                  <div className="text-slate-500 text-xs">Scales the bloom effect and emission brightness.</div>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="200" 
                  value={hologramIntensity * 100} 
                  onChange={(e) => setHologramIntensity && setHologramIntensity(parseInt(e.target.value) / 100)} 
                  className="accent-blue-600 cursor-pointer hover:scale-110 transition-transform" 
                />
              </div>
              <div className="flex justify-between items-center border-b border-slate-200 pb-4 hover:bg-blue-50/80 p-2 rounded transition-colors">
                <div>
                  <div className="text-slate-800 text-sm">Voice & Auditory Feedback</div>
                  <div className="text-slate-500 text-xs">Toggle verbal scientific explanations and auditory feedback.</div>
                </div>
                <div 
                  onClick={() => setSoundEnabled && setSoundEnabled(!soundEnabled)}
                  className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${soundEnabled ? 'bg-cyan-600/50 shadow-[0_0_10px_rgba(0,255,255,0.3)]' : 'bg-slate-800'}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full transition-all ${soundEnabled ? 'right-1 bg-cyan-400' : 'left-1 bg-slate-500'}`} />
                </div>
              </div>
              <div className="flex justify-between items-center border-b border-slate-200 pb-4 hover:bg-blue-50/80 p-2 rounded transition-colors">
                <div>
                  <div className="text-slate-800 text-sm">Speech Rate</div>
                  <div className="text-slate-500 text-xs">Adjust the speed of voice synthesis ({speechRate?.toFixed(2)}x).</div>
                </div>
                <input 
                  type="range" 
                  min="0.8" 
                  max="1.2" 
                  step="0.05"
                  value={speechRate} 
                  onChange={(e) => setSpeechRate && setSpeechRate(parseFloat(e.target.value))} 
                  className="accent-blue-600 cursor-pointer" 
                />
              </div>
              
              <div className="flex justify-between items-center border-b border-slate-200 pb-4 hover:bg-blue-50/80 p-2 rounded transition-colors">
                <div>
                  <div className="text-slate-800 text-sm">Computer Vision Hand Tracking</div>
                  <div className="text-slate-500 text-xs">Enable camera feed for spatial gesture interaction.</div>
                </div>
                <div 
                  onClick={() => setCvEnabled && setCvEnabled(!cvEnabled)}
                  className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${cvEnabled ? 'bg-cyan-600/50 shadow-[0_0_10px_rgba(0,255,255,0.3)]' : 'bg-slate-800'}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full transition-all ${cvEnabled ? 'right-1 bg-cyan-400' : 'left-1 bg-slate-500'}`} />
                </div>
              </div>

              <div className="flex flex-col gap-4 mt-6">
                <h4 className="text-blue-700 font-bold text-sm tracking-widest border-b border-slate-200 pb-2">WORKSPACE CONTROLS</h4>
                
                <div className="flex justify-between items-center bg-blue-50/70 border border-slate-200 p-4 rounded hover:bg-blue-50/90 transition-colors">
                  <div>
                    <div className="text-blue-700 text-sm font-bold tracking-wider">RESET WORKSPACE</div>
                    <div className="text-slate-500 text-xs">Resets active chat session, clears visual targets, and restores default workspace.</div>
                  </div>
                  <button 
                    onClick={triggerCleanSlate}
                    className="px-4 py-2 bg-blue-100/80 hover:bg-cyan-500 text-blue-800 hover:text-black text-xs font-bold tracking-widest transition-colors rounded border border-slate-200 cursor-pointer"
                  >
                    RESET
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return <div>MODULE NOT FOUND</div>;
    }
  };

  const getModuleTitle = () => {
    switch (currentView) {
      case 'molecules': return 'MOLECULAR LIBRARY';
      case 'engineering': return 'ENGINEERING CATALOG';
      case 'compare': return 'SCIENTIFIC COMPARATOR';
      case 'demonstration': return 'SCIENTIFIC DEMONSTRATIONS';
      case 'lessons': return 'INTERACTIVE LESSONS';
      case 'gestures': return 'GESTURE CONTROL';
      case 'telemetry': return 'SCIENTIFIC TELEMETRY';
      case 'settings': return 'SYSTEM PREFERENCES';
      case 'about': return 'ABOUT ADVIS';
      default: return `${currentView} MODULE`;
    }
  };

  return (
    <AnimatePresence>
      {currentView !== 'home' && (
      <motion.div
        key="advis-module-surface"
        data-advis-module-surface={currentView}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className={`absolute inset-0 z-40 flex p-4 md:p-8 ${currentView === 'demonstration' || currentView === 'compare' ? 'items-end justify-center pointer-events-none' : 'items-center justify-center bg-white/58 backdrop-blur-md pointer-events-auto'}`}
      >
        <motion.div
          role="dialog"
          data-advis-module-dialog
          aria-modal="true"
          aria-labelledby="advis-module-title"
          initial={{ opacity: 0, scale: 0.97, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 12 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className={`advis-surface w-full max-w-5xl pointer-events-auto border-cyan-200/20 rounded-2xl shadow-[0_20px_70px_rgba(0,0,0,0.4)] flex flex-col overflow-hidden ${currentView === 'demonstration' || currentView === 'compare' ? 'max-h-[50vh]' : 'max-h-[90vh]'}`}
        >
          <div className="flex items-center justify-between gap-4 border-b border-sky-200/15 bg-white/35 p-4 sm:p-5">
            <h2 id="advis-module-title" className="text-base font-semibold tracking-wide text-slate-800 sm:text-lg">
              {getModuleTitle()}
            </h2>
            <button
              type="button"
              aria-label="Close module"
              title="Return home"
              onClick={() => setView('home')}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-200 text-slate-600 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div data-advis-module-body className="flex-1 min-h-0 w-full min-w-0 overflow-y-auto p-4 font-sans custom-scrollbar sm:p-6">
            <AnimatePresence mode="wait" initial={false}>
              {currentView !== 'home' && (
                <motion.div
                  key={currentView}
                  data-advis-module-content
                  className="w-full min-w-0"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                >
                  <React.Suspense fallback={<div className="py-12 text-center text-xs font-mono text-slate-400">Loading module…</div>}>
                    {renderContent()}
                  </React.Suspense>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
      )}
    </AnimatePresence>
  );
}
