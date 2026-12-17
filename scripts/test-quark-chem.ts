import assert from 'node:assert/strict';
import { chemGuide } from '../src/companion/chemGuide';
import { MOLECULE_REGISTRY, setBondOrderInMolecule, addAtomToMolecule, createSingleAtomMolecule } from '../src/LearnEngine/MolecularEngine';
import { molecularEditError } from '../src/LearnEngine/ValenceValidator';

const water = MOLECULE_REGISTRY.H2O();
const state = {
  selectedAtomId: null, selectedBondId:null, molecule:null, analysis:null,
  executeStructuredAction: () => { throw Error('Unexpected mutation'); },
};
const answer = chemGuide('Why is water bent?',state)!;
assert.equal(answer.open, undefined);
assert.match(answer.reply,/104.5°/);
assert.match(answer.reply,/lone pairs/);
assert.match(answer.source!, /Water/);
assert.equal(chemGuide('Show me H₂O',state)?.open,'Water');
assert.equal(chemGuide('Show me the V12 engine',state), null);
assert.equal(chemGuide('Show heavy water',state), null);
assert.match(chemGuide('Show alcohol',state)!.reply,/methanol/);
assert.match(chemGuide('Show C2H6O',state)!.reply,/dimethyl ether/);
assert.match(chemGuide('Compare water and ammonia',state)!.source!, /Water.*Ammonia/);
const graph = {...state,molecule:{...water,metadata:{coordinateType:'local_library_3d'}}};
assert.match(chemGuide('Where did these coordinates come from?',graph)!.source!,/local teaching/);
assert.match(chemGuide('add oxygen',graph)!.reply,/Select/);
assert.match(molecularEditError(water, setBondOrderInMolecule(water,{allBonds:true},2))!,/bond-order/);
assert.match(molecularEditError(water, addAtomToMolecule(water,'H',water.atoms[0].id).updatedMolecule)!,/limit/);
assert.equal(water.bonds.length,2);
const carbon = createSingleAtomMolecule('C');
assert.equal(molecularEditError(carbon,addAtomToMolecule(carbon,'H').updatedMolecule),null);
console.log('Quark chemistry guide and valence preflight passed.');
