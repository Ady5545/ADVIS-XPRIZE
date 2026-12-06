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
