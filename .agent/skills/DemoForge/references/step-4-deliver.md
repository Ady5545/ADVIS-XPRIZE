# Step 4: Validate, render, and deliver

## Validate

```bash
cd <output-dir>/composition
npx hyperframes check   # DemoForge's single pre-render gate — fix every error it reports
```

Fix all errors. `check` is DemoForge's single pre-render gate — run it and fix everything it reports, including WCAG contrast failures (they gate as errors, not warnings). Each contrast finding carries a suggested compliant color, so apply it or adjust within the palette family and re-run `check` — most fixes need no screenshot. There is no per-element contrast escape hatch for real text; the only bypass is `check --no-contrast`, which skips the entire WCAG pass (all-or-nothing), not a way to accept one borderline element. For exact contrast thresholds, layout escape hatches, and reporting details, follow the current hyperframes-cli `check` guidance. `check`'s layout pass backstops the "keep all text readable" creative law — fix any reported overflow.

Capture and inspect visual evidence before rendering:

```bash
npx hyperframes check --snapshots
```

Inspect the generated overview PNGs and the crops for relevant findings. The automated gate and human visual inspection are separate requirements: a passing report does not prove the composition looks right. Fix defects and rerun the check. Use `npx hyperframes snapshot` only when you need additional or targeted key frames.

Inspect the contrast coverage in the JSON report as well as the pass/fail status. If visible DOM text is present but the report shows `0/0 text checks` or zero audited elements, contrast is unverified. Inspect sampled frames and skipped elements; if unsupported `oklch()` colors prevent analysis, convert only the affected colors to equivalent sRGB `hex` or `rgb()` values, verify the palette visually, and rerun. Do not use `--no-contrast` to bypass this requirement.

## Preview

```bash
npx hyperframes preview
```

Tell the user the preview is running and give them the localhost URL. Invite them to check it before rendering.

If the user approves or asks to render:

## Render

```bash
npx hyperframes render --output ../demoforge.mp4
```

This outputs to `<output-dir>/demoforge.mp4` (one level up from the composition directory).

For a faster iteration render:
```bash
npx hyperframes render --quality draft --output ../demoforge.mp4
```

For final delivery:
```bash
npx hyperframes render --quality high --output ../demoforge.mp4
```

## Automated delivery check

After rendering and creating `demoforge.jpg` and `share-copy.txt`, run:

```bash
python <skill-dir>/scripts/validate_run.py --plan <output-dir>/demoforge-plan.md --output-dir <output-dir> --require-rendered
python -m unittest discover -s <skill-dir>/scripts -p 'test_validate_run.py'
```

The validator checks storyboard timing, the selected aspect-ratio profile, required non-empty deliverables, and the MP4 video stream through ffprobe when available. For a duration explicitly requested outside 15–25 seconds, pass `--allow-custom-duration` to the plan validation step. A missing ffprobe is reported as a skipped metadata check, not a false pass.

## Final exported-video QA

After the final MP4 is rendered, inspect the **exported file**, not just the live composition or preview.

- Extract and inspect representative frames: the opening hook, each key product reveal, transitions where defects are likely, and the settled ending. Use `ffmpeg`/the available media tools to sample frames; increase sampling around any suspicious moment.
- Check for clipping, overlap, unreadable or truncated typography, missing/black media, flicker, unintended blank frames, incorrect crop/aspect ratio, and timing that differs from the approved storyboard.
- When audio is present, listen to the final rendered mix. Check voice intelligibility, music/SFX balance, clipping/distortion, unintended silence, and audio/video sync. Use measurements as supporting evidence, not as a substitute for listening.
- If playback/listening is unavailable, state that explicitly; do not claim the audio was heard or fully QA'd.
- Fix defects in the composition/mix, rerender, and repeat the affected checks. Do not patch only the extracted QA frames.
- Record a concise QA result in the delivery notes: inspected timestamps/frames, audio check status, defects fixed, and any limitation.

Only after the exported MP4 passes this review should you choose and bake its poster frame.

## Real SFX publication audit (only `--real-sfx` without `--real-soundtrack`)

Hyperframes places the chosen real recordings, but the licence and credit gate
is still required. Keep every downloaded source file and its manifest entry
under `audio/assets/`; the composition may use copies under
`composition/assets/sfx/`. Create `out/qa/mix_report.json` with a
`files_used` array containing only the original `audio/assets/...` paths
whose copies were actually used by the composition. Do not list candidates
that were auditioned but not used:

```json
{
  "files_used": [
    "audio/assets/ui/fs-1234_trackpad-click.ogg",
    "audio/assets/impacts/mk-5678_soft-impact.wav"
  ]
}
```

Replace the example paths with the real manifest `file` paths.

**Seed the licence audit before running `audit.py`.** The script does not open
provider pages or verify rights itself. It reads any existing
`audio/assets/manifests/audit.json`, preserves the human auditor's fields,
and recomputes the file/licence checks. Before the command below, open the
original `page_url` for every file in `files_used`, inspect the exact
item-level licence and restrictions, and create `audit.json` as a JSON list
with one record per used manifest `id`. Each record must include:

