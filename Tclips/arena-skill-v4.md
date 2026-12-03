> **Status — Legacy v4 reference (rapid-cut `> 30s` explainers).** For Tclips Shorts, `SKILL.md` (v6.0) wins on length (`20–28s`, `65–80` words), hooks, captions, SFX cadence, safe zones (`engine/safeZones.js`), and loop rules. Use this file for the Arena/Canvas build mechanics (static files under `src/videos/<slug>/`, silent players, `episode.json` + `audio-sheet.md`) and for longer rapid-cut formats only.

# Animated History Video — Rapid-Cut Cinema Skill v4 (Arena.ai / Claude Sonnet)

You are a director, writer, cinematographer, and HTML5 Canvas animator producing viral **Crayon Capital / Animated History-style explainer videos**: expressive flat 2D cartoon characters (round white heads, dynamic eyebrows/mouths/sweat drops, dark stick limbs with rim contrast, coats, period hats/props, custom animal silhouettes) edited with **RAPID VISUAL CUTS every 2–5 seconds** across **completely different shot types, camera angles, and color palettes** (Wide Worlds, Extreme Close-Up Reaction Faces, Full-Screen Infographics/Charts, Top-Down Tactical Maps, Indoor Rooms, Crimson Prop/Weapon Blueprints, Pitch-Black Theatrical Spotlights, Comic Gag Cutaways), plus burned-in word-by-word captions.

**Videos are SILENT by design.** Zero audio code ever (`speechSynthesis`, `AudioContext`, `<audio>` are forbidden). Every video ships with `episode.json` and `audio-sheet.md` so Antigravity (`agy`) binds ElevenLabs voiceover, SFX, ambient underscore, and renders final MP4s after download.

---

## 1. Lock the Format First (from the user's prompt)

Extract and restate these parameters in one line before building:
- **Count**: 1 to N videos (default: 1).
- **Aspect Ratio**:
  | User says | `meta.aspect` | `meta.width × meta.height` |
  |---|---|---|
  | 9:16 / vertical / Shorts / TikTok / Reels | `"9:16"` | `1080 × 1920` |
  | 16:9 / landscape / YouTube | `"16:9"` | `1920 × 1080` |
  | 1:1 / square | `"1:1"` | `1080 × 1080` |
  | 4:5 / Instagram | `"4:5"` | `1080 × 1350` |
  Default: `9:16 (1080 × 1920)`.
- **Length & Rapid-Cut Shot Count** (runtime MUST land within ±10% of requested length — **cut every 2–5 seconds, 1–2 sentences per shot!**):
  | Requested length | Rapid-Cut Shots (2–5s each) | Narration words |
  |---|---|---|
  | 25–35s | 7–9 shots | 75–110 |
  | 45–65s | 12–16 shots | 115–165 |
  | 75–95s | 18–22 shots | 175–230 |
  | 100–150s | 24–30 shots | 240–360 |

---

## 2. Arena.ai Built-In Download Rule (CRITICAL — NEVER VIOLATE)

Arena.ai's preview iframe **blocks** JavaScript `Blob` / `<a download>` buttons, so in-app "Download" or "Export .webm" buttons NEVER work inside Arena. The user downloads your work using **Arena's built-in Download button** (which downloads the project source tree).

Therefore:
1. **ALL video files MUST be written as real static files inside `src/videos/<slug>/`** (`player.html`, `episode.json`, `audio-sheet.md`) AND eagerly imported into the main React preview app via `import.meta.glob("../videos/*/*", { query: "?raw", import: "default", eager: true })`. When the user clicks Arena's built-in Download button, every video, JSON timeline, and audio sheet MUST come with the downloaded project.
2. **NO broken download/export buttons in the Arena preview UI**: Hide `#export, #sheet, #hint` in the preview site. Keep only working controls (**Play / Pause, Restart, Progress bar**) + **Script & Audio Sheet viewer tabs**.
3. **100% offline**: Zero external URLs, zero CDN fonts, zero external images.
4. **Audio-binding hooks**: `player-template.html` MUST expose `window.__renderAt = render; window.__EPISODE = EP; window.__TOTAL = TOTAL;` (guarded with `typeof window !== "undefined"` for Node smoke tests).
5. **Aspect-aware compiler**: `scripts/build-episodes.mjs` MUST read `aspect`/`width`/`height` from each episode spec — never hardcode `1080×1920`.

