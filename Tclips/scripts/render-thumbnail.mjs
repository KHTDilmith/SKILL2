// Programmatic 1080x1920 Tclips Thumbnail Renderer (Pure Code: HTML5 Canvas 2D + Vector Paths + Typography)
// Zero AI image generation — renders sharp master thumbnails + mobile-preview QA comparisons via headless Chrome CDP.
// Usage:
//   node scripts/render-thumbnail.mjs <slug> [--variant v1|v2|v3|all] [--line1 "THE ARMY"] [--line2 "LOST TO BIRDS"] [--out path.png]
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn, execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { loadBrandAssets } from "./brand-assets.mjs";

const ROOT = process.cwd();
const args = process.argv.slice(2);
const flagVal = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};
const slug = args.find((a, idx) => !a.startsWith("--") && !["--variant", "--line1", "--line2", "--out"].includes(args[idx - 1])) || "emu-war";
const variantArg = flagVal("--variant", "v2");
const customLine1 = flagVal("--line1", "");
const customLine2 = flagVal("--line2", "");
const customOut = flagVal("--out", "");

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    // Windows
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    // macOS
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    // Linux
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/snap/bin/chromium",
  ].filter(Boolean);
  for (const p of candidates) if (fs.existsSync(p)) return p;
  throw new Error("No Chrome, Chromium, or Edge executable found. Install Chrome/Edge or set CHROME_PATH.");
}

