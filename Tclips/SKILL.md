---
name: tclips
description: >-
  High-retention 20–28s YouTube Shorts & Reels production system (1080x1920, 30fps) for animated
  stickman history & facts videos ("Tclips"). Ships a standalone HTML Canvas + Node.js/Chrome/FFmpeg/ElevenLabs
  pipeline (`episode-src/<slug>.mjs`, `node scripts/build-episodes.mjs`, `bash scripts/render.sh`,
  `bash scripts/qa.sh`, `node scripts/make-publish-pack.mjs`) and supports pre-existing Remotion
  workspaces (`src/episodes/<slug>.spec.json`, `npm run validate`, `sync:audio`, `render:remotion`,
  `py shorts_qa.py`). Targets 70%+ Viewed-vs-Swiped-Away and >100% Average View Duration via seamless
  looping as aspirational benchmarks (not guarantees). Enforces: (1) 0–3s non-spoiler hook with immediate
  Frame-0 kinetic action (whip entry + 0ms crash-zoom + impact shake + unzoomed HUD banner), 3 hook
  options per video, and Banner-Question vs. First-Spoken-Fact separation; (2) 65–80 word / 20–28s script
  following Hook -> Setup -> 10–14s Re-Hook -> Callback -> Last-3s Twist & Punchline, 0–5s open loop
  answered at the end, 6–10 word sentences, and zero repetitive beats; (3) visual event every 2–3s
  (scene cut, 100%->115% zoom punch, shake, cutaway, or reaction), <=3s character pose holds, zero
  similar consecutive scenes, phone-readable banners (>=6% screen height / >=115px in upper-middle stage),
  and strict engine-locked safe zones inside YouTube UI limits (>=150px top, >480px bottom, >120px right);
  (4) 2–4 word phrase-boundary captions (never splitting numbers+units or titles+names), 1 accent-highlighted
  keyword per caption (numbers/emotions first), exact word-for-word audio sync; (5) SFX every 3–4s,
  0.3–0.5s pause/music drop before punchline, VO-ducked dynamic -14 LUFS audio; (6) <=2s punchline
  ending flowing grammatically into Sentence 1 (when natural, never distorting facts) with pixel-identical
  loop + BGM crossfade; (7) cross-video originality, >=1 non-Wikipedia angle, 2-source fact-checking
  (`sources.md`), and a mandatory 9-point Pre-Render Self-Check.
---

# Tclips — High-Retention Stickman History & Facts Shorts Skill (v6.1)

## 0. Phase 0 — Kickoff Intake (Run Only When the Request Is Underspecified)
When the user says *"start a new Tclips video"* (or similar), ask **one** short message covering only what is missing; never re-ask what the prompt already states:
1. **Genre:** Comedy · History · Facts · Animals/Nature · Education/Science · Dramatic Storytelling · Mixed (default: **History**).
2. **Topic:** a specific topic, or *"surprise me"* (then propose 3 topics with one-line hooks and wait for a pick).
3. **Platforms:** `yt`, `fb`, or `yt,fb` (default: `yt,fb`).
4. **Music:** a track in `music/` (default: `Sneaky Snitch.mp3`; if the chosen file is missing, fall back to it).

If the user says *"just make it"* or gives no answers, use the defaults above (`9:16`, `20–28s`, History, `yt,fb`, `Sneaky Snitch.mp3`) and state them in one line before starting. Then follow Section 5.

### Source of Truth & Precedence (read once)
- **Safe-zone numbers enforced by your active engine always win:**
  - **Bundled HTML Canvas pipeline:** `engine/safeZones.js` (copied to `src/platform/safeZones.js` by `init-project.mjs`) is authoritative (`y: 160–1380`, `x <= 934`, `MAX_BOX_WIDTH 800`, `TITLE_BAND 190–430`, `CAPTION_BAND 1000–1345`, `CAPTION_ANCHOR_BOTTOM 1320`).
  - **Pre-existing Remotion workspace:** `src/remotion/layout/safeZoneGrid.ts` is authoritative (`TEXT_SAFE_BOUNDS y: 150–1440 / x: 60–960`, `BANNER_ZONE y: 220–540 / x: 60–940` in the unzoomed HUD layer, `STAGE groundY: 1230`, `CAPTION_ZONE y: 1265–1415 / x: 60–940`, `width: 880`).
  - Both engines stay cleanly inside the universal YouTube Shorts UI limits (`y >= 150px`, `y <= 1440px`, `x <= 960px`). If any doc number disagrees with your active engine's safe-zone file, the code file wins.
