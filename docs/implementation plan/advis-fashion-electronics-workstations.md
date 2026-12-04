# ADVIS Fashion & Electronics workstation expansion

Date: 2026-12-04. Baseline main: 1f26890b840eaef908321e1b5781efb695f002b7. User requested functional parity with Tailornova and BenchTwin, using DevForge. Parent: advis-master-upgrade-roadmap.md. Planning policy: deep overall / dependency / impact / no delegation; bounded first delivery. Original ADVIS implementation; no copying proprietary source, models, branding, credentials, subscription features or bypassing access controls.

## Evidence and scope

Public references inspected:
- https://tailornova.com/ — body measurement customization, garment styles, 3D samples, made-to-measure patterns, production/print flow.
- https://tailornova.com/technology — reports 15-measurement body generation, parametric pattern algorithms, textile physics and marker layout. These are vendor descriptions, not independently validated fit claims. Its sketch/photo AI is described as development work.
- https://tailornova.com/faq — body variation and sizing, browser workflow.
- https://benchtwin.com/ and https://benchtwin.com/arduino-simulator/ — public indexed documentation describes real-scale parts, pin wiring, Arduino and other boards, simulated libraries, diagnostics, serial, instruments, CAD, robotics, projects, and exports. BenchTwin is still described as beta.
- Instagram https://www.instagram.com/p/DgOv4i-o8Tp/ and https://www.instagram.com/p/Df_nNAYICUQ/ could not be retrieved; dynamic Tailornova designer and BenchTwin interactive app not inspected. Browser connector reports missing originating context. This is a public-feature audit, not complete behavior reverse engineering or source access.

Current code: PatternStudio has 7 bounded measurements, 3 garment families, neck/hem/flare/sleeve variants, linked selectable flat drawing and Three.js body preview, worker drape, SVG and tiled print. No garment project persistence or fabric marker. ElectronicsBench has an accessible 420-hole 2D board, DC nodal solver, 4 two-pin component types, wires, diagnostics, net tracing, single-hole readings, JSON, Arduino subset and HEX path, explicit Robot Templates signal bridge. No 3D board editing or differential instrument and limited library. Retain these authoritative solvers and controls; no architecture rewrite.

## Fashion acceptance roadmap
| ID | Work and intended workflow | Gate | State |
|---|---|---|---|
| F1 | Versioned named garment project with style, measurements, seam, ease, color, fabric width, validated local save/load and portable JSON; no network or body data upload. | Round trip; invalid data never replaces design; blocked storage reported. | First increment authored |
| F2 | Independent ease scale, custom color; fabric marker lays out actual cut outlines with chosen allowance, duplicates sleeves, preserves upright grain, estimates fabric length and usable area; true-scale SVG. | All pieces counted, non-overlap, fit width, reject too-narrow fabric, no claim optimal yield. | First increment authored |
| F3 | Parametric garment library: bodices, sleeves, collars, cuffs, trousers, skirts, dresses, pockets, fasteners, facings and darts, seam relationships, grain and notches; individualized ease and measurement validation. | Reference drafting cases and seam matching; sewing professional review, prototype garment. | Open |
| F4 | Expanded calibrated body model, height/proportions and shape parameters; fit zones and clearance from actual garment geometry. | Measurement and mesh validation across diverse bodies; no body scan inference without calibrated data. | Open |
| F5 | Fabric swatches, texture/UV, repeat scale, material stiffness/stretch/density, sewn panel constraints, collision and stable cloth solver. | Physically grounded fabric inputs, no penetration claims without numerical/visual tests; device budgets. | Open |
| F6 | Real marker optimization, fabric grain/nap constraints, mirrored/asymmetric pieces, grading, tech packs, tiled A4/Letter/plotter, validated DXF and CAD exports. | Full-size reference fixture, safe print scale, fit review, no fabrication certification. | Open |
| F7 | Collection, reusable body profiles, revision history, editable flat technical drawings and manufacturing workflow. | Save/restore/import, accessible controls, export roundtrip. | Open |

