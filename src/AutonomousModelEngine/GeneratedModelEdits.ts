import * as THREE from 'three';
import { ModelRegistry } from './ModelRegistry';
import { measureAssemblyBounds } from './AssemblyBounds';
import { physicalMetres } from './ModelMeasurements';
import { getSurfacePreset } from './ModelMaterials';

export type EditVector = [number, number, number];
export type EditTransform = { position: EditVector; rotation: EditVector; scale: EditVector };
export type EditFinish = { roughness: number; metalness: number; clearcoat: number };
export type PartEdit = { transform?: EditTransform; color?: string; finish?: EditFinish };
export type ModelEditSnapshot = { scale: EditVector; parts: Record<string, PartEdit> };
export type ModelEditHistory = { present: ModelEditSnapshot; past: ModelEditSnapshot[]; future: ModelEditSnapshot[] };
export type EditablePart = { id: string; name: string; color: string; finish: EditFinish; geometry: THREE.BufferGeometry; transform: EditTransform; size: EditVector };
export type EditableModel = { id: string; name: string; units: string; parts: EditablePart[] };
export type ModelEditAction =
  | { type: 'dimensions'; partId: string | null; values: EditVector }
  | { type: 'transform'; partId: string; transform: EditTransform }
  | { type: 'color'; partId: string | null; color: string }
  | { type: 'finish'; partId: string | null; finish: EditFinish }
  | { type: 'reset'; partId: string | null }
  | { type: 'undo' }
  | { type: 'redo' };

export const initialModelEditHistory = (): ModelEditHistory => ({ present: { scale: [1,1,1], parts: {} }, past: [], future: [] });
const MAX_HISTORY = 50;
const tuple = (v: number[]): EditVector => [v[0],v[1],v[2]];
const own = (value: object, key: string) => Object.prototype.hasOwnProperty.call(value,key);
const coefficient = (v: unknown, fallback: number): number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1 ? v : fallback;

export function describeEditableModel(modelId: string | null): EditableModel | null {
  if (!modelId || !modelId.startsWith('model_')) return null;
  const record = ModelRegistry.getModel(modelId);
  if (!record || record.category === 'CANONICAL' || !record.spatialObject.components.length) return null;
  const parts: EditablePart[] = [];
  for (const part of record.spatialObject.components) {
    // Do not substitute another model's identically named part.
    const geometry = ModelRegistry.getOwnGeometry(modelId,part.id);
    if (!geometry || !geometry.getAttribute('position')?.count || part.assetPath || part.cadAssetPath) return null;
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    if (!geometry.boundingBox) return null;
    const size = tuple(geometry.boundingBox.getSize(new THREE.Vector3()).toArray());
    if (size.some(n => !Number.isFinite(n) || n <= 1e-9)) return null;
    const pbr = geometry.userData.pbr ?? {};
    parts.push({ id:part.id, name:part.name, geometry, size,
      color: typeof part.color === 'string' && /^#[0-9a-f]{6}$/i.test(part.color) ? part.color : '#708294',
      finish:{roughness:coefficient(pbr.roughness,.42),metalness:coefficient(pbr.metalness,.22),clearcoat:coefficient(pbr.clearcoat,0)},
      transform:{position:tuple(part.position),rotation:tuple(part.rotation ?? [0,0,0]),scale:[1,1,1]} });
  }
  return { id:modelId,name:record.spatialObject.name,units:record.plan.objectType === 'THAR_ROXX_AUTOMOBILE'||record.plan.parameters.assembly?.value?.units==='m'?'m':'model units',parts };
}

export function getPartTransform(part: EditablePart, snapshot: ModelEditSnapshot): EditTransform {
  return (own(snapshot.parts,part.id) ? snapshot.parts[part.id].transform : undefined) ?? part.transform;
}

export function modelDimensions(model: EditableModel, snapshot: ModelEditSnapshot, partId: string | null): EditVector {
  if (partId) {
    const part=model.parts.find(p=>p.id===partId);
    if (!part) throw new Error('Select a part from this model.');
    return tuple(part.size.map((v,i)=>v*getPartTransform(part,snapshot).scale[i]));
  }
  // Measure actual vertex positions in assembled model coordinates, before
  // camera fitting, gesture manipulation and explosion. This includes rotated parts.
  const bounds=measureAssemblyBounds(model.parts.map(part=>({geometry:part.geometry,...getPartTransform(part,snapshot)})),snapshot.scale);
  return tuple(bounds.getSize(new THREE.Vector3()).toArray());
}

function validateTuple(value: EditVector, min: number, max: number, label: string) {
  if (!Array.isArray(value) || value.length!==3 || value.some(v=>typeof v!=='number'||!Number.isFinite(v)||v<min||v>max))
    throw new Error(label+' must contain three finite values from '+min+' to '+max+'.');
}
function validateScale(value: EditVector) { validateTuple(value,.01,100,'Scale factor'); }

