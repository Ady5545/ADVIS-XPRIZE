# ADVIS × XPRIZE Pitch — Review, Claim Audit and Readiness Report

**Current script version: `pitch-script.md` v3** (the file itself is always the current version).
**History:** §A–§E reviewed v1 and produced v2; §F–§G cover the follow-up audit that produced v3; §H records the final consistency pass. References below to v1 and v2 are kept as a historical record of what was changed and why.
**Sources checked:**
- `pitch-strategy.md`
- XPRIZE Accelerate Learning Guidelines v1.0: full text extracted locally from the official PDF
- ASER 2024 National Findings: full text extracted locally from the official PDF
- the ADVIS repository, `main`, HEAD `edbf6d4` (rechecked 1 Dec 2026). The earlier `affan-changes` / `6acd62a` snapshot no longer exists and is kept only as historical evidence

**`pitch-round.md`:** found at `.agent/skills/DemoForge/references/hyperframes/hyperframes/references/pitch-round.md`. As you directed, I treated it only as a workflow reference. No alternative concepts were generated.

---

## A. Review of the original script

### What works, and should be kept

| Element | Where | Why it works |
|---|---|---|
| Shared-screen positioning | Segment 4: *"The learning happens between the children and the teacher. The screen is the shared thing they're all looking at."* | Separates ADVIS from child-alone apps, and matches the Core track's "minimise direct interaction" constraint. Kept word for word. |
| Honesty about today's ADVIS | Segment 3: *"engines, atoms, circuits. None of it teaches a six-year-old to read."* | Shows why the platform is relevant without claiming it already does the job. Kept. |
| Mango demo logic | Segment 5 | Shows a learning mechanism (one-to-one matching, a deliberate misconception round), not just an animation. Kept, with the "two left over" moment expanded. |
| Competency principle | Segment 4: *"If we can't name the skill, we don't build the activity."* | Puts the skill first, not the feature. Kept. |
| Literacy storyboard | Segment 6 | A sensible, honestly labelled complement to the numeracy lesson. Kept. |
| Engagement vs mastery | Segment 8: *"Engagement isn't learning"* and the four stages | One of the strongest moments in the pitch. Kept. |
| Refusing to invent a cost | Segment 10 | Credible. Kept. |
| Built-vs-unproven summary | Segment 11 | Judges see exactly where the team stands. Kept, with corrections. |
| Two speakers, timecoded CAM/VO format | Throughout | Practical to record. Kept. |

### What is weak or misleading

1. **Opening promises an outcome** (Segment 1): *"Helping six-year-olds in India actually master reading and maths."* This implies a result nobody has demonstrated, and equates first grade with age six. **Changed to** "A classroom tool to help first-grade children in India build the foundations of reading and maths."
2. **Bridge from today's ADVIS to the proposal is soft** (Segments 3–4). The original said what "carries over" but not what must be rebuilt. **Added** an explicit statement: the focus idea carries over; the content and the interface do not.
3. **Requirements worded imprecisely** (Segment 4):
   - *"under ten dollars"* became **"ten dollars or less"**.
   - *"as little direct screen time as possible"* became **"minimise how much children interact directly with technology"**. The guideline's Core row reads "Technology exposure: Minimize". The 1 hour/day cap applies **only to Moonshot**.
4. **The proposed model is narrated as fact.** Several lines described things that are only planned:
   - *"The teacher runs a short daily session, about fifteen minutes"* is now framed as "In our proposed model…" and gives 15–20 minutes, as in the strategy.
   - *"Every session is scripted… one-day training, then monthly support through the cluster structures"* is now "we plan to"; training is to be "designed with the district we partner with".
   - *"one device per classroom shared by thirty or forty children"* has the class size removed, since it is an unverified assumption.
5. **Mastery overstated** (Segment 5): *"That's the mastery check. It records what the child can do on their own."* One tick is a single observation, not mastery. Now: "Each check is one observation… One check isn't mastery; that comes from the same result, again and again, over time." Segment 8 adds "over time" to the diagram.
6. **Privacy safeguards stated as existing** (Segment 9): *"children don't log in… We store only… camera and microphone are switched off."* None of this is built for children's sessions. Now framed as "our plan is", on a card titled "Planned safeguards".
7. **Offline claim too confident** (Segment 9): *"ADVIS already caches its app and assets so it can run offline."* The caching code exists but has not been tested on a target device (see §B). Now: "ADVIS already has offline caching code, but we haven't yet tested a full lesson offline…"
8. **Caregiver card claimed to work** (Segment 7): *"It works for a parent who can't read and doesn't need a smartphone."* This is an untested design goal. Now "designed for caregivers with low literacy… Whether that really works is one of the first things we need to test."
9. **Scale presented as settled** (Segment 10): *"Adding a language or a state means new stories and examples, not a new app."* No localisation architecture exists. Now "our aim is that… Proving that is part of the work ahead."
10. **Close promises mastery** (Segment 12): *"…something every child in the room can see and master."* Now "…for every child in the room to see, try and talk about."

