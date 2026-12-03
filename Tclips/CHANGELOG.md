# Tclips Skill — Changelog

## v6.1 — Unified Merge: Frame-0 Kinetic Action + Dual-Engine Safe Zones + `v6.0.1` Reliability Patch
- **Merged Frame-0 Kinetic Action & Unzoomed HUD Banner Standard (`SKILL.md`, `playbooks/animation-and-visuals.md`, `playbooks/storytelling-and-hooks.md`, `playbooks/small-mistake-big-consequence.md`, `playbooks/quality-control.md`):**
  - Preserved the zero-static-opening Frame-0 mandate (`whip-left`/`whip-right` dynamic entry + immediate `0ms` camera crash-zoom `1.00 → 1.18..1.24` + impact burst/screen shake within `0.20–0.45s`) and unzoomed safe-zone HUD banner layer (`EpisodeComposition.tsx` outside `<CameraRig>`) so aggressive crash-zooms never clip headline borders.
- **Reconciled Dual-Engine Safe Zones (`SKILL.md`, `playbooks/animation-and-visuals.md`, `playbooks/caption-design.md`, `playbooks/thumbnail-design.md`, `playbooks/quality-control.md`, `README.md`):**
  - Documented both authoritative safe-zone sources cleanly side-by-side without contradicting either engine: **Bundled Canvas** (`engine/safeZones.js`: `y: 160–1380`, `x <= 934`, `TITLE_BAND 190–430`, `CAPTION_BAND 1000–1345`, `MAX_BOX_WIDTH 800`) and **Existing Remotion** (`src/remotion/layout/safeZoneGrid.ts`: `TEXT_SAFE_BOUNDS y: 150–1440 / x: 60–960`, `BANNER_ZONE y: 220–540` unzoomed HUD, `STAGE groundY: 1230`, `CAPTION_ZONE y: 1265–1415 / x: 60–940`), both inside universal YouTube UI limits (`y: 150–1440`, `x <= 960`).
- **Unified Loop Honesty & Benchmark Language (`SKILL.md`, `playbooks/storytelling-and-hooks.md`, `playbooks/quality-control.md`):**
  - Aligned `storytelling-and-hooks.md` with `SKILL.md` so retention targets (`70%+` / `>100%`) are consistently framed as aspirational benchmarks (not guarantees), and unified the factual honesty guardrail (*never distort a historical fact to force a grammatical loop*).
- **Included All `v6.0.1` Consistency, Pipeline Boundary, Compiler & Publish-Pack Fixes:**
  - Restored Phase 0 Kickoff Intake, added Section 6 Failure Handling & Fallbacks, fixed `engine/build-episodes.mjs` runtime gate (`20s–2min`), aligned `scripts/make-publish-pack.mjs` and packaging templates with Rule 8 (no hashtags in titles, `<= 60` char cap, `3–5` description hashtags, `<= 500` char tags, license checks), added `rehookNote` & `6–10w` hook budget consistency, added legacy v4 precedence & ElevenLabs error-handling guardrails, and synced root copies + `.agents/skills/tclips/` mirror to 100% SHA parity.

