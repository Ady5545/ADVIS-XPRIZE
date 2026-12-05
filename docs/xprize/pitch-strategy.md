# ADVIS × XPRIZE Accelerate Learning — Pitch Strategy

**Status:** Working draft for the team (Affan, Aadyant). Not a competition submission.
**Prepared:** 30 November 2026
**Track / region (working assumption):** Core Track — Design for Scale, India
**Content language (prototype):** English placeholder, structured for later localisation

**Labels used in this document**

| Label | Meaning |
|---|---|
| **[EXISTS]** | Present in the ADVIS codebase (`main`, HEAD `edbf6d4`, rechecked 1 Dec 2026; see §13) |
| **[PROPOSED]** | Our design proposal; not built |
| **[TO CONFIRM]** | A fact only the team can supply; never fill in by guessing |
| **[UNVERIFIED]** | Claimed in code/commits/docs but not yet tested by us |

---

## 1. What the competition is asking (Core Track, from Guidelines v1.0, 10 Nov 2026)

| Item | Requirement |
|---|---|
| Outcome | ≥ 25 percentage-point gain in foundational literacy **and** numeracy mastery across first-grade learners |
| Scale | School-district scale, sized to show nationwide potential |
| Eligible district | ≥ 50% of schools low-performing or at-risk |
| Cost | Core Track cost wording differs across Guidelines v1.0. §2 (p.6) says *"less than $10 per child per year"*; §3.1 (p.12), the Judging Criteria by Phase table (p.15) and Appendix C Framework 1C (p.36) use *"≤$10"* / *"≤$10/child/year"*. This is a strict-versus-inclusive difference at exactly $10, reported as Levelized Cost of Product (LCOP). ADVIS targets a figure comfortably **below** $10, which satisfies both formulations. No clarification from XPRIZE is needed unless the final LCOP is exactly $10. |
| Technology exposure | Minimise direct learner interaction with technology |
| Ecosystem | Integrate formal and informal learning across school, home and community |
| Evaluation | In-situ RCT run by IDinsight (baseline, randomisation, IRB, endline) |
| Mastery | Fluent, independent, consistent application of a skill, by roughly age 7. This means skill mastery, not passing a grade |
| Submission | PDF: Team (1 p), Innovation & Learning Model (2 p), Ethics & Safeguarding (2 p), Track Prize Details (10 p), Declaration |
| Must accompany application | A child safeguarding policy, a data protection policy, a named designated safeguarding lead |

**Core qualifying-round judging criteria (no weights published):**
Community-specific / child-ecosystem centred · Personalised / learner-centred · Resilient · District-scale deployment · Effective (potential to drive FLN mastery) · Sustainably scalable · Equitable cost (credible path to ≤ $10).

**Dates.** The guideline says: *"All dates are preliminary and subject to change"* (v1.0, §2).

| Date | Status |
|---|---|
| 11 Dec 2026: public comment on the guidelines closes | Stated in v1.0 |
| **15 Mar 2027, 19:00 UTC: Core registration *and* qualifying submission deadline** | Stated in v1.0 (body text and fee table). **Current published deadline, subject to change.** We plan around it, but must recheck the latest guideline version and the competition page before submitting. |
| Apr 2027 qualifying judging; Jun 2027 India deployment start; Oct 2028 deployment-window deadline; Nov–Dec 2028 final testing; Jan 2029 winners | **Indicative only.** Taken from the v1.0 timeline graphic. The text says *"Deployment windows are team-specific, triggered upon Qualification for Deployment, so teams move through the journey on rolling, staggered timelines rather than a single shared calendar."* Do not quote these as our deadlines. |

> Facts in §1 and §1b were checked against the v1.0 PDF text (10 Nov 2026). Before submitting, recheck against the latest version on the competition page.

## 1b. What the application actually requires **[verified against v1.0 text]**

**Registration and eligibility (§5)**
- **Fee:** Core registration fee is **$700, waived for teams headquartered in India**. Headquarters means the country of the registered legal entity (or, for an Individual, primary legal residence). Late registration costs $2,000 and is not guaranteed.
- **Eligible entity:** an Eligible Entity is either a single **Individual** (*"assuming that the individual is the only member of the Team"*) or a registered **Legal Entity** in good standing.
  - **A two-person team (Affan + Aadyant) therefore needs a registered legal entity.** Examples: a school, a society/trust/NGO, or a company.
  - The guideline says nothing about minimum age or minors as team members. **[TO CONFIRM with XPRIZE and in the Competitor Agreement]**
- **Before submitting:** appoint a Team Leader and a Team Administrative Point of Contact on the Prize Operations Platform (POP), sign the Competitor Agreement, and register.
- **Intellectual property:** the team must own, or hold licence rights to, all technologies and third-party resources in the entry. This covers every 3D model, texture, font, sound, library and dataset ADVIS shows or ships. **[TO CONFIRM: licence audit not done]**

**Qualifying submission**
- Appendix A sections:
  1. Team (1 p)
  2. Innovation & Learning Model (2 p)
  3. Ethics, Data Protection & Child Safeguarding (2 p)
  4. Track Prize Details (10 p)
  5. Declaration
