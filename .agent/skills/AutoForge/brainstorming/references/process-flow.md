# Development Process Flow

This reference expands the lifecycle handoffs used by the Brainstorming specialist. That specialist remains authoritative for classification and approval gates.

## Overview

```text
Request
  -> Understand intent, constraints, and success
  -> Classify: spike | bounded | architectural
       spike: approve probe -> investigate -> report (throwaway code)
       bounded: explore existing flow -> approve short design -> implement
       architectural: explore -> design approvals -> written spec
                     -> spec review -> approved implementation plan
                     -> selected execution method -> implement
  -> Verify with fresh evidence
  -> Present integration choices
```

## Stage boundaries

- **Intake to classification:** record the desired outcome and success criteria. Separate explicit constraints from assumptions.
- **Classification to design:** announce the selected path before asking questions or proposing an approach. When uncertain, choose the heavier path.
- **Design to implementation:** no implementation action before the selected path's approval gate. For architectural work, conversational design approval permits writing the spec; written-spec approval permits writing the plan; plan review and execution-method selection precede implementation.
- **Implementation to verification:** use the TDD cycle for production behavior. Keep scope tied to the approved design and plan.
- **Verification to integration:** report exact commands and outcomes. Passing tests does not prove every requirement or authorize integration.
- **Integration to cleanup:** follow the branch-finishing specialist. Preserve branches and worktrees while a PR is open or feedback remains.

## Escalation

Upgrade classification when implementation reveals a new subsystem, new interface, materially broader blast radius, or hidden dependency. Stop, explain the new scope, and complete the heavier path's missing approvals before continuing.

## Avoid

- Asking questions already answered in the request or repository.
- Treating domain familiarity as proof that a change is bounded.
- Writing a plan before the architectural spec is approved.
- Implementing while a design or plan awaits review.
- Treating a spike as permission to keep prototype code.
- Treating green tests as permission to merge or delete a branch.
