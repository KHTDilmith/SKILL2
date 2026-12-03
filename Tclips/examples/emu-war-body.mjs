// Shared retention-engineered body for all 3 Emu War Hook Variants (A/B/C)
// Enforces: per-beat color script (zero back-to-back repeated backgrounds),
// max <= 2s between visual/sound events, open mini-loop at ~9s, re-hook at ~60%,
// escalation counters, narration-aware emphasis, pre-punchline pause, and loop ending.

export const EMU_WAR_BASE = {
  tag: "Military blunders",
  year: "1932",
  logline: "Australia sent machine guns after twenty thousand emus. The emus did not notice the machine guns.",
  voice: "Deadpan male storyteller, 40s, low register, crisp pace, faint Australian-English drawl. Never emotes; the joke is the calm.",
  musicBrief: "Sparse outback slide guitar, dry snare brush, subtle bass pulse. Ducked under VO with pre-punchline near-silence.",
  characters: [
    { name: "meredith", look: { hat: "cap", coat: true, prop: null, scale: 1.05 } },
    { name: "gunner", look: { hat: "helmet", coat: false, prop: "rifle", scale: 0.96 } },
    { name: "farmer", look: { hat: "cowboy", coat: false, prop: null, scale: 0.98 } },
    { name: "minister", look: { hat: "top", coat: true, prop: "scroll", scale: 1.0 } },
    { name: "emu", look: { body: "emu", scale: 1.12 } },
    { name: "emu2", look: { body: "emu", scale: 0.98 } },
  ],
};