- Playbooks and the legacy v4 references (`arena-*.md`, `elevenlabs-audio-prompt.md`) *support* this file; for Shorts, this `SKILL.md` wins on length, hook, caption, SFX, and loop rules. The v4 references stay valid only for their original `> 30s` explainer format and for the build/bind mechanics they describe.

---

## 1. Goal, Pipeline Boundary & Preserved Core Identity
- **Retention Benchmarks (Targets, Not Guarantees):** Aim to raise **"Viewed vs. Swiped Away" toward `70%+`** (eliminate first-3-second swipes) and **Average View Duration toward `>100%`** (eliminate mid-video drop-offs and encourage seamless re-watches). Treat `70%+` and `>100%` as **target benchmarks, not guarantees**; measure actual platform analytics and never promise virality.
- **Pipeline Boundary (Use Only What Exists in the Current Workspace):**
  - **(A) Bundled Standalone HTML Canvas Pipeline (default in an empty workspace):** This skill pack ships a self-contained **HTML Canvas + Node.js + Chrome/Chromium + FFmpeg + ElevenLabs** pipeline (no root `package.json`, no Remotion app): author `episode-src/<slug>.mjs`, compile with `node scripts/build-episodes.mjs`, render/bind audio with `bash scripts/render.sh`, run QA with `bash scripts/qa.sh`, and draft metadata with `node scripts/make-publish-pack.mjs`.
  - **(B) Existing Remotion Workspace (only when already present):** Commands referencing `src/episodes/<slug>.spec.json`, `npm run validate`, `npm run sync:audio`, `npm run render:remotion`, `py shorts_qa.py`, and `npm run qa` apply **only** inside a pre-existing Remotion repository that already contains those scripts and components. **Never fabricate, install unrequested frameworks, or claim runs of scripts absent from the current workspace.**
- **Keep What Already Works:**
  - **Expressive Stickman Style:** Expressive hand-drawn stickman characters (round white heads, dynamic brows/mouths/sweat drops, dark limbs with rim contrast, period coats/hats/props, dedicated animal silhouettes, idle breathing/blinks, planted feet; `<CharacterRig>` / `spring()` + `<CameraRig>` 3-layer parallax in Remotion workspaces, or the bundled Canvas player engine) + full-bleed `9:16` ground (`y = 1920`).
  - **Bold Keyword-Highlighted Captions:** Screen-locked captions (`<CaptionOverlay>` outside `<CameraRig>` in Remotion, or the bundled Canvas caption layer) with crisp bold white text, heavy dark outline, word pop, and accent keyword highlights.
  - **Top Progress Bar:** Slim high-contrast progress track at the top edge.
  - **Seamless Loop Ending:** Pixel-identical last-frame-to-Frame-0 visual match + `300–500ms` BGM loop crossfade + grammatical spoken bridge when the story supports a loop.
  - **`-14 LUFS` Broadcast Audio:** `48kHz` stereo AAC normalized around `-14 LUFS` (`<= -1.5 dBTP`) with natural dynamic contrast (verify measured output via QA rather than assuming compliance).

---

## 2. Skill Map — Modular Playbooks

