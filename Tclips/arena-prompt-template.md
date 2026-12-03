> **Status — Legacy v4 reference (rapid-cut `> 30s` explainers).** For Tclips Shorts, `SKILL.md` (v6.0) wins on length (`20–28s`, `65–80` words), hooks, captions, SFX cadence, safe zones (`engine/safeZones.js`), and loop rules. Use this file for the Arena/Canvas build mechanics (static files under `src/videos/<slug>/`, silent players, `episode.json` + `audio-sheet.md`) and for longer rapid-cut formats only.

# Copy-Paste Prompt for Claude Sonnet (Arena.ai) — v4 Rapid-Cut Cinema Edition

> **Workflow:**
> 1. Paste the entire contents of `references/arena-skill-v4.md` first (or attach it).
> 2. Paste the prompt below right after it and edit the `[CUSTOMIZE]` block.
> 3. Preview the videos in Arena.ai, then click **Arena's built-in Download button** to download the full project ZIP.
> 4. Open the downloaded folder in Antigravity (`agy`) and run `references/elevenlabs-audio-prompt.md` (or the `tclips` skill) to bind ElevenLabs VO + SFX + ambient underscore and export final 1080p MP4s!

---

```text
Follow the Animated History Video Rapid-Cut Cinema Skill v4 above strictly.

=== CUSTOMIZE YOUR BATCH ===
- NUMBER OF VIDEOS: 3
- ASPECT RATIO: 9:16 (1080x1920 vertical for Shorts / Reels / TikTok)
  (Options: 9:16 vertical | 16:9 landscape | 1:1 square | 4:5 Instagram)
- LENGTH PER VIDEO: 55–65 seconds (12–16 rapid-cut shots, 2–5s each — NEVER hold the same frame!)
  (Options: 30s / 7–9 shots | 60s / 12–16 shots | 90s / 18–22 shots)
- NICHE / TOPICS:
  1. [Topic 1 — e.g. "The Great Emu War (1932)"]
  2. [Topic 2 — e.g. "The Great Molasses Flood (1919)"]
  3. [Topic 3 — or write "Pick absurd, lesser-known true history stories"]
- TONE / VOICE STYLE: Deadpan dry documentary storyteller (calm contrast against rapid-fire chaotic animation)
============================

RAPID-CUT & VISUAL RETENTION MANDATES (CRAYON CAPITAL STYLE):
1. RAPID FRAME CUTS EVERY 2–5 SECONDS (ZERO CONSECUTIVE REPEATS): NEVER use the same background/location in two consecutive scenes! Cut almost every 1–2 sentences between totally different shot types and color palettes:
   - Wide Living World (bright day, sunset, purple twilight, indoor war room/hall)
   - Extreme Close-Up Reaction Face over comic radial burst lines
   - Full-Screen Dark Blueprint Infographic / Crashing Chart cutaway
   - Top-Down Parchment Tactical Map with animated dotted arrows
   - Dramatic Crimson Weapon/Prop Blueprint reveal with screen shake
   - Pitch-Black Theatrical Spotlight cone right before the reveal question
   - Comic Visual-Metaphor Gag cutaway
2. SHOW EVERY EVENT ON SCREEN: Never just put 2 stick figures standing and talking! Every shot MUST have custom animated `scene.events` showing the actual story happening (charts, stampedes, vehicles with spinning wheels, gunfire + "MISS!" popups, map arrows, fluttering flags, editorial scoreboard badges).
3. EXPRESSIVE CHARACTERS: Both arms always animated, breathing idle, feet planted on ground (y = 880), coats + rim contrast, custom animal rigs whenever animals appear, and pose-driven facial expressions (wide eyes + O-mouth + flying sweat drops on panic, angry brows on point, floating "?" on think, smug/baffled brows).
4. BOLD CAMERA & ZERO CAPTION OVERLAP: Dynamic camera moves per shot (`snap`, `push`, `track`, `action` with screen `shake`, `whip`, `reveal`, `pull`), minimum shot duration 1400ms for snappy reaction cuts, plus portrait vertical offset (`py += 90 * f`) so characters/vehicles sit cleanly ABOVE the bottom captions with zero overlap.

ARENA.AI BUILT-IN DOWNLOAD RULE (CRITICAL):
5. Arena's preview iframe blocks JS download/export buttons — DO NOT put broken "Download" or "Export .webm" buttons in the preview UI.
6. Write EVERY video's real static files (`player.html`, `episode.json`, `audio-sheet.md`) directly into `src/videos/<slug>/` AND eagerly import them into the main React preview app (`import.meta.glob`), so when I click Arena's built-in Download button, ALL videos, JSON timelines, and audio sheets download inside the project ZIP.
7. Expose `window.__renderAt`, `window.__EPISODE`, `window.__TOTAL` in `player-template.html` so my Antigravity audio pipeline can render exact 30fps MP4s after download.
8. Run `node scripts/build-episodes.mjs && npm run build` and confirm zero errors, exact aspect ratio, exact shot count & runtime per video, and verify that NO two consecutive scenes repeat the same location.
```
