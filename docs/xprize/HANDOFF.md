# Handoff: ADVIS × XPRIZE Connect Prize Sketch Pitch

Written 14 Dec 2026 for a new Claude Opus 5.5 agent. Read this whole file before acting.

## 1. Who and what

- **Team:** Affan (**AF**) and Aadyant (**AA**), students at **Delhi World Public School**. They built **ADVIS**, the app in this repository (React 19 + Three.js + Vite, a 3D/AR learning app).
- **Course:** XPRIZE Connect. The submission is the **Prize Sketch Pitch** in lesson **XP18 "Sharing your best pitch"**. Paste a **YouTube or Vimeo URL** (upload as Unlisted) and click "SHARE WITH GROUP". **The owner clicks that button, not you.**
- **Deadline:** the owner says the pitch must be submitted on **15 Dec 2026**.
- **Also needed:** the PPT used in the video. It must be **identical** to the motion graphics (see §5).
- **Not tomorrow:** `pitch-script.md` (v4, about 9:21) is the separate **XPRIZE Accelerate Learning entry** video. It is not the XP18 submission.

## 2. Owner's working rules (follow exactly)

- **Decisions:** the owner delegated all pitch decisions to Claude ("YOU take all the decisions… i will just read the script and record"). Decide, record the reason in the docs, and report in one line. Never invent facts only the team knows (feelings, testing with real children, and so on).
- **Accuracy:** "EVERY PIECE OF INFORMATION SHOULD BE ACCURATE." Every claim about ADVIS must match the repo.
- **Audits:** wanted from Opus subagents, in parallel ("swarm it"), repeated until a round comes back clean.
- **Replies:** ADHD-friendly. Action first, numbered steps, short, one concrete next action at the end.
- **The owner interrupts often.** Stop immediately when they say stop, and don't restart that work until they ask.
- **Git:**
  - stage explicit paths only, never `git add .` or `-A`;
  - no rebase, no force-push, no amend;
  - commit trailer: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`;
  - push only when asked.
- **XP18 in the browser:** don't answer the XP18 lesson's last question. Don't submit the course page.
- **Downloads:** ask before downloading files.

## 3. Current state (14 Dec 2026)

**The course script is ready to record:**
- File: `docs/xprize/pitch-script-course.md`, PDF at `docs/xprize/pdf/pitch-script-course.pdf`.
- Length: 964 spoken words, **about 7:38** (8:00 limit). Segment word counts: 54, 94, 69, 154, 405, 53, 135.

**Segments:**
1. Classroom moment plus the introduction ("We're Affan and Aadyant, from Delhi World Public School").
2. ASER numbers, then "What if".
3. Cost of waiting.
4. Why a prize (AA + AF).
5. The prize: rules, judging, public finish, purse, timeline.
6. Impact.
7. Mango close, the ADVIS line, and the split ending.

**Audit history:**
- **Round 1 (5 Opus auditors):** rubric, course requirements, facts and consistency, spoken delivery, ADVIS accuracy. All findings were applied.
- **Round 2 (full re-audit):** verdict **READY TO RECORD**, no blockers. Its five fixes are applied.

**Locked prize values (design choices, not facts):**
- whole first-grade class taught at once, no device per child;
- 20 min a day or less, works offline, children's own language;
- under $10 per child per year: everything the district pays, including teacher equipment, divided by every child taught;
- +20 percentage points in **both** reading and maths, measured against randomised comparison classrooms; the reading and maths bars are published before round one;
- round one: up to 10 teams at $100,000; round two: an independent district-wide randomised trial;
- the biggest combined gain wins, a tie splits the prize, and if no team clears the bar there's no winner;
- public finish: results announced in the district, plus one live whole-class lesson; no child named or tested on camera;
- purse up to $10M (10 × $100k + $9M);
- 3 years: build and test, then the district trial, then check results and judge.

**Facts verified:**
- ASER 2024, Std III, rural government schools: 23.4% could read a Std II text and 27.6% could do subtraction. Sources are extracted in `pitch-strategy.md` and `pitch-review.md`.
- XPRIZE Accelerate Learning: under $10 per child per year. Its guidelines say both "<$10" and "≤$10".

**ADVIS facts (repo-verified):**
- `src/junior/` holds a teacher-led, one-shared-screen first-grade flow: 7 maths lessons and 3 story lessons. They include "Which has more?" with mangoes (`src/junior/learning.mts:38`).
- It's English only and has not been used with a real class.
- Offline support is unverified, and the AI assistant (Gemini) needs internet.
- **Never claim** ADVIS meets the prize rules.

**Rubric** (official Prize Concept Scorecard, `C:\Users\affan\Downloads\XPConnect_Final Prize Rubric_A4_260429.docx.pdf`): self-score 18/25, recorded in the script. Known limits:
- no sourced "field is stuck" trend;
- no "why now";
- a classroom finish is only moderately telegenic.

**Before recording:** both speakers confirm their personal lines in Seg 7, especially "No real class has tried them yet."

## 4. Key files

| File | What it is |
|---|---|
| `docs/xprize/pitch-script-course.md` | **The script to record** (XP18) |
| `docs/xprize/pitch-script.md` | Entry script v4 (Accelerate Learning), not for tomorrow |
| `docs/xprize/pitch-guidelines.md` | Rules distilled from XP16–XP18 and the winning transcripts |
| `docs/xprize/video-style.md` | Visual system: black canvas `#08090C`, text `#F3F4F7`, ADVIS red `#E20246` and `#FF426F`, Syncopate Bold caps titles, Arial body, X mark fixed top-left, "P—n" page marker on the right |
| `docs/xprize/pitch-modules/` | Course lesson text (XP16, XP17, XP18) and video transcripts of the winning pitches |
| `docs/xprize/pitch-strategy.md`, `pitch-review.md` | Sources and the claim audit (`pitch-review.md` is v3-era; there's a banner at its top) |
| `docs/xprize/pdf/` | PDFs of the scripts |
| `C:\Users\affan\Downloads\Copy of XPRIZE Connect _ Prize Sketch Template.pptx` | Official deck template |
| `C:\Users\affan\Downloads\XPRIZE Connect_*.pdf` (3 files) | Example winning decks: Clean Our Air, Preventative Healthcare, Redefining Healthcare |
| `docs/xprize/deck/` (uncommitted) | **Draft PPT, abandoned on the owner's order.** It still has the template's stock photos and doesn't match the video. Rebuild it from the final motion graphics. |
| `demoforge-output/composition/` | Earlier 90 s motion sample: a HyperFrames/GSAP composition, silent |

**Tools:**
- `python-pptx` and `pymupdf` are installed.
- Chrome headless prints HTML to PDF; quote paths, because the repo path contains a space.
- PowerPoint COM (PowerShell) exports PPTX to PDF.
- Converter scripts used before: a markdown-to-HTML converter and `resync.py`, which recounts spoken words and rewrites the segment time ranges at 130 wpm with pauses {1:1, 2:4, 7:1}. Both were in a session scratchpad and may be gone; rewrite them if needed.

## 5. Plan from here (owner's order, 14 Dec 2026)

1. **Owner:** confirms the script, records it (both voices), and sends you the recording.
2. **You (Opus), the token-heavy analysis:**
   - analyse the recording: get a transcript with word-level timestamps and mark each segment's start and end;
   - analyse all the reference material: the winning example videos and transcripts, the 3 example decks, the template's keyframes and layouts;
   - write a precise motion-graphics spec: scene by scene, synced to the recording's timestamps, in the `video-style.md` system, with exact on-screen text taken from the script.
3. **The GPT-6.3 "Astra" subagent builds the motion graphics** from your spec, through the CLI Subagents plugin (Codex). Check the model is actually available (`subagent_accounts`) before relying on it. If it isn't, tell the owner. Don't silently substitute another model.
4. **You:** analyse the rendered motion graphics frame by frame. Check accuracy against the script, readability, timing sync with the voice, and the style rules.
5. **You:** build the PPT from the final motion graphics, so every slide is identical to a held frame of the video. Base it on the XPRIZE template structure.
6. **Owner:** uploads the video to YouTube (Unlisted) and pastes the URL into XP18. They submit the PPT however the course asks.

## 6. Open items

- Uncommitted: `docs/xprize/deck/` (the draft PPT; leave it uncommitted or delete it once it's replaced).
- The Visioneering 2024 winner video (about 30 min, no captions) hasn't been reviewed. The owner was getting a copy.
- ChatGPT (web) audits are on hold on the owner's order.
