// Generates retention-map.md from any compiled src/videos/<slug>/episode.json
// Usage: node .agents/skills/tclips/scripts/retention-map.mjs <slug> [outPath]
import fs from "node:fs";
import path from "node:path";

const slug = process.argv[2] || "emu-war";
const epPath = path.join(process.cwd(), "src", "videos", slug, "episode.json");
const outPath = process.argv[3] || path.join(process.cwd(), "retention-map.md");

if (!fs.existsSync(epPath)) {
  console.error(`Episode not found: ${epPath}`);
  process.exit(1);
}

const ep = JSON.parse(fs.readFileSync(epPath, "utf8"));
const totalSec = Math.ceil((ep.meta.durationMs || 0) / 1000);

const sceneRanges = [];
let acc = 0;
for (const sc of ep.scenes) {
  sceneRanges.push({ ...sc, startMs: acc, endMs: acc + sc.durationMs });
  acc += sc.durationMs;
}

const rows = [];
let lastEventMs = 0;
let flaggedGaps = 0;

for (let sec = 0; sec < totalSec; sec++) {
  const sMs = sec * 1000, eMs = (sec + 1) * 1000;
  const sc = sceneRanges.find((r) => sMs >= r.startMs && sMs < r.endMs) || sceneRanges[sceneRanges.length - 1];
  const visuals = [];
  if (sc.startMs >= sMs && sc.startMs < eMs) visuals.push(`CUT -> ${sc.location}`);
  for (const ev of sc.events || []) {
    const abs = sc.startMs + (ev.startMs ?? 0);
    if (abs >= sMs && abs < eMs) visuals.push(`event:${ev.type}`);
  }
  for (const a of sc.actors || []) {
    for (const k of a.track || []) {
      const abs = sc.startMs + k.t;
      if (abs >= sMs && abs < eMs) visuals.push(`${a.name}:${k.pose}`);
    }
  }
  if (!visuals.length && (sc.camera || []).length >= 2) visuals.push(`cam motion (${sc.location})`);

  // Words spoken in this second
  const capWords = [];
  for (const cap of sc.captions || []) {
    for (const w of cap.words || []) {
      const abs = sc.startMs + w.s;
      if (abs >= sMs && abs < eMs) capWords.push(w.w);
    }
  }
  const sounds = [];
  for (const s of ep.audio?.sfx || []) {
    if (s.atMs >= sMs && s.atMs < eMs) sounds.push(`SFX:${s.name}`);
  }
  if (capWords.length) sounds.unshift("VO");

  const hasEvent = visuals.length > 0 || capWords.length > 0 || sounds.length > 0;
  let flag = "OK";
  if (hasEvent) {
    if (sMs - lastEventMs > 2000) { flag = "⚠ GAP > 2s"; flaggedGaps++; }
    lastEventMs = sMs;
  } else if (sMs - lastEventMs >= 2000) {
    flag = "⚠ GAP > 2s"; flaggedGaps++;
  }

  rows.push(`| ${String(sec).padStart(2, "0")}s | ${visuals.slice(0, 3).join(", ") || "—"} | ${capWords.join(" ") || "*(hold/pause)*"} | ${sounds.join(", ") || "ambience/BGM"} | ${flag} |`);
}

const md = [
  `# Retention Map — ${ep.meta.title} (\`${slug}\`)`,
  ``,
  `- **Runtime:** ${(ep.meta.durationMs / 1000).toFixed(2)}s | **Scenes:** ${ep.scenes.length} | **Gaps > 2s Flagged:** ${flaggedGaps}`,
  ``,
  `| Sec | Visual Event | Caption Words | Sound Event | Status |`,
  `|---|---|---|---|---|`,
  ...rows,
  ``,
].join("\n");

fs.writeFileSync(outPath, md, "utf8");
console.log(`Wrote ${outPath} (${rows.length}s mapped, ${flaggedGaps} gaps > 2s)`);
