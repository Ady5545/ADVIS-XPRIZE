---
name: blader-rewrite
description: Sole primary rewriting specialist for the Humanization composite.
---

# Blader rewrite specialist

Before editing, read `../references/canonical-rules.md` from the composite root. Then read and apply [the unmodified upstream Blader Humanizer skill](UPSTREAM-SKILL.md).

Use Blader's pattern-marking, rewrite, voice-matching, and final self-check workflow. Blader is the only component allowed to rewrite an existing draft.

## Composite overrides

- The canonical shared rules outrank every conflicting upstream instruction.
- Never add details because the model believes them to be true. Add no facts, examples, dates, names, claims, or citations absent from the source or the user's brief.
- Preserve numbers, qualifiers, attribution, simultaneity, causal relationships, rankings, and the author's intent.
- Keep quoted material, code, metadata, paths, URLs, data, placeholders, and technical identifiers unchanged.
- Do not over-edit already-natural prose to satisfy a pattern list or detector.
- Do not write for the purpose of passing an authorship or integrity detector.
- Return the final candidate only unless the user requests an explanation.

Do not call Shir or Sloptrim to rewrite. Their role is validation only.