function deriveHeadline(epTitle) {
  const clean = String(epTitle || "WATCH THIS STORY")
    .replace(/\s*\(Hook [A-Z0-9]+\)/i, "")
    .replace(/\s*\(Rev\d+\)/i, "")
    .replace(/\(\d{3,4}\)/g, "")
    .replace(/\bTHAT\b/gi, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
  const words = clean.split(" ");
  if (words.length <= 2) return [words[0] || "WATCH", words[1] || "THIS"];
  const split = Math.min(2, Math.ceil(words.length / 2));
  return [words.slice(0, split).join(" "), words.slice(split).join(" ")];
}

const epPath = path.join(ROOT, "src", "videos", slug, "episode.json");
const ep = fs.existsSync(epPath) ? JSON.parse(fs.readFileSync(epPath, "utf8")) : { meta: { title: "The Army That Lost To Birds" }, scenes: [] };
const [defL1, defL2] = deriveHeadline(ep.meta?.title);
const line1 = customLine1 || defL1;
const line2 = customLine2 || defL2;

const rawTitle = String(ep.meta?.title || slug).replace(/[<>:"/\\|?*]+/g, "").replace(/\s*\(Hook [A-Z0-9]+\)/i, "").replace(/\s+/g, " ").trim();
const txt = (ep.scenes || []).flatMap((s) => [
  ...(s.captions || []).map((c) => c.line),
  ...(s.events || []).map((e) => `${e.title || ""} ${e.sub || ""}`),
]).join(" ");
const ym = String(ep.meta?.year || "").match(/\b(\d{3,4})\b/) || (rawTitle + " " + txt).match(/\b(1\d{3}|20\d{2}|[5-9]\d{2})\b/);
const bundleName = ym && !rawTitle.includes(ym[1]) ? `${rawTitle} (${ym[1]})` : rawTitle;

const tplPath = fs.existsSync(path.join(ROOT, "episode-engine", "thumbnail-template.html"))
  ? path.join(ROOT, "episode-engine", "thumbnail-template.html")
  : path.join(ROOT, ".agents", "skills", "tclips", "engine", "thumbnail-template.html");

const brand = loadBrandAssets(ROOT);
let html = fs.readFileSync(tplPath, "utf8");
html = html.replace("const THUMB_CONFIG = null;", () => `const THUMB_CONFIG = ${JSON.stringify({ line1, line2, variant: variantArg === "all" ? "v1" : variantArg })};`);
html = html.replace("const BRAND_LOGO_URI = null;", () => `const BRAND_LOGO_URI = ${JSON.stringify(brand?.logo || null)};`);

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tclips-thumb-"));
const htmlFile = path.join(tmpDir, "thumb.html");
fs.writeFileSync(htmlFile, html, "utf8");

const cdpPort = 9340 + Math.floor(Math.random() * 400);
const chrome = spawn(findBrowser(), [
  "--headless=new",
  `--remote-debugging-port=${cdpPort}`,
  `--user-data-dir=${path.join(tmpDir, "profile")}`,
  "--disable-gpu", "--no-sandbox", "--disable-dev-shm-usage",
  "--window-size=1080,1920",
  pathToFileURL(htmlFile).href,
], { stdio: "ignore" });

try {
  let wsUrl = null;
  for (let i = 0; i < 40; i++) {
    try {
      const pages = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
      if (pages[0]?.webSocketDebuggerUrl) { wsUrl = pages[0].webSocketDebuggerUrl; break; }
    } catch {}
    await new Promise((r) => setTimeout(r, 120));
  }
  if (!wsUrl) throw new Error("Failed to connect to Chrome CDP for thumbnail render.");

  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => {
    ws.addEventListener("open", res, { once: true });
    ws.addEventListener("error", rej, { once: true });
  });
  let id = 1;
  const pending = new Map();
  ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg.result);
      pending.delete(msg.id);
    }
  });
  const cdp = (method, params = {}) => new Promise((res) => {
    const mid = id++;
    pending.set(mid, res);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });

  await new Promise((r) => setTimeout(r, 250));
  await cdp("Runtime.evaluate", { expression: "window.__THUMB_READY", awaitPromise: true });

  const variants = variantArg === "all" ? ["v1", "v2", "v3"] : [variantArg];
  const thumbDir = path.join(ROOT, "out", bundleName, "thumbnails");
  const qaDir = path.join(ROOT, ".audio-cache", "tmp", "thumb-qa");
  fs.mkdirSync(thumbDir, { recursive: true });
  fs.mkdirSync(qaDir, { recursive: true });

  const rendered = [];
  for (const v of variants) {
    const r = await cdp("Runtime.evaluate", {
      expression: `(() => { window.__renderThumbnail(${JSON.stringify(v)}); return document.getElementById('thumb').toDataURL('image/png').slice(22); })()`,
      returnByValue: true,
    });
    const outPath = customOut && variants.length === 1
      ? path.resolve(customOut)
      : (variants.length === 1
          ? path.join(thumbDir, `${bundleName} - Thumbnail.png`)
          : path.join(qaDir, `${slug}-thumb-${v}.png`));
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, Buffer.from(r.result.value, "base64"));
    rendered.push({ variant: v, outPath });
    console.log(`Rendered programmatic thumbnail [${v}] -> ${outPath}`);
  }

  // Generate 180x320 mobile-preview QA strip so readability at tiny phone feed sizes is verified!
  if (rendered.length > 1) {
    const inputs = rendered.flatMap((x) => ["-i", x.outPath]);
    const scales = rendered.map((_, i) => `[${i}:v]scale=180:320:flags=lanczos[s${i}]`).join(";");
    const stack = rendered.map((_, i) => `[s${i}]`).join("") + `hstack=inputs=${rendered.length}[out]`;
    const stripPath = path.join(qaDir, `${slug}-mobile-preview-strip.png`);
    execFileSync("ffmpeg", [
      "-y", "-loglevel", "error", ...inputs,
      "-filter_complex", `${scales};${stack}`,
      "-map", "[out]", stripPath,
    ], { stdio: "inherit" });
    console.log(`Rendered mobile-preview QA strip (180x320 each) -> ${stripPath}`);
  } else if (rendered.length === 1) {
    const mobPath = path.join(qaDir, `${slug}-mobile-preview.png`);
    execFileSync("ffmpeg", [
      "-y", "-loglevel", "error", "-i", rendered[0].outPath,
      "-vf", "scale=180:320:flags=lanczos", mobPath,
    ], { stdio: "inherit" });
    console.log(`Rendered mobile-preview QA (180x320) -> ${mobPath}`);
  }
  ws.close();
} finally {
  chrome.kill();
  try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
}