### What contradicts itself

- **Prototype status.** The original's Segment 5 had a note to record "after the prototype is built", while Segment 11 listed *"the first numeracy prototype"* as **Built**.
  - The strategy marks Lesson 1 as **[PROPOSED]**.
  - The repository confirms nothing has been built (see §B).
  - **Resolution:** the v2 dialogue presents Lesson 1 as a design mock-up in development. A ⟳ SWAP line is provided for use only once the prototype runs.
- **Control-group wording.** The original's *"keep every ADVIS material away from the control schools"* assumes the guideline randomises by school. It doesn't say so consistently:
  - Core RCT section: "random assignment of schools to treatment and control group".
  - Same document: "random assignment of schools and learners to treatment and control".
  - Glossary: "learners are randomly assigned… Teams are told which learners are in the control group and must not deploy to them."
  - **Resolution:** v2 says "a control group", which is true under any of these.

### What judges will look for but the script lacks

The Core qualifying criteria include **Resilient** (learning continues through disruption) and **District-scale deployment** (a credible path to it).
- **Resilient:** v2 points to the home card, but there is no tested mechanism behind it.
- **District scale:** there is no partner, so the honest version is "next to prove: a district partner".

The video cannot fix either gap. Both need real progress before the 15 Mar 2027 submission (see §D).

### What was shortened or removed

- *"We built it in React and Three.js"*: removed. It's jargon for this audience.
- *"thirty or forty children"*: removed, as unverified.
- *"monthly support through the cluster structures the district already has"*: removed, because it depends on an unconfirmed district.
- Every spoken `[TO CONFIRM]` placeholder: removed. Each line either says only what is true today or has a ⟳ SWAP alternative.

---

## B. Claim verification table

