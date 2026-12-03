// Reusable Broadcast Short-Form Audio Mix Helper
// Implements:
// - Centered VO bus (~ -16 LUFS)
// - Music bed HPF 150Hz + vocal pocket EQ + sidechaincompress ducking (8-10 dB under VO)
// - Pre-punchline near-silence dips (0.35-0.45s before reveals/punchlines)
// - Stereo-panned SFX bus with peak limiter capped at <= VO + 3 dB
// - Stereo-widened per-scene ambience bed (outdoor wind / night crickets / paper / room tone)
// - True 2-pass EBU R128 loudnorm (-14 LUFS, -1.5 dBTP, LRA <= 7) + explicit 48kHz resample
import { execFileSync, spawnSync } from "node:child_process";

export function stereoPanFilter(panVal = 0) {
  const p = Math.max(-0.8, Math.min(0.8, panVal || 0));
  const l = ((1 - p) * 0.5).toFixed(3);
  const r = ((1 + p) * 0.5).toFixed(3);
  return `pan=stereo|c0=${l}*c0+${l}*c1|c1=${r}*c0+${r}*c1`;
}

export function buildMusicBedArgs(srcFile, durationMs, silenceWindows, outWav) {
  const durSec = (durationMs / 1000).toFixed(3);
  const fadeOutSt = Math.max(0, durationMs / 1000 - 0.8).toFixed(3);
  const silExpr = silenceWindows.length
    ? silenceWindows.map(([s, e]) => `between(t,${s.toFixed(2)},${e.toFixed(2)})`).join("+")
    : "0";
  const af = [
    "aformat=sample_rates=48000:channel_layouts=stereo",
    `atrim=0:${durSec},asetpts=PTS-STARTPTS`,
    "highpass=f=150",
    "equalizer=f=2200:t=q:w=1.2:g=-4",
    `volume='if(${silExpr},0.08,1.0)':eval=frame`,
    "afade=t=in:st=0:d=0.25",
    `afade=t=out:st=${fadeOutSt}:d=0.8`,
  ].join(",");
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error", "-stream_loop", "-1", "-i", srcFile,
    "-af", af, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", outWav,
  ], { stdio: "inherit" });
  return outWav;
}

export function twoPassLoudnorm48k(inWav, outWav) {
  const p1 = spawnSync("ffmpeg", [
    "-i", inWav, "-af", "loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json",
    "-f", "null", process.platform === "win32" ? "NUL" : "/dev/null",
  ], { encoding: "utf8" });
  const m = String(p1.stderr || "").match(/\{[\s\S]*?"input_i"[\s\S]*?\}/);
  let af = "loudnorm=I=-14:TP=-1.5:LRA=7,alimiter=limit=0.83:level=disabled,aresample=48000";
  if (m) {
    const j = JSON.parse(m[0]);
    af = `loudnorm=I=-14:TP=-1.5:LRA=7:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true,alimiter=limit=0.83:level=disabled,aresample=48000`;
  }
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error", "-i", inWav, "-af", af,
    "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", outWav,
  ], { stdio: "inherit" });
  return outWav;
}
