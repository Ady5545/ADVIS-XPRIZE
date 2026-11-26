# Handoff Contracts

A useful handoff is self-contained enough that the receiver does not need the coordinator's full conversation history.

## Required fields
1. **Role and objective:** what the worker owns.
2. **Context:** why the task matters and relevant architectural facts.
3. **Inputs:** exact files, artifacts, links, data, or accepted prior outputs.
4. **Acceptance criteria:** observable conditions for success.
5. **Ownership:** paths/resources the worker may modify.
6. **Constraints:** exclusions, compatibility requirements, and safety/approval boundaries.
7. **Capabilities:** tools/runtime actually available; never invent them.
8. **Verification:** tests, commands, evidence, and report format.
9. **Dependencies:** prerequisites and what must wait.
10. **Escalation:** uncertainty or failure requiring a pause and question.

## Output contract
Require status (DONE, DONE_WITH_CONCERNS, BLOCKED, or NEEDS_CONTEXT), summary and key decisions, changed paths/resources, tests with exact commands/results (or why unavailable), evidence/artifact locations and change identifiers, risks/assumptions/unresolved questions, and a recommended next action. The worker does not claim coordinator acceptance.

## Keep prompts efficient
Include relevant context and link canonical project documents where accessible. Avoid copying the full conversation or unrelated plan sections. Never omit constraints that materially affect correctness or safety.
