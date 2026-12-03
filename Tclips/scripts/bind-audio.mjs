// Pro Short-Form ElevenLabs Audio-Binding + Sidechain Ducking + Per-Scene Ambience
// + 2-Pass -14 LUFS / 48kHz Master + Audio Stems + Dual Platform-Safe (YT + FB)
// + Render-Time Safe-Zone Lint + Headless 30fps H.264 CRF-16 BT.709 Export Pipeline
//
// Usage:
//   node scripts/bind-audio.mjs emu-war [--platforms yt,fb] [--music "music/Sneaky Snitch.mp3"] [--cover] [--safe-zone-shots]
//   node scripts/bind-audio.mjs emu-war emu-war-hook-b emu-war-hook-c --platforms yt,fb
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { spawn, spawnSync, execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { loadBrandAssets } from "./brand-assets.mjs";

const ROOT = process.cwd();
const BRAND_JSON = JSON.stringify(loadBrandAssets(ROOT)).replace(/</g, "\\u003c");
const API_KEY = process.env.ELEVENLABS_API_KEY;
if (!API_KEY) {
  console.error("ERROR: ELEVENLABS_API_KEY environment variable is not set.");
  process.exit(1);
}

const args = process.argv.slice(2);
const flagVal = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};
const VOICE_ID = flagVal("--voice", "JBFqnCBsd6RMkjVDRZzb"); // George - Calm Dry Storyteller
const MODEL_ID = flagVal("--model", "eleven_turbo_v2_5");
const CUSTOM_MUSIC = flagVal("--music", "");
const MUSIC_VOL = parseFloat(flagVal("--music-vol", "0.36")); // audible on phones (~ -17 LUFS in pauses, 0 silence spans), ducks 6-8 dB under VO
const PLATFORMS_RAW = flagVal("--platforms", "yt,fb");
const AUDIO_ONLY = args.includes("--audio-only");
const THUMBNAIL_ONLY = args.includes("--thumbnail-only");
const ADD_SFX = !args.includes("--no-sfx");
const ADD_MUSIC = !args.includes("--no-music");
const EXPORT_COVER = !args.includes("--no-cover"); // ALWAYS export poster + branded thumbnail by default!
const ADD_OUTRO_VO = !args.includes("--no-outro-vo");
const SAFE_ZONE_SHOTS = args.includes("--safe-zone-shots") || process.env.SHOW_SAFE_ZONES === "1";
const RUN_ALL = args.includes("--all");
const SLUGS = RUN_ALL
  ? fs.readdirSync(path.join(ROOT, "src/videos")).filter((d) =>
      fs.existsSync(path.join(ROOT, "src/videos", d, "episode.json"))
    ).sort()
  : args.filter((a, idx) => !a.startsWith("--") && !["--voice", "--model", "--music", "--music-vol", "--platforms", "--suffix"].includes(args[idx - 1]));

const PLATFORM_MAP = {
  yt: { id: "youtube", suffix: "-yt" },
  youtube: { id: "youtube", suffix: "-yt" },
  fb: { id: "facebook", suffix: "-fb" },
  facebook: { id: "facebook", suffix: "-fb" },
  generic: { id: "generic", suffix: "-final" },
};
const PLATFORMS = PLATFORMS_RAW.split(",")
  .map((s) => PLATFORM_MAP[s.trim().toLowerCase()])
  .filter(Boolean);
if (!PLATFORMS.length) PLATFORMS.push(PLATFORM_MAP.yt, PLATFORM_MAP.fb);

if (!SLUGS.length) {
  console.error("Usage: node scripts/bind-audio.mjs <slug...> [--platforms yt,fb] [--all] [--voice <id>] [--music <path>] [--cover] [--safe-zone-shots]");
  process.exit(1);
}

const CACHE_DIR = path.join(ROOT, ".audio-cache");
const TMP_DIR = path.join(CACHE_DIR, "tmp");
const OUT_DIR = path.join(ROOT, "out");
const SZ_DIR = path.join(OUT_DIR, "safe-zones");
fs.mkdirSync(path.join(CACHE_DIR, "vo"), { recursive: true });
fs.mkdirSync(path.join(CACHE_DIR, "sfx"), { recursive: true });
fs.mkdirSync(path.join(CACHE_DIR, "music"), { recursive: true });
fs.mkdirSync(TMP_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });
if (SAFE_ZONE_SHOTS) fs.mkdirSync(SZ_DIR, { recursive: true });

const sha1 = (s) => crypto.createHash("sha1").update(s).digest("hex").slice(0, 16);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function safeTitleName(ep, slug) {
  const raw = String(ep?.meta?.title || slug).replace(/[<>:"/\\|?*]+/g, "").replace(/\s+/g, " ").trim();
  const txt = (ep?.scenes || []).flatMap((s) => [
    ...(s.captions || []).map((c) => c.line),
    ...(s.events || []).map((e) => `${e.title || ""} ${e.sub || ""}`),
  ]).join(" ");
  const ym = String(ep?.meta?.year || "").match(/\b(\d{3,4})\b/) || (raw + " " + txt).match(/\b(1\d{3}|20\d{2}|[5-9]\d{2})\b/);
  const hasYear = ym && raw.includes(ym[1]);
  return ym && !hasYear ? `${raw} (${ym[1]})` : raw;
}
// Parent episode bundle folder groups Hook A, Hook B & Hook C cleanly inside ONE folder named after the video!
function episodeBundleName(ep, slug) {
  return safeTitleName(ep, slug).replace(/\s*\(Hook [A-Z0-9]+\)/i, "").replace(/\s+/g, " ").trim();
}

async function apiFetch(url, body, retries = 3) {
  const delays = [2000, 8000, 25000];
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "xi-api-key": API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.status === 429 && attempt < retries) {
      console.log(`  [429 rate-limit] waiting ${delays[attempt] / 1000}s...`);
      await sleep(delays[attempt]);
      continue;
    }
    return res;
  }
}

function ffprobeDurationMs(filePath) {
  const out = execFileSync("ffprobe", [
    "-v", "error", "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1", filePath,
  ], { encoding: "utf8" }).trim();
  return Math.round(parseFloat(out) * 1000);
}