| Module / File | Mandatory Scope |
|---|---|
| [playbooks/storytelling-and-hooks.md](./playbooks/storytelling-and-hooks.md) | **Hooks (`0–3s`), `65–80w` Script, Open Loops & Loop Ending:** 3-hook selection, Banner-vs-Voice split, zero spoilers, `0–5s` open loop, `Hook → Setup → 10–14s Re-Hook → Callback → Last-3s Twist & Punchline`, grammatical loop, R11/R12 packaging |
| [playbooks/small-mistake-big-consequence.md](./playbooks/small-mistake-big-consequence.md) | **Editorial Review, Originality Angle & Fact Verification:** Two-Producer review, non-Wikipedia original angle, `>= 2` reliable sources (`sources.md`), causal honesty & fact/fiction firewall |
| [playbooks/animation-and-visuals.md](./playbooks/animation-and-visuals.md) | **Frame-0 Kinetic Action, Pacing (`2–3s`), Banners & Safe Zones:** Mid-impact Frame-0 whip/crash-zoom + unzoomed HUD banners, `100%→115%` zoom punches, `<= 3s` pose limit, zero similar consecutive scenes, `>= 6%` (`>= 115px`) upper-middle banners, Canvas & Remotion safe-zone grids, cross-video variety |
| [playbooks/caption-design.md](./playbooks/caption-design.md) | **Phrase-Boundary Captions (`<CaptionOverlay>` / Canvas):** `2–4 words` at natural phrase boundaries, zero split numbers/units or titles/names, **1 keyword highlight per caption**, 100% verbatim VO sync |
| [playbooks/audio-and-sound.md](./playbooks/audio-and-sound.md) | **SFX Beats (`3–4s`), Pre-Punchline Drop & Dynamic `-14 LUFS`:** Tactile SFX every `3–4s`, `0.3–0.5s` pause/music drop before punchline, `-6..-10dB` VO ducking, dynamic (non-flat) `-14 LUFS`, em-dash sanitization |
| [playbooks/thumbnail-design.md](./playbooks/thumbnail-design.md) | **Programmatic Thumbnail Design:** Code-only `1080×1920` Canvas / Remotion `<Still>` thumbnails inside safe zones & `180×320` mobile QA |
| [playbooks/quality-control.md](./playbooks/quality-control.md) | **Mandatory 9-Point Pre-Render Self-Check & Post-Render QA:** Bundled Canvas (`build-episodes.mjs` + `qa.sh`) or Existing Remotion (`validate-episode.mjs` + `shorts_qa.py --min-score 80` + `npm run qa`), frame/safe-zone inspection, source audit & honest reporting |

---

## 3. Non-Negotiable Production Rules

### Rule 1 — HOOK (`0–3s`)
1. **Conflict, Shocking Number, or Question First (`< 2.5s` Punch):** Open immediately in mid-action (`frame === 0`, visually unmistakable even without reading text, `< 500ms` visual impulse + `0.0s` SFX) with a **6–10 word** first spoken line (the shortest wording that still delivers a new fact or clear curiosity question wins) landing in `< 2.5s` (hard cap `2.8s`; if the synced VO exceeds that, shorten the line). **NEVER** open with a summary of the story, a calendar date/year (*"In 1859..."*), biography, *"Did you know..."*, or throat-clearing.
2. **Banner Text ≠ First Spoken Line (Strict Complementarity):**
   - The opening banner (`impactTitle`) and the first spoken line **MUST NOT say the same thing**.
   - **Banner Role (Mute Hook):** Teases a short, urgent **question** or paradox (e.g., `"461 SOLDIERS\nOVER ONE PIG?!"`).
   - **Voice Role (Audio Hook):** Immediately delivers a **new concrete fact or conversational curiosity question** (e.g., *"How did one hungry pig nearly start a superpower war?"* or *"A farmer shot one trespassing pig. Then 461 soldiers showed up."*).
3. **Zero Spoilers in `0–3s`:** **NEVER** reveal the payoff, resolution, or ending in the opening banner OR the first spoken line.
4. **Mandatory Hook Formula (Crystal-Clear Curiosity First):**
   > **Preferred:** **`"How did [this person/thing] [absurd achievement/conflict] without/over [impossible twist]?"`** or **`"Why did [this person] [shocking specific number/action]?"`**
   > **Alternate:** **`[shocking specific number or action] + [unresolved tension]`**
   > *Examples:* `"How did this man win an Olympic marathon without running?"` · `"Why did this engineer buy 12,150 pudding cups?"` · `"How did one hungry pig nearly start a superpower war?"`
   > *(Conversational "How did / Why did" hooks instantly clarify what the video is about while sparking curiosity—without spoiling the answer!)*
5. **Write 3 Hook Options → Pick the Strongest:** For every video, draft **3 distinct hook candidates** (each pairing a Banner Question + First Spoken Line), score them for curiosity and swipe resistance (via the Two-Producer check), record all 3 in `hookOptions`, and lock the strongest winner.

