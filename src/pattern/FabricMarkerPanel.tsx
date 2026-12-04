import { useMemo } from 'react';
import { buildFabricMarker, fabricMarkerSvg } from './FabricMarker';
import type { Pattern } from './drafting';

export function FabricMarkerPanel({pattern,width,onWidth,seam}:{pattern:Pattern;width:string;onWidth:(v:string)=>void;seam:number}){
  const result=useMemo(()=>{
    try{return {marker:buildFabricMarker(pattern,Number(width),seam),error:''};}
    catch(e){return {marker:null,error:e instanceof Error?e.message:'Unable to lay out fabric.'};}
  },[pattern,width,seam]);
  const marker=result.marker;
  const svg=marker?fabricMarkerSvg(marker):'';
  const download=()=>{
    const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
    const a=document.createElement('a');a.href=url;a.download='advis-fabric-marker.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),0);
  };
  return <section aria-label="Fabric cutting layout" className="space-y-3 rounded-xl border p-3" style={{borderColor:'var(--advis-border)',background:'var(--advis-surface)'}}>
    <div><h3 className="font-semibold">Fabric cutting layout</h3><p className="text-xs" style={{color:'var(--advis-text-muted)'}}>Upright, conservative cut layout with allowance and spacing. Not optimized nesting or a production marker.</p></div>
    <label className="block text-sm">Fabric width (cm)<input type="number" min={60} max={240} step="any" inputMode="decimal" value={width} onChange={e=>onWidth(e.currentTarget.value)} className="advis-field mt-1 min-h-11 w-full px-3"/></label>
    {marker?<><div className="grid grid-cols-2 gap-2 text-sm">
      <div><span className="text-xs" style={{color:'var(--advis-text-muted)'}}>Estimated fabric</span><p className="text-lg font-semibold" data-testid="marker-length">{(marker.lengthCm/100).toFixed(3)} m</p></div>
      <div><span className="text-xs" style={{color:'var(--advis-text-muted)'}}>Cut area / fabric area</span><p className="text-lg font-semibold">{(marker.utilization*100).toFixed(1)}%</p></div></div>
      <p className="text-sm" data-testid="marker-pieces">{marker.pieces.length} cut pieces · {marker.widthCm} cm width</p>
      <div className="max-h-[55dvh] overflow-auto rounded-md bg-[#faf7ed] p-1"><img alt="Fabric marker with separate upright cut outlines" className="block h-auto w-full" src={'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}/></div>
      <button type="button" className="advis-button min-h-11" onClick={download}>Download fabric marker SVG</button>
    </>:<p role="alert" className="text-sm" style={{color:'var(--advis-red-bright)'}}>{result.error}</p>}
    <p className="text-xs" style={{color:'var(--advis-text-muted)'}}>Includes both sleeves when applicable. Dashed vertical lines indicate the layout direction only. Allow extra fabric for shrinkage, matching prints, defects and separate hems.</p>
  </section>;
}