```json
[
  {
    "id": "<exact-manifest-id>",
    "licence_seen": "Original provider item page <URL>: exact licence wording '<text>' (read YYYY-MM-DD); page creator '<creator>', title '<title>'",
    "licence_confirmed": true,
    "agent_notes": []
  }
]
```

Use the exact Earshot manifest `id` (not an invented identifier), exact page
wording, and the real date checked. Set `licence_confirmed` to `true` only
after reading that page during this run. For missing, contradictory, or
disallowed terms, do not confirm the item: reject it or correct the manifest
and record the issue. Because `audit.py --out` also reads the existing output
file as its evidence input, this pre-populated file is merged into the
computed audit. If the script reports any blocker, fix the source manifest or
the evidence and rerun it before generating credits.

Then run from `<output-dir>/` using the Earshot interpreter configured in
`references/earshot/README.md`:

```bash
{{PY}} -I <skill-dir>/references/earshot/real-sound/scripts/audit.py \
  --root . \
  --report out/qa/mix_report.json \
  --manifests audio/assets/manifests \
  --out audio/assets/manifests/audit.json

{{PY}} -I <skill-dir>/references/earshot/real-sound/scripts/credits.py \
  --root . \
  --report out/qa/mix_report.json \
  --manifests audio/assets/manifests \
  --audit audio/assets/manifests/audit.json \
  --out CREDITS.md \
  --desc out/CREDITS_description.txt
```

**Review the generated credits before publishing.** In this `--real-sfx`-only
path, Hyperframes places and mixes the effects; no Earshot sound-design file
is passed to `credits.py`. Without `--design`, upstream `credits.py` uses a
generic processing description that can claim equalisation or panning even
when the composition did not apply them. Correct that sentence in both
`CREDITS.md` and `out/CREDITS_description.txt` so it describes only the edits
actually evidenced by the composition (for example, trimming, synchronising
to picture, layering, or level adjustment). Do not claim EQ, panning,
mastering, or other processing unless it happened. Keep every CC BY credit
complete: title, creator, original item-page URL, exact licence name and
licence URL, plus a statement that the recording was modified. Preserve any
additional credit wording required by the creator.

The Earshot report in this mode lists only the external SFX; it does not know
about the Hyperframes music track. When music is enabled, add the exact
selected bundled track's credit to both `CREDITS.md` and
`out/CREDITS_description.txt`, using
`<skill-dir>/assets/music/README.md`. Include the selected volume/title,
Sascha Ende, the ende.app source URL, the CC BY 4.0 licence URL, and the
actual edits made to the track. Do not add this credit when `--no-music` is
set. If a non-bundled music source was used, add its own verified credit
instead; never reuse the bundled-track credit for a different source.

In the generated `CREDITS.md`, replace the generic sentence
`Nothing in the soundtrack is synthesized` with the narrower factual
statement `The listed sound effects are real recordings.` This avoids
overclaiming when optional generated narration or other audio is present.

Also replace the generic `## Tools` paragraph from `credits.py`:
`Edited, mixed and mastered with the real-sound skill (mix.py, master.py)...`
That statement is false in this mode because Hyperframes, not Earshot's
`mix.py` / `master.py`, places and mixes the real SFX. Credit only tools
actually used: identify Earshot for discovery/analysis/licence audit and
Hyperframes for composition/mix; mention FFmpeg only if actually used for
audio processing. Do not claim the real-sound mixer or mastering pipeline ran.

Both commands must exit 0. The licence auditor must have read and recorded
the original item-page licence for every used file; do not set
`licence_confirmed` for pages that were not personally checked in this run.
Keep `CREDITS.md`, `out/CREDITS_description.txt`, the per-category
manifests and `audit.json` with the delivered output. Never publish while a
used asset is blocked, missing or unconfirmed.

## Real soundtrack finalization (only `--real-soundtrack`)

Before selecting the poster frame, complete the Earshot gates from
`references/earshot/real-sound/SKILL.md`: the used-asset licence audit must
exit 0, credits must be generated from the confirmed audit, and the final mix
must pass the module's QA/master gates. The upstream workflow writes its
mastered mix to `out/audio/soundtrack.wav`. The video-only render must have
been copied to `out/film.mp4` before cue extraction (Step 3).

Then mux that soundtrack onto `demoforge.mp4` (run from `<output-dir>/`):

```bash
node <skill-dir>/references/earshot/real-sound/scripts/mux.mjs \
  --root . \
  --video demoforge.mp4 \
  --audio out/audio/soundtrack.wav \
  --out demoforge.mp4 \
  --keep-old out/superseded/demoforge-video-only.mp4
```

Run `earshot critique demoforge.mp4` on the muxed result and resolve critical /
major findings. The mux script stream-copies the video and verifies that both
streams exist. Only after this gate should you extract and bake the poster
frame. Keep `CREDITS.md` and `out/CREDITS_description.txt` in the output
directory for the user's publication workflow. Never claim licence-clean
delivery while any used asset is unconfirmed or blocked.

