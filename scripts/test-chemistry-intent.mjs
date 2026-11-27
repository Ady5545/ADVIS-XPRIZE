import assert from 'node:assert/strict';
import { extractChemistryDisplayTarget } from '../shared/chemistry-intent.mjs';

const known = name => ['benzene', 'water', 'glucose'].includes(name.toLowerCase());

const cases = [
  ['show me benzene ring', 'benzene'],
  ['Show me the benzene ring.', 'benzene'],
  ['show benzene', 'benzene'],
  ['can you show me a molecule of water?', 'water'],
  ['display the molecular structure of glucose', 'glucose'],
  ['visualize C₆H₆', 'C₆H₆'],
  ['load CID:2244', 'CID:2244'],
  ['show SMILES: CCO molecule', 'SMILES: CCO'],
  ['show the 3D chemical structure of 2,4-dinitrophenol', '2,4-dinitrophenol']
];

for (const [message, expected] of cases) {
  assert.equal(extractChemistryDisplayTarget(message, known), expected, message);
}

for (const message of [
  'what is benzene?',
  'explain the benzene ring',
  'show me the V8 engine',
  'show me an Arduino board',
  'show me the solar system'
]) {
  assert.equal(extractChemistryDisplayTarget(message, known), null, message);
}

console.log('Chemistry display intent tests passed.');