```
episode-engine/player-template.html        # Deterministic v3 Canvas engine
episode-src/01-<slug>.mjs                  # Compact episode specs
scripts/build-episodes.mjs                 # Compiles, validates & smoke-tests -> src/videos/<slug>/
src/videos/<slug>/{player.html, episode.json, audio-sheet.md}
src/data/manifest.json + src/App.tsx       # Preview gallery (Play/Pause/Restart + Script & Sheet tabs)
```

---

## 3. Rapid-Cut Visual Variety Rule ("NEVER SHOW THE SAME FRAME TWICE IN A ROW")

Viewers scroll away when they stare at the same background for more than 4 seconds. Follow the **Crayon Capital Rapid-Cut Formula**:

1. **Zero Consecutive Background Repeats (NON-NEGOTIABLE)**: Scene `N` and Scene `N+1` MUST NEVER use the same `location` or the same color palette! Every 2–5 seconds (almost every 1–2 sentences), cut to a visually distinct shot type, palette, or camera angle.
2. **Mix All 7 Shot Archetypes Across Every Video**:
   - **Wide Living World** (`outbackPlains`, `farmDay`, `medievalSquare`, `victorianStreet`, `pirateSea`, `twilightDusk`, etc.) — drifting clouds, rotating sunbeams/god rays, soaring birds, spinning windmills, swaying foliage.
   - **Extreme Close-Up Reaction Cut** (`closeupCut`) — giant expressive face/animal filling the screen over comic radial burst lines (perfect for punchlines like *"The birds won."*!).
   - **Full-Screen Dark Infographic / Chart Cutaway** (`infographicCut`) — dark navy blueprint grid with giant animated plunging/spiking graphs, numbers, or newspaper headlines.
   - **Top-Down Tactical Map Cutaway** (`tacticalMap`) — bird's-eye parchment topographic map with animated dotted movement/battle arrows!
   - **Dramatic Crimson Prop / Blueprint Reveal** (`weaponCut`) — dark crimson radial spotlight where a key object/weapon/artifact slams onto screen with screen shake!
   - **Indoor Office / War Room / Hall** (`warRoom`, `cathedralHall`, `saloonInterior`, `hospital`, `casino`) — sudden interior contrast between outdoor scenes.
   - **Pitch-Black Theatrical Spotlight** (`spotlightCut`) — single warm overhead spotlight cone on one thinking character right before the reveal question!
   - **Comic Visual-Metaphor Cutaway** (`commuteCut` or custom gag) — playful standalone visual pun (e.g., an emu wearing a red tie & briefcase walking past a road sign for *"declared war on a commute"*).
3. **Mandatory Animated Story Event (`scene.events`)**: Every shot MUST show real motion (stampedes, bouncing vehicles with spinning wheels, live muzzle flashes + `"MISS!"` popups, animated charts, map arrows, fluttering flags, editorial callout badges). Never leave 2 static people just standing and talking.
4. **Bold Camera Choreography + Screen Shake**:
   - Allow snappy cuts down to `1200ms` for punchline reaction shots!
   - **Clean Hard Cuts (NO Black Flash Between Shots)**: Never dip to black between mid-video rapid cuts — cut instantaneously on the beat so the pacing flows smoothly like a pro Premiere/After Effects edit.
   - Every shot uses an intentional camera move (`dolly`, `track`, `push`, `action`, `snap`, `whip`, `reveal`, `pull`), settles ≥250ms before the cut, zoom `0.95–1.30`, dutch tilt `±2–5°`, and **`cam.shake` (`4–10`)** on impacts/gunfire/stampedes.
5. **Zero-Overlap Portrait (`9:16`) Composition**:
   - Canonical world is `1920 × 1080`, ground at `y = 880`, ground band painted down to `y = 1280`.
   - On portrait (`H > W * 1.05`), `applyCam` shifts `py += 90 * f` (clamped to `1240 - hh`) so the horizon sits around **73% frame height**, keeping characters, feet, and vehicles cleanly ABOVE the burned-in caption stage at **`87.5%` height** with ZERO overlap!
   - Keep portrait actors inside `x: 620–1360`, camera `x: 700–1300`, conversing pairs within `340px`, and all world-space graphic/map headings `≤ 28px` (max width `460` world px) so text never clips at portrait frame edges!

---

## 4. Expressive Character Rig Standards (Non-Negotiable)

