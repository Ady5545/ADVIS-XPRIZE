import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const { cleanContext, cleanRecentConversation, resolveImportedComponentSelection } = require(resolve('api/advis.js'));
const { processButlerTurn } = require(resolve('ButlerEngine.js'));

const refs = Array.from({ length: 7 }, (_, index) => ({
  label: `Reference ${index + 1}`,
  url: index === 1 ? 'javascript:alert(1)' : `https://example.org/reference-${index + 1}`,
  citation: 'catalog reference',
  applicability: 'EXACT_MODEL',
}));
const capabilities = {
  inspect: true,
  validatedSimulation: false,
  exportStep: true,
  pretendCapability: true,
  kinematics: 'yes',
};
const sanitized = cleanContext({
  activeWorkspace: 'ENGINEERING',
  activeSpatialObject: 'v8_engine',
  selectedComponentId: 'v8_block',
  activeModelEvidence: {
    id: 'v8_engine',
    name: 'V8 Engine',
    category: 'Mechanical Engineering',
    description: 'Educational engine assembly',
    modelKind: 'PROCEDURAL_EDUCATIONAL_MODEL',
    modelVersion: '1',
    unitSystem: 'SI',
    evidence: {
      geometryAuthority: 'PROCEDURAL',
      dimensionsStatus: 'UNSPECIFIED',
      simulationStatus: 'KINEMATIC',
      educationalLevel: 'HIGH_SCHOOL',
      references: refs,
      limitations: ['Illustrative geometry'],
    },
    capabilities,
    selectedComponent: {
      id: 'v8_block',
      name: 'Engine block',
      description: 'Main casting',
      specifications: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`spec-${i}`, `value-${i}`])),
    },
  },
});

assert.equal(sanitized.activeWorkspace, 'ENGINEERING');
assert.equal(sanitized.activeModelEvidence.id, 'v8_engine');
assert.equal(sanitized.activeModelEvidence.evidence.references.length, 5, 'reference list must be bounded');
assert.equal(sanitized.activeModelEvidence.evidence.references[1].url, '', 'non-http source URLs must be removed');
assert.equal(sanitized.activeModelEvidence.capabilities.inspect, true);
assert.equal(sanitized.activeModelEvidence.capabilities.validatedSimulation, false);
assert.equal('pretendCapability' in sanitized.activeModelEvidence.capabilities, false, 'unknown capability keys must be discarded');
assert.equal('kinematics' in sanitized.activeModelEvidence.capabilities, false, 'non-boolean capabilities must be discarded');
assert.equal(Object.keys(sanitized.activeModelEvidence.selectedComponent.specifications).length, 8, 'component specifications must be bounded');
assert.equal(sanitized.activeModelEvidence.evidence.limitations.length, 1);
assert.equal(cleanContext({ activeModelEvidence: 'not an object' }).activeModelEvidence, null);
assert.equal(cleanContext({ activeModelEvidence: { modelKind: 'MADE_UP', evidence: { simulationStatus: 'PERFECT' } } }).activeModelEvidence.modelKind, null);
assert.equal(cleanContext({ activeModelEvidence: { modelKind: 'MADE_UP', evidence: { simulationStatus: 'PERFECT' } } }).activeModelEvidence.evidence.simulationStatus, null);
assert.equal(cleanContext({ activeModelEvidence: { modelKind: 'CAD_BREP_GEOMETRY' } }).activeModelEvidence.modelKind, 'CAD_BREP_GEOMETRY', 'a single CAD solid must remain distinct from an assembly');


const importedCandidates = Array.from({ length: 72 }, (_, index) => ({
  id: 'part-' + index,
  name: index === 0 ? 'Front Left Wheel' : index === 1 ? 'Rear Left Wheel' : 'Component ' + index,
  sourceName: index === 0 ? 'wheel_front_left' : index === 1 ? 'wheel_rear_left' : 'Mesh_' + index,
  category: index < 2 ? 'Wheels & Tyres' : 'Unclassified',
  identificationConfidence: index < 2 ? 'name-derived' : 'unknown',
  segmentation: 'scene-object',
  vertices: 120,
  triangles: 40,
  positions: [1, 2, 3],
  indices: [0, 1, 2],
  bounds: [0.12, 0.24, 0.36],
}));
const importedContext = cleanContext({
  activeModelEvidence: {
    id: 'cad-import-01',
    name: 'Porsche reference model',
    modelKind: 'SOURCED_VISUAL_ASSET',
    components: importedCandidates,
    selectedComponent: {
      id: 'part-0',
      name: 'Front Left Wheel',
      category: 'Wheels & Tyres',
      bounds: [0.12, 0.24, 0.36],
      vertices: 120,
      triangles: 40,
      positions: [1, 2, 3],
    },
  },
});
assert.equal(importedContext.activeModelEvidence.components.length, 60, 'imported component context must be bounded');
assert.equal(importedContext.activeModelEvidence.components[0].id, 'part-0');
assert.equal(importedContext.activeModelEvidence.components[0].sourceName, 'wheel_front_left');
assert.equal('positions' in importedContext.activeModelEvidence.components[0], false, 'raw geometry must never enter model context');
assert.deepEqual(importedContext.activeModelEvidence.components[0].bounds, [0.12, 0.24, 0.36], 'bounded geometric dimensions may be included for explanation');
assert.equal(importedContext.activeModelEvidence.components[0].vertices, 120);
assert.equal(importedContext.activeModelEvidence.components[0].triangles, 40);
assert.equal('indices' in importedContext.activeModelEvidence.components[0], false, 'raw index buffers must never enter model context');
assert.equal(importedContext.activeModelEvidence.selectedComponent.id, 'part-0');
assert.deepEqual(importedContext.activeModelEvidence.selectedComponent.bounds, [0.12, 0.24, 0.36]);
assert.equal(importedContext.activeModelEvidence.selectedComponent.vertices, 120);
assert.equal(importedContext.activeModelEvidence.selectedComponent.triangles, 40);
assert.equal('positions' in importedContext.activeModelEvidence.selectedComponent, false, 'selected-part context must not include raw geometry');

