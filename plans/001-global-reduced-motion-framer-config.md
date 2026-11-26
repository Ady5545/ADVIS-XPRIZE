# 001 — Enforce `prefers-reduced-motion` across Framer Motion & JS loops

- **Status**: TODO
- **Commit**: `867d7b5`
- **Severity**: HIGH
- **Category**: Accessibility
- **Estimated scope**: 4 files, small (~25 lines changed)

## Problem

CSS rules in `src/index.css:280-286` and `src/advisMotion.css:143-151` clamp CSS transitions and keyframe animations under `@media (prefers-reduced-motion: reduce)`, and `CameraRig` in `src/App.tsx:122-123` checks `matchMedia('(prefers-reduced-motion: reduce)')`. However, Framer Motion drives inline JS styles and never receives a reduced-motion configuration (`MotionConfig` and `useReducedMotion` have 0 usages across `src/`).

As a result, users with `prefers-reduced-motion: reduce` still experience full spatial travel and continuous infinite animations:

```tsx
/* src/main.tsx:18-21 — current */
ReactDOM.createRoot(rootElement).render(
  <TrackingProvider>
    <App />
  </TrackingProvider>,
)
```

```tsx
/* src/MobileNav.tsx:53-58 — current */
<motion.span
  aria-hidden="true"
  className="h-2.5 w-2.5 rounded-full border-2 border-blue-600 shadow-[0_0_10px_rgba(40,100,232,0.28)]"
  animate={{ scale: currentView === 'home' ? [1, 1.12, 1] : 1 }}
  transition={{ duration: 1.8, repeat: currentView === 'home' ? Infinity : 0, ease: 'easeInOut' }}
/>
```

```tsx
/* src/App.tsx:2319-2331 — current */
<motion.div 
  animate={{ y: [0, -10, 0] }}
  transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
  className="relative mb-8 text-blue-600"
>
  <Fingerprint size={120} strokeWidth={1} />
  
  <motion.div 
    animate={{ top: ['0%', '100%', '0%'] }}
    transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
    className="absolute left-0 right-0 h-1 bg-blue-500 shadow-[0_0_12px_rgba(40,100,232,0.45)] z-10 opacity-70"
  />
</motion.div>
```

Additionally, `MobileNav.tsx:53-58` runs a perpetual infinite scale pulse on the stationary Home indicator even when `prefers-reduced-motion` is off, and `App.tsx:2327` animates layout property `top` continuously.

## Target

1. Wrap `<App />` in `<MotionConfig reducedMotion="user">` inside `src/main.tsx`.
2. In `src/MobileNav.tsx`, remove the infinite breathing `animate`/`transition` pulse on the stationary Home status dot (keep it static with its active border/glow state).
3. In `src/App.tsx:2319-2331`, guard the Biometric Scanner motion with `useReducedMotion()`, switch the scan bar from layout `top` (`['0%', '100%', '0%']`) to compositor `y` (`[0, 116, 0]`), and disable oscillation when `shouldReduceMotion` is true.

## Repo conventions to follow

- Shared defaults and reduced-motion rules: `.agent/skills/AnimForge/references/motion-policy.md` ("Accessibility and usable content").
- Exemplar of reduced-motion awareness in this repo: `src/App.tsx:122-123, 151` (`window.matchMedia('(prefers-reduced-motion: reduce)').matches` shortening camera choreography to `0.12s`).

## Steps

1. Edit `src/main.tsx`:
   - Import `MotionConfig` from `'framer-motion'`.
   - Wrap `<App />` inside `<MotionConfig reducedMotion="user">`.
   ```tsx
   import { MotionConfig } from 'framer-motion'
   // ...
   ReactDOM.createRoot(rootElement).render(
     <MotionConfig reducedMotion="user">
       <TrackingProvider>
         <App />
       </TrackingProvider>
     </MotionConfig>,
   )
   ```
2. Edit `src/MobileNav.tsx:53-58`:
   - Replace the `<motion.span>` infinite scale loop with a plain `<span>` keeping its static indicator classes:
   ```tsx
   <span
     aria-hidden="true"
     className="h-2.5 w-2.5 rounded-full border-2 border-blue-600 shadow-[0_0_10px_rgba(40,100,232,0.28)]"
   />
   ```
3. Edit `src/App.tsx`:
   - Import `useReducedMotion` alongside `motion` from `'framer-motion'` at line 17.
   - Inside `AppContent`, read `const shouldReduceMotion = useReducedMotion();`.
   - Update lines 2319-2331 to stop infinite travel when `shouldReduceMotion` is true and animate `y: [0, 116, 0]` (`top: 0`) instead of layout `top`:
   ```tsx
   <motion.div
     animate={shouldReduceMotion ? undefined : { y: [0, -10, 0] }}
     transition={shouldReduceMotion ? undefined : { repeat: Infinity, duration: 4, ease: "easeInOut" }}
     className="relative mb-8 text-blue-600"
   >
     <Fingerprint size={120} strokeWidth={1} />
     {!shouldReduceMotion && (
       <motion.div
         animate={{ y: [0, 116, 0] }}
         transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
         className="absolute top-0 left-0 right-0 h-1 bg-blue-500 shadow-[0_0_12px_rgba(40,100,232,0.45)] z-10 opacity-70"
       />
     )}
   </motion.div>
   ```

## Boundaries

- Do NOT modify `CameraRig` or 3D R3F `useFrame` loops.
- Do NOT change layout geometry, colors, or component props.
- Do NOT add new dependencies (`framer-motion@^12.42.2` is already installed).
- If any line has drifted from commit `867d7b5`, STOP and report instead of improvising.

## Verification

- **Mechanical**: Run `npm run lint` and `npm run build` — both must exit with code 0.
- **Feel check**:
  - Open Chrome DevTools → Rendering → Emulate CSS media feature `prefers-reduced-motion: reduce`.
  - Toggle `ViewModal` (`Settings`, `Engineering Catalog`), `MobileNav` "More" drawer, and trigger Biometric Verification (`RESET WORKSPACE` in Settings).
  - Confirm modals/drawers resolve cleanly with opacity feedback and zero `y`/`x` travel, and the biometric scanner icon + bar do not oscillate.
  - Disable reduced-motion emulation and confirm the mobile Home dot sits calm (no infinite distraction) while the biometric scan line sweeps smoothly without layout `top` paint churn.
- **Done when**: `MotionConfig reducedMotion="user"` wraps the app root, 0 infinite motion loops run under `prefers-reduced-motion: reduce`, and `npm run build` passes.
