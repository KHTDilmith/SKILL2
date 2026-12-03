# Tclips — High-Retention Stickman Shorts AI Agent Skill Pack (`v6.1`)

A self-contained **`20–28s` (`65–80 words`) short-form animated stickman storytelling system** for YouTube Shorts, Facebook Reels, Instagram Reels, and TikTok (`9:16`, `1080×1920`, `30fps`). This skill pack ships a **standalone HTML Canvas + Node.js + Chrome/Chromium + FFmpeg + ElevenLabs pipeline** (with no root `package.json` and no Remotion app required), while its storytelling, Frame-0 kinetic action, caption, safe-zone, and QA standards also apply seamlessly inside a **pre-existing external Remotion workspace**.

Targets **`70%+` Viewed-vs-Swiped-Away** and **`>100%` Average View Duration** as aspirational benchmarks (not guarantees) through mid-impact Frame-0 hooks (whip entry + `0ms` crash-zoom + unzoomed HUD banner), non-spoiler `0–3s` conflict/number/question hooks (Banner Question ≠ First Spoken Fact), `0–5s` open loops, `10–14s` organic re-hooks, last-3s twists, phrase-boundary 1-keyword captions, `2–3s` visual pacing, dynamic `-14 LUFS` audio with SFX every `3–4s`, seamless grammatical looping, cross-video originality + 2-source fact-checking (`sources.md`), and a mandatory **9-point Pre-Render Self-Check**.

Drop this single folder (`.agents/skills/tclips/`) into **any empty workspace** (or `~/.agents/skills/tclips/`) and your AI coding agent has everything needed to brainstorm, animate, generate minimal-footprint captions, render programmatic code-only thumbnails, mix broadcast `-14 LUFS / 48kHz` audio with stems, pass automated QA, and export ready-to-publish YouTube & Facebook bundles.

---

## Pipeline Boundary (Standalone Canvas Pack vs. External Remotion Repos)
- **Bundled Standalone Pipeline (Default in an empty workspace):** The runnable files in this pack are a deterministic HTML Canvas player (`engine/player-template.html`), a Node.js episode compiler (`engine/build-episodes.mjs`, Node built-ins only — no `npm install` or root `package.json`), ElevenLabs audio binder (`scripts/bind-audio.mjs`), Chrome/FFmpeg render wrapper (`scripts/render.sh`), thumbnail renderer (`scripts/render-thumbnail.mjs`), QA checker (`scripts/qa.sh` / `scripts/qa.mjs`), and publish-pack generator (`scripts/make-publish-pack.mjs`).
- **Pre-Existing Remotion Workspaces:** If you drop this skill into an already-configured Remotion repository, keep that repo's existing `.spec.json` schema, `src/remotion/layout/safeZoneGrid.ts`, unzoomed `impactTitle` HUD layer in `EpisodeComposition.tsx`, and npm/Python QA scripts (`npm run validate`, `sync:audio`, `render:remotion`, `py shorts_qa.py`, `npm run qa`). Do not migrate the standalone Canvas pack to Remotion or assume those external scripts exist in an empty workspace.

---

## Prerequisites on Your Machine
1. **Node.js 20+** (`node` on PATH, or set `NODE_BIN`)
2. **Google Chrome, Microsoft Edge, Brave, or Chromium** (auto-detected on Windows, macOS, and Linux, or set `CHROME_PATH`)
3. **FFmpeg & FFprobe** (`ffmpeg` and `ffprobe` on PATH)
4. **ElevenLabs API Key** *(only needed when synthesizing voiceover/SFX)*: set `ELEVENLABS_API_KEY` in your OS environment variables — never hardcode, print, or commit it.

---

## Quickstart (Even in a Brand-New Empty Folder!)

### Option A — Tell Your AI Agent Directly
Drop `.agents/skills/tclips/` into your project (or `~/.agents/skills/tclips/`) and ask:
> *"Start a new Tclips video"*

The agent will automatically read `SKILL.md`, run the **Phase 0 Multi-Genre Kickoff Interview** (Comedy, History, Facts, Animals/Nature, Education/Science, Dramatic Storytelling, or Mixed), scaffold the workspace with `scripts/init-project.mjs` (or use your existing Remotion workspace), author the episode, render both YouTube and Facebook masters + programmatic thumbnail + `README.md`, and run automated QA.

