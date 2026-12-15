# Ice-blue workstation preview

Reference: user-provided icy blue workstation image, sampled canvas #a9cce5, pale blue-white glass and dark navy ink. Match its color direction, not a screenshot baked into the application. Branch: ice-blue-workstation; main remains the original nebula.

- Adult shared theme: ice-blue surface ramp, readable dark text, cyan brand signal (legacy --advis-red names retained as compatibility aliases). Frosted panels, active rail, dock and explorer. Preserve spacing and handlers.
- Canvas: pale blue field, localized cool illumination, white-cyan coordinate grid and points. Preserve error-state hue and animation loop.
- Core: replace decorative magenta/warm pigment values with electric blue/cyan/white. Preserve cloud density, ray marcher, geometry, timings and state response; retain error red. Engineering background only; no scientific material edits.
- Specialist blue CAD/pattern styles remain independently scoped; public entry, Junior and First Light remain unchanged. Review their contrast against the shared light tokens during preview QA.
- Acceptance: compare real desktop/mobile screenshots with the reference; verify navigation, model loading and refresh, reduced motion and contrast; verify preview deployment commit. No merge or production promotion without user approval.

## Try 2: exact supplied desktop color reference
Reference file is 1672 x 941; normalized to 1648 x 928 for measurements. Sampled median RGB: canvas 168/203/228, sidebar 217/233/248, explorer glass 201/225/240, dock 201/232/248, central Core 51/170/230. Core 10th/90th per-channel percentiles: (9,113,175) / (149,230,255). Target is a clean icy workstation, not a mountain landscape. Existing layout (left navigation ~250px, right explorer ~400px, centered globe and bottom ~730px dock) and typography retained; mobile layout unchanged because no mobile reference supplied. Glass uses white edges and blue-tinted shadows. Rework the actual procedural surface into a navy/cobalt/cyan/white ramp, increase illuminated cloud crests, soften the aperture, add outer frost rim, and test composited pixels for green cast and white highlights. No new packages, no baked screenshot, no global renderer or scientific model changes. The reason for the user's original green screenshot has not been reproduced in the available environment; source-only validation cannot establish the root cause. Full app screenshot comparison remains a release gate.

## Try 2
Reference remains the full 1648×928 workstation, not the mountain concept. Retain existing layout and typography, match pale-blue glass and white edges, with a luminous procedural ice storm. Explicit output color-space conversion in all custom Core shaders; use linear pigment values with broader snow crests. Replace uniform additive glow sphere with a Fresnel rim rather than adding a static image. No changes to scientific materials or main. Full rendered comparison pending.

## White consistency and orb exposure
Lower the main shader's linear exposure from 1.15 to 0.72, reduce atmospheric contribution and halo opacity independently. Preserve blue pigments, snow crests, motion and state response. Use #ffffff for glass edges, #f5fbff for ordinary panels, #edf7fc for quieter surfaces, and #13283a for ink. Extend the shared white treatment into CAD, Pattern Studio and lesson surfaces. Preserve scientific preview gradients, fabric swatches and semantic status colors. Public/Junior entry themes remain separate. Visual and runtime verification still required.

## Frosted material polish
Preserve the snow-white color tokens and the reduced Core exposure. Add static low-opacity frost grain, upper-left directional lighting, inset white bevels and three levels of offset blue-grey shadow for panels, cards and controls. Apply to explorer, dock, shared dialogs and specialist chrome; exclude scientific canvases, swatches and model materials. Consolidate the latest overlapping surface rules. No added dependencies, animated filters or overlays. Add a browser regression for computed texture, edge and shadow. Production remains untouched.

## Texture and typography refinement
Increase fine frost grain from 6.5% to 15%, adding a 9% coarse frost layer in the same static SVG tile. Deepen directional bevels and card shadows. Keep the existing fonts and sizing; darken ink, strengthen card titles and navigation labels, and replace faint explorer supporting text with the shared navy secondary color. Keep orb shaders, surface colors, layouts, routes and production unchanged. Full real-app visual QA remains required.
