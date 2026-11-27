# 003 — Tighten spatial HUD transitions & modal interruptibility

- **Status**: TODO
- **Commit**: `867d7b5`
- **Severity**: HIGH
- **Category**: Interruptibility / Timing & easing
- **Estimated scope**: 2 files (`src/App.tsx`, `src/ViewModal.tsx`), small (~35 lines changed)

## Problem

1. `src/App.tsx:2020, 2024, 2048` transitions `MobileNav`, `Sidebar`, and `InputArea` out of the viewport over `duration-1000` (`1000ms`) using `transition-all` when entering or leaving Spatial Mode (`isSpatial`):

```tsx
/* src/App.tsx:2019-2026, 2048 — current */
<div className="absolute inset-0 z-10 flex flex-col pointer-events-none transition-opacity duration-1000 opacity-100">
  <div className={`transition-all duration-1000 ${isSpatial ? 'opacity-0 pointer-events-none -translate-y-full' : 'opacity-100 translate-y-0'}`}>
    <MobileNav currentView={currentView} setView={setCurrentView} />
  </div>
  <div className="flex-1 flex overflow-hidden p-2 md:p-6 gap-6 relative mt-16 lg:mt-0">
    <div className={`hidden lg:block transition-all duration-1000 ${isSpatial ? 'opacity-0 pointer-events-none -translate-x-full' : 'opacity-100 translate-x-0'}`}>
      <Sidebar currentView={currentView} setView={setCurrentView} />
    </div>
...
  <div className={`absolute bottom-0 left-0 right-0 transition-all duration-1000 ${isSpatial ? 'transform translate-y-full opacity-0 pointer-events-none' : 'transform translate-y-0 opacity-100 pointer-events-auto'}`}>
```

1000ms exceeds the shared 300ms UI budget by >3x and makes returning to Home feel sluggish. Also `App.tsx:1806-1816, 1838-1862` renders `environmentTransition` for `0.96s` without `<AnimatePresence>` and clears it with a mismatched `1180ms` timeout, so rapid enter/exit switching flashes abruptly instead of cross-fading cleanly.

2. `src/ViewModal.tsx:926-966` omits explicit `transition` curves on the backdrop and dialog `motion.div` (falling back to Framer Motion's default spring physics) and animates `filter: 'blur(2px)'` across the large `max-w-5xl` scrollable modal body during view switches:

```tsx
/* src/ViewModal.tsx:933-941, 959-965 — current */
<motion.div
  role="dialog"
  aria-modal="true"
  aria-labelledby="advis-module-title"
  initial={{ scale: 0.95, y: 20 }}
  animate={{ scale: 1, y: 0 }}
  exit={{ scale: 0.95, y: 20 }}
  className={`advis-surface ...`}
>
...
<motion.div
  key={currentView}
  initial={{ opacity: 0, y: 8, filter: 'blur(2px)' }}
  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
  exit={{ opacity: 0, y: -5, filter: 'blur(1px)' }}
  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
>
```

## Target

1. `src/App.tsx`:
   - Narrow HUD spatial enter/exit wrappers to `transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]` (and remove dead `transition-opacity duration-1000` on static line 2019).
   - Wrap `environmentTransition` in `<AnimatePresence>`, use `duration: 0.42` (`420ms`, matching `--advis-motion-slow`), and clear state via `onAnimationComplete` (or matching `450ms` fallback) so rapid spatial toggling interrupts smoothly without a stale overlay.
2. `src/ViewModal.tsx`:
   - Give backdrop `transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}` and dialog `transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}` (matching `--advis-motion-normal` / `--advis-ease-standard`).
   - Remove `filter: 'blur(...)'` from the inner `AnimatePresence` content swap so large catalogs (`Engineering`, `Molecules`) crossfade on `opacity` + `y` without full-surface blur repaints.

## Repo conventions to follow

- Shared timing & easing defaults: `.agent/skills/AnimForge/references/motion-policy.md` ("Timing and easing" — `<=300ms` UI budget, modal `200–300ms`, avoid large-surface animated `filter: blur`).
- Exemplar of crisp modal transition in this repo: `src/MobileNav.tsx:115-118` (`opacity`, `y`, `scale: 0.985`, `duration: 0.22`, `ease: [0.22, 1, 0.36, 1]`).

## Steps

1. Edit `src/App.tsx:17`: import `AnimatePresence` alongside `motion` from `'framer-motion'`.
2. Edit `src/App.tsx:1803-1816, 1838-1862`:
   - Update timeout to `450`ms and wrap `{environmentTransition && (...)}` in `<AnimatePresence>`.
   - Update `transition={{ duration: 0.42, times: [0, 0.3, 1], ease: [0.16, 1, 0.3, 1] }}` on both outer and inner transition layers, and add `exit={{ opacity: 0 }}`.
3. Edit `src/App.tsx:2019, 2020, 2024, 2048`:
   - Line 2019: remove `transition-opacity duration-1000`.
   - Lines 2020, 2024, 2048: replace `transition-all duration-1000` with `transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]`.
4. Edit `src/ViewModal.tsx:926-941`:
   - Add `transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}` to outer backdrop `motion.div`.
   - Add `transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}` to dialog `motion.div` and adjust `initial`/`exit` to `{ opacity: 0, scale: 0.97, y: 12 }`.
5. Edit `src/ViewModal.tsx:959-965`:
   - Remove `filter: 'blur(2px)'`, `filter: 'blur(0px)'`, and `filter: 'blur(1px)'` from the inner `motion.div`.

## Boundaries

- Do NOT modify `CameraRig` 3D camera arc durations (`App.tsx:151`) unless requested separately.
- Do NOT alter `ViewModal` backdrop `pointer-events-none` behavior for `demonstration` and `compare` modes.
- Do NOT add new CSS classes or dependencies.

## Verification

- **Mechanical**: `npm run lint` and `npm run build` exit 0.
- **Feel check**:
  - Open a Quick Start model (e.g., `V8 Engine`) and immediately hit `RESET` in `ScientificHUD` mid-transition — confirm sidebar/input dock return smoothly within 300ms and the radial transition layer does not flash.
  - Open `ViewModal` (`Engineering Catalog`), switch tabs between `Molecules`, `Compare`, and `Settings`, and spam open/close — confirm crisp 240ms easing with zero spring bounce and no text blur stutter on scroll containers.
  - Replay at 10% speed in Chrome DevTools Animations panel to confirm aligned enter/exit timing.
- **Done when**: Zero `duration-1000` or `transition-all` wrappers remain on `App.tsx:2020-2048`, and `ViewModal` crossfades without `filter: blur(...)`.
