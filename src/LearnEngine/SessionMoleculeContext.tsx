import React, { createContext, useContext, useState, useMemo, useCallback, useRef } from 'react';
import * as THREE from 'three';
import {
  MoleculeData,
  AtomData,
  BondData,
  MOLECULE_REGISTRY,
  createSingleAtomMolecule,
  addAtomToMolecule,
  removeAtomFromMolecule,
  setBondOrderInMolecule,
  cloneMoleculeData
} from './MolecularEngine';
import { molecularEditError, validateMolecularGraph, MolecularAnalysisResult } from './ValenceValidator';
import { resolveChemistryStructure, ChemistryResolutionError } from './ChemistryResolver';

export type MolecularSourceType = 'EMPTY' | 'CUSTOM_BUILDER' | 'LIBRARY_DERIVATIVE' | 'REMOTE_REFERENCE';
type MoleculeLoadStatus = 'IDLE' | 'LOADING' | 'READY' | 'ERROR';

export interface StructuredMolecularAction {
  type: 
    | 'INITIALIZE_BUILDER'
    | 'ADD_ATOM'
    | 'REMOVE_ATOM'
    | 'ADD_BOND'
    | 'REMOVE_BOND'
    | 'CHANGE_BOND_ORDER'
    | 'SET_FORMAL_CHARGE'
    | 'SELECT_ELEMENT'
    | 'RESTORE_LAST'
    | 'CLEAR_BUILDER'
    | 'LOAD_CANONICAL'
    | 'ANALYZE_STRUCTURE'
    | 'CLOSE';
  targetElement?: string;
  targetAtomId?: string;
  targetAtomIds?: string[];
  targetBondId?: string;
  bondOrder?: number;
  bondType?: 'covalent' | 'ionic' | 'hydrogen' | 'aromatic';
  parentAtomId?: string;
  canonicalFormula?: string;
  elementPair?: [string, string];
  allBonds?: boolean;
  ordinal?: number;
  explanationContext?: string;
}

export interface SessionMoleculeState {
  molecule: MoleculeData | null;
  selectedAtomId: string | null;
  selectedBondId: string | null;
  lastAddedAtomId: string | null;
  lastRemovedAtom: { atom: AtomData; bonds: BondData[] } | null;
  source: MolecularSourceType;
  canonicalOriginFormula: string | null;
  analysis: MolecularAnalysisResult | null;
  isSessionActive: boolean;
  moleculeLoadStatus: MoleculeLoadStatus;
  moleculeLoadError: string | null;
  actionHistory: Array<{ action: string; snapshot: MoleculeData; timestamp: number }>;
}

export interface SessionMoleculeContextType extends SessionMoleculeState {
  undoEdit: () => boolean;
  coordinateSource: React.MutableRefObject<string>;
  editError: string | null;
  loadFailure: React.MutableRefObject<{message: string; ambiguous: boolean} | null>;
  initializeBuilder: (element?: string) => void;
  loadCanonical: (formula: string) => Promise<boolean>;
  addAtom: (element: string, parentAtomId?: string, bondOrder?: number) => string;
  removeAtom: (atomId?: string) => void;
  changeBondOrder: (target: { bondId?: string; atomA?: string; atomB?: string; allBonds?: boolean; elementPair?: [string, string] }, newOrder: number) => void;
  restoreLastRemoved: () => boolean;
  selectAtom: (atomId: string | null) => void;
  selectBond: (bondId: string | null) => void;
  clearBuilder: () => void;
  closeSession: () => void;
  executeStructuredAction: (action: StructuredMolecularAction) => { success: boolean; message?: string; analysis?: MolecularAnalysisResult };
  getMolecularContextForAI: () => any;
}

const SessionMoleculeContext = createContext<SessionMoleculeContextType | null>(null);

