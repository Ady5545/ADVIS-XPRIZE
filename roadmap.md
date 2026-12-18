# ADVIS orbital dashboard roadmap

**Next proposal — Optional personalization.** The command dock redesign is on hold.

This roadmap covers the Workstation dashboard and its side of navigation. It ends at the handoff to a workspace and resumes when the user returns. The public Home, Welcome, Junior, First Light branding, workspace interiors and assistant backend are outside scope.

## Shipped on `feat/orbital-dashboard`

Baseline verified against commit `4b3c228`. The checklist below describes existing behavior. Future milestones are proposals.

- [x] Four textured Sculta planets and fourteen moons with subject-specific structures and animated landmarks.
- [x] Home moon orbits, planet focus, direct launch, pause and resume, keyboard navigation and compact layouts.
- [x] Cutaway Core with visual responses to assistant activity, a pale drafting field and restrained subject colors.
- [x] Reversible Core-to-planet transfer, scientific diagrams on workspace entry and focus restoration on return.
- [x] Dashboard entrance synchronized with First Light. The reveal lasts 1.5 seconds on direct desktop entry, 800 ms on internal desktop navigation and 700 ms on compact layouts. Skip and reduced motion bypass it.
- [x] Lightweight moon overview meshes, shared model and button positions, and fallback navigation when WebGL is unavailable.

## Implemented locally - Contextual moon previews

A short hover or keyboard focus expands a moon caption with one sentence about the destination. Touch users can open All tools to read descriptions for the focused planet first.

**Example** — **Molecules** · Inspect molecular shapes, bond angles and polarity.

- [x] Write and verify one concise description for each of the fourteen moon IDs in [navigation.ts](src/navigation.ts). Keep accessible button names stable and associate descriptions separately.
- [x] Show one preview at a time after a brief pointer dwell or on keyboard focus. Keep the label anchored to the moon and clear of the Core, header, command dock and adjacent targets.
- [x] On touch, make descriptions available from the focused planet view while preserving direct launch on the first tap. Avoid any dependency on hover or long press.
- [x] Let Escape dismiss the preview before leaving a focused planet. Clear the preview on departure and restore focus to the originating moon on return.
- [x] Verify rapid movement between moons, keyboard traversal, touch launch, reduced motion and WebGL fallback. Confirm that previewing never loads a destination or starts another render loop.

**Completion check** — A student can identify a destination's purpose, open it in one action and return to the same moon. All fourteen destinations pass with pointer and keyboard, and touch users can reach the same information.

## Implemented locally — Adaptive orbital layout

- [x] Reserve space for planet captions along the moving orbit and beside stationary moon groups.
- [x] Reposition previews when the viewport or text size changes. Keep the same moon focused through rotation.
- [x] Preserve the paused orbital angle through compact layouts and restore it when the window expands.
- [x] Check a full orbit and test an effective 640 × 360 viewport for 200% zoom on a 1280 × 720 display.

## Implemented locally — Core feedback

- [x] Pair the Core's opening and tilt with a readable icon and live status in the dock.
- [x] Preserve static state differences with reduced motion and show temporary errors without changing assistant behavior.
- [x] Test cancellation, successful responses, failed commands and microphone denial using local simulations.

## Implemented locally — Environmental depth

The drafting field, planets and moons share a warm upper-left light. Soft shadows follow the projected models, distant orbits recede and the Core casts a cool reflection that fades on focus. Reduced motion retains the same depth cues in a still composition.

## Implemented locally — Intelligent orbital highlighting

Typed and spoken questions can briefly highlight a relevant planet and moon. The existing preview explains the suggested tool. The user stays in control of opening it. Suggestions use local rules and require no extra assistant requests.

## Following milestones

Work in priority order. Check the outcome of each milestone before adding another layer of motion or controls.

| Priority | Dashboard change | Completion check |
| --- | --- | --- |
| 6 | **Optional personalization** — explore pinned destinations and recent tools in the existing navigation menu. | Students can remove pins and clear recents. The default four-planet layout, moon positions and tab order stay predictable. |

## Checks for every milestone

- **Scope** — Review the diff for changes to workspace interiors or other entry modes. Preserve the original Molecular Library and Engineering Catalog.
- **Appearance** — Keep the academic palette, readable labels and visible focus rings. Avoid decorative HUD elements, extra splash screens and persistent overlays.
- **Interaction** — Check direct entry, internal navigation, Skip, Escape, interruption, planet focus, direct moon launch and return. The dashboard entrance must never replay on workspace close.
- **Layout** — Cover desktop, a small laptop, portrait phone and landscape phone. Include 200% browser zoom, keyboard-only navigation and reduced motion.
- **Performance** — Record frame times and draw calls before and after changes on the same device. Reuse the existing renderer and shared pose calculation. Check that settled views stop drawing when expected. Investigate regressions before adding graphics quality settings.

### Local verification

Use local headless Playwright. Run the relevant subset during development and the dashboard suite before release.

```sh
npx tsc --noEmit
npx playwright test e2e/startup-intro.spec.ts e2e/dashboard-entrance.spec.ts e2e/core-behavior.spec.ts --workers=1
npx playwright test e2e/moon-previews.spec.ts e2e/home-moons.spec.ts e2e/orb-navigation.spec.ts e2e/workspace-transition.spec.ts --workers=1
npx playwright test e2e/launchpad-layout.spec.ts e2e/ice-blue-workstation.spec.ts e2e/workstation-navigation.spec.ts --workers=1
```

See the [dashboard rendering guide](docs/agents/spatial.md#dashboard-rendering) and [workstation guide](docs/agents/shell.md#workstation) for implementation details.