### Rule 2 — SCRIPT (`65–80 Words`, `20–28 Seconds`)
1. **Strict Word & Time Budget:** **`65–80 spoken words`** total (excluding SSML `<break>` tags), landing at **`20–28 seconds`** runtime (treat runtime as an estimate until measured from real voiceover). Cut every word that does not raise the stakes or add a surprising fact.
2. **5-Beat Retention Structure (`Hook → Setup → Mid-Video Re-Hook → Callback → Twist & Punchline`):**
   - **`0–3s` Hook 1:** Inciting number/action + unresolved tension (banner asks question; voice gives new fact/question).
   - **`3–10s` Setup:** Rapid causal chain (`therefore` / `but`, never `and then`) making real progress toward Hook 1 without spoiling it.
   - **`10–14s` Mid-Video Re-Hook (When Needed — Organic Only):** In `22–28s` Shorts, interrupt before viewers drift with a **specific, natural second question or obstacle** paired with a `100%→115%` zoom punch + SFX. Never write generic filler (*"Wait until you see what happens next!"*). **Skip only** when the story is already a single unstoppable domino chain with no honest obstacle or reversal, and then record `rehookNote: "skipped: <reason>"` in the spec (a missing re-hook with no note fails the self-check).
   - **`14s` to `End - 3s` Resolve Re-Hook + Micro-Callback (`3–5 words`):** Resolve the mid-video obstacle and snap the viewer's mind back to **Hook 1's original question** right before the pause/drop.
   - **Last `3 Seconds` Twist → Punchline:** Hold the **main twist or payoff strictly for the final 3 seconds** to answer Hook 1 and loop into Line 1.
3. **No Repetitive Consecutive Beats:** No two consecutive beats may feel the same or repeat an idea. If a draft lists parallel escalations (e.g., *"more troops arrived"*, *"more cannons arrived"*), **merge them into one punchy line**.
4. **Open Loop in the First `5 Seconds`:** Plant **one explicit open loop** before `t = 5.0s` (e.g., *"...and nobody fired a shot"*, *"...without eating a single cup"*) that stays unresolved until the final 3 seconds.
5. **Crisp Sentence Craft:** **`6–10 words` per sentence** (tight 2–5 word micro-punches allowed on the final punchline). Simple everyday words. Zero filler, zero raw em-dashes (`—` / `–`) in ElevenLabs TTS text (replace with commas or periods).

### Rule 3 — PACING, VISUALS & SAFE ZONES (`1080×1920`)
1. **Immediate Frame-0 Kinetic Action & Dynamic Zoom (`0.0–1.0s` — Zero Static Opening!):**
   - **NEVER open with a static character standing still while a prop travels slowly.**
   - Start **mid-impact** with a **`whip-left` / `whip-right` dynamic entry + immediate `0ms` camera crash-zoom (`1.00 → 1.18..1.24`)** onto the subject/impact point + impact burst/screen shake within **`0.20–0.45s` (`6–14 frames`)**.
   - Keep `impactTitle` banners in an **unzoomed safe-zone HUD layer** (`EpisodeComposition.tsx` outside `<CameraRig>` in Remotion, or screen-space overlay in Canvas) so aggressive camera zooms NEVER clip headline borders off screen edges.
2. **New Visual Event Every `2–3 Seconds`:** Trigger an unmistakable visual change every **`2.0–3.0 seconds`**:
   - Full scene cut (`2–3.5s` per scene),
   - Camera **zoom punch-in (`100%` to `115%`, i.e., `1.00 → 1.15`)**,
   - Impact **screen shake**,
   - Diegetic **cutaway** (map, document, newspaper, counter `<= 2s` clarifying cause-and-effect), or
   - Expressive **character reaction**.
3. **No Static Character Pose `> 3 Seconds`:** Characters must **never** hold the same pose for more than **`3.0 seconds`**. Keyframe pose and facial-expression shifts (`shocked`, `smug`, `nervous`, `whispering`, `point`, `recoil`, `lean-in`, `shrug`) on key spoken lines alongside continuous idle breathing/blinks.
4. **Zero Similar Consecutive Scenes:** Never show two similar-looking scenes in a row (`0` consecutive `environmentId` repeats, `< 80%` visual layout similarity). Contrast wide exterior scenes with interior rooms, close-up reactions, or tactical cutaways.
5. **Phone-Readable Banners & Title Cards (`>= 6%` Screen Height):**
   - Primary banner/title-card text (`impactTitle`) MUST be **at least `6%` of screen height (`>= 115px` font height on `1920px`)**, using concise `2–3 word` lines (`<= 14 chars/line`, max 2 lines), placed in the **upper-middle safe stage** clear of character faces (`TITLE_BAND y: 190–430px` in Canvas; `BANNER_ZONE y: 220–540px` in Remotion, box width `<= 770–800px`). If a `>= 115px` headline would overflow the band, shorten the copy—never shrink the type below `115px`.