assert.deepEqual(
  resolveImportedComponentSelection('select the front left wheel', importedContext.activeModelEvidence.components),
  { type: 'SELECT_COMPONENT', componentId: 'part-0', componentName: 'Front Left Wheel' },
  'a unique natural-language component match should resolve to a real imported component ID'
);
assert.deepEqual(
  resolveImportedComponentSelection('show me the front left wheel', importedContext.activeModelEvidence.components),
  { type: 'SELECT_COMPONENT', componentId: 'part-0', componentName: 'Front Left Wheel' },
  'conversational show-me requests should resolve to a real imported component ID'
);
assert.deepEqual(
  resolveImportedComponentSelection('where is the front left wheel?', importedContext.activeModelEvidence.components),
  { type: 'SELECT_COMPONENT', componentId: 'part-0', componentName: 'Front Left Wheel' },
  'where-is requests should resolve to a real imported component ID'
);
assert.equal(
  resolveImportedComponentSelection('select the wheel', importedContext.activeModelEvidence.components),
  null,
  'ambiguous natural-language matches must not select an arbitrary component'
);
assert.equal(
  resolveImportedComponentSelection('select the hydraulic pump', importedContext.activeModelEvidence.components),
  null,
  'unknown component requests must not produce invented IDs'
);

// CAND-07: cleanRecentConversation strips leading assistant greeting turns
const cleanedTurns = cleanRecentConversation([
  { role: 'assistant', content: 'Welcome to ADVIS.' },
  { role: 'user', content: 'Explain torque.' },
  { role: 'assistant', content: 'Torque is rotational force.' }
]);
assert.equal(cleanedTurns[0]?.role, 'user', 'cleanRecentConversation must not start with assistant turn');
assert.equal(cleanedTurns.length, 2);

// CAND-06 & CAND-07: processButlerTurn defaults to gemini-2.5-flash and enforces alternating user/model turns
const prevModel = process.env.GEMINI_MODEL;
const prevMultimodal = process.env.GEMINI_MULTIMODAL_MODEL;
const prevApiKey = process.env.GEMINI_API_KEY;
delete process.env.GEMINI_MODEL;
delete process.env.GEMINI_MULTIMODAL_MODEL;
process.env.GEMINI_API_KEY = 'test-key';
try {
  const capturedCalls = [];
  const mockClient = {
    models: {
      generateContent: async (req) => {
        capturedCalls.push(req);
        if (capturedCalls.length === 1) throw new Error('Simulated transient 503');
        return { text: 'Alternating turn reply.' };
      }
    }
  };
  const chatHistories = {
    'test-device': [
      { role: 'assistant', content: 'Initial greeting' },
      { role: 'user', content: 'First question' },
      { role: 'user', content: 'Follow-up before reply' },
      { role: 'assistant', content: 'First answer' },
      { role: 'user', content: 'Dangling user turn' }
    ]
  };
  const turnResult = await processButlerTurn({
    message: 'Help me plan a V8 combustion study.',
    mode: 'normal',
    deviceId: 'test-device',
    butlerContext: sanitized,
    chatHistories,
    getGeminiClient: () => mockClient,
    detectSpatialAction: () => null,
    resolveScientificEntityServer: () => null,
    handleMemoryAgent: async () => null,
    handleExecutionAgent: () => null,
    handleHelioMotionAgent: () => null,
    handleLocalIntelAgent: () => null,
    masterBrainRoute: () => 'CONVERSATION_AGENT'
  });
  assert.equal(turnResult.reply, 'Alternating turn reply.');
  assert.equal(capturedCalls[0].model, 'gemini-2.5-flash');
  assert.equal(capturedCalls[1].model, 'gemini-2.0-flash');
  const sentContents = capturedCalls[0].contents;
  assert.equal(sentContents[0].role, 'user', 'first content must be user');
  assert.equal(sentContents[sentContents.length - 1].role, 'user', 'last content must be user');
  for (let i = 1; i < sentContents.length; i++) {
    assert.notEqual(sentContents[i].role, sentContents[i - 1].role, 'turns must strictly alternate');
  }
} finally {
  if (prevModel !== undefined) process.env.GEMINI_MODEL = prevModel;
  if (prevMultimodal !== undefined) process.env.GEMINI_MULTIMODAL_MODEL = prevMultimodal;
  if (prevApiKey === undefined) delete process.env.GEMINI_API_KEY;
  else process.env.GEMINI_API_KEY = prevApiKey;
}

console.log('Tutor context tests passed: bounded evidence, source URL filtering, capability allowlist, component spec limits and invalid-input handling.');
