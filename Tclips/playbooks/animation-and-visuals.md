# Playbook 5 — Pacing, Visual Events (`2–3s`), Stickman Acting, Banners & Safe Zones

## Purpose
Preserve Tclips' signature expressive stickman style (`spring()` `<CharacterRig>`, `<CameraRig>`, top progress bar, locked `<CaptionOverlay>` / Canvas layer) while enforcing **immediate Frame-0 kinetic action**, **a new visual event every `2–3 seconds`**, **zero static character poses `> 3 seconds`**, **zero similar consecutive scenes**, **phone-readable banners (`>= 6%` screen height)**, **strict engine-locked YouTube safe zones**, and **cross-video visual originality**.

---

## 1. Visual Event Pacing (`Every 2–3 Seconds`) & Stickman Acting (`<= 3s` Pose Limit)
1. **Immediate Frame-0 Kinetic Action & Dynamic Zoom (`0.0–1.0s` — Zero Static Opening!):**
   - **NEVER start with a static character standing still while a prop travels slowly.**
   - Cut straight into **mid-impact** (`<= 0.25s` / `6–8 frames`) with a **`whip-left` / `whip-right` dynamic entry + immediate `0ms` camera crash-zoom (`1.00 → 1.18..1.24`) + impact burst/screen shake within `0.20–0.45s`** so the first 2 seconds stop scrollers *even on mute*.
   - Keep `impactTitle` banners in an **unzoomed safe-zone HUD layer** (`EpisodeComposition.tsx` outside `<CameraRig>` in Remotion, or screen-space overlay in Canvas) so aggressive camera crash-zooms NEVER clip headline borders off screen edges.
2. **Something New Every `2–3 Seconds` (Mandatory):**
   - Trigger a distinct visual event every **`2.0–3.0 seconds`** across the entire `20–28s` timeline:
     - **New scene cut** (`2.0–3.5s` scene length),
     - **Zoom punch-in (`100%` to `115%`, i.e., `1.00 → 1.15`)** via `<CameraRig>` `zoomPunches` (`targetZoom: 1.15`),
     - **Screen shake** on impacts, slams, or explosions (`shakes`),
     - **Diegetic cutaway** (newspaper snap, wax-seal stamp, tactical map, `<= 2s` counter clarifying cause-and-effect), or
     - **Character reaction** (sudden expression/pose snap or comic sweat/shock beat).
3. **Pose & Facial Expression Variety (`<= 3.0s` Max Pose Hold):**
   - Characters MUST NOT hold the same pose for more than **`3.0 seconds`**.
   - Add `<CharacterRig>` / Canvas actor keyframes every `1.2–2.8s` on key spoken beats, varying both **poses** (`point`, `lean-in`, `recoil`, `walk`, `run`, `shrug`, `gavel-slam`, `tip-hat`, `whisper`) and **facial expressions** (`shocked`, `smug`, `nervous`, `whispering`, `neutral`), on top of continuous idle breathing and blinks.
4. **Never Show Two Similar-Looking Scenes in a Row:**
   - Zero consecutive `environmentId` repeats and `< 80%` structural/color layout similarity (`shorts_qa.py` Check 3).
   - Alternate wide environments with interior rooms, close character reactions, or diegetic document/map cutaways—never swap only a caption or red circle on the same background.

---

## 2. Phone-Readable Banners & Strict YouTube Safe Zones (`1080×1920`)

### Safe-Zone Coordinates (All Text Elements)
YouTube Shorts UI covers the top status area, right engagement rail, and bottom channel/description stack. **ALL text** (banners, title cards, diegetic prop labels, captions) MUST stay inside the **universal YouTube UI limits** (`y: 150–1440px`, `x: 60–960px`) **and** your active engine's authoritative safe-zone file:
- **Bundled HTML Canvas (`engine/safeZones.js` — render lint FAILS on overflow):** `TOP_DANGER 0–140` (text starts `y >= 160`), `BOTTOM_DANGER 1420–1920` (caption/end-card bottom `<= 1380`), `RIGHT_RAIL x >= 950` (text right edge `<= 934`), `TITLE_BAND 190–430`, `CAPTION_BAND 1000–1345` (`anchor bottom 1320`), `MAX_BOX_WIDTH 800`.
- **Existing Remotion (`src/remotion/layout/safeZoneGrid.ts`):** `TEXT_SAFE_BOUNDS y: 150–1440 / x: 60–960`, `BANNER_ZONE y: 220–540 / x: 60–940` (unzoomed HUD layer), `STAGE y: 150–1264 / groundY: 1230`, `CAPTION_ZONE y: 1265–1415 / x: 60–940` (`width: 880`, 25px buffer above `y = 1440`).

