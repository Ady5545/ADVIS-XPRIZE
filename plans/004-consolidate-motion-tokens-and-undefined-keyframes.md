# 004 — Consolidate motion tokens, fix undefined `animate-fade-in*` classes, and scope global button rules

- **Status**: TODO
- **Commit**: `867d7b5`
- **Severity**: MEDIUM (High leverage cohesion & broken utility fix)
- **Category**: Cohesion & tokens / Performance
- **Estimated scope**: 3 files (`src/index.css`, `src/advisMotion.css`, `src/ViewModal.tsx`), small (~40 lines changed)

## Problem

1. **Duplicate / conflicting motion tokens**: `src/index.css:35-36` defines `--advis-motion-fast: 160ms; --advis-motion-normal: 240ms;`, while `src/advisMotion.css:9-10` (imported only in `src/Sidebar.tsx:18`, yet bundled globally) redefines `--advis-motion-fast: 150ms; --advis-motion-normal: 240ms;` alongside `--advis-ease-standard` and `--advis-ease-emphasized`.
2. **Unlayered global `button` rule leaking paint-heavy properties**: `src/advisMotion.css:15-21` targets every `button, [role="button"]` globally with:
   ```css
   /* src/advisMotion.css:15-21 — current */
   button,
   [role="button"] {
     -webkit-tap-highlight-color: transparent;
     transition-property: color, background-color, border-color, box-shadow, opacity, transform, filter;
     transition-duration: var(--advis-motion-normal);
     transition-timing-function: var(--advis-ease-standard);
   }
   ```
   Animating `filter` and `box-shadow` globally on every button adds unnecessary paint work and conflicts with Tailwind `transition-colors` / `transition-transform`. Furthermore, `.advis-nav-link:hover svg` (`advisMotion.css:65-68`) lacks `@media (hover: hover) and (pointer: fine)` gating, and `src/ViewModal.tsx:867` scales an interactive `<input type="range">` (`hover:scale-110`) during drag.
3. **Undefined `animate-fade-in` and `animate-fade-in-down` classes**: Used across 11 live JSX sites (`src/App.tsx:1866`, `src/ScientificHUD.tsx:267, 370, 524, 566`, `src/SpatialObjectEngine.tsx:3228`, `src/DigitalTwinInspector.tsx:140, 217, 311`, `src/UniversalScientificInspector.tsx:107`, `src/scientific/ScientificSystemScene.tsx:230`), but neither keyframe nor utility is defined in `src/index.css`, `src/advis-theme.css`, or `src/advisMotion.css`, so those panels pop in with zero motion.

## Target

1. Keep `src/index.css` as the single source of truth for `--advis-ease-*` and `--advis-motion-*` tokens (`--advis-motion-fast: 160ms`, `--advis-motion-normal: 240ms`, `--advis-motion-slow: 420ms`), removing the duplicate `:root` block from `src/advisMotion.css`.
2. Define `@keyframes advis-fade-in` / `.animate-fade-in` and `@keyframes advis-fade-in-down` / `.animate-fade-in-down` in `src/index.css` (`@layer utilities`), animating only `opacity` + `transform` over `180ms var(--advis-ease-standard, cubic-bezier(0.22, 1, 0.36, 1))`.
3. In `src/advisMotion.css`:
   - Narrow `button, [role="button"]` `transition-property` to `color, background-color, border-color, opacity, transform` inside `@layer base` so utility classes cleanly override and `filter` / `box-shadow` aren't transitioned globally.
   - Gate `.advis-nav-link:hover svg` and `:hover` travel inside `@media (hover: hover) and (pointer: fine)`.
4. In `src/ViewModal.tsx:867`, remove `hover:scale-110 transition-transform` from the speech-rate `<input type="range">` so hit targets never shift under a pointer.

## Repo conventions to follow

- Token placement: `src/index.css:15-38` (`@layer base { :root { ... } }`) and `src/index.css:163-278` (`@layer utilities` + `@keyframes`).
- Shared defaults & hover gating: `.agent/skills/AnimForge/references/motion-policy.md` ("Accessibility and usable content" — `@media (hover: hover) and (pointer: fine)`).

## Steps

1. Edit `src/index.css:35-38`:
   - Add `--advis-motion-slow: 420ms;`, `--advis-ease-standard: cubic-bezier(0.22, 1, 0.36, 1);`, `--advis-ease-emphasized: cubic-bezier(0.16, 1, 0.3, 1);`, `--advis-ease-exit: cubic-bezier(0.4, 0, 1, 1);` into `:root`.
2. Edit `src/index.css:273-279` (near `@keyframes scan`):
   - Add:
   ```css
   @keyframes advis-fade-in {
     from { opacity: 0; transform: translate3d(0, 6px, 0); }
     to { opacity: 1; transform: translate3d(0, 0, 0); }
   }
   @keyframes advis-fade-in-down {
     from { opacity: 0; transform: translate3d(0, -6px, 0); }
     to { opacity: 1; transform: translate3d(0, 0, 0); }
   }
   .animate-fade-in {
     animation: advis-fade-in 180ms var(--advis-ease-standard) both;
   }
   .animate-fade-in-down {
     animation: advis-fade-in-down 180ms var(--advis-ease-standard) both;
   }
   ```
3. Edit `src/advisMotion.css:5-72`:
   - Remove the duplicate `:root` block (lines 5-12).
   - Wrap `button, [role="button"]` in `@layer base { ... }` and change `transition-property` to `color, background-color, border-color, opacity, transform`.
   - Wrap `.advis-nav-link:hover svg` (lines 65-68) in `@media (hover: hover) and (pointer: fine) { ... }`.
4. Edit `src/ViewModal.tsx:867`:
   - Replace `className="accent-blue-600 cursor-pointer hover:scale-110 transition-transform"` with `className="accent-blue-600 cursor-pointer"`.

## Boundaries

- Do NOT modify `src/advis-theme.css` color overrides.
- Do NOT edit the 11 JSX files calling `animate-fade-in` / `animate-fade-in-down` (defining the utility fixes all of them at once).
- Do NOT add new dependencies.

## Verification

- **Mechanical**: `npm run lint` and `npm run build` exit 0. Inspect `dist/assets/*.css` or DevTools Computed Styles to verify `.animate-fade-in` resolves to `advis-fade-in 180ms` and is clamped to `0.01ms` under `prefers-reduced-motion: reduce`.
- **Feel check**:
  - Open any spatial model (`v8_engine`) to mount `ScientificHUD` and switch tabs in `DigitalTwinInspector` — confirm the corner HUD cards and inspector tabs fade in smoothly over 180ms with subtle 6px upward motion instead of popping abruptly.
  - Emulate a touch device in DevTools (`hasTouch: true`, `hover: none`) and tap sidebar links — confirm icons do not stick in hover-shifted state.
  - Drag the Speech Rate slider in Settings — confirm track/thumb does not scale out from under the pointer.
- **Done when**: Motion tokens live solely in `src/index.css`, `.animate-fade-in` and `.animate-fade-in-down` are defined and reduced-motion-safe, and hover-only transforms are media-gated.