## v6.0.1 — Consistency, Pipeline Boundary & Reliability Patch
- **Canvas vs. Remotion pipeline boundary:** Clarified across `SKILL.md`, `README.md`, and `playbooks/quality-control.md` that this skill pack ships a standalone **HTML Canvas + Node.js/Chrome/FFmpeg/ElevenLabs** pipeline (`episode-src/<slug>.mjs`, `build-episodes.mjs`, `render.sh`, `qa.sh`, `make-publish-pack.mjs`) with no root `package.json`, while Remotion commands (`src/episodes/<slug>.spec.json`, `npm run validate`, `sync:audio`, `render:remotion`, `py shorts_qa.py`) apply only inside a pre-existing Remotion workspace. Framed `70%+` / `>100%` retention targets as aspirational benchmarks (not guarantees) and added an explicit **Report Honestly** QA rule.
- **Compiler runtime gate fixed (`engine/build-episodes.mjs`):** Updated `validate()` to accept the current `20–28s` Shorts format cleanly without a dead zone: errors outside `20s–2min` (`< 20000ms` or `> 120000ms`) and emits a warning above `28500ms` pointing to `--allow-extended` in `qa.mjs` for intentionally longer legacy episodes.
- **Publish-pack generator aligned with Rule 8 (`scripts/make-publish-pack.mjs`):** Removed `#shorts`/hashtags from generated YouTube titles, added word-boundary `<= 60` char title capping, capped YouTube & Facebook descriptions to `3–5` hashtags (preserving `#Shorts` on YT and blocking `#Shorts` on FB), kept YouTube tags `<= 500` chars, added a license-verification reminder for custom tracks, and preserved all 6 multi-genre profiles intact.
- **Synced `.agents/skills/tclips/` mirror (`v3.0 → v6.0.1`):** Mirrored all upgraded docs, all 7 playbooks (including previously missing `playbooks/small-mistake-big-consequence.md`), all 4 references, `templates/posting-pack.md`, `engine/build-episodes.mjs`, `scripts/qa.mjs` (`v3.0 → v5.0`), and `scripts/make-publish-pack.mjs` into `.agents/skills/tclips/` with SHA256 parity.
- **Hook word budget:** Fixed the `6–8 word` first-line rule that contradicted its own `9–10 word` examples; now `6–10 words`, `< 2.5s` target, `2.8s` hard cap. Beat-sheet hook budget corrected to `~7–10w`.
- **Re-hook rule:** Replaced the unreachable "skip if `< 20s`" condition with a single valid skip reason and a mandatory `rehookNote`, so the self-check and the script rules no longer conflict.
- **Phase 0 restored:** Re-added the compact Kickoff Intake (genre, topic, platforms, music, defaults) that `README.md` promised but `SKILL.md` no longer contained.
- **Failure handling:** Added a fallback table (validation loops, missing workspace scripts, source shortfalls, VO runtime drift, missing prerequisites, ElevenLabs HTTP errors, missing music, QA failures, safe-zone lint, thumbnail readability).
- **Packaging templates aligned with Rule 8:** `posting-pack.md` and `publishing-templates.md` no longer put hashtags in titles, add anti-padding/license-verification notes, cap hashtags at `3–5` (fixing `#HistoryShorts → #HistoryReels` on FB), require `8–12` tags, add source/pinned-comment/credit rules, and drop the "60 seconds" claim.
- **Legacy v4 files:** Added precedence banners to `arena-skill-v4.md`, `arena-prompt-template.md`, and `elevenlabs-audio-prompt.md` (root and `references/` copies kept identical) and added ElevenLabs error-handling guardrails.

## v6.0 — 70%+ Viewed & >100% Loop AVD Retention Overhaul (`20–28s`, `65–80w`, Non-Spoiler Hooks & 9-Point Self-Check)
- **Hook Overhaul (`0–3s`):** Replaced spoiler/summary openings with `[shocking specific number or action] + [unresolved tension]`, mandated writing **3 hook options** per video and picking the strongest, banned payoff spoilers in `0–3s`, and enforced **Banner Question ≠ First Spoken Fact** complementarity.
- **Tighter Script & Structure (`65–80 words`, `20–28s`):** Tightened from `30–36s` (`75–105w`) to **`20–28s`** (`65–80w`, `6–10w` sentences), replaced mid-video twist spoilers with **`Hook → Escalation → Twist → Punchline`** where the twist/payoff lands strictly in the **last 3 seconds**, mandated a **`0–5s` open loop** answered only at the end, and banned consecutive repetitive beats.
- **Pacing, Banners & YouTube Safe Zones:** Enforced a visual event every `2–3s` (including `100%→115%` zoom punches, shakes, cutaways, reactions), `<= 3.0s` max character pose hold, zero similar consecutive scenes, phone-readable upper-middle banners (`>= 6%` screen height = `>= 115px`), and strict safe zones for all text (`>= 150px` top, above bottom `480px` / `y <= 1440px`, left of right `120px` / `x <= 960px`).
- **Phrase-Boundary 1-Keyword Captions:** Updated `<CaptionOverlay>` rules and `captionChunker.ts` so `2–4 word` captions always break at natural phrase boundaries, never split numbers from units (`"12,150 pudding cups"`) or names from titles, highlight **at most 1 keyword per caption** (numbers & emotional words first), and match spoken VO word for word.
- **SFX Density, Pre-Punchline Drop & Dynamic `-14 LUFS`:** Added `cash-register` & `crowd-gasp` SFX, mandated SFX at least every `3–4s`, a `0.3–0.5s` pause/music drop right before the punchline, and dynamic (`LRA ~6–12`, non-flat) `-14 LUFS` loudness.
- **Seamless Loop, Originality & Mandatory 9-Point Pre-Render Self-Check:** Mandated `<= 2s` punchline endings flowing grammatically into Sentence 1, cross-video palette/camera/outfit variety + `>= 1` non-Wikipedia angle + verified `sources.md`, and upgraded `validate-episode.mjs`, `shorts_qa.py`, and `qa.mjs` to enforce the 9-point Pre-Render Self-Check before rendering.

