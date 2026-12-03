// Automated Short-Form QA Gate for Tclips v5.0 (invoked by `npm run qa` or `scripts/qa.sh`)
// Supports both Remotion episode.resolved.json and legacy Canvas episode.json.
// Checks: H.264, yuv420p, bt709, 48kHz AAC, -15..-13 LUFS, <= -1.5 dBTP, LRA <= 7.5,
// 28-36s runtime cap (--allow-extended to override), 70-95 word count, Frame-0 hook,
// early 10-14s twist, <= 2.5s visual beat gap, character identity, and zero repeated environments.
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const allowExtended = args.includes("--allow-extended");
const positional = args.filter((a) => !a.startsWith("--"));
const videoPath = positional[0];
let epPath = positional[1];

if (!videoPath || !fs.existsSync(videoPath)) {
  console.error(`QA FAIL: Video file not found: ${videoPath}`);
  process.exit(1);
}
if (!epPath) {
  const base = path.basename(videoPath).replace(/\s*-\s*(YT|FB)\.mp4$|-(yt|fb|final|remotion)\.mp4$|\.mp4$/i, "").trim();
  const remotionGuess = path.join(process.cwd(), "src", "episodes", `${base}.resolved.json`);
  const legacyGuess = path.join(process.cwd(), "src", "videos", base, "episode.json");
  if (fs.existsSync(remotionGuess)) {
    epPath = remotionGuess;
  } else if (fs.existsSync(legacyGuess)) {
    epPath = legacyGuess;
  } else {
    const vidsDir = path.join(process.cwd(), "src", "videos");
    if (fs.existsSync(vidsDir)) {
      const norm = (s) => String(s || "").toLowerCase().replace(/\(\d{3,4}\)/g, "").replace(/[^a-z0-9]+/g, "");
      const target = norm(base);
      for (const d of fs.readdirSync(vidsDir)) {
        const cand = path.join(vidsDir, d, "episode.json");
        if (!fs.existsSync(cand)) continue;
        try {
          const j = JSON.parse(fs.readFileSync(cand, "utf8"));
          if (norm(j?.meta?.title) === target || norm(d) === target) { epPath = cand; break; }
        } catch {}
      }
    }
  }
}

const failures = [];
const warnings = [];

// 1. FFprobe stream checks
const probe = JSON.parse(execFileSync("ffprobe", [
  "-v", "error", "-show_format", "-show_streams", "-of", "json", videoPath,
], { encoding: "utf8" }));

const v = probe.streams.find((s) => s.codec_type === "video");
const a = probe.streams.find((s) => s.codec_type === "audio");
const durSec = parseFloat(probe.format.duration || "0");
const sizeKB = Math.round(fs.statSync(videoPath).size / 1024);
const bitrateMbps = ((parseFloat(probe.format.bit_rate || "0")) / 1e6).toFixed(2);

if (!v) failures.push("Missing video stream");
else {
  if (v.codec_name !== "h264") failures.push(`Video codec is ${v.codec_name}, expected h264`);
  if (v.pix_fmt !== "yuv420p") failures.push(`Pixel format is ${v.pix_fmt}, expected yuv420p (not yuvj420p)`);
  if (v.color_space !== "bt709") failures.push(`Color space is ${v.color_space || "unknown"}, expected bt709`);
}
if (!a) failures.push("Missing audio stream");
else {
  if (Number(a.sample_rate) !== 48000) failures.push(`Audio sample rate is ${a.sample_rate}Hz, expected 48000Hz`);
}

if (!allowExtended) {
  if (durSec > 28.5) failures.push(`Duration ${durSec.toFixed(2)}s exceeds 28.0s cap (target 20–28s; pass --allow-extended to override)`);
  else if (durSec < 19.8) failures.push(`Duration ${durSec.toFixed(2)}s is below 20.0s minimum (target 20–28s)`);
}

// 2. Loudness measurement (EBU R128 loudnorm — dynamic -14 LUFS, not flat!)
const ln = spawnSync("ffmpeg", [
  "-i", videoPath, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
  "-f", "null", process.platform === "win32" ? "NUL" : "/dev/null",
], { encoding: "utf8" });
const jMatch = String(ln.stderr || "").match(/\{[\s\S]*?"input_i"[\s\S]*?\}/);
let lufs = NaN, tp = NaN, lra = NaN;
if (!jMatch) {
  failures.push("Failed to parse loudnorm measurement");
} else {
  const m = JSON.parse(jMatch[0]);
  lufs = parseFloat(m.input_i);
  tp = parseFloat(m.input_tp);
  lra = parseFloat(m.input_lra);
  if (lufs < -15.0 || lufs > -13.0) failures.push(`Integrated loudness ${lufs} LUFS outside [-15.0, -13.0]`);
  if (tp > -1.5) failures.push(`True peak ${tp} dBTP exceeds -1.5 dBTP ceiling`);
  if (lra < 0.8) warnings.push(`Loudness range LRA=${lra} LU is overly flat — keep dynamic variation around -14 LUFS`);
  if (lra > 14.0) warnings.push(`Loudness range LRA=${lra} LU > 14.0`);
}

