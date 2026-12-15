# ADVIS mascot system: product and implementation roadmap

## Working character and copy inventory

The local implementation explores the spark design. Both versions share a pointed crown, a curved orbit, an inset face and a four-point glint. Preserve these features when resizing. Use the blue version on the learning desk and in the Workstation About panel. Keep the gold version on light Junior surfaces. Avoid placing it among countable objects. The artwork is decorative, static and hidden from assistive technology. The visible headings and feedback carry the meaning.

| Pose | Trigger | English copy source |
| --- | --- | --- |
| welcome | Entry or About | Existing screen heading |
| ask | New question, including Count Watch | Current step prompt |
| hint | Learner requests help | Current step hint |
| retry | Incorrect choice | retryHint for the selected choice, with the step hint as fallback |
| explain | Answer revealed | Current step explanation |
| finish | Completed activity | Solo lesson transfer or classroom check |

The [vector artwork](../../src/brand/Guide.tsx) owns poses and colors. The [lesson catalog](../../src/junior/learning.mts) owns the draft English lines. Projection uses ask and explain only during steps. The teacher controls the transition. Name, final visual adoption and educator review remain open. The original proposal follows.

**Status:** Proposal, 15 December 2026. The owner wants one mascot for the whole ADVIS-NCSC identity and a recognizable Junior version of that same character. This document guides future design and implementation; no final character, name, artwork, deployment, or mascot behavior is approved by writing it. It extends the [Junior upgrade plan](IMPLEMENTATION_PLAN.md#8-advis-junior-whole-product-upgrade-roadmap). Where that plan proposes a Junior-only character, this shared-character direction takes precedence.

## 1. The idea

Give ADVIS one original visual companion that can welcome people, make a complex product feel approachable, and help learners move through an idea. The core identity stays recognizable across ADVIS and Junior; the Junior interpretation adapts proportions, expressions, color, and language for beginning learners. It is one character, not two unrelated mascots.

The character complements the ADVIS Core and spatial workstation. It does not replace the Core, assume control of the workspace, represent scientific authority, or appear in every corner. The existing owner direction calls for subtle branding, a stable nebula-like Core and a serious spatial/scientific identity; check the actual current interface before making design decisions. Junior has its own lighter learning environment, classroom projection and local-only content boundaries.

The currently uncommitted spark illustration in `src/junior/Art.tsx` is an exploratory Junior design, not an approved universal identity. Evaluate it fairly alongside other concepts; do not silently treat it as the final mascot or discard related work without inspection.

## 2. Character brief

**Personality:** curious, capable, welcoming, calm and encouraging. It makes a difficult idea feel approachable and respects the learner's pace. In advanced ADVIS it can be understated and precise; in Junior it can be more expressive and playful while remaining the same character. It should never be a loud mascot that interrupts a scientific task.

**Identity anchors:** select a distinctive silhouette, one or two recognizable facial/shape features, and a consistent visual motif that survive simplification, a small portrait and the Junior adaptation. Explore a visual connection to discovery, light or spatial intelligence without assuming the mascot is literally the nebula or a robot. The existing handoff asks to avoid a robotic face, Avengers imitation, or loud branding; treat those as constraints, not an excuse for generic stars or copied characters.

**Two expressions of one system:**

| Property | ADVIS | ADVIS Junior |
| --- | --- | --- |
| Character identity | Canonical silhouette, defining features and personality | Same recognizable features and silhouette, simplified or softened for children |
| Treatment | Restrained, precise and suitable for dark spatial surfaces | Warm, playful, readable on Junior's light surfaces and projected screens |
| Behavior | Brief contextual orientation or an explicitly requested help moment | Authored questions, demonstration, hints and explanations in guided activities |
| Attention | Small, optional and secondary to content and spatial objects | More expressive at welcome/transition; quiet beside the active learning task |

Color and shape should connect the two versions without forcing one palette onto every surface. Test monochrome, small size, contrast, light and dark backgrounds, projection and accessibility. Explore independently drawn concepts and check for confusing similarity to existing characters before selecting one; this is a design review, not a legal clearance claim. Final name, species/shape, voice, palette and exact relationship to the Core remain design decisions, not established facts.

## 3. Product roles

**ADVIS:** Start with a welcome/empty state or optional help entry where a companion can help a first-time user understand what to do. A small contextual illustration may accompany a requested explanation or an actionable error. Do not cover models, animate continuously, suggest that generated information is verified, or attach a face to the existing Core without a separate deliberate design decision. The existing assistant, spatial model controls, voice and provider behavior continue to have their own contracts; the mascot is presentation, not a new autonomous agent.

**Junior:** The same character introduces a task, asks an authored question, offers a hint, responds supportively to an attempt, explains the answer after reveal, and closes with a real-world activity. Example: “Let’s count each mango once.” After an incorrect choice: “Try pointing to each one as you count.” After reveal: “There are five. Each mango gets one number.” These are illustrative draft lines, not educator-reviewed content. The lesson data remains authoritative; the mascot does not improvise answers or leak them through an expression, narration, accessibility text or markup before a classroom reveal.

**Teacher-led Classroom:** Keep preparation and projection distinct. The teacher controls pacing and reveal. The mascot supports the current prompt at a modest size and never displays teacher notes, answer cues or independent progress. Keep all instructional text fully usable without the character. Voice is optional and on-device under existing Junior rules; no new child AI, account, recording, tracking or cloud progress is implied.

## 4. Character and content system

Create a concise character bible after concept selection: silhouette construction, defining features, proportions, approved expressions and poses, palette/tokens, line weight, size limits, safe space, backgrounds, voice and examples of incorrect usage. Define a canonical master and a Junior variant as related assets with shared identity anchors, rather than duplicating untracked drawings.

The initial expression set should cover neutral/listening, curious/question, demonstrating, encouraging/retry, explanation and completion. Map each expression to an actual UI state, not a random animation. A text-only and static equivalent must always exist. No sound, idle movement or timed progression is necessary. Any later motion should communicate state, be optional or respect reduced motion, have bounded duration and never block interaction.

Store approved artwork locally in maintainable, lightweight vector form where feasible; supply small and large renditions only if needed for legibility. Scope or lazy-load assets so a decorative character does not pull Junior, 3D, media or provider dependencies into another entry mode. Make decorative art silent to screen readers; when it conveys information, include that information in actual text, not only an image description. Expressions cannot be the only way to understand feedback.

Create a reviewed line inventory keyed by surface and learning state: prompt, optional hint, incorrect feedback, revealed explanation, finish and teacher-specific copy. Separate authored lesson facts from presentation. Keep Junior's existing local progress schema and no-classroom-record behavior intact; a mascot expression is transient UI state, not a child profile or behavioral record. Any future generative interaction is a separate proposal and does not inherit authorization from this plan.

## 5. Phased roadmap

1. **Audit and creative brief.** Inspect the actual current ADVIS and Junior screens, routes, Core, branding, typography and existing artwork, including the current uncommitted Junior changes. Record desktop, narrow-screen and classroom projection constraints. Gather owner language and a comparison of what the mascot should do in each context. Deliver a one-page brief and a list of concrete places it could help; defer placements that would obstruct work.
2. **Explore and choose.** Develop a small number of visually distinct, original character directions, each shown as one shared identity with a Junior interpretation. Compare silhouette, recognition across variants, personality, small-size clarity, cultural appropriateness, contrast, fit with ADVIS and classroom suitability. Present the actual concepts and recommend one; the owner chooses the direction before a final character is presented as established. Visual concepts, if produced, are design proposals—not evidence of a working app. Review originality and rights before adoption.
3. **Build the character system.** Refine the selected character, create the character bible and a minimal local asset kit for the two contexts. Produce expression states and static equivalents, record the intended use and source/rights for every asset, and review with accessibility and educator/language specialists. Keep optional names or voices provisional until chosen.
4. **Junior learning slice.** Integrate the mascot in one representative authored activity first: welcome/prompt, hint, retry, reveal/explanation and finish. Preserve the existing Watch → Try together → Try on your own flow, keyboard and touch access, local progress, classroom no-record behavior, no-answer-before-reveal boundary and optional local narration. Confirm that the same lesson remains complete without mascot art or audio. Then extend to the existing ten lessons using the reviewed line inventory.
5. **ADVIS integration.** Independently integrate a restrained, optional welcome/help placement into a real ADVIS surface after inspecting its current layout and behavior. Preserve Core appearance, spatial controls, state, performance and navigation. Evaluate whether the placement actually helps; avoid automatic overlays or repeated interruptions.
6. **Validate and release.** Verify both production base paths, fresh and warmed offline behavior, mode isolation, navigation and progress; check desktop, phone, keyboard, touch, 200% zoom, reduced motion, local-voice absence, screen readers and projector layout. Inspect network/storage and classroom DOM/accessibility before reveal. Compare real rendered screenshots and interactions with the baseline; record bundle size and responsiveness. Independent educator and accessibility review, any permitted supervised pilot, public/classroom release and deployment each have their existing separate gates. Report actual evidence rather than assuming the earlier handoff's checks apply to the new revision.

## 6. Acceptance and decisions

The mascot succeeds when people can identify the same character in ADVIS and Junior, the character feels appropriate in both, and learners can complete the lesson without relying on an expression, voice, animation or character presence. Teachers must be able to project without answer leakage or student-record writes. The advanced workstation must stay usable and visually focused. Evaluate clarity and learning through educator-led observation and off-screen transfer—not time spent, clicks, streaks or child telemetry.

Decisions to make during exploration: character direction and name; visual link to the Core; how pronounced the Junior adaptation should be; initial ADVIS placement; which expressions and approved phrases to ship. The roadmap does not grant permission to deploy, publish, test with children, use protected third-party characters, or claim educational validation. The user's current request is planning; implementing a character and releasing it are subsequent work.
