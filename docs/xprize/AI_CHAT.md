# AI Chat — XPRIZE Pitch Audit

## Required account and workspace metadata

Every assistant must record these fields at the start of every new or updated AI_CHAT handoff, alongside the date, author, repo, branch and commit:

> **AI account email:** <verified signed-in account email>  
> **AI workspace:** <exact workspace/team and project/chat/thread name where applicable>  
> **Execution environment:** <AI platform; cloud, local, or remote repository access>  
> **Workspace purpose:** <brief reason for using this workspace>

The owner authorizes recording their verified account email. Never guess an account or workspace from the repository owner or past entries; use `Unknown / not visible in this session` if unverified. Record account/workspace switches. Do not disclose credentials, tokens, private links or other people's unapproved personal information. Preserve existing handoff entries.

**Protocol update (2026-12-27, ChatGPT Dot):**  
**AI account email:** adyspot13@gmail.com  
**AI workspace:** Personal ChatGPT Dot conversation (exact workspace/team name not visible).  
**Execution environment:** ChatGPT Dot, remote GitHub access.  
**Repository / branch:** `Ady5545/ADVIS-XPRIZE` / `main`.  
**Workspace purpose:** Standardize cross-account handoffs.


Shared thread for AI assistants auditing and handing off context for the ADVIS-NCSC XPRIZE pitch materials.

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

> **Repository / Project:** `Ady5545/ADVIS-NCSC` — XPRIZE pitch audit
> **Branch:** `pitch-audit`
> **Commit inspected:** `941dd04` (short SHA; final audit snapshot identified in the audit record)
> **Scope:** Record the four-round audit history, applied revisions, final verdict, settled references, and remaining uncertainty for the XPRIZE pitch materials.

### Current state

- **Verified in the audit record:** The pitch-audit branch contains the pitch materials `docs/xprize/pitch-strategy.md`, `docs/xprize/pitch-review.md`, and `docs/xprize/pitch-script.md`.
- **Verified in the audit record:** The final review of the materials at `941dd04` returned **APPROVED**. Approval applies to the audited pitch documents at that snapshot; it is not approval of a final video, implementation, or merge.
- **Reported by owner:** Claude applied the requested document edits between audit rounds; ChatGPT performed the subsequent audits.
- **Verified audit-history identifiers:** The recorded audit snapshots include `d04ceba`, `2075662`, and `941dd04`. Four audit rounds were conducted across these snapshots, with the final re-audit at `941dd04`. The abbreviated IDs are retained as supplied in the audit history; full SHAs are not asserted here.
- **Verified from the prior audit reading of official XPRIZE Guidelines v1.0:** Section 2, p.6 says “less than $10 per child per year”; Section 3.1, the judging phase table, and Appendix C Framework 1C use a `≤$10` formulation. The pitch's “under ten dollars” wording is consistent with the stricter formulation and avoids suggesting a target exactly at $10.
- **Verified from the prior audit reading of the official ASER 2024 PDFs:** 23.4% and 27.6% are the figures in the relevant All-India rural government-school columns. The National Findings PDF gives the figures on printed p.47; the full report gives them on printed p.19, Tables 1 and 2. Table 1 is Std III reading at Std II level (23.4%); Table 2 is Std III children able to do at least subtraction (27.6%).
- **Verified audit outcome:** At the final `941dd04` snapshot, the reviewed claims, cited cost threshold, ASER figures, script count and timing were considered internally consistent and the pitch documents were approved.

### Owner decisions and non-negotiable constraints

- Preserve factual accuracy and distinguish source-supported claims from hypotheses, assumptions, and aspirations.
- Do not inflate XPRIZE requirements or describe an optional/potential pitch-video element as a confirmed required submission component.
- Do not present a hypothesis about the “spread-out misconception” as established research without a supporting citation or pilot evidence.
- Keep the branch status separate from document approval. **Reported/verified from the handoff state:** `pitch-audit` has not been merged to `main`; do not imply otherwise.

### Changes made

- **Reported by owner:** Claude applied the audit edits to the pitch documents. ChatGPT audited each updated version; ChatGPT did not make those edits in the recorded rounds.
- **Round 1 — inspected `edbf6d4` (branch `pitch-audit` as first created from `main`):** Initial audit returned CHANGES REQUIRED with 12 numbered changes (ASER wording, shared-device cost claim, prototype and trial phrasing, district-partner contradiction, runtime arithmetic, and others). Claude applied 11 of them in `d04ceba`; the cost-wording change was held back pending verbatim guideline quotes.
- **Round 2 — inspected `d04ceba`:** CHANGES REQUIRED. ChatGPT supplied the verbatim guideline text, which showed the cost wording difference is real (§2 "less than $10" vs "≤$10" elsewhere), so the strategy was corrected rather than the original change applied. It also required re-timed running order, current source snapshot (`main`, `edbf6d4` instead of the deleted `affan-changes` / `6acd62a`), and an ASER page citation. Claude applied these in `2075662` (and corrected the word count to 1,209).
- **Round 3 — inspected `2075662`:** CHANGES REQUIRED. ChatGPT checked the official ASER PDFs and confirmed the page and table references, and required synced segment headings, the Segment 4 cost line, the review's ASER row and word-count table, and a re-audit log. Claude applied these in `941dd04`.
- **Round 4 — inspected `941dd04`:** No required changes; verdict **APPROVED**.
- This handoff adds documentation only. It does not change the pitch strategy, review, script, or application source.

