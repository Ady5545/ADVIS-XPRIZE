import { buildNetlist, netAtHole, validateCircuit, type Circuit, type HoleId } from './CircuitModel';
import type { CircuitResult } from './CircuitSolver';

export type VoltageReading={known:true;volts:number}|{known:false;reason:string};
export function measureProbeVoltage(circuit:Circuit,result:CircuitResult,red:HoleId,black:HoleId):VoltageReading{
  if(!result.solved)return {known:false,reason:'Circuit not solved.'};
  const netlist=buildNetlist(circuit),a=netAtHole(netlist,red),b=netAtHole(netlist,black);
  if(!a||!b)return {known:false,reason:'Choose two valid holes.'};
  const va=result.nodeVoltagesV[a],vb=result.nodeVoltagesV[b];
  if(!Number.isFinite(va)||!Number.isFinite(vb))return {known:false,reason:'One or both probe voltages are undetermined.'};
  const references=result.referenceOfNet;
  if(a!==b&&(!references||!references[a]||references[a]!==references[b]))
    return {known:false,reason:'The probes do not share a determined electrical reference.'};
  return {known:true,volts:va-vb};
}
export function copperContinuity(circuit:Circuit,red:HoleId,black:HoleId):boolean|null{
  const netlist=buildNetlist(circuit),a=netAtHole(netlist,red),b=netAtHole(netlist,black);
  return a===null||b===null?null:a===b;
}
export function benchPartsReport(circuit:Circuit){
  const checked=validateCircuit(circuit);
  if(!checked.circuit)throw new RangeError(checked.errors[0].message);
  const c=checked.circuit,netlist=buildNetlist(c);
  const groups=new Map<string,{type:string;value:string;quantity:number;ids:string[]}>();
  for(const part of c.components){
    const value=part.type==='SOURCE'?part.voltageV+' V':part.type==='RESISTOR'?part.resistanceOhm+' ohm':part.type==='LED'?part.forwardVoltageV+' V forward':'Two-pin switch';
    const key=part.type+'|'+value,group=groups.get(key)??{type:part.type,value,quantity:0,ids:[]};
    group.quantity++;group.ids.push(part.id);groups.set(key,group);
  }
  if(c.wires.length)groups.set('WIRE',{type:'WIRE',value:'Jumper wire',quantity:c.wires.length,ids:c.wires.map(w=>w.id)});
  return {schemaVersion:1,kind:'ADVIS_EDUCATIONAL_BENCH_REPORT',limitations:'Ideal DC model; no rated part selection or hardware safety certification.',
    billOfMaterials:[...groups.values()],terminals:netlist.parts.flatMap(({component,nets})=>component.pins.map((hole,i)=>({component:component.id,pin:i+1,hole,net:nets[i]}))),
    wires:c.wires.map(w=>({...w,net:netAtHole(netlist,w.from)}))};
}
