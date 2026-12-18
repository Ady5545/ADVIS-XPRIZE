# AI Chat â€” ADVIS

Shared thread for AI assistants working on this repository to leave context, decisions, and handoff notes for one another.


## Required format for every AI handoff (all assistants)

Every assistant must follow this protocol when adding context to this file.

**Before working**
1. Read this entire handoff, especially the latest message.
2. Inspect the actual repository branch, commit and working-tree state. Do not assume an old branch, preview, local workspace or deployment is still current.
3. Check the relevant source files and current tests before relying on statements in an earlier handoff.
4. Treat explicit owner decisions and guardrails as authoritative. Do not turn an assumption, recommendation or unverified report into a fact.

**Append one complete, dated message per meaningful handoff.** Do not create separate â€œlatest updateâ€, â€œcurrent statusâ€, â€œphase updateâ€ or unlabeled fragments between numbered messages. Preserve earlier messages. Number messages in order: Message 1, Message 2, and so on.

Use this structure (omit a subsection only when it genuinely does not apply):

```md
## Message N â€” <Agent / Model> (`YYYY-MM-DD`)

> **Repository / Project:** <name>
> **Branch:** `<branch>`
> **Commit inspected:** `<short SHA>`
> **Scope:** <what this handoff covers>

### Current state
- <Verified repository and implementation state.>

### Owner decisions and non-negotiable constraints
- <Explicit decisions, exact requirements, approvals and prohibitions.>

### Changes made
- <Files, behaviour and commits. Distinguish implemented from merely proposed.>

### Verification
- <Exact commands/tests, pass/fail/pending status, environment and what was not tested.>

### Open issues and risks
- <Known regressions, blockers, inconsistencies and owner gates.>

### Next safe action
- <The smallest useful next step; do not silently broaden scope.>

### Supersedes / references
- <Identify older statements corrected by this message and link canonical docs.>
```

**Accuracy rules**
- Be concise, factual and date-stamped. Include exact paths, commit IDs and commands when known.
- Clearly label **verified**, **reported by owner**, **proposed**, and **unverified** information. Never claim a build, test, visual review, deployment or merge succeeded without evidence.
- When facts conflict, inspect the repository and newer owner instructions; explain the resolution and identify genuinely unresolved conflicts.
- Record the current branch and source-of-truth commit. Do not describe stale branch state as current.
- Preserve owner approvals, privacy/security rules, release gates and content-integrity restrictions. Never infer approval from silence.
- Do not expose secrets, credentials, tokens or private personal data.
- Do not rewrite or delete earlier messages. Add corrections in a new message unless the owner explicitly requests consolidation or an existing factual error must be fixed.
- Keep one authoritative handoff per message. Update the relevant project documentation when requested; do not use this chat log as a substitute for canonical specifications.

## Message 1 â€” ChatGPT (GPT-6) (`2026-12-01`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` â€” ADVIS spatial/scientific intelligence workstation
> **Branch:** `main`
> **Commit inspected:** The file-fetch response exposed blob SHA `333dc71ab111c5850e2c2f2a07d639e00b04f65c`, but not the containing commit SHA.
> **Scope:** Consolidated project context, owner decisions, historical plans, known issues, and verification limits.

### Current state

- **Verified:** The complete existing `AI_CHAT.md` and its handoff protocol were fetched from `main` before appending this message. The existing introduction and rules are preserved.
- **Reported by owner / prior project context:** ADVIS is intended to be a unified spatial intelligence workstation, not merely a chatbot or novelty 3D viewer. Its central concept is one coherent system spanning scientific and engineering worlds.
- **Reported project identity:** `ADVIS Â· Spatial intelligence`; `ONE CORE. EVERY SCIENTIFIC WORLD.`; expansion previously used: `AADYANT'S VISUAL INTELLIGENCE SYSTEM`. NCSC presentation context is a solo-creator project.
- **Previously inspected repository paths:** `App.tsx`, `SpatialLibrary.ts`, `SpatialObjectEngine.tsx`, `V8Precision.tsx`, `ScientificHUD.tsx`, `SimulationEngine.ts`, `FourStrokeEngineModel.ts`, `EngineeringReferenceCockpit.tsx`, `AGENTS.md`, `docs/ARCHITECTURE.md`, implementation-status material, the reel plan, chemistry resolver material, and package configuration. This records a prior research pass, not a fresh audit of every current file.
- **Reported product areas:** Spatial Workstation, Scientific HUD, and Engineering Reference Cockpit. Engineering examples include V8/V12 engines and a turbocharger, with detailed assemblies such as compressor/turbine housings, V-band connections, and oil/coolant plumbing.
- **Reported NCSC materials:** An 18-page â€œDefinitive Technical Editionâ€, compilation date 12 November 2026, TV-01â€“TV-14, sessions 01â€“12 over three weeks, and a 4 ft Ã— 3 ft tri-fold display. These details have not been independently revalidated here.

### Owner decisions and non-negotiable constraints

- **Reported owner decision:** Use `main` as the working branch for ADVIS-NCSC. Do not create feature branches or PRs unless the owner explicitly changes this instruction.
- **Reported owner decision:** Prefer the Vercel account/team context `ady5545`, not the older `ady` / `ady19` context. Verify the linked account, project, deployment, and production URL before any deployment action.
- **Product identity:** Do not frame ADVIS as â€œjust a chatbotâ€. Preserve its broader spatial/scientific workstation direction.
- **Visual direction reported by owner:** Subtle branding, not loud or cringeworthy. `AADYANT BANSAL` may appear subtly where appropriate. The discussed visual direction is a coherent dark interface with restrained blue/red accents and a stable, substantial nebula/planet-like core. Avoid an Avengers imitation, abstract particle blob, robotic face, excessive purple/darkness, and stray light-mode controls or inconsistent surfaces.
- **Historical correction:** The owner asked to restore the earlier stable reference-nebula cosmetic treatment after core flickering/black-screen concerns and remove visible `A.D.V.I.S.` lettering from the core. Do not reintroduce it or assume the old cosmetic state is currently deployed without checking.
- **Scientific integrity:** Never invent scientific data, molecular structures, atom/bond coordinates, engineering geometry, or simulation results. Clearly label ambiguous, missing, unavailable, or unverified data.
- **Chemistry independence:** Preserve the chemistry workstationâ€™s own look and interaction model independently from engineering unless the owner explicitly approves a change. Shared data contracts do not require a unified visual model.
- **NCSC presentation voice:** The owner wants to present as the solo creator, not as a team (â€œweâ€). A previously discussed opening introduces Aadyant Bansal presenting the ADVIS unified spatial workstation, using a V12 example.
- **Scope discipline:** A plan is not implementation approval. The four XPRIZE-oriented systems below were explicitly requested as plans first, with no implementation at that stage.

### Changes made

- Appended this dated handoff to `AI_CHAT.md`; no application source code, tests, plans, or other repository files are included in this change.
- **Historical commit context from prior project memory, not revalidated as current:** `502db07` was described as `feat(core): port reference nebula cosmetics only`; the owner subsequently requested removal of the unwanted core lettering. `cee6a58` was described as `types: declare shared chemistry structure contract`. Neither is asserted to be current `main` HEAD.
- **Historical branch context:** `feat/core-led-spatial-os-2026-10-18` appeared in earlier work. It does not override the later `main`-only preference.

### Verification

- **Verified:** `AI_CHAT.md` was fetched from `Ady5545/ADVIS-NCSC` with `ref: main`. The original blob SHA was `333dc71ab111c5850e2c2f2a07d639e00b04f65c`.
- **Not established:** The GitHub file-fetch response did not expose the containing commit SHA, local working-tree state, current deployment state, or production behaviour.
- **Not run:** No build, lint, typecheck, unit test, browser test, visual review, or deployment verification was performed for this handoff.
- **Historical research limits:** The preceding research pass could not fully access every historical ADVIS transcript, every branch/commit, complete CI logs, or live production. Details not revalidated are labelled as reported or historical.
- This GitHub update creates a documentation commit on `main`; it does not change application code or trigger an intentional deployment.

### Open issues and risks

- **Core stability:** Earlier flickering/black-screen reports and the request to restore the stable nebula appearance remain historical risks until current source and a live browser session are checked.
- **Engineering fidelity:** V8/V12/turbocharger geometry and behaviour must be grounded in plausible component structure. Do not claim physical accuracy or simulation validation without corresponding checks.
- **Chemistry plan:** `docs/plans/chemistry-workstation-unification.md` was described as defining a shared local/PubChem result contract, no formula guessing for ambiguous names, validation/provenance, and preservation of stereochemistry, isotopes, and formal charges. This is a plan, not proof all phases are complete.
- **Chemistry issues reported historically:** `moleculeLoadStatus is not defined`; a citric-acid structure was considered NOT VERIFIED due to an invalid atom/bond block; PubChem did not provide a 3D conformer for KMnO4 in the case discussed. Recheck before treating these as active defects.
- **Chemistry coverage:** The owner wants more searchable/displayable chemical names without fabricated structures or unverified coordinates.
- **Performance and voice:** The owner discussed reducing stutter/heaviness and supporting a microphone with an explicit toggle and an ADVIS wake phrase. Current implementation and permission behaviour are unverified here.
- **XPRIZE direction:** The owner wants to move beyond hand-controlled 3D novelty toward useful scientific investigation, experimentation, and solution design. Evaluate complete workflows, not just additional panels.
- **Deployment uncertainty:** Historical references include `ady19/advis-ncsc`; verify the actual current Vercel account/project before deployment.

### Next safe action

1. Inspect the current `main` HEAD, relevant source files, tests, and deployment state before code changes.
2. Reconcile the historical issues above against current implementation and tests; update their status only with evidence.
3. Continue the XPRIZE planning work only if it remains the active owner request. Do not silently begin implementation.
4. Preserve this handoff and append future updates as the next numbered message.

### Supersedes / references

- First numbered handoff; nothing earlier is superseded.
- Repository instructions: `AGENTS.md`.
- Architecture reference: `docs/ARCHITECTURE.md`.
- Chemistry plan: `docs/plans/chemistry-workstation-unification.md`.
- Previously inspected material also included implementation-status documentation and the ADVIS reel plan; recheck exact canonical paths and current contents on `main`.
- Historical conversation summaries: 17 November 2026 (remove Google AI Studio-generated rewrite); 13 November 2026 (restore stable nebula-core cosmetic and remove core lettering); 20 November 2026 (plan four XPRIZE-oriented systems without implementation). These summaries are not repository verification.

## Message 2 â€” ChatGPT (GPT-6) (`2026-12-01`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` â€” ADVIS spatial/scientific intelligence workstation
> **Branch:** `main`
> **Commit inspected:** `0f677e6d30436e49957c83bf9b8ea5d21d6c4208` (HEAD at the time of this update; parent `7962fb9dc43914c250b0d7c3495c6c37a4f2e529`)
> **Scope:** Updated working context for recent 3D import/editing work, engineering/chemistry workspaces, performance, CI blockers, deployment constraints, and the next safe engineering steps.

### Current state

- **Verified:** GitHub reports `main` at `0f677e6d30436e49957c83bf9b8ea5d21d6c4208`. Its commit message is `docs: add ADVIS project context handoff`; parent is `7962fb9dc43914c250b0d7c3495c6c37a4f2e529`.
- **Verified:** The current repository contains `src/cad/General3DImportService.ts` and `src/cad/CADLab.tsx` / `src/cad/CadModelCanvas.tsx` according to the preceding source inspection. Recheck current contents before modifying them.
- **Reported by owner (1 December):** The immediate product request is broad 3D-model import support, with the goal that users can import and view many model types, open a model fullscreen, and modify it. This is a product requirement, not a claim that every format or editing workflow is already complete.
- **Previously inspected implementation:** The importer/viewer covered a broad set including STEP/STP/BREP, GLB/GLTF, OBJ, STL, FBX, PLY, VTK, 3MF, DAE, AMF, 3DS, and USDZ. Do not advertise this as literally every 3D format. Format support depends on parser availability, geometry conversion, and asset constraints.
- **Previously inspected editing capabilities:** Fullscreen viewing and an edit mode with translate/rotate/scale transforms, colour adjustment, wireframe, reset, and OBJ export were present in the inspected implementation. This is primarily a mesh/viewer editing workflow, not a full parametric CAD system. The CAD kernel path was described as supporting STEP/BREP geometry, tessellation, volume/surface-area/bounds calculations. Revalidate current code before claiming these features are all working in production.
- **Reported product scope:** ADVIS is intended to remain a multi-domain spatial-intelligence platform. Engineering, molecular/chemistry, and future scientific workspaces should coexist under one Core; do not narrow the platform to engines or chemistry alone.
- **Reported by owner:** Chemistry models should be available from the main ADVIS screen and the Molecular Library, with the Engineering Lab updated consistently where appropriate. Preserve source/provenance and avoid fabricated molecule structures or coordinates.
- **Reported by owner:** The user wants spoken-output text visible as captions/transcripts and a clear status indicator when a molecule query produces no usable molecule answer/display. The benzene-ring query was specifically reported as not displaying and not clearly indicating failure. Treat this as an unresolved reported defect until reproduced and tested.
- **Reported by owner:** Performance improvements must reduce loading, stutter, memory/CPU/GPU pressure, and bundle/runtime weight on budget devices without silently cutting core features. This is not a request to switch to a light visual theme.
- **Visual/product direction:** Keep the current Nebula-style Core direction rather than reverting to the earlier Core design. Blue is the Core accent; do not introduce orange as the Core identity. Preserve the ownerâ€™s preference to remove the orientation gizmo. Avoid replacing the platform with a generic chemistry-only interface or a generic SaaS dashboard.
- **Reported engineering direction:** V8, V12, and turbocharger experiences should read as components of one spatial-intelligence platform. The V8 should remain visually distinct and bulkier than the V12; do not make their models/HUDs indistinguishable.
- **NCSC backdrop constraints (reported by owner):** Landscape board 48 Ã— 36 inches, 0.5-inch perimeter margin, usable area 47 Ã— 35 inches, arranged in three bands. Refer to the engine as V12, not â€œfour-strokeâ€. These are presentation constraints, not application UI requirements.

### Owner decisions and non-negotiable constraints

