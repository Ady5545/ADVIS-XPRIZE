# ADVIS-NCSC: Quark and the front door

1. Open at a real welcome screen, not a timed splash. Quark's orbit, chassis and eyes assemble independently while two links are already usable. Use an original vector mascot to keep the welcome small and independent of WebGL, audio and the workstation.
2. Put **Science Workstation** and **ADVIS Junior** at equal prominence. Cyan identifies the scientific lab; warm amber echoes Junior. Quark reacts to the focused or hovered card. Touch and keyboard both navigate with native links; reduced motion shows the final composition immediately.
3. Use the bare URL as the welcome. Exact `?mode=workstation`, `?junior=1`, `?mode=home` and `?mode=learn` still go directly to their respective modes. Keep query metadata, hash and deployment base path. Junior's return action still goes to Workstation rather than back to the front door.
4. Remove the old intro overlay and circular startup loader. Retain text-only recovery for startup errors or a stalled module. Do not request microphone permissions, load a workspace, or install a service worker from the welcome.
5. Verify both choices, back navigation, keyboard focus, touch and reduced motion, failure recovery, no eager workspace imports, and readable layout on desktop and narrow phones.

## Welcome polish

- The signature ADVIS mark is drawn as vector letterforms. Major product surfaces share one sans-serif stack, with monospace retained for technical labels/readouts where applicable.
- The science lab and playground are destinations, not numbered steps. Give each a distinct illustration, palette, and action while keeping the whole card clickable.
- Quark docks on entry, then floats and blinks. Hover and keyboard focus turn him toward the matching choice. Pause stops the idle loops; device reduced motion disables the choreography and tilt.
- Keep the page itself and the viewport from scrolling/bouncing when the design fits. Allow scrolling inside the welcome only when short, zoomed, or enlarged text would otherwise hide an action.
- Use ADVIS in public product copy and exports. Keep legacy storage keys, deployment origins and repository paths for compatibility.
