// One-command Tclips Workspace Scaffolder
// Usage: node <SKILL_DIR>/scripts/init-project.mjs [targetDir]
// Creates a clean, strictly separated folder hierarchy and copies the standalone engine,
// brand pack, visual references, starter BGM, and build/audio scripts without overwriting user files.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TARGET = path.resolve(process.argv[2] || process.cwd());

const DIRS = [
  "assets/brand",
  "assets/references",
  "assets/music",
  "music",
  "episode-engine",
  "episode-src",
  "scripts",
  "src/platform",
  "src/videos",
  "src/data",
  "out",
  ".audio-cache/vo",
  ".audio-cache/sfx",
  ".audio-cache/tmp",
];

for (const d of DIRS) fs.mkdirSync(path.join(TARGET, d), { recursive: true });

function copyIfMissing(srcRel, dstRel) {
  const src = path.join(SKILL_DIR, srcRel);
  const dst = path.join(TARGET, dstRel);
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  if (!fs.existsSync(dst)) {
    fs.copyFileSync(src, dst);
    console.log(`  [+] ${dstRel}`);
  }
}

function copyDirIfMissing(srcDirRel, dstDirRel) {
  const srcDir = path.join(SKILL_DIR, srcDirRel);
  if (!fs.existsSync(srcDir)) return;
  for (const name of fs.readdirSync(srcDir)) {
    const full = path.join(srcDir, name);
    if (fs.statSync(full).isFile()) {
      copyIfMissing(path.join(srcDirRel, name), path.join(dstDirRel, name));
    }
  }
}

console.log(`Scaffolding clean Tclips workspace in: ${TARGET}`);
copyIfMissing("engine/player-template.html", "episode-engine/player-template.html");
copyIfMissing("engine/thumbnail-template.html", "episode-engine/thumbnail-template.html");
copyIfMissing("engine/build-episodes.mjs", "scripts/build-episodes.mjs");
copyIfMissing("engine/safeZones.js", "src/platform/safeZones.js");
copyIfMissing("scripts/bind-audio.mjs", "scripts/bind-audio.mjs");
copyIfMissing("scripts/brand-assets.mjs", "scripts/brand-assets.mjs");
copyIfMissing("scripts/render-thumbnail.mjs", "scripts/render-thumbnail.mjs");
copyIfMissing("scripts/make-publish-pack.mjs", "scripts/make-publish-pack.mjs");
copyIfMissing("scripts/qa.mjs", "scripts/qa.mjs");
copyIfMissing("scripts/qa.sh", "scripts/qa.sh");
copyIfMissing("scripts/render.sh", "scripts/render.sh");
copyIfMissing("scripts/retention-map.mjs", "scripts/retention-map.mjs");
copyDirIfMissing("assets/brand", "assets/brand");
copyDirIfMissing("assets/references", "assets/references");
copyDirIfMissing("assets/music", "music");
copyDirIfMissing("assets/music", "assets/music");

console.log("Tclips workspace ready! Folders strictly separated: assets/, episode-engine/, episode-src/, scripts/, src/, out/<Video Title>/{README.md,thumbnails,yt,fb,audio}/");
