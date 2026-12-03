# Playbook 3 — Phrase-Boundary `<CaptionOverlay>`, Safe Zones & 1-Keyword Highlighting

## Purpose
Deliver instant mobile legibility and rhythmic eye-tracking by keeping bold `<CaptionOverlay>` / Canvas captions inside YouTube Shorts' safe zone, breaking **`2–4 word` chunks strictly at natural phrase boundaries**, **never splitting numbers from units or titles from names**, highlighting **1 keyword per caption**, and matching spoken audio **word for word**.

---

## 1. Safe-Zone Placement (`1080×1920`)
All on-screen text MUST clear YouTube Shorts UI overlays (universal limits: `>= 150px` from top, above bottom `480px` = `y <= 1440px`, left of right `120px` = `x <= 960px`) and obey your active engine's authoritative safe-zone file:
- **Bundled HTML Canvas (`engine/safeZones.js` — `window.__lintSafeZones` FAILS on overflow):** `CAPTION_BAND y: 1000–1345px`, anchor bottom `1320px`, box top `>= 160px`, box bottom `<= 1380px`, box right edge `<= 934px`, box width `<= 800px`.
- **Existing Remotion (`src/remotion/layout/safeZoneGrid.ts`):** `CAPTION_ZONE y: 1265–1415px` (`65.9%–73.7%` height, 25px buffer above `y = 1440px` even during `spring()` scale pops), `x: 60–940px` (`width: 880px`), `zIndex: 40`, rendered **outside `<CameraRig>`** so camera shakes/zooms never destabilize reading, with character feet at `groundY = 1230px` cleanly above the caption band.
- **Face & UI Clearance:** Keep characters and key action above the caption band so captions never cover faces and active-word scale pops never cross the right or bottom safe limits.
- **Fit fallback:** If a chunk would overflow the width limit, split it at the next natural phrase boundary (still `2–4` words, numbers+units and titles+names intact) or lower the font size within the `54–64px` range; never let a number and its unit separate to make a chunk fit.

---

## 2. Phrase-Boundary Chunking Rules (`2–4 Words` Per Caption)
1. **Break ONLY at Natural Phrase Boundaries:**
   - Target **`2–4 words` per caption**, breaking cleanly at punctuation (`.`, `,`, `?`, `!`, `:`), `<break>` pauses, and clause/prepositional starts (`and`, `but`, `then`, `in`, `on`, `for`, `with`, `over`, `until`, `because`, `that`, `when`, `where`).
   - Never leave dangling 1-word articles, prepositions, or auxiliaries (`a`, `the`, `of`, `to`, `his`, `was`) stranded at the end of a caption.
2. **NEVER Split Numbers from Units/Nouns (Non-Negotiable):**
   - Keep every numeric quantity and its immediate unit/counted noun on the **same caption page**:
     - *Good:* `"He bought"` → `"12,150 pudding cups"`
     - *Bad (FORBIDDEN):* `"He bought 12,150"` → `"pudding cups"` or `"12,150 pudding"` → `"cups"`
     - Same rule for multi-word numbers & units: `"1.25 million miles"`, `"461 soldiers"`, `"38 minutes"`, `"$500 fine"`, `"70 cannons"`.
3. **NEVER Split Names from Titles (Non-Negotiable):**
   - Keep honorifics/ranks/titles attached to their proper names on the **same caption page**:
     - *Good:* `"General Harney"`, `"Admiral Baynes"`, `"Captain Pickett"`, `"King George"`, `"Dr. Smith"`.
     - *Bad (FORBIDDEN):* `"Then General"` → `"Harney ordered..."`

---

## 3. Typography & `1 Keyword` Accent Highlight Rule
1. **Bold High-Contrast Treatment:**
   - `54–64px` extra-bold geometric/condensed sans-serif, pure white (`#FFFFFF`) fill, `8px` `#080C16` stroke (`paintOrder: "stroke fill"`), subtle translucent dark pill (`rgba(8,12,22,0.52)`), plus `spring()` active-word pop (Remotion) or active-word highlight (Canvas).
2. **Highlight Exactly `1 Keyword` Per Caption:**
   - Highlight **at most 1 keyword per caption page** in an accent color (`#FFD84D` warm gold or `#FF5C5C` crisis coral).
   - **Strict Priority Order:**
     1. **Numbers first** (`12,150`, `461`, `zero`, `million`, `38`).
     2. **High-emotion / conflict words second** (`shot`, `war`, `stole`, `panic`, `furious`, `bankrupt`, `fired`).
   - Never highlight 2–4 words in the same caption chunk (avoids "blinking traffic light" fatigue).
3. **100% Verbatim Word-for-Word Sync:**
   - Captions MUST match the spoken ElevenLabs audio **word for word**—zero paraphrasing, zero omitted words, zero visible `<break>` tags, and 100% parity with numbers shown on diegetic props.

---

## Quality Checks
- [ ] Every caption has `2–4 words` (except intentional 1-word punchlines) and breaks at a natural phrase boundary?
- [ ] **Zero** numbers split from their units (`"12,150 pudding cups"` stays intact) and **zero** titles split from names?
- [ ] At most **1 keyword highlighted** per caption (numbers and emotional words prioritized)?
- [ ] Captions match spoken audio **word for word** and stay inside your active engine's safe zone (`y: 160–1380px`, `x <= 934px`, width `<= 800px` with clean `__lintSafeZones` in Canvas; `y: 1265–1415px`, `x: 60–940px` in Remotion)?