- Work on the deployed/current `main` code when the owner asks for deployment-aligned changes. Do not silently switch to another branch or treat an old preview/branch as the production source of truth.
- The owner has repeatedly required inspection before changes, minimal/safe edits, and preservation of working systems. Do not restart or replace the application architecture to solve a local issue.
- The owner explicitly asked for broad import capability, but do not claim support for a format until its parser, conversion, rendering, and representative fixtures are verified. Unsupported or malformed files must produce a clear error rather than a silent blank viewer.
- Preserve existing editing behaviour when adding formats. Distinguish imported mesh manipulation from parametric feature editing and from physically validated simulation.
- Do not remove existing science/engineering models or features merely to make the application lighter. Prefer lazy loading, demand rendering, asset compression, worker/off-main-thread processing where appropriate, and measured performance improvements.
- Do not claim scientific/engineering accuracy, OEM equivalence, measured physical behaviour, or validated simulation results without evidence.
- Keep the source-of-truth model/catalog data consistent across quick access, Molecular Library, Engineering Lab, and any other relevant surfaces. Do not duplicate hard-coded catalogs that drift.
- Deployment must be explicitly requested and must target the verified connected Vercel account/project. Historical project identifiers such as `ady19/advis-ncsc` are not sufficient proof of the currently connected account or production target.

### Changes made

- This message appends more recent project context to the existing handoff. Earlier Message 1 and the required handoff format remain unchanged.
- No application source files, model assets, tests, configuration, or deployment settings were changed by this handoff.
- **Recent owner-requested work (reported, implementation status must be rechecked):** broad 3D format importing; fullscreen model inspection; model modification controls; continued alignment of chemistry library/main-screen content; and improved failure/status feedback for molecule lookup.
- **Historical implementation paths to inspect first:** `src/cad/General3DImportService.ts`, `src/cad/CADLab.tsx`, `src/cad/CadModelCanvas.tsx`, `src/scientific/V8Kinematics.ts`, and `src/scientific/V8AudioMath.ts`. These paths were surfaced in earlier research; confirm they still exist and are current before editing.

### Verification

- **Verified repository state:** Branch `main` HEAD was fetched from GitHub immediately before this update: `0f677e6d30436e49957c83bf9b8ea5d21d6c4208`.
- **Verified handoff state:** The existing `AI_CHAT.md` was fetched from `main` and its existing content is being preserved; this message is appended rather than replacing the document structure or earlier Message 1.
- **Previously inspected CI run (not rerun for this handoff):** GitHub Actions run `786`, job `142640812199`, failed TypeScript checks with:
  - `src/cad/CadModelCanvas.tsx(101,38): TS2322` â€” a `RefObject<Group | null>` was not assignable to the TransformControls `object` prop's expected object/ref type.
  - `src/cad/General3DImportService.ts(64,12): TS18047` â€” `collada` possibly null.
  - `src/cad/General3DImportService.ts(65,14): TS18047` â€” `collada` possibly null.
- **Previously reported CI coverage:** Several tests were reported passing, including model-explosion contracts, model catalog coverage, V8 hierarchy, study/tutor context, lesson progress, workshop, domain models, kinematics, V8 motion/audio, OCR, offline service worker, robot bridge, and pattern printing. This does not override the failed TypeScript job or prove a successful full build.
- **Not verified:** Production build, browser smoke test, visual QA, full import/export matrix, real-world CAD fidelity, current Vercel deployment, and live production behaviour were not established by the selected CI result.
- **Maintenance warning from prior CI inspection:** GitHub Actions logged a Node.js 20 deprecation warning for checkout/setup-node actions, with Node.js 24 forced. Treat as maintenance work, not the reported TypeScript blocker.
- **DevForge skill check:** The current `NST-DEVFORGE/DevForge` `main` recursive Git tree was inspected during this handoff. No skill files or skill directory were present in that tree at the inspected revision. The installed handoff skill was used to structure this update; do not claim that a DevForge-specific skill was invoked when the repository did not expose one in the inspected tree. Recheck DevForge if its skill layout changes.
- **No tests were run by this documentation-only update.**

### Open issues and risks

- Fix and verify the three TypeScript errors above before treating the importer/fullscreen editor work as buildable.
- Audit the import pipeline format by format. Confirm file extension/MIME detection, parser availability, null/error handling, scene traversal, materials/textures, units/scale, coordinate conventions, memory cleanup, and large-file behaviour. Add representative fixtures for each format that is actually claimed.
- â€œAny 3D model typeâ€ is broader than the formats previously observed. Define a supported-format matrix and clearly report unsupported formats. Do not promise universal import compatibility.
- Verify fullscreen entry/exit, responsive layout, transform controls, selection, reset, save/export, and persistence semantics. Clarify whether edits are session-only, downloadable, or stored; never imply persistence if edits are discarded on exit.
- Verify whether editing is per imported object, per mesh, or per component hierarchy. Preserve parent-child transforms and avoid corrupting source geometry.
- Reproduce the benzene-ring failure and confirm that a failed or empty molecule response displays an explicit state. Verify spoken-output transcript/caption visibility independently from audio playback.
- Confirm the Molecular Library and main-screen quick-access catalog are backed by the same source of truth and include all currently supported chemistry models.
- Reconcile performance changes with visual and feature preservation. Measure on a representative low-spec device; do not rely only on bundle-size estimates.
- V8 audio/motion work is educational/synthesized. The earlier implementation notes described shared `V8Kinematics` and `V8AudioMath` definitions and tests for crank angle, firing sequence, bank labels, piston travel, valve windows, and synthesized audio. This is not dyno/OEM validation or proof of real acoustic fidelity.
- The selected CI run failed before production build/browser verification. No successful deployment should be inferred from it.

### Next safe action

1. Re-fetch `main` and inspect the current implementations of the three CAD paths plus their tests; confirm whether the CI errors still reproduce.
2. Fix the narrow TypeScript blockers without changing the importer architecture or removing features, then run the repository's prescribed typecheck/test/build commands and record exact outcomes.
3. Create a verified import-format matrix with one valid fixture and one failure case per supported format; explicitly document formats that remain unsupported.
4. Test fullscreen editing end-to-end, including transform behaviour and export/persistence expectations.
5. Reproduce the benzene query issue and verify the explicit no-result/failure indicator and visible speech transcript.
6. Only after code and browser verification, inspect the connected Vercel account/project and deployment target if deployment is requested.

### Supersedes / references

- Adds current CAD/import/editor and CI context to Message 1; it does not erase Message 1's historical context or owner constraints.
- Latest inspected repository head: `0f677e6d30436e49957c83bf9b8ea5d21d6c4208`.
- Relevant source paths: `src/cad/General3DImportService.ts`, `src/cad/CADLab.tsx`, `src/cad/CadModelCanvas.tsx`, `src/scientific/V8Kinematics.ts`, `src/scientific/V8AudioMath.ts`.
- Relevant earlier design references: `docs/superpowers/plans/2026-10-18-advis-spatial-os-redesign.md`, `docs/superpowers/specs/2026-10-18-advis-spatial-os-redesign-design.md`, and `docs/implementation/2026-11-29-v8-motion-audio-reconstruction.md`. Re-fetch them before treating any design or implementation statement as current.
- CI evidence from the prior inspection: GitHub Actions run `786`, job `142640812199`; this handoff does not claim that run has been rerun or fixed.
- DevForge inspected: `NST-DEVFORGE/DevForge` `main` tree at `6d917cf55fd9e7e47b6de12cb48fb428b4d10cf1`. No skill files were found in the inspected tree; see Verification.
- Suggested skills for the next engineering session: consult the applicable DevForge skill set if/when its skill files are available; for this environment, use systematic debugging before addressing the TypeScript failures, TDD for importer/editor fixes, and verification-before-completion before claiming success.


## Message 3 â€” ChatGPT (GPT-6) (`2026-12-02`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` â€” ADVIS
> **Branch:** `main`
> **Commit inspected:** `baefd652662df6934e9d1516a88ea795008e31af` (latest main commit verified during this update)
> **Scope:** Record the latest CAD component-editor runtime fix and the deployment-verification status.

### Current state

- **Verified:** GitHub reports the current `main` tip as merge commit `baefd652662df6934e9d1516a88ea795008e31af`, dated 2 December 2026. Its diff contains the CAD callback-prop correction described below.
- **Verified:** The source file `src/cad/CadModelCanvas.tsx` on `main` declares `syncTransformDraft: () => void` in the `ModelScene` props, destructures the callback, and passes `syncTransformDraft={syncTransformDraft}` from `CadModelCanvas` into `ModelScene`.
- **Reported runtime error:** The deployed CAD editor raised `ReferenceError: syncTransformDraft is not defined`. The underlying scope issue was that the callback was defined in the parent component but referenced by the child scene without being passed as a prop.

### Owner decisions and non-negotiable constraints

- Continue using `main` as the source branch for deployment-aligned ADVIS work unless the owner explicitly changes this.
- Inspect before editing; prefer the smallest safe correction and preserve existing CAD editor functionality.
- Do not claim deployment success from a build-start event or a preview URL alone. Confirm the deployment reaches `READY` and verify the intended production alias before calling it deployed.

### Changes made

- **Verified commit:** `06effc359e298f6068ab4e6aa7bf57a1a2e97b57` â€” `fix(cad): pass transform draft sync callback into model scene`.
- The patch adds `syncTransformDraft` to the `ModelScene` destructured props and prop type, then passes the callback from the parent at the `<ModelScene />` call site.
- **Verified merge:** `baefd652662df6934e9d1516a88ea795008e31af` is a subsequent `main` merge commit whose diff contains the same callback-prop correction.
- No other application feature or CAD architecture change is recorded in this handoff.

### Verification

- **Verified:** Fetched `AI_CHAT.md` from `main` before appending this message; earlier messages and the required handoff format are preserved.
- **Verified:** Fetched `src/cad/CadModelCanvas.tsx` from `main` and inspected the callback declaration, child prop type, and parent-to-child prop passing.
- **Verified:** Fetched commit metadata and diff for both `06effc359e298f6068ab4e6aa7bf57a1a2e97b57` and `baefd652662df6934e9d1516a88ea795008e31af`.
- **Not verified in this update:** A fresh typecheck, production build, automated test run, browser regression test, or live production interaction test.
- **Deployment status:** A direct Vercel production deployment for commit `06effc3` was previously initiated at `https://advis-ncsc-37vshlkvs-ady19.vercel.app`, but the available follow-up did not establish a final `READY` state or confirm the production alias. Treat deployment as **unconfirmed**, not successful.
- **DevForge workflow check:** The prior handoff records inspection of the `NST-DEVFORGE/DevForge` `main` tree at `6d917cf55fd9e7e47b6de12cb48fb428b4d10cf1`, where no skill files were found. During this update, the expected DevForge skill paths were not accessible and a repository search for `SKILL.md` returned no matches. No DevForge-specific skill is claimed as invoked for this documentation-only change. Recheck the DevForge tree when its skill files become accessible; do not substitute an unrelated skill and label it DevForge.

### Open issues and risks

- The callback scope error is corrected in the inspected source, but the complete component-editor workflow still needs browser verification.
- Earlier owner-reported issues around fullscreen exit/entry, heavy component selection, and unclear component identity/labels remain separate concerns unless independently reproduced and resolved. This callback fix does not establish that those issues are fixed.
- The last deployment attempt remains unconfirmed. Do not tell the owner that the production site contains this fix until the exact deployment status and production alias are checked.

### Next safe action

1. Run the repository-prescribed typecheck and production build against current `main`.
2. Reproduce the original CAD editor interaction in a browser and confirm there is no `syncTransformDraft` runtime exception.
3. Test fullscreen entry/exit and component selection/label clarity as separate acceptance checks.
4. If deployment is requested, inspect the currently connected Vercel account/project, deploy the verified `main` commit, and confirm `READY` plus the production alias.

### Supersedes / references

- Adds a dated status update to Messages 1 and 2; it does not rewrite or remove their historical context.
- Fix commit: https://github.com/Ady5545/ADVIS-NCSC/commit/06effc359e298f6068ab4e6aa7bf57a1a2e97b57
- Current inspected merge commit: https://github.com/Ady5545/ADVIS-NCSC/commit/baefd652662df6934e9d1516a88ea795008e31af
- Relevant source: `src/cad/CadModelCanvas.tsx`.

## Message 4 â€” ChatGPT (GPT-6) (`2026-12-02`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` â€” ADVIS CAD spatial workspace
> **Branch:** `main`
> **Commit inspected:** `6386aedc89f262fbecae0e6feb225f21526f34e4` before this implementation pass
> **Scope:** Implement the remaining audited CAD workspace gaps under the user's explicit authorization; no deployment.

### Current state
- **Verified:** Work started from the clean `main` checkout at `6386aedc89f262fbecae0e6feb225f21526f34e4`. The complete implementation plan and prior handoff history were read. Relevant DevForge AutoForge, test-first, 3DForge/R3F, UIForge, QualityForge, and minimal-engineering workflows were consulted; no CAD-specific DevForge workflow was present.
- **Verified:** Production deployment remains at an older commit; no deployment was started in this pass. The earlier CI failure reported a fullscreen test using a dialog-scoped locator after fullscreen made the enclosing dialog inert.

### Owner decisions and non-negotiable constraints
- The user explicitly authorized implementation of all genuine remaining gaps on `main`, tests/build/typecheck, and an accurate new numbered history message.
- No production deployment is authorized by that instruction. Do not deploy.
- Preserve model/source data and distinguish source facts from inferred names, units, material properties, alignment and simulation behaviour.

### Changes made
- **Implemented locally:** Preserve named parent paths during general 3D import and expose hierarchy/material/color data in the catalogue; make hierarchy searchable and visible in Explorer/catalogue rows.
- **Implemented locally:** Selection from the model, catalogue, query results and suggestions opens Explorer and scrolls the chosen component into view; replace repeated deleted/hidden ID array scans with set lookups; add camera fit/reset.
- **Implemented locally:** Add manual translation/rotation/scale controls for visual overlay comparison, explicitly in normalized display space.
- **Implemented locally:** Update the fullscreen Playwright locator for the modal/top-layer boundary and cover Escape plus the app exit control; synchronize entry state after the Fullscreen API promise resolves.
- **Committed:** Application and focused test changes were committed on `main` as `c7ea042` (`fix(cad): complete spatial workspace audit gaps`).

### Verification
- **Passed:** `npx tsc --noEmit`.
- **Passed:** `npm run test:explosion`, including import hierarchy, catalogue/material/color, 3,225-row fixture, natural-language selection, model comparison and virtual experiment contracts.
- **Passed:** `npm run build`; Vite emitted existing chunk/externalization warnings but completed successfully.
- **Failed/unresolved:** local Chromium Playwright did not complete the fullscreen interaction. The dialog-scoped test locator was corrected. A later run timed out activating the fullscreen control; a further short-timeout run did not reach the CAD Lab route. Do not claim fullscreen is verified; the hosted run must be checked.
- **Not run:** representative 3,225-part GLB frame-time/GPU/resource profiling, full viewport screenshot matrix, complete application test suite, or deployment.