| Claim / segment | Strategy status | Repository evidence | Problem | Revision in v2 |
|---|---|---|---|---|
| ADVIS focus / Spatial Mode / contextual labels (Seg 3) | EXISTS | `src/App.tsx`, `SpatialObjectEngine.tsx`, `HologramCore.tsx` present. **I didn't run the app this session.** | Fine as a claim; footage still to capture | Kept |
| Guided lessons with steps, hints, questions; progress saved on device (Seg 3) | EXISTS | `src/learning/LessonSchema.ts` (steps, `hint`, `LessonQuestion`, completion rules); `LessonProgress.ts`; `LessonRunner` lazy-loaded at `App.tsx:32`, shown at `App.tsx:2229` | Exists, but content is for older students. Learner levels go no lower than `MIDDLE_SCHOOL` | Kept, with the "built for older students" qualifier |
| First-grade numeracy lesson / "prototype" (Seg 5, Seg 11) | PROPOSED | `grep` for `FOUNDATIONAL`, `mango`, `numeracy`, `literacy` in `src/` returns **no matches**. Schema has no counter or comparison step type | **Not built.** The original listed it as Built | "Design mock-up — in development"; ⟳ SWAP once built |
| Literacy "Story in pictures" (Seg 6) | PROPOSED | None | None (already labelled as not built) | Kept |
| Offline operation (Seg 9) | UNVERIFIED | `public/advis-learning-sw.js` (v4 shell cache, rechecked on `main` 1 Dec 2026, precaches from `precache-manifest.json` generated by `vite.config.ts:16–33`; `/api/` and media excluded). Registered **only in production builds** (`src/main.tsx:27`). Never tested offline, on any device | Code exists; working offline is unproven. Audio files (`mp3/wav/ogg`) are deliberately **not** cached, so a recorded-audio lesson wouldn't work offline as built | "Has offline caching code, not yet tested"; no airplane-mode footage |
| Shared device, no child logins, pseudonymous class list (Seg 9) | PROPOSED | No roster, profile or class-list code found | Was stated as fact | "Our plan is…" |
| Store only code / skill / result / date (Seg 9) | PROPOSED | `LessonProgress` stores lesson ID, step, answers and a timestamp locally. No per-child records exist | Was stated as fact | "Our plan is…" |
| Camera and mic off for children (Seg 9) | PROPOSED | Hand tracking runs only when `cvEnabled` is set (`App.tsx:387`). Wake word defaults to off unless enabled earlier (`App.tsx:333`, localStorage). The mic is requested when `systemState === 'LISTENING'` (`App.tsx:928–930`). No child mode exists | Both are opt-in today, but nothing enforces "off" in a child session | "Our plan is…" |
| AI not used with children (Seg 9) | PROPOSED | Gemini chat (`api/advis.js`) is reachable from the main UI. Nothing gates it by role | A design commitment, not a feature | "won't be used" (a commitment, not a claim) |
| Teacher tick/cross check (Seg 5) | PROPOSED | No teacher interface exists | Overstated as "the mastery check" | One observation, not mastery; no claim the interface exists |
| Daily 15–20 min teacher-led session (Seg 4) | PROPOSED | — | Was narrated as fact, and as "about fifteen" | "In our proposed model… fifteen-to-twenty-minute" |
| Scripted sessions, training, district support (Seg 7) | PROPOSED / TO CONFIRM | — | Depends on an unconfirmed district | "we plan to"; training designed with the partner |
| Caregiver picture card works without literacy or smartphone (Seg 7) | PROPOSED (assumption 4: test) | — | Untested outcome | "designed for… we need to test" |
| One device per classroom, 30–40 children (Seg 10) | PROPOSED; class size TO CONFIRM | — | Class size unverified; implied XPRIZE prescribes it | Device design kept; class size removed |
| No paid AI in lessons (Seg 10) | PROPOSED | Lessons run without AI calls today; only chat uses Gemini | Design intent | Kept as "we've designed to" |
| Cost ≤ $10 (Seg 4, Seg 10) | LCOP table blank | — | "under" should be "or less"; no figure exists | Wording fixed; no number given |
| New language = new content, not a new app (Seg 10) | PROPOSED | No i18n or localisation layer found | Presented as settled | "our aim is… proving that is part of the work" |
| District deployment / partner | TO CONFIRM | — | None exists | "Next to prove: a district partner" |
| Learning outcomes / mastery (Seg 1, Seg 12) | Not established | — | Implied | Removed from the open and close |
| ASER figures (Seg 2) | **Verified.** Both figures are the Govt-column values for Std III, rural India. ASER 2024 National Findings, printed p. 47 (narrative confirms both figures); ASER 2024 full report, printed p. 19: Table 1 *"Reading level by school type: All India (rural) 2014-2024"* (header *"Std III: % children reading at Std II level"*) and Table 2 *"Arithmetic level by school type: All India (rural) 2014-2024"* (header *"Std III: % children who can do at least subtraction"*) | ASER 2024 National Findings text: Std III **government schools**, reading Std II text **23.4%**; at least subtraction **27.6%** (all-India figure across all schools is 33.7%) | Arithmetic figure was missing | Both government-school figures used, with their population labelled |
| Core technology rule (Seg 4) | "Minimise" | Guideline Core row: "Technology exposure: Minimize". The 1 hr/day cap is Moonshot only | Wording too loose | "minimise how much children interact directly with technology" |
| Randomisation unit (Seg 8) | "control schools" | Guideline wording varies (schools; schools and learners; learners) | School-level allocation assumed | "control group" |

---

## C. Revised script

The full revised script is in **[`pitch-script.md`](pitch-script.md)**: v2 at the time of this section, now **v3** (see §F–§H).

It keeps the 12-segment structure, with times, speaker, CAM/VO, dialogue, visuals and recording notes for every segment.

---

## D. Unresolved facts for Affan and Aadyant

