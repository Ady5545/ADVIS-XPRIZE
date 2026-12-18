import { reviewConstruction, designEvidence } from './companion/buildReview';
import { QuarkTranscript, WorkspaceBoundary } from './companion/QuarkTranscript';
import { chemGuide } from './companion/chemGuide';
import { cadGuide } from './cad/cadGuide';
import { askExperiment } from './workshop/ExperimentGuide';
import { askBench, useBenchState } from './companion/benchGuide';
import { contextSuggestions } from './companion/contextSuggestions';
import { useTutorGuide } from './companion/tutorGuide';
import { engineGuide } from './companion/engineGuide';
import { componentTour, partGuide } from './companion/partGuide';
import { modelAnswer } from './companion/modelAnswers';
import React, { useState, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OfflineStudioEnvironment } from './OfflineStudioEnvironment';
import { CHEMISTRY_DATABASE, resolveChemicalEntity } from './LearnEngine/ChemistryDatabase';
import { normalizeCompoundInput } from '../shared/chemistry-contract.mjs';
import { extractChemistryDisplayTarget } from '../shared/chemistry-intent.mjs';
import { readQuarkQuestion } from '../shared/quark-question.mjs';
import { useResponseCaption } from './useResponseCaption';
import { ChemistryRequestIndicator, SpeechCaptionOverlay, type ChemistryRequestNotice } from './AssistantFeedbackOverlay';
import { getCanonicalMoleculeName } from './scientific/ScientificCatalog';

import * as THREE from 'three';
import { HologramCore } from './HologramCore';
import { WorkstationQuark } from './companion/WorkstationQuark';
import { QuarkSurface, findQuarkDestination } from './companion/QuarkSurface';
import { QuarkSuggestions } from './companion/QuarkSuggestions';
import { resolveNavigationIntent, type NavigationMatch } from './companion/navigationIntent';
import { InputArea } from './InputArea';
import { directStarts, menuItems, orbs, type OrbId } from './navigation';
import { WorkspaceHeader } from './WorkspaceHeader';
import { OrbitDashboard, OrbitPath, useOrbitDashboard } from './orbit/OrbitDashboard';
import { useDashboardEntrance } from './orbit/dashboardEntrance';
import { CoreFeedback, useCoreFeedback } from './orbit/CoreFeedback';
import { useWorkspaceTransition, WorkspaceTransition } from './orbit/WorkspaceTransition';
import { CoreFrame, OrbitScene } from './orbit/OrbitScene';
import WebGL from 'three/examples/jsm/capabilities/WebGL.js';
import { Background } from './Background';
import { useSpeechRecognition } from './useSpeechRecognition';
import { playStateTransitionSound } from './audioEffects';
const ViewModal = React.lazy(() => import('./ViewModal').then((m) => ({ default: m.ViewModal })));
import { Fingerprint, Lock, X } from 'lucide-react';
const ParametricInnovationLab = React.lazy(() => import('./cad/ParametricInnovationLab').then((m) => ({ default: m.ParametricInnovationLab })));
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useHandTracking, HandTrackingData } from './useHandTracking';
import { MediaPipeAdapter } from './MediaPipeAdapter';
import { GestureProvider, GestureFrameUpdater, useGestureEngine } from './GestureContext';
import { SpatialObjectEngine, SpatialMode } from './SpatialObjectEngine';
import { SPATIAL_LIBRARY } from './SpatialLibrary';
const EngineeringReferenceCockpit = React.lazy(() => import('./EngineeringReferenceCockpit').then((m) => ({ default: m.EngineeringReferenceCockpit })));
import { ScientificHUD } from './ScientificHUD';
import { ScientificModelRegistry } from './scientific/ScientificModelRegistry';
import { ScientificActionRouter } from './scientific/ScientificActionRouter';
import { useScientificStore } from './scientific/ScientificStore';
import { V12EngineController } from './components/v12/V12EngineController';
import { V8EngineController, V8_CAMERA_PRESETS } from './components/v8/V8EngineController';
const LessonRunner = React.lazy(() => import('./learning/LessonRunner').then((m) => ({ default: m.LessonRunner })));
import type { LessonAction } from './learning/LessonSchema';
import type { CadAIModelEvidenceContext } from './cad/CadTypes';
const PhysicsExplainerWorkspace = React.lazy(() => import('./explainers/physics/PhysicsExplainerWorkspace').then((m) => ({ default: m.PhysicsExplainerWorkspace })));
const FlowExplainerWorkspace = React.lazy(() => import('./explainers/flow/FlowExplainerWorkspace').then((m) => ({ default: m.FlowExplainerWorkspace })));
const PracticeIndex = React.lazy(() => import('./practice/PracticeIndex').then((m) => ({ default: m.PracticeIndex })));
const PatternStudio = React.lazy(() => import('./pattern/PatternStudio').then((m) => ({ default: m.PatternStudio })));
const StudyVisualizer = React.lazy(() => import('./study/StudyVisualizer').then((m) => ({ default: m.StudyVisualizer })));
const ElectronicsBench = React.lazy(() => import('./electronics/ElectronicsBench').then((m) => ({ default: m.ElectronicsBench })));
const RobotTemplates = React.lazy(() => import('./electronics/RobotTemplates').then((m) => ({ default: m.RobotTemplates })));

// These views are full-screen workspaces of their own, so ViewModal must not open for them.
// Keep the scene mounted while a dialog covers it. Demand mode still redraws
// when scene data changes, and the active workspace schedules its next frame.
function WorkspaceAnimation({ active, focusMotion }: { active: boolean; focusMotion: { zoom: number } | null }) {
  const clock = useThree((state) => state.clock);
  const invalidate = useThree((state) => state.invalidate);
  React.useLayoutEffect(() => {
    if (active) {
      const elapsed = clock.elapsedTime;
      clock.start();
      clock.elapsedTime = elapsed;
      invalidate();
    } else {
      clock.stop();
    }
  }, [active, clock, invalidate]);
  // Once the Core has collapsed, the moon menu is still. Model loads and
  // interaction invalidate on demand. Wake the loop when focus clears.
  React.useLayoutEffect(() => { invalidate(); }, [focusMotion, invalidate]);
  useFrame(() => {
    if (active && (!focusMotion || focusMotion.zoom < 1)) invalidate();
  });
  return null;
}

const STANDALONE_VIEWS = ['home', 'physics-explainers', 'flow-explainer', 'practice', 'pattern-studio', 'study', 'electronics-bench', 'robot-templates'];
import { useEngineTelemetry } from './scientific/EngineKinematicsBus';
import { CameraPreset, V12_CAMERA_PRESETS } from './scientific/V12ScientificConfig';
import { useV12EngineAudio } from './scientific/V12EngineAudioEngine';
import { useV8EngineAudio } from './scientific/V8EngineAudioEngine';
import { playMoleculePresentation, playV12Presentation, stopAllTheatrePresentations } from './theatre/TheatrePresentationController';

type ComponentTransform = { position: [number, number, number]; rotation: [number, number, number]; scale: [number, number, number] };
type TransformHistoryEntry = { id: string; before: ComponentTransform | null; after: ComponentTransform };

type CameraChoreography = {
  kind: 'enter' | 'exit';
  elapsed: number;
  duration: number;
  fromPosition: THREE.Vector3;
  toPosition: THREE.Vector3;
  fromTarget: THREE.Vector3;
  toTarget: THREE.Vector3;
};

function CameraRig({ isSpatial, isHome = false }: { isSpatial?: boolean; isHome?: boolean }) {
  const gestureState = useGestureEngine();
  const lookAtRef = useRef(new THREE.Vector3(0, 0, 0));
  const previousSpatialRef = useRef(!!isSpatial);
  const choreographyRef = useRef<CameraChoreography | null>(null);
  const interpolatedLookAtRef = useRef(new THREE.Vector3());

  useEffect(() => {
    const handlePreset = (e: any) => {
      const preset = e.detail;
      if (!preset) return;
      if (gestureState?.spatialCam) {
        gestureState.spatialCam.targetRadius = preset.radius;
        gestureState.spatialCam.targetTheta = preset.theta;
        gestureState.spatialCam.targetPhi = preset.phi;
      }
      if (gestureState?.cameraTarget) {
        const camX = preset.radius * Math.sin(preset.phi) * Math.sin(preset.theta);
        const camY = preset.radius * Math.cos(preset.phi);
        const camZ = preset.radius * Math.sin(preset.phi) * Math.cos(preset.theta);
        gestureState.cameraTarget.set(camX, camY, camZ);
      }
      if (preset.target) {
        lookAtRef.current.set(preset.target[0], preset.target[1], preset.target[2]);
      } else {
        lookAtRef.current.set(0, 0, 0);
      }
    };
    const handleFocusWorldPoint = (event: Event) => {
      const detail = (event as CustomEvent<{
        target?: [number, number, number];
        radius?: number;
      }>).detail;
      if (!detail?.target) return;

      const [targetX, targetY, targetZ] = detail.target;
      const radius = Number.isFinite(detail.radius) ? detail.radius as number : 0.5;
      const distance = THREE.MathUtils.clamp(radius * 4.5, 2.5, 14);
      const theta = gestureState?.spatialCam?.targetTheta ?? 0.78;
      const phi = gestureState?.spatialCam?.targetPhi ?? 1.02;

      if (gestureState?.spatialCam) {
        gestureState.spatialCam.targetRadius = distance;
      }
      if (gestureState?.cameraTarget) {
        gestureState.cameraTarget.set(
          targetX + distance * Math.sin(phi) * Math.sin(theta),
          targetY + distance * Math.cos(phi),
          targetZ + distance * Math.sin(phi) * Math.cos(theta),
        );
      }
      lookAtRef.current.set(targetX, targetY, targetZ);
    };

    window.addEventListener('advis-camera-preset', handlePreset);
    window.addEventListener('advis-focus-world-point', handleFocusWorldPoint);
    return () => {
      window.removeEventListener('advis-camera-preset', handlePreset);
      window.removeEventListener('advis-focus-world-point', handleFocusWorldPoint);
    };
  }, [gestureState]);

  useFrame((state, delta) => {
    const enteredOrExited = previousSpatialRef.current !== !!isSpatial;

    if (enteredOrExited) {
      const kind: CameraChoreography['kind'] = isSpatial ? 'enter' : 'exit';
      const fromPosition = state.camera.position.clone();
      const fromTarget = lookAtRef.current.clone();
      const toTarget = new THREE.Vector3(0, 0, 0);
      const reducedMotion = typeof window !== 'undefined'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let toPosition: THREE.Vector3;

      if (kind === 'exit') {
        toPosition = new THREE.Vector3(0, 0, 15);
      } else {
        const spatialCam = gestureState.spatialCam;
        if (spatialCam) {
          spatialCam.targetRadius = 11.8;
          spatialCam.targetTheta = 0.32;
          spatialCam.targetPhi = 1.30;
          const radius = spatialCam.targetRadius;
          const theta = spatialCam.targetTheta;
          const phi = spatialCam.targetPhi;
          toPosition = new THREE.Vector3(
            radius * Math.sin(phi) * Math.sin(theta),
            radius * Math.cos(phi),
            radius * Math.sin(phi) * Math.cos(theta),
          );
          gestureState.cameraTarget.copy(toPosition);
        } else {
          toPosition = new THREE.Vector3(1.2, 2.9, 11.2);
        }
      }

      choreographyRef.current = {
        kind,
        elapsed: 0,
        duration: reducedMotion ? 0.12 : (kind === 'enter' ? 1.18 : 0.92),
        fromPosition,
        toPosition,
        fromTarget,
        toTarget,
      };
    }
    previousSpatialRef.current = !!isSpatial;

    const choreography = choreographyRef.current;
    if (choreography) {
      choreography.elapsed += Math.min(delta, 0.05);
      const progress = THREE.MathUtils.clamp(choreography.elapsed / choreography.duration, 0, 1);
      const eased = progress * progress * (3 - 2 * progress);
      state.camera.position.copy(choreography.fromPosition).lerp(choreography.toPosition, eased);
      const arc = Math.sin(Math.PI * eased);

      if (choreography.kind === 'enter') {
        state.camera.position.x += arc * 0.52;
        state.camera.position.y += arc * 0.32;
        state.camera.position.z -= arc * 0.18;
      } else {
        state.camera.position.x -= arc * 0.28;
        state.camera.position.y += arc * 0.16;
        state.camera.position.z += arc * 0.16;
      }

      interpolatedLookAtRef.current
        .copy(choreography.fromTarget)
        .lerp(choreography.toTarget, eased);
      lookAtRef.current.copy(interpolatedLookAtRef.current);
      state.camera.lookAt(interpolatedLookAtRef.current);

      if (progress >= 1) {
        state.camera.position.copy(choreography.toPosition);
        lookAtRef.current.copy(choreography.toTarget);
        choreographyRef.current = null;
      }
      return;
    }

    // The Core stays centered at home; spatial inspection owns camera orbit and zoom.
    if (isHome && !isSpatial) {
      state.camera.position.x += (0 - state.camera.position.x) * 0.12;
      state.camera.position.y += (0 - state.camera.position.y) * 0.12;
      state.camera.position.z += (15 - state.camera.position.z) * 0.12;
      lookAtRef.current.set(0, 0, 0);
      state.camera.lookAt(0, 0, 0);
      return;
    }

    const lerpSpeed = isSpatial ? 0.28 : 0.05;
    state.camera.position.x += (gestureState.cameraTarget.x - state.camera.position.x) * lerpSpeed;
    state.camera.position.y += (gestureState.cameraTarget.y - state.camera.position.y) * lerpSpeed;
    state.camera.position.z += (gestureState.cameraTarget.z - state.camera.position.z) * lerpSpeed;
    state.camera.lookAt(lookAtRef.current.x, lookAtRef.current.y, lookAtRef.current.z);
  });
  return null;
}

export type SystemState = 'BOOTING' | 'ONLINE' | 'LISTENING' | 'THINKING' | 'SPEAKING' | 'OFFLINE' | 'ERROR' | 'CONNECTING' | 'ONLINE_ACTIVE' | 'SEARCHING' | 'ANALYZING';

export interface ChatMessage {
  kind?: 'status' | 'review';
  source?: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  image?: { content: string, mimeType: string };
}

import { LearningSession } from './LearnEngine/LearnTypes';
import { buildChemistryLesson } from './LearnEngine/LessonBuilder';
import { LearnWorkspace } from './LearnEngine/LearnWorkspace';
import { ChemistryVisuals } from './LearnEngine/ChemistryVisuals';
import { MolecularVisuals } from './LearnEngine/MolecularVisuals';
import { SessionMoleculeProvider, useSessionMolecule } from './LearnEngine/SessionMoleculeContext';
import { MolecularBuilderHUD } from './LearnEngine/MolecularBuilderHUD';
import { ModelBuilder, ModelRegistry, hasHeadphoneTarget, hasTharRoxxTarget, getModelRequestTarget, isAssemblySpecCommand, isLocalDesignRequest } from './AutonomousModelEngine';

import { HolographicCursor } from './HolographicCursor';
import { GeneratedModelEditor } from './GeneratedModelEditor';
import { applyModelEdit, describeEditableModel, initialModelEditHistory, parseModelEditCommand, type ModelEditHistory, type ModelEditAction } from './AutonomousModelEngine/GeneratedModelEdits';

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("AppErrorBoundary caught an error:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 99999, background: '#110000', color: '#ff4444', padding: '30px', fontFamily: 'monospace', overflow: 'auto' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px' }}>⚠️ REACT RENDER ERROR CAUGHT</h1>
          <pre style={{ background: '#220000', padding: '15px', borderRadius: '8px', border: '1px solid #ff4444' }}>
            {this.state.error?.toString()}
            {"\n\n"}
            {this.state.error?.stack}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

class EnvironmentErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: Error) {
    console.warn("HDR Environment loading deferred or offline, utilizing calibrated studio lighting rig:", error);
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

const safeGetStorage = (key: string, fallback: string = ''): string => {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
};

const safeSetStorage = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {}
};

const CHAT_STORAGE_KEY = 'advis_chat_history_v1';
const API_BASE_URL = (import.meta.env.VITE_ADVIS_API_BASE_URL || '').trim().replace(/\/+$/, '');

const advisApiUrl = (path: string): string =>
  API_BASE_URL + (path.startsWith('/') ? path : '/' + path);

const readStoredChatHistory = (): ChatMessage[] => {
  try {
    const parsed = JSON.parse(safeGetStorage(CHAT_STORAGE_KEY, '[]'));
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((message: any) =>
        message &&
        (message.role === 'user' || message.role === 'assistant') &&
        typeof message.content === 'string'
      )
      .slice(-40)
      .map((message: any) => ({
        role: message.role,
        content: message.content.slice(0, 12000),
        timestamp: Number.isFinite(message.timestamp) ? message.timestamp : Date.now()
      }));
  } catch {
    return [];
  }
};

// History-entry state survives refresh without leaking another tab's or a new
// navigation's workspace. Only durable catalog IDs and recognized views are restored.
const WORKSPACE_HISTORY_KEY = 'advisWorkstationV1';

function readWorkspaceNavigation(): { view: string; orb: OrbId | null; model: string | string[] | null } {
  const fallback = { view: 'home', model: null, orb: null };
  try {
    const saved = window.history.state?.[WORKSPACE_HISTORY_KEY];
    if (!saved || typeof saved !== 'object') return fallback;
    const validModel = (id: unknown): id is string =>
      typeof id === 'string' && Object.prototype.hasOwnProperty.call(SPATIAL_LIBRARY, id);
    const model = validModel(saved.model)
      ? saved.model
      : Array.isArray(saved.model) && saved.model.length > 0 && saved.model.length <= 16 && saved.model.every(validModel)
        ? saved.model as string[]
        : null;
    const view = menuItems.some(item => item.id !== 'junior' && item.id === saved.view) ? saved.view as string : 'home';
    return { view, model, orb: orbs.find(orb => orb.id === saved.orb)?.id ?? null };
  } catch {
    return fallback;
  }
}