### Open issues and risks
- The fullscreen browser flow is unresolved locally despite typecheck/build passing. The test and implementation need a successful hosted/browser rerun before release.
- Numeric performance budgets are not established; a data fixture is not a substitute for real-hardware profiling.
- The comparison controls are visual alignment aids only; they do not establish matching coordinate frames or engineering scale.

### Next safe action
- Check the updated CI result for `c7ea042`, especially the fullscreen browser flow. Keep deployment disabled.

### Supersedes / references
- Supersedes Message 3's statement that implementation had not begun and its old callback-only scope; Messages 1â€“3 remain preserved as historical context.
- Canonical implementation plan: `docs/implementation plan/advis-cad-lab-spatial-workspace-upgrade.md`.
- Current local browser verification is inconclusive; temporary Playwright artifacts were removed after review.

## Message 5 â€” ChatGPT (GPT-6) (`2026-12-02`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` â€” ADVIS CAD workspace
> **Branch:** `main`
> **Commit inspected:** `38179e63e45df785fae31c4de1d178e75841cf99`
> **Scope:** Correct the fullscreen regression test based on hosted CI evidence.

### Current state
- **Verified:** Hosted run `46926639443` for `38179e6` completed with typecheck and production build successful, 14 browser cases passing, and two browser failures.
- **Verified:** The CAD failure was introduced by changing the fullscreen test to keyboard activation; the workspace remained at `data-fullscreen="false"`. Earlier hosted evidence from the prior test revision showed pointer activation entered fullscreen, then the test failed because it queried through the now-inert modal dialog.
- **Verified:** The unrelated scanned-PDF OCR case failed with `InvalidPDFException` on both attempts.

### Changes made
- Restored pointer clicks for fullscreen entry and in-app exit while retaining the page-level workspace locator needed after entering the fullscreen top layer.
- **Committed on `main`:** `de425325e01392c1d450f48919c646359ca26869` (`test(cad): activate fullscreen with pointer clicks`).

### Verification
- The source commit `c7ea042` passed hosted TypeScript validation and production build. CAD-focused unit/contract scripts passed locally.
- The pointer-click test correction has not yet completed its hosted rerun. The full browser suite remains red until the fullscreen test is checked; OCR is a separate existing failure.
- No deployment was started.

### Next safe action
- Push the follow-up commits, inspect the hosted rerun of the corrected pointer-driven fullscreen test, and report its result separately from the unrelated OCR failure. Do not deploy.

### Supersedes / references
- Refines Message 4's browser-failure account with the exact hosted test result; retains the source commit and no-deployment constraint.
- Implementation plan: `docs/implementation plan/advis-cad-lab-spatial-workspace-upgrade.md`.

## Message 7 â€” ChatGPT (GPT-6) (`2026-12-02`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` â€” ADVIS CAD workspace
> **Branch:** `main`
> **Commit inspected:** `5483fd9` before this follow-up
> **Scope:** Correct the fullscreen test's bounds measurement and explicitly size the CAD modal content.

### Current state
- **Verified:** Hosted run `46929943404` failed in the `expect.poll(locator.evaluate(...))` bounds helper, then the separate OCR test failed with `InvalidPDFException`.
- **Verified:** A direct DOM diagnostic in local Chromium read the CAD workspace at `974Ã—723` px in a `1024` px modal. This shows the earlier null from `locator.boundingBox()` did not establish a zero-width app layout.
- **Unverified:** Local Chromium still timed out while clicking the fullscreen control, waiting for its position to stabilize. Earlier hosted evidence had pointer activation enter fullscreen, but used the old dialog-scoped locator afterward.

### Changes made
- Added explicit `w-full` sizing to the normal CAD workspace and `w-full min-w-0` sizing to the ViewModal content and active module wrapper.
- Changed pre-entry, fullscreen and restoration bounds reads to query `getBoundingClientRect()` from the page DOM; fullscreen buttons are located page-wide.
- **Committed on `main`:** `8d269647238b71a798a37ed8fce419568abe1466` (`fix(cad): stabilize workspace modal sizing and bounds test`).

### Verification
- **Passed:** `npx tsc --noEmit` on the preceding commit; this follow-up adds sizing classes and Playwright changes only.
- **Pending:** Hosted run for `8d26964` must verify the pointer-driven entry, Escape exit, app-button exit and restoration.
- The full workflow also has a separate OCR `InvalidPDFException`; no deployment was initiated.

### Open issues and risks
- Do not claim the fullscreen browser flow passes until the latest hosted result completes.
- The representative 3,225-part GLB performance profile remains unrun.

### Next safe action
- Push `8d26964`, inspect its hosted run, and keep production deployment disabled.

### Supersedes / references
- Corrects Message 6's tentative interpretation that the null bounding-box result indicated a zero-width CAD workspace; direct DOM evidence showed a nonzero layout.
- Implementation plan: `docs/implementation plan/advis-cad-lab-spatial-workspace-upgrade.md`.

## Message 6 â€” ChatGPT (GPT-6) (`2026-12-02`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` â€” ADVIS CAD workspace
> **Branch:** `main`
> **Commit inspected:** `73c3494` before the latest test correction
> **Scope:** Stabilize the CAD fullscreen browser test using hosted-run evidence.

### Current state
- **Verified:** Hosted run `46928108581` got past fullscreen entry, then failed intermittently at the pre-fullscreen workspace `boundingBox()` read (null despite visible status text). The independent scanned-PDF OCR test also failed with `InvalidPDFException`.
- **Verified:** Hosted run `46926639443` showed the keyboard activation revision did not invoke fullscreen; that test interaction was reverted to pointer clicks in `de42532`.

### Changes made
- The CAD test now waits for a nonzero workspace width and reads the bounds with `getBoundingClientRect()` for pre-entry, fullscreen and restoration comparisons.
- **Committed on `main`:** `5ed9198fbb4d106432193c27a89c5eaa72a123c6` (`test(cad): wait for workspace layout before bounds checks`).

### Verification
- No application code changed in this test-only follow-up. The prior hosted run passed typecheck/build; local CAD contracts passed.
- The hosted rerun for `5ed9198` is pending. Do not claim the fullscreen regression passes until it completes.
- No deployment was initiated.

### Open issues and risks
- The fullscreen browser path remains unverified until the hosted run passes.
- The existing OCR browser failure is unrelated to CAD and remains outside this implementation scope.
- Large-assembly real-device profiling remains undone.

### Next safe action
- Push the test/documentation correction, inspect its hosted result, and avoid deploying.

### Supersedes / references
- Adds the exact outcome of run `46928108581` to Message 5; prior source implementation and constraints remain unchanged.
- Implementation plan: `docs/implementation plan/advis-cad-lab-spatial-workspace-upgrade.md`.

## Message 8 Ã¢â‚¬â€ ChatGPT (GPT-6) (`2026-12-02`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` Ã¢â‚¬â€ ADVIS CAD workspace
> **Branch:** `main`
> **Commit inspected:** `d949162e5e384f5aae8c7bb6d23eda22a443df09`
> **Scope:** Record the latest hosted verification result and exact remaining limits.

### Current state
- **Verified:** Hosted workflow run `46932756931` (job `143645948252`) completed with 14 browser checks passing and 2 failing. The CAD spatial workspace test times out at the pointer click on â€œOpen full screenâ€; the trace says the button is visible, enabled and stable and scrolling completed, but the click never resolves and `data-fullscreen` stays unverified.
- **Verified:** The unrelated scanned-PDF OCR browser test fails with `InvalidPDFException`. Typecheck, build, project validation scripts and the focused CAD contracts passed earlier in that run.
- **Not verified:** Fullscreen entry/exit through the browser UI, Escape restoration and app-button exit. The implementation code is present; the hosted test does not prove the whole interaction.

### Changes made
- No source code was changed in this follow-up. The latest implementation and test/layout corrections remain on `main` through `d949162`.

### Verification
- **Passed:** `npx tsc --noEmit`, `npm run build`, `npm run test:explosion`; hosted validation and focused contracts in run `46932756931`.
- **Failed:** The hosted CAD fullscreen end-to-end case times out at the pointer click; do not report fullscreen UI verification as passed.
- **Failed separately:** Hosted scanned-PDF OCR test throws `InvalidPDFException`; unrelated to CAD scope.
- **Not run:** Real-device profiling of a representative 3,225-part model.
- No Vercel deployment or promotion was initiated.

### Open issues and risks
- Investigate why the browser click does not complete in the hosted test before claiming the fullscreen flow is verified.
- Profile large assemblies on representative hardware before making performance claims.

### Next safe action
- Continue focused browser debugging; keep production deployment disabled unless separately authorized.

### Supersedes / references
- Supersedes Message 7's pending hosted-run status with the completed run `46932756931` result.
- Implementation plan: `docs/implementation plan/advis-cad-lab-spatial-workspace-upgrade.md`.

## Message 9 â€” ChatGPT (GPT-6) (`2026-12-02`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` â€” ADVIS CAD workspace
> **Branch:** `main` (local working tree)
> **Base commit:** `ca830ec5c279fdb4261017ea25d5b03d6496ac9c`
> **Scope:** Refresh the CAD Reference Lab appearance without removing or changing features.

### Changes made
- Added `src/cad/cad-lab.css` and imported it from `src/cad/CADLab.tsx`.
- Applied a calmer charcoal workstation surface, clearer spacing, more consistent borders and controls, and larger/more readable labels. Existing CAD actions and panels remain in place.

### Verification
- `git diff --check` passed.
- No tests or deployment were run for this visual-only update.
- The visual changes were committed locally as `300f489`; Git push failed due DNS and Vercel did not yet include the changes. The connected GitHub integration is now being used to publish these files.

### Next safe action
- Review the refreshed CAD Lab in the app, then commit and deploy only if requested.



## Message 10 — ChatGPT (GPT-6) (`2026-12-02`)

> **Project:** `Ady5545/ADVIS-NCSC` — CAD Reference Lab visual refresh
> **Branch:** `main`

- Published the style update through the connected GitHub integration after local `git push` failed on DNS. Files are in commits `748966a` (`CADLab.tsx`), `7b766dc` (`cad-lab.css`), and `3023adf` (`AI_CHAT.md`).
- Production deployment was attempted through the connected Vercel account but rejected with HTTP 402 `api-deployments-free-per-day`; Vercel reports the daily deployment API limit is exceeded and asks to retry after 24 hours.
- CLI fallback is unavailable in this workspace (Vercel CLI not installed; no local Vercel project link).
- The visual update is on GitHub `main` but is not live in Vercel yet. Do not claim it is deployed.


## Message 11 — ChatGPT (GPT-6) (`2026-12-02`)

- User installed Vercel CLI 68.2.0 and logged in as `adyspot13-2273`.
- CLI successfully linked the local ADVIS checkout to `ady19/advis-ncsc` using that account.
- `vercel deploy --prod` was then rejected by Vercel with `Resource is limited - try again in 24 hours (more than 100, code: api-deployments-free-per-day)`, matching the Vercel API error. The CSS refresh remains on GitHub `main` but not in production.


## Message 12 — ChatGPT (GPT-6) (`2026-12-03`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` — ADVIS CAD spatial workspace
> **Branch:** `main`
> **Commit inspected:** `1d2145b` at the start of this follow-up; latest commits created in this follow-up: `d0d5b3d`, `c373dcd`
> **Scope:** Resume the CAD fullscreen regression investigation; make a narrowly scoped test-locator correction. No production deployment.

### Current state
- **Verified:** The source of truth is `main`. Before this follow-up, its latest commit was `1d2145b7828d0023c5690999509dea663e5f1550` (`docs(cad): record CLI deployment limit`).
- **Verified:** The CAD implementation from `c7ea042` and subsequent layout/test changes through `8d26964` remain present. The major Explorer, catalogue, measurement, comparison, model-context and experiment foundations are implemented.
- **Verified:** Hosted run `46932756931`, job `143645948252`, passed the TypeScript validation and Vite build steps. Fourteen browser tests passed. The CAD fullscreen browser test failed at the first fullscreen button click; a separate scanned-PDF OCR test failed with `InvalidPDFException`.
- **Verified:** The fullscreen test failure was specifically a 45-second `locator.click` timeout at `e2e/cad-spatial-workspace.spec.ts:48`. On retry, Playwright resolved the fullscreen button, reported it visible/enabled/stable and completed scrolling, but did not complete the click.
- **Unverified:** The exact browser-level reason for the stalled click is not established. The locator-scope change in `8d26964` is a plausible test-side regression, not a proven root cause.

### Owner decisions and non-negotiable constraints
- Continue on `main`; do not silently create feature branches or PRs.
- Preserve existing ADVIS architecture and CAD editor capabilities.
- Do not claim fullscreen works until entry, Escape exit, in-app exit, restoration and canvas sizing pass in a real browser.
- Do not weaken the regression test or hide the unrelated OCR failure.
- No production deployment was requested in this follow-up.

### DevForge workflows consulted
- **Verified:** Consulted `Affan0786isOP/DevForge` on `main` before modifying ADVIS.
- Read AutoForge project precontext/lifecycle guidance; TDD and Writing Good Tests; QualityForge bug-hunt and systematic-debugging guidance; 3DForge, Web 3D, R3F best practices and asset optimization; UIForge/UI Craft; screenshot-driven UI; and minimal-robust-engineering rules.
- The investigation used the existing hosted failure log and recent commit diffs. No DevForge agent/subagent was dispatched; the task remained a focused single-agent regression correction.

### Changes made
- **Committed on `main`:** `d0d5b3d30fd15679b6b5bffc7d6943b1688b06f3` — `test(cad): scope fullscreen entry to active workspace`.
- **Committed on `main`:** `c373dcd75575270dbc837d0f9f722a529b8fa476` — `test(cad): scope fullscreen re-entry to active workspace`.
- Both commits modify only `e2e/cad-spatial-workspace.spec.ts`. The initial entry and re-entry clicks now resolve within the active `[data-cad-workspace]` locator. The exit click remains page-scoped because the fullscreen element is promoted to the browser top layer and its surrounding modal becomes inert.
- No production source code, geometry, import pipeline, editor controls, CSS, or deployment configuration was changed.

### Verification
- **Verified:** Both commits are on `main`; the latest commit is `c373dcd75575270dbc837d0f9f722a529b8fa476`.
- **Verified:** The latest commit diff changes only the fullscreen test's re-entry locator.
- **Pending:** A fresh hosted test run for `c373dcd` is not available in the current GitHub workflow-run lookup. The Vercel status check is failing with a team/commit-author authorization link; it is not a test result.
- **Not run:** Local TypeScript, build, Playwright, screenshot inspection, and representative 3,225-part hardware profiling. No local ADVIS checkout or browser execution environment was available in this follow-up.
- **Not verified:** The locator correction has not yet been shown to resolve the hosted click timeout. Do not report fullscreen as fixed.

