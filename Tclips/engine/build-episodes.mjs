// Episode compiler: compact spec (episode-src/*.mjs) -> full EPISODE data
// -> src/videos/<slug>/{player.html, episode.json, audio-sheet.md}
// + src/data/manifest.json. Also validates and smoke-tests every player.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { pathToFileURL } from "node:url";
import { loadBrandAssets } from "./brand-assets.mjs";

const ROOT = process.cwd();
const BRAND_JSON = JSON.stringify(loadBrandAssets(ROOT)).replace(/</g, "\\u003c");
const TPL = fs.readFileSync(path.join(ROOT, "episode-engine/player-template.html"), "utf8");
const SRC_DIR = path.join(ROOT, "episode-src");
const OUT_DIR = path.join(ROOT, "src/videos");
const W = 1080, H = 1920;
const GROUND = 880;

// ---------- speech timing (caption words double as the VO sync contract) ----
const wordDur = (w) => 190 + 30 * w.replace(/[^\w']/g, "").length;
const pauseAfter = (w) => (/[.?!]$/.test(w) ? 260 : /[,;:]$/.test(w) ? 150 : 0);

function parseLine(raw) {
  let actor = "narrator";
  const m = raw.match(/^@(\w+):\s*/);
  if (m) { actor = m[1]; raw = raw.slice(m[0].length); }
  const [text, note] = raw.split("|");
  return { actor, text: text.trim(), note: (note || "").trim() };
}

const MAX_ROW_CHARS = 46; // keeps every caption to two rows at 1080px wide
function splitText(text) {
  if (text.length <= MAX_ROW_CHARS) return [text];
  const sent = (text.match(/[^.?!]+[.?!]+/g) || []).map((x) => x.trim());
  if (sent.length > 1) {
    const parts = [];
    let cur = "";
    for (const x of sent) {
      if (cur && (cur + " " + x).length > MAX_ROW_CHARS) { parts.push(cur); cur = x; }
      else cur = cur ? cur + " " + x : x;
    }
    if (cur) parts.push(cur);
    if (parts.every((p) => p.length <= 52)) return parts;
  }
  const ws = text.split(" ");
  const weak = new Set(["the", "a", "an", "of", "in", "to", "and", "his", "her", "their", "with", "for", "on", "at", "by", "from", "was", "were", "had", "that", "he", "they", "who", "it"]);
  let best = 1, bd = 1e9;
  for (let i = 1; i < ws.length; i++) {
    const a = ws.slice(0, i).join(" ").length, b = text.length - a - 1;
    const last = ws[i - 1].toLowerCase().replace(/[^a-z']/g, "");
    let score = Math.abs(a - b);
    if (/[,;:]$/.test(ws[i - 1])) score -= 14;
    if (weak.has(last)) score += 18;
    if (/^[A-Z]/.test(ws[i]) && i > 1 && !/[.,]$/.test(ws[i - 1])) score += 6; // keep names together
    if (score < bd) { bd = score; best = i; }
  }
  return [ws.slice(0, best).join(" "), ws.slice(best).join(" ")];
}

// returns { captions, lineStarts } — lineStarts[i] = start of ORIGINAL line i (acting cues key off it)
function layoutLines(rawLines, lead) {
  let cursor = lead;
  let prevQuestion = false;
  const out = [];
  const lineStarts = [];
  rawLines.forEach((raw, i) => {
    const pl = parseLine(raw);
    if (i > 0) cursor += prevQuestion ? 950 : 380;
    lineStarts.push(cursor);
    const parts = splitText(pl.text);
    parts.forEach((part, pi) => {
      if (pi > 0) cursor += 150;
      const words = [];
      let c = cursor;
      for (const w of part.split(/\s+/)) {
        const s = c, e = s + wordDur(w) + pauseAfter(w);
        words.push({ w, s, e });
        c = e;
      }
      out.push({ startMs: cursor, actor: pl.actor, note: pi === 0 ? pl.note : "", line: part, words });
      cursor = c;
    });
    prevQuestion = /\?$/.test(pl.text);
  });
  return { captions: out, lineStarts };
}

// ---------- camera presets (portrait ranges respected) ----------
const kf = (t, x, y, zoom, rot = 0, ease = "io", shake = 0) => ({ t: Math.round(t), x, y, zoom, rot, shake, ease });
function buildCam(spec, D, starts) {
  const [kind, ...a] = spec;
  const end = D - 300;
  let k;
  switch (kind) {
    case "dolly": { const [x, z0 = 1.0, z1 = 1.16] = a; k = [kf(0, x, 540, z0), kf(end, x + 35, 525, z1)]; break; }
    case "track": { const [x0, x1, z = 1.08, shake = 0] = a; k = [kf(0, x0, 545, z, 0, "io", shake), kf(end, x1, 540, z + 0.04, 0, "io", shake)]; break; }
    case "push": { const [x, rot = 3, z1 = 1.18, shake = 0] = a; k = [kf(0, x, 540, 1.0, 0, "io", 0), kf(end, x, 555, z1, rot, "io", shake)]; break; }
    case "action": {
      const [x0, x1, shake = 8] = a;
      k = [kf(0, x0, 545, 1.02, 0, "io", 0), kf(Math.round(D * 0.2), x0, 540, 1.12, -2, "o", shake), kf(Math.round(D * 0.78), x1, 535, 1.20, 2, "io", shake), kf(end, x1, 540, 1.14, 0, "o", 0)];
      break;
    }
    case "snap": {
      const [x, li, z1 = 1.26, shake = 0] = a; const ts = starts[li] ?? Math.round(D * 0.4);
      k = [kf(0, x, 545, 1.0), kf(ts - 100, x, 545, 1.0), kf(ts + 120, x, 535, z1, 0, "o", shake), kf(end, x, 530, z1 + 0.04, 0, "io", 0)];
      break;
    }
    case "reveal": { const [x] = a; k = [kf(0, x, 545, 1.04, 2), kf(end, x, 525, 1.28, 0)]; break; }
    case "pull": { const [x] = a; k = [kf(0, x, 520, 1.16), kf(end, x, 548, 0.96)]; break; }
    case "whip": {
      const [x0, x1, li, z = 1.12] = a; const ts = starts[li] ?? Math.round(D * 0.45);
      k = [kf(0, x0, 545, z), kf(ts - 320, x0, 545, z), kf(ts - 40, x1, 545, z, 0, "o"), kf(end, x1 + 10, 540, z + 0.05)];
      break;
    }
    default: k = [kf(0, 960, 540, 1.0)];
  }
  const clean = [];
  for (const f of k) if (!clean.length || f.t > clean[clean.length - 1].t) clean.push(f);
  return clean;
}

// ---------- actors ----------
function whenToMs(when, D, starts) {
  if (typeof when === "number") return Math.round(when * D);
  if (/^\d+$/.test(String(when).trim())) return Number(when);
  const m = String(when).match(/^L(\d+)([+-]\d+)?$/);
  if (!m) throw new Error("bad when " + when);
  const base = starts[Number(m[1])];
  if (base === undefined) throw new Error("bad line index in " + when);
  return base + (m[2] ? Number(m[2]) : 0);
}
function buildActor(spec, D, starts) {
  const [name, facing, keys] = spec;
  let pts = keys.map(([w, x, pose, y]) => ({ t: Math.min(D, Math.max(0, whenToMs(w, D, starts))), x, y: y ?? GROUND, pose }));
  pts.sort((p, q) => p.t - q.t);
  if (pts[0].t !== 0) pts.unshift({ ...pts[0], t: 0 });
  const track = [];
  for (const p of pts) {
    const prev = track[track.length - 1];
    if (prev) {
      if (p.t <= prev.t) p.t = prev.t + 1;
      // crisp pose changes: hold the old pose, then change in ~350ms
      if (prev.pose !== p.pose && prev.x === p.x && p.t - prev.t > 700)
        track.push({ t: p.t - 350, x: prev.x, y: prev.y, pose: prev.pose });
    }
    track.push(p);
  }
  return { name, facing, track };
}

// ---------- episode compile ----------
function compile(spec) {
  const sceneOut = [];
  const sfx = [];
  const musicCues = [];
  let acc = 0;
  const lineMeta = [];
  spec.scenes.forEach((sc, idx) => {
    const first = idx === 0, last = idx === spec.scenes.length - 1;
    const lead = sc.lead ?? (first ? 0 : 220);
    const hasLines = (sc.lines || []).length > 0;
    const { captions, lineStarts } = hasLines ? layoutLines(sc.lines, lead) : { captions: [], lineStarts: [0] };
    const lastEnd = hasLines ? captions[captions.length - 1].words.slice(-1)[0].e : 0;
    const D = Math.max(700, sc.minDur || 0, hasLines ? lastEnd + (last ? 500 : 300) : 950);
    const starts = lineStarts;
    const events = (sc.events || []).map((ev) => {
      const out = { ...ev };
      for (const k of ["startMs", "endMs", "eatenAtMs", "fireStartMs", "fireEndMs", "stopAtMs"]) {
        if (out[k] !== undefined) out[k] = Math.min(Math.round(D), Math.max(0, whenToMs(out[k], D, starts)));
      }
      return out;
    });
    sceneOut.push({
      id: "s" + (idx + 1), location: sc.loc, durationMs: Math.round(D),
      camera: buildCam(sc.cam, D, starts),
      actors: (sc.actors || []).map((a) => buildActor(a, D, starts)),
      events,
      captions, fx: ["grade", ...(sc.fx || [])],
    });
    for (const s of sc.sfx || []) sfx.push({ atMs: acc + whenToMs(s[0], D, starts), name: s[1], note: s[2] || "", pan: s[3] ?? 0 });
    for (const m of sc.music || []) musicCues.push({ atMs: acc + 300, action: m });
    acc += Math.round(D);
  });
  // default delivery notes on the four moments that must depart from flat
  const all = sceneOut.flatMap((s) => s.captions);
  if (!all[0].note) all[0].note = "Cold open — state it flat, like a weather report. No smile.";
  for (const c of all) if (!c.note && /\?$/.test(c.line)) c.note = "The question before the reveal — slower, then let a full beat of silence sit.";
  if (!all[all.length - 1].note) all[all.length - 1].note = "Outro punchline — the driest read of the episode, then silence. Hard cut.";
  sfx.sort((a, b) => a.atMs - b.atMs);
  musicCues.sort((a, b) => a.atMs - b.atMs);
  const total = sceneOut.reduce((s, x) => s + x.durationMs, 0);
  const aspect = spec.aspect || "9:16";
  const aspectMap = { "9:16": [1080, 1920], "16:9": [1920, 1080], "1:1": [1080, 1080], "4:5": [1080, 1350] };
  const [ew, eh] = spec.width && spec.height ? [spec.width, spec.height] : (aspectMap[aspect] || [W, H]);
  return {
    meta: { title: spec.title, year: spec.year || "", genre: spec.genre || "", tag: spec.tag || "", fps: 30, aspect, width: ew, height: eh, durationMs: total },
    characters: spec.characters,
    audio: {
      voice: {
        character: spec.voice,
        reference: "ElevenLabs voice library: search 'documentary narrator', 'calm low male' or 'dry deadpan storyteller'",
        settings: { model: "eleven_turbo_v2_5", stability: 0.55, similarityBoost: 0.8, style: 0.15, useSpeakerBoost: true, speed: 1.08 },
      },
      sfx,
      music: { brief: spec.musicBrief, cues: musicCues },
    },
    scenes: sceneOut,
  };
}

// ---------- validation ----------
function validate(ep, slug) {
  const errs = [], warns = [];
  const total = ep.scenes.reduce((s, x) => s + x.durationMs, 0);
  if (total < 20000 || total > 120000) errs.push(`runtime ${total}ms outside 20s-2min`);
  else if (total > 28500) warns.push(`runtime ${total}ms exceeds current 20-28s Shorts cap; pass --allow-extended in qa.mjs if intentionally longer`);
  const names = new Set(ep.characters.map((c) => c.name));
  ep.scenes.forEach((sc) => {
    if (sc.durationMs < 700) errs.push(sc.id + " shorter than 700ms");
    let prev = -1;
    for (const k of sc.camera) {
      if (k.t <= prev) errs.push(sc.id + " camera not ascending");
      prev = k.t;
      if (k.x < 650 || k.x > 1350) errs.push(`${sc.id} camera x ${k.x} outside portrait range`);
      if (k.y < 480 || k.y > 600) errs.push(`${sc.id} camera y ${k.y} outside range`);
      if (Math.abs(k.zoom - 1.1) > 0.25) errs.push(`${sc.id} zoom ${k.zoom} out of range`);
    }
    for (let i = 1; i < sc.camera.length; i++)
      if (Math.abs(sc.camera[i].x - sc.camera[i - 1].x) > 450) errs.push(sc.id + " pan > 450");
    for (const a of sc.actors) {
      if (!names.has(a.name)) errs.push(`${sc.id} unknown actor ${a.name}`);
      let p = -1;
      for (const k of a.track) {
        if (k.t <= p) errs.push(`${sc.id}/${a.name} track not ascending`);
        p = k.t;
        if (k.t > sc.durationMs) errs.push(`${sc.id}/${a.name} keyframe past end`);
        if (k.x < 500 || k.x > 1500) warns.push(`${sc.id}/${a.name} x ${k.x} outside 500-1500 (offscreen entry?)`);
      }
    }
    for (const c of sc.captions) {
      const e = c.words[c.words.length - 1].e;
      if (c.startMs < 0 || e > sc.durationMs) errs.push(`${sc.id} caption outside scene: ${c.line}`);
      if (c.line.length > 50) warns.push(`long caption (${c.line.length}): ${c.line}`);
      if (c.words.length > 12) warns.push(`>12 words: ${c.line}`);
      if (c.actor !== "narrator" && !names.has(c.actor)) errs.push(`unknown speaker ${c.actor}`);
    }
  });
  return { total, errs, warns };
}

// ---------- engine pieces reused from the template ----------
const sheetSrc = TPL.slice(TPL.indexOf("function fmtTC"), TPL.indexOf("function downloadText"));
function makeSheet(ep, total) {
  const fn = new Function("TOTAL", sheetSrc + "\nreturn { audioSheetMarkdown, slugOf };");
  return fn(total).audioSheetMarkdown(ep);
}

function playerHtml(ep) {
  const json = JSON.stringify(ep).replace(/</g, "\\u003c");
  let html = TPL.replace("const EPISODE = null;", () => "const EPISODE = " + json + ";");
  html = html.replace("const BRAND_ASSETS = null;", () => "const BRAND_ASSETS = " + BRAND_JSON + ";");
  html = html.replace(/<title>[\s\S]*?<\/title>/, () => "<title>" + ep.meta.title.replace(/[<>&]/g, "") + "</title>");
  // preview site has no download buttons: hide the template's export/sheet controls + hint
  html = html.replace("</style>", () => "  #export, #sheet, #hint { display:none !important; }\n</style>");
  return html;
}

function smokeTest(html, total) {
  const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
  const stubEl = () => ({ addEventListener() {}, style: {}, textContent: "", disabled: false });
  const gradient = { addColorStop() {} };
  const ctx = new Proxy({}, {
    get(target, p) {
      if (p in target) return target[p];
      if (p === "measureText") return (s) => ({ width: String(s).length * 30 });
      if (p === "createLinearGradient" || p === "createRadialGradient") return () => gradient;
      return () => {};
    },
    set(target, p, v) { target[p] = v; return true; },
  });
  const canvas = { width: 0, height: 0, getContext: () => ctx, captureStream: null };
  const sandbox = {
    window: {},
    document: { getElementById: (id) => (id === "stage" ? canvas : stubEl()), addEventListener() {}, createElement: stubEl, title: "" },
    requestAnimationFrame() {}, setTimeout, URL, Blob, Promise, console, Math, JSON, Object, Array, String, Number,
  };
  vm.createContext(sandbox);
  vm.runInContext(script, sandbox);
  vm.runInContext(`for (let ms = 0; ms <= TOTAL; ms += 250) render(ms); render(TOTAL); audioSheetMarkdown(EP).length;`, sandbox);
  if (!canvas.width || !canvas.height) throw new Error("canvas dimensions not set");
}

// ---------- main ----------
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.join(ROOT, "src/data"), { recursive: true });
const files = fs.readdirSync(SRC_DIR).filter((f) => f.endsWith(".mjs")).sort();
const manifest = [];
let failed = false;
for (const f of files) {
  const spec = (await import(pathToFileURL(path.join(SRC_DIR, f)).href)).default;
  const ep = compile(spec);
  const { total, errs, warns } = validate(ep, spec.slug);
  const words = ep.scenes.reduce((s, sc) => s + sc.captions.reduce((n, c) => n + c.words.length, 0), 0);
  console.log(`${f}  ${(total / 1000).toFixed(1)}s  ${ep.scenes.length} beats  ${words} words`);
  warns.forEach((w) => console.log("   warn:", w));
  errs.forEach((e) => { console.log("   ERROR:", e); failed = true; });
  const html = playerHtml(ep);
  try { smokeTest(html, total); } catch (e) { console.log("   SMOKE FAIL:", e.message); failed = true; }
  const dir = path.join(OUT_DIR, spec.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "player.html"), html);
  fs.writeFileSync(path.join(dir, "episode.json"), JSON.stringify(ep, null, 1));
  fs.writeFileSync(path.join(dir, "audio-sheet.md"), makeSheet(ep, total));
  fs.writeFileSync(path.join(dir, "README.md"),
    `# ${spec.title}\n\n${spec.logline}\n\n- player.html — self-contained silent 9:16 player (open in a browser, press Play)\n- episode.json — full episode data (scenes, camera, actors, captions, audio block)\n- audio-sheet.md — VO / SFX / music direction with word-level timings\n- source spec: episode-src/${f}\n`);
  let acc = 0;
  const scenes = ep.scenes.map((sc) => { const o = { id: sc.id, location: sc.location, start: acc, dur: sc.durationMs }; acc += sc.durationMs; return o; });
  const lines = ep.scenes.flatMap((sc, i) => sc.captions.map((c) => ({
    scene: i, t: scenes[i].start + c.startMs, end: scenes[i].start + c.words[c.words.length - 1].e,
    actor: c.actor, text: c.line, note: c.note })));
  manifest.push({
    slug: spec.slug, n: manifest.length + 1, title: spec.title, tag: spec.tag, year: spec.year,
    logline: spec.logline, runtimeMs: total, beats: ep.scenes.length, words,
    locations: [...new Set(ep.scenes.map((s) => s.location))],
    cast: ep.characters.map((c) => c.name), scenes, lines,
    sfx: ep.audio.sfx.length,
  });
}
fs.writeFileSync(path.join(ROOT, "src/data/manifest.json"), JSON.stringify(manifest, null, 1));
console.log(failed ? "\nFAILED" : "\nAll episodes OK");
if (failed) process.exit(1);
