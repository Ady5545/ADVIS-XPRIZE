# ADVIS-NCSC: First Light intro

## Goal
Replace the first adult Workstation spinner with a short brand reveal. Loading, rendering, and launch recovery remain independent of the visual sequence. Leave Junior, Learn, Home, voice connection, and service-worker routing unchanged.

## Choreography
- 0–520 ms: a blueprint grid and calibration marks resolve.
- 80–840 ms: aperture segments lock into place.
- 360–840 ms: the blue Core ignites; crossed orbital arcs recall the ADVIS mark.
- 680–1,200 ms: reveal the wordmark and “One core. Every scientific world.”
- At 1,370 ms: hand off to the app with a brief exit if mounted; otherwise leave a still, truthful startup message.

## Implementation and guardrails
- Keep first-paint styles, SVG and controller inline in the existing HTML entry. No new assets, network requests, dependencies or WebGL context.
- Mount the overlay outside the React root. Use the existing committed-entry marker, not a mock progress counter. App imports and rendering proceed in parallel.
- Play on every Workstation document entry and every browser refresh, regardless of entry mode; ordinary navigation to Welcome, Home, Learn and Junior still skips it. Preserve the current entry URL. Restore the active adult catalog model(s) and recognized workspace view from the current browser history entry; do not restore generated session-only models or replay actions. Support Escape, the visible Skip button and live reduced-motion changes. The Workstation remains inert only while the intro covers it.
- Preserve the startup watchdog, early resource and module errors. Error status immediately supersedes the intro.
- Verify desktop, 390 px mobile and 740 × 380 landscape, first/repeat visits, fast/slow and failed module loads, focus, skip, reduced motion and route isolation. Verify the XPRIZE alias points to the exact ready commit; do not change branch, alias or Aqua Line settings.