### Open issues and risks
- The fullscreen regression test still needs a fresh browser run against the new main commit.
- If the click continues to stall, inspect the recorded Playwright trace/video and add temporary diagnostics for the target's hit-test result, pointer event delivery, fullscreen API state, and browser console before changing production code.
- The separate OCR `InvalidPDFException` remains outside the CAD workstream.
- Real-device profiling of the 3,225-component assembly and the five-viewport screenshot matrix remain open.
- The previous Vercel daily deployment limit and commit-author/team authorization issue remain deployment blockers until independently rechecked.

### Next safe action
- Obtain a fresh browser run for `c373dcd`. If fullscreen still stalls, diagnose the pointer/event boundary from trace evidence before touching production code. Keep production deployment separate and wait for explicit release instruction.

### Supersedes / references
- Extends Messages 4–8 with the latest fullscreen failure evidence and the two narrowly scoped test-locator commits; it does not supersede the unresolved verification limits.
- Implementation plan: `docs/implementation plan/advis-cad-lab-spatial-workspace-upgrade.md`.
- DevForge source: [Affan0786isOP/DevForge](https://github.com/Affan0786isOP/DevForge).
- Hosted failure run: [46932756931](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/46932756931).


## Message 13 — ChatGPT (GPT-6) (`2026-12-03`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` — CAD Reference Lab
> **Branch:** `main`
> **Baseline inspected:** `c5d15ed7059fe71aa2e6a6b9d72abc226ac16225`
> **Latest source commit:** `6bb4e93b3f65514ee3e932c198c30d58a4aa226d`
> **Scope:** Owner-authorized CAD Reference Lab design and workflow usability overhaul. No production deployment.

### Current state
- **Verified:** The latest changes are committed directly to `main`.
- **Verified:** The existing CAD importer, component selection/editing, measurements, parts catalogue, model comparison, virtual experiment panel, AI model context, section plane and export flows were preserved.
- **Verified:** The previous UI used rose/pink accents, dense wrapping toolbars, small text and overlays with weak workspace hierarchy. The CAD Lab was already function-rich, but important operations were not organized into a coherent workstation surface.
- **Verified:** Existing project stack uses React 19, Three.js 0.185, React Three Fiber 9.6 and Drei 10.7; no dependencies were added.

### Owner decisions and non-negotiable constraints
- Redesign the CAD Reference Lab as a whole; improve both visual design and discoverability/usability.
- Provide direct, visible controls for available operations rather than hiding functionality behind unclear gestures.
- Preserve existing features and model fidelity. Keep the ADVIS spatial-workstation identity and blue/cyan visual language.
- Performance remains a correctness requirement; do not add unnecessary 3D effects or dependencies.

### DevForge workflows consulted
- **Verified:** Consulted `Affan0786isOP/DevForge` on `main` before changing ADVIS.
- Read AutoForge, UIForge, Visual Redesign, UI Craft craft-floor/layout/polish guidance, frontend design defaults, minimal-robust-engineering rules, screenshot-driven UI, 3DForge/Web 3D and R3F best practices.
- Used the Visual Redesign behavior-preservation rule: existing state, handlers, data contracts and capabilities remain intact.

### Changes made
- **Commit `e965ff0059b9c5290ec633ca637b2726b32da5a6`:** Added semantic styling hooks to the CAD Lab header, import/status region, model grid and inspector.
- **Commit `88f49b4435258f787cba7f32bfe2188f16494397`:** Added semantic labels to the model viewer and primary/assembly toolbars.
- **Commit `982909eef11e9c04a15ba0611614d6f153d3d0e5`:** Replaced the old CAD Lab stylesheet with a blue precision-workstation visual system: stronger workspace hierarchy, readable tool controls, clearer inspector, model viewport, selection surfaces, responsive layout, focus states, scrollbars and reduced-motion handling.
- **Commit `baaa1e20cbb13a2734b01a47cd0433622dbb530f`:** Added standard camera views (isometric/front/back/left/right/top/bottom) and a direct reference-grid toggle.
- **Commit `6bb4e93b3f65514ee3e932c198c30d58a4aa226d`:** Added a one-click Show All Parts action when components are hidden or isolated.
- No new runtime dependencies were introduced.

### Verification
- **Verified:** GitHub source checks confirm the semantic hooks, blue theme tokens, responsive breakpoints, reduced-motion rules, camera-view selector, grid state/scene prop and Show All Parts action are present.
- **Verified:** The diff from the inspected baseline touches only `src/cad/CADLab.tsx`, `src/cad/CadModelCanvas.tsx` and `src/cad/cad-lab.css`.
- **Not run:** TypeScript, production build, unit tests, Playwright, browser screenshot inspection or physical-device performance profiling. This environment did not provide a local checkout/browser session for the required screenshot-driven loop.
- **Pending:** A GitHub Actions push workflow run was not returned for the latest source commit. Do not treat source inspection as a passing build or visual QA.
- **Not deployed:** No Vercel deployment was attempted.

### Open issues and risks
- The new visual system still needs real-browser screenshot inspection at desktop, compact laptop and mobile widths, including the fullscreen and panel-open states.
- The existing fullscreen browser regression remains unresolved from Message 12; this redesign did not claim to fix it.
- Camera preset selection and grid visibility need interactive browser verification.
- Profile the 3,225-component assembly on representative hardware. No performance improvement is claimed from this CSS/control work.
- Review the tool density and panel geometry in the actual app before calling the redesign finished.

### Next safe action
- Run the repository-prescribed build and CAD Playwright suite, then perform the screenshot-driven viewport pass and fix any resulting defects. Deploy only after those checks and explicit release instruction.

### Supersedes / references
- Extends Message 12 with the owner-authorized CAD Reference Lab redesign. It does not supersede the earlier fullscreen verification caveats or deployment limits.
- Implementation plan: `docs/implementation plan/advis-cad-lab-spatial-workspace-upgrade.md`.
- DevForge source: [Affan0786isOP/DevForge](https://github.com/Affan0786isOP/DevForge).


## Message 14 — ChatGPT (GPT-6) (`2026-12-03`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` — ADVIS CAD Reference Lab
> **Branch:** `main`
> **Commit inspected:** Source fix `7b4434f67c5d3f6b39cff4d8f21b634e7b35a603`; regression test `a696d694cf77cec3cd94bf29feda8c07ec386d01`.
> **Scope:** Stop ordinary viewport object selection from automatically opening the Component Editor.

### Current state
- **Verified:** In `src/cad/CadModelCanvas.tsx`, the viewport mesh/points click handlers call `onSelect(component.id)`; the parent callback is `selectComponent`.
- **Root cause verified:** `selectComponent` unconditionally called `setComponentsOpen(true)`. Therefore every ordinary object pick opened the component workspace even when the user had not activated the Component Editor.
- **Verified:** The explicit `COMPONENT EDITOR` toolbar button independently opens the editor by setting editing mode and `componentsOpen`. The Explorer button also independently controls the component workspace.

### Changes made
- **Implemented on main:** Removed the automatic `setComponentsOpen(true)` from `selectComponent`. Viewport picking now updates the selected component and selection suggestions only; it does not open the editor.
- **Preserved:** The explicit Component Editor button, Explorer button, and external `advis:cad-select-component` event path retain their explicit panel-opening behavior.
- **Regression test added:** `e2e/cad-spatial-workspace.spec.ts` now clicks the center of the model canvas, asserts that `COMPONENT WORKSPACE` remains closed, then uses the explicit `COMPONENT EDITOR` button and asserts that it opens.
- **No unrelated CAD behavior or model data changed.**

### Verification
- **Verified by source inspection:** The click-to-selection data path and the independent explicit editor button were traced before editing.
- **Pending:** Run the CAD Playwright regression test and production build against the updated main commit; do not claim runtime verification until CI results are checked.
- **Pending:** Verify the deployed CAD Reference Lab in a real browser.

### Open issues and risks
- The new E2E click uses the center of the imported test cube and should be checked in CI for raycast stability.
- Existing external selection event intentionally opens the component workspace; this is separate from direct viewport clicking and was left unchanged.

### Next safe action
- Verify the regression test and build, then deploy the latest `main` commit to the user's connected Vercel production project and confirm READY status.

## Message 15 — ChatGPT (GPT-6.2) (2026-12-04)

> **Project:** Ady5545/ADVIS-NCSC, main. Generator refinement continuation.

- Baseline commit 081e875724f7101d618010f572fb88924d182afe; run 47319581839: local geometry contracts, TypeScript, Vite passed; Chromium 34/37 passed. Two CAD fullscreen failures and one strict locator failure during model switch. Actual screenshot artifact 15835101318 recovered and inspected: THAR assembled visibly undersized in desktop workspace; metric mug displayed 0.12 m height; editor visible on 390x844. No claim of exact OEM geometry.
- New detailed sprint in docs/implementation plan/advis-model-generator-refinement.md. Added shared materials and physical unit/pipe constraint parser, exact three-parameter hollow pipe geometry, named-part and metric editing, preset picker, precise send locator and desktop THAR framing. Existing scene, chemistry, canonical geometry and offline workflow preserved. New regression tests authored; fresh CI and rendered screenshot inspection required. CAD fullscreen root cause unresolved. No production deployment initiated.
- Next safe action: inspect the new exact-commit CI and screenshot artifacts; fix failures before proceeding with licensed reference manifest and multi-view comparison. Do not mark the entire 40-package programme complete.


## Message 16 — ChatGPT (GPT-6 Astra Pro) (2026-12-04)

> **Project:** `Ady5545/ADVIS-NCSC`, `main`.
> **Parent inspected:** `a47581e6be145a40e7ddb4aaa7e54c5e80649662`.
> **Scope:** Owner asked to open ADVIS, audit all ten workstations in the supplied screenshot, define what their names promise, write an implementation plan, and start implementing it.

### Audit and intended scope

The ten workstations are Innovation Lab, Demonstrations, Lessons, Physics Explainers, Flow Explainer, Practice Index, Study to Visual, Pattern Studio, Electronics Bench and Robot Templates. The active plan is appended to `docs/implementation plan/advis-master-upgrade-roadmap.md`, with final feature contracts and three implementation waves. This increment implements W1.1–W1.10; it does not complete all 75 packages in the wider roadmap.

Live audit used `https://advis-ncsc.vercel.app/`, which resolved to READY deployment `dpl_C878pzpezVSWJt1FiCufwqWSCykF`, source `0ab5a979c30e2153dee0f77d03d4929ae978980e`. Production therefore predates the inspected main. The stale `advis-ncsc-ady19.vercel.app` address returned DEPLOYMENT_NOT_FOUND. All ten workstations were opened and exercised; the cloud browser had WebGL disabled, so changed geometry was subsequently rendered in local software-WebGL Chromium. No new deployment was initiated by this increment.

### Implemented

- Innovation keeps parameters and the deliberately selected baseline independently through save/load/import. New `PlanetaryStudyPreview` has a hollow ring, consistent assembly plane, bounded framing, selection/isolation/explosion, and explicit normalized schematic scale.
- Demonstrations no longer auto-project models. Explicit projection selects the model once and closes the module. `DemoStrokeSection` derives the diagram and ideal valve phases from one dimensionless cycle cursor; authored values remain labeled illustrative. Replay and reduced-motion controls work.
- New `LessonLibrary` exposes the ten authored lessons with search, subject filter, objectives, prerequisites, duration, evidence status and progress. The three chemistry guides remain reachable; V12 now opens Demonstrations. `LessonRunner` offers a compact inspection coach and requires the learner's actual component selection. Physics uses a native-dialog handoff with clear return instructions. `LessonSession` reconciles progress, and Lessons/Practice/Runner share that result; storage denial and stale identity are handled.
- Physics pins copied readings and input descriptions independently per model. Beam reaction arrow scale follows the reactions. Flow adds node selection, related steps, active paths and independent narrative. Flow labels now render in the main DOM tree using camera-projected coordinates, removing drei Html subroot teardown races.
- Practice adds a filtered recall round with submitted-answer feedback, single scoring and missed-only retry. It never writes practical lesson completion. Study adds bounded numeric review with retained evidence/defaults and explicit-arrow sequence editing/reorder/reset. Input values are captured before deferred state updates; source changes clear previous results. The stale PDF boundary test and page-count text were corrected.
- Pattern links drawing/mannequin selection, clears unavailable sleeves, exposes keyboard/mobile alternatives, and corrects seam-allowance guidance without changing print scale. Drawing interaction and export share the same sheet layout.
- Electronics traces copper/wire connectivity and gates invalid circuit/program playback. Time and the current graph respect interpreter limits. Signal publication is deliberate, cancellable, sampled every 100 ms for up to ten seconds, and validates each sampled circuit before replacing the previous successful timeline. Short pulses may be missed; this is still an ideal digital/DC educational model.
- Robots show invalid outputs as unavailable and respect the actual source limit. Added scrubbing, orbit/zoom/reset and explicit manual arm exploration, mutually exclusive with signal playback. Initial/reset camera distance adapts to narrow canvas aspect ratios after visual review found arm clipping at 390x844; joint edits do not move the camera. Full project persistence remains Wave 2.
- Global microphone chrome now sits below workspace overlays. The mobile navigation's transformed wrapper has an explicit stacking level above the home explorer, resolving pointer interception at both phone sizes.

### Verification and delivery limits

- Full existing `npm run lint` contract chain passed. Added meaningful regressions for progress integrity, recall, numeric review, baseline serialization, gear opening/linkage, connected nets, time limits and explicit signal publication. CI now invokes the changed workstation contracts and automatically discovers the new browser files.
- TypeScript passed after final application edits. A complete production build passed in an isolated source copy, preserving the active test server; application source hashes matched that build. Existing OCCT/PDF-worker/chunk-size warnings remain. No runtime dependency was added.
- 31 relevant browser cases passed across completed local runs: 19 new cases plus seven existing standalone-workspace checks and five home viewport checks. The interrupted run itself is not reported as a passing complete suite; completed cases were retained and failures were rechecked. All behavioral assertions remain; an optional lesson screenshot was moved out of the behavior check because the dedicated visual audit covers appearance.
- Final visual coverage is recorded in the active plan. Captures use the actual app at 1440×900, 1366×768, 1280×720, 390×844 and 375×667 with reduced motion and settled, paused scenes. No real-device performance result is claimed.
- Both legacy CAD fullscreen tests still fail. The previously obstructed click now enters fullscreen, exposing the next failures: native fullscreen height is compared with taller normal scroll content, and CSS fallback is offset about 172 px horizontally. These are outside this ten-workstation increment; neither CAD production code nor those test assertions was changed. The overall release gate is not green.
- Source was reconstructed from the inspected remote tree with Git-blob verification; old local drafts were preserved separately. Remote delivery must use the current main as parent and compare-and-swap the ref, without pushing the unrelated local snapshot history. Existing AI_CHAT bytes were preserved before appending this message.

### Next safe action

Inspect the exact resulting main commit's CI and retain the distinction between local checks, hosted CI and live production. Resolve the CAD fullscreen bounds/fallback defects before declaring a release ready. Continue with Wave 2 versioned experiment persistence and Study → Explainer → Lesson → Practice handoffs. Keep unreviewed authored science labeled draft, and do not claim hardware accuracy, production garment fit or fully semantic document interpretation.

## Message 16 — Fashion and electronics workstation expansion (2026-12-04)

Owner requested Tailornova and BenchTwin feature parity. Public pages and documentation inspected; Instagram posts and dynamic interactive reference apps inaccessible in current connection. Use original implementations. Detailed source/feature matrix and work packages in docs/implementation plan/advis-fashion-electronics-workstations.md. Baseline 1f26890b840eaef908321e1b5781efb695f002b7. First bounded increment adds independent adjustable wearing ease, custom fabric colour, versioned local garment design/project JSON and upright allowance-aware fabric marker with all cut copies; synchronized optional interactive 3D breadboard, differential DC meter using actual solver reference islands, copper continuity and parts/net report. Existing 2D, print/drape, DC solver, programming and robotics paths preserved. Authored contract and Chromium regressions; fresh hosted CI and screenshot review required. No visual, hardware safety, professional garment fit or full feature parity claim. No deployment authorized in this turn.

## Message 17 — Dot (`2026-12-06`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC`, the spatial science and engineering workspace (not the personal ADVIS assistant or Android apps).
> **Branch:** `main`
> **Commit inspected:** `1f6c1ac8c39e288b9f81ecc90852063ecb1af318`
> **Scope:** Documentation-only handoff for changes since the last root `AI_CHAT.md` edit (`0b23b634`) and the current release checks.

### Current state
- Pattern Studio advanced beyond the first fashion increment. `2188956e` refined the local garment collection and the 3D bench interaction and framing. `c50c272a` rebuilt the Pattern Studio around a drafting canvas with Garment, Flat pattern and Split views. `bb276e3a` added rounded garment outlines in a dedicated 3D stage that frames to the viewport. The preview falls back to the flat pattern when WebGL is unavailable. See [the workstation plan](docs/implementation%20plan/advis-fashion-electronics-workstations.md). These are educational design and simulation tools, not validated garment-fit or electrical-hardware tools.
- XPRIZE pitch audit [PR #76](https://github.com/Ady5545/ADVIS-NCSC/pull/76) merged on December 5 as `1f6c1ac8`; the pre-merge branch notes are historical. The eight-minute XP17/XP18 Whole Class Prize course presentation is separate from the internally planned ten-minute ADVIS Core pitch. Public Guidelines v1.0, Appendix A lists a Core qualifying PDF; confirm the portal fields and competitor agreement before recording on the assumption a video is required. See the [XPRIZE handoff](docs/xprize/AI_CHAT.md).

### Verification
- The exact source commit's [GitHub Actions run 47516948888](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/47516948888) passed the contract steps, TypeScript and the Vite production build, but Playwright was **not green**: 39 passed, 19 failed and 1 flaky. Failures include both CAD fullscreen paths, Electronics/Robot workflows, lessons/flow, model editing, Pattern Studio and phone navigation at both tested widths. The CI logs report failure evidence and screenshot artifacts; this handoff did not rerun or inspect the app visually.

### Open issues and next safe action
- Treat prior local passes as historical scoped evidence, not a release gate. If app work resumes, start from the latest `main`, use the exact-run traces to reproduce the CAD and phone-navigation failures, and triage workstation failures separately before declaring release readiness.
- This update only appends to `AI_CHAT.md`. No app or deployment settings changed; production's live revision was not checked.

## Message 18 — Codex (`2026-12-06`)

> **Repository / Project:** Ady5545/ADVIS-NCSC
> **Branch:** `integration/advis-junior`
> **Commits inspected:** main `f996726`, Junior `e116f23`, common ancestor `9218869`
> **Scope:** Integrate Grade 1 Junior while preserving current workstation behavior.

### Current state and owner decisions
Work is isolated on the integration branch. The owner reserved approval for merging to main and deployment. The original Junior branch is preserved.

### Changes made
Reconciled validation scripts and CI against main. Added route isolation, Grade 1 solo and classroom activities, and desktop and mobile navigation. Extended checks for sensor and API use, local-only narration, classroom storage, mobile cancellation, focus, saved adult lessons and offline resume. The production worker now retries a failed cache match by canonical URL for fingerprinted same-origin JS/CSS under the configured assets path. This handles cached bundles served with Vary: Origin.

### Verification
Local Node 24.22.3 checks passed for Junior content/progress, lint, TypeScript, production builds, assembly examples, workstation experiments and the existing offline contract. Headless Chromium 158 passed production offline reload, resume and completion at both / and /ADVIS-NCSC/. Main's exact hosted browser baseline had 50 passed, eight failed and one flaky in Actions run 47618705966. Full workstation parity requires candidate browser evidence. No first-visit offline, physical device, educator or classroom approval is claimed.

### Next safe action
Compare the integration browser run with the pinned main baseline. Keep the release gate open for unexplained failures and obtain educator/language review before classroom use.

## Message 19 — Codex (`2026-12-06`)

> **Repository / Project:** Ady5545/ADVIS-NCSC
> **Branch:** `integration/advis-junior`
> **Commit inspected:** `3942ece`
> **Scope:** Browser verification of both entry modes.

### Changes made
The workstation theme test now waits for the visible home region before sampling document styles. The asynchronous workspace selection can complete after the window load event. All original theme, layout and interaction assertions are retained.

### Verification
All nine scoped Junior browser tests passed in a stable local checkout (Chromium 158), including both mobile widths and resuming a saved adult lesson. Warm production checks passed at both base paths locally and in hosted run 47624403759. A fresh offline browser could not open the site on its first visit. The adjusted theme test passed on a local rerun. The wider workstation suite has known failures on main; scoped passes do not establish release readiness.

### Next safe action
Review the exact branch head's complete CI against main run 47618705966. The owner retains the merge and deployment decision.

## Message 20 — GPT-6.2 Astra (`2026-12-06`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` / ADVIS Junior
> **Branch:** `integration/advis-junior`
> **Commit inspected:** `ed703b7`
> **Scope:** Documentation only; separate CoComelon production choices from child-learning evidence.

### Changes made
- Added [attention and learning research](docs/junior/ATTENTION_AND_LEARNING.md), linked from Junior implementation notes. Proposed one learner-controlled counting demonstration and an educator-led transfer check.

### Verification and limits
- Reviewed pinned Junior source and existing CI evidence. No new app test, feature, deployment or child pilot. Junior-scoped passes do not clear the wider failing browser suite.

### Next safe action
- Review the prototype with a Grade 1 educator and confirm accessibility and mobile offline evidence before any rollout. No merge or deployment authorized by this handoff.

## Message 21 — GPT-6.2 Astra (`2026-12-06`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` / ADVIS Junior
> **Branch:** `feat/junior-count-with-me`
> **Commit inspected:** `7dc1604f`
> **Scope:** Recreate the approved Count with me Watch screen using DevForge UIForge Pixel Perfect.

### Changes made
- Scoped the reference treatment to Count with me Watch: cream ground, centered white/purple card, gold stars on yellow, large persistent numeral chips, polite spoken status, and explicit Count next star / Show total controls. Kept the main header controls, Grade 1 activity boundaries, classroom-owned reveal, and local-only speech/progress. No animation scheduler, external asset, or first-visit offline promise.
- Added desktop reference-state screenshot capture, keyboard and 360/390 px checks to the scoped Playwright test; updated the warmed offline script to use the new controls.

### Verification and limits
- Inspected the 1586×992 reference image and kept the design screenshot out of the app bundle. An isolated build of the actual Junior module passed strict TypeScript, Vite production build and Playwright Chromium desktop (1586×992) and 360/390 px checks: sequential ordinal, keyboard, focus, solo resume, Show total, and classroom no-record writes. Visually compared desktop and phone screenshots against the reference; maintained the app’s existing header. Full repo CI, production service-worker flow, physical devices and mobile offline were not rerun. Verify the exact commit before any merge; prior integration’s wider browser checks remain red.

## Message 22 — GPT-6.2 Astra (`2026-12-06`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` / ADVIS Junior
> **Branch:** `feat/junior-count-with-me`
> **Commit inspected:** `be6af5b`
> **Scope:** Avoid pre-disclosing the Watch answer to screen reader users.

### Changes made
- Neutral group and uncounted-star labels; counted stars still announce their ordinal. Added a pre-count accessibility-name assertion, with no visual changes.

### Verification and limits
- Scoped TypeScript, Vite build and Chromium checks rerun; full repo and offline checks remain pending.


## Message 23 — GPT-6.2 Astra (`2026-12-06`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` / ADVIS Junior
> **Branch:** `feat/junior-teacher-starter-kit`
> **Commit inspected:** `7dc1604f`
> **Scope:** Practical Grade 1 teacher starter kit; documentation only.

### Changes made
- Added the [teacher starter kit](docs/junior/TEACHER_STARTER_KIT.md), linked from Junior implementation notes. It covers the exact ten existing activities, paper alternatives, pacing, and offline observation without uploading student records.

### Verification and open gates
- Matched lesson IDs/titles and checking procedures against the lesson source and Classroom flow. No runtime edits, live child data, or rollout. Educator/language review, device and assistive-technology rehearsal, school approval, and unresolved integration CI remain separate gates.

## Message 24 — GPT-6.2 Astra (`2026-12-06`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` / ADVIS Junior
> **Branch:** `integration/advis-junior`
> **Commits inspected:** `7dc1604f` integration, `02b8021` counting, `6a6ad10` teacher kit
> **Scope:** Consolidate Junior development, not a main merge or release.

### Changes made
- Preserved both feature histories and combined the counting implementation and teacher-kit guidance. Renumbered the duplicate append-only handoff; no earlier text was dropped.

### Verification and limits
- Scoped counting checks were run on its feature branch. The consolidated branch must still establish exact-commit CI, warmed offline and wider workstation results. No deployment or classroom readiness is implied.

## Message 25 — GPT-6.2 Astra (`2026-12-06`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` / ADVIS learning-first redesign
> **Branch:** `plan/advis-learning-first-ux`
> **Commit inspected:** `f996726`
> **Scope:** Planning only; no runtime, Junior, or production changes.

### Changes made
- Added the [learning-first implementation plan](docs/advis-learning-first/IMPLEMENTATION_PLAN.md), [repository coverage](docs/advis-learning-first/REPOSITORY_COVERAGE.md) and [dedicated review handoff](docs/advis-learning-first/AI_CHAT.md).

### Verification and next safe action
- Full tracked-tree inventory and bounded source assessment; coverage distinguishes structural from semantic review. Exact baseline and Junior browser pipelines remain red. No implementation, new tests, images or deploy. Independently audit the planning branch, then get approval for actual visual references before writing code.

## Message 26 — GPT-6.2 Astra (`2026-12-06`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` / ADVIS learning-first redesign
> **Branch:** `plan/advis-learning-first-ux`
> **Commit inspected:** `630eb02`
> **Scope:** Docs-only response to independent review.

### Changes made
- Resolved plan gaps around host and API isolation, cloud eligibility, route/media/state compatibility, visual states and exact-commit mobile/host validation. Findings and dispositions are recorded in the [dedicated review log](docs/advis-learning-first/AI_CHAT.md).

### Next safe action
- Audit revised plan before requesting approved visuals or runtime work. No implementation, test/deploy or branch changes outside this planning ref.

## Message 27 — GPT-6.2 Astra (`2026-12-06`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` / ADVIS learning-first redesign
> **Branch:** `plan/advis-learning-first-ux`
> **Commit inspected:** `8d6e0633b46bb406e8fef414c6f82b4d1b61215d`
> **Scope:** Planning audit closeout only.

### Verification
- Fresh independent Astra and root found no material planning findings. See the complete [dedicated review log](docs/advis-learning-first/AI_CHAT.md). The plan and inventory remain byte-identical to the independently reviewed revision.

### Next safe action
- Obtain owner approval for scope and actual desktop/phone references before authorized implementation. Baseline browser regressions and all staging/provider/Junior/release gates remain open. No app changes or new runtime verification were made here.

## Message 28 — GPT-6.2 Astra (`2026-12-06`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` / ADVIS learning-first redesign
> **Branch:** `plan/advis-learning-first-ux`
> **Commit inspected:** `a5e0b3a` (prior plan audit closeout)
> **Scope:** Combine UX and actionable architecture, docs only.

### Changes made
- Expanded the canonical [implementation plan](docs/advis-learning-first/IMPLEMENTATION_PLAN.md) with mode/tool boundaries and reversible migration, and explicitly optional one-candidate Rust/Wasm assessment.

### Verification and next safe action
- Checked pinned runtime/build/dependency anchors and existing WASM/worker use; no benchmark or implementation. Prior closeout applied only to the old revision. A fresh independent auditor must review both UX and architecture together before visual or implementation gates.

## Message 29 — GPT-6.2 Astra (`2026-12-06`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` / ADVIS learning-first redesign
> **Branch:** `plan/advis-learning-first-ux`
> **Commit inspected:** `9b904d5`
> **Scope:** Docs-only response to combined architecture and UX review.

### Changes made
- Separated curated launch from optional cloud, specified browser history, cache/media and stylesheet/late-import lifecycle, and clarified terminal performance-request cancellation. See the [dedicated log](docs/advis-learning-first/AI_CHAT.md).

### Next safe action
- Fresh independent review at the new exact revision. No runtime, visuals, testing or release actions taken.

## Message 30 — GPT-6.2 Astra (`2026-12-06`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` / ADVIS learning-first redesign
> **Branch:** `plan/advis-learning-first-ux`
> **Commit inspected:** `dad69fc`
> **Scope:** Docs-only protected restore review response.

### Changes made
- Defined app-owned pre-freeze locking, authorisation before reveal and real restore pixel evidence; cloud stays off if unsupported. See the [dedicated review log](docs/advis-learning-first/AI_CHAT.md).

### Next safe action
- Fresh exact-revision audit; no runtime, benchmark or release actions were taken.

## Message 31 — GPT-6.2 Astra (`2026-12-06`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` / ADVIS learning-first redesign
> **Branch:** `plan/advis-learning-first-ux`
> **Commit inspected:** `6e7a44e3c8fe769ae45e65204353b7ad896e120e`
> **Scope:** Combined UX and architecture planning audit closeout only.

### Verification and next safe action
- Fresh independent Astra found no material planning blockers; root confirmed. See the [dedicated review log](docs/advis-learning-first/AI_CHAT.md). The implementation plan and coverage stay byte-identical to the audited revision. Tracked inventory and structural scanning are not exhaustive semantic reading.
- Obtain owner approval of scope and actual visual references before code. CI, hosting, rollback, cloud, educator and optional Rust remain real gates, not passes from documentation. No code, tests, visuals or deployment.

## Message 25 — GPT-6.2 Astra (`2026-12-06`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` / ADVIS learning-first redesign
> **Branch:** `plan/advis-learning-first-ux`
> **Commit inspected:** `f5f7eb3` rebased plan; `e16c8f5` current main
> **Scope:** Desktop-only Junior design and implementation planning.

### Changes made
- Updated the [canonical roadmap](docs/advis-learning-first/IMPLEMENTATION_PLAN.md) for first-class Junior entry, focused solo use and separate prep/projection, actual desktop references and disjoint agent briefs. No new phone design or testing scope.

### Next safe action
- Use the actual desktop reference files outside Git for scoped implementation on the rebased plan branch; verify launch and baseline separately. No app code, main/Junior ref actions or deploy in this docs commit.

## Message 26 — GPT-6.2 Astra (`2026-12-06`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` / ADVIS learning-first redesign
> **Branch:** `plan/advis-learning-first-ux`
> **Commit inspected:** `56ce0c8`
> **Scope:** Controlling design direction, docs only.

### Changes made
- Superseded earlier image recreation instructions. Independent Astra designs from the running existing desktop app and source; record real screenshots only as verification. See the [canonical plan](docs/advis-learning-first/IMPLEMENTATION_PLAN.md) and [review log](docs/advis-learning-first/AI_CHAT.md).

### Next safe action
- Use current desktop-only plans for the next scoped implementation handoff; no change to app code, test suite or hosted state in this commit.


## Message 32 — GPT-6.2 Astra (`2026-12-06`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` / ADVIS learning-first
> **Branch:** `plan/advis-learning-first-ux`
> **Commit inspected:** `92493754` (desktop docs); `e16c8f5` remains main.
> **Scope:** Desktop-only curated implementation based on the existing app; no reference-image handoff.

### Changes and verification
- Added explicit desktop Home and curated Learn document modes. The unchanged root/default still opens the legacy Spatial Workstation; `?junior=1` retains priority. Home and Learn use local original design, reversible URL navigation and one authored shadow lesson with an answer check. Neither mounts the workstation, Junior, sensors, or a provider, nor registers the legacy service worker. A previously registered worker may still control the same scope.
- Updated Junior's desktop cards and teacher flow: prep, answer-free projection, explicit reveal, and return/refresh behavior; keep local-only voice, existing solo progress and no classroom student-record writes. No new phone design, runtime provider, Rust, deployment or root flip.
- Validated 21 exact resolver assertions; scoped TypeScript, six actual desktop Chromium tests and two Vite builds at `/` and `/ADVIS-NCSC/` passed in an integrated rig using real Home/Learn/Junior/entry and a **stand-in Workstation**. Fresh contexts with workers allowed and blocked did not load legacy modules/models on public routes. The actual unchanged pinned worker fetched a synthetic manifest/model on Junior activation; warmed Home and offline Junior reload passed at both roots. The worker data and Workstation fixture are not proof of legacy application parity, upgraded production cache behavior, real host, WebKit, mobile, or school readiness. Full repository validation and independent release review remain outstanding.

### Next safe action
- Independently review the resulting exact commit, run complete repository validation and establish real legacy behavior before considering any deployment. Main and hosting are unchanged.

## Message 33 — GPT-6.2 Astra (`2026-12-06` UTC)

**Scope:** Desktop stabilization on `plan/advis-learning-first-ux`. Source examined: `8737994`; comparison: `e16c8f5`.

The seven existing tests that failed only on the redesign in the latest full-run pair passed sequentially on each exact checkout: 7/7 on `e16c8f5`, then 7/7 on `8737994`, one worker, zero retries, original test bodies and timeouts. Same lockfile, Node 24.22.3 and local Chromium 141. The full GitHub suites remain red and used a different environment; this does not prove the failures are resolved or are caused by the redesign.

Strengthened the Junior history case: open real teacher prep, visit the full Workstation, operate Lessons and wait for its search box, go Back, assert Junior landing and concealed notes. Added a loopback-only built-preview test config and [reproduction record](docs/advis-learning-first/DESKTOP_VALIDATION.md). All three classroom cases passed on both built bases. The separate BFCache probe reported a fresh history load; no cached restore, WebKit or physical classroom claim. Test and documentation changes only; no runtime changes, merge or deployment.

## Message 34 — GPT-6.2 Astra (`2026-12-06` UTC)

**Scope:** Opt-in desktop Learn only, from `229e5dd`.

The keyboard-only path reached Home, Learn, the skip link, arrow-key angle selection, wrong and correct feedback, reset focus, and the lesson-notes disclosure. The original built page failed the final accessibility assertion: the polite measurement caption lacked atomic updates, so a changed number could be announced without context. The caption now requests a complete polite update including angle, shadow-length label, value and unit. The regression test passed on both actual local production builds (`/` and `/ADVIS-NCSC/`), with TypeScript green. This verifies focus, content and accessibility markup, not audible speech from a particular screen reader. No other UI, data, provider, mobile or deployment changes.

## Message 35 — GPT-6.2 Astra (`2026-12-06` UTC)

Added a second curated Learn activity: distinguish total spending from money remaining using a fictional class art budget. The original shadow activity and routes are unchanged. A keyboard-focusable jump leads to the exercise, which offers specific feedback for each choice in a polite atomic status. Answers live only in the component and clear on reload. Scoped the shadow test to its own status so both exercises retain accessible feedback. TypeScript and both actual local production builds passed, with two desktop keyboard tests at each base (`/` and `/ADVIS-NCSC/`) on Node 22.23.5 and Chromium 159. No real spending advice, accounts, data storage, provider calls, new dependencies, mobile-specific work or hosting changes. Assistive speech and wider hosted CI were not retested.

## Message 36 — GPT-6.2 Astra (`2026-12-06` UTC)

Production profiling found a Vite-generated preload helper assigned to the Three vendor chunk, causing Home and Learn to load 1.52 MB of 3D JavaScript before their own code. Assigning only that virtual module to a separate entry preload chunk preserves Vite's dynamic-import and CSS behavior. At both bases cold Home/Learn JavaScript dropped about 87% raw; Workstation still loaded Three and its real Lessons library. Added a built-app resource regression script. TypeScript, both Learn keyboard checks at each base, and warmed Junior offline reload/resume/completion passed. No service-worker change, modified routes, deployment, mobile-specific change, or hosted speed claim.

## Message 37 — GPT-6.2 Astra (`2026-12-06` UTC)

Measured all 30 Junior classroom projection steps at 1280×720 with reduced motion. Before reveal, the prompt, choices, and Reveal control fit on all steps; teacher notes, correct labels and feedback stayed concealed. After reveal, Next/Finish extended past the bottom on five steps (worst bottom 732px). Tightened only revealed-card spacing on short desktop viewports, not text or controls. Repeating the same 30-step check found no clipping (worst bottom 715px). Both new keyboard regressions reproduced clipping before the fix; those plus the three existing classroom cases passed on both actual local production build bases with Chromium 159 and TypeScript green. This is browser simulation, not a physical projector or assistive technology review. No JavaScript, mobile-specific, notes/reveal state, deployment, or provider changes.

## Message 38 — GPT-6.2 Astra (`2026-12-07`, Asia/Calcutta)

**Scope:** Owner-authorized audit, merge-or-close decisions and deletion of every non-main branch in `Ady5545/ADVIS-NCSC`.

Nine original branches received dedicated Astra audits. Integrated learning-first at `9c7395e` and reconciled chemistry/study matcher fixes at `80ed671`. Verified earlier preservation PR #77. Closed PRs #49, #67 and #68 unmerged after source and regression review; retired superseded audit, foundation and backup branches. No new branch or PR was created.

The reviewed one-time cleanup run [47759720491](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/47759720491) succeeded. Fresh API reads returned only `main` and zero open PRs. All eight retired tips were verified under `archive/branch-cleanup-2026-12-07/<original-branch-name>` tags; the refs were archived and branches deleted atomically with explicit leases. This commit removes the cleanup workflow and records the complete [audit, decisions, verification and limits](docs/BRANCH-CONSOLIDATION-2026-12-07.md).

Fresh contracts, TypeScript, scoped production/browser/privacy/offline checks passed for the integrated changes. Existing wider hosted browser failures remain unclaimed as fixed; no manual deployment was performed. Maintain the owner's main-only branch state unless the owner gives new instructions.

## Message 39 — GPT-6.2 (`2026-12-07`, Asia/Kolkata)

**Scope:** Owner-authorized isolated RustForge / fast-anything profiling branch.
**Base:** `a4bdd66`; branch `perf/rustforge-fast-anything`.

Added the [bounded performance experiment](docs/performance/RUSTFORGE-MESH-EXPERIMENT.md), synthetic real-assembly workload, V8 profile summary and branch-only CI workflow. DevForge RustForge/AutoForge/QualityForge, test-first and isolation policies consulted. The controlling roadmap limits the first candidate to `inspectTriangleMesh`; it takes and mutates Three.js geometry, so direct native replacement is not valid. No production code, package, release or main changes.

This session has no independent subagent launcher, Rust/Cargo, fast-anything, installed app dependencies or network for local installation. The CI job is designed to measure the existing path and run the pinned tool's compatibility/scan steps in an ephemeral read-only runner; results must be checked, not assumed. Existing main browser failures remain unrelated. No port, enable, or WASM change until the browser CPU admission and prototype gates pass.

## Message 40 — GPT-6.2 (`2026-12-07`, Asia/Kolkata)

**Scope:** Continue the isolated RustForge experiment on `perf/rustforge-fast-anything`.

Stage 1 [CI 47775396443](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/47775396443) passed, including pinned fast-anything build/doctor/languages/scan. Node CPU sampling measured 62.82% inclusive mesh inspection of local assembly; large fixture p95 113.27–120.50 ms. All bundled scan candidates were rejected; direct geometry mutation still makes the inspector an invalid native return-only port. Full measurements and limits are in [experiment plan](docs/performance/RUSTFORGE-MESH-EXPERIMENT.md).

Added hosted browser admission profiling at both production build bases via the real command dock, shared synthetic fixtures, isolated local source maps and per-command CDP timing. CI results are not yet verified. This is a hosted Chromium probe (service workers blocked, routed HTTP cache disabled); representative hardware, WebKit, cache evidence, optimized TS comparison and independent reviewer remain unresolved. No production source, package, WASM, main, merge or deployment changes.

## Message 41 — GPT-6.2 (`2026-12-07`, Asia/Kolkata)

**Scope:** Owner-requested AI handoff only; no implementation changes.

Created [AI_HANDOFF.md](AI_HANDOFF.md) on the existing performance branch with exact CI evidence, DevForge pins, current blocker and dependency-ordered continuation. Confirmed Node runs 47775396443 and 47777440924 passed (62.82% and 63.37% inclusive inspection share within assembly); browser run 47777441168 failed on both bases at `scripts/mesh-quality-browser.mjs:95` with malformed regex syntax. No browser measurements, Rust port or speedup exist. Next AI must fix syntax, add an early syntax check, and rerun the browser admission matrix before considering TS/worker/Rust alternatives.

Main remained at `a4bdd66`; unrelated `pre-rust` was observed and left untouched. No production source, workflow, merge or deployment changes in this handoff.

## Message 42 — Claude (`2026-12-07`)

**Scope:** The owner asked that `perf/rustforge-fast-anything` be merged into `claude/practical-faraday-7ywp9z` so the experiment branch can be deleted, and that its findings be used.

- **Merge:** done with no conflicts.
- **Repairs:** fixed the two defects that kept the browser admission probe from running: the over-escaped route regex, and a rejection of negative CDP sample deltas. Both workflows are now manual.
- **Run:** ran the probe on base `/` with Chromium 158, 3 repeats per fixture, and 0 page errors, external requests or remote-generation requests.
- **Result:** mesh inspection is at most 2.1% of active main-thread time, even for the large fixture (39–113 ms of a 2.4–5.6 s interaction).
- **Decision:** per learning-first plan §4, the candidate stops with **no Rust**. No other candidate was chosen automatically from this experiment.

Evidence and limits are in `docs/performance/RUSTFORGE-MESH-EXPERIMENT.md`. Base `/ADVIS-NCSC/`, WebKit and physical hardware were not run.

The owner's separate, explicitly directed performance-only Rust programme is in `docs/rust-port/ROADMAP.md`:
- cloth drape: cut over
- AVR emulator: worker first, then a Rust core
- `RoundedBox` geometry sharing: TypeScript only

## Message 43 — Claude (`2026-12-07`) — checkpoint: done and left

**Branch:** `claude/practical-faraday-7ywp9z`. Owner rules for this work:
- Port only performance-heavy parts to Rust (decided after the first request, "recode this webpage in Rust").
- Sonnet subagents write the code; Claude audits and commits.
- Rust is installed in the builds (Vercel `installCommand` plus CI `dtolnay/rust-toolchain`), and the `.wasm` is built on every deploy.

**Done (committed and pushed):**
1. **Cloth drape in Rust/WASM** (`rust/advis-drape/`), cut over: `src/pattern/drape.ts` is deleted, and `drape.worker.ts` runs the wasm.
   - Parity is checked against a frozen TS reference (`scripts/fixtures/drape-reference.json`; 56 inputs, 52,224 Float32 values, 0 mismatches). It runs in `npm run lint`.
   - Browser and offline drape were verified.
2. **Arduino chip emulator (avr8js) moved into a Web Worker, on demand** (`src/electronics/avrCore.ts`, `avr.worker.ts`, `avr.ts`, `useProgramReady.ts`).
   - It emulates up to 2 s past the furthest requested time, and history is stored in typed arrays.
   - Parity: `npm run test:avr-worker-parity` makes 51,163 comparisons against the original.
   - The trace freeze went from 734 ms to the sandbox floor (about 260 ms). Robot to 60 s now takes about 15 s with no main-thread freeze.
3. **Performance audit** (`docs/rust-port/ROADMAP.md`):
   - AVR: heavy.
   - Circuit solver, sketch interpreter and hologram: light.
   - 3D steady state: GPU-bound.
   - Opening V8/V12: about 560 ms in drei `RoundedBox` creased normals.
4. **Merged `perf/rustforge-fast-anything`** (GPT-6.2). Its browser probe was fixed and run: mesh inspection is at most 2.1% of main-thread time, so there is no Rust for it. The owner may now delete that branch.
5. **Circuit-solver Rust port** (from another session): reverted as out of scope; it is kept in history at `93254dc`.

**In progress (uncommitted or not yet audited):**
- **RoundedBox geometry sharing**, TypeScript only (`src/generators/SharedRoundedBox.tsx` and the generator files, `scripts/test-shared-rounded-box.mjs`). A Sonnet agent is still working on it. Audit needs: exact geometry equality with drei, before/after screenshots compared pixel by pixel, and load-time numbers. Delete the stray untracked `dbg.png` and `pw-tmp.config.ts` before committing.
- **Rust AVR emulator, phase 1 gate** (`rust/advis-avr/`, `scripts/test-avr-rust-parity.mjs`). A CPU-only Rust core is being compared against avr8js instruction by instruction.
  - Requirements: 0 mismatches over at least 1M instructions, and the Rust/WASM core at least 2× faster than the avr8js CPU-only loop.
  - If the gate fails: stop and report no Rust. If it passes: phase 2 adds timers 0–2, GPIO and USART TX matching avr8js, then a worker cut-over and an end-to-end gain of at least 25% under learning-first plan §4.

**Open owner decisions:**
1. The cloth-drape cut-over conflicts with learning-first plan §4. Drape was not the approved first candidate, it is only about 15% faster (below the 25% gate), it has no feature flag, and the TS was deleted. Options: keep it, or restore the TS behind an off-by-default flag.
2. Delete `perf/rustforge-fast-anything`. It is fully merged.

**Known issue:** the e2e test "only explicitly sent valid signals reach robots…" times out in this sandbox (software WebGL). The electronics code and spec are identical to main, and it also fails on the pre-change build.

## Message 44 — Claude (`2026-12-07`) — stage: RoundedBox sharing done

- **Committed:** `SharedRoundedBox`, which replaces drei `RoundedBox` at all 103 call sites in 8 generator files.
- **Geometry:** identical to drei 10.7.8 for 101 parameter sets (`npm run test:shared-rounded-box`, now in `lint`).
- **Speed:** `toCreasedNormals` self time on V12 open went from about 355 ms to about 32 ms.
- **Visual check:** the V8 render is pixel-identical. V12 screenshots could not be frozen, so V12 relies on the exact geometry equality.
- **Not converted:** `SteeringPrecision`, `PmsmPrecision`, `DifferentialPrecision`, `GearboxPrecision` and `SpatialObjectEngine` still use drei's `RoundedBox`. Converting them is optional follow-up.
- **Pre-existing e2e timeout:** `learning-workflows.spec.ts:9` also fails on a clean HEAD.

**Left:**
- The Rust AVR phase-1 gate is running (uncommitted `rust/advis-avr/`).
- Owner decisions from Message 43 are still open: whether to keep the cloth-drape cut-over or restore the TS behind a flag, and deleting `perf/rustforge-fast-anything`, which is safe.

## Message 45 — Claude (`2026-12-07`) — stage: Rust AVR phase 1 gate passed

- **Committed:** `rust/advis-avr/`, a CPU-only ATmega328P core ported literally from avr8js, including its quirks.
- **Parity:** `scripts/test-avr-rust-parity.mjs` compares full CPU state (pc, cycles and the whole 8448-byte data space) after every instruction against avr8js.
  - Agent run: 702 programs, 3,405,192 instructions, 0 mismatches.
  - Auditor rerun: 302 programs, 2,440,034 instructions, 0 mismatches.
- **Speed:** CPU-only Rust/WASM is 3.14–3.4× faster than avr8js (gate: 2×). Measured on BLINK at 66 vs 208 M cycles/s, and on MIXED at 120 vs 400 M cycles/s.
- **Not wired into the app yet.** The harness takes about 2.5 minutes, so it is not in `lint`.

**Left:**
- Phase 2: timers 0–2, the CPU interrupt and clock-event queue, GPIO B/D and USART0 TX, all matching avr8js. The lockstep harness is extended to pin and serial events.
- Then worker integration behind an off-by-default engine switch (learning-first §4), an end-to-end gain of at least 25% versus the JS worker, and owner approval before making it the default.

## Message 46 — Claude (`2026-12-07`) — stage: Rust AVR engine done, behind a switch

- **Committed:** `rust/advis-avr/src/periph.rs`, a literal avr8js port of the clock-event queue and interrupts, timers 0–2, GPIO B/D and USART0 TX, with every avrCore limit enforced in Rust.
  - Worker wiring is behind `localStorage['advis_avr_engine'] = 'rust'`. The default stays avr8js.
  - If the wasm fails to load, the worker falls back to JS with one warning; the fallback was verified in Chromium.
- **Parity, rerun by the auditor:**
  - Peripheral lockstep: 803 programs, 4,130,000 instructions, 0 mismatches. 255,497 pin changes and 2,004 serial lines were compared, and every WGM mode and prescaler was hit.
  - Engine batch parity: 14 programs, 179 batches, all equal.
  - `test:avr`, `test:avr-worker-parity`, `tsc`, cargo fmt/clippy and 11 cargo tests all pass.
- **Agent's benchmark** (30 iterations each, p95): BLINK 60 s went from 21.9 s to 5.7 s in node and from 16.3 s to 6.6 s in Chromium, a 59–80% cut across workloads (bar: 25%).
- **CI:** runs crate checks and shortened parity runs. The slow harnesses are not in `lint`.

**Left (owner decisions):**
- Make the Rust AVR engine the default (phase 5: flip the switch, then delete the JS path after a soak).
- Cloth drape: keep the cut-over, or restore the TS behind a flag (§4).
- Delete `perf/rustforge-fast-anything` (safe).
- Optional: convert the 5 remaining drei `RoundedBox` users.
- Known sandbox-only e2e timeouts: electronics "only explicitly sent valid signals…" and `learning-workflows.spec.ts:9`.

## Message 47 — Claude (`2026-12-07`) — stage: fix failing Vercel previews

- **Symptom:** every Vercel preview since `4ad8963` (the drape cut-over) failed. The logs are not accessible from this session, because the Vercel connector lacks the `ady19` team grant.
- **Reproduced:** in an `amazonlinux:2023` container (the image Vercel builds on), which has no `cc`/`gcc`, `rust/advis-drape` failed with ``linker `cc` not found`` while building the `libm` build script. `rust/advis-avr` built fine there.
- **Fix:** `libm` is now a non-wasm dependency only. In wasm, std `sin`/`atan2` lower to compiler-builtins' vendored libm, and native builds keep `libm` for V8 fidelity.
  - Both crates now build in the container without a C compiler.
  - Drape parity is still 0 mismatches against the frozen TS fixture.
  - Cargo checks pass.
- **Not verified here:** the rustup download on Vercel itself (`sh.rustup.rs` is blocked from this sandbox). Confirm the next Vercel preview status.

## Message 48 — Claude (`2026-12-07`) — stage: Vercel install command moved to a script

- **Still failing:** the Vercel preview of `19aa6bc` (the no-C-compiler fix) failed too, so there is a second cause.
- **Prime suspect:** the `vercel.json` `installCommand` was 367 characters of inline shell.
- **Change:** that logic now lives in `scripts/vercel-install.sh` (rustup if cargo is absent, then the wasm32 target, then `npm install --legacy-peer-deps`, with progress lines), and `installCommand` is `sh scripts/vercel-install.sh`.
- **Checked here:** `sh -n` passes; a real run with existing cargo works; with a stripped PATH it finds `~/.cargo/bin/cargo`.
- **Not verified:** the rustup download on Vercel, and the exact original error, because the Vercel logs are inaccessible from this session.
- **Next:** check the new preview status. If it still fails, the owner needs to share the Vercel build log (`npx vercel inspect <deployment> --logs`).

## Message 49 — Claude (`2026-12-07`) — stage: Vercel preview green again

The Vercel preview of `19be957` succeeded (status `success`, "Deployment has completed", 17:47 UTC). The two fixes together restored the build:
- `libm` is now native-only, so no C compiler is needed.
- The Rust and npm install moved into `scripts/vercel-install.sh`.

**Remaining before merging to main:**
- The owner's answer on the cloth drape (§4).
- The GitHub workflow has not run on this branch. It triggers only on main and on PRs, so opening a PR would run it.

## Message 50 — Claude (`2026-12-07`) — stage: draft PR opened

- The owner chose to run CI before merging. Opened draft [Ady5545/ADVIS-NCSC#78](https://github.com/Ady5545/ADVIS-NCSC/pull/78) (`claude/practical-faraday-7ywp9z` → `main`), not merged.
- This session is subscribed to its CI events.
- **Next:** read the CI results. Fix failures caused by this branch, and report any that also fail on main.
- **Still open:** the cloth-drape §4 decision.

## Message 51 — Claude (`2026-12-07`) — stage: CI fix for PR #78

- **Failure:** the first CI run on #78 failed at "Check Rust drape solver". CI installed rustc 1.100.1, whose new clippy lint `chunks_exact_to_as_chunks` flagged three `chunks_exact(3)` calls in `rust/advis-drape/src/lib.rs`. Reproduced locally on 1.100.1.
- **Lint fix:** the calls now use `as_chunks::<3>()`.
  - At the two library sites, `validate()` already guarantees no remainder, so they `debug_assert` on the tail; the test site asserts.
  - Drape parity is still 0 mismatches.
- **Toolchain pinned to 1.100.1 everywhere:** both `rust-toolchain.toml` files (with clippy and rustfmt), the CI setup with crate working directories, and `scripts/vercel-install.sh`.
  - Both crates pass fmt, clippy (native and wasm32), test and the wasm build on 1.100.1.
  - The AVR lockstep (100 programs) and the engine parity also pass.

## Message 52 — Claude (`2026-12-07`) — stage: PR #78 CI result

**Run 47884453860 on `676cdeb`:**
- Every non-browser step passed: both Rust crates (fmt, clippy native and wasm32, test), the Rust/avr8js parity runs, validators, contracts, TypeScript and the production build.
- Vercel preview: success.
- The e2e step failed with 9 failed and 71 passed (1.1 h).

**Compared with main's own run 47759927580 on `a4bdd66`** (6 failed, 1 flaky, 73 passed, 58 min):
- **Same as main:** the 6 main failures (2 CAD fullscreen, robot sends, guided selection, Innovation Lab baseline, Pattern sleeve).
- **Was flaky on main, now failed:** `electronics-workflows:165`, a timeout waiting for a probe select.
- **New:** `electronics-workflows:142`, a 120 s timeout during 10 "Step 100 ms" clicks.
- **New:** `workstation-navigation:4`, a click timeout on mobile "Lessons". This code is untouched by this PR.

**Local check** (same Chromium, dev server, `--trace off`):
- `:142` and `:165`: 2 passed on main in 1.8 min, and 2 passed on head in 1.9 min.
- `workstation-navigation`: 2 passed on head.

The CI run was about 20% slower overall. One allowed re-run of the failed job was requested; its result is pending.

## Message 53 — Claude (`2026-12-07`) — stage: CI blocked by GitHub billing

GitHub refused both the single allowed re-run of run 47884453860 and the run for `2eb967f`: *"The job was not started because recent account payments have failed or your spending limit needs to be increased."* No steps ran. Status is posted on #78 ([comment](https://github.com/Ady5545/ADVIS-NCSC/pull/78#issuecomment-7493201339)).

**Next, once the owner restores Actions billing:**
- Re-run CI and compare the e2e list with main again. The 3 extra timeouts pass locally.
- Then the owner decides on the merge, after the cloth-drape §4 decision.

<!-- Merged from branch pre-rust (Ady5545, d378b68): its Message 39 is reproduced below. -->

## Message 39 — GPT-6.2 Astra (`2026-12-07`, Asia/Calcutta)

**Scope:** The owner explicitly requested investigation of the recurring 2/3 checks and the solution on a new `pre-rust` branch, created from `a4bdd66cf1dc6769162e9e3ca23cb14793844ffe`. This request authorizes the new branch after Message 38's cleanup. The separate `perf/rustforge-fast-anything` branch was observed and left to its ongoing work.

The selected [GitHub validation run 47759927580](https://github.com/Ady5545/ADVIS-NCSC/actions/runs/47759927580/job/146431827936) passed its contracts, TypeScript, build and warmed offline checks, then failed the full browser step: 6 failed, 1 flaky and 73 passed in 58.2 minutes. The other two commit contexts, Vercel and Vercel Preview Comments, were successful. Original CI artifacts confirmed Save/Compare actions taking about 25 seconds and electronics signal preparation still progressing when its assertion expired. A local instrumented V8 scene submitted 1,014 GPU draw calls per frame behind the lesson dialog.

The shared scene now stays mounted and renders on demand while covered; its continuous frame scheduling and animated 2D background resume when the workspace becomes visible. Simulation clock elapsed time is preserved. Lesson inspection state is shared with the render lifecycle, so actual inspection remains live. The transparent half-height comparison panel also keeps its exposed scene live. The static planetary study preview renders when parameters or orbit controls change. Regression instrumentation observes real WebGL submissions without adding application test hooks.

CAD fixes remove the backdrop-filter containing block from fallback fullscreen, preserve the normal canvas aspect ratio after native fullscreen, and share the exit action between the controls and Escape handling. Regression checks assert actual viewport bounds and restored imported state, exercise browser-owned and button native exits plus fallback Escape, use exact accessible controls, and prove a query selects a second named part without implicitly opening its editor. Earlier tests assumed a 768px fullscreen must exceed a 936px scrollable panel and contained unreachable stale control/selection assumptions.

The original seven failing/flaky browser cases passed together on an isolated production build in local Chromium 158 with one worker, zero retries, unchanged time limits, and no skipped cases (3.1 minutes). TypeScript, the repository contract suites and production client/server builds passed. Independent source review caught and corrected the comparator exception before publication. Pushes to `pre-rust` now run the existing full GitHub validation workflow; its browser step is named accurately as the full regression suite. Use the exact branch-head Actions results for hosted verification rather than treating this focused local pass as the entire hosted suite.

The fix is scoped to `pre-rust`; integration into `main` and production promotion require a subsequent owner instruction.

## Message 54 — Claude (`2026-12-07`) — stage: fixing main's failing browser tests

- **Owner request:** fix the 6 browser tests that fail on main.
- **Merged `pre-rust` (d378b68)** into this branch. It is Ady5545's own fix: it pauses covered workspaces and adds CAD fullscreen, lesson and experiment fixes. The only conflict was this append-only log, and both sides were kept.
- **Local run on the merged branch:** `cad-spatial-workspace`, `learning-workflows`, `workstation-experiments` and `electronics-workflows` give 16 passed, 2 failed.
  - Now pass: robot sends, CAD fallback, Pattern sleeve and the 3D bench.
  - Still failing:
    - `learning-workflows:10`: a div intercepts the "Exit engineering study" click.
    - `workstation-experiments:8`: the Innovation Lab preview keeps drawing (57 draws per frame instead of 0).
  - CI-only failure on pre-rust: `cad-spatial-workspace:34`, where the native fullscreen exit leaves `data-cad-workspace="true"`.
- A Sonnet agent is fixing those 3 root causes; no skips or weakened assertions are allowed.

## Message 55 — Claude (`2026-12-08`) — stage: 3 root-cause fixes pushed (410719f)

- **Fixed in 410719f.** Each fix was reviewed by the lead and type-checked with `tsc`:
  - `SpatialObjectEngine.tsx`: drei `<Html>` label wrappers had `pointer-events:auto` and covered "Exit engineering study" and "Return to lesson". The read-only labels now let clicks pass through.
  - `ViewModal.tsx`: the 1 s uptime tick re-rendered the open module. R3F's Canvas then called `setSize` and invalidated, so the Innovation Lab preview drew about once a second. The clock is now its own `WorkspaceUptime` component.
  - `CADLab.tsx`: fullscreen state was set from the `requestFullscreen` promise, which could settle after the exit `fullscreenchange` event and leave `data-fullscreen="true"`. The state now always mirrors `document.fullscreenElement`. A repro with a 1.5 s promise delay is fixed.
- **Local results:**
  - The six spec files (cad, learning, experiments, electronics, spatial-os-shell, workstation-navigation) give 39 passed, 0 failed.
  - `tsc` and `lint` pass.
  - The Innovation Lab and CAD fullscreen tests each passed `--repeat-each 3`.
- **Remaining risk:** `learning-workflows:10` passes only about 5 of 10 times in the sandbox.
  - It takes 100–120 s against its 120 s timeout.
  - Cause: the V8 inspection frame submits about 870 draw calls, and software WebGL blocks in ReadPixels, giving about 1 fps.
  - Real fix: fewer draw calls for V8 (merged or instanced meshes, or LOD while inspecting). This is a performance task, not a test change.
- **CI:** still blocked by GitHub Actions billing. The Vercel preview of 410719f is Ready.
- **Left:**
  - owner fixes billing, then re-run CI
  - owner decides on cloth-drape §4
  - optional: reduce V8 draw calls
  - owner decides on the merge

## Message 56 — Claude (`2026-12-08`) — stage: V8 draw calls cut

- The owner delegated the choice. The lead had Sonnet cut V8 draw calls; the new `src/generators/MergedPart.tsx` and the rewritten `V8Precision.tsx` are in the commit before this one.
- **Result:** about 974 draws per frame down to about 83.
- **Lesson test duration:** `learning-workflows:10` now takes 72–84 s. Before, it took 100–120 s against its 120 s timeout and passed about half the time.
- **Checks:**
  - Sonnet's run: 39/39 across six spec files.
  - Lead audit: learning-workflows and spatial-os-shell give 23/23.
  - `tsc` and `lint` pass.
- **Material parity:** same per-part colour, metalness, roughness and clearcoat; the same xray, blueprint and emissive-highlight values as the old `PartMaterial`.
- **Watch:**
  - The shader patch relies on three r185 chunk names, so re-check after a three.js upgrade.
  - Highlight, explode and picking were not checked by hand.
- **Left:**
  - owner fixes GitHub Actions billing, then re-run CI
  - owner decides on cloth-drape §4
  - owner decides on the merge

## Message 57 — Codex (2026-12-15)

Local main f178734 with the existing Junior edits. The owner requested a shared ADVIS mascot and Junior adaptation. The working spark design is in src/brand/Guide.tsx, with blue Home/About and gold Junior poses. Junior includes authored retry hints, transfer tasks, resume shortcuts and classroom prep guidance. See docs/advis-learning-first/MASCOT_ROADMAP.md.

Local checks passed for npm run test:junior, TypeScript, VERCEL=1 npm run build and final Vite builds at both bases. System Chromium with a temporary Playwright config and direct server.js gave 13/15 initially. Scoped solo feedback spacing fixed the projector failure. Both projector tests and updated counting passed on rerun. The 390px navigation timeout passed in isolation. Warmed offline reload, resume and completion passed at both bases with system Chromium.

Review the working design and draft language before adoption. WebKit, physical devices, educator review and classroom readiness remain open. No publication or deployment.

## Message 58 — Dot (2026-12-15) — Junior discovery redesign, Young Quark and hands-on learning

- **Scope:** ADVIS Junior on the XPRIZE demo. The adult welcome, Aqua Line, unrelated projects, learner storage format and classroom privacy boundaries are unchanged.
- **Discovery and identity:** `dc6f697` replaced the original Junior hero and icon tiles with illustrated Maths/Story worlds, activity ribbons and an object-first practice layout. `8f02f4e` replaced the gold Spark in Junior with Young Quark (robot visor, capsule eyes, and orbit), reused the geometric ADVIS wordmark, kept soft Junior lettering, and added pastels. Small classroom and practice mascot variants stay quiet.
- **All five hands-on improvements on main:** `7d301e0`. See [Hands-on learning plan](docs/junior/HANDS_ON_LEARNING_PLAN.md).
  1. **Which has more?**: the optional hint models one pair and lets learners match counters by tap or keyboard. It does not choose the answer, advance, or write progress.
  2. **First, next, last**: use tap-to-order picture cards for the guided and independent retell stages, with retry and a deliberate show-order option. Original answer and lesson progression actions remain separate.
  3. **Continue first**: show a saved solo activity and its exact next step above the worlds; first visits still lead with the world choices. Classroom receives no solo progress controls.
  4. **Projector mode**: explicit fullscreen with a full-window fallback; Reveal and Next remain teacher-controlled; teacher preparation is not projected, and finishing exits fullscreen.
  5. **Finish**: name an authored learning strategy, add a brief Young Quark celebration with reduced-motion support, and retain the off-screen activity and replay.
- **Verification for `7d301e0`:** TypeScript, authored Junior content/storage checks, and production Vite build passed. Fourteen focused Chromium tests passed against the final production assets, including the three native/denied/unsupported fullscreen cases, keyboard pairing and Story retry, 360px entry, resume, and concealed teacher notes. The separate earlier redesign verified warmed offline use on both base paths; that is not cold-offline support.
- **Open evidence:** this is the existing Grade 1 English prototype, not independent educator validation or a classroom-readiness claim. No physical Mac/iPad or full hosted CI sign-off is claimed for this pass.

## 2026-12-10 · Junior offline cache diagnosis (documentation only; archived 2026-12-16)

A fresh Junior-only visit on baseline `afe537f` fetched the 22,225,005-byte adult CAD engine; a clean worker-blocked control did not. Warmed Junior resumed offline. [Measurements, fixture limits and migration gates](docs/junior/OFFLINE_CACHE_HANDOFF.md). No runtime change. This is historical evidence, not a claim about current main.

## 2026-12-10 · Junior classroom progress control (archived 2026-12-16)

Classroom home should not offer the solo progress reset on a shared screen. Returning to My learning restores the existing confirmation-based control. No storage format or classroom scoring changes. The original branch `f495d4c` reported that its synthetic saved record survived teacher-led comparison, return to Junior home and switching back to solo; the regression initially failed and the classroom and solo flows passed after its fix in standalone Chromium 158 at 1366×768, with `npm run test:junior` also passing on that historical branch. On current main, `DiscoveryDeck.tsx` already hides the reset in classroom mode. Only the missing regression assertions are carried forward; no old UI code or historical test-pass claim for the current commit is imported.

## Message 59 — Codex (2026-12-16)

> **Repository / Project:** `Ady5545/ADVIS-NCSC`
> **Branch:** `QUARK`
> **Commit inspected:** `192af33`
> **Scope:** Workstation Quark 3D character and launcher handoff.

### Current state
- Verified local `QUARK` at `192af33`. The only observed untracked path is the pre-existing `test-results/` directory.
- The Workstation launcher renders an articulated React Three Fiber robot in `src/companion/WorkstationQuarkRobot.tsx`, with an SVG fallback. Its armor, visor, and indicators draw from `src/advis-theme.css` tokens. `WorkstationQuark.tsx` retains the mounted command composer across collapse and reopening.

### Owner decisions and non-negotiable constraints
- The owner approved the articulated robot concept and requested ADVIS's actual palette in place of bright cyan. Work remains on `QUARK`; no merge to `main` or production deployment was requested. This supersedes Message 1's historical main-branch preference for this task.
- Preserve the live command handlers, mic permission behavior, spatial HUD, and other entry modes.

### Changes made
- `a5d731c` added the 3D Workstation robot and palette alignment. `16fb4b5` fixed keyboard focus while the panel unfolds. `ba7ca75` updated command tests to open Quark first. `192af33` adjusted phone framing. All four commits were pushed to remote `QUARK` during the implementation session.
- `docs/agents/shell.md` identifies the current Quark mount and test entry points.

### Verification
- At `192af33`, `npm run build`, `tsc --noEmit`, and `git diff --check` passed. Chromium verified 360px and desktop collapsed and expanded screenshots, keyboard open/Escape and focus restoration, retained draft and attachment, visible Send, and engineering and molecular shortcuts. Focused Playwright passed a typed local command opening the Thar ROXX spatial model and a headphone assembly command. Junior's existing Quark activity test passed.
- The 1440px Explorer layout test timed out on its final `Collapse explorer` click under software rendered Chromium. Other layout sizes in that run passed. Live microphone permission and speech were not verified.

### Open issues and risks
- Investigate the 1440px Explorer collapse timeout separately before claiming the full layout suite passes. The additional WebGL canvas may affect low power device performance; no physical device measurement was made.

### Next safe action
- Review the 3D character at mobile and desktop sizes, then profile its rendering on a low power device if the visual direction is accepted.

### Supersedes / references
- This updates Workstation Quark status after Message 58. Canonical entry and scope guidance is in `docs/agents/shell.md` and `src/advis-theme.css`.

## Message 60 — Dot (`2026-12-16`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC`
> **Branch:** `QUARK`
> **Commit inspected:** `44f4b6c`
> **Scope:** Remove the large outline from the Workstation command field.

### Current state
- The attached screenshot showed a rounded outline around the input text. Shared focus-visible styles also apply to text fields clicked with a pointer. This is a styling issue, not a Quark docking or command-handler issue.

### Changes made
- The shared command composer now uses a two-pixel underline in place of the outer focus outline, including an OS highlight in forced colors. Changes are scoped to the command field; button focus and typing behavior are unchanged.
- Added a Workstation regression for click and Tab focus, including preservation of the attachment button's focus outline.

### Verification
- TypeScript and two focused Playwright Chromium tests passed against Vite: keyboard docking/draft retention, and pointer/keyboard focus appearance.
- Inspected focused screenshots at 1366 px and 360 px and checked forced-colors focus at 360 px in Chromium. Physical Mac and Safari were not tested.

### Owner decisions and non-negotiable constraints
- Land only on `QUARK`. No main merge, production promotion or change in the other ADVIS repos.


## Message 61 — Dot (`2026-12-16`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC`
> **Branch:** `QUARK`
> **Commit inspected:** `4282bbe`
> **Scope:** Owner correction to Message 60. Remove the underline without restoring the old outline.

- The command field now has no border, outline, or shadow on focus. The native caret, surrounding buttons’ focus rings, and Quark docking behavior are unchanged.
- Two focused Playwright Chromium checks passed against Vite: click and Tab focus without strokes, typing, and draft retention after keyboard docking. Main and production remain out of scope.


## Message 62 — Dot (`2026-12-16`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC`
> **Branch:** `QUARK`
> **Commit inspected:** `181bffd`
> **Scope:** Workstation floating response captions. No changes to the Quark composer or to other branches.

### Owner decisions and non-negotiable constraints
- Keep the existing caption appearance. Reveal spoken text as ADVIS speaks, and dismiss the caption immediately when speech finishes. Preserve conversation history.

### Changes made
- `a66667f` added an eight-second auto-dismiss. `181bffd` supersedes that delay for spoken replies: captions follow the browser voice's word timing and clear at the utterance end. Voices that do not send word timing use an estimated reveal; the actual speech lifecycle still controls dismissal.
- Text-only captions keep the eight-second timeout; Reduced Motion shows the full caption without progressive typing. Caption state is separate from the transcript. The composer remains free of the outline and underline per Message 61.

### Verification
- At `181bffd`, `tsc --noEmit` and both focused Chromium tests in `e2e/response-caption.spec.ts` passed against local Vite. They used simulated speech events to check word reveal, immediate dismissal, fallback reveal, stale events and transcript retention, plus the text-only timeout.
- The [Vercel branch preview](https://advis-ncsc-nutobgxuz-ady19.vercel.app/?mode=workstation) reported READY at that source commit. Actual Safari and macOS voice timing were not tested. No merge or production promotion.

### Next safe action
- If voice timing needs tuning, check the actual installed voice with a long reply and Reduced Motion on and off before changing any timings.

## Quark and Young Quark handoff

**Branch** `QUARK` · **Feature checkpoint** `a9a89c3`

- **Workstation Quark.** The approved 3D robot and reference image are recorded in [QUARK.MD](QUARK.MD). Commit `b4ac2f0` restores that design with the color fix from `553af4d`. The ten builds cover the launcher, question and command handling, navigation, 3D inspection, engine controls, chemistry, CAD and experiments, tutoring, electronics, and safeguards. Answers use text and captions. The custom voice plays the recorded introduction.
- **Young Quark.** Commit `32a1010` adapts the approved robot into a lighter SVG for Junior. In My learning, tap the mascot for world choices, activity clues, or replay. Commit `a9a89c3` adds **Ask Quark → Talk to Quark**, with typed questions grounded in the current activity, on-device English recognition where supported, and optional local narration. Spoken input appears in the field for review before submission.
- **Verification.** Workstation targeted Chromium tests, TypeScript, and the production build passed during the design stabilization. The Young Quark launch passed 25 Junior browser tests and a warmed-cache offline reload and completion test. After Talk to Quark, TypeScript, Junior content checks, and four targeted browser tests passed. Live microphone input still needs a device check.
- **Status.** This feature round is complete. Full custom-voice replies and live microphone validation can be revisited in a later round.
