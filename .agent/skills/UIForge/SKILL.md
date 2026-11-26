---
name: uiforge
description: Route frontend creation, visual redesign, UI audits, testing and platform-specific work to the smallest relevant shared rule or callable specialist. Creation workflows live in .agent/rules/frontend-creation-workflows.md; this skill only routes and exposes auditors and specialists.
---

# UIForge

Frontend creation and redesign workflows are shared rules, not callable skills. Read `.agent/rules/frontend-design-defaults.md` for general quality defaults and `.agent/rules/frontend-creation-workflows.md` for the relevant landing-page, redesign, anti-generic, prototype or reference-replication workflow. Do not look for or invoke creation-based skills in this directory.

## Callable specialist catalogue

| Skill | Use when | Responsibility |
|---|---|---|
| `dark-mode-engineering` | Implementing, debugging or auditing dark mode, theme tokens, initialization, persistence or contrast | Dark-theme engineering |
| `mobile-native` | Auditing or fixing phone-browser behavior, touch, viewport, safe areas, scrolling or browser chrome | Mobile web-platform behavior and real-device verification |
| `apple-design` | An interaction needs direct-manipulation, gesture, spatial-consistency or Apple-style design principles | Interaction-design lens; not production motion implementation |
| `emil-design-eng` | A component needs design-engineering critique, micro-interaction craft or detailed UI polish | Component craft; not production motion implementation |
| `pick-ui-library` | The user asks for a UI-library recommendation or explicitly authorizes choosing/changing one | Evaluate libraries against project constraints |
| `break-ui` | The user explicitly asks to stress-test a component or probe realistic worst-case data | Adversarial layout/data testing; report findings before fixes |
| `web-design-guidelines.md` | The user asks for a UI, accessibility, UX or web best-practice audit | Read-only audit against freshly fetched Vercel Web Interface Guidelines |
| `.agent/rules/frontend-creation/visual-redesign/references/02-type.md` | Choosing, pairing, implementing or auditing typefaces, type scales, readability, responsive typography or web-font performance | Authoritative shared typography reference |

## Routing

1. Start with the requested deliverable and project constraints. Read only the relevant shared rule or specialist.
2. For landing pages, visual redesigns, anti-generic refinement, prototypes or exact reference replication, use the relevant section in `.agent/rules/frontend-creation-workflows.md`. Load only the relevant workflow and supporting specialist.
3. Load `.agent/rules/frontend-creation/visual-redesign/references/02-type.md` whenever typeface selection, font pairing, type hierarchy, reading comfort, responsive type or web-font delivery is material. It is the single typography authority; do not create a parallel scale or duplicate its rules.
4. Add `dark-mode-engineering` for theme-system implementation; add `mobile-native` only for phone-browser/platform behavior.
5. Use `apple-design` and `emil-design-eng` as supporting interaction/component lenses when relevant. AnimForge owns production motion implementation.
6. Use `web-design-guidelines.md` only for explicit audit requests. Fetch the live Vercel rules before each audit; report findings only unless fixes are authorized.
7. Use `break-ui` only for explicit adversarial stress-testing requests. Report failures and proposed fixes before changing code.
8. `pick-ui-library` is opt-in. Prefer the existing stack and do not add or replace dependencies without authorization.
9. Preserve behavior, data meaning, approved branding and content during visual changes unless the user authorizes otherwise. Keep work proportionate; do not over-engineer.

## Authority

The user's explicit brief, product requirements, brand assets, technical constraints and approvals take precedence. Shared creation rules provide default workflows, not permission to change product behavior or add features. Specialist skills own only their stated technical or review domain.

## Minimal loading

Read this index, then load only the one relevant specialist and its required references. For creation work, read the relevant section in `.agent/rules/frontend-creation-workflows.md`; do not load unrelated specialists.
