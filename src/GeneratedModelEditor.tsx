import React, { useMemo, useState } from 'react';
import type { EditableModel, ModelEditHistory, ModelEditAction, EditVector, EditFinish } from './AutonomousModelEngine/GeneratedModelEdits';
import { getPartTransform, modelDimensions } from './AutonomousModelEngine/GeneratedModelEdits';
import { SURFACE_PRESETS, type SurfacePresetId } from './AutonomousModelEngine/ModelMaterials';

type Props = { model:EditableModel;history:ModelEditHistory; selectedId:string|null; onSelect:(id:string|null)=>void; onEdit:(action:ModelEditAction)=>void; onClose:()=>void };
const inputClass='min-w-0 w-full rounded-md border border-blue-300/50 bg-slate-950/80 px-2 py-2 text-sm text-slate-100 outline-none focus:ring-2 focus:ring-cyan-400';
const buttonClass='rounded-md border border-blue-300/40 bg-blue-950/70 px-3 py-2 text-xs font-semibold text-cyan-100 hover:bg-blue-800/70 disabled:opacity-40 disabled:cursor-not-allowed';
const labelClass='text-xs text-slate-300';
const asFields=(values:number[])=>values.map(v=>String(Number(v.toFixed(5))));
const parseFields=(values:string[]):EditVector=>{
  if(values.some(v=>!v.trim()))throw new Error('Enter a value in every field.');
  const result=values.map(Number);
  if(result.some(v=>!Number.isFinite(v)))throw new Error('Enter finite numerical values.');
  return [result[0],result[1],result[2]];
};
function VectorFields({names,values,onChange}:{names:string[];values:string[];onChange:(v:string[])=>void}) {
  return <div className="grid grid-cols-3 gap-2">{names.map((name,i)=><label key={name} className={labelClass}>
    <span className="block mb-1">{name}</span>
    <input aria-label={name} type="number" step="any" className={inputClass} value={values[i]}
      onChange={event=>onChange(values.map((value,j)=>i===j?event.target.value:value))}/>
  </label>)}</div>;
}
function EditFields({model,history,partId,onEdit}:{model:EditableModel;history:ModelEditHistory;partId:string|null;onEdit:Props['onEdit']}) {
  const part=partId?model.parts.find(p=>p.id===partId):undefined;
  const snap=history.present;
  const patch=part?snap.parts[part.id]:undefined;
  const allColors=model.parts.map(p=>snap.parts[p.id]?.color??p.color);
  const sharedColor=allColors.every(c=>c===allColors[0])?allColors[0]:undefined;
  const allFinishes=model.parts.map(p=>snap.parts[p.id]?.finish??p.finish);
  const sharedFinish=allFinishes.every(f=>JSON.stringify(f)===JSON.stringify(allFinishes[0]))?allFinishes[0]:undefined;
  const currentColor=patch?.color??part?.color??sharedColor??'#708294';
  const currentFinish=patch?.finish??part?.finish??sharedFinish??{roughness:.42,metalness:.22,clearcoat:0};
  const transform=part?getPartTransform(part,snap):null;
  const dimensions=useMemo(()=>modelDimensions(model,snap,partId),[model,snap,partId]);
  const [size,setSize]=useState(()=>asFields(dimensions));
  const [position,setPosition]=useState(()=>asFields(transform?.position??[0,0,0]));
  const [rotation,setRotation]=useState(()=>asFields((transform?.rotation??[0,0,0]).map(v=>v*180/Math.PI)));
  const [color,setColor]=useState(currentColor);
  const [finish,setFinish]=useState<EditFinish>(currentFinish);
  const presetKey=Object.entries(SURFACE_PRESETS).find(([,preset])=>preset.finish.roughness===finish.roughness&&preset.finish.metalness===finish.metalness&&preset.finish.clearcoat===finish.clearcoat)?.[0]??'';
  const [lock,setLock]=useState(false);
  const [error,setError]=useState('');
  const perform=(fn:()=>ModelEditAction)=>{
    try{onEdit(fn());setError('');}
    catch(e){setError(e instanceof Error?e.message:'The edit could not be applied.');}
  };
  return <div className="space-y-4">
    <section className="space-y-2" aria-label="Dimensions">
      <div className="flex items-center justify-between gap-2"><h3 className="font-semibold text-sm text-white">Dimensions</h3><span className="text-xs text-slate-400">{model.units}</span></div>
      <VectorFields names={['Width (X)','Height (Y)','Depth (Z)']} values={size} onChange={next=>{
        if(lock) {
          const axis=next.findIndex((v,i)=>v!==size[i]);
          const factor=axis>=0?Number(next[axis])/dimensions[axis]:NaN;
          if(axis>=0&&next[axis].trim()&&Number.isFinite(factor)&&factor>0)next=asFields(dimensions.map(v=>v*factor));
        }
        setSize(next);
      }}/>
      <label className="flex gap-2 items-center text-xs text-slate-300"><input type="checkbox" checked={lock} onChange={e=>setLock(e.target.checked)}/> Keep proportions</label>
      <button type="button" className={buttonClass+' w-full'} onClick={()=>perform(()=>({type:'dimensions',partId,values:parseFields(size)}))}>Apply dimensions</button>
      <p className="text-[11px] leading-relaxed text-slate-400">{part?'Part-local size, before whole-model scaling.':'Assembled geometry bounds, independent of camera zoom and exploded view.'}</p>
    </section>
    {part&&transform&&<section className="space-y-2 border-t border-slate-700 pt-3" aria-label="Part placement">
      <h3 className="font-semibold text-sm text-white">Placement</h3>
      <VectorFields names={['Position X','Position Y','Position Z']} values={position} onChange={setPosition}/>
      <VectorFields names={['Rotation X °','Rotation Y °','Rotation Z °']} values={rotation} onChange={setRotation}/>
      <button type="button" className={buttonClass+' w-full'} onClick={()=>perform(()=>({type:'transform',partId:part.id,transform:{position:parseFields(position),rotation:parseFields(rotation).map(v=>v*Math.PI/180) as EditVector,scale:transform.scale}}))}>Apply placement</button>
    </section>}
    <section className="space-y-2 border-t border-slate-700 pt-3" aria-label="Appearance">
      <h3 className="font-semibold text-sm text-white">Appearance</h3>
      <label className="flex items-center gap-3 text-sm text-slate-200">Color <input type="color" aria-label="Choose color" value={color} onChange={e=>setColor(e.target.value)} className="h-9 w-16 cursor-pointer rounded border border-slate-500 bg-transparent"/><span className="font-mono text-xs">{color}{!part&&!sharedColor?' · mixed source colors':''}</span></label>
      <button type="button" className={buttonClass+' w-full'} onClick={()=>perform(()=>({type:'color',partId,color}))}>{part?'Apply part color':'Apply color to all parts'}</button>
      <label className="block text-xs text-slate-300">Surface preset
        <select aria-label="Surface preset" className={inputClass+' mt-1'} value={presetKey} onChange={event=>{
          const key=event.target.value as SurfacePresetId;
          if(Object.prototype.hasOwnProperty.call(SURFACE_PRESETS,key))setFinish({...SURFACE_PRESETS[key].finish});
        }}>
          <option value="">Custom finish</option>
          {Object.entries(SURFACE_PRESETS).map(([key,preset])=><option key={key} value={key}>{preset.label}</option>)}
        </select>
      </label>
      <p className="text-[11px] text-slate-400">Visual finish only; does not change color or physical material properties.</p>
      {(['roughness','metalness','clearcoat'] as const).map(key=><label className="block text-xs text-slate-300" key={key}><span className="flex justify-between capitalize">{key}<output>{finish[key].toFixed(2)}</output></span><input aria-label={key} type="range" min="0" max="1" step=".01" value={finish[key]} onChange={e=>setFinish({...finish,[key]:Number(e.target.value)})} className="w-full accent-cyan-400"/></label>)}
      <button type="button" className={buttonClass+' w-full'} onClick={()=>perform(()=>({type:'finish',partId,finish}))}>Apply surface finish</button>
    </section>
    <button type="button" className={buttonClass+' w-full'} onClick={()=>perform(()=>({type:'reset',partId}))}>{part?'Reset this part':'Reset all model edits'}</button>
    {error&&<p role="alert" className="rounded bg-red-950/80 p-2 text-xs text-red-200">{error}</p>}
  </div>;
}