| # | Missing fact | Why it matters | Affects | Handling in v2 |
|---|---|---|---|---|
| 1 | Whether the numeracy prototype gets built before recording | Decides between real footage and a mock-up, and whether it counts as "Built" | Seg 5, Seg 11 | Mock-up version recorded; ⟳ SWAP if built |
| 2 | The target classroom device, and whether a full lesson runs offline on it | Offline and low-cost claims depend on it | Seg 9 | Line says "not yet tested"; ⟳ SWAP once tested |
| 3 | District / implementation partner, and whether the district is eligible (≥ 50% low-performing schools) | The Core track depends on it | Seg 7, Seg 10, Seg 11 | Not named; listed as "next to prove" |
| 4 | Teacher training and support model (depends on 3) | Implementation feasibility | Seg 7 | "designed with the district we partner with" |
| 5 | LCOP figures | The ≤ $10 criterion | Seg 10 | No number given. Don't add one until the strategy's §10 is filled in |
| 6 | Deployment language(s) | Personalisation criterion; literacy content | Seg 6 | "the children's own language" (no language named) |
| 7 | Typical class size in the target district | Shared-device cost per child | Seg 10 | Removed |
| 8 | Team eligibility and legal entity, especially if either of you is under 18 | Whether you can enter at all | Outside the video | Check before 15 Mar 2027 |
| 9 | Designated safeguarding lead, child safeguarding policy, data protection policy | Required with the application | Seg 9 (implicitly) | Video describes only "planned safeguards" |
| 10 | Whether you can record ADVIS footage that contains no third-party branded models or assets you lack rights to | You need IP rights in a public pitch | Seg 3 | Check the models you show |

---

## E. Recording-readiness report

**E1 · Footage you can record now**
- Segments 1, 4, 7, 10, 11 and 12 (on camera).
- The on-camera parts of Segments 2, 3 and 8.
- Seg 2 stat card.
- Seg 3 ADVIS screen recording, from the current app: Core → Spatial Mode → select a part → label.
- Seg 8 four-step diagram.
- Seg 9 "Planned safeguards" card.
- Seg 11 Built / Next card.

**E2 · Footage that needs design work (no code)**
- Seg 5 mock-up or animated storyboard.
- Seg 6 story-card concept frames.
- Seg 7 home-card mock-up.

**E3 · Footage that needs an implemented prototype**
- Seg 5 real screen recording.
- The DemoForge clip (DemoForge captures the real running product).

**E4 · Claims that need code or device testing before any ⟳ SWAP**
- Offline lesson on the target device (airplane mode, cold start, after reboot).
- Load time and frame rate on that device.
- Audio is not cached by the service worker. Fix this before any lesson relies on recorded audio.

**E5 · Facts the team must confirm:** items 1–10 in §D.

**E6 · XPRIZE application requirements outside the video**
- The PDF submission: Team (1 p), Innovation & Learning Model (2 p), Ethics & Safeguarding (2 p), Track Prize Details (10 p), Declaration.
- Child safeguarding policy, data protection policy and a named safeguarding lead.
- Registration and eligibility (individual or legal entity).
- A credible district-scale deployment pathway and adopter/partner status. A signed district partner is not identified as a formal qualifying-submission prerequisite in Guidelines v1.0, but it materially strengthens the deployment case, and working agreements are required once a site is assigned.
- The Core deadline of 15 Mar 2027, 19:00 UTC.

---

## F. Timing report (current: script v3 after the final consistency pass)

Words were counted from the spoken dialogue only. Headings, visuals, recording notes, ⟳ SWAP lines and the speaker labels were excluded.

| Seg | Words | at 130 wpm | at 140 wpm | Allotted (incl. pauses) |
|---|---|---|---|---|
| 1 | 65 | 30 s | 28 s | 0:31 |
| 2 | 122 | 56 s | 52 s | 1:00 (incl. 4 s stat-card hold) |
| 3 | 105 | 48 s | 45 s | 0:49 |
| 4 | 146 | 67 s | 63 s | 1:10 |
| 5 | 214 | 99 s | 92 s | 1:45 (incl. 2 s hold on the leftover mangoes) |
| 6 | 115 | 53 s | 49 s | 0:54 |
| 7 | 85 | 39 s | 36 s | 0:40 |
| 8 | 113 | 52 s | 48 s | 0:56 |
| 9 | 81 | 37 s | 35 s | 0:38 |
| 10 | 83 | 38 s | 36 s | 0:39 |
| 11 | 42 | 19 s | 18 s | 0:20 |
| 12 | 38 | 18 s | 16 s | 0:20 |
| **Total** | **1,209** | **9:18** | **8:38** | **9:43** |