6. **Strict YouTube Shorts Safe Zone (All Text):**
   - **Universal YouTube UI Limits:** Top `y >= 150px` (slim progress bar only above `150px`), bottom above `480px` (`y <= 1440px`), right left of `120px` (`x <= 960px`), left margin `x >= 60px`.
   - **Engine-Locked Values (Authoritative for Your Active Pipeline):**
     - **Bundled Canvas (`engine/safeZones.js`, render lint FAILS on overflow):** `TOP_DANGER 0–140` (text starts `y >= 160`), `BOTTOM_DANGER 1420–1920` (caption/end-card bottom `<= 1380`, `CAPTION_BAND 1000–1345`, `CAPTION_ANCHOR_BOTTOM 1320`), `RIGHT_RAIL x >= 950` (text right edge `<= 934`), `TITLE_BAND 190–430`, `MAX_BOX_WIDTH 800`.
     - **Existing Remotion (`src/remotion/layout/safeZoneGrid.ts`):** `TEXT_SAFE_BOUNDS y: 150–1440 / x: 60–960`, `BANNER_ZONE y: 220–540 / x: 60–940` (unzoomed HUD layer), `STAGE y: 150–1264 / groundY: 1230`, `CAPTION_ZONE y: 1265–1415 / x: 60–940` (`width: 880`, 25px buffer above `y = 1440`).
   - Full-bleed background/ground artwork still extends edge-to-edge (`0–1080`, `0–1920`) with zero dark borders (Meta/FB anti-border compliant).

### Rule 4 — CAPTIONS
1. **`2–4 Words` Broken Strictly at Natural Phrase Boundaries:**
   - Group captions into `2–4 word` chunks aligned to natural clause/phrase breaks.
   - **NEVER split a number from its unit/noun** (`"12,150 pudding cups"`, `"461 soldiers"`, `"$1.25 million"` stay on one caption), **NEVER split a name from its title or first/last name** (`"General Harney"`, `"Thomas Hicks"`, `"Mary Smith"` stay on one caption), and **rebalance `4+1` → `3+2`** so no 1-word trailing orphan strands alone.
2. **Highlight `1 Keyword` Per Caption:** Highlight **at most 1 keyword per caption** in an accent color (`#FFD84D` gold or `#FF5C5C` coral), prioritizing **numbers first**, then **emotional/high-stakes words**. Keep all other words pure white (`#FFFFFF`).
3. **100% Word-for-Word Match:** Captions MUST match the spoken audio **word for word** (exact number parity between TTS, captions, and on-screen props; zero leaked SSML tags).

### Rule 5 — AUDIO
1. **SFX on Key Beats (At Least 1 Every `3–4 Seconds`):** Layer crisp, story-matched sound effects on key beats (`impact-slam`, `cash-register`, `whip-whoosh`, `crowd-gasp`, `cannon-pop`, `gavel-bang`, `stamp-slam`, `paper-snap`, `clock-tick`, `twist-sub-hit`)—**at least one SFX every `3–4 seconds`** (`max gap <= 4.0s`, starting at `0.0s`).
2. **`0.3–0.5s` Pre-Punchline Pause or Music Drop:** Insert a **`0.3–0.5s` (`300–500ms`) spoken pause (`<break time="0.35s" />`) and/or hard BGM drop (`punchlineCutoutMs` / `cutoutDurationMs: 300–500`)** immediately before the final punchline.
3. **Ducked Music & Dynamic `-14 LUFS` Mix:** Duck music `-6dB` to `-10dB` under voice (`150Hz` vocal pocket). Master to **`-14 LUFS`** (`-15.0..-13.0 LUFS`, `<= -1.5 dBTP`) **with genuine dynamic variation (`LRA ~6–12 LU`), NOT flat/over-compressed**.

