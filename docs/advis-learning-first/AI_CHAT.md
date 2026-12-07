# ADVIS learning-first: design and review log

Read this log, the plan and coverage record before reviewing or changing this proposal. Each independent reviewer should record exact inspected SHA, scope, evidence, severity, findings and verification limits. Do not overwrite earlier findings. If review reports arrive separately, the integrator should append them with source role and exact SHA; report no material findings only after the relevant evidence was actually checked. No runtime changes in this review loop.

## Message 1 — GPT-6.2 Astra (`2026-12-06`)

- Inspected collaboration repo main `f996726`, separate Junior `e16c8f5`, and canonical DevForge `fa57952`.
- Produced first implementation proposal: educational home, lightweight prompt, preserved spatial workspace and separate Junior; visual-first workflow, explicit staffing, provider safeguards, test matrix and reversible rollout.
- Inventory is exhaustive; machine vs model reading limits are documented. No tests run, visual references produced, launch authority requested or code changed.
- Next: independent product/architecture and test/release audits of this exact plan commit. Return precise findings before implementation and record reviewer conclusions here.

## Message 2 — First independent Astra audit and root review (`2026-12-06`)

**Reviewed revision:** `630eb02ff0400e9889d84fdb5e766fb3f02d7454`. This entry records the reported findings and the revision response; it is not independent sign-off on the response.

| Finding | Severity | Disposition in this revision |
| --- | --- | --- |
| A guest-facing UI boundary is insufficient when old API/storage/provider paths share a host. | High | Added host ingress/auth separation, per-surface durable budgets/credentials and negative tests on Express and Vercel. Added exact source locations, no Cloud pilot until verified. |
| Public Learn CTA can be used by younger visitors even if Junior is local. | High | Added curated default for all unapproved visitors, server-gated approved cohort, shared-device and direct disabled ingress tests; level is not age or eligibility, log/retention review blocks cloud. |
| Host assumptions and rollback responsibilities not specific enough. | High | Assigned Pages/Vercel/Express/protected preview boundaries, owner and required route, CORS, artifact and rollback proof. Unknown host states stay closed. |
| Installing WebKit alone does not execute it; exact-head candidate workflow assumptions. | Medium | Require named phone Chromium/WebKit projects and real production builds at both base paths, fresh/warm contexts, and explicit authorized exact-SHA CI dispatch/PR/runner with no PR in planning. |
| Visual states were ambiguous and mobile edge tests incomplete. | Medium | Explicit home/empty/response/contexts/failure references on both sizes plus mobile drawer; no fake affordances. Added keyboard, long text/URLs, zoom and warm/cold evidence. |
| Root found legacy navigation, recovery, metadata and first-product scope ambiguities. | Material | Added decisions for aliases/bookmarks, unsaved state, prior permissions/capture shutdown, stable recovery, host/crawler proof and creator attribution. Defined minimum curated launch versus private thin slice and protected cloud. Added consented adult usability targets without child tracking. |

**Revision verification:** preserved original coverage ledger; checked docs-only scope and branch read-back. No implementation, screenshots, app/host/children testing, or new release approval. Next reviewer should audit this exact new commit independently; open evidentiary gates are deliberate, not claimed satisfied.

## Message 3 — Independent Astra re-audit and root closeout (`2026-12-06`)

**Exact audited revision:** `8d6e0633b46bb406e8fef414c6f82b4d1b61215d`. A fresh GPT-6.2 Astra reviewer, separate from the author and first reviewer, found **no material findings for planning sign-off**. The root review found no material planning issues.

- Checked docs-only scope, pinned main and Junior's red browser runs, CI triggers, Desktop Chrome-only current config, DevForge specialist paths, Vite/Vercel base paths and precache, Express and Vercel legacy storage/boot boundaries.
- Confirmed the prior material findings are addressed in the plan: curated default, protected guest authorization plus host/provider quota separation, retention and age/shared-device boundaries, old worker rollback, navigation and unsaved data safety, actual desktop/phone visual references before coding, and explicit production/browser validation matrix.
- Planning sign-off is not owner approval, implementation validation or a release gate pass. Owner approval for scope, actual visual references and code is still needed. Wider baseline CI remains red; staging, runtime provider/host config, rollback, cloud guest and Junior have separate verification and approval gates.

