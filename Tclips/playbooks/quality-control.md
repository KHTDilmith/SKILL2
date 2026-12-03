# Playbook 6 — Mandatory Pre-Render Self-Check & Post-Render QA

## Purpose
Enforce the **9-point Pre-Render Self-Check** automatically and editorially **before** spending ElevenLabs credits or rendering video, followed by automated post-render QA and frame-level visual verification after rendering. **Every failure MUST be fixed before rendering.**

---

## 1. Mandatory 9-Point Pre-Render SELF-CHECK

Run the command for your active workspace, then review **all 9 checklist items** below and fix any failed item before rendering:

- **(A) Bundled Canvas Workspace (default in an empty workspace):**
  ```bash
  node scripts/build-episodes.mjs
  ```
  Compiles `episode-src/*.mjs`, validates runtime (`20–28s` target; warns above `28.5s`, errors outside `20s–2min`), camera/actor tracks, and captions, writes `src/videos/<slug>/{player.html,episode.json,audio-sheet.md}`, and smoke-tests the generated player. It does **not** automate every editorial gate below — review all 9 items manually.
- **(B) Existing Remotion Workspace (run only when present in the target project):**
  ```bash
  npm run validate -- <slug>
  ```

### The 9 Pre-Render Gates (Fix All Failures Before Synthesis/Render)

- [ ] **1. First 3 seconds contain a hook that does not spoil the ending**
  - Opens mid-impact on Frame 0 (`whip-left`/`whip-right` dynamic entry + immediate `0ms` crash-zoom `1.00 → 1.18..1.24` + impact burst/shake within `0.20–0.45s` + `0.0s` SFX; never a static opening).
  - Opens with conflict, a shocking number, or a clear curiosity question using `[shocking specific number or action] + [unresolved tension]`.
  - Never opens with a story summary, calendar date/year, biography, or *"Did you know"*.
  - 3 hook options written (`hookOptions`), strongest selected; 1 open loop planted in `0–5s` answered only at the end.
- [ ] **2. Banner text and first spoken line are different**
  - Upper-middle banner (`impactTitle`, rendered in the unzoomed safe-zone HUD layer) teases a question (`>= 6%` screen height / `>= 115px` text); Sentence 1 gives a **new** concrete fact or curiosity question (`<= 45%` content-word overlap, never identical).
- [ ] **3. Script is `65–80` words (`20–28` seconds)**
  - `65–80` spoken words (after stripping `<break>` tags), `20.0–28.0s` runtime, `6–10 words` per sentence, simple words, zero filler.
  - Follows `Hook → Setup → 10–14s Mid-Video Re-Hook → Micro-Callback → Last-3s Twist & Punchline` with zero repetitive consecutive beats. `rehookNote` in the spec is **mandatory**: either describe the re-hook or write `skipped: <reason>` (a single unstoppable domino chain is the only valid reason).
  - First spoken line is `6–10` words and lands in `< 2.5s` (hard cap `2.8s`).
- [ ] **4. New visual event every `2–3` seconds, no static pose longer than `3s`**
  - Visual event gap `<= 3.0s` (scene cut, `100%→115%` zoom punch, screen shake, cutaway, or character reaction); Frame-0 motion `< 500ms`.
  - Every character changes pose/expression within `<= 3.0s`; zero similar-looking scenes in a row (`0` repeated `environmentId`s, `< 80%` layout similarity); fresh palette/outfits/scene order across videos.
- [ ] **5. Captions break at phrase boundaries, no split numbers**
  - `2–4 words` per caption broken at natural phrase boundaries; numbers never split from units (`"12,150 pudding cups"` stays intact) and names never split from titles (`"General Harney"`).
  - Highlight **1 keyword per caption** in accent color (numbers & emotional words first); captions match spoken audio **100% word for word** (zero leaked SSML tags).
- [ ] **6. Sound effects present, pause before the punchline**
  - Tactile SFX on key beats at least once every `3–4s` (`max gap <= 4.0s`, starting at `0.0s`).
  - `0.3–0.5s` spoken pause (`<break>`) and/or music drop right before the punchline; music ducked `-6..-10dB` under voice; dynamic `-14 LUFS` mix (not flat).
