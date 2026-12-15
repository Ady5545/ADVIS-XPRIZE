# Workstation: lighter crimson nebula

## Approved direction
Retain the existing crimson/blue nebula, red brand accent (#e20246), Core shader, cloud shape, scientific material colors and all functionality. Lift luminance only; this is not white mode or a different theme. Existing typography, layout, spacing and motion remain unchanged. Local specialist blue palettes remain blue.

## Implementation sequence
1. Lift the shared graphite surface ramp from near-black to #35363f–#525461; increase text and border visibility. Retain the primary red; use a lighter rose for text on graphite.
2. Lift the 2D background in its existing crimson/graphite hues, soften the vignette and retain the grid/points and state-specific glow. Keep NebulaVolume.ts and HologramCore.tsx unchanged.
3. Align the shell, engineering clear color, launchpad and modal surfaces with the shared palette. Keep all handlers, navigation and startup behavior intact.
4. Lift CAD and Pattern Studio chrome in its existing blue hue; preserve the paper, materials and model preview gradients.
5. Verify color contrast, regression tests, full real-app screenshot matrix (desktop/laptop/phone), model restoration and exact production commit. Revert only this palette change if a visual regression is found.

## Evidence and limits
Source inspection identified independent dark color sources in the shell, shared theme, canvas, engineering viewport and specialist CSS. Independent engineering subagent dispatch was unavailable; no subagent execution is claimed. Real-app screenshot and build checks remain required before calling the visual upgrade complete.
