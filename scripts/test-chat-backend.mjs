import assert from "node:assert/strict";
import advisHandler from "../api/advis.js";
import healthHandler from "../api/health.js";

function createResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    setHeader(name, value) {
      this.headers[name] = value;
    },
    json(body) {
      this.body = body;
      return this;
    },
    end() {
      return this;
    }
  };
}

async function post(message, butlerContext, deviceId = "chat-backend-test") {
  const req = {
    method: "POST",
    headers: {},
    socket: { remoteAddress: "127.0.0.1" },
    body: { message, mode: "normal", deviceId, butlerContext }
  };
  const res = createResponse();
  await advisHandler(req, res);
  return res;
}

async function health() {
  const req = { method: "GET", headers: {} };
  const res = createResponse();
  await healthHandler(req, res);
  return res;
}

const previousKey = process.env.GEMINI_API_KEY;
delete process.env.GEMINI_API_KEY;

try {
  const greeting = await post("Hello!");
  assert.equal(greeting.statusCode, 200);
  assert.equal(greeting.body.status, "online");
  assert.equal(greeting.body.responseSource, "hardcoded");
  assert.equal(greeting.body.aiProviderStatus, "not_configured");
  assert.match(greeting.body.reply, /Hello/i);

  const identity = await post("Who are you?");
  assert.equal(identity.statusCode, 200);
  assert.match(identity.body.reply, /A\.D\.V\.I\.S\./);

  const status = await post("Are you online?");
  assert.equal(status.statusCode, 200);
  assert.match(status.body.reply, /GEMINI_API_KEY/);
  assert.equal(status.body.reasoningAvailable, false);

  const localModelCommand = await post("Display water");
  assert.equal(localModelCommand.statusCode, 200);
  assert.equal(localModelCommand.body.status, "online");
  assert.equal(localModelCommand.body.spatialAction.type, "DISPLAY_SCIENTIFIC");

  const advancedQuestion = await post("Explain why water is bent.");
  assert.equal(advancedQuestion.statusCode, 200);
  assert.equal(advancedQuestion.body.status, "online");
  assert.equal(advancedQuestion.body.molecularAction, undefined);
  assert.match(advancedQuestion.body.reply, /104\.5°/);

  const engineQuestion = await post("What all can the V12 engine do?");
  assert.equal(engineQuestion.statusCode, 200);
  assert.equal(engineQuestion.body.responseSource, "local_knowledge");
  assert.equal(engineQuestion.body.spatialAction, undefined);
  assert.match(engineQuestion.body.reply, /kinematic cycle/);

  const rpmQuestion = await post("What would happen if I set the engine to 3,000 RPM?");
  assert.equal(rpmQuestion.body.spatialAction, undefined);
  assert.match(rpmQuestion.body.reply, /50 revolutions per second/);

  const capabilityFollowUp = await post("What can I do with this model?", {
    activeSpatialObject: "v12_engine",
    activeModelEvidence: { id: "v12_engine", name: "V12 Engine", capabilities: { inspect: true, explode: true, measure: false } }
  });
  assert.match(capabilityFollowUp.body.reply, /V12 Engine/);
  assert.match(capabilityFollowUp.body.reply, /explode the assembly/);
  assert.doesNotMatch(capabilityFollowUp.body.reply, /measure dimensions/);

  const historyFollowUp = await post("What about its RPM?", {
    recentConversation: [
      { role: "user", content: "What can the V8 engine do?" },
      { role: "assistant", content: "You can inspect the V8 and scrub its crank angle." }
    ]
  });
  assert.match(historyFollowUp.body.reply, /crankshaft/);
  assert.equal(historyFollowUp.body.spatialAction, undefined);

  const isolatedHistoryFollowUp = await post("What about its RPM?", {
    recentConversation: [
      { role: "user", content: "What can the V8 engine do?" },
      { role: "assistant", content: "You can inspect the V8 and scrub its crank angle." }
    ]
  }, "isolated-follow-up-test");
  assert.match(isolatedHistoryFollowUp.body.reply, /crankshaft/);
  assert.equal(isolatedHistoryFollowUp.body.spatialAction, undefined);

  const unclear = await post("What can I do with this model?");
  assert.match(unclear.body.reply, /Which model/);

  for (const message of ['V12 engine', 'show the V16 engine', 'show a nonexistent turbocharger']) {
    const mention = await post(message);
    assert.equal(mention.statusCode, 200);
    assert.notEqual(mention.body.spatialAction?.type, 'DISPLAY', message);
  }
  const explicit = await post("Open the V12 engine");
  assert.equal(explicit.body.spatialAction?.objectId, "v12_engine");
  const polite = await post("Could you open the V8 engine?");
  assert.equal(polite.body.spatialAction?.objectId, "v8_engine");
  const politeWithCourtesy = await post("Could you open the V8 engine, please?");
  assert.equal(politeWithCourtesy.body.spatialAction?.objectId, "v8_engine");

  const politeExplanation = await post("Could you explain what would happen if I set it to 3,000 RPM?");
  assert.equal(politeExplanation.body.spatialAction, undefined);
  assert.match(politeExplanation.body.reply, /50 revolutions per second/);

  const healthCheck = await health();
  assert.equal(healthCheck.statusCode, 200);
  assert.equal(healthCheck.body.service, "advis-api");
  assert.equal(healthCheck.body.status, "online");
  assert.equal(healthCheck.body.localKnowledge, "enabled");
  assert.equal(healthCheck.body.webSearch, "keyless_bing_rss_with_wikipedia_fallback");
  assert.equal(healthCheck.body.gemini, "not_configured");

  console.log("ADVIS chat backend tests passed (local responses, spatial routing, health, and explicit Gemini readiness).");
} finally {
  if (previousKey === undefined) delete process.env.GEMINI_API_KEY;
  else process.env.GEMINI_API_KEY = previousKey;
}
