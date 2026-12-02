# Pitch video: visual style and deck structure

**Sources:**
- the XPRIZE Connect Prize Sketch template (`Copy of XPRIZE Connect _ Prize Sketch Template.pptx`, 11 slides);
- the three example decks from XP16 slide 13: *Clean Our Air* (9 slides), *Preventative Healthcare* (12) and *Redefining Healthcare* (11).

**Read on:** 2 Dec 2026. The source files are in the owner's Downloads folder, not in the repo.

## Slide order shared by all three decks

The decks are student examples. XP16 does not say they won.

| # | Slide | In all 3 decks? | Course script v3 |
|---|---|---|---|
| 1 | Cover: title, domain (e.g. "HEALTH", "CLIMATE & ENERGY"), full-bleed photo | Yes | Seg 1 |
| 2 | "What if…?" or "Imagine a world…", one large statement on a photo | Yes | Seg 2, slide 2 |
| 3 | Data: three big numbers in the accent colour, each with a short label | Yes | Seg 2, slide 1 (two numbers) |
| 4 | "Why is an XPRIZE needed?": 3–7 short bullets | Yes | Seg 4 (4 reasons) |
| 5 | "Who would benefit?" | 1 of 3 | Not present |
| 6 | Summary: The problem · The winning team will · Testing & judging · Prize purse · Timeline (1–4 slides, often staged rounds with money per round) | Yes | Seg 5 |
| 7 | Tracks and criteria | 1 of 3 | Not present |
| 8 | "The impact of this prize will be…" | Yes | Seg 6 |
| 9 | "Risks of inaction" or closing title slide | 2 of 3 | Seg 3 and Seg 7 |

The decks show slides only. The spoken story, the questions to the viewer and the close come from the XP17 lesson, not from the decks.

## Visual system (template instructions + decks)

- **Format:** 16:9 (720 × 405 pt). Render the video at 1920 × 1080.
- **Titles:** Syncopate Bold, ALL CAPS, left-aligned (the template specifies 21 pt). Syncopate is a free Google Font (OFL).
- **Body:** the template specifies Helvetica Neue Light, which is a licensed font. **Decided 2 Dec 2026: Arial**, the template's own theme fallback. Switch only if the team confirms a Helvetica Neue licence.
- **Backgrounds:** black, or a full-bleed, darkened, desaturated photo. White text.
- **Accent:** one bright accent per deck, used for big numbers, small headings and square bullets. Clean Our Air uses lavender/periwinkle; Redefining Healthcare uses magenta.
  - **Ours (decided 2 Dec 2026): ADVIS red**, from `src/advis-theme.css`, the app's "single source of truth":
    - `#E20246` (`--advis-red`) for bullets, rules and small headings;
    - `#FF426F` (`--advis-red-bright`) for big numbers on black, where it reads better.
  - Text `#F3F4F7` on canvas `#08090C`.
- **Furniture:** the XPRIZE "X" mark top-left on every slide ("XPRIZE logo does not move", per the template). A small vertical page marker on the right ("P—3").
- **Bullets:** small filled squares in the accent colour.
- **Big-number slide:** three columns, each a large accent number, then a caps label, then 2–4 lines of small body text. **Two-column exception:** use two columns when only two verified statistics exist (our ASER card). Never add an unsourced number to fill a column.

## Motion graphics (proposed)

**On every motion-graphics card:** the XPRIZE "X" mark stays fixed at top-left and never animates. The small vertical page marker sits on the right.

Keep motion simple and in this style. Each animation has a job:
- titles slide in from the left;
- big numbers count up;
- bullets appear one at a time as they are spoken;
- the mango pairing is drawn as flat shapes on black, in the accent colour.

No glows, no 3D, no ADVIS footage.
