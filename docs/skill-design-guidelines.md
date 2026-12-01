# Native-Capability-First Skill Design

## Purpose

Use this guideline whenever creating, editing, auditing, consolidating, replacing, or removing a DevForge skill.

**Core principle: Use native AI capabilities where they are genuinely available; use DevForge skills to provide specialist value, enforce DevForge-specific standards, and fill capability gaps.**

The objective is not to make every skill shorter. It is to reduce duplicated instructions, unnecessary activation and context loading while preserving useful expertise, unique functionality, safety, and reliable outcomes.

## 1. Inspect before changing

Read the complete target skill and inspect its actual dependencies before proposing changes:

- Frontmatter, activation conditions, and intended responsibility.
- Parent composite, related skills, routing rules, and shared policies.
- Referenced instructions, references, scripts, templates, assets, and external dependencies.
- Tests, validation tools, mirrors, provenance, and licence requirements.
- Other repository documents that link to or depend on the skill.

Do not infer behavior from a skill's name or description. Trace actual references and consumers before moving or removing anything.

## 2. Discover the active environment's capabilities

Distinguish between:

**Model capabilities:** reasoning, understanding, design exploration, planning, code generation, test design, debugging, and explanation.

**Agent-environment capabilities:** native planning or brainstorming modes, terminal and file tools, Git/worktree support, browser testing, code review, subagents, and reusable project instructions.

Inspect the current environment's available tools, commands, skills, and documented workflows. Never invent a command, assume a feature exists, or treat a capability available in one product as universal.

Prefer a native capability only when it is actually available, suitable for the task, and provides the required behavior. A model's general ability to perform an activity does not prove that a specific tool, integration, approval gate, or workflow exists.

## 3. Classify the skill's contents

For each major instruction or dependency, determine whether it is:

| Class | Treatment |
|---|---|
| Generic reasoning or common AI capability | Avoid duplicating it as a mandatory procedure |
| Native agent functionality | Prefer the verified native implementation |
| DevForge-specific policy or quality standard | Preserve in its authoritative owner |
| Safety, authorization, privacy, or destructive-action boundary | Preserve and strengthen where needed |
| Unique domain expertise or specialist method | Preserve |
| Unique script, asset, template, data, or integration | Preserve; make optional or progressive-load when appropriate |
| Shared instruction duplicated elsewhere | Identify one canonical owner and reference it |
| Unsupported, obsolete, or broken instruction | Correct or remove after checking dependencies |

Do not classify domain expertise as redundant merely because the model can discuss the subject. Skills should retain knowledge, constraints, decision criteria, and procedures that materially improve reliability.

## 4. Choose a disposition based on evidence

Choose the smallest appropriate change:

- **Keep:** the skill has a distinct, valuable responsibility.
- **Enhance:** correct gaps, contradictions, triggers, or integration problems.
- **Slim down:** remove repetitive explanations and generic tutorials while preserving specialist policy.
- **Consolidate:** move shared policy into one clearly defined owner.
- **Separate:** extract unique optional functionality into an independently loadable skill or reference.
- **Replace:** use a verified native capability, with a practical fallback when needed.
- **Delete:** only when no meaningful independent responsibility or unique functionality remains, and all consumers and dependencies have been handled.

A partially redundant skill may still be valuable. Do not delete an entire skill just because one of its procedures is available natively.

## 5. Design native-first, with portable fallbacks

For any capability that varies between environments:

1. Discover whether the active environment supports it.
2. Prefer its native feature when it is suitable and safe.
3. Preserve DevForge's policies that the native feature does not enforce.
4. Use a lightweight DevForge fallback when the native feature is unavailable, insufficient, or incompatible.
5. Do not execute both paths when one already provides the required result.

Avoid hard-coding vendor-specific commands into cross-platform skills. State the required capability and let the active environment supply its supported mechanism.

## 6. Keep ownership clear and loading progressive

- Give each shared policy one authoritative owner.
- Keep parent composites focused on routing, lifecycle, and domain boundaries.
- Keep specialist skills responsible for their actual specialist procedures.
- Do not duplicate long policies across composites and child skills.
- Keep the primary skill focused on activation, responsibility, essential constraints, and handoffs.
- Move lengthy examples, catalogs, edge cases, and optional procedures into references that are loaded only when relevant.
- Preserve direct invocation when it remains useful and supported.
- Prevent recursive routing and unnecessary specialist or subagent activation.

## 7. Optimize total cost, not just file length

Optimize the total context and execution cost across the whole workflow:

- How often is the skill activated?
- How many tokens are loaded by default?
- Which references are loaded unnecessarily?
- Does another skill already provide the same instruction?
- Does the procedure trigger avoidable tool calls, repeated reviews, duplicate plans, or duplicate work?
- Can optional detail be loaded just in time?

Use concise, direct instructions. Remove repetition and generic tutorials, but do not sacrifice necessary constraints, edge cases, evidence, or safety to meet an arbitrary word or token target. A smaller but unreliable skill is not an optimization.

## 8. Preserve authority, safety, and unique functionality

Never weaken or silently remove:

- Explicit user authorization and approval boundaries.
- Security, privacy, licensing, and data-handling constraints.
- Protection of user-owned or pre-existing work.
- Required human review or confirmation for consequential actions.
- Specialist-specific acceptance criteria and evidence requirements.
- Unique scripts, assets, workflows, or integrations.

Native capability is a way to perform work, not permission to perform it. A native Git, deployment, browser, or agent tool does not authorize an action the user has not approved.

## 9. Validate the complete integration

After a change:

1. Validate frontmatter, names, descriptions, and activation conditions.
2. Check all relative links, references, scripts, templates, and assets.
3. Search for stale names, unsupported commands, obsolete handoffs, and references to removed skills.
4. Verify the parent composite and related routing still behave correctly.
5. Confirm unique functionality and required safety boundaries remain intact.
6. Test meaningful behavior and structural contracts; avoid brittle tests that merely assert exact prose.
7. Update canonical mirrors using the repository's synchronization mechanism and verify parity.
8. Update README, manifests, source registers, licence notices, and other documents when the change requires it.
9. Inspect the complete diff for accidental deletions, unrelated changes, and broken dependencies.
10. Report exact checks and results. Never claim verification that was not performed.

## 10. Execution boundaries

- Optimize one target skill at a time unless a tightly coupled migration requires coordinated edits.
- Inspect the parent composite and consumers, but avoid unrelated repository-wide rewrites.
- Preserve upstream provenance and licence obligations.
- Migrate valuable content before deleting or replacing its original location.
- Do not automatically install dependencies, publish, deploy, merge, force-push, or perform destructive cleanup.
- Keep changes on the authorized branch and follow the repository's approval requirements.

## Required outcome report

Summarize the original responsibility, native capabilities verified, disposition and rationale, content retained/removed/moved, loading and workflow improvements, integration changes, validation evidence, and remaining limitations.

**Success means the skill adds clear specialist value beyond native functionality, enforces DevForge's unique standards, preserves its useful behavior, and avoids redundant instructions and unnecessary workflow steps.**
