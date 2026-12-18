import assert from 'node:assert/strict';
import { contextSuggestions, type SuggestionInput } from '../src/companion/contextSuggestions';
import { resolveNavigationIntent } from '../src/companion/navigationIntent';
import { SPATIAL_LIBRARY } from '../src/SpatialLibrary';

const initial: SuggestionInput = {
  view: 'home', bench: null, cad: 'import', workshop: false, lesson: null, selectedId: null,
  filtered: false, exploded: false, guideStep: -1, playing: true, editable: false, canUndo: false,
  editor: false, molecule: false, moleculeEdited: false, spatial: false,
};
function commands(changes: Partial<SuggestionInput>) {
  const steps = contextSuggestions({...initial, ...changes});
  assert.ok(steps.length > 0 && steps.length <= 4);
  return steps.map(([,command]) => command);
}
assert.equal(commands({}).length, 4);
for (const command of commands({})) assert.equal(resolveNavigationIntent(command).kind, 'match');
const v8 = {model: SPATIAL_LIBRARY.v8_engine, spatial: true};
assert.ok(commands(v8).includes('close this'));
assert.ok(commands(v8).includes('pause engine'));
assert.ok(commands({...v8, playing:false}).includes('resume engine'));
assert.equal(commands({...v8, exploded:true})[0], 'reassemble');
assert.equal(commands({...v8, guideStep:0})[0], 'next step');
assert.ok(commands({...v8, selectedId:'v8_crankshaft'}).includes('isolate this part'));
assert.equal(commands({...v8, filtered:true})[0], 'show all parts');
const bench = {...v8,view:'electronics-bench'};
assert.equal(commands({...bench,bench:'selected-fault'})[0], 'Explain circuit diagnostics');
assert.ok(!commands({...bench,bench:'fault'}).includes('Read current'));
assert.ok(commands({...bench,bench:'selected'}).includes('Read current'));
assert.ok(!commands({view:'robot-templates',bench:'manual'}).includes('Which pins are high?'));
assert.equal(commands({view:'cad-lab',cad:'selected'})[0], 'Describe selected part');
assert.ok(!commands({molecule:true}).includes('undo molecule edit'));
assert.ok(commands({molecule:true,moleculeEdited:true}).includes('undo molecule edit'));
console.log('Quark context suggestions passed.');