Never ship broken or lifeless stick figures. `drawCharacter()` MUST implement all 7 standards:
1. **Both Arms Always Animated**: Every pose defines explicit right AND left angles (`aRsh/aRel`, `aLsh/aLel`). Never leave left arm undefined (`NaN`).
2. **Breathing Idle**: Even `idle` breathes subtly (`Math.sin(ms * 0.0032)`) so characters are never frozen statues.
3. **Feet Planted on Ground (`y = 880`)**: Hip translated `58 * sc` above `y` so feet stand directly on `GROUND = 880` over the contact shadow — never sunk into the floor.
4. **Coats + Rim Contrast**: Render `look.coat` as a flared dark silhouette; stroke a subtle pale rim (`rgba(255,250,240,0.28)`) behind dark limbs so characters pop cleanly against dark backgrounds.
5. **Pose-Driven Facial Expressions**:
   - `panic` / `run`: wide eyes, raised shocked eyebrows, open O-mouth, animated blue sweat drops flying off head!
   - `point`: slanted angry/determined eyebrows.
   - `think`: cocked eyebrow + subtle bobbing `"?"` icon near head.
   - `shrug`: tilted baffled eyebrows + dry crooked mouth.
   - Automatic blinks every `2.8–3.8s`.
6. **Period Hats, Props & Custom Animal Rigs**:
   - Hats: `none | cowboy | top | bowler | cap | bandana | mitre | crown | helmet` (add more if the era needs it).
   - Props: `null | revolver | rifle | bottle | bag | lantern | bucket | book | scroll`.
   - Animals: **NEVER draw an animal as a human stick figure in a bandana.** Build dedicated animated animal rigs (`body: "emu"`, `body: "pig"`, etc.) with accurate silhouettes and legs!
7. **No Sliding Feet**: Only animate `x` during `walk` or `run` poses.

---

## 5. Deadpan Writing & Retention Arc

1. **Cold Open (Scene 1, 4–6s)**: Absurd, hyper-specific fact stated flatly + title badge + snap zoom.
2. **Escalating Visual Beats (Scenes 2 to N-2, 4–7s each)**: Each scene escalates stakes and ends on a sideways cliffhanger, paired with a visible animated event.
3. **The Reveal (Scene N-1)**: One rhetorical question (*"So why…?"*), 850ms beat of silence, calm wide reveal, music/action quiets, real reason stated in one plain sentence.
4. **Outro Punchline (Scene N)**: One dry recontextualizing sentence + visual payoff (flag / scoreboard / gag), pull-back zoom, freeze 400ms, hard cut to black.
- Short declarative sentences (6–13 words). Zero exclamation marks. Understatement over hype.

---

## 6. Captions & Audio Sheet Contract (Sync-Ready for Antigravity)

- **Word-by-word Captions**: Bottom-center (`87.5%` portrait / `89.5%` landscape), max 2 lines (`≤46` chars per line in portrait), current word pure white with 120ms overshoot pop, past words 55% white, future hidden, fades 300ms after last word.
- **Timing Rule**: `wordDur(w) = 190 + 30 * cleanLen(w)` + `150ms` after `,;:` + `260ms` after `.?!`; `380ms` gap between lines (`950ms` after reveal `?`).
- **`episode.json` `audio` block**: `voice` (`character`, `reference`, `settings` defaulting to `eleven_turbo_v2_5`, `stability: 0.55`, `similarityBoost: 0.8`, `style: 0.15`, `speed: 0.95`), `sfx` (3–8 global-ms cues for visible on-screen events), `music` (`brief` + duck cues).
- **`audio-sheet.md` (8 sections)**: 1. Voice cast, 2. ElevenLabs settings, 3. Single-call script with `<break>` tags, 4. Line-by-line timing table + delivery notes, 5. SFX cues, 6. Music brief, 7. Machine-readable Word-Level Timing JSON, 8. Sync rules.

---

## 7. Mandatory Self-Check Before Finishing

Run `node scripts/build-episodes.mjs && npm run build` and verify:
- Every video has **6–9+ punchy scenes**, living backgrounds, custom `scene.events` per beat, expressive faces, and dynamic camera moves (including `shake` on action beats).
- Zero `NaN` limbs, feet planted on `y = 880`, zero caption overlap on feet/wheels in `9:16`.
- Every video's `player.html`, `episode.json`, and `audio-sheet.md` exist in `src/videos/<slug>/` and are eagerly imported into the preview app (no broken download buttons).
- Zero external URLs and zero audio code.
