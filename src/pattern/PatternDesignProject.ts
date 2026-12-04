import { draftPattern, DEFAULT_MEASUREMENTS, DEFAULT_STYLE, MEASUREMENTS, STYLE_OPTIONS, type Measurements, type Style } from './drafting';

import { isFabricSwatch,type FabricSwatch } from './FabricSwatches';

export const PATTERN_PROJECT_LIMIT=16*1024;
export const PATTERN_LIBRARY_KEY='advis.pattern-library.v1';
export const PATTERN_LIBRARY_LIMIT=12;
export const PATTERN_PROJECT_KEY='advis.pattern-project.v1';
export const DEFAULT_EASE_SCALE=1;
export const DEFAULT_FABRIC_WIDTH=150;
export interface PatternDesignProject {
  schemaVersion:1;
  name:string;
  style:Style;
  measurements:Measurements;
  fabric:string;
  swatch:FabricSwatch;
  seamAllowanceCm:number;
  easeScale:number;
  fabricWidthCm:number;
}
const record=(v:unknown):Record<string,unknown>=>{
  if(!v||typeof v!=='object'||Array.isArray(v))throw new RangeError('Expected a pattern project object.');
  return v as Record<string,unknown>;
};
function bounded(v:unknown,min:number,max:number,label:string):number {
  if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)throw new RangeError(label+' must be '+min+' to '+max+'.');
  return v;
}
export function validatePatternDesign(value:unknown):PatternDesignProject{
  const raw=record(value);
  if(raw.schemaVersion!==1)throw new RangeError('Unsupported pattern project version.');
  if(typeof raw.name!=='string'||!raw.name.trim()||raw.name.length>80)throw new RangeError('Design name must contain 1 to 80 characters.');
  const styleRaw=record(raw.style),measurementsRaw=record(raw.measurements);
  const style={...DEFAULT_STYLE},measurements={...DEFAULT_MEASUREMENTS};
  for(const key of Object.keys(STYLE_OPTIONS) as Array<keyof Style>){
    const v=styleRaw[key];
    if(typeof v!=='string'||!Object.prototype.hasOwnProperty.call(STYLE_OPTIONS[key],v))throw new RangeError('Unknown '+key+' option.');
    Object.assign(style,{[key]:v});
  }
  for(const key of Object.keys(MEASUREMENTS) as Array<keyof Measurements>){
    const def=MEASUREMENTS[key];
    measurements[key]=bounded(measurementsRaw[key],def.min,def.max,def.label);
  }
  if(typeof raw.fabric!=='string'||!/^#[0-9a-f]{6}$/i.test(raw.fabric))throw new RangeError('Invalid fabric colour.');
  const swatch=raw.swatch??'solid';
  if(!isFabricSwatch(swatch))throw new RangeError('Unknown fabric appearance.');
  const seamAllowanceCm=bounded(raw.seamAllowanceCm,0,2.5,'Seam allowance');
  if(![0,1,1.5,2,2.5].includes(seamAllowanceCm))throw new RangeError('Unsupported seam allowance.');
  const easeScale=bounded(raw.easeScale,.5,2,'Ease multiplier');
  const fabricWidthCm=bounded(raw.fabricWidthCm,60,240,'Fabric width (cm)');
  // Reject combinations that cannot be drafted, not merely individually valid fields.
  draftPattern(style,measurements,{easeScale});
  return {schemaVersion:1,name:raw.name.trim(),style,measurements,fabric:raw.fabric.toLowerCase(),swatch,seamAllowanceCm,easeScale,fabricWidthCm};
}
export function serializePatternDesign(project:PatternDesignProject):string{
  return JSON.stringify(validatePatternDesign(project));
}
export function parsePatternDesign(text:string):PatternDesignProject{
  if(text.length>PATTERN_PROJECT_LIMIT)throw new RangeError('Pattern project exceeds the 16 KB import limit.');
  let raw:unknown;
  try{raw=JSON.parse(text);}catch{throw new RangeError('Pattern project is not valid JSON.');}
  return validatePatternDesign(raw);
}

export function parsePatternLibrary(text:string):PatternDesignProject[]{
  if(text.length>PATTERN_PROJECT_LIMIT*PATTERN_LIBRARY_LIMIT)throw new RangeError('Saved design collection exceeds its size limit.');
  let value:unknown;
  try{value=JSON.parse(text);}catch{throw new RangeError('Saved design collection is invalid JSON.');}
  const raw=record(value);
  if(raw.schemaVersion!==1||!Array.isArray(raw.projects)||raw.projects.length>PATTERN_LIBRARY_LIMIT)throw new RangeError('Invalid saved design collection.');
  const projects=raw.projects.map(validatePatternDesign);
  if(new Set(projects.map(p=>p.name.toLowerCase())).size!==projects.length)throw new RangeError('Saved design names must be unique.');
  return projects;
}
export function serializePatternLibrary(projects:PatternDesignProject[]):string{
  const text=JSON.stringify({schemaVersion:1,projects});
  return JSON.stringify({schemaVersion:1,projects:parsePatternLibrary(text)});
}
