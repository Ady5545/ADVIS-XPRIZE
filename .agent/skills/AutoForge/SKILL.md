---
name: autoforge
description: Coordinate software development from request understanding through design, planning, implementation, verification, and safe integration. Load only the specialists required for the task.
---

# AutoForge

Coordinate end-to-end software development without making every request heavyweight. This is the lifecycle router; specialist skills own their detailed procedures.

## Mandatory precontext (every activation)

Before any other lifecycle step—including task classification, brainstorming, planning, or implementation—load and execute the nested `precontext` specialist at `autonomous-development/precontext/SKILL.md`. This is mandatory on every activation, including spikes and bounded tasks; scale the depth to the task, but do not skip orientation. Read the existing project rules, context, architecture, decisions, and task-relevant specifications that are available. Prefer the codebase knowledge graph when the repository provides it; if those tools are unavailable, use targeted repository reads and state the limitation rather than pretending graph inspection occurred.

Invoke the independent `doc-audit-sync` skill only when required foundational project documentation is missing or inaccessible and must be bootstrapped for the task to proceed. If relevant docs exist, read them and continue—do not run doc audit sync. Do not invoke it automatically after every change or merely because AutoForge activated. `doc-audit-sync` remains independently invocable for explicit documentation-audit requests.

## Operating contract

1. **Understand the request.** Identify the intended outcome, constraints, project context, and observable success criteria. Ask one focused question at a time when essential information is missing.
2. **Classify the work.** Use `brainstorming` to select a spike, bounded change, or architectural path. A change is bounded only when the existing flow is present and understood.
3. **Respect approval gates.** Approval of an idea is not approval of an unwritten specification, implementation plan, implementation, or integration.
4. **Plan only when warranted.** Architectural and multi-step work uses `writing-plans` after written-spec approval. Bounded work does not need a plan document by default; a spike does not become a retained implementation by default.
5. **Execute with the right specialists.** Use TDD for production behavior changes. Use a worktree when isolation is useful or required. Invoke domain-specific skills as needed.
6. **Verify before claims.** Run fresh, relevant checks; inspect the diff and requirements; report failures and unverified items honestly.
7. **Finish safely.** Use `finishing-a-development-branch` to establish the correct base and present integration choices. Never merge, discard, force-push, or clean up user work without the required authorization.

## Lifecycle routing

| Situation | Specialist | Notes |
|---|---|---|
| Clear, low-risk, mechanical change | No brainstorming specialist | Execute directly after mandatory precontext; verify proportionately |
| New behavior, unclear intent, design, feasibility spike | `brainstorming` | Always classify; scale the design artifact |
| Approved architectural work or multi-step requirements | `writing-plans` | Only after written-spec approval |
| Feature, bug fix, refactor, or behavior change | `test-driven-development` | Tests first; exceptions require user permission |
| Isolated implementation or clean baseline needed | `using-git-worktrees` | Respect host-native tools and workspace ownership |
| Completion claims, commits, PRs, or merges | `verification-before-completion` | Fresh evidence, full relevant checks, diff and blast-radius review |
| Implementation branch is ready to finish | `finishing-a-development-branch` | Confirm base; present choices; preserve work as directed |

Load only the selected specialist and its required references. All six specialists remain independently invocable by their existing names.

## Task-size policy

- **Trivial:** when the request is clear, low-risk, localized, and has an obvious implementation (for example, a typo, wording adjustment, or similarly mechanical change), skip brainstorming and plan documents. Make the smallest requested change, then perform proportionate verification. Do not ask for approval of an obvious implementation. This does not waive required safety, permission, or verification checks.
- **Spike:** answer a feasibility question with the smallest safe probe; keep code throwaway unless a separately approved implementation follows.
- **Bounded:** explore the existing flow, ask material questions, present a short in-chat design, and wait for approval. Do not create a spec or plan document by default.
- **Architectural:** use the full design/specification/plan sequence and its explicit approvals.
- **Implementation:** use TDD for production behavior. Do not invoke specialists merely to satisfy a checklist.
- **Verification and integration:** separate decisions. Passing tests does not authorize merging or deleting a branch.

If hidden complexity appears, stop and upgrade the classification. Never silently downgrade to avoid an approval or planning gate.

## Routing sanity checks

| Example request | Route | Do not do |
|---|---|---|
| "Can this library support the interaction?" | Brainstorming spike; approve and run the smallest probe | Do not create a retained implementation or full plan |
| "Fix this existing form validation bug" | Brainstorming bounded path, then TDD after design approval | Do not create an architectural spec or plan by default |
| "Build a new subsystem with several components" | Brainstorming architectural path, approved spec, writing-plans, then TDD | Do not start implementation after conversational design approval alone |
| "Design a reusable subagent orchestration framework" | AgentForge ownership | Do not route its orchestration design into this lifecycle router |
| "Implement this feature using three specialist agents" | AutoForge lifecycle plus AgentForge for delegation, when available | Do not require delegation for ordinary work or duplicate agent protocols here |
| "The tests pass; merge the branch" | Verification, then branch-finishing and explicit integration authorization | Do not treat passing tests as merge permission |


## Delegation boundary

AutoForge owns lifecycle decisions and handoffs, not subagent architecture or orchestration. Keep `subagent-driven-development` and `dispatching-parallel-agents` outside this composite. When the separate **AgentForge** composite is available, use it for specialist delegation, parallel execution, and agent coordination; until then, invoke the existing subagent specialists directly when needed. Subagents are not mandatory for ordinary work.

## Explicit exclusions

- Skill authoring belongs to the skill-authoring workflow, not this product-development lifecycle.
- Past-session diagnosis belongs to `diagnosing-superpowers`.
- Domain-specific implementation and review skills retain their ownership.
- This router does not grant permission to install dependencies, access external services, publish, merge, discard, or perform consequential actions beyond the user's authorization.