export const EMU_WAR_BODY_SCENES = [
  // BEAT 3 (Bright Blue-Sky Farm Morning)
  {
    loc: "farmDay", cam: ["track", 900, 1020, 1.08],
    lines: ["Veterans got farmland to grow wheat."],
    actors: [["farmer", 1, [[0, 780, "walk"], [0.55, 910, "tiphat"]]]],
    events: [{ type: "wheatField", startMs: 0, endMs: 1.0 }],
  },
  // BEAT 4 (Dark Navy Infographic + Open Mini-Loop at ~8-10s!)
  {
    loc: "infographicCut", cam: ["push", 960, 2, 1.14, 0],
    lines: ["Wheat prices crashed. Then things got absurd."],
    actors: [],
    events: [
      { type: "priceCrash", startMs: 0, endMs: 1.0, x: 960, y: 470, label: "WHEAT PRICES" },
      { type: "scoreCard", startMs: 0.48, endMs: 1.0, title: "WAIT FOR THE TWIST", sub: "20,000 BIRDS INCOMING" },
    ],
    sfx: [["L0+600", "wooden gavel thud", "sharp downward market crash thump"]],
  },
  // BEAT 5 (Vivid Sunset Outback Stampede + Narration-Aware Subject Emphasis!)
  {
    loc: "outbackPlains", cam: ["action", 910, 1020, 6],
    lines: ["Twenty thousand emus marched straight onto the crops."],
    actors: [["farmer", -1, [[0, 840, "shock"], [0.55, 700, "run"]]]],
    events: [
      { type: "wheatField", startMs: 0, endMs: 1.0, eatenAtMs: 0.2 },
      { type: "emuStampede", startMs: 0, endMs: 1.0, count: 10, dir: -1 },
      { type: "emphasis", startMs: 0.15, endMs: 0.85, x: 1060, y: 810, radius: 135, dim: 0.28, label: "20,000 EMUS" },
    ],
    sfx: [["L0", "emu stampede", "pounding feet across dirt", 0.3]],
  },
  // BEAT 6 (Moody Emerald War Room Interior)
  {
    loc: "warRoom", cam: ["whip", 850, 1040, 0, 1.12],
    lines: ["Desperate farmers begged the army for help."],
    actors: [
      ["farmer", 1, [[0, 820, "panic"], [0.38, 820, "point"]]],
      ["minister", -1, [[0, 1080, "think"], [0.62, 1080, "smug"]]],
    ],
  },
  // BEAT 7 (Crimson Weapon Blueprint Cutaway)
  {
    loc: "weaponCut", cam: ["snap", 960, 0, 1.18, 5],
    lines: ["The army sent two Lewis machine guns.|Half a beat of pride."],
    actors: [],
    events: [{ type: "gunBlueprint", startMs: 0, endMs: 1.0 }],
    sfx: [["L0", "rifle bolt racked", "dry crisp mechanical click, close", 0.0]],
  },
  // BEAT 8 (Bright Desert Midday Battlefield — Fresh Palette + Escalation Counter + 3-Stage Firing!)
  {
    loc: "dustyMidday", cam: ["action", 880, 965, 8],
    lines: ["Major Meredith opened fire with ten thousand rounds."],
    actors: [
      ["meredith", 1, [[0, 740, "point"]]],
      ["gunner", 1, [[0, 835, "aim"], [0.35, 835, "recoil"], [0.65, 835, "aim"]]],
    ],
    events: [
      { type: "machineGun", startMs: 0, endMs: 1.0, x: 910, y: 880, facing: 1, fireStartMs: 0.12, fireEndMs: 0.92 },
      { type: "emuScatter", startMs: 0.22, endMs: 1.0 },
      { type: "escalationCounter", startMs: 0.05, endMs: 1.0, label: "ROUNDS FIRED", from: 0, to: 10000 },
    ],
    sfx: [["L0+300", "short burst antique machine gun", "distant crisp mechanical rattle, not too loud", -0.25]],
  },
  // BEAT 9 (Top-Down Tactical Map — Animated Radar + Moving Pins + Mid-Scene Stamp!)
  {
    loc: "tacticalMap", cam: ["push", 960, 0, 1.16, 0],
    lines: ["The emus split into six small groups and scattered."],
    actors: [],
    events: [{ type: "tacticalScatter", startMs: 0, endMs: 1.0 }],
    sfx: [["L0+200", "crisp paper map rustle", "tactical chart snap", 0.0]],
  },
  // BEAT 10 (Expressive Emu Reaction Close-Up — Breaks up pacing!)
  {
    loc: "closeupCut", cam: ["snap", 960, 0, 1.20, 0],
    lines: ["Almost every bullet missed."],
    actors: [],
    events: [{ type: "emuCloseup", startMs: 0, endMs: 1.0, mood: "smug" }],
    sfx: [["L0+150", "emu low drumming call", "dry deadpan bird grunt", 0.15]],
  },
  // BEAT 11 (High-Speed Desert Truck Chase)
  {
    loc: "dustyMidday", cam: ["track", 820, 1080, 1.08, 5],
    lines: ["They mounted a gun on a truck. The emus outran it."],
    actors: [["emu", 1, [[0, 990, "run"], [0.95, 1360, "run"]]]],
    events: [{ type: "armyTruck", startMs: 0, endMs: 1.0, x0: 760, x1: 1020, stopAtMs: 0.82 }],
    sfx: [["L0+850", "vintage truck engine sputter", "coughing engine stall", -0.2]],
  },
  // BEAT 11B (CHAOS CLIMAX 1 — Fast 1.0s Muzzle-Flash + Dust Burst Snap-Cut!)
  {
    loc: "outbackPlains", cam: ["action", 860, 1010, 11], lead: 40, minDur: 1050,
    lines: ["Bullets flew everywhere."],
    actors: [
      ["gunner", 1, [[0, 825, "recoil"]]],
      ["emu", -1, [[0, 1050, "run"], [0.95, 1320, "run"]]],
    ],
    events: [
      { type: "machineGun", startMs: 0, endMs: 1.0, x: 900, y: 880, facing: 1, fireStartMs: 0.0, fireEndMs: 0.95 },
      { type: "emuScatter", startMs: 0.0, endMs: 1.0 },
    ],
    sfx: [["0", "short burst antique machine gun", "fast chaotic burst", -0.25]],
  },
  // BEAT 11C (CHAOS CLIMAX 2 — Fast 1.0s Four-Way Flock Scatter!)
  {
    loc: "tacticalMap", cam: ["snap", 960, 0, 1.24, 6], lead: 40, minDur: 1050,
    lines: ["The flock vanished in four directions."],
    actors: [],
    events: [{ type: "tacticalScatter", startMs: 0, endMs: 1.0 }],
    sfx: [["0", "emu stampede", "fast scattering feet whoosh", 0.3]],
  },
  // BEAT 12 (Twilight Retreat + Escalation Days Counter!)
  {
    loc: "twilightDusk", cam: ["pull", 960],
    lines: ["After six days, the army quit."],
    actors: [
      ["meredith", -1, [[0, 1020, "walk"], [0.85, 830, "shrug"]]],
      ["gunner", -1, [[0, 1140, "walk"], [0.85, 950, "idle"]]],
    ],
    events: [{ type: "escalationCounter", startMs: 0.05, endMs: 1.0, label: "WAR DURATION", from: 1, to: 6, suffix: " DAYS" }],
  },
  // BEAT 13 (Theatrical Spotlight Re-Hook Question!)
  {
    loc: "spotlightCut", cam: ["dolly", 960, 1.02, 1.18],
    lines: ["So why couldn't a modern army beat birds?|REVEAL. Slower, then let a beat sit."],
    actors: [["meredith", 1, [[0, 960, "think"]]]],
  },
  // BEAT 14 (Fresh Cool Teal-Lavender Dawn Reveal + Waterhole Subject Emphasis!)
  {
    loc: "migrationDawn", cam: ["reveal", 980],
    lines: ["The emus weren't attacking—they were migrating to farm water.|REVEAL. Calm, matter-of-fact."],
    actors: [["meredith", 1, [[0, 770, "think"], [0.58, 770, "shrug"]]]],
    events: [
      { type: "migrationArc", startMs: 0, endMs: 1.0 },
      { type: "emphasis", startMs: 0.42, endMs: 0.96, x: 1155, y: 865, radius: 120, dim: 0.25, label: "WATER SOURCE" },
    ],
  },
  // BEAT 15 (Comic Commuter Emu Cutaway)
  {
    loc: "commuteCut", cam: ["track", 900, 1030, 1.08],
    lines: ["The army had declared war on a commute.|Dry delight."],
    actors: [],
    events: [{ type: "commuterEmu", startMs: 0, endMs: 1.0 }],
  },
  // BEAT 16 (Vivid Sunset Final Punchline + Scoreboard + Bonus Emu General-Cap Salute!)
  {
    loc: "outbackPlains", cam: ["pull", 960],
    minDur: 3400,
    lines: ["It was never officially called a war. That helped.|PUNCHLINE. Driest read of the episode."],
    actors: [
      ["meredith", 1, [[0, 835, "shrug"]]],
      ["emu", -1, [[0, 1170, "walk"], [0.46, 1035, "tiphat"]]],
    ],
    events: [
      { type: "whiteFlag", startMs: 0, endMs: 1.0, x: 895, y: 880 },
      { type: "emuSalute", startMs: 0.40, endMs: 1.0, x: 1035, y: 880 },
      { type: "scoreCard", startMs: 0.04, endMs: 1.0, hold: true, title: "EMUS: 1 · ARMY: 0", sub: "10,000 ROUNDS FIRED" },
    ],
    sfx: [
      ["L0+2100", "short dry acoustic guitar chord stinger", "clean comical final sting", 0.0],
    ],
  },
  // BEAT 17 (Snappy 1.85s FULL-SCREEN Tclips Outro — Like · Share · Subscribe/Follow + Hard Cut!)
  {
    loc: "brandEndCard", cam: ["push", 960, 0, 1.08, 0], lead: 0, minDur: 1850,
    lines: [],
    actors: [],
    events: [
      { type: "brandOutro", startMs: 0, endMs: 1.0, text: "Which animal loses next?" },
    ],
    sfx: [
      ["0", "fast cinematic bass whoosh pop", "instant outro card slam", 0.0],
      [0.54, "crisp UI mouse click pop and bright notification bell ding", "clean subscribe/follow click", 0.15],
    ],
  },
];