### Rule 6 — ENDING AND LOOP
1. **Punchline Landing in `<= 2 Seconds`:** End directly on the punchline in **`2.0 seconds or less`**. **Strictly banned:** *"thanks for watching"*, *"subscribe"*, *"follow for more"*, or static outro cards.
2. **Seamless Grammatical & Visual Loop:**
   - The **last spoken sentence should flow grammatically into the first spoken sentence** so re-entry feels like one continuous thought (**never distort a historical fact or add awkward filler to force a grammatical loop**).
   - Pair with a pixel-identical visual seam (`loopIdenticalEndFrame: true`) and `300–500ms` BGM self-crossfade (zero audio fade-out).
   - *Optional Comment Driver:* End on a razor-sharp `<= 2s` one-line question that still bridges cleanly into Frame 0, and always supply an arguable debate question for the **Pinned Comment (`R12`)**.

### Rule 7 — ORIGINALITY & FACT VERIFICATION (Anti-"Mass-Produced" Safeguards)
1. **Cross-Video Visual Variety:** Vary **background palettes**, **camera moves**, and **character outfits/hats/props** across videos. Inspect existing `episode-src/*.mjs` / `src/videos/*/episode.json` (Canvas) or `src/episodes/*.spec.json` (Remotion) first when an archive exists, and **never reuse the same sequence of scenes**.
2. **Mandatory Original Angle:** Include **at least one original insight per video** not found in a standard Wikipedia lead—a vivid modern comparison (with its own source + year), a sharp *"so what"* line, or a surprising real-world consequence.
3. **2-Source Fact Verification (`sources.md`):** Verify **every number, date, and name** against `>= 2` reliable independent sources before scripting (zero invented quotes, zero exaggerated causality, explicit labeling if fiction/alternate history). List all sources used in `out/<Video Title>/sources.md` and `README.md`.

### Rule 8 — PLATFORM PACKAGING & SEO METADATA (YouTube Shorts + Facebook Reels)
Before finalizing any video, produce a complete, reviewed, copy-paste-ready **`out/<Video Title>/README.md`**. In the **Bundled Canvas Pipeline**, generate a draft with `node scripts/make-publish-pack.mjs <slug>` and review/refine every field before delivery (the script reads episode metadata and does not perform SEO research, source verification, or license audits). In an **Existing Remotion Workspace**, populate the `packaging` block in `src/episodes/<slug>.spec.json` so `render-remotion.mjs` emits `out/<Video Title>/README.md`:
1. **YouTube Shorts Title (`packaging.title`):** Target `50–60` characters (never exceed `60`; never pad with filler or truncate a factual name just to hit the count), primary keyword/curiosity hook front-loaded, **zero tool names** (`Remotion`, `ElevenLabs`, `AI`, `"loop"`), **no hashtags in the title**.
2. **YouTube Shorts Description (`packaging.youtubeDescription`):** Front-load primary keyword + 1-sentence hook in the first 100 chars, 1–2 natural SEO context sentences + CTA, and end with **3–5 targeted hashtags** including `#Shorts` + niche tags (no `#fyp`/`#viral` spam).
3. **YouTube Tags (`packaging.youtubeTags`):** **8–12 relevant comma-separated search tags** (within the 500-char YouTube Studio limit) blending exact-match topic queries, historical names/years, and broad category phrases. Treat tags as unresearched suggestions unless search research was actually performed.
4. **Facebook Reels Description (`packaging.facebookDescription`):** *(Facebook Reels has Description only — no separate title/tags field.)* Front-load the curiosity hook in the first 2 lines (before `"See More"`), add a short conversational teaser + comment/share question CTA, and end with **3–5 targeted FB hashtags** (no `#Shorts`, no `#fyp`/`#viral` spam).
5. **Pinned Comment Question (`packaging.pinnedComment`):** One arguable, source-grounded high-reply debate question usable on both YouTube & Facebook (vary phrasing across videos so comments never feel templated).
6. **Music Credit:** Verify the actual track file and license before crediting. If the track is Creative Commons (e.g., Kevin MacLeod / Incompetech), paste the exact attribution line into the YouTube and Facebook descriptions. Never leave a placeholder (`<...>`) or invented license in any packaging field.
7. **Templates:** Use [`templates/posting-pack.md`](./templates/posting-pack.md) for the per-video bundle; `references/publishing-templates.md` is a legacy channel template and must follow this Rule 8 where they differ.

---

## 4. Mandatory Pre-Render SELF-CHECK (Run & Fix Failures BEFORE Rendering)

