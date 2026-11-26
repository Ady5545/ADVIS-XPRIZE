# Delegation and Task Decomposition

## Decide whether to delegate
Delegate only when expected benefits exceed coordination cost. Consider task independence, context size, specialization, verification cost, latency, and risk.

Work directly when the task is small, tightly coupled, exploratory, or requires continuous shared context. Delegate when work can be partitioned into bounded outcomes with clear acceptance criteria and low write overlap.

Do not equate task count with parallelism. Dependent tasks form a sequence, not a parallel batch.

## Decompose
For each task, define its outcome, rationale, minimum sufficient inputs/context, acceptance criteria/evidence, dependencies, owned files/resources, exclusions/side effects, required capabilities/tools, report format, and escalation conditions.

Prefer independently verifiable vertical slices over arbitrary file-count splits.

## Dependency map
Classify work as:
- **Independent:** no prerequisite output or shared mutable resource; may run concurrently.
- **Sequential:** later work requires an earlier result.
- **Shared-resource:** tasks touch the same files, APIs, data, or environment; assign one owner or serialize.
- **Exploratory:** bounded discovery informs decomposition; complete it before implementation.
- **Integration:** coordinator-owned reconciliation of completed slices.

Keep architecture, scope changes, and final acceptance with the coordinator unless explicitly delegated.

## Ownership and batch size
One worker owns each mutable path/resource at a time. A worker may return a proposal for a shared file without applying it. Start with the smallest useful worker set; account for context/tool quotas, review capacity, and integration overhead. Do not dispatch more tasks than can be supervised.

## Re-plan triggers
Revisit decomposition when hidden dependencies, shared writes, architectural ambiguity, unavailable capabilities, repeated failures, or changed requirements appear. Update briefs and ownership before dispatch.