function AppContent() {
  const [initialNavigation] = useState(readWorkspaceNavigation);
  const [systemState, setSystemState] = useState<SystemState>('ONLINE');
  const [messages, setMessages] = useState<ChatMessage[]>(readStoredChatHistory());
  const {
    caption: speechCaption, showTextCaption: setSpeechCaption, playRecording,
    stop: cancelSpeech, isSpeaking, isSpeechPending, isMuted, captionsOnly, toggleMuted, toggleCaptionsOnly,
  } = useResponseCaption();
  const [voiceDraft, setVoiceDraft] = useState<string | null>(null);
  const [chemistryNotice, setChemistryNotice] = useState<ChemistryRequestNotice | null>(null);

  useEffect(() => {
    const persistentMessages = messages
      .filter((message) => !message.image)
      .slice(-40)
      .map(({ role, content, timestamp }) => ({ role, content, timestamp }));
    safeSetStorage(CHAT_STORAGE_KEY, JSON.stringify(persistentMessages));
  }, [messages]);
  const [audioLevel, setAudioLevel] = useState(0);
  const [bass, setBass] = useState(0);
  const [treble, setTreble] = useState(0);
  const [wakeWordEnergy, setWakeWordEnergy] = useState(0);
  const [micEnabled, setMicEnabled] = useState(() => safeGetStorage('advis_wake_word_enabled') === 'true');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [hologramIntensity, setHologramIntensity] = useState(1);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [themeColor, setThemeColor] = useState('#006e92');
  const [speechRate, setSpeechRate] = useState(1);

  const sessionMolecule = useSessionMolecule();
  const chemistryRequestSequenceRef = useRef(0);

  const dismissChemistryNotice = () => {
    chemistryRequestSequenceRef.current += 1;
    if (sessionMolecule.moleculeLoadStatus === 'LOADING') {
      sessionMolecule.closeSession();
    }
    setChemistryNotice(null);
  };

  const closeMolecularWorkspace = () => {
    chemistryRequestSequenceRef.current += 1;
    sessionMolecule.closeSession();
    setChemistryNotice(null);
  };

  useEffect(() => {
    document.documentElement.style.setProperty('--primary', themeColor);
  }, [themeColor]);

  useEffect(() => {
    safeSetStorage('advis_wake_word_enabled', micEnabled ? 'true' : 'false');
  }, [micEnabled]);

  useEffect(() => {
    if (soundEnabled) {
      playStateTransitionSound(systemState);
    }
  }, [systemState, soundEnabled]);

  useEffect(() => {
    if (wakeWordEnergy > 0) {
      const t = setTimeout(() => setWakeWordEnergy(prev => Math.max(0, prev - 5)), 50);
      return () => clearTimeout(t);
    }
  }, [wakeWordEnergy]);
  const [currentView, setCurrentView] = useState<string>(initialNavigation.view);
  const [focusedOrb, setFocusedOrb] = useState(initialNavigation.orb);
  const [webgl] = useState(() => WebGL.isWebGL2Available());
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [strictSecurity, setStrictSecurity] = useState<boolean>(false);
  const [cvEnabled, setCvEnabled] = useState<boolean>(false);
  const [cameraPermissionError, setCameraPermissionError] = useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeLearningSession, setActiveLearningSession] = useState<LearningSession | null>(null);
  const [recentActions, setRecentActions] = useState<Array<{ type: string; target?: string | null; name?: string | null; timestamp: number }>>([]);

  const pushRecentAction = (type: string, target?: string | null, name?: string | null) => {
    setRecentActions(prev => [...prev.slice(-9), { type, target, name, timestamp: Date.now() }]);
  };

  const toggleWakeWord = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceError('This browser does not support continuous speech recognition. Try a Chromium-based browser.');
      return;
    }
    setVoiceError(null);
    if (micEnabled && systemState === 'LISTENING') setSystemState('ONLINE');
    setMicEnabled(!micEnabled);
  };

  const handTracking = useHandTracking(cvEnabled);
  
  // Spatial Object Engine State Management
  const [currentSpatialObject, setCurrentSpatialObject] = useState<string | string[] | null>(initialNavigation.model);
  React.useLayoutEffect(() => {
    try {
      const ids = typeof currentSpatialObject === 'string' ? [currentSpatialObject] : currentSpatialObject;
      // Generated/session-only models cannot be reconstructed from an ID alone.
      const durable = ids && ids.length > 0 && ids.length <= 16 &&
        ids.every(id => Object.prototype.hasOwnProperty.call(SPATIAL_LIBRARY, id));
      const existing = window.history.state;
      window.history.replaceState({
        ...(existing && typeof existing === 'object' ? existing : {}),
        [WORKSPACE_HISTORY_KEY]: { view: currentView, orb: focusedOrb, model: durable ? currentSpatialObject : null },
      }, '');
    } catch {
      // Navigation must keep working if history state is unavailable.
    }
  }, [currentView, currentSpatialObject, focusedOrb]);
  const [importedCadContext, setImportedCadContext] = useState<CadAIModelEvidenceContext | null>(null);
  useEffect(() => {
    const handleCadContext = (event: Event) => {
      const detail = (event as CustomEvent<CadAIModelEvidenceContext | null>).detail;
      setImportedCadContext(detail && typeof detail === 'object' ? detail : null);
    };
    window.addEventListener('advis:cad-model-context-change', handleCadContext);
    return () => window.removeEventListener('advis:cad-model-context-change', handleCadContext);
  }, []);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [generatedEdits, setGeneratedEdits] = useState<Record<string, ModelEditHistory>>({});
  const generatedEditsRef = useRef<Record<string, ModelEditHistory>>({});
  const [showModelEditor, setShowModelEditor] = useState(false);
  const editableId = typeof currentSpatialObject === 'string' ? currentSpatialObject : null;
  const editRecord = editableId ? ModelRegistry.getModel(editableId) : undefined;
  const editableModel = React.useMemo(() => describeEditableModel(editableId), [editableId, editRecord?.updatedAt]);
  const emptyEditHistory = React.useMemo(initialModelEditHistory, []);
  const activeEditHistory = editableId ? generatedEdits[editableId] ?? emptyEditHistory : emptyEditHistory;
  const editGeneratedModel = (action: ModelEditAction) => {
    if (!editableModel) throw new Error('Open a locally generated assembly first.');
    // Multiple component updates in one event must accumulate, even before React rerenders.
    const current = generatedEditsRef.current[editableModel.id] ?? emptyEditHistory;
    const next = applyModelEdit(editableModel, current, action);
    if (next !== current) {
      generatedEditsRef.current = { ...generatedEditsRef.current, [editableModel.id]: next };
      setGeneratedEdits(generatedEditsRef.current);
    }
  };
  useEffect(() => { setShowModelEditor(false); }, [editableId]);
  const [hoveredComponentId, setHoveredComponentId] = useState<string | null>(null);
  const [isExploded, setIsExploded] = useState<boolean>(false);
  const [isPresentationMode, setIsPresentationMode] = useState<boolean>(false);
  const [presentationStep, setPresentationStep] = useState<number>(0);
  const [spatialMode, setSpatialMode] = useState<SpatialMode>('INSPECTION');
  const [isUserInteracting, setIsUserInteracting] = useState<boolean>(false);
  const [showLessonRunner, setShowLessonRunner] = useState<boolean>(false);
  const [inspectingLessonModel, setInspectingLessonModel] = useState(false);
  const [requestedLessonId, setRequestedLessonId] = useState<string | null>(null);
  const [physicsInitial, setPhysicsInitial] = useState<{ modelId: string; parameters: Record<string, number> } | undefined>(undefined);
  const [flowScenarioId, setFlowScenarioId] = useState<string | undefined>(undefined);

  useEffect(() => {
    setHiddenComponentIds([]);
    setIsolatedComponentId(null);
    setHighlightedComponentId(null);
  }, [currentSpatialObject]);
  const [showLabels, setShowLabels] = useState<boolean>(false);
  const [isEngineeringMode, setIsEngineeringMode] = useState<boolean>(false);
  const [showInnovationLab, setShowInnovationLab] = useState<boolean>(false);
  const [componentTransforms, setComponentTransforms] = useState<Record<string, { position: [number, number, number]; rotation: [number, number, number]; scale: [number, number, number] }>>({});
  const [transformHistory, setTransformHistory] = useState<TransformHistoryEntry[]>([]);
  const [transformFuture, setTransformFuture] = useState<TransformHistoryEntry[]>([]);
  const [hiddenComponentIds, setHiddenComponentIds] = useState<string[]>([]);
  const [explodedFactor, setExplodedFactor] = useState<number>(0);
  const [xrayEnabled, setXrayEnabled] = useState<boolean>(false);
  const [blueprintEnabled, setBlueprintEnabled] = useState<boolean>(false);
  const [highlightedComponentId, setHighlightedComponentId] = useState<string | null>(null);
  const [isolatedComponentId, setIsolatedComponentId] = useState<string | null>(null);
  const toggleComponentVisibility = (componentId: string) => setHiddenComponentIds((current) => current.includes(componentId) ? current.filter((id) => id !== componentId) : [...current, componentId]);
  const [tracedFunctionKey, setTracedFunctionKey] = useState<string | null>(null);
  const [isKinematicPlaying, setIsKinematicPlaying] = useState<boolean>(true);
  const [kinematicSpeed, setKinematicSpeed] = useState<number>(1.0);
  const [kinematicTimeOffset, setKinematicTimeOffset] = useState<number>(0);
  const [measurementMode, setMeasurementMode] = useState<boolean>(false);
  const [v12Rpm, setV12Rpm] = useState<number>(600);
  const [v12Direction, setV12Direction] = useState<number>(1);
  // The V8 has independent RPM, play state, animation speed, crank scrubber and audio mute.
  const [v8Rpm, setV8Rpm] = useState<number>(600);
  const [isV8KinematicPlaying, setIsV8KinematicPlaying] = useState<boolean>(true);
  const [v8KinematicSpeed, setV8KinematicSpeed] = useState<number>(1.0);
  const [v8KinematicTimeOffset, setV8KinematicTimeOffset] = useState<number>(0);
  const [v8CrankAngleDeg, setV8CrankAngleDeg] = useState<number>(0);
  const [v8SoundEnabled, setV8SoundEnabled] = useState<boolean>(true);
  const [isMagnifierFocused, setIsMagnifierFocused] = useState<boolean>(false);
  const [lodTier, setLodTier] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA'>('HIGH');
  const [focusedCylinder, setFocusedCylinder] = useState<number>(1);
  const [chargeFlowEnabled, setChargeFlowEnabled] = useState<boolean>(true);
  const [vectorsEnabled, setVectorsEnabled] = useState<boolean>(false);

  useEffect(() => {
    const handleCylSelect = (e: any) => {
      if (e.detail && typeof e.detail.cylNum === 'number') {
        setFocusedCylinder(e.detail.cylNum);
      }
    };
    window.addEventListener('advis-select-cylinder', handleCylSelect);
    return () => window.removeEventListener('advis-select-cylinder', handleCylSelect);
  }, []);

  const [actionPreview, setActionPreview] = useState<string | null>(null);

  const engineTelemetry = useEngineTelemetry();

  // Dynamic Procedural V12 Sound Synthesis Engine synchronization
  const isV12Active = Array.isArray(currentSpatialObject)
    ? currentSpatialObject.includes('v12_engine')
    : currentSpatialObject === 'v12_engine';
  const isV8Active = Array.isArray(currentSpatialObject)
    ? currentSpatialObject.includes('v8_engine')
    : currentSpatialObject === 'v8_engine';

  useV12EngineAudio({
    active: isV12Active,
    rpm: v12Rpm,
    isPlaying: isKinematicPlaying,
    speed: kinematicSpeed,
    soundEnabled: soundEnabled
  });

  useV8EngineAudio({
    active: isV8Active,
    rpm: v8Rpm,
    isPlaying: isV8KinematicPlaying,
    speed: v8KinematicSpeed,
    soundEnabled: v8SoundEnabled
  });

  const handleSetCutawayMode = (mode: 'SOLID' | 'GLASS' | 'SECTION') => {
    if (mode === 'GLASS') {
      setXrayEnabled(true);
      setBlueprintEnabled(false);
    } else if (mode === 'SECTION') {
      setBlueprintEnabled(true);
      setXrayEnabled(false);
    } else {
      setXrayEnabled(false);
      setBlueprintEnabled(false);
    }
  };

  const handleApplyCameraPreset = (preset: CameraPreset) => {
    window.dispatchEvent(new CustomEvent('advis-camera-preset', { detail: preset }));
  };

  const handleScrubAngle = (angleDeg: number) => {
    setKinematicTimeOffset(angleDeg);
    window.dispatchEvent(new CustomEvent('advis-scrub-crank', { detail: { angleDeg } }));
  };

  const handleScrubV8Angle = (angleDeg: number) => {
    setV8KinematicTimeOffset(angleDeg);
    setV8CrankAngleDeg(((angleDeg % 720) + 720) % 720);
    window.dispatchEvent(new CustomEvent('advis-scrub-crank', { detail: { angleDeg } }));
  };

  useEffect(() => {
    const onV8CrankAngle = (event: Event) => {
      const angleDeg = (event as CustomEvent<{ angleDeg?: number }>).detail?.angleDeg;
      if (typeof angleDeg === 'number' && Number.isFinite(angleDeg)) {
        setV8CrankAngleDeg(((angleDeg % 720) + 720) % 720);
      }
    };
    window.addEventListener('advis-v8-crank-angle', onV8CrankAngle);
    return () => window.removeEventListener('advis-v8-crank-angle', onV8CrankAngle);
  }, []);

  const handleUpdateComponentTransform = (id: string, transform: ComponentTransform) => {
    if (editableModel) {
      try { editGeneratedModel({ type: 'transform', partId: id, transform }); }
      catch (error) { setWorkspaceSaveNotice(error instanceof Error ? error.message : 'Invalid generated-model transform.'); }
      return;
    }
    const before = componentTransforms[id] ?? null;
    if (before && JSON.stringify(before) === JSON.stringify(transform)) return;
    setTransformHistory((items) => [...items.slice(-49), { id, before, after: transform }]);
    setTransformFuture([]);
    setComponentTransforms((prev) => ({ ...prev, [id]: transform }));
  };

  const undoComponentTransform = () => {
    if (editableModel) { editGeneratedModel({ type: 'undo' }); return; }
    const entry = transformHistory[transformHistory.length - 1];
    if (!entry) return;
    setComponentTransforms((prev) => {
      const next = { ...prev };
      if (entry.before) next[entry.id] = entry.before;
      else delete next[entry.id];
      return next;
    });
    setTransformHistory((items) => items.slice(0, -1));
    setTransformFuture((items) => [entry, ...items].slice(0, 50));
  };

  const redoComponentTransform = () => {
    if (editableModel) { editGeneratedModel({ type: 'redo' }); return; }
    const entry = transformFuture[0];
    if (!entry) return;
    setComponentTransforms((prev) => ({ ...prev, [entry.id]: entry.after }));
    setTransformFuture((items) => items.slice(1));
    setTransformHistory((items) => [...items.slice(-49), entry]);
  };

  const [workspaceSaveNotice, setWorkspaceSaveNotice] = useState('');
  const activeTransformModelId = Array.isArray(currentSpatialObject) ? currentSpatialObject[0] : currentSpatialObject;
  const saveEngineeringWorkspace = () => {
    if (editableModel) { setWorkspaceSaveNotice('Generated model edits are session-only; persistent model export is not available yet.'); return; }
    if (!activeTransformModelId || !SPATIAL_LIBRARY[activeTransformModelId]) {
      setWorkspaceSaveNotice('Open a catalog model before saving workspace edits.');
      return;
    }
    try {
      const componentIds = new Set((SPATIAL_LIBRARY[activeTransformModelId].components || []).map((component) => component.id));
      const transforms = Object.fromEntries(Object.entries(componentTransforms).filter(([id]) => componentIds.has(id)));
      window.localStorage.setItem('advis-ncsc.workspace-transforms.v1', JSON.stringify({
        version: 1,
        modelId: activeTransformModelId,
        transforms,
        savedAt: new Date().toISOString(),
      }));
      setWorkspaceSaveNotice('Workspace edits saved on this device.');
    } catch {
      setWorkspaceSaveNotice('Local save unavailable; current workspace remains unchanged.');
    }
  };

  const loadEngineeringWorkspace = () => {
    if (editableModel) { setWorkspaceSaveNotice('Saved catalog workspace transforms do not include generated model edits.'); return; }
    if (!activeTransformModelId || !SPATIAL_LIBRARY[activeTransformModelId]) {
      setWorkspaceSaveNotice('Open the same catalog model before loading its workspace edits.');
      return;
    }
    try {
      const raw = window.localStorage.getItem('advis-ncsc.workspace-transforms.v1');
      if (!raw) { setWorkspaceSaveNotice('No saved workspace edits found on this device.'); return; }
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        setWorkspaceSaveNotice('Saved workspace data is invalid; current edits were kept.');
        return;
      }
      const payload = parsed as { version?: unknown; modelId?: unknown; transforms?: unknown };
      if (payload.version !== 1 || payload.modelId !== activeTransformModelId || !payload.transforms || typeof payload.transforms !== 'object' || Array.isArray(payload.transforms)) {
        setWorkspaceSaveNotice('Saved edits belong to another model or an unsupported version; current edits were kept.');
        return;
      }
      const componentIds = new Set((SPATIAL_LIBRARY[activeTransformModelId].components || []).map((component) => component.id));
      const restored: Record<string, ComponentTransform> = {};
      for (const [id, candidate] of Object.entries(payload.transforms as Record<string, unknown>)) {
        if (!componentIds.has(id) || !candidate || typeof candidate !== 'object') {
          setWorkspaceSaveNotice('Saved edits failed validation; current edits were kept.');
          return;
        }
        const transform = candidate as Partial<ComponentTransform>;
        const validTriple = (value: unknown) => Array.isArray(value) && value.length === 3 && value.every((n) => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) <= 1000);
        if (!validTriple(transform.position) || !validTriple(transform.rotation) || !validTriple(transform.scale) ||
            (transform.scale as number[]).some((n) => n <= 0)) {
          setWorkspaceSaveNotice('Saved edits failed transform validation; current edits were kept.');
          return;
        }
        restored[id] = {
          position: [...(transform.position as [number, number, number])],
          rotation: [...(transform.rotation as [number, number, number])],
          scale: [...(transform.scale as [number, number, number])],
        };
      }
      setComponentTransforms((prev) => {
        const next = { ...prev };
        for (const id of componentIds) delete next[id];
        return { ...next, ...restored };
      });
      setTransformHistory([]);
      setTransformFuture([]);
      setWorkspaceSaveNotice('Workspace edits loaded.');
    } catch {
      setWorkspaceSaveNotice('Could not load saved edits; current workspace was kept.');
    }
  };

  const changeSpatialMode = (newMode: SpatialMode) => {
    setSpatialMode(newMode);

    if (newMode === 'INSPECTION') {
      setIsExploded(false);
      setExplodedFactor(0);
      setIsPresentationMode(false);
      cancelSpeech();
    } else if (newMode === 'SHOWCASE') {
      setIsExploded(false);
      setExplodedFactor(0);
      setIsPresentationMode(false);
      cancelSpeech();
    } else if (newMode === 'EXPLODED') {
      setIsExploded(true);
      setExplodedFactor(1);
      setIsPresentationMode(false);
      cancelSpeech();
    } else if (newMode === 'DEMO') {
      setIsExploded(false);
      setExplodedFactor(0);
      setIsPresentationMode(true);
      setPresentationStep(0);

      const isV12Demo = Array.isArray(currentSpatialObject)
        ? currentSpatialObject.includes('v12_engine')
        : currentSpatialObject === 'v12_engine';

      if (isV12Demo) {

      } else if (sessionMolecule.isSessionActive && !!sessionMolecule.molecule) {

      }
    }
  };
  
  /**
   * Single structure-launch path for chat, launchpad and scientific display actions.
   * The chemistry molecular graph remains authoritative. The guided lesson engine is
   * retained as a teaching fallback for compounds already represented in its database.
   */
  const openChemistryStructure = async (query: string): Promise<{ opened: boolean; mode: 'MOLECULAR' | 'GUIDED' | 'ERROR' | 'CANCELLED'; message?: string }> => {
    const requested = query.trim();
    const requestId = ++chemistryRequestSequenceRef.current;
    if (!requested) {
      const message = 'Enter a compound name or an exact structure identifier.';
      setChemistryNotice({ query: 'Unspecified compound', status: 'ERROR', detail: message });
      return { opened: false, mode: 'ERROR', message };
    }

    // Use the canonical local name when the request is a name/alias. Do not
    // turn a formula into a name: formulas can identify multiple isomers.
    const normalizedInput = normalizeCompoundInput(requested);
    const localEntity = normalizedInput.kind === 'name' ? resolveChemicalEntity(requested, true) : null;
    const resolverQuery = localEntity?.name || requested;

    setChemistryNotice({
      query: requested,
      status: 'RESOLVING',
      detail: 'Checking the ADVIS local chemistry library and PubChem for a validated molecular graph and 3D coordinates…'
    });

    sessionMolecule.closeSession();
    setCurrentSpatialObject(null);
    setActiveLearningSession(null);

    const loaded = await sessionMolecule.loadCanonical(resolverQuery);
    if (requestId !== chemistryRequestSequenceRef.current) {
      return { opened: false, mode: 'CANCELLED' };
    }
    if (loaded) {
      setChemistryNotice({
        query: localEntity?.name || requested,
        status: 'READY',
        detail: 'The molecular structure is loaded in the interactive chemistry workspace. Source and coordinate provenance remain available in the Molecular Builder.'
      });
      return { opened: true, mode: 'MOLECULAR' };
    }

    if (sessionMolecule.loadFailure.current?.ambiguous) {
      setChemistryNotice(null);
      return {opened:false, mode:'ERROR', message:sessionMolecule.loadFailure.current.message};
    }
    const guidedFallback = buildChemistryLesson(resolverQuery, 'SHOW_STRUCTURE', 'SHOW_ME');
    const fallbackState = guidedFallback.steps[0]?.visualStateId;
    if (fallbackState && fallbackState !== 'unsupported_state') {
      setActiveLearningSession(guidedFallback);
      setChemistryNotice({
        query: localEntity?.name || requested,
        status: 'FALLBACK',
        detail: 'A validated 3D structure was not available, so ADVIS opened the existing guided teaching visualization instead. It is not being presented as a verified 3D conformer.'
      });
      return { opened: true, mode: 'GUIDED' };
    }

    const message = sessionMolecule.loadFailure.current?.message || 'No supported, validated 3D structure or guided teaching visualization was available for this compound.';
    setChemistryNotice({
      query: localEntity?.name || requested,
      status: 'ERROR',
      detail: message
    });
    return { opened: false, mode: 'ERROR', message };
  };

  const handleOpenLessonModel = (modelId: string) => {
    // Physics lessons are illustrated by the explainer workspace, not a 3D model.
    if (modelId.startsWith('physics-')) return;
    closeMolecularWorkspace();
    setActiveLearningSession(null);
    setCurrentSpatialObject(modelId);
    setSelectedComponentId(null);
    setHiddenComponentIds([]);
    setIsolatedComponentId(null);
    setHighlightedComponentId(null);
    setIsExploded(false);
    setExplodedFactor(0);
    setXrayEnabled(false);
    setBlueprintEnabled(false);
    changeSpatialMode('INSPECTION');
  };

  const handleLessonAction = (action: LessonAction) => {
    switch (action.type) {
      case 'SELECT_COMPONENT':
        setSelectedComponentId(action.componentId);
        setHighlightedComponentId(action.componentId);
        break;
      case 'SET_EXPLOSION': {
        const factor = Math.max(0, Math.min(1, action.factor));
        setExplodedFactor(factor);
        setIsExploded(factor > 0);
        setSpatialMode(factor > 0 ? 'EXPLODED' : 'INSPECTION');
        break;
      }
      case 'SET_VIEW_MODE':
        if (action.mode === 'GLASS') handleSetCutawayMode('GLASS');
        else if (action.mode === 'BLUEPRINT') {
          setBlueprintEnabled(true);
          setXrayEnabled(false);
        } else handleSetCutawayMode('SOLID');
        break;
      case 'SET_RPM':
        if (isV8Active) setV8Rpm(Math.max(600, Math.min(7000, action.rpm)));
        else if (isV12Active) setV12Rpm(Math.max(600, Math.min(8500, action.rpm)));
        break;
      case 'SCRUB_CYCLE':
        if (isV8Active) handleScrubV8Angle(action.angleDeg);
        else if (isV12Active) handleScrubAngle(action.angleDeg);
        break;
      case 'RESET_VIEW':
        setIsExploded(false);
        setExplodedFactor(0);
        setSpatialMode('INSPECTION');
        setSelectedComponentId(null);
        setHighlightedComponentId(null);
        setIsolatedComponentId(null);
        setHiddenComponentIds([]);
        setXrayEnabled(false);
        setBlueprintEnabled(false);
        setV8Rpm(600);
        setV8KinematicTimeOffset(0);
        setV8CrankAngleDeg(0);
        break;
      default: {
        const exhaustive: never = action;
        return exhaustive;
      }
    }
  };

  const [barnDoorActive, setBarnDoorActive] = useState<boolean>(false);
  
  const [biometricActive, setBiometricActive] = useState<boolean>(false);
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  const requireBiometric = (action: () => void) => {
    if (strictSecurity) {
      setPendingAction(() => action);
      setBiometricActive(true);
    } else {
      action();
    }
  };

  const handleCleanSlate = async () => {
    setFocusedOrb(null);
    setMessages([]);
    try {
      const cleared = await fetch(advisApiUrl('/api/advis'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: "clear chat", mode: "normal", deviceId: safeGetStorage('advis_device_id') })
      });
      showAnswerCaption(cleared.ok ? "Conversation cleared." : "Local conversation cleared. Server reset unconfirmed.");
    } catch (e: any) {
      showAnswerCaption("Local conversation cleared. Server reset unconfirmed.");
    }
  };

  const showAnswerCaption = (reply: string) => {
    const text = reply.replace(/[*_~`#]/g, '').trim();
    if (!text) return;
    setSpeechCaption(text);
  };

  const sessionActiveRef = useRef(false);
  const lastProcessedGestureRef = useRef<string>('NONE');

  useEffect(() => {
    const currentGesture = handTracking.gesture;
    if (currentGesture !== lastProcessedGestureRef.current) {
      if (currentGesture === 'OPEN PALM' && systemState !== 'ONLINE' && systemState !== 'BOOTING') {
        setSystemState('ONLINE');
        sessionActiveRef.current = false;
        cancelSpeech();
      } else if (currentGesture === 'CLAP') {
        // Primary reset gesture: CLAP - resets the spatial environment intentionally
        stopAllTheatrePresentations();
        setSelectedComponentId(null);
        setHoveredComponentId(null);
        setIsExploded(false);
        setIsPresentationMode(false);
        setPresentationStep(0);
        
        showAnswerCaption("Spatial environment reset initiated.");
      }
      lastProcessedGestureRef.current = currentGesture;
    }
  }, [handTracking.gesture, systemState]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) { containerRef.current.style.setProperty('--mouse-x', `${e.clientX}px`); containerRef.current.style.setProperty('--mouse-y', `${e.clientY}px`); }
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);


  useEffect(() => {
    const handleSwipe = (e: Event) => {
      const swipeEvent = e as CustomEvent;
      if (swipeEvent.detail && swipeEvent.detail.direction) {
         console.log('ADVIS SWIPE:', swipeEvent.detail.direction);
         // For now just log the swipe, but it could be used for pagination or switching workspaces.
      }
    };
    window.addEventListener('advis-swipe', handleSwipe);
    return () => window.removeEventListener('advis-swipe', handleSwipe);
  }, []);

  useEffect(() => {
    const handleCameraDenied = (e: Event) => {
      const detail = (e as CustomEvent)?.detail;
      setCvEnabled(false);
      setCameraPermissionError(detail?.message || 'Camera permission was denied.');
    };
    window.addEventListener('advis-camera-permission-denied', handleCameraDenied);
    return () => window.removeEventListener('advis-camera-permission-denied', handleCameraDenied);
  }, []);

  useEffect(() => {
    let reqFrame: number;
    let time = 0;
    let targetLevel = 0;
    let currentLevel = 0;

    if (isSpeaking) {
      const updateSimulatedAudio = () => {
        time += 0.15;
        
        // Generate a jagged wavy level for visual flair, like a real voice waveform
        const noise = Math.random() * 0.8 + 0.2;
        // Combine multiple sine waves with different frequencies
        let wave = Math.sin(time) * 0.5 + Math.sin(time * 2.5) * 0.3 + Math.sin(time * 5) * 0.2;
        wave = Math.abs(wave); // Make it mostly positive spikes
        
        // Realistic speech pauses (groups of words)
        const isPause = Math.sin(time * 0.5) > 0.8 || Math.random() > 0.95; 
        
        targetLevel = isPause ? 0 : wave * noise;
        
        // Smoothly interpolate current level towards target level
        currentLevel += (targetLevel - currentLevel) * 0.3;

        setAudioLevel(currentLevel);

        if (isPause) {
          setBass(0);
          setTreble(0);
        } else {
          // Bass has slower cycles, treble has higher frequency and jitter
          const simBass = (Math.sin(time * 0.8) * 0.4 + 0.6) * currentLevel;
          const simTreble = (Math.sin(time * 3.5) * 0.3 + 0.5 + Math.random() * 0.3) * currentLevel;
          setBass(simBass);
          setTreble(simTreble);
        }

        reqFrame = requestAnimationFrame(updateSimulatedAudio);
      };
      updateSimulatedAudio();
    }

    return () => {
      if (reqFrame) cancelAnimationFrame(reqFrame);
      if (systemState !== 'LISTENING') {
        setAudioLevel(0);
        setBass(0);
        setTreble(0);
      }
    };
  }, [isSpeaking, systemState]);

  useEffect(() => {
    // Generate or retrieve device ID
    let id = safeGetStorage('advis_device_id') || safeGetStorage('jarvis_device_id');
    if (!id) {
      id = 'dev_' + Math.random().toString(36).substr(2, 9);
    }
    safeSetStorage('advis_device_id', id);
    
    // Fetch history in background immediately
    fetchHistory(id);

    // Fast cinematic initial boot sequence (~1000ms)
    const bootTimer = setTimeout(() => {
      setSystemState('ONLINE');
    }, 1000);

    // Deterministic safety fallback: guarantee exit from BOOTING state within 1200ms
    const safetyTimer = setTimeout(() => {
      setSystemState((prev) => (prev === 'BOOTING' ? 'ONLINE' : prev));
    }, 1200);

    return () => {
      clearTimeout(bootTimer);
      clearTimeout(safetyTimer);
    };
  }, []);

  const fetchHistory = async (deviceId: string) => {
    const storedHistory = readStoredChatHistory();
    if (storedHistory.length > 0) {
      setMessages(storedHistory);
      return;
    }

    try {
      const res = await fetch(advisApiUrl('/api/history?deviceId=' + encodeURIComponent(deviceId)));
      if (!res.ok) throw new Error('History service returned HTTP ' + res.status);
      const data = await res.json();
      if (data && data.length > 0) {
        setMessages(data.map((m: any) => ({
          ...m,
          timestamp: Number.isFinite(m.timestamp) ? m.timestamp : Date.now()
        })));
      } else {
        setMessages([{ role: 'assistant', content: 'Welcome to A.D.V.I.S. Scientific visualization workspace online.', timestamp: Date.now() }]);
      }
    } catch (e) {
      console.warn("fetch history warn:", (e as Error).message);
      setMessages([{ role: 'assistant', content: 'Scientific workspace online. Chat history is available on this device when saved locally.', timestamp: Date.now() }]);
    }
  };

  const isSpatial = !!currentSpatialObject || !!activeLearningSession || (sessionMolecule.isSessionActive && !!sessionMolecule.molecule);
  const dashboardVisible = currentView === 'home' && !isSpatial && !sessionMolecule.isSessionActive
    && !showLessonRunner && !showInnovationLab && !isEngineeringMode;
  const shouldReduceMotion = useReducedMotion();
  const dashboard = useOrbitDashboard(focusedOrb, !!shouldReduceMotion || !webgl, handTracking.state === 'TRACKING', dashboardVisible);
  useDashboardEntrance(dashboard, dashboardVisible);
  const feedback = useCoreFeedback(dashboardVisible, systemState, voiceError);
  const transition = useWorkspaceTransition(dashboard, currentView, dashboardVisible);
  const startFromDashboard = (id: string) => {
    const item = directStarts.find(start => start.id === id);
    if (!item) return false;
    if (item.type === 'molecule') {
      void openChemistryStructure(getCanonicalMoleculeName(item.id));
    } else {
      closeMolecularWorkspace();
      setActiveLearningSession(null);
      setCurrentSpatialObject(item.id);
      changeSpatialMode('INSPECTION');
    }
    return true;
  };

  // Quark shares the directory actions even while the directory is closed.
  const runWorkspaceAction = React.useEffectEvent((event: Event) => {
    if (!dashboardVisible) return;
    const id = (event as CustomEvent).detail?.id;
    if (menuItems.some(item => item.id === id && item.section !== 'Workspace')) setCurrentView(id);
    else if (!startFromDashboard(id)) return;
    event.preventDefault();
  });

  useEffect(() => {
    window.addEventListener('advis:workspace-action', runWorkspaceAction);
    return () => window.removeEventListener('advis:workspace-action', runWorkspaceAction);
  }, []);

  const [navigationChoices, setNavigationChoices] = useState<NavigationMatch[]>([]);
  const [navigationReceipt, setNavigationReceipt] = useState<{ view?: string; closedView?: string; model?: string; text: string } | null>(null);
  const [lessonSuggestion, setLessonSuggestion] = useState<string | null>(null);
  const navigationHistory = useRef<{ view: string; model: string | string[] | null }[]>([]);
  const previousDestination = useRef({ view: currentView, model: currentSpatialObject });
  const restoringDestination = useRef(false);
  const sameModel = (left: string | string[] | null, right: string | string[] | null) => left === right
    || (Array.isArray(left) && Array.isArray(right) && left.length === right.length && left.every((id, index) => id === right[index]));

  React.useLayoutEffect(() => {
    const previous = previousDestination.current;
    if (previous.view === currentView && sameModel(previous.model, currentSpatialObject)) return;
    if (restoringDestination.current) restoringDestination.current = false;
    else navigationHistory.current = [...navigationHistory.current.slice(-19), previous];
    previousDestination.current = { view: currentView, model: currentSpatialObject };
  }, [currentView, currentSpatialObject]);

  function destinationReady(view: string) {
    const surface = findQuarkDestination(view);
    return surface && !surface.querySelector('[data-quark-loading]');
  }

  useEffect(() => {
    if (!navigationReceipt) return;
    const { view, closedView, model, text } = navigationReceipt;
    let settled = false;
    const report = (content: string) => {
      if (settled) return;
      settled = true;
      setMessages(previous => [...previous, { role: 'assistant', kind:'status', content, timestamp: Date.now() }]);
      setNavigationReceipt(current => current === navigationReceipt ? null : current);
    };
    const confirm = () => {
      if (model && currentSpatialObject !== model) return;
      if (view && (currentView !== view || !destinationReady(view))) return;
      if (closedView && findQuarkDestination(closedView)) return;
      report(text);
    };
    confirm();
    if (settled) return;
    const observer = new MutationObserver(confirm);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'data-advis-module-surface'] });
    const timeout = window.setTimeout(() => report('I couldn’t confirm that navigation finished.'), 8000);
    return () => { observer.disconnect(); window.clearTimeout(timeout); };
  }, [currentSpatialObject, currentView, navigationReceipt]);

  function closeLesson() {
    setShowLessonRunner(false);
    setRequestedLessonId(null);
    setInspectingLessonModel(false);
    setLessonSuggestion(null);
  }

  function resetQuarkLayers() {
    setShowInnovationLab(false);
    setShowModelEditor(false);
    closeLesson();
    closeMolecularWorkspace();
    setActiveLearningSession(null);
    setSelectedComponentId(null);
    changeSpatialMode('INSPECTION');
  }

  function openQuarkDestination(match: NavigationMatch) {
    setNavigationChoices([]);
    if (match.id === 'home' && match.kind === 'view') {
      navigateQuark('home');
    } else if (match.kind === 'model') {
      resetQuarkLayers();
      setCurrentView('home');
      handleOpenLessonModel(match.id);
      setNavigationReceipt({ model: match.id, text: `Selected ${match.label} for inspection.` });
    } else if (match.kind === 'molecule') {
      resetQuarkLayers();
      setCurrentView('home');
      void openChemistryStructure(match.label).then(result => {
        if (result.mode === 'CANCELLED') return;
        const surface = result.mode === 'GUIDED' ? 'guided visualization' : 'molecular workspace';
        setNavigationReceipt({ text: result.opened
          ? `${match.label} is open in the ${surface}.`
          : `I couldn’t open ${match.label}. ${result.message ?? ''}`.trim() });
      });
    } else {
      setShowInnovationLab(false);
      setShowModelEditor(false);
      closeLesson();
      setActiveLearningSession(null);
      if (chemistryNotice?.status === 'RESOLVING') dismissChemistryNotice();
      setCurrentView(match.id);
      setNavigationReceipt({ view: match.id, text: `${match.label} is open.` });
    }
  }

  function closeQuarkTool() {
    if (currentView === 'home') return;
    restoringDestination.current = true;
    setCurrentView('home');
  }

  function navigateQuark(command: 'back' | 'close' | 'home') {
    setNavigationChoices([]);
    if (command === 'home') {
      resetQuarkLayers();
      setCurrentSpatialObject(null);
      setCurrentView('home');
      setNavigationReceipt({ view: 'home', text: 'Workstation home is open.' });
      return;
    }
    if (showModelEditor) {
      setShowModelEditor(false);
      setNavigationReceipt({ text: 'Model editor closed.' });
    } else if (showInnovationLab) {
      setShowInnovationLab(false);
      setNavigationReceipt({ text: 'Innovation workshop closed.' });
    } else if (currentView === 'home' && inspectingLessonModel && command === 'back') {
      setInspectingLessonModel(false);
      setNavigationReceipt({ text: 'Back to the lesson.' });
    } else if (currentView === 'home' && showLessonRunner) {
      closeLesson();
      setNavigationReceipt({ text: 'Lesson closed.' });
    } else if (currentView === 'home' && activeLearningSession) {
      setActiveLearningSession(null);
      setNavigationReceipt({ text: 'Lesson closed.' });
    } else if (currentView === 'home' && (sessionMolecule.isSessionActive || chemistryNotice)) {
      closeMolecularWorkspace();
      setNavigationReceipt({ text: 'Molecular workspace closed.' });
    } else {
      let previous = command === 'back' ? navigationHistory.current.pop() : undefined;
      while (previous?.view === currentView && sameModel(previous.model, currentSpatialObject)) {
        previous = navigationHistory.current.pop();
      }
      if (previous) {
        restoringDestination.current = true;
        setCurrentView(previous.view);
        setCurrentSpatialObject(previous.model);
        changeSpatialMode('INSPECTION');
        setNavigationReceipt({
          view: previous.model && previous.view === 'home' ? undefined : previous.view,
          text: previous.model && previous.view === 'home' ? 'Back to the previous model.' : 'Back to the previous destination.',
        });
      } else if (currentView !== 'home') {
        closeQuarkTool();
        setNavigationReceipt({ closedView: currentView, text: 'Tool closed.' });
      } else if (currentSpatialObject) {
        setCurrentSpatialObject(null);
        changeSpatialMode('INSPECTION');
        setNavigationReceipt({ view: 'home', text: 'Model closed.' });
      } else {
        setNavigationReceipt({ text: 'You’re already at Workstation home.' });
      }
    }
  }

  const [guideStep, setGuideStep] = useState(-1);
  useEffect(() => { setGuideStep(-1); }, [currentSpatialObject]);

  function exploreModel(text: string): string | null {
    const id = typeof currentSpatialObject === 'string' ? currentSpatialObject : '';
    const model = SPATIAL_LIBRARY[id];
    const question = readQuarkQuestion(text).answerOnly;
    const command = text.toLowerCase().trim().replace(/[.!?]+$/, '')
      .replace(/^(?:(?:can|could|would|will) you )?(?:please )?/, '').replace(/,? please$/, '');
    if (!question && /^(?:show|hide) (?:all )?labels$/.test(command)) {
      if (!model?.components.length) return 'Part labels are unavailable here.';
      setShowLabels(command.startsWith('show'));
      return command.startsWith('show') ? 'Showing assembly labels.' : 'Assembly labels hidden.';
    }
    if (question && /four[- ]stroke|otto cycle/i.test(text) && !/compare|calculate|firing interval/i.test(text)) {
      return 'Intake draws in the charge as the piston descends. Compression squeezes it on the way up. Expansion after ignition drives the power stroke down. Exhaust pushes the gases out as the piston rises. Two crank revolutions complete one cycle. Open a V8 or V12 and say “walk me through the four-stroke cycle” for illustrative motion.';
    }
    const answer = modelAnswer(text, id);
    if (answer) return answer;
    if (/^(?:how (?:can|do) i |help me )(?:inspect|examine) (?:the )?crankshaft/.test(command)) {
      return 'Open a V8 or V12 in Engineering. Say “isolate crankshaft” to inspect it, then “show all parts” to see where it connects.';
    }
    if (/^how (?:can|do) i (?:open|start|run) an experiment/.test(command)) return 'Say “open Innovation Lab” to start an experiment, or “open Demonstrations” for a guided example.';
    if (/^how (?:can|do) i compare/.test(command)) return 'Say “open Compare” to place assemblies side by side, or “compare V8 and V12” for a catalog comparison.';
    const tour = !question && componentTour(command, id, guideStep);
    if (tour) {
      if (tour.partId && tour.step !== undefined) {
        setGuideStep(tour.step);
        setSelectedComponentId(tour.partId);
        setHighlightedComponentId(tour.partId);
        setIsolatedComponentId(null);
        setHiddenComponentIds(previous => previous.filter(item => item !== tour.partId));
      }
      return tour.reply;
    }
    const engine = engineGuide(text, id, guideStep);
    if (engine) {
      if (question && (engine.playing !== undefined || engine.angle !== undefined || engine.rpm !== undefined || engine.speed !== undefined || engine.step !== undefined)) return null;
      if (id === 'v8_engine' || id === 'v12_engine') {
        if (engine.rpm !== undefined) (isV8Active ? setV8Rpm : setV12Rpm)(engine.rpm);
        if (engine.playing !== undefined) (isV8Active ? setIsV8KinematicPlaying : setIsKinematicPlaying)(engine.playing);
        if (engine.speed !== undefined) (isV8Active ? setV8KinematicSpeed : setKinematicSpeed)(engine.speed);
        if (engine.angle !== undefined) (isV8Active ? handleScrubV8Angle : handleScrubAngle)(engine.angle);
        if (engine.step !== undefined) setGuideStep(engine.step);
        if (!question && engine.partId && model?.components.some(part => part.id === engine.partId)) {
          setFocusedCylinder(1);
          setBlueprintEnabled(false);
          setXrayEnabled(true);
          setSelectedComponentId(engine.partId);
          setHighlightedComponentId(engine.partId);
          setIsolatedComponentId(null);
          setHiddenComponentIds(previous => previous.filter(part => part !== engine.partId));
        }
      }
      return engine.reply;
    }
    if (!question) {
      const view = command.replace(/^(?:show (?:me )?|enable |switch to |use |enter |set )?(?:the )?/, '');
      const caps = model?.capabilities;
      if (/^(?:explode|explode the model|explode model|exploded view|disassemble|spread out)$/.test(view)) {
        if (!caps?.explode) return 'Exploded view is unavailable here. Choose a supported assembly in Engineering.';
        changeSpatialMode('EXPLODED');
        setExplodedFactor(1);
        return 'Exploded view enabled. The separation distances are illustrative.';
      }
      if (/^(?:assemble|reassemble|assembled view|inspection(?: mode| view)?|normal view|collapse view|put it back together)$/.test(view)) {
        if (!model || caps?.inspect === false) return 'Select an inspectable assembly in Engineering first.';
        changeSpatialMode('INSPECTION');
        setXrayEnabled(false);
        setBlueprintEnabled(false);
        return 'Inspection view with the assembly together.';
      }
      const style = /^(?:(disable|hide|turn off) )?(x-?ray|glass|blueprint|section)(?: view| mode)?$/.exec(view);
      if (style) {
        const blueprint = style[2] === 'blueprint' || style[2] === 'section';
        if (!(blueprint ? caps?.blueprint : caps?.transparency)) return 'This model doesn’t support that view.';
        if (!style[1]) (blueprint ? setXrayEnabled : setBlueprintEnabled)(false);
        (blueprint ? setBlueprintEnabled : setXrayEnabled)(!style[1]);
        return style[2] + (style[1] ? ' disabled.' : ' enabled.');
      }
      const camera = /^(?:(?:set )?camera(?: preset)?(?: to)? (.+)|(.+) (?:camera|view|camera preset))$/.exec(view);
      if (camera && !/^(?:show|hide) all/.test(command)) {
        const presets = id === 'v8_engine' ? V8_CAMERA_PRESETS : id === 'v12_engine' ? V12_CAMERA_PRESETS : [];
        const name = camera[1] || camera[2];
        const preset = presets.find(item => [item.id, item.name, item.name.split(' ')[0]].some(alias => alias.toLowerCase() === name));
        if (!preset) return presets.length ? 'Available cameras include ' + presets.map(item => item.name).join(', ') + '.' : 'This model has no supported camera presets.';
        handleApplyCameraPreset(preset);
        return 'Camera set to ' + preset.name + '.';
      }
      if (/^(?:open|load|show|display|render) (?:me )?(?:the |a |an )?(?:v\d+|.+ engine|.+ (?:3d )?model)$/.test(command) && !/molecular|structure/.test(command)) {
        return 'I couldn’t find that model. Try “find engines” or browse Engineering.';
      }
    }
    if (!question && /^(?:show all parts|clear isolation|unisolate)$/.test(command) && model) {
      setIsolatedComponentId(null);
      setHiddenComponentIds([]);
      return 'All parts restored.';
    }
    const part = partGuide(command, id, selectedComponentId);
    if (!part) return !question && /^(?:select|highlight|isolate|label|focus on) /.test(command) && !model
      ? 'Select a supported assembly first.' : null;
    if (!part.action) return part.reply;
    if (question) return null;
    const target = part.partId;
    if (part.action === 'restoreAll') {
      setHiddenComponentIds([]);
      setIsolatedComponentId(null);
    } else if (target) {
      if (part.action === 'focus') {
        let focused = false;
        const confirm = () => { focused = true; };
        window.addEventListener('advis-focus-world-point', confirm);
        window.dispatchEvent(new CustomEvent('advis-focus-component', { detail: { componentId: target } }));
        window.removeEventListener('advis-focus-world-point', confirm);
        if (!focused) return 'I couldn’t locate that part in the rendered assembly.';
      }
      if (part.action === 'hide') {
        setHiddenComponentIds(previous => [...new Set([...previous, target])]);
        if (selectedComponentId === target) setSelectedComponentId(null);
        if (isolatedComponentId === target) setIsolatedComponentId(null);
        setHighlightedComponentId(null);
      } else {
        setHiddenComponentIds(previous => previous.filter(item => item !== target));
        if (part.action === 'isolate') setIsolatedComponentId(target);
        else if (isolatedComponentId !== target || part.action === 'restore') setIsolatedComponentId(null);
        if (part.action === 'label') setShowLabels(true);
        if (part.action !== 'restore') {
          setSelectedComponentId(target);
          setHighlightedComponentId(target);
        }
      }
    }
    return part.reply;
  }

  const tutor = useTutorGuide(currentSpatialObject, currentView);
  const [pendingReset, setPendingReset] = useState<string | null>(null);
  const [pendingBuild, setPendingBuild] = useState<string | null>(null);
  useEffect(() => {
    setPendingBuild(null);
    setPendingReset(null);
  }, [currentSpatialObject, currentView, sessionMolecule.molecule]);
  const handleSendMessage = async (text: string, file?: {name: string, content: string, isImage?: boolean, mimeType?: string, raw?: File} | null) => {
    if ((!text.trim() && !file) || systemState === 'THINKING' || systemState === 'SEARCHING' || systemState === 'ANALYZING') return;
    
    const orbCommand = text.toLowerCase().trim();
    dashboard.suggest('')
    if (dashboardVisible && !file) {
      const name = orbCommand.match(/^(?:open|show(?: me)?|go to) (?:the )?(.+?)[.!?]?$/)?.[1];
      const orb = orbs.find(item => item.label.toLowerCase() === name?.replace(/ orb$/, ''));
      if (orb || name === 'dashboard' || /^back to (?:the )?core[.!?]?$/.test(orbCommand)) {
        setFocusedOrb(orb?.id ?? null);
        setSystemState('ONLINE');
        return;
      }
    }
    if (dashboardVisible && !file && !dashboard.motion.hover && !dashboard.motion.keyboard && !dashboard.motion.entrance) {
      dashboard.suggest(orbCommand)
    }
    const command = text.trim().toLowerCase().replace(/[.!?]+$/, '');
    function respond(content: string, source?: string, kind?: ChatMessage['kind']) {
      cancelSpeech(false);
      setMessages(prev => [...prev, {role:'user', content: file ? [text, file.name].filter(Boolean).join(' · ') : text, timestamp:Date.now()},
        {role:'assistant', content, source, kind, timestamp:Date.now()}]);
      setSystemState('ONLINE');
    }
    if (pendingReset) setPendingReset(null);
    if (!file && /^(confirm|cancel) reset$/.test(command)) {
      if (!pendingReset) return respond('No reset is pending.', undefined, 'status');
      if (command === 'cancel reset') return respond('Cancelled. Nothing was reset.', undefined, 'status');
      if (pendingReset === 'reset workspace') {
        navigateQuark('home');
        return;
      }
      if (pendingReset === 'reset model edits') {
        text = pendingReset;
      } else {
        requireBiometric(handleCleanSlate);
        return;
      }
    } else if (!file && /^(clear chat|clear history|clear console|reset workspace|reset model edits)$/.test(command)) {
      setPendingBuild(null);
      if (command === 'reset model edits' && !editableModel) return respond('Open an editable generated model first.');
      setPendingReset(command);
      return respond(command === 'reset model edits' ? 'Reset all edits on this model? Use “undo model edit” to reverse it.'
        : command === 'reset workspace' ? 'Close active tools and the model and return home? Unsaved tool state may be lost.'
        : 'Clear the conversation on this device? This cannot be undone.', undefined, 'review');
    }
    const confirmed = !file && command === 'confirm build';
    if (confirmed || (!file && command === 'cancel build')) {
      if (!pendingBuild) return respond('There is no pending build.', undefined, 'status');
      setPendingBuild(null);
      if (!confirmed) return respond('Build cancelled. No geometry was generated.', undefined, 'status');
      text = pendingBuild;
    } else if (pendingBuild) setPendingBuild(null);

    const tutoring = tutor.ask(text, file);
    if (tutoring) {
      if (tutoring.study && currentView !== 'study') openQuarkDestination({id:'study', kind:'view', label:'Study to Visual', description:''});
      return respond(tutoring.reply, tutoring.source);
    }
    const navigation = !file ? resolveNavigationIntent(text) : null;
    if (!file && navigation?.kind === 'none') {
      if (command === 'undo molecule edit' || command === 'undo builder edit') {
        return respond(sessionMolecule.undoEdit() ? 'Restored the previous molecular graph.' : 'There is no earlier molecule edit in this session.', 'Molecular Builder history', 'status');
      }
      if (navigationReceipt?.view && !destinationReady(navigationReceipt.view)) {
        return respond('The tool is still loading. Ask again once its controls appear.', undefined, 'status');
      }
      const bench = askBench(text);
      if (bench) return respond(bench, 'Active bench or robot playback');
      if (showInnovationLab || currentView === 'innovation-lab' || currentView === 'cad-lab') {
        const experiment = askExperiment(text);
        if (experiment) return respond(experiment, 'Experiment workspace');
      }
      const cad = cadGuide(text, importedCadContext, currentView);
      if (cad) return respond(cad, importedCadContext ? 'CAD Reference Lab · current import' : 'CAD Reference Lab', /^(Selecting|Isolating|Restoring|Leaving|Pick )/.test(cad) ? 'status' : undefined);
      if (editRecord && /\b(inferred|supplied|assumptions|where did .*dimensions|how was .*built)\b/i.test(text)) {
        return respond(designEvidence(editRecord.plan), editRecord.plan.explanation.dataSource);
      }
      if (editableModel && /^(?:how (?:do|can) i (?:edit|resize|paint|recolor)|edit help|help me edit)/.test(command)) {
        return respond('Open the model editor or select a part and say “paint selected part blue”. For dimensions try “set model height to 25 cm” on a physical model. Say “undo model edit” or “redo model edit”. Changes last for this session.', 'Generated model editor');
      }
    }
    if (!file && (!navigation || navigation.kind === 'none' || (navigation.kind === 'match' && navigation.match.kind === 'molecule'))) {
      const chemistry = chemGuide(text, sessionMolecule);
      if (chemistry) {
        if (!chemistry.open) return respond(chemistry.reply, chemistry.source, chemistry.status ? 'status' : undefined);
        resetQuarkLayers();
        setCurrentView('home');
        setSystemState('THINKING');
        const result = await openChemistryStructure(chemistry.open);
        if (result.mode === 'CANCELLED') { setSystemState('ONLINE'); return; }
        if (!result.opened) return respond(result.message || 'Structure unavailable.', undefined, 'status');
        if (result.mode === 'GUIDED') return respond('Showing a guided teaching visualization. Verified 3D coordinates were unavailable.', 'Local chemistry lesson', 'status');
        return respond(chemistry.reply, [chemistry.source, sessionMolecule.coordinateSource.current].filter(Boolean).join(' · '));
      }
    }
    if (navigation && navigation.kind !== 'none') {
      cancelSpeech(false);
      setMessages(previous => [...previous, { role: 'user', content: text, timestamp: Date.now() }]);
      if (navigation.kind === 'match') openQuarkDestination(navigation.match);
      else if (navigation.kind === 'control') navigateQuark(navigation.command);
      else {
        setNavigationChoices(navigation.choices);
        setNavigationReceipt({ text: navigation.choices.length
          ? 'Choose a match from the Workstation catalog.'
          : 'I couldn’t find a matching model or tool in the Workstation catalog.' });
      }
      setSystemState('ONLINE');
      return;
    }

    const exploration = !file && !importedCadContext ? exploreModel(text) : null;
    if (exploration) {
      cancelSpeech(false);
      setMessages(previous => [...previous, { role: 'user', content: text, timestamp: Date.now() },
        { role: 'assistant', kind:readQuarkQuestion(text).answerOnly ? undefined : 'status', content: exploration, timestamp: Date.now() }]);
      setSystemState('ONLINE');
      return;
    }
    const lowerText = text.toLowerCase().trim();
    const answerOnly = Boolean(file) || readQuarkQuestion(text).answerOnly;
    if (!answerOnly && /^(?:please\s+)?open engineering mode[.!?]*$/.test(lowerText)) {
      setIsEngineeringMode(true);
      setSystemState('ONLINE');
      setMessages(prev => [
        ...prev,
        { role: 'user', content: text, timestamp: Date.now() },
        { role: 'assistant', content: 'Engineering Mode activated. Spatial telemetry and diagnostics HUD online.', timestamp: Date.now() }
      ]);
      return;
    }
    
    cancelSpeech(false);
    
    let displayMessage = text;
    if (file && !file.isImage) {
      displayMessage += `\n\n[Attached File: ${file.name}]\n${file.content}`;
    }

    const newMessage: ChatMessage = { role: 'user', content: displayMessage, timestamp: Date.now() };
    if (file && file.isImage) {
      newMessage.image = { content: file.content, mimeType: file.mimeType || 'image/jpeg' };
    }

    setMessages(prev => [...prev, newMessage]);
    
    const isTimeSensitive = displayMessage.toLowerCase().match(/(weather|news|time|stock|score|latest|current|today)/);
    if (newMessage.image) {
      setSystemState('ANALYZING');
    } else if (isTimeSensitive) {
      setSystemState('SEARCHING');
    } else {
      setSystemState('THINKING');
    }
    
    const deviceId = safeGetStorage('advis_device_id', 'default');
    const lowerCmd = displayMessage.toLowerCase().trim();
    if (!answerOnly) {
      if (!file && editableModel) {
        try {
          if (/^(?:open|show) (?:the )?model editor[.!?]*$/i.test(text.trim())) {
            setShowModelEditor(true); setSystemState('ONLINE');
            setMessages(prev => [...prev, {role:'assistant', content:'Model editor opened. Select a part or the entire model.', timestamp:Date.now()}]); return;
          }
          const action = parseModelEditCommand(text, editableModel, activeEditHistory.present, selectedComponentId);
          if (action) {
            if ((action.type === 'undo' && !activeEditHistory.past.length) || (action.type === 'redo' && !activeEditHistory.future.length)) {
              setMessages(prev => [...prev, {role:'assistant', kind:'status', content:'No model edit to ' + action.type + '.', timestamp:Date.now()}]);
              setSystemState('ONLINE');
              return;
            }
            editGeneratedModel(action); setSystemState('ONLINE');
            setMessages(prev => [...prev, {role:'assistant', kind:'status', content:action.type === 'undo' ? 'Edit undone. Say “redo model edit” to restore it.' : 'Model edited. Say “undo model edit” to reverse it.', timestamp:Date.now()}]); return;
          }
        } catch (error) {
          setSystemState('ONLINE');
          setMessages(prev => [...prev,{role:'assistant',content:error instanceof Error ? error.message : 'Model edit rejected.',timestamp:Date.now()}]); return;
        }
      }
      const headphoneTarget = hasHeadphoneTarget(text);
      const namedAudioRequest = !file && /\bjbl[\s-]+500[\s-]+pro\b/i.test(text) &&
        /\b(show|open|display|model|build|create|generate|render|visuali[sz]e)\b/i.test(text);

      if (namedAudioRequest && !headphoneTarget) {
        setSystemState('ONLINE');
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: 'Which JBL product do you mean? If you mean headphones, say “show me JBL 500 Pro headphones” to open an illustrative over-ear assembly. For the exact product, import its reference model in CAD Reference Lab.',
          timestamp: Date.now()
        }]);
        return;
      }
      const specCommand = !file && isAssemblySpecCommand(text);
      const modelTarget = !file && getModelRequestTarget(text);
      const designCommand = !file && isLocalDesignRequest(text);
      const localAssemblyRequest = !file && (specCommand || designCommand || !!modelTarget || headphoneTarget || hasTharRoxxTarget(text)) && ModelBuilder.isAutonomousQuery(text);

      // Voice control is explicit: only a wake-word session can reach this command path.
      if (lowerCmd === 'turn microphone off' || lowerCmd === 'turn mic off' || lowerCmd === 'disable microphone' || lowerCmd === 'disable mic') {
        setMicEnabled(false);
        setSystemState('ONLINE');
        setMessages(prev => [...prev, { role: 'assistant', content: 'Wake Word listening disabled. The microphone is off.', timestamp: Date.now() }]);
        return;
      }

      // Explicit molecule requests use the same validated local/PubChem resolver
      // regardless of the compound name or whether ADVIS already knows a lesson for it.
      if (!file && !specCommand && !designCommand && !headphoneTarget && !hasTharRoxxTarget(text)) {
        const knownModelCompound = modelTarget && resolveChemicalEntity(modelTarget, true);
        const chemistryTarget = knownModelCompound ? knownModelCompound.name : extractChemistryDisplayTarget(
          displayMessage,
          candidate => Boolean(resolveChemicalEntity(candidate, true))
        );
        if (chemistryTarget) {
          const knownEntity = resolveChemicalEntity(chemistryTarget, true);
          const structureQuery = knownEntity?.name || chemistryTarget;
          const result = await openChemistryStructure(structureQuery);
          if (result.mode === 'CANCELLED') {
            setSystemState('ONLINE');
            return;
          }
          const responseText = result.mode === 'MOLECULAR'
            ? `Loaded ${knownEntity?.name || chemistryTarget} in the interactive chemistry workspace.`
            : result.mode === 'GUIDED'
              ? `A validated 3D conformer was unavailable, so I opened the guided teaching view for ${knownEntity?.name || chemistryTarget}.`
              : `I couldn't load ${knownEntity?.name || chemistryTarget}. ${result.message || 'The chemistry resolver did not return a supported structure.'}`;
          setSpeechCaption(responseText);
          setSystemState('ONLINE');
          setMessages(prev => [...prev, { role: 'assistant', content: responseText, timestamp: Date.now() }]);
          return;
        }
      }

      const runLocalModelCommand = async () => {
        const activeObjStr = typeof currentSpatialObject === 'string' ? currentSpatialObject : (Array.isArray(currentSpatialObject) ? currentSpatialObject[0] : null);
        try {
          const isMutation = !specCommand && !designCommand && !modelTarget && ModelBuilder.isMutationQuery(displayMessage);

          if (!confirmed && !isMutation) {
            const preview = reviewConstruction(displayMessage);
            if (preview) {
              setPendingBuild(displayMessage);
              setMessages(prev => [...prev, {role:'assistant', kind:'review', content:preview + ' Confirm to generate this assembly and replace the current view, or cancel.', source:'Local model planner', timestamp:Date.now()}]);
              setSystemState('ONLINE');
              return;
            }
          }
          const buildRes = await ModelBuilder.constructFromQuery(displayMessage, {
            activeObjectId: activeObjStr,
            selectedComponentId: selectedComponentId
          });

          if (!isMutation) {
            closeMolecularWorkspace();
            setActiveLearningSession(null);
            setCurrentSpatialObject(buildRes.spatialObject.id);
            setSelectedComponentId(null);
            setIsolatedComponentId(null);
            setHoveredComponentId(null);
            changeSpatialMode('INSPECTION');
          } else {
            setCurrentSpatialObject(buildRes.spatialObject.id);
          }

          pushRecentAction(isMutation ? 'AUTONOMOUS_MODEL_MUTATE' : 'AUTONOMOUS_MODEL_CONSTRUCT', buildRes.spatialObject.id, buildRes.plan.displayName);

          setSystemState('ONLINE');
          setMessages(prev => [
            ...prev,
            {
              role: 'assistant',
              content: buildRes.userExplanation + (isMutation ? '' : ' ' + designEvidence(buildRes.plan) + ' Say “go back” for the previous view.'),
              source: buildRes.plan.explanation.dataSource,
              timestamp: Date.now()
            }
          ]);

          if (!localAssemblyRequest) showAnswerCaption(buildRes.userExplanation);
          return;
        } catch (err: any) {
          const reply = err instanceof Error ? err.message : 'The local assembly could not be opened.';
          setSpeechCaption(reply);
          setSystemState('ONLINE');
          setMessages(prev => [...prev, { role: 'assistant', content: reply, timestamp: Date.now() }]);
          return;
        }
      };

      if (specCommand || designCommand) {
        await runLocalModelCommand();
        return;
      }

      const localAssembly = !file && typeof currentSpatialObject === 'string'
        ? ModelRegistry.getSpatialObject(currentSpatialObject)
        : null;
      const localPartCommand = localAssembly && /^(select|isolate) (?:the )?(.+?)[.!?]*$/i.exec(text.trim());
      const restoreLocalParts = localAssembly && /^(?:show all parts|clear isolation|unisolate)[.!?]*$/i.test(text.trim());
      if (localPartCommand || restoreLocalParts) {
        let reply = 'All assembly parts are visible.';
        if (localPartCommand && localAssembly) {
          const [, action, query] = localPartCommand;
          const key = query.toLowerCase().trim();
          const matches = localAssembly.components.filter(part => part.name.toLowerCase().includes(key));
          if (matches.length === 1) {
            const [part] = matches;
            setSelectedComponentId(part.id);
            setIsolatedComponentId(action.toLowerCase() === 'isolate' ? part.id : null);
            reply = action.toLowerCase() === 'isolate' ? `Isolated ${part.name}.` : `Selected ${part.name}.`;
          } else {
            reply = matches.length
              ? `Which part? ${matches.map(part => part.name).join(', ')}.`
              : 'No matching part on this assembly. Use the part’s label or choose it in the workspace.';
          }
        } else {
          setIsolatedComponentId(null);
        }
        setSystemState('ONLINE');
        setMessages(prev => [...prev, { role: 'assistant', content: reply, timestamp: Date.now() }]);
        return;
      }

      // Direct local controls remain available while any spatial model is open.
      const hasActiveModel = !!currentSpatialObject || !!activeLearningSession || sessionMolecule.isSessionActive;
      if (hasActiveModel && /\b(exploded?\s+view|explode\s+(?:the\s+)?model|disassemble|spread\s+out)\b/i.test(lowerCmd)) {
        setIsExploded(true);
        setExplodedFactor(1);
        setIsPresentationMode(false);
        setSpatialMode('EXPLODED');
        setSystemState('ONLINE');
        setMessages(prev => [...prev, { role: 'assistant', content: 'Exploded view enabled. Model components are spread into their assembly positions.', timestamp: Date.now() }]);
        return;
      }
      if (hasActiveModel && /\b(assemble|reassemble|normal\s+view|collapse\s+view|put\s+(?:it\s+)?back\s+together)\b/i.test(lowerCmd)) {
        setIsExploded(false);
        setExplodedFactor(0);
        setIsPresentationMode(false);
        setSpatialMode('INSPECTION');
        setSystemState('ONLINE');
        setMessages(prev => [...prev, { role: 'assistant', content: 'Model reassembled into its normal inspection view.', timestamp: Date.now() }]);
        return;
      }
      if (hasActiveModel && /\b(show\s+)?(x.?ray|glass)\s+view\b/i.test(lowerCmd)) {
        setXrayEnabled(true);
        setBlueprintEnabled(false);
        setSystemState('ONLINE');
        setMessages(prev => [...prev, { role: 'assistant', content: 'X-ray view enabled.', timestamp: Date.now() }]);
        return;
      }
      if (hasActiveModel && /\b(blueprint|technical drawing)\s+view\b/i.test(lowerCmd)) {
        setBlueprintEnabled(true);
        setXrayEnabled(false);
        setSystemState('ONLINE');
        setMessages(prev => [...prev, { role: 'assistant', content: 'Blueprint view enabled.', timestamp: Date.now() }]);
        return;
      }

      // Direct molecular-structure intent: bypass the finite lesson catalog and resolve
      // the requested compound through the molecular structure pipeline.
      if (!file && !localAssemblyRequest) {
        const structureMatch =
          /(?:show|see|display|render|build|create|make|visuali[sz]e|load|open)\s+(?:me\s+)?(?:(?:the|a|an)\s+)?(?:(?:3d|molecular|chemical)\s+)*(?:structure|molecule|model)\s+(?:of\s+)?(.+?)[?.!]*$/i.exec(text.trim()) ||
          /(?:show|see|display|render|build|create|make|visuali[sz]e)\s+(?:me\s+)?(.+?)\s+(?:molecule|structure|molecular model)[?.!]*$/i.exec(text.trim());
        if (structureMatch && structureMatch[1]) {
          const requestedCompound = structureMatch[1].trim().replace(/[?.!]+$/, '');
          const result = await openChemistryStructure(requestedCompound);
          if (result.mode === 'CANCELLED') {
            setSystemState('ONLINE');
            return;
          }
          setSystemState('ONLINE');
          setMessages(prev => [...prev, {
            role: 'assistant',
            content: result.mode === 'MOLECULAR'
              ? `Loaded the molecular structure for ${requestedCompound} in the interactive chemistry workstation.`
              : result.mode === 'GUIDED'
                ? `Opened the guided chemistry structure view for ${requestedCompound}. The lesson database supplied the available educational model.`
                : `I couldn't load a supported 3D structure for ${requestedCompound}. Check the Molecular Builder notice for the exact reason; a precise compound name, SMILES string, or structure identifier may be needed.`,
            timestamp: Date.now()
          }]);
          return;
        }
      }

      // A model name alone can occur in a question; require an explicit display request.
      const requestsEngineDisplay = /^(?:please\s+)?(?:show|open|load|display|render|visuali[sz]e|bring up)\b/i.test(lowerCmd)
        && !/^(?:please\s+)?(?:show|open|load|display|render|visuali[sz]e|bring up)\s+(?:me\s+)?(?:how|what|why|when|where|whether)\b/i.test(lowerCmd);
      if (!hasActiveModel && requestsEngineDisplay && /\b(v12|twelve[- ]cylinder)\b/i.test(lowerCmd) && /\b(engine|model)\b/i.test(lowerCmd)) {
        closeMolecularWorkspace();
        setActiveLearningSession(null);
        setCurrentSpatialObject('v12_engine');
        setSelectedComponentId(null);
        setIsExploded(false);
        setExplodedFactor(0);
        setSpatialMode('INSPECTION');
        setSystemState('ONLINE');
        setMessages(prev => [...prev, { role: 'assistant', content: 'V12 engine model loaded. You can ask for exploded view, X-ray view, blueprint view, or component isolation.', timestamp: Date.now() }]);
        return;
      }

      // 0. Direct Scientific Model Launch Intent
      if (requestsEngineDisplay && (lowerCmd.includes('four stroke') || lowerCmd.includes('4 stroke') || lowerCmd.includes('4-stroke') || lowerCmd.includes('otto cycle') || (lowerCmd.includes('piston engine') && !lowerCmd.includes('v12')))) {
        setCurrentSpatialObject('v8_engine_scientific');
        useScientificStore.getState().setActiveModel('four_stroke_engine_v1');
        setSystemState('ONLINE');
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: 'Loaded Four-Stroke Kinematic & Thermodynamic Engine. Kinematic crankshaft linkage, reciprocating piston, double-overhead valvetrain, and synchronized P-V indicator diagram online.',
          timestamp: Date.now()
        }]);
        return;
      }

      if (requestsEngineDisplay && (lowerCmd.includes('human anatomy') || lowerCmd.includes('cardiovascular') || lowerCmd.includes('human heart') || lowerCmd.includes('respiratory atlas'))) {
        setCurrentSpatialObject('human_anatomy_scientific');
        useScientificStore.getState().setActiveModel('human_cardiovascular_atlas');
        setSystemState('ONLINE');
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: 'Loaded Human Cardiovascular & Respiratory Atlas. Ventricular myocardium, systemic aortic trunk, trachea, and pulmonic gas exchange lobes initialized.',
          timestamp: Date.now()
        }]);
        return;
      }

      // 0b. Scientific Action Router Execution for Active Scientific Model
      const rpmMatch = /^(?:please\s+)?(?:set|change|adjust)\s+(?:the\s+)?(?:engine|rpm|engine speed)\s+to\s+(\d{1,3}(?:,\d{3})+|\d+)\s*(?:rpm)?[.!?]*$/i.exec(lowerCmd);
      if (rpmMatch && (isV8Active || isV12Active)) {
        const rpmVal = Math.max(600, Math.min(isV8Active ? 7000 : 8500, Number(rpmMatch[1].replace(/,/g, ''))));
        if (isV8Active) setV8Rpm(rpmVal);
        else setV12Rpm(rpmVal);
        setSystemState('ONLINE');
        setMessages(prev => [...prev, { role: 'assistant', content: `Engine rotational velocity adjusted to ${rpmVal} RPM.`, timestamp: Date.now() }]);
        return;
      }
      const scientificStore = useScientificStore.getState();
      let curSciModel = scientificStore.activeModel;
      if (!curSciModel) {
        if (currentSpatialObject === 'v8_engine_scientific' || currentSpatialObject === 'v8_engine') {
          scientificStore.setActiveModel('four_stroke_engine_v1');
          curSciModel = scientificStore.activeModel;
        } else if (currentSpatialObject === 'human_anatomy_scientific') {
          scientificStore.setActiveModel('human_cardiovascular_atlas');
          curSciModel = scientificStore.activeModel;
        }
      }

      if (curSciModel && scientificStore.simulation && scientificStore.graph) {
        const router = new ScientificActionRouter(
          curSciModel,
          scientificStore.simulation,
          scientificStore.graph,
          {
            onSelectComponent: (id) => setSelectedComponentId(id),
            onIsolateSubsystem: (subId) => scientificStore.setIsolatedSubsystemId(subId),
            onSetExplosion: (factor) => {
              setIsExploded(factor > 0.1);
              setExplodedFactor(factor);
              scientificStore.setExplosionFactor(factor);
            }
          }
        );

        const parsedAction = router.parseNaturalLanguage(lowerCmd);
        if (parsedAction) {
          const res = router.executeAction(parsedAction);
          if (res.success) {
            if (parsedAction.type === 'SET_PARAMETER' && parsedAction.parameter === 'rpm' && parsedAction.value) {
            if (isV8Active) setV8Rpm(Math.max(600, Math.min(7000, parsedAction.value)));
            else if (isV12Active) setV12Rpm(Math.max(600, Math.min(8500, parsedAction.value)));
            } else if (parsedAction.type === 'START_SIMULATION') {
              setIsKinematicPlaying(true);
            } else if (parsedAction.type === 'PAUSE_SIMULATION') {
              setIsKinematicPlaying(false);
            }
            setSystemState('ONLINE');
            setMessages(prev => [...prev, { role: 'assistant', content: res.feedback, timestamp: Date.now() }]);
            return;
          }
        }
      }

      // Direct CAD & Kinematic Command Intercepts
      if (lowerCmd.includes('play the engine') || lowerCmd.includes('play engine') || lowerCmd.includes('start engine') || lowerCmd.includes('run engine')) {
        setIsKinematicPlaying(true);
        setSystemState('ONLINE');
        setMessages(prev => [...prev, { role: 'assistant', content: `Kinematic simulation active. Engine operating at ${v12Rpm} RPM.`, timestamp: Date.now() }]);
        return;
      }
      if (lowerCmd.includes('pause the engine') || lowerCmd.includes('pause engine') || lowerCmd.includes('stop engine')) {
        setIsKinematicPlaying(false);
        setSystemState('ONLINE');
        setMessages(prev => [...prev, { role: 'assistant', content: 'Kinematic simulation paused.', timestamp: Date.now() }]);
        return;
      }
      if (lowerCmd.includes('select the crankshaft') || lowerCmd.includes('select crankshaft')) {
        setSelectedComponentId('v12_crankshaft');
        setSystemState('ONLINE');
        setMessages(prev => [...prev, { role: 'assistant', content: 'Selected crankshaft component.', timestamp: Date.now() }]);
        return;
      }
      if (lowerCmd.includes('magnify it') || lowerCmd === 'magnify' || lowerCmd.includes('focus component')) {
        setIsMagnifierFocused(true);
        setSystemState('ONLINE');
        setMessages(prev => [...prev, { role: 'assistant', content: 'Magnifier Mode active. Camera locked onto target component.', timestamp: Date.now() }]);
        return;
      }
      if (lowerCmd.includes('exit magnify') || lowerCmd.includes('unmagnify') || lowerCmd.includes('close magnify')) {
        setIsMagnifierFocused(false);
        setSystemState('ONLINE');
        setMessages(prev => [...prev, { role: 'assistant', content: 'Exited Magnifier Mode.', timestamp: Date.now() }]);
        return;
      }

      // Existing local generation and mutation commands.
      const activeObjStr = typeof currentSpatialObject === 'string' ? currentSpatialObject : (Array.isArray(currentSpatialObject) ? currentSpatialObject[0] : null);
      if (!file && ModelBuilder.isAutonomousQuery(displayMessage, activeObjStr)) {
        await runLocalModelCommand();
        return;
      }
    }

    const activeWorkspace = importedCadContext
      ? 'ENGINEERING'
      : (sessionMolecule.isSessionActive
      ? 'CHEMISTRY'
      : (activeLearningSession 
        ? 'CHEMISTRY' 
        : (currentSpatialObject
          ? (isEngineeringMode ? 'ENGINEERING' : 'SPATIAL')
          : 'HUD')));

    const tutorModelId = Array.isArray(currentSpatialObject) ? currentSpatialObject[0] : currentSpatialObject;
    const tutorModel = tutorModelId ? SPATIAL_LIBRARY[tutorModelId] : null;
    const tutorComponent = tutorModel?.components?.find((component) => component.id === selectedComponentId) || null;
    const libraryModelEvidence = tutorModel ? {
      id: tutorModel.id,
      name: tutorModel.name,
      category: tutorModel.category,
      description: tutorModel.description,
      modelKind: tutorModel.modelKind || null,
      modelVersion: tutorModel.modelVersion || null,
      unitSystem: tutorModel.unitSystem || 'UNSPECIFIED',
      evidence: {
        geometryAuthority: tutorModel.evidence?.geometryAuthority || null,
        dimensionsStatus: tutorModel.evidence?.dimensionsStatus || null,
        simulationStatus: tutorModel.evidence?.simulationStatus || null,
        educationalLevel: tutorModel.evidence?.educationalLevel || null,
        references: (tutorModel.evidence?.references || []).slice(0, 5).map((reference) => ({
          label: reference.label,
          url: reference.url || '',
          citation: reference.citation || '',
          applicability: reference.applicability || 'ILLUSTRATIVE',
        })),
        limitations: (tutorModel.evidence?.limitations || []).slice(0, 6),
      },
      capabilities: tutorModel.capabilities || {},
      selectedComponent: tutorComponent ? {
        id: tutorComponent.id,
        name: tutorComponent.name,
        description: tutorComponent.description,
        category: tutorComponent.category || '',
        specifications: Object.fromEntries(Object.entries(tutorComponent.specifications || {}).slice(0, 8)),
      } : null,
    } : null;
    const activeModelEvidence = importedCadContext || libraryModelEvidence;

    const butlerContext = {
      activeProjectId,
      activeWorkspace,
      activeSpatialObject: importedCadContext ? importedCadContext.id : currentSpatialObject,
      activeScientificVisualization: activeLearningSession?.context?.entity || activeLearningSession?.context?.topic || (sessionMolecule.isSessionActive && sessionMolecule.molecule ? sessionMolecule.molecule.metadata?.name : null),
      activeMolecule: sessionMolecule.getMolecularContextForAI(),
      activeModelEvidence,
      selectedComponentId: importedCadContext?.selectedComponent?.id || selectedComponentId,
      hoveredComponentId,
      spatialMode,
      showLabels,
      isEngineeringMode,
      systemState,
      recentActions,
      recentConversation: messages.slice(-10).filter(m => !m.image).map(m => ({ role: m.role, content: m.content }))
    };

    try {
      const startTime = Date.now();
      const res = await fetch(advisApiUrl('/api/advis'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: displayMessage, 
          image: newMessage.image, 
          mode: 'normal', 
          deviceId,
          currentSpatialObject,
          selectedComponentId: importedCadContext?.selectedComponent?.id || selectedComponentId,
          hoveredComponentId,
          activeProjectId,
          butlerContext
        })
      });
      const data = await res.json();
      if (!data || typeof data.reply !== 'string' || !data.reply.trim()) {
        throw new Error('Assistant returned an empty reply');
      }

      const elapsed = Date.now() - startTime;
      const minThinkingTime = 1500;
      
      if (elapsed < minThinkingTime) {
        await new Promise(resolve => setTimeout(resolve, minThinkingTime - elapsed));
      }

      if (!answerOnly && data.activeProjectId) {
        setActiveProjectId(data.activeProjectId);
        pushRecentAction('PROJECT_SWITCH', data.activeProjectId, 'Project');
      }

      if (!answerOnly && data.molecularAction) {
        if (!sessionMolecule.isSessionActive && activeLearningSession?.context?.entity) {
          sessionMolecule.loadCanonical(activeLearningSession.context.entity);
          setActiveLearningSession(null);
        }
        const edit = sessionMolecule.executeStructuredAction(data.molecularAction);
        if (!edit.success) {
          setMessages(prev => [...prev, {role:'assistant', kind:'status', content:edit.message || 'Molecule edit unavailable.', timestamp:Date.now()}]);
          setSystemState('ONLINE');
          return;
        }
        if (data.molecularAction.type === 'INITIALIZE_BUILDER' || data.molecularAction.type === 'ADD_ATOM' || data.molecularAction.type === 'RESTORE_LAST' || data.molecularAction.type === 'REMOVE_ATOM' || data.molecularAction.type === 'CHANGE_BOND_ORDER') {
          setCurrentSpatialObject(null);
          setActiveLearningSession(null);
        }
      }

      if (!answerOnly && data.learnAction) {
        const { subject, intent, learnMode } = data.learnAction;
        pushRecentAction('START_LEARNING_SESSION', subject || 'CHEMISTRY', subject);

        if (learnMode === 'SHOW_ME' && intent === 'SHOW_STRUCTURE') {
          const result = await openChemistryStructure(subject || 'UNKNOWN');
          if (result.mode === 'ERROR') {
            setMessages(prev => [...prev, {
              role: 'assistant',
              content: `I couldn't resolve a verified 3D structure for ${subject || 'that compound'}. The Molecular Builder shows the available source and resolution details.`,
              timestamp: Date.now()
            }]);
          }
        } else {
          closeMolecularWorkspace();
          setActiveLearningSession(buildChemistryLesson(subject || 'UNKNOWN', intent || 'UNKNOWN', learnMode || 'TEACH_ME'));
        }
      }
      
      if (!answerOnly && data.spatialAction) {
        const action = data.spatialAction;
        
        const actionDesc = data.butlerDecision?.userObjective || action.type;
        setActionPreview(`Action Confirmed: ${actionDesc}`);
        setTimeout(() => setActionPreview(null), 2500);
        
        if (action.type === 'DISPLAY_SCIENTIFIC') {
          const targetFormula = action.formula || action.assetId || 'UNKNOWN';
          const targetName = action.name || targetFormula;
          pushRecentAction('DISPLAY_SCIENTIFIC', targetFormula, targetName);
          void openChemistryStructure(targetName);
        } else if (action.type === 'DISPLAY' || action.type === 'PRESENT') {
          closeMolecularWorkspace();
          const idsToCheck = action.objectIds || (action.objectId ? [action.objectId] : []);
          pushRecentAction('DISPLAY', idsToCheck[0] || 'MODEL', action.name || idsToCheck[0]);
          for (const oid of idsToCheck) {
            const modelInfo = SPATIAL_LIBRARY[oid as keyof typeof SPATIAL_LIBRARY];
            if (modelInfo && modelInfo.modelStatus === 'UNAVAILABLE') {
              setSystemState('ONLINE');
              setMessages(prev => [...prev, {
                role: 'assistant',
                content: `Model ${modelInfo.name} currently unavailable. The high-fidelity asset is not present in the local repository.`,
                timestamp: Date.now()
              }]);
              return;
            }
          }
        }

        if (action.type === 'DISPLAY') {
          closeMolecularWorkspace();
          const targetId = action.objectId || (action.objectIds ? action.objectIds[0] : null);
          if (targetId && !SPATIAL_LIBRARY[targetId] && !ModelRegistry.getModel(targetId)) {
            try {
              const buildRes = await ModelBuilder.constructFromQuery(action.name || targetId);
              setCurrentSpatialObject(buildRes.spatialObject.id);
            } catch {
              if (action.objectIds) {
                setCurrentSpatialObject(action.objectIds);
              } else if (action.objectId) {
                setCurrentSpatialObject(action.objectId);
              }
            }
          } else {
            if (action.objectIds) {
              setCurrentSpatialObject(action.objectIds);
            } else if (action.objectId) {
              setCurrentSpatialObject(action.objectId);
            }
          }
          setSelectedComponentId(null);
          setHoveredComponentId(null);
          if (action.mode) {
            changeSpatialMode(action.mode);
          } else {
            changeSpatialMode('INSPECTION');
          }
        } else if (action.type === 'SHOWCASE') {
          changeSpatialMode('SHOWCASE');
        } else if (action.type === 'INSPECTION') {
          changeSpatialMode('INSPECTION');
        } else if (action.type === 'DEMO') {
          changeSpatialMode('DEMO');
        } else if (action.type === 'EXPLODE') {
          changeSpatialMode(action.value ? 'EXPLODED' : 'INSPECTION');
        } else if (action.type === 'LABEL') {
          setShowLabels(action.value);
        } else if (action.type === 'PRESENT') {
          closeMolecularWorkspace();
          if (action.objectIds) {
            setCurrentSpatialObject(action.objectIds);
          } else if (action.objectId) {
            setCurrentSpatialObject(action.objectId);
          }
          setSelectedComponentId(null);
          setHoveredComponentId(null);
          changeSpatialMode('DEMO');
        } else if (action.type === 'SELECT_COMPONENT') {
          if (action.componentId) {
            setSelectedComponentId(action.componentId);
            if (importedCadContext) {
              window.dispatchEvent(new CustomEvent('advis:cad-select-component', { detail: { componentId: action.componentId } }));
            }
            pushRecentAction('SELECT_COMPONENT', action.componentId, action.componentName || action.componentId);
          }
        } else if (action.type === 'TRACE_FUNCTION') {
          if (action.functionKey) {
            setTracedFunctionKey(action.functionKey);
            pushRecentAction('TRACE_FUNCTION', action.functionKey, action.functionKey);
          }
        } else if (action.type === 'ISOLATE' || action.type === 'ISOLATE_COMPONENT') {
          if (action.value === false) {
            setIsolatedComponentId(null);
          } else {
            const targetComp = action.componentId || selectedComponentId;
            if (targetComp) {
              setIsolatedComponentId(targetComp);
              setSelectedComponentId(targetComp);
            }
          }
        } else if (action.type === 'COMPARE') {
          setCurrentView('compare');
        } else if (action.type === 'DIAGNOSE') {
          // In future, open diagnostic panel
          console.log("DIAGNOSE action triggered");

        } else if (action.type === 'KINEMATICS') {
          if (action.playing !== undefined) {
            setIsKinematicPlaying(action.playing);
          }
          if (action.speed !== undefined) {
            setKinematicSpeed(action.speed);
          }
        } else if (action.type === 'CLOSE') {
          closeMolecularWorkspace();
          pushRecentAction('CLOSE', null, null);
          setCurrentSpatialObject(null);
          setSelectedComponentId(null);
          setHoveredComponentId(null);
          setActiveLearningSession(null);
          changeSpatialMode('INSPECTION');
        } else if (action.type === 'ENGINEERING_TRANSFORM') {
          if (!selectedComponentId) {
            const primaryObjKey = Array.isArray(currentSpatialObject) ? currentSpatialObject[0] : currentSpatialObject;
            const objMeta = primaryObjKey ? SPATIAL_LIBRARY[primaryObjKey as keyof typeof SPATIAL_LIBRARY] : null;
            if (objMeta && objMeta.components && objMeta.components.length > 0) {
              setSelectedComponentId(objMeta.components[0].id);
            }
          }
          
          const targetCompId = selectedComponentId || (() => {
            const primaryObjKey = Array.isArray(currentSpatialObject) ? currentSpatialObject[0] : currentSpatialObject;
            const objMeta = primaryObjKey ? SPATIAL_LIBRARY[primaryObjKey as keyof typeof SPATIAL_LIBRARY] : null;
            return objMeta?.components?.[0]?.id;
          })();

          if (targetCompId) {
            const primaryObjKey = Array.isArray(currentSpatialObject) ? currentSpatialObject[0] : currentSpatialObject;
            const objMeta = primaryObjKey ? SPATIAL_LIBRARY[primaryObjKey as keyof typeof SPATIAL_LIBRARY] : null;
            const comp = objMeta?.components?.find(c => c.id === targetCompId);
            
            if (comp) {
              const currentTransform = componentTransforms[targetCompId] || {
                position: [...comp.position] as [number, number, number],
                rotation: [...(comp.rotation || [0, 0, 0])] as [number, number, number],
                scale: [1, 1, 1]
              };

              let nextTransform = { 
                position: [...currentTransform.position] as [number, number, number], 
                rotation: [...currentTransform.rotation] as [number, number, number], 
                scale: [...currentTransform.scale] as [number, number, number] 
              };

              if (action.actionType === 'MOVE') {
                const axisIdx = action.axis === 'x' ? 0 : action.axis === 'y' ? 1 : 2;
                nextTransform.position[axisIdx] += action.delta;
              } else if (action.actionType === 'ROTATE') {
                const axisIdx = action.axis === 'x' ? 0 : action.axis === 'y' ? 1 : 2;
                nextTransform.rotation[axisIdx] += action.angle;
              } else if (action.actionType === 'SCALE') {
                nextTransform.scale = [action.factor, action.factor, action.factor];
              } else if (action.actionType === 'RESET') {
                nextTransform = {
                  position: [...comp.position] as [number, number, number],
                  rotation: [...(comp.rotation || [0, 0, 0])] as [number, number, number],
                  scale: [1, 1, 1]
                };
              }

              setComponentTransforms(prev => ({
                ...prev,
                [targetCompId]: nextTransform
              }));
            }
          }
        }
      }
      
      setSystemState('ONLINE');
      if (data.reply !== '[LOADING_HOLOGRAM]') {
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply, source: Array.isArray(data.webResults) ? data.webResults.slice(0, 3).map((item: {url?:string}) => item.url).filter(Boolean).join(' · ') : undefined, timestamp: Date.now() }]);
        showAnswerCaption(data.reply);
      }
    } catch (e) {
      console.warn('handleSendMessage error:', e);
      if (answerOnly) {
        const reply = 'I couldn’t reach the answer service. Try sending your question again.';
        setMessages(prev => [...prev, { role: 'assistant', content: reply, timestamp: Date.now() }]);
        setSpeechCaption(reply);
        setSystemState('ONLINE');
        return;
      }
      const q = displayMessage.toLowerCase().trim();
      const unavailable = 'Offline mode: AI chat requires WiFi, while all 3D models, CAD Lab, lessons, molecular library, hand gestures, and local commands work offline.';
      let offlineReply = unavailable;
      if (/^(clear chat|clear console|clear history)$/i.test(q)) {
        setMessages([]);
        setSystemState('ONLINE');
        return;
      } else if (/\b(explode|disassemble|separate)\b/.test(q) && currentSpatialObject) {
        setIsExploded(true);
        setExplodedFactor(1);
        setSpatialMode('EXPLODED');
        offlineReply = 'Model exploded (offline workspace).';
      } else if (/\b(assemble|collapse|unexplode)\b/.test(q) && currentSpatialObject) {
        setIsExploded(false);
        setExplodedFactor(0);
        setSpatialMode('INSPECTION');
        offlineReply = 'Model assembled (offline workspace).';
      } else if (/\b(x-?ray|xray)\b/.test(q) && currentSpatialObject) {
        setXrayEnabled((v) => !v);
        offlineReply = 'Toggled X-Ray mode (offline workspace).';
      } else if (/\bblueprint\b/.test(q) && currentSpatialObject) {
        setBlueprintEnabled((v) => !v);
        offlineReply = 'Toggled Blueprint mode (offline workspace).';
      } else if (/\b(close|reset workspace|go home)\b/.test(q)) {
        closeMolecularWorkspace();
        setActiveLearningSession(null);
        setCurrentSpatialObject(null);
        setCurrentView('home');
        setFocusedOrb(null);
        offlineReply = 'Workspace reset (offline).';
      }

      if (dashboardVisible && offlineReply === unavailable) feedback.requestFailed();
      setMessages(prev => [...prev, { role: 'assistant', content: offlineReply, timestamp: Date.now() }]);
      setSystemState('ONLINE');
      sessionActiveRef.current = false;
    }
  };

  const handleSendMessageRef = useRef(handleSendMessage);
  useEffect(() => {
    handleSendMessageRef.current = handleSendMessage;
  }, [handleSendMessage]);

  useEffect(() => {
    const handleCadAsk = (event: Event) => {
      const prompt = (event as CustomEvent<{ prompt?: string }>).detail?.prompt;
      if (typeof prompt !== 'string' || !prompt.trim()) return;
      void handleSendMessageRef.current(prompt.trim().slice(0, 1000));
    };
    window.addEventListener('advis:cad-ask-message', handleCadAsk);
    return () => window.removeEventListener('advis:cad-ask-message', handleCadAsk);
  }, []);

  const busy = ['THINKING', 'SEARCHING', 'ANALYZING'].includes(systemState);
  const { online: voiceOnline } = useSpeechRecognition(
    isSpeaking && systemState === 'ONLINE' ? 'SPEAKING' : systemState,
    setSystemState,
    transcript => {
      setVoiceDraft(transcript);
      setSystemState('ONLINE');
    },
    sessionActiveRef, setWakeWordEnergy, micEnabled, setMicEnabled, setVoiceError,
    voiceDraft !== null || isSpeaking || isSpeechPending || busy,
  );
  const voiceNotice = !voiceOnline
    ? 'You’re offline. Wake word listening is paused. You can still type.'
    : voiceError;
  const micArmed = micEnabled && !voiceNotice && !busy && !isSpeaking && !isSpeechPending && voiceDraft === null;

  const latestAnswer = messages.slice().reverse().find(message => message.role === 'assistant')?.content;
  const voiceControls = (
    <div className="wq-shortcuts" role="group" aria-label="Quark voice controls">
      {(isSpeaking || isSpeechPending) && <button type="button" onClick={() => cancelSpeech()}>Stop speaking</button>}
      <button type="button" aria-pressed={isMuted} onClick={toggleMuted}>Mute Quark</button>
      <button type="button" aria-pressed={captionsOnly} onClick={toggleCaptionsOnly}>Captions only</button>
      <button type="button" disabled={!latestAnswer || busy} onClick={() => latestAnswer && showAnswerCaption(latestAnswer)}>Show latest answer</button>
      <button type="button" disabled={busy} onClick={() => {
        const intro = 'Hi, I’m Quark. Pick something you’re curious about. We can follow a piston through one turn, or look at what holds a molecule together.';
        if (soundEnabled) playRecording(`${import.meta.env.BASE_URL}audio/quark-intro.mp3`, intro);
        else setSpeechCaption(intro);
      }}>Hear Quark’s intro</button>
    </div>
  );
  const voiceReview = voiceDraft !== null && (
    <form className="wq-voice-review" onSubmit={event => {
      event.preventDefault();
      if (busy || !voiceDraft.trim()) return;
      setVoiceDraft(null);
      void handleSendMessage(voiceDraft.trim());
    }}>
      <label>
        <span>Quark heard</span>
        <input type="text" data-quark-voice-review value={voiceDraft} onChange={event => setVoiceDraft(event.target.value)} />
      </label>
      <div className="wq-shortcuts">
        <button type="submit" disabled={busy || !voiceDraft.trim()}>Send transcript</button>
        <button type="button" onClick={() => setVoiceDraft(null)}>Discard transcript</button>
      </div>
    </form>
  );

  const focusMotion = dashboardVisible && focusedOrb && !cvEnabled ? dashboard.motion : null;
  const stillDashboard = dashboardVisible && !!shouldReduceMotion && !cvEnabled;
  const animateWorkspace = !stillDashboard && (currentView === 'home' || currentView === 'compare')
    && !showInnovationLab && (!showLessonRunner || inspectingLessonModel);
  const quarkStatus = ({
    LISTENING: 'Listening', THINKING: 'Thinking', SEARCHING: 'Searching',
    ANALYZING: 'Analyzing', SPEAKING: 'Speaking', OFFLINE: 'Offline',
    CONNECTING: 'Connecting', BOOTING: 'Starting', ERROR: 'Error',
  } as Partial<Record<SystemState, string>>)[isSpeaking && systemState === 'ONLINE' ? 'SPEAKING' : systemState] ?? 'Idle';
  const lessonTip = showLessonRunner ? lessonSuggestion : activeLearningSession
    ? activeLearningSession.steps[activeLearningSession.currentStepIndex]?.title
    : null;
  const suggestedModel = typeof currentSpatialObject === 'string' ? SPATIAL_LIBRARY[currentSpatialObject] : undefined;
  const suggestion = (id: string, label: string, command: string) => ({
    id, label, run: () => void handleSendMessage(command),
  });
  const benchState = useBenchState();
  const quarkSuggestions = contextSuggestions({
    view: currentView, bench: benchState,
    cad: importedCadContext?.selectedComponent ? 'selected' : importedCadContext ? 'loaded' : 'import',
    workshop: showInnovationLab,
    lesson: showLessonRunner ? (inspectingLessonModel ? 'inspect' : 'step') : activeLearningSession ? 'chemistry' : null,
    model: suggestedModel, selectedId: selectedComponentId,
    filtered: !!isolatedComponentId || hiddenComponentIds.length > 0,
    exploded: isExploded, guideStep, playing: isV8Active ? isV8KinematicPlaying : isKinematicPlaying,
    editable: !!editableModel, canUndo: activeEditHistory.past.length > 0, editor: showModelEditor,
    molecule: !!sessionMolecule.molecule, moleculeEdited: sessionMolecule.actionHistory.length > 1,
    spatial: isSpatial,
  }).map(([label, command]) => suggestion(command, label, command));
  const [environmentTransition, setEnvironmentTransition] = useState<'enter' | 'exit' | null>(null);
  const previousSpatialRef = useRef(isSpatial);

  useEffect(() => {
    const previous = previousSpatialRef.current;
    previousSpatialRef.current = isSpatial;

    const nextTransition = !previous && isSpatial ? 'enter' : previous && !isSpatial ? 'exit' : null;
    if (!nextTransition) return;

    setEnvironmentTransition(nextTransition);
    const timeout = window.setTimeout(() => setEnvironmentTransition(null), 450);
    return () => window.clearTimeout(timeout);
  }, [isSpatial]);

  return (
    <GestureProvider handTracking={handTracking} isSpatial={isSpatial}>
      <div ref={containerRef} className={`relative w-screen h-screen overflow-hidden font-sans transition-colors duration-500 ${isEngineeringMode ? 'bg-[var(--advis-canvas-raised)] text-slate-900 selection:bg-cyan-500/20' : 'bg-[var(--advis-canvas)] text-slate-800 selection:bg-cyan-500/20'}`}>

      {/* Low-profile environment transition: reinforces the camera hand-off without blocking input. */}
      <AnimatePresence>
        {environmentTransition && (
          <motion.div
            key={environmentTransition}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[55] overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.46, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, times: [0, 0.3, 1], ease: [0.16, 1, 0.3, 1] }}
            style={{
              background: environmentTransition === 'exit'
                ? 'radial-gradient(ellipse at 50% 50%, rgba(0,125,166,0.08) 0%, rgba(169,204,229,0.48) 72%, rgba(169,204,229,0.1) 100%)'
                : 'radial-gradient(ellipse at 50% 50%, rgba(0,125,166,0.12) 0%, rgba(169,204,229,0.4) 68%, rgba(169,204,229,0.08) 100%)',
            }}
          >
            <motion.div
              className="absolute inset-0"
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: [0.88, 1.04, 1.12], opacity: [0, 0.24, 0] }}
              transition={{ duration: 0.42, times: [0, 0.3, 1], ease: [0.16, 1, 0.3, 1] }}
              style={{
                background: 'radial-gradient(circle at 50% 50%, transparent 20%, rgba(0,125,166,0.18) 48%, transparent 72%)',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Preview Overlay */}
      <div className="pointer-events-none absolute top-8 left-1/2 z-50 -translate-x-1/2">
        <AnimatePresence>
          {actionPreview && (
            <motion.div
              key={actionPreview}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="bg-emerald-950/90 border border-emerald-400 text-emerald-300 px-4 py-2 rounded-full font-mono text-[10px] uppercase tracking-widest shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                {actionPreview}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div 
        className="pointer-events-none absolute inset-0 z-0 opacity-30 transition-opacity duration-300"
        style={{
          background: `radial-gradient(600px circle at var(--mouse-x, 0px) var(--mouse-y, 0px), color-mix(in srgb, var(--primary) 10%, transparent), transparent 40%)`
        }}
      />
      
      {!isEngineeringMode && <Background dashboard={dashboardVisible} active={animateWorkspace && !focusMotion} systemState={systemState} />}
      
      
      {/* Learn Engine Layer */}
      {activeLearningSession && (
        <LearnWorkspace 
           session={activeLearningSession} 
           onClose={() => setActiveLearningSession(null)} 
           onUpdateSession={setActiveLearningSession} 
        />
      )}
      
      {/* MediaPipe CV Tracking Adapter */}
      <MediaPipeAdapter enabled={cvEnabled} />

      {/* 3D Canvas Layer */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {dashboardVisible && <OrbitPath dashboard={dashboard} showFallbackCore={!webgl && !focusedOrb} />}
        {webgl && <WorkspaceBoundary>
        <Canvas fallback={<p role="status">WebGL unavailable. Quark chat is still available.</p>}
          frameloop="demand"
          dpr={1}
          gl={{ antialias: false, alpha: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: false }}
          camera={{ position: [0, 0, 15], fov: 45 }}
          eventSource={containerRef as any}
          eventPrefix="client"
        >
          <WorkspaceAnimation active={animateWorkspace} focusMotion={focusMotion} />
          {/* Neutral Studio HDR Environment: Realistic PBR reflections, metal/roughness responses & ambient IBL */}
          {(isSpatial || currentView === 'compare' || isEngineeringMode) && <EnvironmentErrorBoundary>
            <React.Suspense fallback={null}>
              <OfflineStudioEnvironment intensity={0.48} />
            </React.Suspense>
          </EnvironmentErrorBoundary>}

          {/* Calibrated Studio 3-Point Engineering Lighting Rig */}
          {/* 1. Low neutral ambient light: Establishes depth and prevents washed-out cavities */}
          <ambientLight intensity={0.4} color="#f8fafc" />

          {/* 2. Key Light: High-angle front-right directional source establishing primary form and crisp shadow separation */}
          <directionalLight castShadow position={[12, 16, 12]} intensity={2.2} color="#ffffff" />

          {/* 3. Fill Light: Mid-angle front-left secondary source preventing completely black shadow regions */}
          <directionalLight position={[-12, 8, 10]} intensity={0.6} color="#f1f5f9" />

          {/* 4. Rim / Edge Light: Controlled rear-opposing source that cleanly separates model silhouette without washing edges */}
          <directionalLight position={[0, 14, -14]} intensity={0.75} color="#e2e8f0" />

          {/* 5. Underside Ground Bounce: Subtle lower illumination keeping oil pan and lower chassis details readable */}
          <directionalLight position={[0, -10, 4]} intensity={0.1} color="#94a3b8" />

          {/* Grounding pass: subtle physical contact shadow for every spatial model. */}
          {/* Contact shadows are bypassed in the live renderer to protect frame stability. */}

          <GestureFrameUpdater handTracking={handTracking} isSpatial={isSpatial} />
          <CameraRig
            isSpatial={isSpatial}
            isHome={!currentSpatialObject && !activeLearningSession && !sessionMolecule.isSessionActive}
          />
          {isEngineeringMode && <color attach="background" args={['#c3e0f2']} />}
          {!isEngineeringMode && (
            <CoreFrame dashboard={dashboardVisible ? dashboard : null}>
              <HologramCore
                planet={dashboardVisible}
                transfer={dashboardVisible && !dashboard.reduced ? dashboard.motion : undefined}
                still={dashboardVisible && !!shouldReduceMotion}
                systemState={feedback.state}
                audioLevel={audioLevel}
                bass={bass}
                treble={treble}
                hologramIntensity={hologramIntensity}
                themeColor={themeColor}
                isSpatial={isSpatial}
                isHome={!currentSpatialObject && !activeLearningSession && !sessionMolecule.isSessionActive}
              />
            </CoreFrame>
          )}
          {dashboardVisible && <OrbitScene dashboard={dashboard} />}
        
          <React.Suspense fallback={null}>
            {activeLearningSession && activeLearningSession.steps && activeLearningSession.steps[activeLearningSession.currentStepIndex] && (
               <ChemistryVisuals visualStateId={activeLearningSession.steps[activeLearningSession.currentStepIndex].visualStateId} />
            )}

            {sessionMolecule.isSessionActive && sessionMolecule.molecule && !activeLearningSession && (
              <MolecularVisuals
                moleculeData={sessionMolecule.molecule}
                externalSelectedAtomId={sessionMolecule.selectedAtomId}
                externalSelectedBondId={sessionMolecule.selectedBondId}
                onAtomSelect={(atomId) => sessionMolecule.selectAtom(atomId)}
                onBondSelect={(bondId) => sessionMolecule.selectBond(bondId)}
                measurementMode={measurementMode}
              />
            )}
            
            <SpatialObjectEngine 
              currentSpatialObject={currentSpatialObject}
              selectedComponentId={selectedComponentId}
              hoveredComponentId={hoveredComponentId}
              isExploded={isExploded}
              isPresentationMode={isPresentationMode}
              presentationStep={presentationStep}
              spatialMode={spatialMode}
              onInteractionStateChange={setIsUserInteracting}
              setSelectedComponentId={setSelectedComponentId}
              setHoveredComponentId={setHoveredComponentId}
              handTracking={handTracking}
              setPresentationStep={setPresentationStep}
              setMessages={setMessages}
              soundEnabled={false}
              showLabels={showLabels}
              componentTransforms={componentTransforms}
              generatedEdits={generatedEdits}
              explodedFactor={explodedFactor}
              xrayEnabled={xrayEnabled}
              blueprintEnabled={blueprintEnabled}
              highlightedComponentId={highlightedComponentId}
              isolatedComponentId={isolatedComponentId}
              hiddenComponentIds={hiddenComponentIds}
              tracedFunctionKey={tracedFunctionKey}
              isKinematicPlaying={isKinematicPlaying}
              kinematicSpeed={kinematicSpeed}
              kinematicTimeOffset={kinematicTimeOffset}
              v12Rpm={v12Rpm}
              v12Direction={v12Direction}
              v8Rpm={v8Rpm}
              isV8KinematicPlaying={isV8KinematicPlaying}
              v8KinematicSpeed={v8KinematicSpeed}
              v8KinematicTimeOffset={v8KinematicTimeOffset}
              isMagnifierFocused={isMagnifierFocused}
              lodTier={lodTier}
              focusedCylinder={focusedCylinder}
              chargeFlowEnabled={chargeFlowEnabled}
              vectorsEnabled={vectorsEnabled}
            />
          </React.Suspense>
          
          {/* Core glow is rendered directly; skip the extra full-screen post-processing pass. */}
        </Canvas>
        </WorkspaceBoundary>}
      </div>

    {/* Molecular Builder HUD Layer */}
    <MolecularBuilderHUD
      measurementMode={measurementMode}
      onToggleMeasurement={() => setMeasurementMode(!measurementMode)}
      visible={!activeLearningSession}
      onClose={dismissChemistryNotice}
    />

    {/* UI Layer */}
    <div className="absolute inset-0 z-10 flex flex-col pointer-events-none opacity-100">
      {dashboardVisible && (
        <>
          <WorkspaceHeader focused={focusedOrb} cvEnabled={cvEnabled}
            onDashboard={() => setFocusedOrb(null)} onOpenView={setCurrentView}
            onQuickStart={startFromDashboard} onMenuChange={dashboard.setMenu} />
          <OrbitDashboard dashboard={dashboard} onFocus={setFocusedOrb} onOpen={id => { transition.depart(id); setCurrentView(id); }} />
        </>
      )}

    </div>

      <QuarkSurface blocked={barnDoorActive || biometricActive} view={currentView} lesson={showLessonRunner && !inspectingLessonModel} workshop={showInnovationLab}>
        <WorkstationQuark layered={isSpatial || currentView !== 'home' || showLessonRunner || showInnovationLab} status={voiceOnline ? quarkStatus : 'Offline'} micArmed={micArmed} reviewTranscript={voiceDraft !== null}>
          {voiceReview}
          <details className="wq-audio" key={currentView + String(!!(pendingBuild || pendingReset || navigationChoices.length || voiceReview))}>
            <summary>Voice</summary>
            {voiceControls}
            {!micEnabled && !voiceNotice && <p>Wake Word asks for microphone access so you can say “Hey Quark.”</p>}
          </details>
          {navigationChoices.length > 0 ? (
            <QuarkSuggestions title="Catalog matches" onDismiss={() => setNavigationChoices([])}
              choices={navigationChoices.map(match => ({
                id: `${match.kind}:${match.id}`, label: match.label, description: match.description,
                run: () => openQuarkDestination(match),
              }))} />
          ) : (
            <>
              {lessonTip && <p className="wq-voice-help" role="status">{lessonTip}</p>}
              <QuarkSuggestions title="Suggested next steps" choices={quarkSuggestions} />
            </>
          )}
          {messages.length > 0 && <QuarkTranscript messages={messages} />}
          {pendingReset && <QuarkSuggestions title="Review reset" choices={[
            suggestion('reset', 'Confirm reset', 'confirm reset'), suggestion('keep', 'Cancel reset', 'cancel reset'),
          ]} />}
          {pendingBuild && <QuarkSuggestions title="Review assembly" choices={[
            suggestion('confirm', 'Confirm build', 'confirm build'), suggestion('cancel', 'Cancel build', 'cancel build'),
          ]} />}
        <InputArea 
          dashboardStatus={dashboardVisible ? <CoreFeedback state={feedback.state} error={feedback.error} armed={micEnabled} /> : undefined}
          onSend={handleSendMessage} 
          systemState={isSpeaking && systemState === 'ONLINE' ? 'SPEAKING' : systemState}
          setSystemState={setSystemState}
          setView={setCurrentView}
          currentView={currentView}
          audioLevel={audioLevel}
          wakeWordEnergy={wakeWordEnergy}
          handTracking={handTracking}
          micEnabled={micEnabled}
          onToggleMic={toggleWakeWord}
          voiceError={voiceNotice}
        />
        </WorkstationQuark>
        <SpeechCaptionOverlay text={speechCaption?.text ?? ''} visibleText={speechCaption?.visibleText ?? ''} isSpeaking={speechCaption?.spoken ?? false} reduceMotion={Boolean(shouldReduceMotion)} isSpatial={isSpatial} />
      </QuarkSurface>

    {/* Camera Permission State Notification */}
    {cameraPermissionError && (
      <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-[46] font-mono text-xs text-red-700 bg-white/95 border border-red-300 px-5 py-3 rounded-xl flex items-center gap-3 backdrop-blur-md shadow-[0_0_25px_rgba(244,63,94,0.2)]">
        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
        <span className="font-bold tracking-widest uppercase">{cameraPermissionError}</span>
        <button
          onClick={() => setCameraPermissionError(null)}
          className="ml-3 text-[10px] text-red-700 hover:text-red-900 underline cursor-pointer"
        >
          DISMISS
        </button>
      </div>
    )}

    {/* Hand Loss State Notification */}
    {cvEnabled && handTracking.state === 'LOST' && !cameraPermissionError && (
      <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-[45] font-mono text-xs text-amber-700 bg-white/95 border border-amber-200 px-5 py-3 rounded-xl flex items-center gap-3 backdrop-blur-md shadow-[0_0_25px_rgba(245,158,11,0.2)] animate-pulse pointer-events-none">
        <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping" />
        <span className="font-bold tracking-widest uppercase">INTERACTION PAUSED — HAND POSITION LOST</span>
      </div>
    )}
    
    {/* 4-CORNER HIGH-VALUE SCIENTIFIC HUD */}
    {!activeLearningSession && !sessionMolecule.isSessionActive && (
      <ScientificHUD
        activeSpatialObject={currentSpatialObject}
        activeLearningSession={activeLearningSession}
        spatialMode={spatialMode}
        onChangeSpatialMode={changeSpatialMode}
        isExploded={isExploded}
        onToggleExploded={() => {
          const nextExploded = !isExploded;
          setIsExploded(nextExploded);
          setExplodedFactor(nextExploded ? 1 : 0);
          setSpatialMode(nextExploded ? 'EXPLODED' : 'INSPECTION');
        }}
        xrayEnabled={xrayEnabled}
        onToggleXray={() => setXrayEnabled(!xrayEnabled)}
        blueprintEnabled={blueprintEnabled}
        onToggleBlueprint={() => setBlueprintEnabled(!blueprintEnabled)}
        onOpenEngineeringMode={() => setIsEngineeringMode(true)}
        onOpenModelEditor={editableModel ? () => setShowModelEditor(true) : undefined}
        onOpenLessonRunner={() => setShowLessonRunner(true)}
        onExitSpatial={() => {
          closeMolecularWorkspace();
          setCurrentSpatialObject(null);
          setSelectedComponentId(null);
          setHoveredComponentId(null);
          changeSpatialMode('INSPECTION');
        }}
        selectedComponentId={selectedComponentId}
        onSelectComponent={setSelectedComponentId}
        handTracking={handTracking}
        cvEnabled={cvEnabled}
        onToggleCv={() => {
          setCameraPermissionError(null);
          setCvEnabled(!cvEnabled);
        }}
        onSelectMolecule={(formulaOrKey) => {
          void openChemistryStructure(getCanonicalMoleculeName(formulaOrKey));
        }}
        onSelectSpatialObject={(objectId, mode) => {
          closeMolecularWorkspace();
          setActiveLearningSession(null);
          setCurrentSpatialObject(objectId);
          changeSpatialMode(mode || 'INSPECTION');
        }}
        onStartLesson={(subject, intent: any) => {
          closeMolecularWorkspace();
          setCurrentSpatialObject(null);
          setActiveLearningSession(buildChemistryLesson(subject, intent || 'VSEPR', 'TEACH_ME'));
        }}
        onOpenView={(view) => setCurrentView(view)}
        presentationStep={presentationStep}
        isolatedComponentId={isolatedComponentId}
        onToggleIsolate={setIsolatedComponentId}
        tracedFunctionKey={tracedFunctionKey}
        onTraceFunction={setTracedFunctionKey}
        isKinematicPlaying={isV8Active ? isV8KinematicPlaying : isKinematicPlaying}
        onToggleKinematicPlaying={isV8Active ? () => setIsV8KinematicPlaying(!isV8KinematicPlaying) : () => setIsKinematicPlaying(!isKinematicPlaying)}
        kinematicSpeed={isV8Active ? v8KinematicSpeed : kinematicSpeed}
        onChangeKinematicSpeed={isV8Active ? setV8KinematicSpeed : setKinematicSpeed}
        kinematicTimeOffset={isV8Active ? v8KinematicTimeOffset : kinematicTimeOffset}
        onChangeKinematicTimeOffset={isV8Active ? handleScrubV8Angle : setKinematicTimeOffset}
        onSendMessage={handleSendMessage}
      />
    )}

    {showModelEditor && editableModel && !activeLearningSession && !sessionMolecule.isSessionActive && (
      <GeneratedModelEditor key={editableModel.id} model={editableModel} history={activeEditHistory} selectedId={selectedComponentId}
        onSelect={setSelectedComponentId} onEdit={editGeneratedModel} onClose={() => setShowModelEditor(false)} />
    )}

    {showLessonRunner && (
      <React.Suspense fallback={null}>
        <LessonRunner
          key={requestedLessonId ?? 'default'}
          open={showLessonRunner}
          inspecting={inspectingLessonModel}
          onInspectionChange={setInspectingLessonModel}
          onClose={closeLesson}
          onSuggestion={setLessonSuggestion}
          initialLessonId={requestedLessonId ?? (currentSpatialObject === 'hydrogen_atom' ? 'hydrogen-atom-probability-cloud' : 'v8-four-stroke-explorer')}
          selectedComponentId={selectedComponentId}
          onOpenModel={handleOpenLessonModel}
          onAction={handleLessonAction}
          onOpenExplainer={(modelId) => { setPhysicsInitial({ modelId, parameters: {} }); setCurrentView('physics-explainers'); }}
        />
      </React.Suspense>
    )}

    {/* DEDICATED V12 ENGINE CONTROL & TELEMETRY SUITE */}
    {isV12Active && (
      <V12EngineController
        v12Rpm={v12Rpm}
        onChangeRpm={setV12Rpm}
        onRpmChange={setV12Rpm}
        isKinematicPlaying={isKinematicPlaying}
        onTogglePlaying={() => setIsKinematicPlaying(!isKinematicPlaying)}
        onTogglePlayPause={() => setIsKinematicPlaying(!isKinematicPlaying)}
        kinematicSpeed={kinematicSpeed}
        onChangeSpeed={setKinematicSpeed}
        onSpeedChange={setKinematicSpeed}
        xrayEnabled={xrayEnabled}
        blueprintEnabled={blueprintEnabled}
        onSetCutawayMode={handleSetCutawayMode}
        onApplyCameraPreset={handleApplyCameraPreset}
        kinematicAngleDeg={engineTelemetry.crankAngleDeg}
        onScrubAngle={handleScrubAngle}
        showLabels={showLabels}
        onToggleLabels={() => setShowLabels(!showLabels)}
        chargeFlowEnabled={chargeFlowEnabled}
        onToggleChargeFlow={() => setChargeFlowEnabled(!chargeFlowEnabled)}
        vectorsEnabled={vectorsEnabled}
        onToggleVectors={() => setVectorsEnabled(!vectorsEnabled)}
        isolatedComponentId={isolatedComponentId}
        onToggleIsolate={(comp) => setIsolatedComponentId(isolatedComponentId === comp ? null : comp)}
        selectedComponentId={selectedComponentId}
        onSelectComponent={setSelectedComponentId}
        focusedCylinder={focusedCylinder}
        onSelectCylinder={setFocusedCylinder}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
      />
    )}

    {isV8Active && (
      <V8EngineController
        onApplyCameraPreset={handleApplyCameraPreset}
        xrayEnabled={xrayEnabled}
        blueprintEnabled={blueprintEnabled}
        onSetCutawayMode={handleSetCutawayMode}
        rpm={v8Rpm}
        onChangeRpm={setV8Rpm}
        isKinematicPlaying={isV8KinematicPlaying}
        onTogglePlaying={() => setIsV8KinematicPlaying(!isV8KinematicPlaying)}
        kinematicSpeed={v8KinematicSpeed}
        onChangeSpeed={setV8KinematicSpeed}
        kinematicAngleDeg={v8CrankAngleDeg}
        onScrubAngle={handleScrubV8Angle}
        focusedCylinder={focusedCylinder}
        onSelectCylinder={setFocusedCylinder}
        showLabels={showLabels}
        onToggleLabels={() => setShowLabels(!showLabels)}
        chargeFlowEnabled={chargeFlowEnabled}
        onToggleChargeFlow={() => setChargeFlowEnabled(!chargeFlowEnabled)}
        vectorsEnabled={vectorsEnabled}
        onToggleVectors={() => setVectorsEnabled(!vectorsEnabled)}
        isolatedComponentId={isolatedComponentId}
        onToggleIsolate={(component) => setIsolatedComponentId(isolatedComponentId === component ? null : component)}
        selectedComponentId={selectedComponentId}
        soundEnabled={v8SoundEnabled}
        onToggleSound={() => setV8SoundEnabled(!v8SoundEnabled)}
      />
    )}

    {transition.passage && <WorkspaceTransition key={transition.passage.id + transition.passage.returning} passage={transition.passage} />}
    <HolographicCursor handTracking={handTracking} isSpatial={isSpatial} />
    {chemistryNotice && (
      <ChemistryRequestIndicator notice={chemistryNotice} onDismiss={dismissChemistryNotice} />
    )}
    <React.Suspense fallback={null}>
      <div data-quark-native={STANDALONE_VIEWS.includes(currentView) && currentView !== 'home' ? currentView : undefined}>
      {currentView === 'physics-explainers' && <PhysicsExplainerWorkspace initial={physicsInitial} onClose={() => { setPhysicsInitial(undefined); closeQuarkTool(); }} />}
      {currentView === 'pattern-studio' && <PatternStudio onClose={closeQuarkTool} />}
      {currentView === 'electronics-bench' && <ElectronicsBench onClose={closeQuarkTool} />}
      {currentView === 'robot-templates' && <RobotTemplates onClose={closeQuarkTool} />}
      {currentView === 'study' && (
        <StudyVisualizer initialFile={tutor.studyFile}
          onClose={closeQuarkTool}
          onOpenPhysics={(initial) => { setPhysicsInitial(initial); setCurrentView('physics-explainers'); }}
          onOpenFlow={(scenarioId) => { setFlowScenarioId(scenarioId); setCurrentView('flow-explainer'); }}
        />
      )}
      {currentView === 'flow-explainer' && (
        <FlowExplainerWorkspace initialScenarioId={flowScenarioId} onClose={() => { setFlowScenarioId(undefined); closeQuarkTool(); }} />
      )}
      {currentView === 'practice' && (
        <PracticeIndex
          onClose={closeQuarkTool}
          onOpenLesson={(lessonId) => { setRequestedLessonId(lessonId); setCurrentView('home'); setShowLessonRunner(true); }}
          explainers={{
            'beam-moving-load': { label: 'Beam explainer', onOpen: () => { setPhysicsInitial({ modelId: 'physics-simply-supported-beam', parameters: {} }); setCurrentView('physics-explainers'); } },
            'cone-tank-filling': { label: 'Tank explainer', onOpen: () => { setPhysicsInitial({ modelId: 'physics-cone-tank', parameters: {} }); setCurrentView('physics-explainers'); } },
            'hydraulic-pump-flow-path': { label: 'Flow path', onOpen: () => { setFlowScenarioId('hydraulic-pump-flow'); setCurrentView('flow-explainer'); } },
          }}
        />
      )}
      </div>
    </React.Suspense>
    {!STANDALONE_VIEWS.includes(currentView) && (
      <React.Suspense fallback={null}>
        <ViewModal 
          currentView={currentView} 
          setView={view => view === 'home' ? closeQuarkTool() : setCurrentView(view)}
          messages={messages} 
          hologramIntensity={hologramIntensity} 
          setHologramIntensity={setHologramIntensity} 
          soundEnabled={soundEnabled} 
          setSoundEnabled={setSoundEnabled} 
          themeColor={themeColor} 
          setThemeColor={setThemeColor} 
          speechRate={speechRate} 
          setSpeechRate={setSpeechRate} 
          strictSecurity={strictSecurity} 
          setStrictSecurity={setStrictSecurity} 
          triggerBarnDoor={() => requireBiometric(() => setBarnDoorActive(true))} 
          triggerCleanSlate={() => requireBiometric(handleCleanSlate)} 
          cvEnabled={cvEnabled} 
          setCvEnabled={setCvEnabled} 
          onSelectMolecule={(formulaOrKey) => {
            void openChemistryStructure(getCanonicalMoleculeName(formulaOrKey));
          }}
          onLoadMoleculeBuilder={(formulaOrKey) => {
            void openChemistryStructure(getCanonicalMoleculeName(formulaOrKey));
          }}
          onSelectSpatialObject={(objectId, mode) => {
            closeMolecularWorkspace();
            setActiveLearningSession(null);
            setCurrentSpatialObject(objectId);
            changeSpatialMode(mode || 'INSPECTION');
          }}
          onStartLesson={(subject, intent: any) => {
            closeMolecularWorkspace();
            setCurrentSpatialObject(null);
            setActiveLearningSession(buildChemistryLesson(subject, intent || 'VSEPR', 'TEACH_ME'));
          }}
          onOpenAuthoredLesson={(lessonId) => { setRequestedLessonId(lessonId); setCurrentView('home'); setShowLessonRunner(true); }}
          handTracking={handTracking}
          activeSpatialObject={currentSpatialObject}
          activeLearningSession={activeLearningSession}
          spatialMode={spatialMode}
          isExploded={isExploded}
          selectedComponentId={selectedComponentId}
        />
      </React.Suspense>
    )}
    
    {/* Workspace Lockdown Overlay */}
    {barnDoorActive && (
      <div className="fixed inset-0 z-[100] bg-red-950/90 flex flex-col items-center justify-center pointer-events-auto overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20 mix-blend-overlay"
          style={{
            backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.06) 0 2px, transparent 2px 6px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.06) 0 2px, transparent 2px 6px)'
          }}
        />
        <motion.div 
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute inset-0 border-[20px] border-red-600/50 box-border pointer-events-none"
        />
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center z-10"
        >
          <div className="text-red-500 mb-6 flex justify-center">
            <svg className="w-32 h-32 animate-pulse drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h2v2h-2v-2zm0-10h2v8h-2V7z"/></svg>
          </div>
          <h1 className="text-4xl md:text-7xl font-mono font-bold tracking-[0.2em] text-red-500 drop-shadow-[0_0_20px_rgba(239,68,68,0.8)] mb-4 uppercase">
            WORKSPACE LOCKDOWN
          </h1>
          <p className="text-red-400 text-lg md:text-xl font-mono tracking-widest uppercase mb-12 drop-shadow-[0_0_5px_rgba(239,68,68,0.5)]">
            Workspace Locked. Access Restricted.
          </p>
          <button 
            onClick={() => setBarnDoorActive(false)}
            className="px-8 py-4 border-2 border-red-500/50 text-red-500 font-mono tracking-widest hover:bg-red-500 hover:text-black hover:shadow-[0_0_30px_rgba(239,68,68,0.8)] transition-all uppercase rounded font-bold"
          >
            UNLOCK WORKSPACE
          </button>
        </motion.div>
      </div>
    )}

    {/* Biometric Scanner Overlay */}
    {biometricActive && (
      <div className="absolute inset-0 z-[60] bg-white/65 backdrop-blur-xl flex flex-col items-center justify-center font-mono">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex flex-col items-center border border-blue-200 bg-white/92 p-10 sm:p-12 rounded-3xl shadow-[0_24px_70px_rgba(45,87,147,0.16)] relative overflow-hidden"
        >
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-blue-50/70 via-white/20 to-indigo-50/60 pointer-events-none"></div>
          
          <motion.div 
            animate={shouldReduceMotion ? undefined : { y: [0, -10, 0] }}
            transition={shouldReduceMotion ? undefined : { repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="relative mb-8 text-blue-600"
          >
            <Fingerprint size={120} strokeWidth={1} />
            
            {!shouldReduceMotion && (
              <motion.div 
                animate={{ y: [0, 116, 0] }}
                transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                className="absolute top-0 left-0 right-0 h-1 bg-blue-500 shadow-[0_0_12px_rgba(40,100,232,0.45)] z-10 opacity-70"
              />
            )}
          </motion.div>
          
          <div className="text-center text-lg text-slate-800 tracking-[0.14em] mb-2 z-10 font-bold uppercase">
            BIOMETRIC VERIFICATION REQUIRED
          </div>
          
          <div className="text-slate-500 text-sm tracking-[0.1em] text-center mb-10 z-10">
            PLACE FINGER ON SCANNER TO AUTHORIZE
          </div>
          
          <div className="flex gap-4 z-10">
            <button 
              onClick={() => setBiometricActive(false)}
              className="px-6 py-2 border border-blue-200 text-blue-800 hover:bg-blue-50 transition-colors rounded-xl tracking-widest text-xs"
            >
              CANCEL
            </button>
            
            <button 
              onClick={() => {
                setBiometricActive(false);
                if (pendingAction) {
                  setTimeout(() => pendingAction(), 300);
                }
              }}
              className="px-6 py-2 bg-blue-600/10 border border-blue-300 text-blue-800 hover:bg-blue-600 hover:text-white transition-colors rounded-xl tracking-widest text-xs shadow-sm hover:shadow-md font-bold flex items-center gap-2"
            >
              <Lock size={14} />
              AUTHORIZE OVERRIDE
            </button>
          </div>
        </motion.div>
      </div>
    )}

    {/* Engineering Mode: reference-inspired study cockpit */}
    {isEngineeringMode && (
      <React.Suspense fallback={null}>
        <EngineeringReferenceCockpit 
          onClose={() => setIsEngineeringMode(false)} 
          activeObject={currentSpatialObject} 
          selectedComponentId={selectedComponentId}
          onSelectComponent={setSelectedComponentId}
          hiddenComponentIds={hiddenComponentIds}
          onToggleComponentVisibility={toggleComponentVisibility}
          onShowAllComponents={() => { setHiddenComponentIds([]); setIsolatedComponentId(null); }}
          isolatedComponentId={isolatedComponentId}
          onToggleIsolateComponent={setIsolatedComponentId}
          onFocusComponent={(id) => window.dispatchEvent(new CustomEvent('advis-focus-component', { detail: { componentId: id } }))}
          componentTransforms={editableModel ? Object.fromEntries(editableModel.parts.map(part => [part.id, activeEditHistory.present.parts[part.id]?.transform ?? part.transform])) : componentTransforms}
          onUpdateComponentTransform={handleUpdateComponentTransform}
          canUndoTransform={editableModel ? activeEditHistory.past.length > 0 : transformHistory.length > 0}
          canRedoTransform={editableModel ? activeEditHistory.future.length > 0 : transformFuture.length > 0}
          onUndoTransform={undoComponentTransform}
          onRedoTransform={redoComponentTransform}
          onOpenInnovationLab={() => setShowInnovationLab(true)}
          onSaveWorkspace={saveEngineeringWorkspace}
          onLoadWorkspace={loadEngineeringWorkspace}
          workspaceSaveNotice={workspaceSaveNotice}
          explodedFactor={explodedFactor}
          onUpdateExplodedFactor={(factor) => {
            const next = Math.max(0, Math.min(1, factor));
            setExplodedFactor(next);
            setIsExploded(next > 0.001);
            setSpatialMode(next > 0.001 ? 'EXPLODED' : 'INSPECTION');
          }}
          xrayEnabled={xrayEnabled}
          onToggleXray={() => setXrayEnabled(!xrayEnabled)}
          blueprintEnabled={blueprintEnabled}
          onToggleBlueprint={() => setBlueprintEnabled(!blueprintEnabled)}
          highlightedComponentId={highlightedComponentId}
          onHighlightComponent={setHighlightedComponentId}
          measurementMode={measurementMode}
          onToggleMeasurement={() => setMeasurementMode(!measurementMode)}
          v12Rpm={v12Rpm}
          onUpdateV12Rpm={setV12Rpm}
          v12Direction={v12Direction}
          onToggleV12Direction={() => setV12Direction(prev => (prev === 1 ? -1 : 1))}
          isMagnifierFocused={isMagnifierFocused}
          onToggleMagnifier={() => setIsMagnifierFocused(prev => !prev)}
          lodTier={lodTier}
          onUpdateLodTier={setLodTier}
        />
      </React.Suspense>
    )}

    {showInnovationLab && (
      <div data-quark-innovation-dialog className="fixed inset-0 z-[95] bg-white/92 backdrop-blur-2xl p-3 md:p-6 flex flex-col">
        <div className="flex items-center justify-between gap-3 mb-3 border-b border-blue-100 pb-3">
          <div className="font-mono text-xs md:text-sm tracking-[0.16em] font-semibold text-blue-800">ADVIS // INNOVATION WORKSHOP</div>
          <button type="button" onClick={() => setShowInnovationLab(false)} aria-label="Close innovation workshop" className="flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-blue-800 hover:bg-blue-50">
            <X size={15} /> CLOSE WORKSHOP
          </button>
        </div>
        <div className="min-h-0 flex-1">
          <React.Suspense fallback={<div className="py-12 text-center text-xs font-mono text-slate-400">Loading workshop…</div>}>
            <ParametricInnovationLab />
          </React.Suspense>
        </div>
      </div>
    )}

    {/* Connection Screen / Cinematic Boot Loader */}
    {(systemState === 'CONNECTING') && (
      <div className="absolute inset-0 z-50 bg-white/95 backdrop-blur-xl flex flex-col items-center justify-center font-mono">
        <div className="text-5xl font-bold tracking-[0.3em] text-blue-700 mb-8">
          A.D.V.I.S.
        </div>
        <div className="w-64 h-1 bg-blue-100 rounded-full overflow-hidden">
          <div className="h-full bg-blue-600 animate-pulse w-full"></div>
        </div>
        <div className="mt-4 text-blue-700 text-sm tracking-widest animate-pulse">
          INITIALIZING CORE PLEXUS...
        </div>
      </div>
    )}
  </div>
  </GestureProvider>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <SessionMoleculeProvider>
        <AppContent />
      </SessionMoleculeProvider>
    </AppErrorBoundary>
  );
}
