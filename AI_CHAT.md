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