**Closeout scope:** only this review log and the root handoff changed; implementation plan and repository coverage content remain exactly as reviewed. No visuals, code, new runtime tests, release or deploy.

## Message 4 — Integrated UX and architecture revision (`2026-12-06`)

**Prior closeout:** Message 3 remains sign-off on the exact prior UX-only scope and revision `8d6e063`. Affan then requested combined architecture and UX planning (not implementation), including a conditional targeted Rust assessment. This is a material change and requires a fresh independent audit; prior sign-off does not cover it.

- Added verified current entry/dependency map and target ownership, one-way imports, mode manifest, mode lifecycle and state/privacy boundary, offline/worker policy, typed tool handoff, lazy loading and host/network acceptance. Specified small reversible sequence and optional profiler/experiment ownership.
- Verified source anchors for existing OCCT Wasm, PDF/OCR and transferable drape-worker paths; verified the proposed MeshQuality inspection is called from LocalAssemblySpec and tested by the local assembly contract. RustForge canonical path verified at DevForge `fa57952`. No measurements, genuine Rust benefit, local-app proof, or adoption claimed.
- Proposed exactly one profiling-gated candidate and equal comparison against current TypeScript, optimized TypeScript and the TS worker; include cold/full-flow/copy/memory/accuracy/cancel/host costs and stop if parity/gain is unproven. Thresholds need owner agreement; no app rewrite, no unrelated changes.

**Next:** independently audit UX plus architecture against this exact new commit, then address any material findings on the same planning branch. No changes to plan-coverage claims, code, visual assets, deployments, or test runs.

## Message 5 — Combined-plan independent review response (`2026-12-06`)

**Reviewed revision:** `9b904d59e6daef97fcb0e1b55896d1e89cb0d54f`. Records independent Astra findings and root's corroborating review; it is not sign-off on this new response.

| Material finding | Disposition |
| --- | --- |
| High: Cloud gate inadvertently precedes curated launch. | Shared mode architecture splits into independent curated rollout with provider absent/ingress disabled and host-specific restore, vs an optional protected cloud track. |
| High: Browser history/lifecycle went beyond push-style guards. | Added known-history Stay/confirm/invalid handling without duplicate push, dirty native warnings only where supported, logged loss/recovery of unsaved volatile state, background/media cleanup, protected cache/BFCache revalidation and fixtures. |
| High: Loaded CSS persists; late import could activate the wrong mode. | Scoped selectors, root state/theme/overflow and portals, committed navigation generation and usable mount diagnostics; test cold vs after legacy, rapid/rejected import, visual and media/worker parity. |
| Medium: Cancellation/opt-in rejection ambiguously triggered TS fallback. | Terminal cancel, no post-cancel work/publication beyond shutdown, no automatic alternative on opt-in rejection; bounded fallback only on permitted still-current work after failure. Root independently flagged this. |
| Root: Physics Explainers example could become a broken mandatory dependency. | Any existing baseline-passing tool is eligible; named physics example remains optional unless independently verified or fixed separately with approval. |

Plan and review log changed only; coverage ledger unchanged. No runtime evidence or deployment claimed. Fresh independent review of the resulting exact revision is next.

## Message 6 — Fresh combined-plan restore audit response (`2026-12-06`)

**Reviewed revision:** `dad69fc6a6395f76986b145505f709b2165e9385`. A fresh independent GPT-6.2 Astra audit found a material optional-cloud gap: hiding on `pageshow.persisted` alone could leave one visible unredacted snapshot frame. Plan now requires synchronous app-side pre-freeze locking/redaction, minimal ephemeral state and no protected content in history, fresh server authorization before reveal, and real supported engine first-frame tests under delayed/revoked authorization. OS/browser thumbnails are explicitly outside app guarantees; cloud remains off where safe restore isn't demonstrated, independent of curated launch.

The auditor also clarified that Track C inherits the host matrix: a new public host must not expose legacy API/data merely because its learning ingress is disabled; use the separately verified/origin-separated or approved authenticated workstation surface.

No runtime evidence, scripts, images or deployment produced. This response requires another exact-revision independent audit.

## Message 7 — Combined plan independent audit closeout (`2026-12-06`)

**Exact reviewed revision:** `6e7a44e3c8fe769ae45e65204353b7ad896e120e`. A fresh independent GPT-6.2 Astra found **no material planning blockers**; the root confirmed prior fixes and docs-only scope.