- [ ] **7. Last line loops into the first line**
  - Ends on the punchline in `<= 2.0s` (zero *"thanks for watching"*, zero *"subscribe"*).
  - Final spoken sentence flows grammatically into Sentence 1 when natural (never distort a historical fact to force a loop), paired with pixel-identical end frame (`loopIdenticalEndFrame: true`) and `300–500ms` BGM crossfade.
- [ ] **8. All text inside safe zones**
  - Every banner, prop label, and caption sits inside the universal YouTube UI limits (**`y >= 150px`**, **`y <= 1440px`**, **`x: 60–960px`**) **and** your active engine's authoritative safe-zone grid:
    - **Bundled Canvas (`engine/safeZones.js`):** text `y >= 160`, caption/end-card bottom `<= 1380`, right edge `<= 934`, `TITLE_BAND 190–430`, box width `<= 800`, and `window.__lintSafeZones` returns `ok: true`.
    - **Existing Remotion (`src/remotion/layout/safeZoneGrid.ts`):** `BANNER_ZONE y: 220–540` (unzoomed HUD layer), `CAPTION_ZONE y: 1265–1415`, `x: 60–940px`, banner font `>= 115px` (`>= 6%`).
- [ ] **9. All facts verified**
  - Every number, date, and name verified against `>= 2` reliable sources (`out/<Video Title>/sources.md` + source list in `README.md`), plus `>= 1` original non-Wikipedia angle (`originalAngleNote`).

---

## 2. Post-Render Automated Gate

Run **only** after a real MP4 exists, using the commands present in your workspace:

### (A) Bundled Canvas Workspace
```bash
bash scripts/qa.sh "<output.mp4>" "src/videos/<slug>/episode.json"
```
- Pass `--allow-extended` only for an intentionally preserved legacy episode outside `20–28s`.
- `scripts/qa.mjs` checks video/audio streams, duration, measured loudness (`-14 LUFS ±1 LU`, `<= -1.5 dBTP`), silence spans, WPM/timeline cadence, and episode constraints; it does **not** score all nine manual gates or replace frame inspection.

### (B) Existing Remotion Workspace (Run Only When Present)
```bash
py shorts_qa.py "<output.mp4>" --min-score 80 --json qa_report.json
npm run qa -- "<output.mp4>" src/episodes/<slug>.resolved.json
```
*(Do not run or claim `shorts_qa.py`, `npm run validate`, or `npm run qa` unless those exact tools exist in the target project.)*

### Concrete Post-Render Checks (Both Workspaces)
1. **Check 1 — Format & Length (`20 pts`):** `1080×1920`, `30/60fps`, duration **`20–28s`** (`--allow-extended` for legacy `28–40s` videos).
2. **Check 2 — First 500ms Motion (`15 pts`):** Active motion between `0.0s` and `0.5s`.
3. **Check 3 — Visual Event Density & Static Holds (`30 pts`):** Flags static holds `> 2.5s` and layout-similarity stretches `> 3.5s` (`> 80%` overlap).
4. **Check 4 — Loop Seam (`20 pts`):** Frame `0` vs. last frame pixel similarity (`>= 0.975`) + no end audio fade-to-silence.
5. **Check 5 — Audio Valleys & Broadcast Loudness (`15 pts`):** Zero unintended valleys `> 3.0s` below `-35dB` RMS (short `0.3–0.5s` pre-punchline drops pass cleanly), `-14 LUFS` (`±1 LU`), `<= -1.5 dBTP`, healthy dynamic variation (`LRA ~6–12 LU`).
6. **Visual MP4 Frame Spot-Check:** Extract PNG frames (`0s`, major visual turns / escalation beats, safe-zone edges, pre-punchline pause, final frame) to visually confirm unclipped unzoomed HUD banners, safe-zone clearance, `>= 6%` banner legibility, non-split captions, and loop seam before delivery.

---

## 3. Report Honestly

- Distinguish **automated passes** (exact command run + measured duration, loudness, and score/status) from **manual and visual checks** (9-point editorial review, frame inspection, source verification).
- Never claim an unexecuted gate, missing script, or manual check passed automatically.
- If Chrome/Chromium, FFmpeg/FFprobe, `ELEVENLABS_API_KEY`, or a required input file is missing, report the exact missing prerequisite and stop the blocked operation.
- Retention benchmarks (`70%+` Viewed-vs-Swiped-Away, `>100%` AVD) are goals, not guarantees — never promise view rates, reach, or virality from a QA pass.