- Teams also submit the two-part **Deployment Package** (Appendix C):
  - **Framework 1:**
    - **1A** Business + Deployment Model: who adopts and pays, procurement route, named adopter, partner map, revenue and sustainability, and the role of humans. It is benchmarked against GEEAP "Smart Buys". Hardware-alone counts as a *bad buy*; structured pedagogy and targeted instruction count as *great buys*.
    - **1B** Scaling Plan (Core only).
    - **1C** Cost Model (techno-economic analysis, TEA).
  - **Framework 2**, Product & Deployment Specs, has seven criteria: community context and responsive design; learning-outcomes alignment; user-focused design; augmenting real-world learning, not replacing it; personalisation (language and representation); progress tracking and analysis; deployment model (offline, low bandwidth, power, support). At qualification, teams give *"Version A — plan / design intent"*, not field evidence.

**Safeguarding (§4)**
- **With the application:** a safeguarding policy, a data protection policy, and a designated safeguarding lead.
- **Before any physical testing or deployment:**
  - documented protocols, including a risk assessment of the testing environment, incident escalation procedures, and a code of conduct for field staff and partners;
  - background checks or local vetting for anyone interacting with children;
  - clearance by the independent Safety and Ethics Committee.
- XPRIZE will publish its own code of conduct and incident and appeals procedures *"no later than two weeks before testing"*.

**District / sites (§3, Core)**
- *"XPRIZE provides access to eligible schools and learners and facilitates connections with district schools through regional partners."*
- *"Once a site is assigned, teams are responsible for the working agreements needed to deploy… including school-administration approval."* IDinsight holds the IRB.
- **Consequence:** a signed district partner is **not** a stated precondition for the qualifying submission. However, Framework 1A asks for a *"named customer/adopter"* and whether partnerships are *"load-bearing and secured, or aspirational"*. The Core qualifying criterion "District-Scale Deployment" asks for a *credible pathway*. So a partner materially strengthens qualification, and is essential by deployment.

---

## 2. The problem, in evidence

- **Reading:** ASER 2024 (rural), Std III children in **government schools**: **23.4%** could at least read a Std II-level text. This is the highest figure in the comparable 2014–2024 series, but roughly three in four still could not. (Source: ASER 2024 National Findings, printed p. 47, which confirms both figures in its narrative; ASER 2024 full report, printed p. 19, Table 1 *"Reading level by school type: All India (rural) 2014-2024"*, header *"Std III: % children reading at Std II level"*, and Table 2 *"Arithmetic level by school type: All India (rural) 2014-2024"*, header *"Std III: % children who can do at least subtraction"*. Both figures are the **Govt** column values for rural India, not the all-school totals.)
- **Arithmetic:** same population: **27.6%** could at least do a numerical subtraction problem. The all-India figure across all school types is 33.7%.
- **Why this matters for us:** children progress through grades without mastering the skills. XPRIZE rewards measured mastery, not attendance, app usage or engagement.

---

## 3. Recommended positioning

> **ADVIS turns a single classroom screen into a shared, visual learning space. A teacher uses it to make numbers and stories something children can see, move and talk about. Short home activities with caregivers continue the same skills, and every activity maps to a named XPRIZE foundational skill.**

Why this framing works for Core:

1. **Minimal direct tech exposure.** The child interacts with the teacher and classmates; the screen is a shared visual aid, not a personal tablet.
2. **Cost.** One device per classroom, not per child. This is our leading cost-control hypothesis. Its feasibility must be demonstrated through the LCOP model (§10) and a target-school hardware assessment (§10a).
3. **Teachers stay central.** XPRIZE explicitly warns against delivery models that remove adult support.
4. **Added value over ordinary teaching.** ADVIS is not intended to replace physical objects or teacher explanation. Its proposed added value is to make relationships (one-to-one matching, quantity comparison, story sequence) visible to the whole class at the same time. We will test whether this representation improves understanding beyond the teacher's usual instruction and physical manipulatives (see §12c, pilot). We do not claim the screen itself improves learning until evidence supports it.
5. **ADVIS's real strength.** ADVIS's strength is making an object the focus of attention and explaining it in context. That applies directly to counters, number lines, shapes and story sequences.

What we will **not** pitch:
- holograms or 3D as the intervention;
- AI tutoring that hasn't been tested;
- child-alone screen time;
- offline or low-cost claims before measurement.

---

## 4. Theory of Change (one page)

```
INPUTS                 ACTIVITIES                     OUTPUTS                     OUTCOMES                       IMPACT
─────────────────      ───────────────────────────    ────────────────────────    ───────────────────────────    ─────────────────────
One shared device      Daily 15–20 min teacher-led    Children practise one       Children apply the skill       ≥ 25 pp gain in
per classroom          ADVIS session on one named     named skill every day       fluently, independently and    FLN mastery across
                       skill (see §5)                 with visual + oral support  consistently (XPRIZE mastery)  first-grade learners
Proposed ADVIS lesson                                                                                            in the district
packs (goal: offline;  Teacher records individual     Teacher sees which          Teacher regroups / reteaches
language TBC)          observations (§5b)             children need reteaching    based on evidence, not pace

Teacher training       Caregiver home activity        Practice continues at       Learning continues through
+ facilitator prompts  (no smartphone required:       home and in community       absence and disruption
                       printed card / voice prompt)                               ("Resilient" criterion)
```