- Reviewer checked the pinned host/API, service-worker, CI and Playwright assumptions; verified Junior remains separate, exact DevForge screenshot replication is explicit opt-in, and the candidate mesh inspection path is real. Protected restore, terminal cancellation and the requirement for an end-to-end win against the best validated TypeScript alternative address prior material findings. No runtime proof is claimed.
- Real gates are still open: owner approves scope and actual desktop/mobile visuals before code; require paired wide CI and route parity, exact host/artifact and rollback evidence before release. Cloud is optional and off until owner approval, protected frame/authorization and retention proof; educator and Junior readiness are separate. Rust remains off unless profiling and approved benchmarks prove the candidate.
- Coverage ledger distinguishes exhaustive tracked inventory and structural line scanning from bounded semantic review. No claim of line-by-line semantic understanding. This closeout changes only the two handoff logs; the audited plan and coverage blobs stay identical.

## Message 8 — Desktop-only Junior inclusion and reference handoff (`2026-12-06`)

Affan included Junior as a core opt-in redesign surface, restricted this initiative to desktop, authorized the Junior integration despite reported red evidence, and directed actual screenshot references to implementation agents. Main was verified at `e16c8f5`; plan rebased at `f5f7eb3`. Main Actions run 47671944648 was pending, no manual deployment; branch retirement remains separately verified before reporting it.

- Canonical plan now includes Grade 1 Junior entry, solo, separate teacher prep and answer-free projection, preserved local voice/progress and both base paths, one disjoint Wave J and desktop-only acceptance. Existing phone features/tests are preserved, not a new scope. Public curated, optional protected cloud and benchmark-gated Rust remain independent.
- Actual desktop reference pack delivered outside Git: Home, Learn canonical shell, workspace states and Junior mode boards; prior Watch reference remains useful. No private attachment IDs are in the repository. Preserve existing mascot and truthful saved-activity/empty states; the full-size Learn shell owns navigation.
- Prior no-material-finding review was on the old architecture/protected-restore scope. These are newly authorized desktop/Junior planning details. Apply only scoped approved images and preserve existing code/tests; review implementation on the existing rebased branch, no additional push to main or rollout. No runtime work in this commit.

## Message 9 — Current direction supersedes image handoff (`2026-12-06`)

Affan's latest instruction: desktop-only, **no mockup/reference image handoff**; have an Astra designer inspect the existing real ADVIS app/source and decide the design. Message 8's four boards and any earlier screenshot-matching/approval gate are historical only; they are not design inputs or an implementation requirement in this initiative. Use AutoForge, UIForge visual-redesign and UI craft, then screenshot-driven-ui on the actual browser result. Keep the learned needs and constraints: first-class local-only Junior, prep/projection separation, truthful saved/empty states, existing mascot, separate guest/Rust gates, and old phone behavior undisturbed. No runtime work in this revision.

Junior history remains exactly in main `e16c8f5`; branch removal separately verified, plan was rebased at `f5f7eb3`. Main validation 47671944648 was pending at handoff and no manual deploy occurred. Do not imply production, classroom or provider readiness. Hand exact current docs to implementation agents only for their authorized scope.


## Message 10 — GPT-6.2 Astra integrated desktop slice (`2026-12-06`)

**Base:** `92493754` documents, `e16c8f5` main. Independent UI owners designed from existing ADVIS; screenshots are evidence, not input. Entry and scoped desktop tests integrated in one commit.

- Added explicit desktop Home and curated Learn document modes. The unchanged root/default still opens the legacy Spatial Workstation; `?junior=1` retains priority. Home and Learn use local original design, reversible URL navigation and one authored shadow lesson with an answer check. Neither mounts the workstation, Junior, sensors, or a provider, nor registers the legacy service worker. A previously registered worker may still control the same scope.
- Updated Junior's desktop cards and teacher flow: prep, answer-free projection, explicit reveal, and return/refresh behavior; keep local-only voice, existing solo progress and no classroom student-record writes. No new phone design, runtime provider, Rust, deployment or root flip.
- Validated 21 exact resolver assertions; scoped TypeScript, six actual desktop Chromium tests and two Vite builds at `/` and `/ADVIS-NCSC/` passed in an integrated rig using real Home/Learn/Junior/entry and a **stand-in Workstation**. Fresh contexts with workers allowed and blocked did not load legacy modules/models on public routes. The actual unchanged pinned worker fetched a synthetic manifest/model on Junior activation; warmed Home and offline Junior reload passed at both roots. The worker data and Workstation fixture are not proof of legacy application parity, upgraded production cache behavior, real host, WebKit, mobile, or school readiness. Full repository validation and independent release review remain outstanding.