function alignmentToWords(lineText, alignment, fallbackDurMs) {
  const rawWords = lineText.trim().split(/\s+/);
  if (!alignment || !alignment.characters || !alignment.characters.length) {
    const step = Math.max(80, Math.floor(fallbackDurMs / Math.max(1, rawWords.length)));
    return rawWords.map((w, i) => ({ w, s: i * step, e: i === rawWords.length - 1 ? fallbackDurMs : (i + 1) * step }));
  }
  const chars = alignment.characters;
  const starts = alignment.character_start_times_seconds;
  const ends = alignment.character_end_times_seconds;
  const words = [];
  let cur = "", ws = null, we = 0;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (/\s/.test(ch)) {
      if (cur) { words.push({ w: cur, s: Math.round(ws * 1000), e: Math.round(we * 1000) }); cur = ""; ws = null; }
    } else {
      if (ws === null) ws = starts[i];
      we = ends[i];
      cur += ch;
    }
  }
  if (cur) words.push({ w: cur, s: Math.round(ws * 1000), e: Math.round(we * 1000) });
  return words.map((wd, idx) => {
    const s = Math.max(0, Math.min(wd.s, fallbackDurMs - 40));
    const e = Math.max(s + 40, Math.min(wd.e, fallbackDurMs));
    return { w: rawWords[idx] || wd.w, s, e };
  });
}