### Option B — Manual 1-Command Workspace Bootstrap (Standalone Canvas)
```bash
node .agents/skills/tclips/scripts/init-project.mjs
```
Then build, render, QA, and draft a publish pack for any episode spec in `episode-src/`:
```bash
node scripts/build-episodes.mjs
bash scripts/render.sh <slug> --platforms yt,fb --music "music/Sneaky Snitch.mp3" --cover
node scripts/render-thumbnail.mjs <slug> --variant all --line1 "LINE ONE" --line2 "LINE TWO"
bash scripts/qa.sh "out/<Video Title>/yt/<Video Title> - YT.mp4" src/videos/<slug>/episode.json
node scripts/make-publish-pack.mjs <slug> --music "Sneaky Snitch"
```
*(Review and verify the generated `out/<Video Title>/README.md` titles, tags, sources, pinned question, and music license before publishing.)*

---

## Customizing for Your Own Channel
Want to use this production system for a different channel name or branding?
1. Replace the 5 files inside `assets/brand/` (`tclips-logo.jpg`, `tclips-banner-yt.jpg`, `tclips-cover-fb.jpg`, `yt-logo.png`, `fb-logo.png`) with your own logo and covers using the same filenames.
2. Add your own royalty-free music tracks into `music/` (always verify the actual track file and license before publishing).
3. Keep `SKILL.md` and `playbooks/*.md` as your reusable creative & technical standards.

---

## Included Inside This Skill Pack
- `SKILL.md` — Master High-Retention Stickman History & Facts Shorts System (`v6.1`)
- `playbooks/` — 7 modular playbooks:
  1. `storytelling-and-hooks.md` — `0–3s` non-spoiler hooks (3 options, Banner ≠ Voice, `6–10w` `< 2.5s` first line), `65–80w` / `20–28s` arc (`Hook → Setup → 10–14s Re-Hook → Callback → Last-3s Twist & Punchline`), `0–5s` open loop, `<=2s` grammatical loop ending, R11/R12 packaging
  2. `small-mistake-big-consequence.md` — Two-Producer review, cross-video originality, `>=1` non-Wikipedia angle, 2-source fact-checking (`sources.md`) & fact-vs-fiction firewall
  3. `animation-and-visuals.md` — Mid-impact Frame-0 whip/crash-zoom + unzoomed HUD banners, visual event every `2–3s` (`100%→115%` zoom punches, shakes, cutaways, reactions), `<=3s` pose holds, zero similar consecutive scenes, `>=6%` (`>=115px`) upper-middle banners, Canvas (`engine/safeZones.js`) & Remotion (`safeZoneGrid.ts`) safe-zone grids
  4. `caption-design.md` — `2–4 word` phrase-boundary captions (never splitting numbers+units or titles+names), 1 accent keyword per caption, verbatim VO sync
  5. `audio-and-sound.md` — SFX every `3–4s`, `0.3–0.5s` pause/music drop before punchline, VO ducking, dynamic `-14 LUFS`, em-dash sanitization
  6. `thumbnail-design.md` — Code-only `1080×1920` programmatic thumbnails inside safe zones & `180×320` mobile QA
  7. `quality-control.md` — Mandatory 9-point Pre-Render Self-Check & Post-Render QA using `node scripts/build-episodes.mjs` + `bash scripts/qa.sh` in the bundled Canvas pipeline (or workspace Remotion QA `npm run validate` / `shorts_qa.py` / `npm run qa` only when present), plus frame safe-zone audit, `-14 LUFS` verification & honest reporting
- `engine/`, `scripts/`, `assets/`, `examples/`, `templates/`, `references/`, `CHANGELOG.md`

---

## Source of Truth & Troubleshooting
- **Safe zones:** Your active engine's safe-zone file wins — `engine/safeZones.js` (copied to `src/platform/safeZones.js`) for the Bundled Canvas pipeline, or `src/remotion/layout/safeZoneGrid.ts` for a pre-existing Remotion workspace. Both stay inside the outer YouTube UI limits (`y: 150–1440px`, `x <= 960px`).
- **Legacy v4 files:** `arena-skill-v4.md`, `arena-prompt-template.md`, and `elevenlabs-audio-prompt.md` exist at the folder root **and** in `references/` (identical copies, kept for backward compatibility). They describe the older `> 30s` rapid-cut format; for Shorts, `SKILL.md` (`v6.1`) rules win.
- **Missing prerequisite or script?** If `ELEVENLABS_API_KEY`, `ffmpeg`/`ffprobe`, a Chromium-based browser, or an external Remotion script is missing, stop and report the exact blocker — never fabricate or claim a render/QA pass that did not run. See `SKILL.md` Section 6 for the full fallback table.