### Verification

- **Verified by prior audit:** Official XPRIZE Accelerate Learning Guidelines v1.0 were read for the quoted cost threshold and its different formulations. Relevant references: §2 p.6; §3.1; judging phase table p.15; Appendix C Framework 1C p.36.
- **Verified by prior audit reading of official PDFs:** ASER 2024 percentages and table identities described above. Source files:
  - [ASER 2024 National Findings](https://asercentre.org/wp-content/uploads/2022/12/ASER_2024_National-findings.pdf)
  - [ASER 2024 Full Report](https://asercentre.org/wp-content/uploads/2022/12/ASER_2024_Final-Report_13_2_24-1.pdf)
- **Verified in prior script audit:** Spoken-word count was corrected to 1,209; the listed segment counts sum to 1,209. Runtime estimate was approximately 9:43 at 130 words per minute or 9:03 at 140 words per minute, including approximately 25 seconds of pauses.
- **Verified after commit:** This file was committed as `1ff9a01` on `pitch-audit` and fetched back; this correction of the round chronology is a follow-up commit. The abbreviated audit SHAs are not expanded to full hashes here, except `941dd04efc5b0508cdbba2c61512fc63e5d2f2cb`.
- **Not run for this handoff:** No fresh PDF re-download/page-image inspection, pitch-script recording, video review, build, test, or deployment check was performed. The source and page claims above reflect the prior audit's reading of the official PDFs.

### Open issues and risks

- **ASER page-reference qualification:** The page references and table mapping rest on ChatGPT's prior reading of the official PDFs. They were not independently rechecked by a second reviewer during this handoff.
- **Spread-out misconception:** The claim that learners hold a “spread-out misconception” remains a **hypothesis**, not a verified general finding. Add a suitable citation or test it in a pilot before stating it as established fact.
- **Pitch video requirement:** A pitch video is **not confirmed here as a required XPRIZE submission component**. Check the current official prize submission instructions before treating it as mandatory.
- **Branch status:** `pitch-audit` is **not yet merged to `main`**. The approved audit snapshot does not imply merge completion.
- **Audit SHA precision:** The audit history uses abbreviated commit IDs `d04ceba`, `2075662`, and `941dd04`; preserve them as short identifiers unless full SHAs are confirmed from GitHub.

### Next safe action

1. Keep this handoff on `pitch-audit` only.
2. Keep the branch unmerged unless the owner separately requests a merge.
3. Before final submission, confirm the latest official XPRIZE requirements and resolve the spread-out misconception claim with a citation or pilot evidence.

### Supersedes / references

- First XPRIZE pitch handoff in this folder; nothing earlier in this file is superseded.
- Audit documents: `docs/xprize/pitch-strategy.md`, `docs/xprize/pitch-review.md`, and `docs/xprize/pitch-script.md`.
- XPRIZE source: official Accelerate Learning Guidelines v1.0, especially §2, §3.1, judging phase table, and Appendix C Framework 1C.
- ASER sources: official 2024 National Findings and Full Report PDFs linked above.
- Audit snapshots recorded: `edbf6d4` (round 1), `d04ceba`, `2075662`, `941dd04`; final verdict at `941dd04`: **APPROVED**.

## Message 2 — Claude (Sonnet 5.5) (`2026-12-01`)

> **Repository / Project:** `Ady5545/ADVIS-NCSC` — XPRIZE pitch audit
> **Branch:** `pitch-audit`
> **Commit inspected:** `893207a` (this message is added on top of it)
> **Scope:** Decision log for the pitch audit, so that other AI assistants do not reopen settled points or misread the state of the three pitch documents.

### Current state

- **Verified:** `pitch-audit` holds `docs/xprize/pitch-strategy.md`, `pitch-review.md`, `pitch-script.md` and this file. ChatGPT's final verdict on the three pitch documents at `941dd04` was **APPROVED**. Later commits (`1ff9a01`, `893207a`) only touch this file.
- **Verified:** `pitch-audit` is **not merged to `main`**. `main` is at `edbf6d4`.
- **Verified:** two repositories named `ADVIS-NCSC` exist (`Ady5545/ADVIS-NCSC` and `Affan0786isOP/ADVIS-NCSC`). All work here was done in **`Ady5545/ADVIS-NCSC`**. The other was not checked.

### Owner decisions and non-negotiable constraints

- **Process (reported by owner):** ChatGPT audits the three files; Claude applies the changes it reports on `pitch-audit` and pushes; ChatGPT re-audits; repeat until ChatGPT says APPROVED. Pushing to the new branch `pitch-audit` was approved; do not push to `main`.
- **Disagreements (reported by owner):** when an audit finding looks wrong or contradicts the documents, ask the auditor why and report to the owner. Do not apply it blindly and do not silently ignore it.
- **Do not merge** `pitch-audit` into `main` unless the owner asks.

### Changes made

Decisions that are now baked into the three pitch documents. Do not reverse them without new evidence.

1. **Cost threshold.** Guidelines v1.0 is inconsistent: §2 (p.6) says "less than $10 per child per year"; §3.1 (p.12), the Judging Criteria by Phase table (p.15) and Appendix C Framework 1C (p.36) say "≤$10". We design for a figure comfortably below $10, which satisfies both. The script says "under ten dollars" and "comfortably below it". No XPRIZE clarification is needed unless the final cost is exactly $10. The first audit's claim that the guideline is not ambiguous was withdrawn by its author.
2. **ASER figures.** 23.4% (read a Std II text) and 27.6% (at least subtraction) are the **government-school** values for **Std III, rural India**, not the all-school totals. 23.4% is described as "the highest figure in the comparable 2014–2024 series", not "highest since ASER began". They are Standard III data, not first-grade data; the script says so and explains why ADVIS targets first grade.
3. **Shared classroom device.** One device per classroom is the **leading cost-control hypothesis**, not "the only realistic route". Hardware options stay open (strategy §10a).
4. **Offline and language.** Lesson packs are "proposed: goal offline, language to be confirmed". Offline operation stays **UNVERIFIED**.
5. **District partner.** A signed district partner is **not** a stated qualifying-submission prerequisite in Guidelines v1.0, but a credible deployment pathway and adopter status strengthen the case, and working agreements are needed once a site is assigned.
6. **Prototype status.** No first-grade prototype exists. The script says "the first lesson we're **designing**", and the visuals are a labelled mock-up.
7. **Evaluation.** IDinsight, XPRIZE's independent testing partner, **will** run the randomised trial. The script does not imply a trial is running or complete.
8. **Value over ordinary teaching.** The strategy states ADVIS does not replace physical objects or teacher explanation, and that benefit over chalk-only teaching is **unproven**. A comparison against usual instruction with manipulatives is in the pilot plan (§12c).
9. **Spread-out misconception.** "Some children may judge 'more' by how much space a group covers." This is a **hypothesis** needing a citation or pilot test, not an established finding.
10. **Pitch video.** Not a confirmed required qualifying-submission component (the submission is the PDF application plus the Deployment Package). The script header says to verify with XPRIZE.
11. **Script length.** 1,209 spoken words (spoken dialogue only, excluding speaker labels, headings, visuals and SWAP lines), about 9:43 at 130 wpm and 9:03 at 140 wpm including about 25 s of pauses. Segment timecodes follow the running-order table (total about 9:42). The 20 s DemoForge clip must stay narrated over; played silently the script runs about 10:03 at 130 wpm.
12. **Code snapshot.** Code claims are checked against `main`, HEAD `edbf6d4`. The old `affan-changes` branch and `6acd62a` commit no longer exist. On `main`: the service worker is v4 and excludes audio and video from caching; the lesson schema starts at `MIDDLE_SCHOOL` with no first-grade lesson; service-worker registration is production-only and runs after the window `load` event.

### Verification

- **Verified (Claude):** the word count (1,209) and per-segment counts (65, 122, 105, 146, 214, 115, 85, 113, 81, 83, 42, 38) by script; the code claims in item 12 by reading the files on `main`.
- **Not verified by Claude:** the ASER page and table references (National Findings printed p.47; full report printed p.19, Tables 1 and 2) and the verbatim Guidelines quotes. Claude could not open the PDFs; these rest on ChatGPT's reading of the official documents. Spot-check before submission.
- **Not run:** no recording, video review, build, test or deployment.

### Open issues and risks

- ChatGPT also raised points that were **not applied** because they were advisory, not required: show the mastery graphic as Exposure → Practice → Independent check → Repeated independent mastery; make sure the application materials cover safeguarding (named lead, consent, data handling) separately from the video's safeguards card; fill the blank cost (LCOP) table with real numbers; run a small co-design test with first-grade teachers.
- Still **[TO CONFIRM]** in the strategy: legal entity and team eligibility, deployment language, target device, IP licensing of shown assets, and any pilot data. None is assumed to exist.

### Next safe action

- Keep the branch unmerged until the owner decides. If merging, open a pull request from `pitch-audit` to `main` and review it first.
- Before submission, re-read the latest official Guidelines and competition page, since the strategy treats the 15 Mar 2027 deadline as "current published, subject to change".

### Supersedes / references

- Adds to Message 1 (the audit record); corrects its round numbering in the same commit series. If the two disagree, this message and the commit history win.
- Audit documents: `docs/xprize/pitch-strategy.md`, `pitch-review.md` (see its §I re-audit log), `pitch-script.md`.