- **Correction:** v2 claimed "about 9:40 / 9:00". Its own figures (1,248 words + ~25 s of pauses) actually gave about 10:01 at 130 wpm, so the audit was right. v3 cuts 82 words. The cuts come from repeated phrasing in Segments 1, 2, 3, 5, 7, 8 and 9. The protected lines are all kept word for word.
- **Pauses:** about 25 s in total: 4 s stat card, 2 s mango hold, about 1 s at each of the 11 cuts, about 8 s of breaths and handovers.
- **DemoForge clip:** narrated over (it sits under Seg 5's first two lines), so it adds 0 s. If the 20 s clip is played silently, the runtime becomes about 10:03 at 130 wpm and 9:23 at 140 wpm, so keep the narration overlay or shorten the pitch before using a silent clip.
- **History:** after the earlier follow-up audit, v3 was 1,166 words (9:24 at 130 wpm, historical). The previous consistency pass added 22 words, bringing it to 1,188: the cost-wording fix in Seg 4, the parallel-strands line in Seg 6, "proposed teacher view" in Seg 8, and the partner wording in Seg 7.
- **1 Dec 2026 audit edits:** these added 21 spoken words, bringing the current script to 1,209 words. Estimated runtime: 9:43 at 130 wpm and 9:03 at 140 wpm, including ~25 s of pauses. Recount after any further script edits.
- **Expected final runtime (after the 1 Dec 2026 audit edits):** about **9:43 at 130 wpm** and about **9:03 at 140 wpm**, including ~25 s of pauses. Recount the spoken words after any further script edits.

---

## G. Follow-up audit (30 Nov 2026): what was verified, and what changed

Each audit finding was checked against the primary sources before acting on it: the full v1.0 guideline text extracted from the official PDF, the ASER 2024 report text, and the repository at its current state. The repository was rechecked on 1 Dec 2026 against `main`, HEAD `edbf6d4`. The `affan-changes` branch and `6acd62a` snapshot no longer exist. Still true on `main`: the service worker (now v4) excludes audio/video from caching; the lesson schema starts at `MIDDLE_SCHOOL` with no first-grade lesson; service-worker registration is production-only and runs after the window `load` event.

| Audit finding | Verified? | Primary-source evidence | Change made |
|---|---|---|---|
| A. Post-qualifying dates presented as firm | **Verified.** | §2: *"All dates are preliminary and subject to change."* §3: deployment windows are *"team-specific… rolling, staggered timelines rather than a single shared calendar."* | Strategy §1: 15 Mar 2027 (registration *and* qualifying submission) is the current published deadline, subject to change; everything after it is marked indicative |
| B. District partner treated as fatal at the qualifying stage | **Verified, with nuance.** | §3: *"XPRIZE provides access to eligible schools… through regional partners"*; *"Once a site is assigned, teams are responsible for the working agreements."* But Framework 1A asks for a *"named customer/adopter"* and whether partnerships are *"secured, or aspirational"* | Risk 1 is now "High, not fatal" at qualifying, and essential at deployment. Strategy §1b explains why |
| C. Literacy underdeveloped | **Verified.** | Appendix B lists 19 literacy items; v2 used 2 | Strategy §5: a two-strand progression (A1–A5 oral language and comprehension; B1–B3 sound–symbol and word reading), each stage tied to quoted competencies and an observation; out-of-scope items stated; Strand B gated on language. Script Seg 6 adds one sentence on the sequence |
| D. Mastery measurement not rigorous | **Verified.** | XPRIZE mastery: *"fluent, independent, consistent application"* | New strategy §5b: definitions, a working rule (3 independent successes, 3 days, 3 different items, within 2 weeks), transfer, fluency, reteaching trigger, workload, and how classroom data relates to the RCT. Rule marked UNVERIFIED pending pilot validation. Storyboard "Mastery check" renamed "Individual observation" |
| E. "works without internet" on the Seg 9 card | **Verified.** | `public/advis-learning-sw.js` excludes `mp3/wav/ogg` and video; registered only in production (`src/main.tsx:27`); never tested offline | Card now reads "offline lessons: not yet tested"; strategy §9 adds the code evidence |
| F1. "six-year-old" | **Verified.** | Core targets first-grade learners | Seg 3 now says "a first-grade child". "About age seven" remains only in the quoted XPRIZE mastery definition (Seg 2), which is the guideline's own wording |
| F2. Runtime | **Verified.** | See §F | Cut to 1,166 words; timestamps recomputed |
| G. Deployment Package coverage | **Verified.** | Appendix C: Framework 1 (1A, 1B Core only, 1C TEA) and Framework 2 (7 criteria, "Version A" at qualification) | Strategy §1b lists them; roadmap item 1 includes drafting them |
| H. Fee / waiver | **Verified.** | §5.3: Core $700, *"waived for teams headquartered in India"*; headquarters = country of registered legal entity, or primary residence for an Individual | Strategy §1b |
| H. Eligibility / minors | **Partly verified.** | §5: Individual only *"assuming that the individual is the only member of the Team"*; otherwise a registered Legal Entity. **Nothing on minimum age** | A two-person team needs a legal entity (stated). Minors remain **[TO CONFIRM]** with XPRIZE / the Competitor Agreement |
| H. Safeguarding documents and escalation | **Verified.** | §4: policy, data protection policy and safeguarding lead *with the application*; risk assessment, escalation procedures and code of conduct *before any physical testing*; background checks; Safety and Ethics Committee clearance | Strategy §1b, risks 7, roadmap |
| H. IP / licensing | **Verified (requirement); audit not done.** | §5: team must own or license all third-party technologies and resources | Strategy §1b, risk 11, open decision 6. **No licence audit performed** |
| H. Device requirements / infrastructure cost | **Not verifiable from sources.** | The guidelines set no device spec | Remains [TO CONFIRM]: open decision 5, cost model blank |

**External research.** The strategy now names GEEAP "Smart Buys", which the guideline itself cites as the Framework 1A benchmark, and Teaching at the Right Level as a possible grouping model. **I have not read either source in full in this session.** Both are marked [TO CONFIRM citations], and no effect size is claimed. The literacy ordering rationale (oral language alongside decoding) is likewise flagged as needing a specific citation.

**Still unresolved:** everything in §D, plus the two additions below.
- **11.** Minimum-age / minors rule for team members. Affects the team page and eligibility, not the video.
- **12.** Specific research citations for the theory-of-change assumptions and the literacy ordering. Affects strategy §4 and §5, and Appendix A Section 2.

---

## H. Final consistency pass (30 Nov 2026)

### H1. Inconsistencies found and fixed

| # | Issue | Where | Fix |
|---|---|---|---|
| 1 | 15 Mar 2027 described as a "firm" date | Strategy §1; review §G | Now "current published deadline, subject to change" |
| 2 | Wrong section reference: retelling checklist and observation rules pointed to "§7b", which doesn't exist | Strategy §7 Lesson 2; §8 | Now §5 (checklist) and §5b (rules) |
| 3 | Review didn't name the current script version | Review header, §C, §F | v3 named as current; v1/v2 history kept |
| 4 | "our district partner" implied a confirmed partner | Script Seg 7; strategy §8 | Now "the district we eventually work with"; strategy support options marked PROPOSED / TO CONFIRM |
| 5 | Seg 8 implied the teacher reteaching view exists | Script Seg 8 | Now "We're planning a simple teacher view" |
| 6 | Seg 6 described literacy as one sequence (listening, then stories, then sounds) | Script Seg 6 | Now two strands running side by side, with Strand B gated on the language (matches strategy §5) |
| 7 | Cost wording: "ten dollars or less" vs guideline headline "less than $10" | Script Seg 4, Seg 11 card; strategy §1, §10 | Ambiguity flagged in strategy §1. The script says "about ten dollars… designing to stay comfortably below it" and "comfortably under ten dollars"; the LCOP target is now "comfortably below $10" |
| 8 | Theory of change still said "mastery check per child" | Strategy §4 | Now "individual observations (§5b)" |
| 9 | Review §G claimed "no contradictions remain" before this pass | Review §G | Claim removed; replaced by this section |

### H2. Additions (strategy only)
- **§5b.1, workload feasibility of the provisional rule.** Worked as an inequality, 3·N·c ≤ k·S, with no class size invented. It reconciles k = 5–8 (numeracy) with k = 3–4 (literacy retelling) and shows that the rule fits only small classes or one competency at a time unless the design changes. It lists five things to test before adopting the rule.
- **§10a, hardware options:**
  - A: teacher phone (BYOD) + supplied display;
  - B: supplied shared tablet;
  - C: existing school equipment.
  Computing and display are separated, and capex vs opex is shown. No option is chosen.
- **§10b, LCOP assumptions:** cost basis year and currency, scale and active learners, amortisation, utilisation, connectivity, power, support, training, cards, formative data collection, RCT costs (TO CONFIRM), and an internal margin target.
- **§10c**, mapping each assumption to its Framework 1 / Framework 2 / Core criterion.
- **§12b, application preparation:** request the full Foundational Skills Framework (v1.0: *"For access to the full Foundational Skills Framework, please email acceleratelearning@xprize.org"*); co-design research plan; accessibility and inclusion; TRL / readiness documentation; assumption-to-criterion map. The roadmap is renumbered §12c.

### H3. Cross-file check results

| Check | Result |
|---|---|
| Implementation status of each feature identical across files | **Pass.** Lesson 1 PROPOSED / mock-up; Lesson 2 concept; teacher view PROPOSED; offline UNVERIFIED; child-session safeguards PROPOSED; AI not used with children = commitment. No file marks any of these as existing |
| Script claims match strategy | **Pass**, with one deliberate simplification: the script doesn't speak the 3 / 3 / 3 / 2-week rule because it is provisional and, per §5b.1, unproven as workable |
| Every referenced section exists | **Pass** after fixes (§1b, §4, §5, §5b, §5b.1, §6, §7, §8, §9, §10, §10a–c, §12b, §12c exist). Review §A–§E cite segments of earlier versions on purpose |
| Dates qualified | **Pass.** Only 15 Mar 2027 is stated as a deadline, labelled "current published, subject to change" |
| Cost wording consistent | **Pass.** The script's "comfortably below $10" is conservative and consistent with both formulations. Strategy §1 identifies §2 as "less than $10" and §3.1, the phase table and the LCOP template as "≤$10"; the difference matters only at exactly $10 |
| Literacy progression and mastery explanation agree | **Pass.** Script Seg 6 now matches the two strands; Seg 5 and Seg 8 match §5b's distinction between observation and mastery |
| Version references accurate | **Pass.** Script header v3; review names v3 as current |

### H4. Known remaining inconsistencies (not hidden)
1. **Mastery rule vs workload.** §5b keeps the 3 / 3 / 3 / 2-week rule, but §5b.1 shows it may not fit real classes. This is a genuine open design question, not a wording fix. It can only be resolved with real class sizes and timed observations.
2. **"Will be prototyped" heading** (strategy §7, Lesson 1) states intent, while the script presents the lesson as a mock-up. They're consistent today, but it becomes stale if the prototype plan changes.
3. **Review §B's "Revision in v2" column** reflects v2 wording. Some v2 phrases were refined again in v3 (e.g. cost wording). The current wording is in the script; §B is kept as history.

### H5. Could not verify
- Whether teams bear any baseline/endline/RCT cost (guideline: IDinsight runs the RCT; team cost not stated).
- Minimum age / minors as team members.
- Whether XPRIZE would accept an LCOP of exactly $10 despite the stricter §2 wording ("less than $10"). Not a blocker if ADVIS stays comfortably below $10.
- Research citations (GEEAP Smart Buys, Teaching at the Right Level, literacy ordering): named, not read.
- Device availability, class sizes and school days in any target district.
- Licence status of ADVIS assets.

---

## I. Re-audit log (1 Dec 2026)

- **Audited commit:** `20756628a7b60a8d2c73f51c8f8e2946696ede11` on branch `pitch-audit`.
- **ASER citation verified** against the official PDFs: National Findings printed p. 47; full report printed p. 19, Tables 1 and 2 (titles and headers in §B). Both figures are Govt-column values for Std III, rural India.
- **Cost wording:** Guidelines v1.0 is genuinely inconsistent. §2 (p.6) says "less than $10 per child per year"; §3.1 (p.12), the Judging Criteria by Phase table (p.15) and Appendix C Framework 1C (p.36) say "≤$10". Strategy §1 now quotes both; the script says "under ten dollars" and "comfortably below it".
- **Script timecodes:** segment headings were still on the old schedule while the running order had been re-timed. Both now follow the running-order table (total about 9:42; about 9:43 at 130 wpm by word count, within rounding).
- **Word counts:** the timing table summed to 1,210 against a 1,209 total. Segment counts are now 65, 122, 105, 146, 214, 115, 85, 113, 81, 83, 42, 38 (total 1,209), counted as spoken dialogue excluding speaker labels, headings, visuals and SWAP lines.
- **Stale source snapshot:** `affan-changes` / `6acd62a` no longer exist. The [EXISTS] label and offline row in strategy §6 now cite `main`, HEAD `edbf6d4`.
