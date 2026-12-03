# Playbook 7 — "Small Mistake, Big Consequence" Editorial Gate, Originality & Fact Verification

## Purpose
Provide a rigorous pre-production system for Tclips' causal history/facts stories:
> **`Hook (Conflict/Number + Unresolved Tension + 0–5s Open Loop) → Causal Escalation (Zero Repeated Beats + Original Angle) → Last-3s Twist → <=2s Loop Punchline`**

This playbook prevents first-3-second swipes, mid-video boredom, "mass-produced" Wikipedia summaries, and factual errors *before* any audio synthesis or rendering happens.

---

## 1. Two-Producer Adversarial Review & 3-Hook Battle (Mandatory Pre-Production)

Never accept a first draft unchallenged. Run a concise **2-round editorial review** (via subagents if available, or two explicit passes—never claim subagents if not used):

1. **Producer A — Retention & Loop Producer:**
   - Drafts **3 competing Hook Options** (`0–3s`), each pairing:
     - **Upper-Middle Banner (`>= 6%` screen height, unzoomed HUD layer):** Teases a short question without spoiling the payoff.
     - **First Spoken Line (`6–10w`, `< 2.5s`, hard cap `2.8s`):** Uses `[shocking specific number or action] + [unresolved tension]` or a clear curiosity question to state something **different** from the banner, plus an **open loop within `0–5s`**.
   - Builds the **`65–80 word` (`20–28s`)** script (`Hook → Setup → 10–14s Re-Hook → Callback → Last-3s Twist & Punchline`) keeping the twist/payoff strictly in the **last 3 seconds** and flowing the last sentence grammatically into Sentence 1 when natural.
2. **Producer B — Documentary Fact-Checker & Anti-Cliché Editor:**
   - Enforces **factual reliability as PASS/FAIL** (`>= 2` reliable independent sources, zero exaggerated causality, zero invented quotes).
   - Audits **swipe & drop-off risks**:
     - *Did the banner or first line spoil the ending or repeat the same words?*
     - *Do any two consecutive escalation beats feel the same (e.g., "more troops" then "more ships")? Merge them!*
     - *Does the script include at least **one original non-Wikipedia angle** (a vivid modern comparison with its own source + year, a sharp "so what" line, or an overlooked consequence)?*
     - *Can every 2–3s beat be shown visually with Frame-0 kinetic impact, expressive stickman poses (`<= 3s` hold), and clear diegetic props?*
- **Lock-In:** Revise using Producer B's sharpest cuts, record all 3 hook candidates in `hookOptions`, and document a brief summary (*winning hook, merged/cut filler, original angle*).

---

## 2. Reusable `20–28s` (`65–80w`) Beat Sheet Template

| Beat | Window | Word Budget | Visual Direction (`2–3s` Events) | Audio & Caption Discipline |
|---|---|---|---|---|
| **1. Hook** | `0.0–3.0s` | `~7–10w` (banner text is not spoken) | Upper-middle banner (`>= 115px` text, unzoomed HUD) asks question; stickman mid-impact (`whip` entry + `0ms` crash-zoom `1.00→1.24` + shake `< 0.45s`). Zero spoilers! | `0.0s` impact SFX + immediate VO (different from banner). |
| **2. Open Loop + Trigger** | `3.0–7.5s` | `~12–16w` | Fresh scene/palette + `100%→115%` zoom punch + prop interaction; plant `0–5s` open loop. | Story SFX (`<= 3.5s` gap); `2–4w` phrase captions, `1` keyword highlight. |
| **3. Escalation Beat A (+ Re-Hook)** | `7.5–13.5s` | `~14–18w` | **Because of Beat 2**, stakes jump + `10–14s` organic mid-video re-hook. Distinct room/map/cutaway + character pose/expression shift (`<= 3s`). | Tactile SFX on beat (`cash-register`, `stamp-slam`, `cannon-pop`). |
| **4. Escalation Beat B + Original Angle** | `13.5s` to `End - 3.0s` | `~15–18w` | **Because of Beat 3**, maximum tension + **non-Wikipedia comparison / "so what" consequence** + `3–5w` callback to Hook 1. Zero repeated visual layout! | Rising cadence + reaction/whoosh/gasp SFX (`<= 4s` gap). |
| **5. Twist & Loop Punchline** | Last `3.0s` (`<= 2.0s` punchline) | `~10–14w` | **`0.3–0.5s` pause/music drop** → answer open loop + expressive close reaction → snap pixel-identically into Frame 0! | Reveal hit SFX + `<= 2s` punchline flowing grammatically into Line 1 (when natural) + `300–500ms` BGM crossfade. |

> **Budget note:** Word budgets are guides for a `28s` cut and must still total `65–80` spoken words. For `20–24s` runtimes, shrink Beats 2–4 proportionally; Beat 1 (hook) and Beat 5 (final `3s`) stay fixed. Use the upper half of each range when the total would fall under `65`.

---

## 3. Originality & Anti-"Mass-Produced" Standard
To avoid YouTube "repetitive / mass-produced content" flags and keep returning viewers hooked:
1. **Cross-Video Visual Rotation:** Before building a new episode, check existing `episode-src/*.mjs` (Canvas) or `src/episodes/*.spec.json` (Remotion) when an archive exists, and vary:
   - **Background color palettes** (warm dawn, crisp alpine day, amber lamplight interior, stormy dusk, crimson war-room, etc.),
   - **Camera choreography** (alternate whip directions, reaction close-ups, zoom punch origins),
   - **Character wardrobe** (`coatColor`, `tieColor`, `hat`, facial hair, held props), and
   - **Scene sequence** (never reuse the exact same sequence of shots/environments across videos).
2. **One Original Editorial Angle Per Video (Mandatory):** Include at least one angle beyond the Wikipedia opening paragraph—an inflation/scale comparison (cited with source + year), a *"so what"* takeaway, or a bizarre downstream rule/law that resulted from the event.

---

## 4. Fact-Checking, Causal Honesty & Listed Sources (`sources.md`)
1. **Verify Every Number, Date, and Name:** Check every single stat, year, title, and causal claim against **at least 2 reliable independent sources** (archives, museums, academic histories, major newspapers of record) *before* scripting.
2. **Zero Exaggerated Causality & Fact/Fiction Firewall:** Never fabricate quotes, invent mistakes, or state a contributing trigger was the sole cause if broader tensions existed. Explicitly label any fictional/alternate-history video (`"WHAT IF · ALTERNATE HISTORY"`).
3. **List Sources Used:** Save `out/<Video Title>/sources.md` (with claim-by-claim verification URLs + a clean source list) and include the source list in `out/<Video Title>/README.md` and the final report.