## Pick the poster frame

The poster is the still shown before the video plays — the first thing anyone sees when it's idle or unplayed. Don't leave it to the raw first frame or an arbitrary timestamp; those land on fades, mid-transitions, blank intro backgrounds, or half-rendered text.

You built this composition, so you already know its strongest moment and exactly when it lands — the hook line, the hero reveal, or the final logo. Pick that beat at a **settled** point: text fully animated in, before it exits (the storyboard timings tell you the safe window). Then extract that one frame full-res with ffmpeg. From `<output-dir>/composition`:

```bash
# use the timestamp of your strongest settled beat, e.g. 3.2s
ffmpeg -ss 3.2 -i ../demoforge.mp4 -frames:v 1 -q:v 2 ../demoforge.jpg
```

Aim for a frame that's postable on its own (the "show the thing" law — any frozen frame should be shareable). If the pulled frame lands on a transition or mid-animation, nudge the timestamp a few tenths of a second and re-extract.

### Bake the poster as frame 0

A bare `.mp4` has no `poster` attribute — every player and platform picks its own idle thumbnail, and almost all of them grab **frame 0**. Slack, Twitter/X, and Discord regenerate thumbnails server-side and ignore embedded cover-art metadata, so the *only* reliable way to control the idle image everywhere is to make frame 0 *be* the poster.

Replace **only** the first frame's pixels with `demoforge.jpg`, leaving every other frame and all timing untouched — same duration, same frame count, audio copied through. At 30fps the poster shows for 1/30s before the intro rolls, so it's imperceptible on playback but it's what every thumbnail grabber sees. From `<output-dir>`:

```bash
ffmpeg -y -i demoforge.mp4 -i demoforge.jpg \
  -filter_complex "[0:v][1:v]overlay=0:0:enable='eq(n,0)'[v]" \
  -map "[v]" -map 0:a? -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p \
  -c:a copy -movflags +faststart demoforge.poster.mp4 \
  && mv demoforge.poster.mp4 demoforge.mp4
```

The poster (`demoforge.jpg`) matches the video's dimensions because it was pulled from the same render, so the overlay lines up exactly. Keep `demoforge.jpg` alongside — it's the custom-thumbnail asset for platforms that accept an upload (Instagram, TikTok, YouTube, Facebook, and the LinkedIn post editor) and the `poster="demoforge.jpg"` image for any `<video>` that embeds the DemoForge (a gallery card, the user's site).

## Write share copy

Write `<output-dir>/share-copy.txt`.

The share copy should be:
- One to three sentences max
- Postable as-is to Twitter/X, LinkedIn, or Discord
- Specific to the project — no generic "excited to share" language
- Tone-matched to the DemoForge video

`share-copy.txt` is the canonical single caption. Do not put multi-platform variants, long launch notes, or Product Hunt copy in this file.

If variants are useful, write them to a separate optional file:

```text
<output-dir>/share-copy-variants.md
```

### Share copy by tone

**`default`:**
```
Made [App Name]. It's [what it does, in the project's own absurd terms].
[The best line from the product.]
```

**`polished`:**
```
Introducing [App Name]: [clean one-liner from the site].
Built with [stack if notable].
```

**`yc-parody`:**
```
We built [App Name] to solve [problem stated completely seriously].
[Deadpan feature or stat.]
```

**`chaotic`:**
```
[ALL CAPS CLAIM].
[App Name] is [wildly overstated description].
Link below.
```

**`deadpan`:**
```
I made [App Name].
It [what it does].
```

**`cinematic`:**
```
[App Name].
[Tagline from the site, verbatim or lightly adapted.]
```

**`app-store`:**
```
[App Name] is now live.
[Feature 1], [Feature 2], and [Feature 3] — all in one place.
```

### Example: Taxi for Taxis

```
Every day, taxis carry us. But who carries the taxis?
Taxi for Taxis: the ride-hailing app for ride-hailing assets.
Available in 12 metros.
```

## Final output structure

Keep the browser evidence used by the video in `<output-dir>/evidence/`, including screenshots, recordings, any successful HyperFrames capture project and `evidence-index.md`. Do not delete evidence after composition; it is the provenance for the product footage and supports future revisions.

After this step, `<output-dir>/` should contain:

```
<output-dir>/
  demoforge.mp4                — the rendered video
  demoforge.jpg                — the poster (best frame, for <video poster>)
  demoforge-plan.md            — the plan and storyboard
  composition-brief.md    — the Hyperframes handoff brief
  share-copy.txt          — the share caption
  composition/            — the Hyperframes project
    index.html
    ...
```

## Telling the user

After everything is done, tell the user:
- Where the video is (`<output-dir>/demoforge.mp4`)
- Where the share copy is
- One sentence on what the video does creatively
- Optionally: offer to re-roll a scene, change tone, or try a different angle