**Key assumptions (each must be tested):**
1. Teachers will run a short daily session if it is scripted and takes no prep. **[test in pilot]**
2. A shared visual of quantities and story sequences improves understanding compared with chalk-only instruction. **[UNVERIFIED for this product. Supporting external evidence: the guideline's own Framework 1A anchor, GEEAP "Smart Buys", rates structured pedagogy and targeted instruction as great buys and hardware-alone as a bad buy. Specific manipulatives/representation literature is TO CONFIRM.]**
3. Teachers can record individual observations for a class in a few minutes per session, rotating through children over the week. **[test]**
4. Caregivers with low literacy can run a home activity from a picture card or voice prompt. **[test]**
5. One classroom device plus power is available or affordable in the target district. **[TO CONFIRM]**

---

## 5. Activity → Appendix B competency map

Competency names are quoted from Appendix B (Foundational Skills Framework). Appendix B gives no codes, so we cite the exact text.

### Numeracy (prototype focus)

| Proposed ADVIS activity | Appendix B competency | Status |
|---|---|---|
| **Count & compare counters:** two groups of objects; class counts aloud; children predict which has more; ADVIS shows one-to-one matching | *Count, read, and write whole numbers*; *Compare and order whole numbers* | **[PROPOSED — prototype lesson 1]** |
| Number line hops forwards/backwards | *Skip count forwards or backwards* | [PROPOSED] |
| Bundle ten sticks into a group of ten | *Use place-value concepts* | [PROPOSED] |
| Join and separate groups | *Add and subtract whole numbers + Demonstrate fluency with basic addition and subtraction facts* | [PROPOSED] |
| Split a group into two equal halves | *Find the double or half of a set of objects* | [PROPOSED] |
| Rotate and flip shapes; build a shape from smaller shapes | *Recognize two-dimensional shapes that have been rotated or reflected*; *Compose larger two-dimensional shapes from smaller shapes…* | [PROPOSED] — closest fit to existing 3D interaction |
| "Put the mango left of the basket" | *Use positional terms, including left and right…* | [PROPOSED] |
| Extend a bead pattern | *Copy, recognize, describe, or extend repeating patterns…* | [PROPOSED] |

### Literacy progression **[PROPOSED; nothing built]**

Literacy runs as **two strands at the same time**, because they depend on different things.

- **Strand A, oral language and listening comprehension.** The teacher reads aloud. This strand can start before children decode anything, and it builds the vocabulary and comprehension they will later need for reading.
- **Strand B, sound–symbol and word reading.** Children learn to say the sounds of written symbols and to read words. This strand depends entirely on the deployment language and script, so it waits until that language is confirmed **[TO CONFIRM language]**.

In both strands, the teacher's own voice is the voice for listening tasks. This keeps lessons usable offline without recorded audio (see §9).

| Stage | Proposed activity | Appendix B competency (quoted) | Builds on | How it's observed |
|---|---|---|---|---|
| **A1 Words & instructions** | "Show me": teacher names an object or action; children point or act it out. One picture is in focus on screen | *Understand the meaning of grade-level spoken or signed words*; *Follow spoken or signed instructions* | — | Child carries out a 2-step instruction they haven't practised (e.g. "touch the red card, then clap") |
| **A2 Listen & find** | Teacher reads a short story; picture cards appear; class answers who / what / where | *Retrieve explicit information from grade-level continuous texts read to or signed for the learner* | A1 | Child answers a literal question about a **new** story |
| **A3 Word meaning in a story** | A highlighted picture prompts "What does *heavy* mean? Show me" | *Identify the meaning of common words in grade-level continuous texts read to or signed for the learner* | A1–A2 | Child explains or shows the meaning of a word from a new story |
| **A4 Think beyond the words** | "Why was the girl smiling?" The answer isn't stated, only shown | *Retrieve implicit information…*; *Make simple inferences based on explicit information in grade-level continuous texts read to or signed for the learner* | A2–A3 | Child gives a reason that is supported by the story |
| **A5 Story in pictures** (Lesson 2, §7) | Shuffle the cards, rebuild the order, retell to a partner | *Retell a short presentation or story in their own words using sequenced visual aids* | A2–A4 | Retells beginning, middle and end in order, in their own words (checklist below) |
| **B1 Sounds to symbols** | One symbol in focus; teacher models its sound; class repeats; picture word linked | *Sound out or sign grade-level symbols, if the curriculum introduces new symbols at this grade-level* | A1 | Says the sound for symbols shown in a new order |
| **B2 Read words** | Build and read common words from known symbols | *Say or sign common, isolated grade-level words*; *Recognize the meaning of common grade-level words* | B1 | Reads words they haven't practised that use known symbols, and shows their meaning |
| **B3 Read a short text** | Read a 2–3 sentence decodable text together, then alone | *Accurately say or sign a grade-level continuous text*; *Retrieve a single piece of explicit information from a grade-level text by direct- or close-word matching* | B2, A2 | Reads a new short text and answers one literal question |

**Not in first-grade scope for the prototype:** the Appendix B writing items (*"Writing short, simple descriptions"*, *"Writing cohesive paragraphs…"*) and the more advanced reading items (main idea not stated, idioms and figurative expressions). The guideline says Appendix B skills are "broadly attainable during first grade and by grade two". Which of these items the IDinsight assessment emphasises is **[TO CONFIRM]**.

**Why this order:** oral language and listening comprehension are developed alongside decoding and do not wait for it. Decoding then turns heard language into read language. That rationale is widely used in early-literacy frameworks, but the specific citation to use is **[TO CONFIRM]**. The script of the local language changes B1–B3 a great deal, for example for Hindi's Devanagari *aksharas*, so Strand B content must be designed with native-speaker educators.

**Retelling checklist (A5):** the child names the main character; recounts at least three events in the correct order; uses their own words rather than repeating the teacher's; gives an ending.

---

## 5b. Mastery measurement framework **[PROPOSED]**

XPRIZE defines mastery as *"fluent, independent, consistent application of a skill"*. A single tick does not meet that definition. Here is how classroom evidence builds toward it.

| Term | Meaning in ADVIS | Counts toward mastery? |
|---|---|---|
| **Exposure** | Child was present for the lesson | No |
| **Practice** | Child took part in class or group practice | No |
| **Correct with help** | Child answered correctly with a hint, a peer, or the screen showing the answer | No |
| **Independent observation** | Child, alone with the teacher, with the screen off or showing only the question, answers a task they haven't practised | Yes: one data point |
| **Classroom mastery** (our working rule) | **3 independent successes, on 3 different days, using 3 different items** (new objects, quantities or story), with the most recent observation no more than 2 weeks ago | Yes, as a formative judgement. **This is not the XPRIZE outcome measure.** |

- **Transfer, not memorisation:** every independent observation uses a new item. For example: mangoes in practice, sticks or stones in the check, different quantities, a new story. A child who can only answer the practised example has not shown the skill.
- **Fluency:** where a skill has a speed element (reading words, number facts), the observation also notes whether the answer came without long hesitation. Thresholds are **[TO CONFIRM with educators and the assessment framework]**.
- **Consistency over time:** "3 days, 3 items, within 2 weeks" is a starting rule chosen for being simple and checkable. It **must be validated** against IDinsight's assessment results during the pilot. **[UNVERIFIED]**
- **Who needs reteaching:** any child with 2 consecutive unsuccessful independent observations on a skill, or with no observation in 2 weeks. The teacher regroups those children for a targeted small-group session; Teaching-at-the-Right-Level-style grouping is one model to consider. **[TO CONFIRM: citation and fit]** The teacher always makes the final decision.
- **Workload:** the teacher observes about 5–8 children per session, rotating through the class over the week, not everyone daily. **[test]**
- **Relation to the RCT:**
  - Classroom observations are **formative**. They help the teacher teach, and they form the "product-captured progress" that Framework 2 (criterion 6) asks for.
  - The **independent RCT run by IDinsight is the only measure of the 25 percentage-point outcome**. We never report our own classroom data as the learning gain.
  - In the pilot, we will compare classroom mastery judgements with IDinsight-style assessments, to check whether our rule predicts real mastery.

### 5b.1 Is the provisional rule workable? (feasibility check, no class size assumed)

The **3 / 3 / 3 / 2-week rule stays provisional.** This check shows the conditions under which it fits into real teacher time.

**Variables:**
- **N** = children in the class **[TO CONFIRM from the target district]**
- **c** = competencies being tracked at the same time
- **S** = sessions in a 2-week window **[TO CONFIRM: school days and timetable]**
- **k** = independent observations a teacher can make in one session

**Observation rates in this document:**
- Numeracy checks are quick (one comparison), so the planned rate is **k ≈ 5–8** per session.
- The literacy retelling check takes longer (the child retells a whole story against a 4-point checklist), so the planned rate is **k ≈ 3–4**.

These figures are planning estimates, not measurements. **[test]**

**Minimum demand.** Even if every child succeeds first time, each child needs 3 successful observations per competency, so the window needs **3 × N × c** observations. Failures and re-checks only add to this.

**Capacity.** The window allows **k × S** observations.

**Feasible only if 3 × N × c ≤ k × S.** For example, with one session per school day, S = 10 in two weeks (an assumption):

| Tracking | k | Capacity (k × S) | Largest class that fits (N ≤ k·S / 3c), best case |
|---|---|---|---|
| 1 numeracy competency | 5–8 | 50–80 | 16–26 children |
| 1 literacy retelling competency | 3–4 | 30–40 | 10–13 children |
| 1 numeracy + 1 literacy competency, observed in separate sessions | split capacity | — | Roughly half of each row above |

**What this means:**
- As currently written, the rule only fits small classes, or a single competency at a time.
- For larger classes, at least one of these must change, and each needs testing rather than assuming:
  - lengthen the window;
  - observe on a staggered cycle (each child checked once a week across rotating competencies);
  - use short group-format checks for some competencies, keeping individual checks for borderline children;
  - involve a second adult (assistant teacher, community volunteer).
- **Observation time also eats instruction time.** With 5–8 one-minute checks, a 15–20-minute session may lose a third to half of its teaching time. That must be measured. **[test]**

**Before adopting the rule, test:**
1. real time per observation for each competency type;
2. real class sizes and school days in the target district;
3. how many competencies a teacher can track at once without errors;
4. whether teacher judgements agree with an independent assessor on the same children;
5. whether the rule predicts IDinsight-style mastery results.

---

## 6. What exists, what to adapt, what to build

| Area | Exists in ADVIS | Adapt | Build from scratch |
|---|---|---|---|
| Lesson structure | Typed schema, steps, hints, questions, completion rules (`src/learning/LessonSchema.ts`) **[EXISTS]** | Add a foundational learner level, numeracy/literacy domains and a counter-comparison step type | — |
| Lesson runner | `LessonRunner.tsx`, lazy-loaded in `App.tsx` **[EXISTS]** | Large, simple, teacher-facing layout for a shared screen | — |
| Progress | Versioned local progress (`LessonProgress.ts`) **[EXISTS]** | Per-class roster with pseudonymous IDs | Teacher mastery-check entry |
| Visual focus | Spatial Mode, object focus, contextual labels **[EXISTS]** | Reuse the focus / contextual-label pattern for counters and shapes | Counter, number-line and story-card objects |
| Offline | Service worker v4 precaching of the app shell and static assets (`public/advis-learning-sw.js`, `main` HEAD `edbf6d4`); audio and video are excluded from caching; registered in production builds only, after the window `load` event **[UNVERIFIED]** | Lesson packs and audio in the precache | Sync of teacher records when online |
| Voice / gesture | Web Speech wake word, MediaPipe hands **[EXISTS]** | Off by default for children | — |
| AI assistant | Gemini-backed `/api/advis` with context sanitisation **[EXISTS]** | Teacher-only, optional; never needed for a lesson | Content safety review |
| Teacher tools | — | — | Session script, class mastery view **[PROPOSED]** |
| Home / community | — | — | Printable caregiver cards; possibly voice / IVR prompts **[PROPOSED]** |
| Localisation | — | — | Hindi (or district language) content and voice **[TO CONFIRM language]** |
| Safeguarding / privacy | General API sanitisation only | — | Policies, consent flow, data minimisation, safeguarding lead **[REQUIRED with application]** |
| Low-end device performance | Code splitting, lazy chunks **[EXISTS]** | — | Measured load and frame rate on target hardware **[TO TEST]** |

---

## 7. Storyboards

### Lesson 1 — "Which group has more?" (numeracy, will be prototyped)

| Beat | Screen | Teacher | Children | Competency evidence |
|---|---|---|---|---|
| 1. Warm-up | 5 mangoes appear one at a time | "Count with me" | Count aloud 1–5 | Counting |
| 2. Two groups | Group A: 4 mangoes; group B: 6 mangoes, scattered | "Which basket has more? Show me with your hands" | Predict (hands up for A or B) | Comparing |
| 3. Reveal | Counters line up in pairs (one-to-one matching); B's extras glow | "Look, two are left over. So which has more?" | Explain: "B has more, two more" | Comparing, with a reason |
| 4. Numeral link | Numerals 4 and 6 appear under the groups | "Which number is bigger?" | Read the numerals | Read whole numbers |
| 5. Practice | 3 new pairs; groups arranged to break the "spread out looks bigger" misconception | Calls on different children | Answer | Practice |
| 6. Individual observation | Off-screen: teacher shows two groups of objects (new items, new quantities) to individual children | Records ✓ / ✗ for each child observed | Answer independently | One observation toward mastery (see §5b), not mastery itself |
| 7. Home card | Printable card: "Ask your child: which pile has more?" | Sends the card home | — | School → home link |

**Misconception handled:** some children may judge "more" by how much space a group takes up **[hypothesis: add a developmental-maths citation, or test in the pilot]**. Beat 5 deliberately spreads out the smaller group so the teacher can check for and address that misconception.

### Lesson 2 — "Story in pictures" (literacy, storyboard only)

| Beat | Screen | Teacher | Children | Competency evidence |
|---|---|---|---|---|
| 1. Listen | 4 picture cards from a short local story, shown one at a time | Reads the story aloud (no recorded audio needed) | Listen | Listening comprehension |
| 2. Ask | One card highlighted | "Who went to the market?" | Answer | Retrieve explicit information |
| 3. Shuffle | Cards are scrambled | "Help me fix the story" | Children direct the order | Sequencing |
| 4. Retell | Cards in order, with a gentle highlight moving across them | "Tell your partner the story" | Pair retelling | Retell using sequenced visual aids |
| 5. Individual observation | — | Listens to 3–4 children, records ✓ / ✗ against the retelling checklist (§5) | Retell independently | One observation toward mastery |

---

## 8. Teacher and caregiver deployment model **[PROPOSED]**

- **Classroom:** one device per classroom. The arrangement is **undecided** (see §10a). The leading options are a teacher-owned phone with a supplied classroom display, or a supplied shared tablet. **[TO CONFIRM device]** The 15–20 minute daily session sits inside the existing FLN period, aligned with NIPUN Bharat goals **[TO CONFIRM curriculum alignment]**.
- **Teacher support:** a scripted session ("say this, show this, ask this"). Training and ongoing support are to be designed with whichever district or partner we work with. Candidate options include a 1-day training plus monthly refresher, and peer support through existing CRP/BRP cluster structures. **[PROPOSED; TO CONFIRM with partner]**
- **Mastery data:** the teacher records individual observations (✓ / ✗) against the rules in §5b. A proposed class view would show who needs reteaching. There is no automatic progression without the teacher's decision. **[PROPOSED; no teacher interface exists]**
- **Home and community:** printable picture cards with one activity each, written for low-literacy caregivers. Optionally, a weekly voice message or IVR prompt in the local language **[PROPOSED; cost TBD]**.
- **Human oversight:** the AI assistant is not used with children. Any AI-generated content is reviewed by a person before it enters a lesson pack.

---

## 9. Offline, shared-device and privacy plan

| Concern | Plan | Status |
|---|---|---|
| No connectivity | Goal: lessons, images and audio available offline | **[UNVERIFIED]** Code evidence: `public/advis-learning-sw.js` precaches the shell and static assets, but **excludes audio (`mp3/wav/ogg`) and video**, and registers only in production builds (`src/main.tsx:27`). No complete lesson has been tested offline on any device. |
| Shared device | Teacher profile only; children are not logged in; class roster uses pseudonymous IDs (e.g. "Child 14") | [PROPOSED] |
| Power | Device runs a full school day on battery; teacher charges overnight | [TO TEST] |
| Data minimisation | Store only: pseudonymous ID, skill, ✓ / ✗, date. No names, photos, audio or video of children | [PROPOSED] |
| Camera and microphone | Off and not requested in child sessions | [PROPOSED] — existing features stay opt-in |
| Storage and sync | Encrypted on device; synced to a district-controlled store; retention and deletion schedule agreed with the district | [PROPOSED] |
| Consent | Parent/guardian consent and child assent processes per IDinsight and IRB requirements | [TO CONFIRM with testing partner] |
| Control group | Never deploy to the control group; follow IDinsight's assignment. Guideline wording varies between schools, schools and learners, and learners, so don't assume school-level allocation | [REQUIRED] |
| Required documents | Child safeguarding policy, data protection policy, designated safeguarding lead | **[MISSING — required with application]** |

---

## 10. Cost model template (LCOP, per child per year)

All values are blank until we have real quotes. **Do not claim "≤ $10" until this table is filled in from real numbers.**

### 10a. Hardware options (choose before costing) **[TO CONFIRM]**

| Option | Computing device | Display | Who supplies | Capex vs opex | Notes |
|---|---|---|---|---|---|
| **A. Teacher's phone + classroom display** | Teacher's own smartphone (BYOD) | TV, projector or monitor, supplied | Display and cable supplied; phone owned by the teacher | Capex: display, cable or adapter. Opex: possible data allowance or phone stipend | Lowest supplied hardware. Depends on teachers owning a compatible phone and being willing to use it; a privacy concern for teacher-owned data; uneven performance across phones |
| **B. Dedicated shared tablet** | Supplied tablet per classroom | Tablet screen, optionally cast to a display | All supplied | Capex: tablet, case, charger (± display). Opex: replacement, repair | Uniform performance and easier offline packaging. A tablet screen alone may be too small for a whole class to see |
| **C. Other** (e.g. existing school ICT lab or smart-class equipment) | Existing school device | Existing display | School / state | Marginal cost may be near zero, but there is an access and scheduling cost | Depends on what target schools already have **[TO CONFIRM]** |

Keep **computing device** and **display** as separate line items, and **BYOD** separate from **supplied** equipment, so the LCOP shows what is a real cost to the programme.

### 10b. LCOP assumptions (fill before calculating)

| Assumption | Value | Source |
|---|---|---|
| Cost basis year and currency | [ ] (e.g. INR, converted to USD at [rate] on [date]) | [ ] |
| Deployment scale: schools, classrooms, enrolled first-grade learners | [ ] / [ ] / [ ] | District data **[TO CONFIRM]** |
| Active learners (enrolled × attendance rate) | [ ] | [ ] |
| Children per classroom | [ ] | [ ] |
| Hardware option (A / B / C) and unit costs, device and display separately | [ ] | Quotes |
| Hardware lifetime (amortisation years) and replacement / breakage rate | [ ] | [ ] |
| Utilisation: sessions per week, weeks per year, share of classrooms actually running sessions | [ ] | Pilot |
| Connectivity: offline-first; data needed for content updates and sync | [ ] | [ ] |
| Power: charging cost; any backup (power bank, solar) | [ ] | [ ] |
| Technical support: field technician time, helpline | [ ] | [ ] |
| Teacher training and refreshers (trainer days, travel, materials) | [ ] | [ ] |
| Printed caregiver cards (per child per year) | [ ] | Quotes |
| Formative assessment and data collection (teacher time, monitoring visits) | [ ] | [ ] |
| Baseline / endline / RCT costs borne by the team, if any | [ ] | **[TO CONFIRM: IDinsight runs the RCT; whether any measurement cost falls on teams is not stated]** |
| Internal cost target (margin below $10) | [ ] | Team decision |

| LCOP category (XPRIZE) | Line items | Cost per year (₹ / $) | Per child |
|---|---|---|---|
| Foundational ICT infrastructure | Classroom device, display, charger, amortised over [ ] years | [ ] | [ ] |
| Platform architecture & AI | Hosting, storage, any AI API use (target: none in lessons) | [ ] | [ ] |
| Development & operations | Content development, localisation, engineering upkeep | [ ] | [ ] |
| Data governance & child-data privacy | Security, audits, DPO time | [ ] | [ ] |
| Distribution | Device delivery, setup, printing home cards | [ ] | [ ] |
| Implementation & adoption | Teacher training, refreshers, field support staff | [ ] | [ ] |
| Assessment & measurement (M&E) | Mastery-check tooling, monitoring visits | [ ] | [ ] |
| Payment & financial infrastructure | Procurement, payment processing | [ ] | [ ] |
| **Total LCOP** | | [ ] | **[ ] (target: comfortably below $10)** |

---

### 10c. Mapping assumptions to XPRIZE criteria

| Assumption / plan element | Framework criterion it supports |
|---|---|
| Hardware option, unit costs, amortisation, utilisation | Framework 1C Cost Model (TEA); Core criterion "Equitable Cost" |
| Who pays, procurement route, named adopter | Framework 1A Business + Deployment Model |
| Scale across districts, languages, connectivity | Framework 1B Scaling Plan; Core criterion "Sustainably Scalable" |
| Offline operation, power, support | Framework 2 criterion 7, Deployment model |
| Teacher-led, shared-screen session; caregiver cards | Framework 2 criterion 4, Augmenting real-world learning; Core criteria "Community-Specific / Child-Ecosystem Centered" and "Resilient" |
| Observation rule and teacher view (§5b) | Framework 2 criterion 6, Personalized progress tracking & analysis |
| Language and literacy Strand B | Framework 2 criterion 5, Personalization (language & representation) |
| Co-design research plan (§12b) | Framework 2 criterion 1, Community context & responsive design |
| Competency map (§5) | Framework 2 criterion 2, Learning-outcomes alignment; Core criterion "Effective" |

---

## 11. Risk register

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| 1 | No named adopter or district partner at qualifying submission | High | **High, not fatal.** Per §3, XPRIZE provides site access through regional partners *after* qualification, so a signed partner isn't a stated precondition. But Framework 1A scores a named adopter and secured partnerships, and the "District-Scale Deployment" criterion asks for a credible pathway | Start outreach now (state SCERT/DIET, FLN-focused NGOs) and describe status accurately (contacted / in discussion / letter of support). After site assignment, working agreements and school-administration approval are **essential** |
| 2 | 3D app too heavy for low-cost devices | Medium | High | Measure early; build lesson views in 2D on the same platform if needed |
| 3 | Cost exceeds $10/child/year | Medium | Fatal for Core | One device per classroom; no per-child hardware; no AI in lessons |
| 4 | Teachers do not run sessions consistently | Medium | High | Scripted, no-prep sessions; fit into the existing FLN period; support model designed with the partner |
| 5 | English placeholder content is mistaken for the deployment language | Medium | Medium | Label clearly; localise with native speakers before any pilot |
| 6 | Claims outrun evidence in the pitch | Medium | High | Use the labels in this document; every claim carries a status |
| 7 | Safeguarding policy, data protection policy or safeguarding lead not ready | High | **Fatal: required with the application** (§1b) | Draft now; name an adult safeguarding lead; seek institutional sponsorship |
| 8 | No eligible entity: a two-person team must register as a legal entity; rules on minors are unstated | **[TO CONFIRM]** | Fatal if unresolved | Ask XPRIZE (acceleratelearning@xprize.org) and read the Competitor Agreement; consider entering through a registered school or NGO |
| 9 | AI produces unsafe or wrong content | Low (AI not in child sessions) | High | Human review; AI stays teacher-only |
| 10 | Offline lesson fails in the field (audio not cached today) | Medium | High | Fix audio caching or rely on the teacher's voice; airplane-mode test on target hardware before any claim |
| 11 | IP / licensing: ADVIS shows third-party models, fonts or assets without licence evidence | **[TO CONFIRM]** | High (entrants must own or license everything in the entry) | Audit `public/models`, fonts, sounds and dependencies; replace anything unlicensed |
| 12 | Classroom observation rule (§5b) doesn't predict RCT mastery | Medium | Medium | Validate against IDinsight-style assessments in the pilot; adjust the rule |
| 13 | Literacy Strand B (sound–symbol) is designed without the real language and script | High until language confirmed | High | Don't build B1–B3 until the language is confirmed; co-design with native-speaker educators |

---

## 12. Open decisions (priority order)

1. **Eligible entity and team composition:** which registered legal entity enters; who is Team Leader and Administrative Point of Contact; whether minors may be team members. **[TO CONFIRM]**
2. **Designated safeguarding lead**, plus who drafts the safeguarding and data protection policies (required with the application). **[TO CONFIRM]**
3. **Adopter / district partner pathway:** which organisations, what status of commitment, and whether the target district is eligible (≥ 50% low-performing schools). **[TO CONFIRM]**
4. **Deployment language(s) and curriculum alignment** (e.g. Hindi plus the state FLN framework). Strand B literacy can't be designed without this. **[TO CONFIRM]**
5. **Classroom device and infrastructure:** what exists in target schools today (device, display, power). **[TO CONFIRM]**
6. **IP and licence status** of every asset ADVIS ships or shows. **[TO CONFIRM]**
7. **Team roles and track record** for Section 1. **[TO CONFIRM]**
8. **Any pilots or learner data:** none are assumed. **[TO CONFIRM]**
9. **Funding** for devices, training and field staff through deployment. **[TO CONFIRM]**

---

## 12b. Application-preparation requirements (prioritised)

1. **Request the full Foundational Skills Framework.** Appendix B lists only the skills; the full framework (domains, constructs, sub-constructs) is available by emailing acceleratelearning@xprize.org (per v1.0). Our competency map should be checked against it.
2. **Co-design research plan.** Plan structured sessions with first-grade teachers, caregivers and community members in the target area, and record which design decisions changed as a result. Framework 2 criterion 1 asks for a *"research plan + specific design decisions traced to context findings"* at qualification. No such research has been done yet. **[PROPOSED]**
3. **Accessibility and inclusion.** Show how the shared-screen model works for:
   - girls (equal turns, equal observation);
   - children with disabilities (large visuals, high contrast, oral and gesture response options, seating near the screen);
   - children whose home language differs from the school's;
   - remote schools (offline-first, power).
   The guideline names CAST UDL 3.0 as an anchor. **[PROPOSED; nothing tested]**
4. **Readiness documentation for Appendix A.** Appendix A asks for Technology Readiness Level (TRL), build readiness and lessons learned. Record honestly:
   - the current TRL: the platform exists; the first-grade lessons are concept only;
   - the team's build capacity;
   - that there are **no prior pilots or learner evidence**.
5. **Assumption-to-criterion map:** keep §10c current as assumptions change, so every cost and deployment claim in the submission points to the criterion it answers.

---

## 12c. Priority roadmap

**1 · Before the qualifying submission (15 Mar 2027, 19:00 UTC)**
- Resolve eligibility: a registered legal entity; Team Leader and Administrative Point of Contact; questions about minors sent to XPRIZE. Register on POP and sign the Competitor Agreement.
- Name a designated safeguarding lead; write the safeguarding policy and the data protection policy.
- Request the full Foundational Skills Framework; write the co-design research plan, the accessibility plan and the readiness statement (§12b).
- Draft Appendix A sections 1–5, plus Deployment Package Framework 1 (1A, 1B, 1C) and Framework 2 at "Version A — plan / design intent".
- Fill the cost model (§10) with real quotes, or present it as a method with assumptions. No cost-compliance claim without numbers.
- Begin adopter / partner conversations and record their status honestly.
- Confirm the deployment language; review Strand A and the numeracy lessons with first-grade educators.
- Licence audit of ADVIS assets that will be shown or shipped.
- Recheck the latest guideline version.

**2 · Before the prototype demonstration**
- Build numeracy Lesson 1 (counting and comparing) with tests, using teacher-led shared-screen layout.
- Choose a target device; measure load time and frame rate on it.
- Make a complete lesson work offline (including the audio decision) and test it in airplane mode on that device.
- Child-session mode: camera, mic and AI chat disabled; no child logins.
- Mock up the teacher observation screen (§5b).

**3 · Before classroom deployment**
- Native-language content for Strand A and Strand B, reviewed by educators.
- Teacher script, training and support plan agreed with the assigned district.
- Safety and Ethics Committee clearance; background checks; risk assessment, escalation procedure and code of conduct.
- Data storage, encryption, retention and deletion agreed with the district; consent processes per IDinsight / IRB.
- Pilot to test the key assumptions (§4) and validate the observation rule against independent assessment. Include a comparison of ADVIS shared-screen teaching against the teacher's usual instruction with physical manipulatives.
- Printed caregiver cards tested with low-literacy caregivers.

**4 · Longer term (can wait)**
- Additional numeracy and literacy stages beyond the first lessons.
- Voice / IVR home prompts.
- District dashboards and sync.
- Additional languages and states; scaling plan evidence.
- Any optional AI-assisted content tools for teachers (with human review).

---

## 13. Sources

- XPRIZE Accelerate Learning Guidelines v1.0 (10 Nov 2026), PDF linked from https://www.xprize.org/competitions/accelerate-learning
- ASER 2024 National Findings: https://asercentre.org/wp-content/uploads/2022/12/ASER_2024_National-findings.pdf (printed p. 47)
- ASER 2024 full report: https://asercentre.org/wp-content/uploads/2022/12/ASER_2024_Final-Report_13_2_24-1.pdf (printed p. 19, Tables 1 and 2)
- ADVIS repository: `AGENTS.md`, `src/learning/*`, `public/advis-learning-sw.js`, `src/main.tsx`, `vite.config.ts`, `docs/IMPLEMENTATION_STATUS.md`; `main`, HEAD `edbf6d4` (rechecked 1 Dec 2026). The earlier `affan-changes` / `6acd62a` snapshot no longer exists and is historical only
- External evidence named here but not yet read in full: GEEAP "Smart Buys" (cited as a benchmark in Appendix C); Teaching at the Right Level. **[TO CONFIRM citations]**