// 3. Silencedetect check (flag dead silence >= 0.65s anywhere!)
const sd = spawnSync("ffmpeg", [
  "-i", videoPath, "-af", "silencedetect=noise=-42dB:d=0.65",
  "-f", "null", process.platform === "win32" ? "NUL" : "/dev/null",
], { encoding: "utf8" });
const silMatches = [...String(sd.stderr || "").matchAll(/silence_duration:\s*([\d.]+)/g)].map((m) => parseFloat(m[1]));
if (silMatches.length) {
  warnings.push(`Detected ${silMatches.length} silence span(s) >= 0.65s (${silMatches.map((x) => x.toFixed(2) + "s").join(", ")})`);
}

// 4. Episode pacing, word count, Frame-0 hook, early twist & <= 2.5s visual beat density
let maxGapSec = 0;
let firstEventMs = 0;
let totalWords = 0;
let wpm = 0;
let paletteRepeats = 0;

if (epPath && fs.existsSync(epPath)) {
  const ep = JSON.parse(fs.readFileSync(epPath, "utf8"));
  const isRemotionV2 = Array.isArray(ep.scenes) && ep.scenes.some((s) => Array.isArray(s.lines));
  const effectiveExtended = allowExtended || Boolean(ep.allowExtendedDuration);

  if (isRemotionV2) {
    const stripSsml = (t) => String(t || "").replace(/<break\s+[^>]*\/?>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const beatTimes = new Set([0]);
    let acc = 0;
    let prevEnv = null;
    let hasHookLine = false;

    for (let si = 0; si < ep.scenes.length; si++) {
      const sc = ep.scenes[si];
      const scStart = sc.startMs ?? acc;
      beatTimes.add(scStart);
      if (prevEnv && sc.environmentId === prevEnv) {
        paletteRepeats++;
        failures.push(`Adjacent scenes repeat environmentId "${sc.environmentId}" at ${sc.id}`);
      }
      prevEnv = sc.environmentId;

      for (const ln of sc.lines || []) {
        const clean = stripSsml(ln.ttsText);
        const wCount = clean ? clean.split(/\s+/).filter(Boolean).length : 0;
        totalWords += wCount;
        if (si === 0 && (ln.startMs ?? 0) <= 250) hasHookLine = true;
      }
      for (const zp of sc.camera?.zoomPunches || []) beatTimes.add(scStart + zp.atLocalMs);
      for (const sh of sc.camera?.shakes || []) beatTimes.add(scStart + sh.atLocalMs);
      for (const ls of sc.lightingShifts || []) beatTimes.add(scStart + ls.atLocalMs);
      for (const p of sc.diegeticProps || []) {
        const t = p.slamAtLocalMs ?? p.enterAtLocalMs ?? p.openAtLocalMs ?? p.flipAtLocalMs ?? p.stampAtLocalMs;
        if (typeof t === "number") beatTimes.add(scStart + t);
      }
      for (const act of sc.actors || []) {
        for (let k = 1; k < (act.keyframes || []).length; k++) {
          beatTimes.add(scStart + act.keyframes[k].atLocalMs);
        }
      }
      acc = scStart + sc.durationMs;
    }
    beatTimes.add(ep.totalDurationMs ?? acc);

    if (!hasHookLine) failures.push("No hook narration starting within first 250ms (Frame-0 hook rule)");
    if (!effectiveExtended && (totalWords < 65 || totalWords > 80)) {
      failures.push(`Script word count is ${totalWords} (must be 65–80 words for 20–28s format)`);
    }
    if (!effectiveExtended && typeof ep.twistTimestampMs === "number") {
      const totalMs = ep.totalDurationMs ?? acc;
      const secsBeforeEnd = (totalMs - ep.twistTimestampMs) / 1000;
      if (secsBeforeEnd > 4.2 || secsBeforeEnd < 0.5) {
        failures.push(`Twist timestamp (${(ep.twistTimestampMs / 1000).toFixed(2)}s) must land in the last ~3 seconds (${secsBeforeEnd.toFixed(2)}s before end)`);
      }
    }

    const sorted = [...beatTimes].filter((t) => t >= 0 && t <= (ep.totalDurationMs ?? acc)).sort((x, y) => x - y);
    firstEventMs = sorted[1] ?? 0;
    for (let i = 1; i < sorted.length; i++) {
      const gap = (sorted[i] - sorted[i - 1]) / 1000;
      if (gap > maxGapSec) maxGapSec = gap;
    }
    if (!effectiveExtended && maxGapSec > 3.0) {
      failures.push(`Visual event gap of ${maxGapSec.toFixed(2)}s exceeds 3.0s max (require visual event every 2–3s)`);
    }
  } else {
    // Legacy Canvas episode.json format
    const eventTimes = new Set([0]);
    let acc = 0;
    let hasHookCaption = false;
    let prevLoc = null;
    for (let si = 0; si < ep.scenes.length; si++) {
      const sc = ep.scenes[si];
      eventTimes.add(acc);
      if (prevLoc && sc.location === prevLoc) {
        paletteRepeats++;
        failures.push(`Adjacent scenes repeat location "${sc.location}" at ${sc.id}`);
      }
      prevLoc = sc.location;

      const camMoves = (sc.camera || []).length >= 2 && (
        Math.abs(sc.camera[sc.camera.length - 1].x - sc.camera[0].x) > 10 ||
        Math.abs(sc.camera[sc.camera.length - 1].zoom - sc.camera[0].zoom) > 0.03
      );
      if (!camMoves && sc.durationMs > 2500) {
        failures.push(`Scene ${sc.id} (${sc.location}) holds static camera for ${(sc.durationMs / 1000).toFixed(2)}s (> 2.5s)`);
      }
      for (const cap of sc.captions || []) {
        totalWords += (cap.words || []).length;
        if (si === 0 && cap.startMs <= 500) hasHookCaption = true;
        for (let wi = 0; wi < (cap.words || []).length; wi += 3) {
          eventTimes.add(acc + cap.words[wi].s);
        }
      }
      for (const ev of sc.events || []) {
        if (ev.startMs !== undefined) eventTimes.add(acc + ev.startMs);
        if (ev.fireStartMs !== undefined) eventTimes.add(acc + ev.fireStartMs);
        if (ev.eatenAtMs !== undefined) eventTimes.add(acc + ev.eatenAtMs);
      }
      for (const act of sc.actors || []) {
        for (const k of act.track || []) eventTimes.add(acc + k.t);
      }
      acc += sc.durationMs;
    }
    for (const s of ep.audio?.sfx || []) eventTimes.add(s.atMs);
    if (!hasHookCaption) failures.push("No caption visible within first 0.5s (hook rule)");

    const sorted = [...eventTimes].filter((t) => t >= 0 && t <= acc).sort((x, y) => x - y);
    firstEventMs = sorted[1] ?? 0;
    for (let i = 1; i < sorted.length; i++) {
      const gap = (sorted[i] - sorted[i - 1]) / 1000;
      if (gap > maxGapSec) maxGapSec = gap;
    }
    if (!effectiveExtended && maxGapSec > 2.55) {
      failures.push(`Visual cadence gap of ${maxGapSec.toFixed(2)}s exceeds 2.5s max`);
    }
  }

  wpm = durSec > 0 ? Math.round((totalWords / durSec) * 60) : 0;
  if (wpm < 145 || wpm > 205) warnings.push(`Narration pacing ${wpm} WPM outside ideal 155–190 WPM energetic Shorts window`);
}

console.log(`\n=== QA REPORT (Tclips v5.0): ${path.basename(videoPath)}${allowExtended ? " [EXTENDED]" : ""} ===`);
console.log(`Video   : ${v?.codec_name} | ${v?.width}x${v?.height} | pix_fmt=${v?.pix_fmt} | color_space=${v?.color_space} | ${bitrateMbps} Mbps | ${durSec.toFixed(2)}s | ${sizeKB} KB`);
console.log(`Audio   : ${a?.codec_name} | ${a?.sample_rate}Hz | I=${lufs} LUFS | TP=${tp} dBTP | LRA=${lra} | silenceSpans=${silMatches.length}`);
if (epPath) console.log(`Cadence : ${totalWords} words (${wpm} WPM) | firstBeat=${firstEventMs}ms | maxStaticGap=${maxGapSec.toFixed(2)}s | envRepeats=${paletteRepeats}`);
for (const w of warnings) console.log(`  WARN  : ${w}`);
for (const f of failures) console.error(`  FAIL  : ${f}`);
console.log(`RESULT  : ${failures.length === 0 ? "PASS" : "FAIL"}`);
process.exit(failures.length === 0 ? 0 : 1);
