---
name: daily-history-shorts
description: >-
  Companion 20–28s YouTube Shorts skill (Tclips HTML Canvas or pre-existing Remotion + ElevenLabs)
  for "Everyday History & Human Myth-Busting" stickman videos (inspired by "What Did Ancient Humans
  Actually Do All Day?" / The Unindexed style). Inherits all technical, pacing, caption, safe-zone,
  audio (-14 LUFS), loop, and 9-point Pre-Render Self-Check gates from `tclips` v6.1 while
  specializing storytelling around relatable modern-vs-past daily life comparisons, Myth-vs-Reality
  hooks with mid-impact Frame-0 action, 10–14s mid-video re-hooks, and warm hand-inked painterly
  stickman worlds.
---

# Daily History Shorts — Relatable Human History & Myth-Busting Skill (v1.2)

## 1. Purpose & Relationship to `tclips`
- **Precedence:** This file only *specializes* `tclips`. Wherever a number or rule appears in both, the `tclips` Rule / your active engine's safe-zone file (`engine/safeZones.js` in Canvas; `src/remotion/layout/safeZoneGrid.ts` in Remotion) wins; if something here is not mentioned in `tclips`, it is an addition, not an override. Repo path: [`../Tclips/SKILL.md`](../Tclips/SKILL.md) (installed skill name: `tclips`; the link is case-sensitive on Linux/macOS).
- **Niche:** Curious, funny, hyper-relatable **everyday human history** (*"How did people actually wake up / sleep / brush teeth / work / eat / travel before modern inventions?"*).
- **Topic Intake & Narrowing:** If the topic is missing, ask for one everyday-history question or propose **3 concrete, researchable everyday-history questions**. If the topic is broad, narrow it to a **named period, region, and group** before writing.
- **Shared Production Engine:** Inherits **100%** of the `tclips` v6.1 technical pipeline ([../Tclips/SKILL.md](../Tclips/SKILL.md))—`1080×1920 @ 30fps`, `20–28s` (`65–80` spoken words; treat `20–28s` as an estimate until measured from real voiceover), `>= 115px` (`>= 6%`) upper-middle question banners in an unzoomed HUD layer, strict engine-locked safe zones inside universal YouTube UI limits (`y: 150–1440`, `x <= 960`; Canvas `engine/safeZones.js`: `y: 160–1380`, `x <= 934`, `TITLE_BAND 190–430`, `CAPTION_BAND 1000–1345`, `MAX_BOX_WIDTH 800`; Remotion `safeZoneGrid.ts`: `BANNER_ZONE 220–540`, `CAPTION_ZONE 1265–1415`, `x: 60–940`), `2–4 word` phrase-boundary captions (no split numbers/units, 1 keyword highlight), `2–3s` visual events (`100%→115%` zoom punches), `<= 3s` pose holds, SFX every `3–4s`, `0.35s` pre-punchline pause/music drop, dynamic `-14 LUFS`, grammatical seamless loop (preferred only when natural—never distort a historical fact to force one), and the mandatory 9-point Pre-Render Self-Check + post-render QA.
- **Toolchain Note:** The bundled `../Tclips` skill ships the **HTML Canvas pipeline** (`episode-src/<slug>.mjs`, `node scripts/build-episodes.mjs`, `bash scripts/render.sh`, `bash scripts/qa.sh`, `node scripts/make-publish-pack.mjs`). Remotion paths and commands referenced below (`src/episodes/<slug>.spec.json`, `npm run validate`, `shorts_qa.py`, `EpisodeComposition.tsx`) apply **only** when working inside a pre-existing Remotion workspace—never invent nonexistent scripts or migrate engines between Canvas and Remotion.

---

## 2. Format Signature — The "Modern Mirror" 5-Beat Arc (`65–80 Words`)

1. **`0–3s` Hook 1 (Immediate Frame-0 Kinetic Action + `< 2.5s` Spoken Punch):**
   - **Frame 0 Visual (Zero Static Opening!):** Show the absurd historical habit **mid-impact** on Frame 0 with a **`whip-left` / `whip-right` dynamic entry + immediate `0ms` camera crash-zoom (`1.00 → 1.18..1.24`) + impact burst/screen shake within `0.20–0.45s`** (never a static character watching a slow-moving prop) so viewers stop *even without reading text*. Keep `impactTitle` banners in the **unzoomed safe-zone HUD layer** (`EpisodeComposition.tsx` outside `<CameraRig>` in Remotion, or screen-space overlay in Canvas) so aggressive zooms never clip headline borders.
   - **Banner (`>= 115px`, `boxW <= 770px` zoom-safe):** Asks a crisp everyday question (*"NO ALARM CLOCK / IN 1850?!"*, *"NO TOOTHPASTE / FOR 5,000 YRS?"*).
   - **First Spoken Line (`6–10 words`, hard cap `2.8s`, target `< 2.5s` as in `tclips` Rule 1; Different from Banner):** Use a crystal-clear conversational curiosity question (*"How did people wake up before alarm clocks existed?"*, *"Why did Romans pay taxes on bathroom urine?"*) so viewers instantly know what the video is about and want the answer—**zero spoilers**.
   - Plant **1 open loop in `0–5s`** answered only in the final 3 seconds.
2. **`3–10s` Myth vs. Reality Setup:**
   - Contrast what viewers *assume* happened (movies/school stereotypes) with the first verified historical habit.
3. **`10–14s` Mid-Video Re-Hook (Organic Only):**
   - Use when there's a natural second question or obstacle (*"Wait, who woke up the human alarm clock?"*) paired with `zoomPunch` + SFX; never use generic hype filler. If the story is one unstoppable chain and no honest obstacle exists, skip it and record `rehookNote: "skipped: <reason>"` in the spec (same rule as `tclips`). Em-dashes are written as commas in TTS text.
4. **`14s` to `End - 3s` Modern Comparison + Micro-Callback (`3–5w`):**
   - Include `>= 1` sharp modern comparison (*"compared to your 40-hour week"*, *"costs $0 today"*) and snap back to Hook 1's opening question right before the drop.
5. **Last `3s` (`0.35s` Drop → Payoff → Grammatical Loop):**
   - Deliver the funny/mind-blowing final twist in `<= 2s`, flowing grammatically into Sentence 1 when it reads naturally (**never distort a historical fact to force a grammatical loop**), with an arguable debate question in the pinned comment (*"Would you trade?"* is one option; vary the wording across videos, e.g. *"Which habit would you keep?"*, so comment sections do not look templated).

---

## 3. Art Direction (Warm Hand-Inked Painterly Stickman Worlds)
- **Visual Vibe:** Rich atmospheric skies (golden-ochre dawn, torchlit cave amber, cobbled Victorian mist, sunlit Roman baths, parchment moonlight) with clean hand-inked silhouettes, period props (spears, woven baskets, pea-shooters, wooden clogs, wax tablets, spice jars), and expressive stickman faces (`shocked`, `smug`, `nervous`, `whispering`).
- **Originality Rule:** Rotate eras, palettes, music tracks (prefer playful acoustic/pizzicato tracks like `The Cannery.mp3`, `Hidden Agenda.mp3`, `Sneaky Snitch.mp3` over sci-fi/synth loops), and outfits across consecutive videos so no two Shorts share a scene sequence or look mass-produced. Check existing episode files when available; do not claim cross-episode checks when no episode archive exists.
  - **Music availability:** only `Sneaky Snitch.mp3` ships in the repo (`../Tclips/assets/music/`). Any other track must be added to the workspace `music/` folder first; if a track is missing, fall back to `Sneaky Snitch.mp3` instead of rendering silent. Tracks by Kevin MacLeod (Incompetech) need the exact CC BY 4.0 credit line in the description (see `Tclips/references/publishing-templates.md`).
- **Fact-Checking:** Verify every historical habit, work-hour study, date, and stat against `>= 2` reliable sources (anthropology/history journals, museums, Britannica, Smithsonian) and save `out/<Video Title>/sources.md`.
  - **Myth-vs-Reality honesty:** Confirm the "myth" is genuinely a common belief *and* that the "reality" is well supported. Never invent a straw-man myth. Use hedged wording (*"most historians think"*, *"records suggest"*) when evidence is regional, disputed, or from a single era; never present one culture's habit as universal.
  - **Modern comparison stat:** The modern figure (*"40-hour week"*, *"costs $0 today"*) is a claim too. Give it its own source and a year in `sources.md`, and keep currency/units consistent between the spoken line, caption, and prop.
  - **If fewer than 2 reliable sources agree:** do not script it as fact. Swap the topic, or reframe it explicitly as "historians disagree" with both views stated, and note the uncertainty in `sources.md`.
- **Platform Packaging (`README.md`):** Follow `tclips` Rule 8 on every episode — research and populate `packaging.title`, `packaging.youtubeDescription` (with 3–5 hashtags incl. `#Shorts`), `packaging.youtubeTags` (8–12 researched comma-separated tags `<= 500` chars), `packaging.facebookDescription` (description-only hook + CTA + 3–5 FB hashtags, no `#Shorts`), and `packaging.pinnedComment` in the episode metadata (or `make-publish-pack.mjs` draft in Canvas workspaces) and `out/<Video Title>/README.md`.
- **Programmatic Thumbnail (`thumbnails/`):** Always build a custom code-only `1080×1920` cover in `episode-engine/thumbnail-template.html` (or `engine/thumbnail-template.html` / `<Still>`) and render `out/<Video Title>/thumbnails/<Video Title> - Thumbnail.png` via `node scripts/render-thumbnail.mjs <slug> --variant v2 --line1 "<LINE 1>" --line2 "<LINE 2>"`, then visually inspect it at full size and `180×320` mobile scale before delivery.

---

## 4. Niche Pre-Render Checks (Add to the `tclips` 9-Point Self-Check)
Run your workspace's validator first (`npm run validate -- <slug>` in a pre-existing Remotion workspace, or `node scripts/build-episodes.mjs` + `bash scripts/qa.sh` in the Tclips HTML Canvas workspace), then confirm these niche items before synthesis or rendering:
- [ ] Topic is narrowed to a named period, region, and group; Frame 0 opens **mid-impact** (`whip` entry + `0ms` crash-zoom + `< 0.45s` burst/shake) with the absurd habit unmistakable visually, and the unzoomed HUD banner asks an everyday question that does **not** repeat the first spoken line.
- [ ] A myth-vs-reality contrast appears in `3–10s`, and the modern comparison appears in `14s` to `End - 3s`.
- [ ] Open loop planted in `0–5s` is answered only in the final `3s`, and the last sentence flows grammatically into Sentence 1 when natural (without distorting a historical fact to force a loop).
- [ ] Mid-video re-hook present at `10–14s`, or `rehookNote` records why it was skipped.
- [ ] Every era/culture claim is hedged where evidence is partial, and every number has two sources (modern comparison included).
- [ ] Palette, era, outfits, and music track differ from the previous episode (checked against existing episode files such as `episode-src/*.mjs` or `src/episodes/*.spec.json` when available; do not claim cross-episode checks when no episode archive exists).

## 5. Sensitive-Topic & Tone Guardrails
- The humor targets the *habit or the myth*, never the people. Do not joke at the expense of victims of slavery, war, disease, famine, or persecution; for hard topics (e.g., medieval medicine, executions, plagues), keep the tone curious and matter-of-fact.
- No graphic gore, slurs, or national/ethnic/religious stereotypes. Avoid presenting any one culture as "primitive"; compare habits, not worth.
- Keep claims modest: no health advice (*"you should do what they did"*) and no moral verdicts about modern life.

## 6. Failure Handling & Fallbacks
- **Validation fails:** fix the episode source/spec and re-run validation. If the same gate fails 3 times in a row, stop and report the gate and the blocking line instead of rendering a failing draft.
- **TTS runtime outside `20–28s`:** treat `20–28s` as an estimate until measured from real voiceover; if measured audio falls outside range, trim the least informative sentence (never the hook, callback, or punchline) or, if too short, add one verified original-angle sentence, then re-run validation. Never speed up the voice to fit.
- **QA fails (`shorts_qa.py` score `< 80` in Remotion, or `bash scripts/qa.sh` failures in Canvas):** fix the lowest-scoring or failing check first (loop seam, event density, loudness), re-render, and re-run QA; report the final result honestly.
- **Missing prerequisites** (`ELEVENLABS_API_KEY`, `ffmpeg`/`ffprobe`, Chrome): stop before spending credits and state exactly what is missing. Never hardcode or print the API key.