| Zone | Bundled Canvas (`engine/safeZones.js`) | Remotion (`safeZoneGrid.ts`) | Usage Rule |
|---|---|---|---|
| **Top Progress Strip** | `y: 0–140px` (`TOP_DANGER`) | `y: 0–149px` (`TOP_BAR_ZONE`) | Slim progress bar ONLY (`zIndex: 50`). **Zero text allowed above `y = 150px` (`160px` Canvas).** |
| **Upper-Middle Banner Zone** | `y: 190–430px` (`TITLE_BAND`), width `<= 800px` | `y: 220–540px` (`BANNER_ZONE`), `x: 60–940px`, unzoomed HUD | Large phone-readable banners / title cards (`impactTitle`, text **`>= 6%` screen height = `>= 115px`**). |
| **Active Story Stage** | `y: 160–1380px`, `x: 60–934px`, world `GROUND = 880` | `y: 150–1264px`, `x: 48–940px`, `groundY = 1230` | 3-layer parallax world, stickman characters, and safe-zone diegetic props. Keep faces/props clear of captions. |
| **Locked Caption Zone** | `CAPTION_BAND y: 1000–1345`, anchor `1320`, bottom `<= 1380`, `x <= 934`, width `<= 800` | `CAPTION_ZONE y: 1265–1415`, `x: 60–940`, width `880` (outside `<CameraRig>`) | Screen-locked captions clearing bottom `480px` (`y <= 1440`) and right `120px` (`x <= 960`). |
| **Right `120px` & Bottom `480px`** | `x: 950–1080px` / `y: 1420–1920px` | `x: 960–1080px` / `y: 1440–1920px` | Full-bleed background/textured ground artwork ONLY (anti-border compliant to `y = 1920`), **zero text or crucial action**. |

### Banner & Title Card Typography (`>= 6%` Screen Height)
- Primary banner text (`impactTitle`) MUST render at **`>= 115px` (`>= 6%` of `1920px`)** in bold condensed display type (`Impact` / `'Arial Black'`), placed in the **upper-middle unzoomed HUD layer** (`y: 190–430px` Canvas; `y: 220–540px` Remotion, box width `<= 770–800px`).
- Keep banner copy ultra-punchy (`2–3 short words per line`, `<= 14 chars/line`, 1–2 lines max, e.g., `"WAR OVER\nONE PIG?!"`) so `>= 115px` letters never clip past the right rail. If it would overflow, shorten the words—never shrink below `115px`.

---

## 3. Loop Seam & Cross-Video Originality
- **Pixel-Identical Loop (`frame[last] === frame[0]`):** Keep `loopIdenticalEndFrame: true` so the visual transition from the `<= 2s` punchline back to Frame 0 is seamless (`>= 0.975` similarity).
- **Cross-Video Variety:** Rotate background color palettes, camera transitions, and stickman outfits/hats/props across episodes—never reuse the same scene sequence from an earlier video.

---

## Quality Checks
- [ ] Frame 0 starts mid-impact (`whip` entry + `0ms` crash-zoom + `< 500ms` motion/shake) with `impactTitle` in the unzoomed HUD layer?
- [ ] New visual event every **`2–3s`** (including `100%→115%` zoom punches, shakes, cutaways, or reactions)?
- [ ] Zero character poses held longer than **`3.0s`**, with varied expressions on key lines?
- [ ] Zero consecutive similar-looking scenes?
- [ ] Banners placed in upper-middle area with text **`>= 6%` screen height (`>= 115px`)** and different from Sentence 1?
- [ ] **100% of text** inside your active engine's safe-zone bounds (`engine/safeZones.js` for Canvas; `src/remotion/layout/safeZoneGrid.ts` for Remotion) and inside YouTube UI limits (`y: 150–1440px`, `x <= 960px`)?
