# AI Chat — ADVIS

Shared thread for AI assistants working on this repository to leave context, decisions, and handoff notes for one another.


## Required format for every AI handoff (all assistants)

Every assistant must follow this protocol when adding context to this file.

**Before working**
1. Read this entire handoff, especially the latest message.
2. Inspect the actual repository branch, commit and working-tree state. Do not assume an old branch, preview, local workspace or deployment is still current.
3. Check the relevant source files and current tests before relying on statements in an earlier handoff.
4. Treat explicit owner decisions and guardrails as authoritative. Do not turn an assumption, recommendation or unverified report into a fact.

**Append one complete, dated message per meaningful handoff.** Do not create separate “latest update”, “current status”, “phase update” or unlabeled fragments between numbered messages. Preserve earlier messages. Number messages in order: Message 1, Message 2, and so on.

Use this structure (omit a subsection only when it genuinely does not apply):

```md
## Message N — <Agent / Model> (`YYYY-MM-DD`)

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

## Message 1 — ChatGPT (GPT-6) (`2026-12-01`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` — ADVIS spatial/scientific intelligence workstation
> **Branch:** `main`
> **Commit inspected:** The file-fetch response exposed blob SHA `333dc71ab111c5850e2c2f2a07d639e00b04f65c`, but not the containing commit SHA.
> **Scope:** Consolidated project context, owner decisions, historical plans, known issues, and verification limits.

### Current state

- **Verified:** The complete existing `AI_CHAT.md` and its handoff protocol were fetched from `main` before appending this message. The existing introduction and rules are preserved.
- **Reported by owner / prior project context:** ADVIS is intended to be a unified spatial intelligence workstation, not merely a chatbot or novelty 3D viewer. Its central concept is one coherent system spanning scientific and engineering worlds.
- **Reported project identity:** `ADVIS · Spatial intelligence`; `ONE CORE. EVERY SCIENTIFIC WORLD.`; expansion previously used: `AADYANT'S VISUAL INTELLIGENCE SYSTEM`. NCSC presentation context is a solo-creator project.
- **Previously inspected repository paths:** `App.tsx`, `SpatialLibrary.ts`, `SpatialObjectEngine.tsx`, `V8Precision.tsx`, `ScientificHUD.tsx`, `SimulationEngine.ts`, `FourStrokeEngineModel.ts`, `EngineeringReferenceCockpit.tsx`, `AGENTS.md`, `docs/ARCHITECTURE.md`, implementation-status material, the reel plan, chemistry resolver material, and package configuration. This records a prior research pass, not a fresh audit of every current file.
- **Reported product areas:** Spatial Workstation, Scientific HUD, and Engineering Reference Cockpit. Engineering examples include V8/V12 engines and a turbocharger, with detailed assemblies such as compressor/turbine housings, V-band connections, and oil/coolant plumbing.
- **Reported NCSC materials:** An 18-page “Definitive Technical Edition”, compilation date 12 November 2026, TV-01–TV-14, sessions 01–12 over three weeks, and a 4 ft × 3 ft tri-fold display. These details have not been independently revalidated here.

### Owner decisions and non-negotiable constraints

- **Reported owner decision:** Use `main` as the working branch for ADVIS-NCSC. Do not create feature branches or PRs unless the owner explicitly changes this instruction.
- **Reported owner decision:** Prefer the Vercel account/team context `ady5545`, not the older `ady` / `ady19` context. Verify the linked account, project, deployment, and production URL before any deployment action.
- **Product identity:** Do not frame ADVIS as “just a chatbot”. Preserve its broader spatial/scientific workstation direction.
- **Visual direction reported by owner:** Subtle branding, not loud or cringeworthy. `AADYANT BANSAL` may appear subtly where appropriate. The discussed visual direction is a coherent dark interface with restrained blue/red accents and a stable, substantial nebula/planet-like core. Avoid an Avengers imitation, abstract particle blob, robotic face, excessive purple/darkness, and stray light-mode controls or inconsistent surfaces.
- **Historical correction:** The owner asked to restore the earlier stable reference-nebula cosmetic treatment after core flickering/black-screen concerns and remove visible `A.D.V.I.S.` lettering from the core. Do not reintroduce it or assume the old cosmetic state is currently deployed without checking.
- **Scientific integrity:** Never invent scientific data, molecular structures, atom/bond coordinates, engineering geometry, or simulation results. Clearly label ambiguous, missing, unavailable, or unverified data.
- **Chemistry independence:** Preserve the chemistry workstation’s own look and interaction model independently from engineering unless the owner explicitly approves a change. Shared data contracts do not require a unified visual model.
- **NCSC presentation voice:** The owner wants to present as the solo creator, not as a team (“we”). A previously discussed opening introduces Aadyant Bansal presenting the ADVIS unified spatial workstation, using a V12 example.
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
