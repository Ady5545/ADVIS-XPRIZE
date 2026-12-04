import { useState } from 'react';
import type { Circuit,HoleId } from './CircuitModel';
import type { CircuitResult } from './CircuitSolver';
import { BOARD_HOLES, formatQuantity } from './benchModel';
import { benchPartsReport,copperContinuity,measureProbeVoltage } from './BenchInstruments';

export function BenchInstrumentPanel({circuit,result,cursor}:{circuit:Circuit;result:CircuitResult;cursor:HoleId}){
  const [red,setRed]=useState<HoleId>('T+1'),[black,setBlack]=useState<HoleId>('T-1');
  const reading=measureProbeVoltage(circuit,result,red,black),continuity=copperContinuity(circuit,red,black);
  const report=benchPartsReport(circuit);
  const download=()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='advis-bench-parts-and-nets.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),0);
  };
  return <section aria-label="Bench instruments" className="space-y-3 rounded-xl border p-3" style={{borderColor:'var(--advis-border)',background:'var(--advis-surface)'}}>
    <h3 className="font-semibold">Digital multimeter</h3>
    <div className="grid grid-cols-2 gap-2">
      <label className="text-xs" style={{color:'#ff9aa8'}}>Red probe<select aria-label="Red probe" className="advis-field mt-1 min-h-11 w-full px-2 text-sm" value={red} onChange={e=>setRed(e.currentTarget.value)}>{BOARD_HOLES.map(h=><option key={h}>{h}</option>)}</select></label>
      <label className="text-xs">Black probe<select aria-label="Black probe" className="advis-field mt-1 min-h-11 w-full px-2 text-sm" value={black} onChange={e=>setBlack(e.currentTarget.value)}>{BOARD_HOLES.map(h=><option key={h}>{h}</option>)}</select></label>
      <button type="button" className="advis-button min-h-11 text-xs" onClick={()=>setRed(cursor)}>Red to {cursor}</button>
      <button type="button" className="advis-button min-h-11 text-xs" onClick={()=>setBlack(cursor)}>Black to {cursor}</button>
    </div>
    <div className="rounded-lg bg-slate-950 p-3 text-cyan-100">
      <p className="text-xs text-cyan-200">DC voltage · red − black</p>
      <output className="block font-mono text-2xl" aria-label="Measured voltage">{reading.known?formatQuantity(reading.volts,'V'):'—'}</output>
      {reading.known===false&&<p className="text-xs text-slate-300">{reading.reason}</p>}
    </div>
    <p className="text-sm">Copper continuity: <strong>{continuity===null?'Unknown':continuity?'Connected':'Not connected'}</strong></p>
    <p className="text-xs" style={{color:'var(--advis-text-muted)'}}>Ideal, non-loading DC probe. Continuity checks strips and wires only, not component internals or a real powered-board resistance measurement.</p>
    <details className="text-sm">
      <summary className="min-h-11 cursor-pointer py-2 font-semibold">Parts list and net report</summary>
      {report.billOfMaterials.length?<div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr><th className="text-left">Part</th><th className="text-left">Value</th><th className="text-right">Qty</th></tr></thead><tbody>{report.billOfMaterials.map(p=><tr key={p.type+p.value} className="border-t" style={{borderColor:'var(--advis-border)'}}><td className="py-2">{p.type}</td><td>{p.value}</td><td className="text-right">{p.quantity}</td></tr>)}</tbody></table></div>:<p>No parts placed.</p>}
      <button type="button" className="advis-button mt-2 min-h-11" onClick={download}>Export parts and nets JSON</button>
    </details>
  </section>;
}