**Next:** independent review and full exact-head checks. No manual CI dispatch, PR, deploy, branch creation or main change in this slice.

## Message 11 — Matched desktop and built Workstation validation (`2026-12-06` UTC)

The seven existing tests that failed only on the redesign in the latest full-run pair passed sequentially on each exact checkout: 7/7 on `e16c8f5`, then 7/7 on `8737994`, one worker, zero retries, original test bodies and timeouts. Same lockfile, Node 24.22.3 and local Chromium 141. The full GitHub suites remain red and used a different environment; this does not prove the failures are resolved or are caused by the redesign.

Strengthened the Junior history case: open real teacher prep, visit the full Workstation, operate Lessons and wait for its search box, go Back, assert Junior landing and concealed notes. Added a loopback-only built-preview test config and [reproduction record](DESKTOP_VALIDATION.md). All three classroom cases passed on both built bases. The separate BFCache probe reported a fresh history load; no cached restore, WebKit or physical classroom claim. Test and documentation changes only; no runtime changes, merge or deployment.

## Message 12 — Desktop keyboard Learn verification (`2026-12-06` UTC)

The keyboard-only path reached Home, Learn, the skip link, arrow-key angle selection, wrong and correct feedback, reset focus, and the lesson-notes disclosure. The original built page failed the final accessibility assertion: the polite measurement caption lacked atomic updates, so a changed number could be announced without context. The caption now requests a complete polite update including angle, shadow-length label, value and unit. The regression test passed on both actual local production builds (`/` and `/ADVIS-NCSC/`), with TypeScript green. This verifies focus, content and accessibility markup, not audible speech from a particular screen reader. No other UI, data, provider, mobile or deployment changes.

## Message 13 — Curated budgeting practice (`2026-12-06` UTC)

Added a second curated Learn activity: distinguish total spending from money remaining using a fictional class art budget. The original shadow activity and routes are unchanged. A keyboard-focusable jump leads to the exercise, which offers specific feedback for each choice in a polite atomic status. Answers live only in the component and clear on reload. Scoped the shadow test to its own status so both exercises retain accessible feedback. TypeScript and both actual local production builds passed, with two desktop keyboard tests at each base (`/` and `/ADVIS-NCSC/`) on Node 22.23.5 and Chromium 159. No real spending advice, accounts, data storage, provider calls, new dependencies, mobile-specific work or hosting changes. Assistive speech and wider hosted CI were not retested.

## Message 14 — Production public entry bundle isolation (`2026-12-06` UTC)

Production profiling found a Vite-generated preload helper assigned to the Three vendor chunk, causing Home and Learn to load 1.52 MB of 3D JavaScript before their own code. Assigning only that virtual module to a separate entry preload chunk preserves Vite's dynamic-import and CSS behavior. At both bases cold Home/Learn JavaScript dropped about 87% raw; Workstation still loaded Three and its real Lessons library. Added a built-app resource regression script. TypeScript, both Learn keyboard checks at each base, and warmed Junior offline reload/resume/completion passed. No service-worker change, modified routes, deployment, mobile-specific change, or hosted speed claim.

## Message 15 — Junior short desktop projector readability (`2026-12-06` UTC)

Measured all 30 Junior classroom projection steps at 1280×720 with reduced motion. Before reveal, the prompt, choices, and Reveal control fit on all steps; teacher notes, correct labels and feedback stayed concealed. After reveal, Next/Finish extended past the bottom on five steps (worst bottom 732px). Tightened only revealed-card spacing on short desktop viewports, not text or controls. Repeating the same 30-step check found no clipping (worst bottom 715px). Both new keyboard regressions reproduced clipping before the fix; those plus the three existing classroom cases passed on both actual local production build bases with Chromium 159 and TypeScript green. This is browser simulation, not a physical projector or assistive technology review. No JavaScript, mobile-specific, notes/reveal state, deployment, or provider changes.
