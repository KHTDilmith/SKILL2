// Loads Tclips channel logos, covers & platform icons (YouTube / Facebook) as self-contained base64 data URIs
// Falls back cleanly to .agents/skills/tclips/assets/brand/ so every new Tclips project inherits brand assets automatically!
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

function findBrandDir(root) {
  const candidates = [
    path.join(root, "assets", "brand"),
    path.join(root, ".agents", "skills", "tclips", "assets", "brand"),
    path.join(os.homedir(), ".agents", "skills", "tclips", "assets", "brand"),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "tclips-logo.jpg"))) return dir;
  }
  return null;
}

function toDataUri(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return null;
  const ext = path.extname(filePath).toLowerCase();
  const mime = ext === ".png" ? "image/png" : "image/jpeg";
  return `data:${mime};base64,${fs.readFileSync(filePath).toString("base64")}`;
}

export function loadBrandAssets(root = process.cwd()) {
  const dir = findBrandDir(root);
  if (!dir) return null;
  return {
    channelName: "Tclips",
    handle: "@Tclips",
    tagline: "Sticky Man Videos",
    logo: toDataUri(path.join(dir, "tclips-logo.jpg")),
    bannerYt: toDataUri(path.join(dir, "tclips-banner-yt.jpg")),
    coverFb: toDataUri(path.join(dir, "tclips-cover-fb.jpg")),
    ytLogo: toDataUri(path.join(dir, "yt-logo.png")),
    fbLogo: toDataUri(path.join(dir, "fb-logo.png")),
  };
}
