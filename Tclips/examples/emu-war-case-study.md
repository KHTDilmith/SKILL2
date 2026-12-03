# Case Study Example — "The Great Emu War" (1932)

This file holds concrete, episode-specific examples separated out of the generic `SKILL.md`.

## 1. Per-Beat Color Script (Zero Repeated Backgrounds Back-to-Back)
| Beat | Location | Palette / Atmosphere | Purpose |
|---|---|---|---|
| Hook 1 | `closeupCut` | Radial burnt-orange sunburst | Instant deadpan Emu stare |
| Hook 2 | `outbackPlains` | 6-stop Cobalt Blue → Violet → Tangerine Sunset + purple/gold clouds | Bold payoff & iconic visual hook |
| Beat 3 | `farmDay` | Vivid cobalt-to-azure morning sky + emerald hills + red barn | Contrast: hopeful veterans |
| Beat 4 | `infographicCut` | Deep midnight-navy grid + gold-trimmed chart card + plunging red line | Economic crash + open mini-loop |
| Beat 5 | `outbackPlains` | Sunset stampede + warm dust + golden wheat being eaten | Escalation + subject emphasis |
| Beat 6 | `warRoom` | Moody emerald bunker + warm brass map light cone | Sudden interior cut |
| Beat 7 | `weaponCut` | Deep crimson + diagonal caution stripes + gold Lewis gun silhouette | Hardware hype |
| Beat 8 | `dustyMidday` | High-contrast golden midday desert + ochre mesas (NOT repeated sunset!) | Live gunfire + ticking rounds counter |
| Beat 9 | `tacticalMap` | Warm parchment topographic map + radar pulse + 6 animated red arrows | Visual comedy of scattering |
| Beat 10 | `closeupCut` | Radial orange burst + giant smug blinking Emu | Reaction cutaway breaking map pacing |
| Beat 11 | `dustyMidday` | High-speed midday desert chase + truck exhaust | Escalation gag |
| Beat 12 | `twilightDusk` | Deep indigo-magenta sky + crescent moon + glowing streetlamps | Somber retreat + days counter |
| Beat 13 | `spotlightCut` | Pitch-black stage + single warm overhead spotlight | 60% re-hook question + near-silence |
| Beat 14 | `migrationDawn` | Cool teal-lavender pre-dawn sky + shimmering waterhole (NOT repeated sunset!) | Calm reveal + waterhole emphasis |
| Beat 15 | `commuteCut` | Dusk city skyline + warm windows + green `WATER →` sign | Comic commuter Emu gag |
| Beat 16 | `outbackPlains` | Sunset return (ties visually back to Hook for seamless loop!) | Final scoreboard hold + comment CTA |

## 2. Three Hook Variants (Same Body, Different First 3s)
- **Variant A (`emu-war`, Claim Hook):** Frame 0 giant deadpan Emu close-up + `"In 1932, Australia went to war with birds."` → snap to `"The birds won."` + scoreboard flash.
- **Variant B (`emu-war-hook-b`, Scoreboard Hook):** Frame 0 `"EMUS: 1 · ARMY: 0 / 10,000 ROUNDS FIRED"` + bolt slam → Emu smug stare → `"Wait—how did birds beat an army?"`.
- **Variant C (`emu-war-hook-c`, Sound Hook):** Frame 0 live machine-gun burst + screen shake (`0–0.6s`) → sudden silence → giant deadpan Emu stare: `"The birds didn't even flinch."`.

## 3. Implementation Example — Narration-Aware Subject Emphasis
When narration says *"Twenty thousand emus marched straight onto the crops"* or *"A farmer had a problem with a pig"*, highlight the actual subject instead of leaving it tiny in the frame:
```js
{
  loc: "outbackPlains",
  cam: ["action", 910, 1020, 6],
  lines: ["Twenty thousand emus marched straight onto the crops."],
  actors: [["farmer", -1, [[0, 840, "shock"], [0.55, 700, "run"]]]],
  events: [
    { type: "wheatField", startMs: 0, endMs: 1.0, eatenAtMs: 0.2 },
    { type: "emuStampede", startMs: 0, endMs: 1.0, count: 10, dir: -1 },
    // Narration-aware emphasis: dims background, adds pulsing gold ring & clean callout
    { type: "emphasis", startMs: 0.15, endMs: 0.85, x: 1060, y: 810, radius: 135, dim: 0.28, label: "20,000 EMUS" },
  ],
}
```

## 4. Implementation Example — 3-Stage Firing Action Choreography
Preparation (`aim`) → Action (`recoil` + `rifleShot` muzzle flash + tracer) → Reaction (dissipating smoke + target scatter + SFX):
```js
{
  loc: "dustyMidday",
  cam: ["action", 880, 965, 8],
  lines: ["Major Meredith opened fire with ten thousand rounds."],
  actors: [
    ["meredith", 1, [[0, 740, "point"]]],
    // Stage 1: aim -> Stage 2: recoil -> Stage 3: recover
    ["gunner", 1, [[0, 835, "aim"], [0.35, 835, "recoil"], [0.65, 835, "aim"]]],
  ],
  events: [
    { type: "rifleShot", startMs: 0.10, endMs: 0.90, x: 878, y: 785, facing: 1, fireStartMs: 0.35 },
    { type: "emuScatter", startMs: 0.36, endMs: 1.0 },
    { type: "escalationCounter", startMs: 0.05, endMs: 1.0, label: "ROUNDS FIRED", from: 0, to: 10000 },
  ],
  sfx: [["L0+300", "short burst antique machine gun", "crisp mechanical rattle", -0.25]],
}
```