export function GeneratedModelEditor({model,history,selectedId,onSelect,onEdit,onClose}:Props) {
  const selected=model.parts.some(p=>p.id===selectedId)?selectedId:null;
  // Remount the small form on a committed transaction, not on every input event.
  const transactionKey=JSON.stringify(history.present);
  return <section aria-label="Model editor" className="pointer-events-auto fixed right-3 top-16 z-[85] w-[min(360px,calc(100vw-24px))] max-h-[calc(100dvh-10rem)] overflow-y-auto rounded-xl border border-cyan-500/40 bg-slate-950/95 p-4 shadow-2xl backdrop-blur-xl text-slate-100 custom-scrollbar" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();onClose();}}}>
    <header className="flex items-start justify-between gap-2 pb-3 border-b border-slate-700">
      <div className="min-w-0"><p className="font-mono text-[10px] tracking-[.18em] text-cyan-300">LOCAL MODEL EDITOR</p><h2 className="font-semibold text-base break-words">{model.name}</h2></div>
      <button type="button" aria-label="Close model editor" className={buttonClass} onClick={onClose}>Close</button>
    </header>
    <div className="flex gap-2 my-3">
      <button type="button" className={buttonClass+' flex-1'} disabled={!history.past.length} onClick={()=>onEdit({type:'undo'})}>Undo edit</button>
      <button type="button" className={buttonClass+' flex-1'} disabled={!history.future.length} onClick={()=>onEdit({type:'redo'})}>Redo edit</button>
    </div>
    <label className="block mb-3 text-xs text-slate-300">Edit target
      <select aria-label="Edit target" value={selected??''} className={inputClass+' mt-1'} onChange={e=>onSelect(e.target.value||null)}>
        <option value="">Entire model</option>{model.parts.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
    </label>
    <p className="mb-3 text-xs text-slate-400 leading-relaxed">Edits change the rendered session model, not the source geometry. They are visual design changes, not certified engineering dimensions.</p>
    <EditFields key={(selected??'all')+transactionKey} model={model} history={history} partId={selected} onEdit={onEdit}/>
    <p role="status" className="mt-3 text-xs text-cyan-200">{history.past.length?'Edited locally · '+history.past.length+' undoable change(s)':'Original geometry · no edits'}</p>
  </section>;
}
