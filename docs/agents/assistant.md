# Assistant, voice and services

## Command flow

For a scientific action, also check the construction of `ScientificActionRouter` in App and the handlers in `src/scientific/ScientificActionRouter.ts`. Trace the specific action name to see which path handles it.

1. In `src/App.tsx`, follow `InputArea` → `handleSendMessage`. `src/useSpeechRecognition.ts` hands off the final transcript to Quark for editing or discarding. Confirmed transcripts enter the same handler as typed input. Recognition pauses during review, processing, speech and offline periods. `src/useResponseCaption.ts` owns playback, stop, mute, captions and synthesis events. Test mic opt-in, transcript review, playback boundaries and typed input with speech unavailable.
2. The handler checks busy state and attachments, then routes commands locally. Search for `editableModel`, `openChemistryStructure`, `ModelBuilder.constructFromQuery` and the mic-off branch. Early returns explain why some successful requests never hit Gemini. Check these branches before adding a server intent. Text files and images follow different paths.
3. For remote turns inspect the JSON body at `advisApiUrl('/api/advis')`. It includes message, optional image, mode, device ID, current object, selected/hovered components, project and `butlerContext`. Imported CAD selection can override the general selection. Trace `advis:cad-model-context-change` and `advis:cad-ask-message` for mismatches. Keep measured evidence separate from inferred identity.
4. Both handlers below inject dependencies into `ButlerEngine.js` → `processButlerTurn`. Inspect local routing, memory and `KnowledgeEngine.js` (local answers and web search) before changing model prompts. Remote reasoning depends on server credentials. A local answer alone cannot verify the model connection.
5. Back in App search for `data.activeProjectId`, `data.molecularAction`, `data.learnAction` and `data.spatialAction`. For example, DISPLAY resolves catalog or generated IDs, EXPLODE changes spatial mode and LABEL toggles labels. Check unavailable IDs and multi-object responses. A reply string alone does not enact a scene change.

When extending actions, test typed and spoken input, local and remote paths, and ambiguous requests. Keep low-confidence actions inert. Run `npm run test:knowledge-engine` and `npm run test:tutor-context` for the relevant contracts. Neither exercises a live Gemini call.

Quark’s Ask and Understand routing starts in `shared/quark-question.mjs`. App and Butler both use it to keep recognized questions, hypotheticals and answer-depth requests read-only. The client also skips action fallback when an answer request fails. Butler uses active model evidence and recent turns for supported follow-ups. Users can prefix a question with “Quick answer:”, “Teach me:”, or “Technical detail:”. Curated answers work without Gemini. Extended explanations depend on provider availability and context. Verify the public response contract with `npm run test:chat-backend` and the Quark composer in `e2e/spatial-os-shell.spec.ts`.

## Backend

| Concern | Express in `server.js` | Serverless in `api/` |
|---|---|---|
| Assistant | POST /api/advis and /api/jarvis | `api/advis.js` |
| Chemistry | POST /api/chemistry | `api/chemistry.js` |
| Diagnostics | GET /api/health or /health | `api/health.js` |
| Transcript | GET /api/history with deviceId | `api/history.js` compatibility fallback |
| Other Express routes | /api/memory and /api/projects CRUD, /api/memory/search, POST /api/generate-structure | Check deployment support before depending on these routes |

Express loads dotenv and stores histories, memories, ADVIS memories and projects under `.data/` as JSON. Keep local data out of commits and examples. Check the injected functions in each handler before assuming storage or actions work identically.

App keeps the last 40 non-image messages as role, content and timestamp in `advis_chat_history_v1`. Inspect `readStoredChatHistory` before debugging history fetches. `handleCleanSlate` clears messages and sends a clear-chat turn. Treat lesson progress, projects and saved transforms as separate stores. Device IDs scope history and do not establish user identity.

For endpoint and CORS configuration see [development](development.md).