Run the validation step for your active workspace **AND** manually verify every item below. **If any check fails, fix the script/spec first—never render a failing draft, and never claim an automated pass for a check that did not run:**

- **(A) Bundled Canvas Pipeline:** From the scaffolded workspace root, run `node scripts/build-episodes.mjs`. The compiler validates runtime (`20–28s` target; warns if `> 28.5s`), tracks, captions, and smoke-tests the generated player—it does **not** automate every editorial gate below, so review all 9 items manually.
- **(B) Existing Remotion Workspace (only when present):** Run `npm run validate -- <slug>` before `sync:audio` or `render:remotion`, then verify all 9 items below.

- [ ] **First 3 seconds contain a hook that does not spoil the ending** (mid-impact Frame-0 whip/crash-zoom + `< 500ms` motion + `0.0s` SFX, `[shocking number/action] + [unresolved tension]` or clear curiosity question, 3 hook options written & strongest chosen, open loop planted in `0–5s`)
- [ ] **Banner text and first spoken line are different** (banner teases a question at `>= 6%` screen height in the unzoomed HUD layer; voice delivers a new fact/question in `6–10w` / `< 2.5s`, hard cap `2.8s`)
- [ ] **Script is `65–80` words** (`20–28s` total, `6–10` words/sentence, `10–14s` mid-video re-hook (or a recorded `rehookNote` skip reason) + `3–5w` callback to Hook 1 before the final `3s` twist/payoff, zero repetitive beats)
- [ ] **New visual event every `2–3` seconds, no static pose longer than `3s`** (`100%→115%` zoom punches, shakes, cutaways, reactions, zero similar consecutive scenes)
- [ ] **Captions break at phrase boundaries, no split numbers** (`2–4` words, numbers+units & titles+names intact, `1` accent keyword per caption, exact word-for-word VO match)
- [ ] **Sound effects present, pause before the punchline** (SFX at least every `3–4s`, `0.3–0.5s` pause/music drop right before punchline, VO-ducked dynamic `-14 LUFS`)
- [ ] **Last line loops into the first line** (`<= 2s` punchline, grammatical flow into Sentence 1 when natural without distorting facts, zero `"thanks/subscribe"`, pixel-identical end frame + BGM crossfade)
- [ ] **All text inside safe zones** (YouTube UI limits `y: 150–1440px`, `x <= 960px`; Canvas lint `y: 160–1380px`, `x <= 934px`, `TITLE_BAND 190–430`, width `<= 800px`; Remotion `safeZoneGrid.ts` `BANNER_ZONE 220–540` unzoomed HUD, `CAPTION_ZONE 1265–1415`, `x: 60–940px`)
- [ ] **All facts verified** (every number, date & name checked against `>= 2` reliable sources, `>= 1` original non-Wikipedia angle included, sources listed in `sources.md`)

---

## 5. End-to-End Production Workflow
1. **Research, Original Angle & 3-Hook Battle:** Verify facts across `>= 2` reliable sources (`out/<Video Title>/sources.md`), define `>= 1` non-Wikipedia angle, write **3 hook options**, and lock the winner via the Two-Producer check.
2. **Author Episode Spec:**
   - **(A) Bundled Canvas Pipeline:** Author `episode-src/<slug>.mjs` using the `engine/build-episodes.mjs` schema (`20–28s`, `65–80w`, Frame-0 kinetic action, non-overlapping banner vs. voice, `0–5s` open loop, `2–3s` visual events, `<= 3s` pose changes, SFX every `3–4s`, `0.3–0.5s` pre-punchline drop, grammatical loop ending).
   - **(B) Existing Remotion Workspace (only when present):** Author `src/episodes/<slug>.spec.json` using that project's existing schema (do not convert between `.mjs` and `.spec.json`).
3. **Run Mandatory Pre-Render Self-Check:**
   - **(A) Bundled Canvas Pipeline:** Run `node scripts/build-episodes.mjs` and manually verify all 9 checklist items above.
   - **(B) Existing Remotion Workspace (only when present):** Run `npm run validate -- <slug>` and review all 9 checklist items above. Fix 100% of failures before synthesis/rendering.
