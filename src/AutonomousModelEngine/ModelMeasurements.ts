/** Explicit physical units only; unknown model units are never assumed metres. */
export const PHYSICAL_UNIT_FACTORS={mm:.001,cm:.01,m:1,in:.0254,inch:.0254,inches:.0254} as const;
export function physicalMetres(value:number,unit:string):number{
  const key=unit.toLowerCase();
  if(!Object.prototype.hasOwnProperty.call(PHYSICAL_UNIT_FACTORS,key)||!Number.isFinite(value))
    throw new Error('Use a finite measurement in mm, cm, m or inches.');
  const metres=value*PHYSICAL_UNIT_FACTORS[key as keyof typeof PHYSICAL_UNIT_FACTORS];
  if(!Number.isFinite(metres))throw new Error('Measurement is out of range.');
  return metres;
}

export type StraightPipeDimensions={outerDiameter:number;length:number;wallThickness:number};
/**
 * This is a bounded explicit constraint grammar, not free-form CAD inference.
 * All three measurements are required, so an engineering dimension is never guessed.
 */
export function parseStraightPipeDimensions(text:string):StraightPipeDimensions{
  const pieces=text.trim().replace(/\s*,\s*and\s+/gi,',').replace(/\s+and\s+/gi,',').split(',');
  const result:Partial<StraightPipeDimensions>={};
  const names:Record<string,keyof StraightPipeDimensions>={
    'outer diameter':'outerDiameter',length:'length','wall thickness':'wallThickness',
  };
  for(const piece of pieces){
    const m=/^\s*(outer diameter|length|wall thickness)\s*(?:of\s+|=\s*|:\s*)?([-+]?(?:\d+(?:\.\d*)?|\.\d+))\s*(mm|cm|m|in|inch|inches)\s*$/i.exec(piece);
    if(!m)throw new Error('Specify outer diameter, length and wall thickness with units, separated by commas or "and".');
    const key=names[m[1].toLowerCase()];
    if(result[key]!==undefined)throw new Error('Duplicate pipe measurement: '+m[1]+'.');
    result[key]=physicalMetres(Number(m[2]),m[3]);
  }
  const {outerDiameter,length,wallThickness}=result;
  if(outerDiameter===undefined||length===undefined||wallThickness===undefined)
    throw new Error('Pipe dimensions require outer diameter, length and wall thickness.');
  if(outerDiameter<.001||outerDiameter>100||length<.001||length>100||wallThickness<.0001||wallThickness>=outerDiameter/2||outerDiameter/2-wallThickness<.0001)
    throw new Error('Pipe dimensions must be positive, within the supported size range, and leave a bore of at least 0.2 mm.');
  return {outerDiameter,length,wallThickness};
}