## Electronics acceptance roadmap
| ID | Work and intended workflow | Gate | State |
|---|---|---|---|
| E1 | Add synchronized interactive 3D breadboard with physical-looking supported parts and pin holes, curved wires, selected/connected hole cues; top/orbit views and explicit 2D alternative. Reuse existing pick/occupancy/undo. | Same circuit in both views, actual hole IDs; no duplicated circuit state. | First increment authored |
| E2 | Two-probe DC voltage instrument and continuity of copper/wires; keep unknown and independent electrical islands separate. Parts list plus portable pin/net report. | Known 9 V series, 3 V drop, floating/isolated/unsolved refusal, stable report. | First increment authored |
| E3 | Datasheet-backed board/sensor/component manifest with pin layouts, electrical ratings and source/license. Gradually add resistor/capacitor/diode/transistor/input/output support with validated circuit models and explicit unsupported behavior. | Known analytical fixtures; no fabricated data or safety claim. | Open |
| E4 | Schematic from net graph, wire colors/routing/position, multiple boards, selectable pins, electrical rules, reversible editing and project versions. | Shared net graph and geometry; no discrepancy between views; bounded imports. | Open |
| E5 | MCU runtime abstraction, real emulation/compilation feasibility, library adapters, serial input/output, timing, oscilloscope, logic analyzer and sensor controls. | Each board/library has explicit supported subset and reference tests; cancel and resource limits. | Open |
| E6 | CAD/robot integration, joints, servo and motor models, actual collision/contact environments, line and obstacle courses, supported field layouts. | Valid motion/circuit inputs, tested frames/time, no unsupported hardware realism. | Open |
| E7 | Full project versioning, code and board state, BOM, schematic/netlist and verified KiCad export, STL through existing CAD; classroom/project sharing only with explicit data permissions. | Round trip and export compatibility, safe import; no fake KiCad files. | Open |

## Verification and release gates
Run existing pattern drafting/print/drape and electronics solver/bench/sequencer/AVR/robot checks, new contract fixtures, TypeScript, Vite and Chromium. Capture actual desktop/phone screenshots at 1440x900,1366x768,1280x720,390x844,375x667; inspect each relevant state before visual acceptance. Current container has no repository checkout or authenticated browser control; connector commit triggers hosted CI. No current visual verification claimed. Two known CAD fullscreen failures are separate. No production deployment requested in this turn. Neither reference has complete parity at this point. No claims of flawless operation, actual manufacturer dimensions, textile fit, electrical safety or unsupported MCU behavior.

## Second increment: source review before browser acceptance

First commit 0b23b634289556e57434d7cb5017971d7572fb90: run 47368351009 passed changed learning/experiment contracts (including new marker, project and instrument tests), TypeScript and Vite. Browser suite had not started at inspection. Follow-up source review found instanced hole discs 0.0055 logical units below the board top plane; raised them above the surface, invalidated demand rendering after updates, removed misleading decorative resistor rating bands, and implemented responsive camera fitting without recreating the WebGL canvas. Added a real top-view hole click assertion and both five-viewport capture matrices. Added four original visual fabric swatches using UVs and bounded generated textures; selected piece highlight remains independent. Added a validated collection of up to twelve distinct named local designs, migration from the first saved slot, explicit replacement/removal confirmation and persisted swatch. No external swatch upload or textile material physics claimed. Fresh CI and actual screenshot inspection required for final state. No deployment initiated.

## Pattern Studio redesign

Baseline `2188956e8d2e4489424f5e56b3128532d28825db`. The public Tailornova designer loaded in a browser. Selecting Scoop Neck changed the dress design in the public workspace. The exact Instagram reel played and showed visual garment selection, style thumbnail libraries and a gridded flat pattern. Tailornova's embedded quick-start video was unavailable. Paid downloads and account-only workflows were outside this reference pass. The live ADVIS baseline put project actions above a narrow mannequin preview and a print-style pattern sheet.

1. Place the 3D garment on the primary canvas. Add dedicated pattern, split and cutting views, a style thumbnail rail, and a properties rail for fabric, measurements and the local library. On phones, keep the canvas controls and panel shortcuts before the editing panels.
2. Use the existing draft as the source of the screen drawing, garment, marker, dimensions and print exports. Draw the screen grid and outline separately from the true-scale export so calibration and printing instructions stay with the export. Preserve project format, garment bounds and original print and marker contracts.
3. Raise the display quality with a shaped dress form, directional lighting and a calibrated camera frame for viewing the garment. The existing worker still solves the simplified drape. Texture swatches describe appearance only.
4. Check library and measurement round-trips, seam and selection behavior, plus Chromium captures at 1440 × 900, 1366 × 768, 1280 × 720, 390 × 844 and 375 × 667. Keep the source update limited to Pattern Studio and its tests.
5. Treat the resulting patterns as educational drafts. Expanded garment construction, calibrated body shape, textile mechanics, marker optimization and professional sewing fit validation remain open in F3–F7.