4. **Synthesize Audio & Render:**
   - **(A) Bundled Canvas Pipeline:** Run `bash scripts/render.sh <slug> --platforms yt,fb --music "music/Sneaky Snitch.mp3" --cover` (compiles, synthesizes/binds ElevenLabs VO + SFX + music, and exports platform masters).
   - **(B) Existing Remotion Workspace (only when present):** Run `npm run sync:audio -- <slug>`, re-run `npm run validate -- <slug>` to confirm `20–28s` resolved runtime and verbatim caption alignment, then run `npm run render:remotion -- <CompId> <slug>`.
5. **Post-Render QA & Frame Inspection:**
   - **(A) Bundled Canvas Pipeline:** Run `bash scripts/qa.sh "<output.mp4>" "src/videos/<slug>/episode.json"` (add `--allow-extended` only for intentionally preserved legacy episodes `> 28s`).
   - **(B) Existing Remotion Workspace (only when present):** Run `py shorts_qa.py "<output.mp4>" --min-score 80 --json qa_report.json` and `npm run qa -- "<output.mp4>" src/episodes/<slug>.resolved.json`.
   - **Both pipelines:** Visually inspect extracted PNG frames (Frame 0 kinetic action + unclipped banner/safe zones, mid-escalation variety, pre-punchline pause, final 3s twist/loop seam). Report only the commands and checks that actually ran.
6. **Programmatic Thumbnail & Publishing Pack (`out/<Video Title>/`):**
   - Build a custom code-only `1080×1920` illustration (`episode-engine/thumbnail-template.html`, `engine/thumbnail-template.html`, or workspace `<Still>`), with bold 2-line gold+white Impact headline `>= 115px` inside safe zones, subtle Tclips corner badge, zero spoilers, and distinct palette/composition per episode.
   - Render via `node scripts/render-thumbnail.mjs <slug> --variant v2 --line1 "<LINE 1>" --line2 "<LINE 2>"` (or `--variant all`) and visually inspect both full-res and `180×320` mobile preview.
   - In the Bundled Canvas Pipeline, draft metadata with `node scripts/make-publish-pack.mjs <slug> --music "<Track Name>"`, then review and verify titles (`<= 60` chars, no hashtags), hashtag counts (`3–5`), tags, sources, pinned question, and actual track license before delivery.

---

## 6. Failure Handling & Fallbacks (Never Render Around a Problem)
| Situation | Required action |
|---|---|
| Pre-render check fails (`node scripts/build-episodes.mjs` in Canvas, or `npm run validate -- <slug>` in Remotion) | Fix the spec, re-run. After 3 consecutive failures of the same gate, stop and report the gate + blocking line; never render a failing draft. |
| A command or script is absent from the current workspace | Do **not** invent, fabricate, or claim runs of missing scripts (`npm run validate`, `shorts_qa.py`, `render:remotion`, etc.). Use the active workspace's real pipeline or report the missing tool honestly. |
| Fewer than 2 reliable sources for a claim | Do not script it as fact. Swap the claim/topic or label it explicitly as disputed/alternate history (Rule 7). |
| Synced VO runtime outside `20–28s` | Trim the least informative sentence (never hook, callback, or punchline), or add one verified original-angle sentence if too short; re-run validation and audio sync. Never change playback speed to fit. |
| `ELEVENLABS_API_KEY`, `ffmpeg`/`ffprobe`, or Chrome missing | Stop **before** synthesis/rendering and state exactly what is missing. Never hardcode, print, or commit the key. |
| ElevenLabs HTTP `429`/`5xx` | Retry with backoff (SHA1-cached lines cost 0 credits on re-runs). On `401`/`402`/`403`, stop and report; do not loop. |
| Music file missing | Fall back to `music/Sneaky Snitch.mp3` (ships in `assets/music/`), keep the `300–500ms` crossfade, verify its license credit, and note the substitution in the delivery report. |
| Post-render QA flags (`bash scripts/qa.sh` in Canvas; or `shorts_qa.py` score `< 80` / `npm run qa` in Remotion) | Fix the lowest-scoring or failing check first (loop seam `>= 0.975`, event density, loudness `-14 ±1 LUFS`), re-render, re-run QA, and report the measured results honestly. |
| Safe-zone lint reports overflow | Shorten/relocate the offending caption, banner, or label; do not widen limits or disable the lint. |
| Thumbnail fails the `180×320` readability check | Shorten the headline and increase contrast; re-render and re-inspect before delivery. |
