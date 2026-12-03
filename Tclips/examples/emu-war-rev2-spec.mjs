// NON-DESTRUCTIVE ACCURACY REVISION (Rev2) — Preserves original Hook A/B/C exports untouched!
// Fixes verified historical & visual-sync issues found during audit:
// 1. Beat 8: Rounds fired counter lands accurately on 9,860 (official Nov-Dec 1932 campaign tally).
// 2. Beat 11C: Tactical map renders 4 scattering arrows + "VANISHED IN 4 DIRECTIONS" matching narration.
// 3. Beat 12: First operation duration counter locks cleanly onto "6 DAYS" (Nov 2-8, 1932) before cut.
// 4. Beat 16: Final scoreboard reflects verified 1932 campaign tally ("9,860 ROUNDS · ~986 EMUS").
import { EMU_WAR_BASE, EMU_WAR_BODY_SCENES } from "../episode-engine/emu-war-body.mjs";

const rev2Body = EMU_WAR_BODY_SCENES.map((sc) => {
  const line0 = sc.lines?.[0] || "";
  // Beat 8: Clarify campaign rounds count (9,860 official rounds fired across Nov-Dec 1932)
  if (line0.startsWith("Major Meredith opened fire")) {
    return {
      ...sc,
      lines: ["Across the campaign, they fired nearly ten thousand rounds."],
      events: sc.events.map((ev) =>
        ev.type === "escalationCounter"
          ? { ...ev, label: "CAMPAIGN ROUNDS FIRED", from: 0, to: 9860 }
          : ev
      ),
    };
  }
  // Beat 11C: Match 4-direction narration with 4 map arrows + "VANISHED IN 4 DIRECTIONS"
  if (line0.startsWith("The flock vanished in four directions")) {
    return {
      ...sc,
      events: [{ type: "tacticalScatter", startMs: 0, endMs: 1.0, dirs: 4, label: "VANISHED IN 4 DIRECTIONS" }],
    };
  }
  // Beat 12: Clarify first operation (Nov 2-8, 1932 = 6 days) and lock counter onto 6 DAYS before cut
  if (line0.startsWith("After six days, the army quit")) {
    return {
      ...sc,
      lines: ["After six days, the first operation quit."],
      events: [{ type: "escalationCounter", startMs: 0.05, endMs: 1.0, label: "FIRST OPERATION", from: 1, to: 6, suffix: " DAYS" }],
    };
  }
  // Beat 16: Verified official 1932 campaign scoreboard sub-label
  if (line0.startsWith("It was never officially called a war")) {
    return {
      ...sc,
      events: sc.events.map((ev) =>
        ev.type === "scoreCard"
          ? { ...ev, sub: "9,860 ROUNDS · ~986 EMUS" }
          : ev
      ),
    };
  }
  return sc;
});

export default {
  ...EMU_WAR_BASE,
  slug: "emu-war-rev2",
  hookVariant: "C-sound-rev2",
  title: "The Army That Lost To Birds (Rev2)",
  scenes: [
    // Flagship Hook C1 (Frame 0 Action + Sound-First Cold Open)
    {
      loc: "dustyMidday", cam: ["action", 890, 960, 9], lead: 0,
      lines: ["Two machine guns. Twenty thousand birds.|Urgent cold open."],
      actors: [
        ["meredith", 1, [[0, 740, "point"]]],
        ["gunner", 1, [[0, 835, "recoil"]]],
      ],
      events: [
        { type: "machineGun", startMs: 0, endMs: 1.0, x: 910, y: 880, facing: 1, fireStartMs: 0.0, fireEndMs: 0.75 },
      ],
      sfx: [["0", "short crisp antique machine gun burst", "immediate 0.5s sound hook", -0.2]],
    },
    // Flagship Hook C2 (Sudden Silence -> Giant Deadpan Emu Close-Up)
    {
      loc: "closeupCut", cam: ["snap", 960, 0, 1.22, 0], lead: 220,
      lines: ["The birds didn't even flinch.|Dead flat after sudden silence."],
      actors: [],
      events: [{ type: "emuCloseup", startMs: 0, endMs: 1.0, mood: "deadpan" }],
    },
    ...rev2Body,
  ],
};