async function generateVO(text, note, voiceSettings) {
  // Default speed 1.16 targets broadcast short-form 155-175 WPM cleanly!
  const vs = {
    stability: voiceSettings?.stability ?? 0.55,
    similarity_boost: voiceSettings?.similarityBoost ?? 0.80,
    style: voiceSettings?.style ?? 0.15,
    use_speaker_boost: voiceSettings?.useSpeakerBoost ?? true,
    speed: Math.min(1.20, Math.max(1.16, voiceSettings?.speed ?? 1.16)),
  };
  const nl = (note || "").toLowerCase();
  if (nl.includes("reveal")) vs.speed = 1.08;
  else if (nl.includes("cta")) { vs.speed = 1.15; vs.style = 0.24; }
  else if (nl.includes("punchline") || nl.includes("outro")) { vs.speed = 1.10; vs.style = 0.10; }

  const key = sha1(JSON.stringify({ VOICE_ID, MODEL_ID, vs, text }));
  const mp3Path = path.join(CACHE_DIR, "vo", `${key}.mp3`);
  const alignPath = path.join(CACHE_DIR, "vo", `${key}.alignment.json`);

  if (!fs.existsSync(mp3Path) || !fs.existsSync(alignPath)) {
    const res = await apiFetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}/with-timestamps`,
      { text, model_id: MODEL_ID, voice_settings: vs }
    );
    if (!res.ok) {
      const errTxt = await res.text();
      throw new Error(`VO API ${res.status}: ${errTxt.slice(0, 200)}`);
    }
    const data = await res.json();
    fs.writeFileSync(mp3Path, Buffer.from(data.audio_base64, "base64"));
    fs.writeFileSync(alignPath, JSON.stringify(data.alignment || {}, null, 1));
  }
  const durMs = ffprobeDurationMs(mp3Path);
  const alignment = JSON.parse(fs.readFileSync(alignPath, "utf8"));
  return { mp3Path, durMs, alignment };
}

async function generateSFX(prompt, durationSeconds = 1.4) {
  const key = sha1(JSON.stringify({ prompt, durationSeconds }));
  const mp3Path = path.join(CACHE_DIR, "sfx", `${key}.mp3`);
  if (!fs.existsSync(mp3Path)) {
    const res = await apiFetch("https://api.elevenlabs.io/v1/sound-generation", {
      text: prompt,
      duration_seconds: Math.max(0.5, Math.min(22, durationSeconds)),
      prompt_influence: 0.35,
    });
    if (!res.ok) {
      const errTxt = await res.text();
      console.log(`  [SFX skip ${res.status}] ${prompt}: ${errTxt.slice(0, 100)}`);
      return null;
    }
    fs.writeFileSync(mp3Path, Buffer.from(await res.arrayBuffer()));
  }
  return mp3Path;
}

function findLocalMusic(slug) {
  if (CUSTOM_MUSIC && fs.existsSync(CUSTOM_MUSIC)) return path.resolve(CUSTOM_MUSIC);
  const musicDir = path.join(ROOT, "music");
  if (!fs.existsSync(musicDir)) return null;
  const exts = [".mp3", ".wav", ".m4a", ".ogg", ".flac"];
  const files = fs.readdirSync(musicDir).filter((f) => exts.includes(path.extname(f).toLowerCase())).sort();
  const exact = files.find((f) => path.parse(f).name.toLowerCase() === slug.toLowerCase());
  const bgm = files.find((f) => path.parse(f).name.toLowerCase().startsWith("bgm"));
  const pick = exact || bgm || files[0];
  return pick ? path.join(musicDir, pick) : null;
}

// Synthesize subtle stereo-widened per-scene ambience (wind/crickets/paper/room tone)
function buildSceneAmbienceWav(scenes, sceneStarts, totalDurationMs, outWav) {
  const durSec = (totalDurationMs / 1000).toFixed(3);
  const outdoorRanges = [];
  const nightRanges = [];
  const mapRanges = [];
  const roomRanges = [];
  scenes.forEach((sc, i) => {
    const s = (sceneStarts[i] / 1000).toFixed(2);
    const e = ((sceneStarts[i] + sc.durationMs) / 1000).toFixed(2);
    const expr = `between(t,${s},${e})`;
    if (["outbackPlains", "dustyMidday", "farmDay", "westernTown"].includes(sc.location)) outdoorRanges.push(expr);
    else if (["twilightDusk", "migrationDawn", "pirateSea"].includes(sc.location)) nightRanges.push(expr);
    else if (sc.location === "tacticalMap") mapRanges.push(expr);
    else roomRanges.push(expr);
  });
  const en = (arr) => (arr.length ? arr.join("+") : "0");
  const fc = [
    `anoisesrc=color=pink:s=48000:d=${durSec},bandpass=f=480:w=360,stereowiden=delay=18:drymix=0.7:crossfeed=0.2,volume='0.036*(${en(outdoorRanges)})':eval=frame[wind]`,
    `aevalsrc='0.14*sin(2*PI*4200*t)*pow(0.5+0.5*sin(2*PI*3.5*t),6)+0.06*sin(2*PI*220*t)':s=48000:d=${durSec},aformat=channel_layouts=stereo,stereowiden=delay=14,volume='0.026*(${en(nightRanges)})':eval=frame[night]`,
    `anoisesrc=color=white:s=48000:d=${durSec},bandpass=f=2400:w=1200,stereowiden=delay=12,volume='0.016*(${en(mapRanges)})':eval=frame[paper]`,
    `anoisesrc=color=brown:s=48000:d=${durSec},lowpass=f=240,aformat=channel_layouts=stereo,volume='0.024*(${en(roomRanges)})':eval=frame[room]`,
    `[wind][night][paper][room]amix=inputs=4:duration=shortest:normalize=0,afade=t=in:st=0:d=0.20,afade=t=out:st=${Math.max(0, totalDurationMs / 1000 - 0.12).toFixed(3)}:d=0.12[out]`,
  ].join(";");
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error",
    "-filter_complex", fc,
    "-map", "[out]",
    "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", outWav,
  ], { stdio: "inherit" });
  return outWav;
}

function prepareMusicBed(srcFile, durationMs, silenceWindows, outWav) {
  const durSec = (durationMs / 1000).toFixed(3);
  // Hard cut at ending (no slow decay to silence — tiny 60ms de-click only!)
  const fadeOutSt = Math.max(0, durationMs / 1000 - 0.06).toFixed(3);
  // 150Hz HPF + vocal pocket EQ (-4dB @ 2.2kHz) + subtle dramatic dip (0.42) so bed breathes with zero dead air >0.5s!
  const silExpr = silenceWindows.length
    ? silenceWindows.map(([s, e]) => `between(t,${s.toFixed(2)},${e.toFixed(2)})`).join("+")
    : "0";
  const dipExpr = `if(${silExpr},0.42,1.0)`;
  const af = [
    "aformat=sample_rates=48000:channel_layouts=stereo",
    `atrim=0:${durSec},asetpts=PTS-STARTPTS`,
    "highpass=f=150",
    "equalizer=f=2200:t=q:w=1.2:g=-4",
    `volume='${dipExpr}':eval=frame`,
    "afade=t=in:st=0:d=0.15",
    `afade=t=out:st=${fadeOutSt}:d=0.06`,
  ].join(",");
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error",
    "-stream_loop", "-1", "-i", srcFile,
    "-af", af,
    "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", outWav,
  ], { stdio: "inherit" });
  return outWav;
}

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

async function renderSilentMp4(playerHtmlPath, width, height, fps, durationMs, outSilentMp4, opts = {}) {
  const { platformId = "youtube", posterPngPath = null, coverPngPath = null, safeZoneShotPrefix = null } = opts;
  const browserPath = findBrowser();
  const port = 9222 + Math.floor(Math.random() * 400);
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "ah-chrome-"));
  const url = pathToFileURL(playerHtmlPath).href;

  const chrome = spawn(browserPath, [
    "--headless=new",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    "--disable-gpu",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--mute-audio",
    `--window-size=${width},${height}`,
    url,
  ], { stdio: "ignore" });

  try {
    let wsUrl = null;
    for (let i = 0; i < 40; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${port}/json/list`);
        const pages = await res.json();
        const page = pages.find((p) => p.type === "page" && p.webSocketDebuggerUrl);
        if (page) { wsUrl = page.webSocketDebuggerUrl; break; }
      } catch {}
      await sleep(150);
    }
    if (!wsUrl) throw new Error("Failed to connect to headless Chrome CDP.");

    const ws = new WebSocket(wsUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener("open", resolve, { once: true });
      ws.addEventListener("error", reject, { once: true });
    });

    let msgId = 1;
    const pending = new Map();
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    });
    const cdp = (method, params = {}) => new Promise((resolve, reject) => {
      const id = msgId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

    for (let i = 0; i < 40; i++) {
      const r = await cdp("Runtime.evaluate", { expression: "typeof window.__renderAt === 'function'", returnByValue: true });
      if (r.result?.value === true) break;
      await sleep(100);
    }
    // Wait for embedded Tclips logos, banners & YT/FB icons to decode before Frame 0!
    await cdp("Runtime.evaluate", {
      expression: "window.__BRAND_READY ? window.__BRAND_READY : Promise.resolve()",
      awaitPromise: true,
    });

    // Set active platform & run mandatory render-time Safe-Zone Lint BEFORE rendering!
    const lintRes = await cdp("Runtime.evaluate", {
      expression: `(() => {
        window.__PLATFORM = ${JSON.stringify(platformId)};
        window.__SHOW_SAFE_ZONES = false;
        return typeof window.__lintSafeZones === 'function'
          ? window.__lintSafeZones(${JSON.stringify(platformId)})
          : { ok: true, platform: ${JSON.stringify(platformId)}, violations: [] };
      })()`,
      returnByValue: true,
    });
    const lint = lintRes.result?.value || { ok: true, violations: [] };
    if (!lint.ok) {
      console.error(`  SAFE-ZONE LINT FAILED [${platformId}] (${lint.violations.length} violation(s)):`);
      for (const v of lint.violations) {
        console.error(`    - [${v.platform}] ${v.type} @ ${(v.atMs / 1000).toFixed(2)}s overflow ${v.overflowPx}px: "${v.text}"`);
      }
      throw new Error(`Safe-zone lint failed for platform "${platformId}" with ${lint.violations.length} violation(s).`);
    }
    console.log(`  Safe-zone lint [${platformId}]: PASS (0 violations)`);

    // Standard short-form render preset: H.264 CRF 16, yuv420p, bt709 + subtle anti-banding grain
    if (outSilentMp4) {
    const totalFrames = Math.ceil((durationMs / 1000) * fps);
    const ff = spawn("ffmpeg", [
      "-y", "-loglevel", "error",
      "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", String(fps),
      "-i", "-",
      "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709,noise=alls=2:allf=t+u,format=yuv420p",
      "-c:v", "libx264", "-crf", "16", "-preset", "medium",
      "-pix_fmt", "yuv420p",
      "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
      "-movflags", "+faststart",
      outSilentMp4,
    ], { stdio: ["pipe", "inherit", "inherit"] });

    const ffDone = new Promise((resolve, reject) => {
      ff.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg video exited ${code}`))));
    });

    const msPerFrame = 1000 / fps;
    for (let f = 0; f < totalFrames; f++) {
      const ms = Math.min(durationMs, f * msPerFrame);
      const r = await cdp("Runtime.evaluate", {
        expression: `(() => { window.__renderAt(${ms.toFixed(2)}); return document.getElementById('stage').toDataURL('image/jpeg', 0.96).slice(23); })()`,
        returnByValue: true,
      });
      const buf = Buffer.from(r.result.value, "base64");
      if (!ff.stdin.write(buf)) {
        await new Promise((res) => ff.stdin.once("drain", res));
      }
      if (f % 150 === 0 || f === totalFrames - 1) {
        process.stdout.write(`\r  [${platformId}] Rendering frames: ${f + 1}/${totalFrames} (${Math.round(((f + 1) / totalFrames) * 100)}%)`);
      }
    }
    process.stdout.write("\n");
    ff.stdin.end();
    await ffDone;
    }

    // Frame-1 Clean Poster + High-Contrast Branded Tclips Thumbnail export (auto-generated on every episode!)
    if (posterPngPath) {
      const pr = await cdp("Runtime.evaluate", {
        expression: `(() => {
          window.__SHOW_SAFE_ZONES = false;
          window.__renderAt(200);
          return document.getElementById('stage').toDataURL('image/png').slice(22);
        })()`,
        returnByValue: true,
      });
      fs.writeFileSync(posterPngPath, Buffer.from(pr.result.value, "base64"));
      console.log(`  Exported Frame-1 poster: ${posterPngPath}`);
    }
    if (coverPngPath) {
      const thumbTitle = String(opts.episodeTitle || "ABSURDLY TRUE").toUpperCase();
      const tr = await cdp("Runtime.evaluate", {
        expression: `(() => {
          window.__SHOW_SAFE_ZONES = false;
          window.__renderAt(200);
          const cv = document.getElementById('stage'), c = cv.getContext('2d');
          const W = cv.width, H = cv.height;
          c.save();
          // Split title cleanly into 2 high-impact thumbnail lines
          const words = ${JSON.stringify(thumbTitle)}.split(/\\s+/);
          const mid = Math.ceil(words.length / 2);
          const l1 = words.slice(0, mid).join(' ');
          const l2 = words.slice(mid).join(' ');
          // Bold dark-crimson headline banner cleanly at top (y 110..296, clear of character eyes/eyebrows!)
          const bw = Math.round(W * 0.88), bh = 186;
          const bx = (W - bw) / 2, by = 110;
          c.shadowColor = 'rgba(0,0,0,0.68)'; c.shadowBlur = 28; c.shadowOffsetY = 8;
          const bg = c.createLinearGradient(bx, by, bx + bw, by + bh);
          bg.addColorStop(0, 'rgba(12,14,22,0.96)'); bg.addColorStop(1, 'rgba(34,10,16,0.96)');
          c.fillStyle = bg; c.strokeStyle = '#ff2a2a'; c.lineWidth = 6;
          c.beginPath(); c.roundRect(bx, by, bw, bh, 26); c.fill(); c.stroke();
          c.shadowBlur = 0; c.shadowOffsetY = 0;
          // Crisp Tclips circular avatar badge overlapping left edge of headline banner
          const avR = 56, avX = bx + 78, avY = by + bh / 2;
          c.save();
          c.beginPath(); c.arc(avX, avY, avR, 0, Math.PI * 2); c.clip();
          if (typeof BRAND_IMGS !== 'undefined' && BRAND_IMGS.logo && BRAND_IMGS.logo.naturalWidth) {
            c.drawImage(BRAND_IMGS.logo, avX - avR, avY - avR, avR * 2, avR * 2);
          } else {
            c.fillStyle = '#cc1a1a'; c.fillRect(avX - avR, avY - avR, avR * 2, avR * 2);
          }
          c.restore();
          c.strokeStyle = '#ffe169'; c.lineWidth = 4.5;
          c.beginPath(); c.arc(avX, avY, avR, 0, Math.PI * 2); c.stroke();
          // High-contrast 2-line hook title text
          const tx = bx + 158 + (bw - 178) / 2;
          c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillStyle = '#ffe169'; c.font = '900 52px system-ui, sans-serif';
          c.fillText(l1, tx, l2 ? by + bh * 0.34 : by + bh * 0.50, bw - 186);
          if (l2) {
            c.fillStyle = '#ffffff'; c.font = '900 50px system-ui, sans-serif';
            c.fillText(l2, tx, by + bh * 0.70, bw - 186);
          }
          // Punchy bottom "TRUE STORY · Tclips" pill inside bottom-safe area (y 1440)
          const pw = 420, ph = 58, px = (W - pw) / 2, py = 1445;
          c.fillStyle = 'rgba(255,26,26,0.95)'; c.strokeStyle = '#ffffff'; c.lineWidth = 3.5;
          c.beginPath(); c.roundRect(px, py, pw, ph, 999); c.fill(); c.stroke();
          c.fillStyle = '#ffffff'; c.font = '900 28px system-ui, sans-serif';
          c.fillText('TRUE STORY  ·  Tclips', W / 2, py + ph / 2 + 1);
          c.restore();
          return cv.toDataURL('image/png').slice(22);
        })()`,
        returnByValue: true,
      });
      fs.writeFileSync(coverPngPath, Buffer.from(tr.result.value, "base64"));
      console.log(`  Exported branded thumbnail: ${coverPngPath}`);
    }

    // Optional SHOW_SAFE_ZONES=1 verification screenshots (start / mid / end)
    if (safeZoneShotPrefix) {
      const shots = [
        ["start", 250],
        ["mid", Math.round(durationMs * 0.50)],
        ["end", Math.max(0, durationMs - 650)],
      ];
      for (const [label, tMs] of shots) {
        const sr = await cdp("Runtime.evaluate", {
          expression: `(() => {
            window.__SHOW_SAFE_ZONES = true;
            window.__renderAt(${tMs});
            const out = document.getElementById('stage').toDataURL('image/png').slice(22);
            window.__SHOW_SAFE_ZONES = false;
            return out;
          })()`,
          returnByValue: true,
        });
        const shotPath = `${safeZoneShotPrefix}-${label}.png`;
        fs.writeFileSync(shotPath, Buffer.from(sr.result.value, "base64"));
      }
      console.log(`  Exported 3 safe-zone screenshots: ${safeZoneShotPrefix}-{start,mid,end}.png`);
    }
    ws.close();
  } finally {
    chrome.kill();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

function panFilter(panVal = 0) {
  const p = Math.max(-0.8, Math.min(0.8, panVal || 0));
  const l = ((1 - p) * 0.5).toFixed(3);
  const r = ((1 + p) * 0.5).toFixed(3);
  return `pan=stereo|c0=${l}*c0+${l}*c1|c1=${r}*c0+${r}*c1`;
}

// Broadcast-grade 2-pass Audio Mix + Individual Stem Export (vo.wav, music.wav, sfx.wav):
// - Centered VO bus (~ -15 LUFS)
// - Music bed HPF 150Hz + real sidechaincompress ducking 6-8 dB under VO (~ -17 LUFS in pauses)
// - SFX bus stereo-panned + hard-capped peak limiter (never exceeds VO + 3 dB!)
// - Stereo-widened per-scene ambience bus
// - True 2-pass loudnorm (-14 LUFS, -1.5 dBTP, LRA <= 7) + explicit aresample=48000
function buildAudioMasterAndStems(slug, voTracks, sfxTracks, musicFile, ambFile, totalDurationMs, audioOutDir) {
  const durSec = (totalDurationMs / 1000).toFixed(3);
  const inputs = [];
  const filters = [];
  let inIdx = 0;

  // 1. VO Bus (strictly centered mono->stereo)
  const voLabels = [];
  for (let i = 0; i < voTracks.length; i++) {
    const tr = voTracks[i];
    inputs.push("-i", tr.file);
    const delay = Math.max(0, Math.round(tr.startMs));
    filters.push(
      `[${inIdx}:a]aformat=sample_rates=48000:channel_layouts=stereo,pan=stereo|c0=0.5*c0+0.5*c1|c1=0.5*c0+0.5*c1,volume=1.08${delay > 0 ? `,adelay=${delay}|${delay}` : ""}[vo${i}]`
    );
    voLabels.push(`[vo${i}]`);
    inIdx++;
  }
  filters.push(`${voLabels.join("")}amix=inputs=${voLabels.length}:duration=longest:normalize=0,atrim=0:${durSec},asetpts=PTS-STARTPTS,asplit=3[vobus][vosc][vostem]`);

  // 2. SFX Bus (stereo-panned + peak-capped so SFX never overpowers voiceover!)
  let hasSfxBus = false;
  if (sfxTracks.length) {
    const sfxLabels = [];
    for (let i = 0; i < sfxTracks.length; i++) {
      const tr = sfxTracks[i];
      inputs.push("-i", tr.file);
      const delay = Math.max(0, Math.round(tr.startMs));
      const vol = tr.volume ?? 0.34;
      let ch = `[${inIdx}:a]aformat=sample_rates=48000:channel_layouts=stereo,${panFilter(tr.pan)},volume=${vol}`;
      if (tr.trimSec) ch += `,atrim=0:${tr.trimSec.toFixed(3)},asetpts=PTS-STARTPTS`;
      if (tr.fadeOutSec && tr.trimSec) {
        ch += `,afade=t=out:st=${Math.max(0, tr.trimSec - tr.fadeOutSec).toFixed(3)}:d=${tr.fadeOutSec.toFixed(3)}`;
      }
      if (delay > 0) ch += `,adelay=${delay}|${delay}`;
      ch += `[sfx${i}]`;
      filters.push(ch);
      sfxLabels.push(`[sfx${i}]`);
      inIdx++;
    }
    filters.push(`${sfxLabels.join("")}amix=inputs=${sfxLabels.length}:duration=longest:normalize=0,atrim=0:${durSec},asetpts=PTS-STARTPTS,alimiter=limit=0.50:attack=3:release=40:level=disabled,asplit=2[sfxbus][sfxstem]`);
    hasSfxBus = true;
  } else {
    filters.push(`anullsrc=r=48000:cl=stereo,atrim=0:${durSec}[sfxstem]`);
  }

  // 3. Music Bus with real Sidechain Ducking (6-8 dB under VO, 300ms release!)
  const finalInputs = ["[vobus]"];
  if (hasSfxBus) finalInputs.push("[sfxbus]");
  const musicStemParts = [];
  if (musicFile && fs.existsSync(musicFile)) {
    inputs.push("-i", musicFile);
    filters.push(`[${inIdx}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${MUSIC_VOL}[bgmin]`);
    filters.push(`[bgmin][vosc]sidechaincompress=threshold=0.025:ratio=5.5:attack=20:release=300:makeup=1,asplit=2[bgmbus][bgmstem]`);
    finalInputs.push("[bgmbus]");
    musicStemParts.push("[bgmstem]");
    inIdx++;
  } else {
    filters.push(`[vosc]anullsink`);
  }

  // 4. Stereo Per-Scene Ambience Bus
  if (ambFile && fs.existsSync(ambFile)) {
    inputs.push("-i", ambFile);
    filters.push(`[${inIdx}:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[ambbus][ambstem]`);
    finalInputs.push("[ambbus]");
    musicStemParts.push("[ambstem]");
    inIdx++;
  }

  if (musicStemParts.length === 2) {
    filters.push(`${musicStemParts.join("")}amix=inputs=2:duration=longest:normalize=0,atrim=0:${durSec},asetpts=PTS-STARTPTS[musicstem]`);
  } else if (musicStemParts.length === 1) {
    filters.push(`${musicStemParts[0]}atrim=0:${durSec},asetpts=PTS-STARTPTS[musicstem]`);
  } else {
    filters.push(`anullsrc=r=48000:cl=stereo,atrim=0:${durSec}[musicstem]`);
  }

  filters.push(`${finalInputs.join("")}amix=inputs=${finalInputs.length}:duration=longest:normalize=0,atrim=0:${durSec},asetpts=PTS-STARTPTS[premix]`);

  const slugAudioDir = path.join(audioOutDir, slug);
  fs.mkdirSync(slugAudioDir, { recursive: true });
  const preMixWav = path.join(TMP_DIR, `${slug}-premix.wav`);
  const voStemWav = path.join(slugAudioDir, "vo.wav");
  const musicStemWav = path.join(slugAudioDir, "music.wav");
  const sfxStemWav = path.join(slugAudioDir, "sfx.wav");

  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error",
    ...inputs,
    "-filter_complex", filters.join(";"),
    "-map", "[premix]", "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", preMixWav,
    "-map", "[vostem]", "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", voStemWav,
    "-map", "[musicstem]", "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", musicStemWav,
    "-map", "[sfxstem]", "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", sfxStemWav,
  ], { stdio: "inherit" });

  // Pass 1: Measure loudness stats accurately (target TP -2.0 dBTP so AAC inter-sample peaks stay <= -1.6 dBTP!)
  const p1 = spawnSync("ffmpeg", [
    "-i", preMixWav,
    "-af", "loudnorm=I=-14:TP=-2.0:LRA=7:print_format=json",
    "-f", "null", process.platform === "win32" ? "NUL" : "/dev/null",
  ], { encoding: "utf8" });
  const jMatch = String(p1.stderr || "").match(/\{[\s\S]*?"input_i"[\s\S]*?\}/);
  let lnFilter = "loudnorm=I=-14:TP=-2.0:LRA=7,alimiter=limit=0.77:level=disabled,aresample=48000";
  if (jMatch) {
    try {
      const m = JSON.parse(jMatch[0]);
      lnFilter = `loudnorm=I=-14:TP=-2.0:LRA=7:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,alimiter=limit=0.77:level=disabled,aresample=48000`;
    } catch {}
  }

  const masterWav = path.join(TMP_DIR, `${slug}-master-audio.wav`);
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error",
    "-i", preMixWav,
    "-af", lnFilter,
    "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le",
    masterWav,
  ], { stdio: "inherit" });
  try { fs.unlinkSync(preMixWav); } catch {}
  return { masterWav, voStemWav, musicStemWav, sfxStemWav };
}

function muxAudio(silentMp4, masterWav, outFinalMp4) {
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error",
    "-i", silentMp4,
    "-i", masterWav,
    "-c:v", "copy",
    "-c:a", "aac", "-ar", "48000", "-b:a", "192k",
    "-movflags", "+faststart",
    "-shortest",
    outFinalMp4,
  ], { stdio: "inherit" });
}

async function processEpisode(slug) {
  const epDir = path.join(ROOT, "src/videos", slug);
  const epPath = path.join(epDir, "episode.json");
  const origPath = path.join(epDir, "episode.orig.json");
  if (!fs.existsSync(origPath) || fs.statSync(epPath).mtimeMs > fs.statSync(origPath).mtimeMs + 1000) {
    fs.copyFileSync(epPath, origPath);
  }
  const ep = JSON.parse(fs.readFileSync(origPath, "utf8"));

  console.log(`\n=== [${slug}] ${ep.meta.title} (${ep.meta.aspect}, ${ep.scenes.length} scenes) ===`);
  const voTracks = [];
  const sfxTracks = [];
  const silenceWindows = [];
  const wordTimings = [];
  let globalCursor = 0;
  const oldSceneStarts = [];
  const newSceneStarts = [];
  const oldSceneDurs = ep.scenes.map((s) => s.durationMs);
  { let a = 0; for (const d of oldSceneDurs) { oldSceneStarts.push(a); a += d; } }

  let voCount = 0;
  let totalWords = 0;
  let outroVoByPlatform = null;
  let brandSceneStartMs = null;
  for (let si = 0; si < ep.scenes.length; si++) {
    const sc = ep.scenes[si];
    const isFirst = si === 0, isLast = si === ep.scenes.length - 1;
    const oldDur = sc.durationMs;
    newSceneStarts.push(globalCursor);

    // Auto-voice the full-screen Tclips brandEndCard with native YT ("subscribe") vs FB ("follow") spoken CTA!
    if (ADD_OUTRO_VO && sc.location === "brandEndCard" && (sc.captions || []).length === 0) {
      brandSceneStartMs = globalCursor;
      const ytText = "Enjoyed that? Hit like, share, and subscribe to Tclips for more.";
      const fbText = "Enjoyed that? Hit like, share, and follow Tclips for more.";
      const ytVo = await generateVO(ytText, "cta", ep.audio?.voice?.settings);
      const fbVo = await generateVO(fbText, "cta", ep.audio?.voice?.settings);
      outroVoByPlatform = { youtube: ytVo, facebook: fbVo, generic: fbVo };
      voCount++;
      totalWords += ytText.split(/\s+/).length;
      const newDur = Math.max(oldDur, Math.max(ytVo.durMs, fbVo.durMs) + 340);
      const ratio = newDur / Math.max(1, oldDur);
      sc.durationMs = Math.round(newDur);
      sc.camera = sc.camera.map((k) => ({ ...k, t: Math.min(sc.durationMs, Math.round(k.t * ratio)) }));
      if (sc.events) {
        sc.events = sc.events.map((ev) => {
          const out = { ...ev };
          for (const k of ["startMs", "endMs"]) {
            if (out[k] !== undefined) out[k] = Math.min(sc.durationMs, Math.round(out[k] * ratio));
          }
          return out;
        });
      }
      globalCursor += sc.durationMs;
      continue;
    }

    const noteStr = sc.captions.map((c) => c.note || "").join(" ").toLowerCase();
    const isRevealOrPunch = sc.location === "spotlightCut" || noteStr.includes("reveal") || noteStr.includes("punchline") || isLast;
    let localCursor = isFirst ? 50 : (isRevealOrPunch ? 320 : 45);
    if (!isFirst && isRevealOrPunch) {
      silenceWindows.push([globalCursor / 1000, (globalCursor + 320) / 1000]);
    }

    let prevQuestion = false;
    for (let ci = 0; ci < sc.captions.length; ci++) {
      const cap = sc.captions[ci];
      if (ci > 0) localCursor += prevQuestion ? 300 : 100;
      const { mp3Path, durMs, alignment } = await generateVO(cap.line, cap.note, ep.audio?.voice?.settings);
      voCount++;
      const alignedWords = alignmentToWords(cap.line, alignment, durMs);
      totalWords += alignedWords.length;
      cap.startMs = isFirst && ci === 0 ? 0 : localCursor;
      cap.words = alignedWords.map((wd) => ({
        w: wd.w,
        s: localCursor + wd.s,
        e: localCursor + wd.e,
      }));
      wordTimings.push({
        scene: sc.id,
        line: cap.line,
        startMs: globalCursor + localCursor,
        endMs: globalCursor + localCursor + durMs,
        words: alignedWords.map((wd) => ({ w: wd.w, s: globalCursor + localCursor + wd.s, e: globalCursor + localCursor + wd.e })),
      });
      voTracks.push({ file: mp3Path, startMs: globalCursor + localCursor, kind: "vo" });
      localCursor += durMs;
      prevQuestion = /\?$/.test(cap.line.trim());
    }

    // Preserve exact duration on silent visual outro/stinger beats (e.g. 1.85s full-screen Tclips brandEndCard)!
    const hasCaptions = (sc.captions || []).length > 0;
    const isPunchBeforeEnd = si === ep.scenes.length - 2 && ep.scenes[ep.scenes.length - 1]?.location === "brandEndCard";
    const tailPad = isLast ? 900 : (isPunchBeforeEnd ? 680 : (prevQuestion ? 220 : 55));
    const newDur = hasCaptions ? Math.max(850, localCursor + tailPad) : oldDur;
    const ratio = newDur / Math.max(1, oldDur);
    sc.durationMs = Math.round(newDur);
    sc.camera = sc.camera.map((k) => ({ ...k, t: Math.min(sc.durationMs, Math.round(k.t * ratio)) }));
    sc.actors = sc.actors.map((a) => ({
      ...a,
      track: a.track.map((k) => ({ ...k, t: Math.min(sc.durationMs, Math.round(k.t * ratio)) })),
    }));
    if (sc.events) {
      sc.events = sc.events.map((ev) => {
        const out = { ...ev };
        for (const k of ["startMs", "endMs", "eatenAtMs", "fireStartMs", "fireEndMs", "stopAtMs"]) {
          if (out[k] !== undefined) out[k] = Math.min(sc.durationMs, Math.round(out[k] * ratio));
        }
        return out;
      });
    }
    globalCursor += sc.durationMs;
  }

  // Story SFX + Opening Sound Hook (within 0.3s!) + Stereo Panning
  let sfxCount = 0;
  if (ADD_SFX) {
    const hookSfx = await generateSFX("subtle crisp cinematic sub-bass documentary opening hit", 1.0);
    if (hookSfx) { sfxTracks.push({ file: hookSfx, startMs: 0, volume: 0.32, trimSec: 0.75, fadeOutSec: 0.35, pan: 0 }); sfxCount++; }

    const graphicCuts = new Set(["infographicCut", "weaponCut", "tacticalMap"]);
    const popSfx = await generateSFX("soft airy cinematic documentary whoosh transition", 0.6);
    if (popSfx) {
      for (let si = 1; si < ep.scenes.length; si++) {
        if (graphicCuts.has(ep.scenes[si].location)) {
          sfxTracks.push({ file: popSfx, startMs: Math.max(0, newSceneStarts[si] - 50), volume: 0.18, trimSec: 0.30, fadeOutSec: 0.12, pan: 0 });
          sfxCount++;
        }
      }
    }

    for (const s of ep.audio?.sfx || []) {
      let si = ep.scenes.length - 1;
      for (let k = 0; k < oldSceneStarts.length; k++) {
        if (s.atMs < oldSceneStarts[k] + oldSceneDurs[k]) { si = k; break; }
      }
      const localFrac = (s.atMs - oldSceneStarts[si]) / Math.max(1, oldSceneDurs[si]);
      const newAtMs = Math.round(newSceneStarts[si] + localFrac * ep.scenes[si].durationMs);
      s.atMs = newAtMs;
      const sfxPrompt = `${s.name}${s.note ? ", " + s.note : ""}, realistic sound effect`;
      const sfxFile = await generateSFX(sfxPrompt, 1.5);
      if (sfxFile) {
        sfxTracks.push({
          file: sfxFile,
          startMs: newAtMs,
          volume: 0.36,
          trimSec: 1.35,
          fadeOutSec: 0.30,
          pan: s.pan ?? 0,
        });
        sfxCount++;
      }
    }
  }

  // Per-scene stereo ambience bed + high-passed BGM bed (kept in .audio-cache/tmp and cleaned after mux!)
  const ambWav = path.join(TMP_DIR, `${slug}-scene-amb.wav`);
  buildSceneAmbienceWav(ep.scenes, newSceneStarts, globalCursor, ambWav);

  let bedWav = null;
  const localMusic = ADD_MUSIC ? findLocalMusic(slug) : null;
  if (localMusic) {
    bedWav = path.join(TMP_DIR, `${slug}-bgm.wav`);
    prepareMusicBed(localMusic, globalCursor, silenceWindows, bedWav);
    console.log(`  Using BGM: ${path.basename(localMusic)} (HPF 150Hz + sidechain ducking + dramatic pause breathe)`);
  }

  ep.meta.durationMs = globalCursor;
  fs.writeFileSync(epPath, JSON.stringify(ep, null, 1));
  fs.utimesSync(origPath, new Date(), new Date(Date.now() + 2000));

  // Per-video self-contained bundle folder:
  // out/<Video Title>/{README.md, thumbnails/, yt/, fb/, audio/<slug>/}
  const fileBase = safeTitleName(ep, slug);
  const bundleName = episodeBundleName(ep, slug);
  const bundleDir = path.join(OUT_DIR, bundleName);
  const ytOutDir = path.join(bundleDir, "yt");
  const fbOutDir = path.join(bundleDir, "fb");
  const thumbOutDir = path.join(bundleDir, "thumbnails");
  const audioBaseDir = path.join(bundleDir, "audio");
  const slugAudioDir = path.join(audioBaseDir, slug);
  fs.mkdirSync(ytOutDir, { recursive: true });
  fs.mkdirSync(fbOutDir, { recursive: true });
  fs.mkdirSync(thumbOutDir, { recursive: true });
  fs.mkdirSync(slugAudioDir, { recursive: true });

  const wpm = Math.round((totalWords / (globalCursor / 1000)) * 60);
  const timingsPath = path.join(slugAudioDir, "word-timings.json");
  fs.writeFileSync(timingsPath, JSON.stringify({
    slug, title: ep.meta.title, durationMs: globalCursor, totalWords, wpm, lines: wordTimings,
  }, null, 2));

  const tpl = fs.readFileSync(path.join(ROOT, "episode-engine/player-template.html"), "utf8");
  const json = JSON.stringify(ep).replace(/</g, "\\u003c");
  let html = tpl.replace("const EPISODE = null;", () => "const EPISODE = " + json + ";");
  html = html.replace("const BRAND_ASSETS = null;", () => "const BRAND_ASSETS = " + BRAND_JSON + ";");
  html = html.replace(/<title>[\s\S]*?<\/title>/, () => "<title>" + ep.meta.title.replace(/[<>&]/g, "") + "</title>");
  html = html.replace("</style>", () => "  #export, #sheet, #hint { display:none !important; }\n</style>");
  const playerPath = path.join(epDir, "player.html");
  fs.writeFileSync(playerPath, html);

  console.log(`  VO: ${voCount} lines (${totalWords} words @ ${wpm} WPM) | SFX: ${sfxCount} | Runtime: ${(globalCursor / 1000).toFixed(2)}s`);

  // Build shared or platform-voiced 2-pass broadcast audio master(s) (-14 LUFS / -1.5 dBTP / 48kHz) + stems!
  const masterCache = new Map();
  async function getMasterForPlatform(platId) {
    const key = outroVoByPlatform ? platId : "shared";
    if (masterCache.has(key)) return masterCache.get(key);
    const tracks = outroVoByPlatform && outroVoByPlatform[platId]
      ? [...voTracks, { file: outroVoByPlatform[platId].mp3Path, startMs: brandSceneStartMs + 70, kind: "vo" }]
      : voTracks;
    const stemSlug = (outroVoByPlatform && platId === "facebook" && PLATFORMS.length > 1) ? `${slug}-fb-outro` : slug;
    console.log(`  Building 2-pass broadcast audio master [${key}] (-14 LUFS / -1.5 dBTP / 48kHz) + stems...`);
    const { masterWav } = buildAudioMasterAndStems(
      slug,
      tracks, sfxTracks, bedWav, ambWav, globalCursor, audioBaseDir
    );
    // Keep unique temp masterWav path per platform so YT & FB don't overwrite each other!
    const platMaster = path.join(TMP_DIR, `${slug}-${key}-master-audio.wav`);
    fs.copyFileSync(masterWav, platMaster);
    try { fs.unlinkSync(masterWav); } catch {}
    masterCache.set(key, platMaster);
    return platMaster;
  }

  // Fast --thumbnail-only path (exports clean Frame-1 poster + programmatic Master Thumbnail + publish README!)
  if (THUMBNAIL_ONLY) {
    const posterPath = path.join(thumbOutDir, `${fileBase} - Poster.png`);
    const masterThumbPath = path.join(thumbOutDir, `${bundleName} - Thumbnail.png`);
    await renderSilentMp4(playerPath, ep.meta.width, ep.meta.height, ep.meta.fps || 30, globalCursor, null, {
      platformId: "youtube",
      posterPngPath: posterPath,
      coverPngPath: null,
      episodeTitle: ep.meta.title,
    });
    const thumbScript = path.join(ROOT, "scripts", "render-thumbnail.mjs");
    if (fs.existsSync(thumbScript)) {
      execFileSync(process.execPath, [thumbScript, slug, "--variant", "v2", "--out", masterThumbPath], { stdio: "inherit" });
    }
    const packScript = path.join(ROOT, "scripts", "make-publish-pack.mjs");
    if (fs.existsSync(packScript)) {
      execFileSync(process.execPath, [packScript, slug, "--music", localMusic ? path.parse(localMusic).name : "Sneaky Snitch"], { stdio: "inherit" });
    }
    for (const tmp of [ambWav, bedWav]) { if (tmp) try { fs.unlinkSync(tmp); } catch {} }
    return;
  }

  // Render each requested platform master into out/<Video Title>/{yt,fb}/<Title> - YT|FB.mp4!
  let exportedPoster = false;
  for (const plat of PLATFORMS) {
    const platDir = plat.id === "facebook" ? fbOutDir : ytOutDir;
    const platTag = plat.id === "facebook" ? "FB" : "YT";
    const silentMp4 = path.join(TMP_DIR, `${slug}${plat.suffix}-silent.mp4`);
    const finalMp4 = path.join(platDir, `${fileBase} - ${platTag}.mp4`);
    const posterPath = (!exportedPoster && EXPORT_COVER) ? path.join(thumbOutDir, `${fileBase} - Poster.png`) : null;
    const thumbPath = null; // Master programmatic thumbnail is rendered cleanly via scripts/render-thumbnail.mjs!
    const szPrefix = SAFE_ZONE_SHOTS ? path.join(SZ_DIR, `${slug}-${plat.id}`) : null;

    if (AUDIO_ONLY && fs.existsSync(silentMp4)) {
      console.log(`  [${plat.id}] Reusing cached silent video: ${path.basename(silentMp4)} (--audio-only)`);
    } else {
      await renderSilentMp4(playerPath, ep.meta.width, ep.meta.height, ep.meta.fps || 30, globalCursor, silentMp4, {
        platformId: plat.id,
        posterPngPath: posterPath,
        coverPngPath: thumbPath,
        episodeTitle: ep.meta.title,
        safeZoneShotPrefix: szPrefix,
      });
      if (posterPath) exportedPoster = true;
    }
    const platMasterWav = await getMasterForPlatform(plat.id);
    muxAudio(silentMp4, platMasterWav, finalMp4);
    console.log(`  Done [${plat.id}] -> ${finalMp4}`);
  }
  console.log(`  Stems exported: out/${bundleName}/audio/${slug}/{vo,music,sfx}.wav + word-timings.json`);
  // Render ONE strong programmatic Master Thumbnail shared consistently across all hook variants!
  const thumbScript = path.join(ROOT, "scripts", "render-thumbnail.mjs");
  const masterThumbPath = path.join(thumbOutDir, `${bundleName} - Thumbnail.png`);
  if (EXPORT_COVER && fs.existsSync(thumbScript)) {
    execFileSync(process.execPath, [thumbScript, slug, "--variant", "v2", "--out", masterThumbPath], { stdio: "inherit" });
  }
  // Auto-generate copy-paste YouTube & Facebook publish README (out/<Video Title>/README.md)!
  const packScript = path.join(ROOT, "scripts", "make-publish-pack.mjs");
  if (fs.existsSync(packScript)) {
    execFileSync(process.execPath, [packScript, slug, "--music", localMusic ? path.parse(localMusic).name : "Sneaky Snitch"], { stdio: "inherit" });
  }
  // Auto-clean temporary intermediate WAVs so out/ stays 100% spotless!
  for (const tmp of [ambWav, bedWav, ...masterCache.values()]) {
    if (tmp) try { fs.unlinkSync(tmp); } catch {}
  }
}

for (const slug of SLUGS) {
  await processEpisode(slug);
}