## v5.3 — "Small Mistake, Big Consequence" Format, Two-Producer Review & `sources.md` Standard
- **New Reusable Playbook (`playbooks/small-mistake-big-consequence.md`):**
  - Codified Tclips' signature **"Small Mistake / Small Trigger → Immediate Problem → Causal Rising Stakes → Unexpected Truthful Payoff"** beat sheet template.
  - Added the mandatory **Two-Producer Adversarial Review** (2-round debate between Retention-First Shorts Producer A and History-Documentary / Visual-Editorial Producer B, with a 6-criteria rubric where **factual reliability is PASS/FAIL**).
  - Added the **`sources.md` Two-Source Verification Standard** (>= 2 credible independent sources, preferably including a primary source/archive, claim-to-URL mapping + description-ready source list) and **Causal Honesty Rule** (never invent mistakes/quotes or exaggerate causality; explicitly note contributing causes).
  - Added **Fact vs. Fiction Adaptation Guidelines** (how to adapt the causal arc for clearly labeled fiction/alternate-history without ever blurring fact and fiction).
- **Updated `SKILL.md`, `storytelling-and-hooks.md`, `animation-and-visuals.md`, `quality-control.md`, `README.md`:**
  - Enforced **Purposeful Causal Visuals** (every middle beat happens *because of* the previous beat; maps/timelines/objects/documents used only when they clarify cause-and-effect).
  - Refined **Ending Discipline** (answer the hook's exact question and let the reveal land; prefer natural pixel-identical `R7` loops when they fit, never force an awkward loop or tack on generic subscribe outros).
  - Added **Mute-First-3s MP4 Visual Audit** and **Honest Delivery Standard** (no virality promises, no claiming unverified checks or non-existent renders).

## v5.2 — ElevenLabs Em-Dash Sanitization & Number-Match Guardrail
- Added mandatory **ElevenLabs Em-Dash Sanitization** (`—` / `–` replaced with commas/periods in TTS input to prevent hallucinated extra syllables) and **Spoken-vs-Prop Number Match** verification across `SKILL.md`, `playbooks/audio-and-sound.md`, `playbooks/quality-control.md`, `scripts/sync-elevenlabs.mjs`, and `scripts/validate-episode.mjs`.

## v5.1 — Final R2–R12 Retention Merge & `shorts_qa.py` Automated Post-Render Gate
- **Merged Final Retention Standards (`SKILL.md`, `playbooks/*`, `scripts/validate-episode.mjs`):**
  - Updated target duration to **`30–36s`** (hard max **`40s`**) and **`~80–105 words`** while keeping expressive `<CharacterRig>`, `<CameraRig>`, and locked `68%–75%` `<CaptionOverlay>` identity.
  - **R2 (Full Claim on Frame 0):** Mandated complete impossible claim as bold scannable text on Frame 0 for muted scrollers.
  - **R3 (Motion `< 500ms`):** Mandated stamp slam, fast zoom, or wipe before `t = 0.5s` alongside `0.0s` SFX.
  - **R4 & R5 (Visual Density & Anti-Patterns):** Real composition change every `2–3s` (`<= 4s` hard max), banned `>80%` consecutive layout overlap swaps, banned static holds `>2.5s` (continuous micro-motion required), and banned empty spotlight reveals without a scannable diegetic prop.
  - **R6 (Midpoint Payoff Tease):** Mandated one narration line + visual beat teasing the final twist between `t = 12s` and `t = 18s`.
  - **R7 (Pixel-Identical Loop & Audio Crossfade):** Locked last frame pixel-identical to Frame 0 (`EpisodeComposition.tsx`) and added `400ms` BGM self-crossfade (`SoundtrackManager.tsx`) with zero fade-out.
  - **R8 (Audio Energy):** Banned unintended audio valleys `> 3.0s` below `-35dB` RMS (preserving intentional `0.3s` cutouts).
  - **R11 & R12 (Packaging & Pinned Question):** Mandated clean public title (impossible claim + number/year, zero tool names or `"loop"`) and one arguable pinned comment question alongside every render.
- **Built `shorts_qa.py` Automated Post-Render Gate:** Grades every rendered MP4 out of 100 (`--min-score 80 --json qa_report.json`) across Format/Length, First-500ms Motion, Composition Gaps/Static Holds (`>2.5s` static / `>4.0s` `>80%` similarity), Loop Seam (Frame 0 vs last frame similarity + no end audio fade), and Audio Valleys (`>3.0s` below `-35dB`).

## v5.0 — 30-Second High-Retention Scroll-Stopper Architecture (70%+ Viewed / 90%+ Retention)
- **Hard Runtime & Word Count Cap (`SKILL.md`, `playbooks/storytelling-and-hooks.md`, `playbooks/quality-control.md`):**
  - Tightened target runtime from `45–50s` to **`28–35s`** (hard maximum **`36.0s`** unless explicitly overridden via `allowExtendedDuration: true` / `--allow-extended`).
  - Tightened script word count to **`70–95 words`** total—cutting all Wikipedia background and slow setup.
- **Frame-0 "Scroll-Stopper" Mandate (`SKILL.md`, `playbooks/storytelling-and-hooks.md`, `playbooks/animation-and-visuals.md`, `DiegeticProps.tsx`, `CameraRig.tsx`):**
  - Eliminated cold starts and fixed Remotion Frame-0 `spring({ frame: 0 }) === 0` prop invisibility so `slamAtLocalMs: 0` props and `zoomPunches` at `0ms` launch **already mid-action** with high contrast on Frame 0.
  - Enforced **Consequence-First** Sentence 1 (`0–2.5s`) + mandatory **`0.0s` Frame-0 SFX hit** (`sceneLeadMs = 0` on Scene 0) + new in-scene `impactTitle` and fast `<= 2s` `countdownTick` diegetic props.
  - Updated banned-opening logic to block date/bio/Did-you-know starts while permitting absurd numeric hooks (e.g., *"A war that lasted 38 minutes."*).
- **30-Second Escalation Arc & Early Twist (`10–14s`):**
  - Moved primary tension shift / twist from `18–25s` to **`10–14s`** (`0–2.5s` Consequence Hook → `2.5–9s` Tiny Trigger → `9–19s` Rapid Escalation + Early Twist → `19–27s` Concrete Payoff → `27–32s` Seamless Loop).
- **High-Density Visual Pacing (`1.5–2.5s` Beat Rule) & Expressive Character Identity:**
  - Enforced a deliberate visual beat every `1.5–2.5s` (zero static stretches `> 2.5s`), added per-scene `lightingShifts` beats in `SceneShell.tsx`, and locked expressive `<CharacterRig>` characters + diegetic props as the star (no faceless map/slideshow explainers).
- **Audio Energy & `0.3s` Cutout (`playbooks/audio-and-sound.md`, `volumeEnvelope.ts`, `SoundtrackManager.tsx`):**
  - Enforced `3–5 word` punchlines vs `7–10 word` escalation lines, crisp **`0.3s` (`300ms`) dead-silence music cutout** (plus optional `punchlineCutoutMs`) right before twist/punchline + reveal SFX hit, continuous `-6dB` to `-10dB` VO ducking, and expanded SFX bank (`hook-sting`, `impact-slam`, `cannon-pop`, `clock-tick`).
- **Automated Pre-Render Validation Gate (`scripts/validate-episode.mjs`, `scripts/sync-elevenlabs.mjs`, `scripts/render-remotion.mjs`, `.agents/skills/tclips/scripts/qa.mjs`):**
  - Added automated pre-flight & post-render enforcement rejecting drafts failing word count (`70–95`), duration (`<= 36s`), Frame-0 action/SFX, banned opening, early twist (`10–14s`), `<= 2.5s` visual beat density, character identity, ducking, or zero-outro rules.

## v4.2 — Meta / Facebook Reels Anti-Border & Full-Bleed 9:16 Compliance
- **Root-Caused & Eliminated Facebook's *"Your video has a border"* Distribution Penalty (`SKILL.md`, `playbooks/animation-and-visuals.md`, `playbooks/quality-control.md`):**
  - Banned flat solid dark bottom slabs (`y: 1240–1920`) below straight horizon lines; mandated textured, perspective-lit full-bleed flooring/ground all the way to `y = 1920`.
  - Banned dark vertical curtain/pillar bars along left/right edges (which trigger pillarbox classifiers).
  - Enforced `<CameraRig>` `baseZoomFrom >= 1.04` and `|whipX| + |shakeX| < overscan` (`<= 95px` inside `120px` overscan) so whip-pan transitions never expose black edge frames.
  - Capped edge vignette opacity at `<= 0.18` and replaced pitch-black spotlight edges with full-bleed textured low-key walls.

## v4.1 — Zero Stray Elements / Edge-Clipping Gate & Locked Remotion Production Standards
- **Added Mandatory Zero Stray Elements & Clean Edge Bounds Rule (`SKILL.md`, `playbooks/animation-and-visuals.md`, `playbooks/quality-control.md`):**
  - Requires `overflow: hidden` on all scene/camera containers, zero leftover placeholder or debug boxes (`SafeZoneDebugOverlay` strictly off in final renders), zero floating translucent rectangles or clipped geometric shapes on screen edges, and true SVG `<radialGradient>` halos instead of flat-opacity circles.
  - Requires pre-render PNG visual inspection across **every unique scene** checking all 4 screen edges before full MP4 export.
- **Locked In Verified Remotion v4 Production Standards:** In-media-res opening (zero date hooks), world-integrated diegetic data (zero PowerPoint grid slides), locked `68%–75%` caption anchor clear of props/heads/UI rails, 3-layer parallax + `<CameraRig>` + `spring()` expressive character states (`smug`, `shocked`, `nervous`, `whispering`), mid-video tension shift (`0.4s` music cutout + spotlight/tone change + `-6dB to -10dB` ducking), and zero verbal/static outro ending on a seamless loop back into Sentence 1.

## v4.0 — Remotion High-Retention Seamless-Loop & Diegetic Storytelling Upgrade
- **Storytelling & Retention Redesign (`SKILL.md`, `playbooks/storytelling-and-hooks.md`):**
  - Banned all date/year openings (*"In 1925..."*); mandated *in media res* Frame-0 openings (absurd contrast, bold claim, or immediate conflict).
  - Locked the **45–50s Five-Stage Retention Clock** (`0–3s` pattern-interrupt hook, `3–18s` impossible-stakes setup, `18–25s` psychological twist re-hook, `25–42s` climax & rapid consequences, `42–48s` seamless loop line bridging directly back into Sentence 1).
  - Banned verbal sign-offs (*"Enjoyed that? Hit like, share, and subscribe"*) and static end-cards (`brandEndCard`).
  - Enforced sentence-length contrast (mixing `2–4 word` punchlines with `9–12 word` buildups) and explicit `<break time="0.3s" />` pause markers before twists.
- **Diegetic Visuals, 3-Layer Parallax & Expressive Remotion Rigs (`playbooks/animation-and-visuals.md`):**
  - Banned empty "PowerPoint grid" stat slides (`infographicCut`); mandated world-integrated diegetic data props (stenciled beams, newspapers, stamped suitcases, station boards) and strict visual-to-narration continuity.
  - Defined `<CameraRig>` (handheld drift/slow zoom, `spring()` whip-pans, `1.0 -> 1.12x` zoom-punches, impact micro-shake), 3-layer parallax (`0.35x` BG / `1.0x` Midground / `1.25x` FG Atmosphere), and `spring()` `<CharacterRig>` with idle breathing and `smug`, `shocked`, `nervous`, and `whispering` facial states.
- **Strict Safe-Zone Grid & Locked `<CaptionOverlay>` (`playbooks/caption-design.md`):**
  - Locked Top 12% (`0–230px`) to minimal progress bar only, Bottom 22% & Right 15% to platform UI clearance, and `<CaptionOverlay>` to one consistent vertical zone (`68%–75%` height, `y: 1306–1440px`) with `2–4 words` max, `spring()` active-word scale-in, and color highlights strictly on key emotional nouns.
- **Automated SFX & Dynamic Audio Ducking (`playbooks/audio-and-sound.md`, `playbooks/quality-control.md`):**
  - Added automated whip-pan whooshes, paper/stamp slams, money beats, `18–25s` bass riser/hit, `-6dB to -10dB` VO music ducking, and a mandatory `0.4s` (`12-frame`) pre-twist hard music cutout.

## v3.0 — Universal Multi-Genre Creative Production System & 6 Modular Playbooks
- **Transformed Tclips from history-only to Universal Multi-Genre Creative Video Production:** Phase 0 now starts with **Step 0A: Content-Type Classification FIRST** (`Comedy`, `Historical Documentary`, `Interesting Facts`, `Animals & Nature`, `Education/Science/Tech`, `Dramatic/Suspense Storytelling`, `Mixed/Experimental`), adapting hook strategy, palette, pacing, animation energy, captions, sound design, ending type, thumbnail art direction, and fact-checking depth per video.
- **Added 6 Modular Playbooks inside `.agents/skills/tclips/playbooks/`** covering all 7 required disciplines (with `SKILL.md` as master Universal Video Production): `storytelling-and-hooks.md`, `thumbnail-design.md`, `caption-design.md`, `audio-and-sound.md`, `animation-and-visuals.md`, and `quality-control.md` — each documenting Purpose, When to use, Required inputs, Workflow, Technical requirements, Creative guidelines, Common mistakes, Quality checks, and Expected deliverables.
- **Engine Accuracy & Timing Upgrades (`player-template.html`):** `tacticalScatter` now supports custom `ev.dirs` (`4` or `6` arrows) and `ev.label` so visual map graphics always match spoken narration; `escalationCounter` locks cleanly onto its target value by `p = 0.72` so counters visibly land on their final number before scene cuts.
- **100% Standalone Empty-Folder Bootstrapping (`scripts/init-project.mjs`):** Updated scaffolder to also copy `qa.mjs`, `qa.sh`, `render.sh`, and `retention-map.mjs` into `scripts/` so any completely empty folder can scaffold, compile, render thumbnails, mix audio, and pass QA with zero prior files.

## v2.3 — Programmatic Tclips Thumbnail Design System (Code-Only, Multi-Variation + Mobile QA)
- Built dedicated 100% programmatic `1080×1920` Thumbnail Engine (`engine/thumbnail-template.html` + `scripts/render-thumbnail.mjs`) using Canvas 2D/vector paths, layered gradients, condensed display typography, and existing Tclips character/logo assets—zero AI image/video generation and zero pasted reference images.
- Added 3-variation comparison workflow (`--variant all`) + automated `180×320` mobile-preview QA strip generation (`v2` Cobalt-to-Tangerine Tclips sunset selected as default master).
- Enforced ONE unified Master Thumbnail shared cleanly across Hook A, Hook B, and Hook C (`out/<Video Title>/thumbnails/<Video Title> - Thumbnail.png`) with `ep.meta.year` preserved across all hook variants.
- Documented complete reusable thumbnail storytelling, visual hierarchy, typography, subtle branding, safe-margin, mobile QA, and anti-pattern standards directly in `SKILL.md`.

## v2.2 — Minimal-Footprint Floating & Brush-Stroke Captions, Voiced Full-Screen Outro & Self-Managing Workspace
- **Redesigned Subtitle/Caption System (`engine/player-template.html`, `templates/captions.js`, `assets/references/caption-brush-ref.jpg`):**
  - Eliminated oversized thick-yellow-bordered boxes covering characters.
  - Default (~80%): ultra-slim per-row translucent dark-navy floating ribbon preferring 1 crisp line, bold white text + warm `#FFD84D` active highlight.
  - Dramatic (~20% sparingly on hook/setup/reveal/punchline): dark midnight-navy painted brush-stroke with `-2.4°` tilt, warm yellow curved arrow & corner burst ticks.
  - Scene-aware smart placement: floats in open upper/mid sky on character scenes so characters/faces/ground stay 100% visible; drops below close-ups/maps safely clear of UI overlays.
- **Full-Screen Voiced & Animated Tclips Outro (`brandEndCard`):** Platform-native spoken CTA (*"Enjoyed that? Hit like, share, and subscribe/follow Tclips for more."*) synced word-for-word to cursor-clicked `SUBSCRIBE FOR MORE` / `+ FOLLOW FOR MORE` + domino `LIKE · SHARE · COMMENT` pills using your real logos & covers.
- **Unified Balanced Vertical Framing + Title-Named Exports + Auto Publish Pack:** Unified YT framing for both YT & FB, human-readable `<Title> (<Year>) - YT/FB.mp4` filenames, auto-generated branded `<Title> - Thumbnail.png` + `out/posting/<Title>/README.md` (YT title/description/tags/hashtags + FB single description w/ embedded hashtags), 3-hook A/B/C → pick winner workflow (`Hook C` flagship), and 1-command clean workspace scaffolder (`scripts/init-project.mjs`).

## v2.1 — Tclips Rebrand, Dual Platform-Safe Masters, Kickoff Interview & 12+4 Standing Rules
- **Rebranded skill & channel identity to `Tclips`** (`name: tclips`), with platform-specific CTAs (`Subscribe to Tclips for more!` on YouTube Shorts vs `Follow Tclips for more!` on Facebook/Reels/TikTok).
- **Added Phase 0 Interactive Kickoff Interview** at the top of `SKILL.md` (length, aspect ratio, tone/music, hook-test mode → 10 viral story ideas or custom topic → platform output selector).
- **Added Dual Platform-Safe Masters from ONE Timeline & ONE Audio Master:**
  - Single source of truth in `src/platform/safeZones.js` & `templates/safeZones.js` (`youtube` CAPTION_BAND `y 1000–1345`, `facebook` CAPTION_BAND `y 810–1150`, `MAX_BOX_WIDTH 800`, `END_CARD_MAX_Y 1380/1150`).
  - Automatic render-time safe-zone lint (`window.__lintSafeZones`) that FAILS render on any overflow.
  - `SHOW_SAFE_ZONES=1` / `--safe-zone-shots` visual verification overlay capturing 3 screenshots per platform.
- **Merged 12+4 Standing Rules:** Frame 1 = poster-ready hook (never a date card), `155–175 WPM` VO speed (`1.08`), antagonist visible every ≤8–10s, 2-shot chaos climax before calm reveal, strict palette alternation, `emuSalute` bonus outro gag + hard cut, audible music bed (`-17..-19 LUFS` in pauses, 6–8 dB sidechain duck under VO, zero dead air >0.5s), subtle anti-banding grain, and full stem delivery (`vo.wav`, `music.wav`, `sfx.wav`, `word-timings.json`).
- **Upgraded `scripts/qa.mjs`:** Reports measured WPM, palette repeat count, silence span count (`>= 0.65s`), and automatically resolves `-yt.mp4` / `-fb.mp4` slugs.

## v2.0 — Painterly Upgrade, Hooks, Retention & Broadcast Audio QA
- Upgraded 2D canvas engine with 6-stop atmospheric sunset gradients, shaded clouds, layered mountains, directional cast shadows, foreground foliage, and midnight-navy gold UI cards while preserving original cartoon character identity.
- Added 3-stage firing choreography (`aim`/`recoil`/`rifleShot`), narration-aware `emphasis` spotlights, `escalationCounter`, `commentTrigger`, and top safe-zone progress bar.
- Built 3-variant hook system (A Claim, B Scoreboard, C Sound), 2-pass `-14 LUFS / -1.5 dBTP / 48kHz` audio mixing with `150Hz` HPF + `sidechaincompress` + per-scene stereo ambience + peak-capped panned SFX, H.264 `CRF 16` `yuv420p` `bt709` export, `retention-map.mjs`, `qa.sh`, and `posting-pack.md`.

## v1.0 — Initial Absurdly True Pipeline
- Deterministic HTML5 Canvas 2D player, compact `.mjs` episode compiler + smoke tester, Arena.ai v4 prompt references, and initial ElevenLabs VO + SFX binding script.
