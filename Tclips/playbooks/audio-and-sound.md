# Playbook 4 — Sound Effects (`3–4s`), Pre-Punchline Drop & Dynamic `-14 LUFS` Audio

## Purpose
Drive continuous auditory retention across every `20–28s` Short using **tactile sound effects at least once every `3–4 seconds`**, a crisp **`0.3–0.5s` pause or music drop right before the punchline**, smooth **music ducking under voice**, **seamless loop crossfading**, and a **`-14 LUFS` master with real dynamic variation (not flat)**.

---

## 1. Sound Effects on Key Beats (At Least 1 Every `3–4 Seconds`)
1. **Mandatory SFX Density (`<= 4.0s` Max Gap):**
   - Place story-specific sound effects on key visual and narrative beats **at least once every `3–4 seconds`** from `0.0s` through the final punchline:
     - **Impact / Slam (`impact-slam`, `stamp-slam`, `gavel-bang`):** Frame-0 hook slam, official decrees, dramatic reveals.
     - **Commerce / Numbers (`cash-register`, `money-latch`, `clock-tick`):** Deals, loopholes, price tags, countdowns.
     - **Transitions & Action (`whip-whoosh`, `cannon-pop`, `paper-snap`, `iron-clank`, `train-whistle`, `police-whistle`):** Whip cuts, military/physical conflict, prop reveals.
     - **Human & Twist Reactions (`crowd-gasp`, `twist-riser`, `twist-sub-hit`, `hook-sting`):** Absurd escalations, shock turns, and punchline landings.
2. **Voice-First Balance:** Layer SFX cleanly underneath active narration (`volume: 0.22–0.46`) so effects punctuate beats without masking spoken words.

---

## 2. `0.3–0.5s` Pause or Music Drop Right Before the Punchline
- Right before the twist/punchline in the **last 3 seconds**, create a sharp auditory contrast beat:
  1. **Spoken Micro-Pause:** Insert `<break time="0.35s" />` (`0.3–0.5s`) in `ttsText` right before the punchline clause (automatically stripped from visible captions).
  2. **Hard Music Drop:** Trigger a **`300–500ms` (`0.3–0.5s`) BGM cutout** (`punchlineCutoutMs` / `cutoutDurationMs: 350`) dropping music to silence right before the punchline lands, punctuated by a clean reveal SFX (`twist-sub-hit` / `crowd-gasp` / `cash-register`).

---

## 3. Ducking, Seamless Loop Crossfade & Dynamic `-14 LUFS` Loudness
1. **Continuous Music Ducking:** Duck BGM **`-6dB` to `-10dB`** (`musicDuckDb: -8`) under active voiceover with a `150Hz` vocal EQ pocket, letting music breathe slightly between phrases so there are zero unintended dead valleys `> 3.0s`.
2. **Seamless Loop Audio (`300–500ms` Crossfade):** Never fade music out to silence at the end. Crossfade the final `300–500ms` (`bgmCrossfadeMs: 400`) of the BGM into `0ms` of the same track while the final spoken word flows grammatically into Sentence 1 (`0.0s` `sceneLeadMs = 0`).
3. **`-14 LUFS` With Dynamic Variation (Not Flat):**
   - Master at `48000 Hz` stereo AAC (`192 kbps`), 2-pass EBU R128 integrated loudness around **`-14.0 LUFS`** (`-15.0` to `-13.0 LUFS`), True Peak **`<= -1.5 dBTP`**, target `LRA = 11` (healthy `6–12 LU` dynamic range—**do not** over-compress or brickwall the mix flat).
4. **ElevenLabs Hygiene:** Sanitize all em-dashes (`—` / `–` → commas or periods) before TTS generation so ElevenLabs never hallucinates stray syllables, and ensure spoken numbers match captions and props 100%.

---

## Quality Checks
- [ ] Tactile SFX placed on key beats **at least once every `3–4 seconds`** (including `0.0s` Frame-0 hit)?
- [ ] **`0.3–0.5s` pause (`<break>`) and/or music drop** placed immediately before the punchline?
- [ ] Music ducked `-6dB..-10dB` under voice, with `300–500ms` loop crossfade and zero end fade-out?
- [ ] Final loudness measures **`-14 LUFS` (`±1 LU`)** with genuine dynamic variation (not flat)?