export const SessionMoleculeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [molecule, setMolecule] = useState<MoleculeData | null>(null);
  const [selectedAtomId, setSelectedAtomId] = useState<string | null>(null);
  const [selectedBondId, setSelectedBondId] = useState<string | null>(null);
  const [lastAddedAtomId, setLastAddedAtomId] = useState<string | null>(null);
  const [lastRemovedAtom, setLastRemovedAtom] = useState<{ atom: AtomData; bonds: BondData[] } | null>(null);
  const [source, setSource] = useState<MolecularSourceType>('EMPTY');
  const [canonicalOriginFormula, setCanonicalOriginFormula] = useState<string | null>(null);
  const [isSessionActive, setIsSessionActive] = useState<boolean>(false);
  const [moleculeLoadStatus, setMoleculeLoadStatus] = useState<MoleculeLoadStatus>('IDLE');
  const [moleculeLoadError, setMoleculeLoadError] = useState<string | null>(null);
  const [actionHistory, setActionHistory] = useState<Array<{ action: string; snapshot: MoleculeData; timestamp: number }>>([]);
  const loadFailure = useRef<{message: string; ambiguous: boolean} | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const coordinateSource = useRef('');
  const undoEdit = () => {
    if (!molecule || actionHistory.length < 2) return false;
    const previous = cloneMoleculeData(actionHistory[actionHistory.length - 2].snapshot);
    const provider = previous.metadata?.source;
    setSource(provider === 'advis-local-registry' ? 'LIBRARY_DERIVATIVE' : provider === 'pubchem' ? 'REMOTE_REFERENCE' : 'CUSTOM_BUILDER');
    setActionHistory(actionHistory.slice(0,-1));
    setSelectedAtomId(null);
    setSelectedBondId(null);
    setLastAddedAtomId(null);
    setLastRemovedAtom(null);
    setEditError(null);
    setMolecule(previous);
    return true;
  };
  const rejected = useRef<string | null>(null);
  const reject = (reason: string) => {
    rejected.current = reason;
    setEditError(reason);
    return '';
  };
  const acceptEdit = (draft: MoleculeData) => {
    const error = molecule && molecularEditError(molecule, draft);
    if (error) return reject(error);
    rejected.current = null;
    setEditError(null);
    // Source identity, validation and geometry describe only the unmodified graph.
    draft.metadata = { source: 'builder', coordinateType: 'edited_3d' };
    draft.geometry = undefined;
    setSource('CUSTOM_BUILDER');
    setMolecule(draft);
    return true;
  };
  const moleculeLoadRequestRef = useRef(0);

  // Compute live real-time analysis whenever molecule changes
  const analysis = useMemo<MolecularAnalysisResult | null>(() => {
    if (!molecule) return null;
    return validateMolecularGraph(molecule);
  }, [molecule]);

  const pushHistory = (actionName: string, state: MoleculeData) => {
    setActionHistory(prev => [...prev.slice(-10), { action: actionName, snapshot: cloneMoleculeData(state), timestamp: Date.now() }]);
  };

  /**
   * Initializes a single-atom custom builder session.
   */
  const initializeBuilder = useCallback((element: string = 'C') => {
    moleculeLoadRequestRef.current += 1;
    loadFailure.current = null;
    setEditError(null);
    const initial = createSingleAtomMolecule(element);
    setMolecule(initial);
    setSelectedAtomId('atom_0');
    setSelectedBondId(null);
    setLastAddedAtomId('atom_0');
    setLastRemovedAtom(null);
    setSource('CUSTOM_BUILDER');
    setCanonicalOriginFormula(null);
    setIsSessionActive(true);
    setMoleculeLoadStatus('READY');
    setMoleculeLoadError(null);
    setActionHistory([{ action: `INITIALIZE_${element}`, snapshot: cloneMoleculeData(initial), timestamp: Date.now() }]);
  }, []);

  /**
   * Resolve and load a structure through the shared chemistry provider contract.
   * Local registry and PubChem results are validated before they enter the session.
   */
  const loadCanonical = useCallback(async (query: string): Promise<boolean> => {
    const requestId = ++moleculeLoadRequestRef.current;
    loadFailure.current = null;
    setEditError(null);
    const requested = query.trim();
    if (!requested) {
      setMoleculeLoadStatus('ERROR');
      setMoleculeLoadError('Enter a compound name or an exact structure identifier.');
      setIsSessionActive(false);
      return false;
    }

    setMoleculeLoadStatus('LOADING');
    setMoleculeLoadError(null);
    try {
      const structure = await resolveChemistryStructure(requested);
      if (requestId !== moleculeLoadRequestRef.current) return false;
      if (structure.coordinates.dimension !== 3) {
        throw new Error('The resolved structure has 2D coordinates. A verified or explicitly generated 3D conformer is required for this molecular canvas.');
      }

      const atoms: AtomData[] = structure.graph.atoms.map(atom => ({
        id: atom.id,
        element: atom.element,
        position: new THREE.Vector3(atom.x, atom.y, atom.z),
        charge: atom.charge ?? 0,
        ...(atom.isotope !== undefined ? { isotope: atom.isotope } : {}),
        ...(atom.stereo ? { stereo: atom.stereo } : {}),
        metadata: {
          ...(atom.metadata || {}),
          ...(atom.sourceIndex !== undefined ? { sourceIndex: atom.sourceIndex } : {}),
          coordinateKind: structure.coordinates.kind,
          coordinateUnits: structure.coordinates.units,
          provider: structure.provenance.provider
        }
      }));

      const atomMap = new Map(atoms.map(atom => [atom.id, atom]));
      const bonds: BondData[] = structure.graph.bonds.map(bond => {
        const atomA = atomMap.get(bond.atomA);
        const atomB = atomMap.get(bond.atomB);
        if (!atomA || !atomB) {
          throw new Error('The validated structure contains a bond to an atom that is not present.');
        }
        return {
          id: bond.id,
          atomA: bond.atomA,
          atomB: bond.atomB,
          order: bond.order,
          length: typeof bond.length === 'number' && Number.isFinite(bond.length)
            ? bond.length
            : atomA.position.distanceTo(atomB.position),
          type: bond.type,
          ...(bond.stereo ? { stereo: bond.stereo } : {}),
          ...(bond.sourceIndex !== undefined ? { sourceIndex: bond.sourceIndex } : {}),
          ...(bond.metadata ? { metadata: bond.metadata } : {})
        };
      });

      const isLocalLibrary = structure.provenance.provider === 'advis-local-registry';
      const identity = structure.identity;
      const data: MoleculeData = {
        atoms,
        bonds,
        functionalGroups: structure.graph.functionalGroups || [],
        geometry: structure.geometry,
        metadata: {
          ...identity,
          source: structure.provenance.provider,
          sourceUrl: structure.provenance.sourceUrl,
          coordinateType: structure.coordinates.kind,
          coordinateUnits: structure.coordinates.units,
          provenance: structure.provenance,
          validation: structure.validation,
          structureResult: structure
        },
        animationProfile: 'NORMAL'
      };

      coordinateSource.current = [structure.coordinates.kind.replace(/_/g,' '), structure.provenance.provider, structure.provenance.sourceUrl].filter(Boolean).join(' · ');
      setMolecule(data);
      setSelectedAtomId(null);
      setSelectedBondId(null);
      setLastAddedAtomId(null);
      setLastRemovedAtom(null);
      setSource(isLocalLibrary ? 'LIBRARY_DERIVATIVE' : 'REMOTE_REFERENCE');
      setCanonicalOriginFormula(identity.formula);
      setIsSessionActive(true);
      setMoleculeLoadStatus('READY');
      setMoleculeLoadError(null);
      setActionHistory([{
        action: `LOAD_${structure.provenance.provider.toUpperCase()}_${identity.formula}`,
        snapshot: cloneMoleculeData(data),
        timestamp: Date.now()
      }]);
      return true;
    } catch (error: any) {
      if (requestId !== moleculeLoadRequestRef.current) return false;
      const baseMessage = error?.message || 'Unable to resolve a validated 3D molecular structure.';
      const candidates = error instanceof ChemistryResolutionError && error.candidates?.length
        ? ' Candidates: ' + error.candidates
            .map(item => [
              item.name,
              item.formula,
              item.cid ? 'CID:' + item.cid : item.identifier ? 'Local key: ' + item.identifier : item.provider
            ].filter(Boolean).join(' — '))
            .join('; ')
        : '';
      setMolecule(null);
      setSelectedAtomId(null);
      setSelectedBondId(null);
      setLastAddedAtomId(null);
      setLastRemovedAtom(null);
      setIsSessionActive(false);
      setMoleculeLoadStatus('ERROR');
      loadFailure.current = {message: baseMessage + candidates, ambiguous: Boolean(candidates) || (error instanceof ChemistryResolutionError && error.status === 409)};
      setMoleculeLoadError(baseMessage + candidates);
      return false;
    }
  }, []);
  /**
   * Adds an atom to the active graph.
   */
  const addAtom = useCallback((element: string, parentAtomId?: string, bondOrder: number = 1): string => {
    if (![1,2,3].includes(bondOrder)) return reject('Choose a single, double or triple bond.');
    const currentMolecule = molecule;
    if (!currentMolecule || currentMolecule.atoms.length === 0) {
      const newMol = createSingleAtomMolecule(element);
      setMolecule(newMol);
      setSelectedAtomId('atom_0');
      setLastAddedAtomId('atom_0');
      setSource('CUSTOM_BUILDER');
      setIsSessionActive(true);
      pushHistory(`ADD_${element}`, newMol);
      return 'atom_0';
    }

    // Determine target parent if not explicitly provided
    let target = parentAtomId || selectedAtomId;
    if (target) {
      const exact = currentMolecule.atoms.find(a => a.id === target);
      const matches = exact ? [exact] : currentMolecule.atoms.filter(a => a.element.toUpperCase() === target!.toUpperCase());
      if (matches.length > 1) return reject('Several atoms match. Select the exact atom first.');
      const [matched] = matches;
      if (!matched) return reject('Select an atom in the current molecule first.');
      target = matched.id;
    }
    if (!target) {
      const centers = currentMolecule.atoms.filter(a => a.element !== 'H');
      if (centers.length !== 1 && currentMolecule.atoms.length > 1) return reject('Select which atom should receive the new bond first.');
      target = centers[0]?.id || currentMolecule.atoms[0].id;
    }

    const { updatedMolecule, addedAtomId, addedBondId } = addAtomToMolecule(currentMolecule, element, target, bondOrder);
    if (!acceptEdit(updatedMolecule)) return '';
    setSelectedAtomId(addedAtomId);
    if (addedBondId) setSelectedBondId(addedBondId);
    setLastAddedAtomId(addedAtomId);
    setIsSessionActive(true);
    pushHistory(`ADD_${element}`, updatedMolecule);
    return addedAtomId;
  }, [molecule, selectedAtomId]);

  /**
   * Removes an atom from the active graph.
   */
  const removeAtom = useCallback((atomId?: string) => {
    if (!molecule || molecule.atoms.length === 0) return;

    let targetId = atomId || selectedAtomId || lastAddedAtomId;
    if (!targetId && molecule.atoms.length > 0) {
      // Default to the last atom in the array
      targetId = molecule.atoms[molecule.atoms.length - 1].id;
    }

    if (!targetId) return;

    const { updatedMolecule, removedAtom: removed, removedBonds } = removeAtomFromMolecule(molecule, targetId);
    
    if (!removed) return;
    setLastRemovedAtom({ atom: removed, bonds: removedBonds });
    acceptEdit(updatedMolecule);
    setSelectedAtomId(null);
    setSelectedBondId(null);
    pushHistory(`REMOVE_${targetId}`, updatedMolecule);
  }, [molecule, selectedAtomId, lastAddedAtomId]);

  /**
   * Changes bond order between atoms.
   */
  const changeBondOrder = useCallback((
    target: { bondId?: string; atomA?: string; atomB?: string; allBonds?: boolean; elementPair?: [string, string] },
    newOrder: number
  ) => {
    if (!molecule) return;
    if (![1,2,3].includes(newOrder)) {
      reject('Choose a single, double or triple bond.');
      return;
    }
    const updated = setBondOrderInMolecule(molecule, target, newOrder);
    if (!updated.bonds.some((bond, index) => bond.order !== molecule.bonds[index].order)) {
      reject('No matching bond needs this change. Select a different bond or order.');
      return;
    }
    if (!acceptEdit(updated)) return;
    pushHistory(`CHANGE_BOND_ORDER_${newOrder}`, updated);
  }, [molecule]);

  /**
   * Restores the most recently removed atom and its bonds.
   */
  const restoreLastRemoved = useCallback((): boolean => {
    if (!lastRemovedAtom || !molecule) return false;

    if (molecule.atoms.some(a => a.id === lastRemovedAtom.atom.id)) {
      reject('That atom identifier has been reused. Restore is unavailable.');
      return false;
    }
    const updated = cloneMoleculeData(molecule);
    // Add atom back
    updated.atoms.push({
      ...lastRemovedAtom.atom,
      position: lastRemovedAtom.atom.position.clone()
    });

    // Add back bonds where both atoms exist in the updated graph
    lastRemovedAtom.bonds.forEach(b => {
      const existsA = updated.atoms.some(a => a.id === b.atomA);
      const existsB = updated.atoms.some(a => a.id === b.atomB);
      if (existsA && existsB && !updated.bonds.some(ob => ob.id === b.id)) {
        updated.bonds.push({ ...b });
      }
    });

    if (!acceptEdit(updated)) return false;
    setSelectedAtomId(lastRemovedAtom.atom.id);
    setLastAddedAtomId(lastRemovedAtom.atom.id);
    setLastRemovedAtom(null);
    pushHistory(`RESTORE_${lastRemovedAtom.atom.element}`, updated);
    return true;
  }, [lastRemovedAtom, molecule]);

  /**
   * Clear the active builder.
   */
  const clearBuilder = useCallback(() => {
    moleculeLoadRequestRef.current += 1;
    loadFailure.current = null;
    setEditError(null);
    setMolecule(null);
    setSelectedAtomId(null);
    setSelectedBondId(null);
    setLastAddedAtomId(null);
    setLastRemovedAtom(null);
    setSource('EMPTY');
    setCanonicalOriginFormula(null);
    setIsSessionActive(false);
    setMoleculeLoadStatus('IDLE');
    setMoleculeLoadError(null);
    setActionHistory([]);
  }, []);

  /**
   * Closes the session completely.
   */
  const closeSession = useCallback(() => {
    clearBuilder();
  }, [clearBuilder]);

  /**
   * Selects an atom by ID.
   */
  const selectAtom = useCallback((atomId: string | null) => {
    setSelectedAtomId(atomId);
    if (atomId) setSelectedBondId(null);
  }, []);

  /**
   * Selects a bond by ID.
   */
  const selectBond = useCallback((bondId: string | null) => {
    setSelectedBondId(bondId);
    if (bondId) setSelectedAtomId(null);
  }, []);

  /**
   * Executes a structured molecular action from conversational AI.
   */
  const executeStructuredAction = useCallback((action: StructuredMolecularAction): { success: boolean; message?: string; analysis?: MolecularAnalysisResult } => {
    rejected.current = null;
    switch (action.type) {
      case 'INITIALIZE_BUILDER': {
        const el = action.targetElement || 'C';
        initializeBuilder(el);
        return { success: true, message: `Displaying ${el.toUpperCase()} atom.` };
      }

      case 'LOAD_CANONICAL': {
        if (action.canonicalFormula) {
          loadCanonical(action.canonicalFormula);
          return { success: true, message: `Loaded canonical ${action.canonicalFormula}.` };
        }
        return { success: false, message: 'No formula specified.' };
      }

      case 'ADD_ATOM': {
        const el = action.targetElement || 'O';
        const parent = action.parentAtomId || selectedAtomId;
        const bondOrder = action.bondOrder || 1;
        const addedId = addAtom(el, parent || undefined, bondOrder);
        if (!addedId) return { success: false, message: rejected.current ?? 'Select an atom first.' };
        return { success: true, message: `Added ${el.toUpperCase()} atom (${addedId}).` };
      }

      case 'REMOVE_ATOM': {
        let targetId = action.targetAtomId;
        
        // Handle contextual targets
        if (!targetId && action.targetElement && molecule) {
          // Find matching atoms by element
          const matching = molecule.atoms.filter(a => a.element.toUpperCase() === action.targetElement!.toUpperCase());
          if (matching.length > 1 && !action.ordinal) return {success:false, message:'More than one atom matches. Specify which one to remove.'};
          if (!matching.length || (action.ordinal && action.ordinal > matching.length)) return {success:false, message:'No matching atom.'};
          if (matching.length > 0) {
            if (action.ordinal && action.ordinal <= matching.length) {
              targetId = matching[action.ordinal - 1].id;
            } else {
              targetId = matching[matching.length - 1].id;
            }
          }
        }

        targetId ??= selectedAtomId ?? undefined;
        if (!targetId || !molecule?.atoms.some(atom => atom.id === targetId)) return {success:false, message:'Select an atom to remove first.'};
        removeAtom(targetId);
        return { success: true, message: `Removed atom.` };
      }

      case 'CHANGE_BOND_ORDER': {
        const newOrder = action.bondOrder ?? 2;
        const bondId = action.ordinal ? molecule?.bonds[action.ordinal - 1]?.id : action.targetBondId || selectedBondId;
        if (!molecule || (!action.allBonds && !action.elementPair && !bondId)) return {success:false, message:'Select a bond first.'};
        if (![1, 2, 3].includes(newOrder)) return {success:false, message:'Choose a single, double or triple bond.'};
        changeBondOrder({bondId: action.elementPair ? undefined : bondId || undefined, allBonds: action.allBonds, elementPair: action.elementPair}, newOrder);
        return rejected.current ? {success:false, message:rejected.current} : {success:true, message:'Bond order set to ' + newOrder + '.'};
      }

      case 'RESTORE_LAST': {
        const ok = restoreLastRemoved();
        return { success: ok, message: ok ? 'Restored previously removed atom.' : 'No recently removed atom to restore.' };
      }

      case 'SELECT_ELEMENT': {
        if (action.targetAtomId) {
          selectAtom(action.targetAtomId);
          return { success: true, message: `Selected atom ${action.targetAtomId}.` };
        } else if (action.targetElement && molecule) {
          const matching = molecule.atoms.filter(a => a.element.toUpperCase() === action.targetElement!.toUpperCase());
          if (matching.length > 0) {
            const idx = (action.ordinal && action.ordinal <= matching.length) ? action.ordinal - 1 : 0;
            selectAtom(matching[idx].id);
            return { success: true, message: `Selected ${matching[idx].element} atom (${matching[idx].id}).` };
          }
        }
        return { success: false, message: 'Target atom not found.' };
      }

      case 'CLEAR_BUILDER':
      case 'CLOSE': {
        clearBuilder();
        return { success: true, message: 'Molecular workspace closed.' };
      }

      case 'ANALYZE_STRUCTURE': {
        if (molecule) {
          const res = validateMolecularGraph(molecule);
          return { success: true, message: res.educationalSummary, analysis: res };
        }
        return { success: false, message: 'No active molecule to analyze.' };
      }

      default:
        return { success: false, message: `Unknown action: ${(action as any).type}` };
    }
  }, [initializeBuilder, loadCanonical, addAtom, removeAtom, changeBondOrder, restoreLastRemoved, selectAtom, clearBuilder, molecule, selectedAtomId, selectedBondId]);

  /**
   * Produces a rich, concise molecular context object to send to the server/Gemini.
   */
  const getMolecularContextForAI = useCallback(() => {
    if (!molecule || molecule.atoms.length === 0) return null;

    const currentAnalysis = analysis || validateMolecularGraph(molecule);

    return {
      isActive: true,
      source,
      canonicalOriginFormula,
      formula: currentAnalysis.formula,
      totalAtoms: molecule.atoms.length,
      totalBonds: molecule.bonds.length,
      estimatedGeometry: currentAnalysis.estimatedGeometry,
      estimatedHybridization: currentAnalysis.estimatedHybridization,
      warnings: currentAnalysis.warnings,
      atoms: molecule.atoms.map((a, idx) => ({
        id: a.id,
        element: a.element,
        orderIndex: idx + 1,
        bondsCount: molecule.bonds.filter(b => b.atomA === a.id || b.atomB === a.id).length
      })),
      bonds: molecule.bonds.map(b => ({
        id: b.id,
        atomA: b.atomA,
        atomB: b.atomB,
        order: b.order
      })),
      selectedAtomId,
      selectedBondId,
      lastAddedAtomId,
      lastRemovedAtom: lastRemovedAtom ? { element: lastRemovedAtom.atom.element, id: lastRemovedAtom.atom.id } : null
    };
  }, [molecule, analysis, source, canonicalOriginFormula, selectedAtomId, selectedBondId, lastAddedAtomId, lastRemovedAtom]);

  return (
    <SessionMoleculeContext.Provider
      value={{
        molecule,
        selectedAtomId,
        selectedBondId,
        lastAddedAtomId,
        lastRemovedAtom,
        source,
        canonicalOriginFormula,
        analysis,
        isSessionActive,
        moleculeLoadStatus,
        moleculeLoadError,
        actionHistory,
        editError,
        undoEdit,
        coordinateSource,
        loadFailure,
        initializeBuilder,
        loadCanonical,
        addAtom,
        removeAtom,
        changeBondOrder,
        restoreLastRemoved,
        selectAtom,
        selectBond,
        clearBuilder,
        closeSession,
        executeStructuredAction,
        getMolecularContextForAI
      }}
    >
      {children}
    </SessionMoleculeContext.Provider>
  );
};

export function useSessionMolecule(): SessionMoleculeContextType {
  const ctx = useContext(SessionMoleculeContext);
  if (!ctx) {
    throw new Error('useSessionMolecule must be used within a SessionMoleculeProvider');
  }
  return ctx;
}