export function applyModelEdit(model: EditableModel, history: ModelEditHistory, action: ModelEditAction): ModelEditHistory {
  if (action.type==='undo') {
    if (!history.past.length) return history;
    return {present:history.past[history.past.length-1],past:history.past.slice(0,-1),future:[history.present,...history.future].slice(0,MAX_HISTORY)};
  }
  if (action.type==='redo') {
    if (!history.future.length) return history;
    return {present:history.future[0],past:[...history.past.slice(-(MAX_HISTORY-1)),history.present],future:history.future.slice(1)};
  }
  const current=history.present;
  const next:ModelEditSnapshot={scale:tuple(current.scale),parts:{...current.parts}};
  const target = action.partId===null ? null : model.parts.find(p=>p.id===action.partId);
  if (action.partId!==null&&!target) throw new Error('Select a part from this model.');
  const ids = target ? [target.id] : model.parts.map(p=>p.id);
  function patch(id:string, value:PartEdit) {
    next.parts[id]={...(own(next.parts,id)?next.parts[id]:{}),...value};
  }
  switch(action.type) {
    case 'dimensions': {
      validateTuple(action.values,.0001,10000,'Dimensions');
      const measured=modelDimensions(model,current,action.partId);
      if(measured.some(v=>!Number.isFinite(v)||v<=1e-9))throw new Error('The current model has invalid dimensions.');
      const ratio=tuple(action.values.map((v,i)=>v/measured[i]));
      if(target) {
        const t=getPartTransform(target,current);
        const scale=tuple(t.scale.map((v,i)=>v*ratio[i]));validateScale(scale);
        patch(target.id,{transform:{...t,scale}});
      } else {
        next.scale=tuple(current.scale.map((v,i)=>v*ratio[i]));validateScale(next.scale);
      }
      break;
    }
    case 'transform': {
      validateTuple(action.transform.position,-10000,10000,'Position');
      validateTuple(action.transform.rotation,-Math.PI*20,Math.PI*20,'Rotation');
      validateScale(action.transform.scale);
      patch(action.partId,{transform:{position:tuple(action.transform.position),rotation:tuple(action.transform.rotation),scale:tuple(action.transform.scale)}});
      break;
    }
    case 'color':
      if(!/^#[0-9a-f]{6}$/i.test(action.color))throw new Error('Enter a six-digit hex color.');
      ids.forEach(id=>patch(id,{color:action.color.toLowerCase()}));break;
    case 'finish': {
      const {roughness,metalness,clearcoat}=action.finish;
      validateTuple([roughness,metalness,clearcoat],0,1,'Finish');
      ids.forEach(id=>patch(id,{finish:{roughness,metalness,clearcoat}}));break;
    }
    case 'reset':
      if(target) delete next.parts[target.id];
      else {next.scale=[1,1,1];next.parts={};}
      break;
  }
  if(JSON.stringify(next)===JSON.stringify(current))return history;
  return {present:next,past:[...history.past.slice(-(MAX_HISTORY-1)),current],future:[]};
}

const colors:Record<string,string>={red:'#c8333b',blue:'#2867ad',green:'#328359',white:'#f1f0e9',black:'#20252a',yellow:'#e9b949',orange:'#e98236',purple:'#8556aa',pink:'#e589ad',silver:'#aeb7bf',grey:'#737c85',gray:'#737c85',brown:'#986c48'};

export function parseModelEditCommand(query:string,model:EditableModel,snapshot:ModelEditSnapshot,selectedId:string|null):ModelEditAction|null {
  const q=query.trim().toLowerCase().replace(/[.!?]$/,'');
  const resolveTarget=(scope:string):string|null=>{
    if(scope==='model'||scope==='whole model'||scope==='it'||scope==='the model')return null;
    if(scope==='selected part'||scope==='the selected part') {
      if(!selectedId||!model.parts.some(p=>p.id===selectedId))throw new Error('Select a part first.');
      return selectedId;
    }
    if(scope.startsWith('part ')) {
      const name=scope.slice(5).trim();
      const matches=model.parts.filter(p=>p.id.toLowerCase()===name||p.name.toLowerCase()===name);
      if(matches.length!==1)throw new Error(matches.length?'Part name is ambiguous; use the exact part ID.':'No part with that exact name or ID in this model.');
      return matches[0].id;
    }
    throw new Error('Select the model or a specific part.');
  };
  if(q==='undo model edit')return {type:'undo'};
  if(q==='redo model edit')return {type:'redo'};
  if(q==='reset model edits')return {type:'reset',partId:null};
  const paint=/^(?:paint|make)\s+(it|model|the model|whole model|selected part|the selected part|part .+?)\s+(?:to\s+)?(#[0-9a-f]{6}|[a-z]+)$/.exec(q);
  const recolor=/^change (?:the )?color to (#[0-9a-f]{6}|[a-z]+)$/.exec(q);
  if(paint||recolor) {
    const color=paint?.[2]??recolor![1];
    const hex=color.startsWith('#')?color:Object.prototype.hasOwnProperty.call(colors,color)?colors[color]:undefined;
    if(!hex)throw new Error('Use a supported color name or a six-digit hex color.');
    return {type:'color',partId:paint?resolveTarget(paint[1]):null,color:hex};
  }
  const material=/^set (model|the model|whole model|selected part|the selected part|part .+?) (?:material|finish) to (.+)$/.exec(q);
  if(material){
    const preset=getSurfacePreset(material[2]);
    if(!preset)throw new Error('Unknown surface preset. Try steel, aluminium, plastic, ceramic, wood, rubber, fabric, copper or brass.');
    return {type:'finish',partId:resolveTarget(material[1]),finish:preset.finish};
  }
  const dim=/^set (model|the model|whole model|selected part|the selected part|part .+?) (width|height|depth|length) to ([-+]?(?:\d+(?:\.\d*)?|\.\d+))\s*(mm|cm|m|in|inch|inches)?$/.exec(q);
  if(dim) {
    const partId=resolveTarget(dim[1]),values=modelDimensions(model,snapshot,partId);
    if(dim[4]&&model.units!=='m')throw new Error('This model has abstract units. Generate it with a physical measurement before using mm, cm, m or inches.');
    const value=dim[4]?physicalMetres(Number(dim[3]),dim[4]):Number(dim[3]);
    values[dim[2]==='width'?0:dim[2]==='height'?1:2]=value;
    return {type:'dimensions',partId,values};
  }
  return null;
}
