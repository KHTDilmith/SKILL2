> **Status — Legacy v4 audio-binding prompt.** Applies to the Arena/Canvas and Remotion pipelines it describes. For `20–28s` Tclips Shorts, `SKILL.md` Rule 5 and `playbooks/audio-and-sound.md` take precedence: SFX at least every `3–4s`, a `0.3–0.5s` pre-punchline pause/drop, `300–500ms` BGM loop crossfade with **no** end fade-out (the `1.5s` fade-out below is for non-looping long formats only), and `-14 LUFS` with `TP <= -1.5` and `LRA ~6–12`.

# TASK: Bind Full Audio (ElevenLabs VO + SFX + Underscore) & Export Final Cinema MP4s

You are Antigravity (`agy`) working on a downloaded **Animated History** video project (either an **Arena.ai HTML5 Canvas + Vite project** with `src/videos/<slug>/{episode.json, player.html, audio-sheet.md}` OR a **Remotion project**).

Your job:
1. Auto-detect the project type, inspect all episodes, check ElevenLabs credits & voices, and print an analysis plan.
2. Generate per-line deadpan narration voiceover with word-level timestamps (`/with-timestamps`) and story + cinematic SFX (`/sound-generation`), with SHA1 caching so re-runs cost 0 credits.
3. Generate subtle instrumental underscore (`/music`), OR if the ElevenLabs plan returns HTTP 402/403, automatically synthesize a warm, non-intrusive procedural documentary ambient bed via FFmpeg that **ducks softly under the reveal scene** and fades out cleanly.
4. Re-time `episode.json` (backing up original to `episode.orig.json`) to real `ffprobe` durations + real ElevenLabs word timestamps — proportionally rescaling scene durations, `camera` keyframes, `actors[].track` keyframes, **`scene.events` timestamps** (`startMs`, `endMs`, `eatenAtMs`, `fireStartMs`, `fireEndMs`, `stopAtMs`, etc.), and global `audio.sfx` cues — then re-inject into `player.html`.
5. Render crisp, deterministic 30fps video frames via zero-dependency headless Chrome CDP (`window.__renderAt(ms)` -> FFmpeg `image2pipe`) OR Remotion, mix VO + SFX + underscore with FFmpeg `amix` + `loudnorm=I=-14:TP=-1.5:LRA=11`, and output `out/<slug>-final.mp4`.
6. Run automated audio (`ffprobe` + `volumedetect`) AND visual QC (extract 3–4 PNG verification frames and inspect them to confirm zero caption overlap, expressive characters, and active scene events).

Work autonomously. Do not skip steps.

---

## 0. SETTINGS (Customize before running if needed)

- **EPISODES**: `first` (default: test 1 episode first to preview quality & save credits) | `all` | comma-separated slugs (e.g. `emu-war, pig-war`).
- **ELEVENLABS_API_KEY**: Read ONLY from environment variable `ELEVENLABS_API_KEY` (check Windows User env var too). NEVER print it, NEVER write it to any file, NEVER commit it.
- **VOICE_ID**: `JBFqnCBsd6RMkjVDRZzb` (`George` — British warm/deadpan storyteller) or `auto` to pick best documentary male voice from `/v1/voices`.
- **VOICE_MODEL**: `eleven_turbo_v2_5` (fallback: `eleven_multilingual_v2`).
- **SYNC_MODE**: `audio_first` (default: locks visuals, events & word-by-word captions to real audio) | `fit_to_video`.
- **ADD_SFX**: `true` (hook sub-bass hit + scene transition whooshes + story-specific SFX from `episode.json`).
- **ADD_MUSIC**: `true` (tries ElevenLabs `/v1/music`; on HTTP 402/403 automatically synthesizes a warm FFmpeg documentary ambient drone + breeze bed ducked during the reveal).
- **OUTPUT_DIR**: `out/`
- **CACHE_DIR**: `.audio-cache/` (SHA1-cached VO & SFX — re-rendering costs 0 credits).

If `ELEVENLABS_API_KEY` or `ffmpeg`/`ffprobe` or Chrome/Edge is missing, STOP immediately and report exactly what is needed.

---

## 1. PIPELINE EXECUTION (Reusable Script: `scripts/bind-audio.mjs`)

If `scripts/bind-audio.mjs` already exists in the workspace, use it directly (updating it if the project has new event timing keys). Otherwise create `scripts/bind-audio.mjs` implementing:

1. **VO Generation**:
   - `POST https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps`
   - Settings: `stability: 0.55`, `similarity_boost: 0.80`, `style: 0.15`, `use_speaker_boost: true`, `speed: 0.95` (`0.90` on reveal lines, `0.92` & `style: 0.10` on outro punchlines).
   - Measure exact duration with `ffprobe`; map character alignment (`character_start_times_seconds` / `character_end_times_seconds`) to exact word-level `{ w, s, e }` ms timestamps.
2. **SFX Generation (Natural & Non-Repetitive — CRITICAL)**:
   - `POST https://api.elevenlabs.io/v1/sound-generation` (`prompt_influence: 0.35`).
   - **NEVER put a whoosh on every scene cut!** Rapid-cut videos with 12–16 shots sound repetitive and choppy if every cut has a whoosh.
   - Instead:
     - Subtle sub-bass opening hit at `t = 0ms` (vol `0.34`, faded out cleanly).
     - Soft, short micro-transition accent (`0.32s`, vol `0.16`) ONLY on **2–4 major full-screen graphic/map/blueprint slams** (`infographicCut`, `weaponCut`, `tacticalMap`) — never on normal story cuts!
     - Story-specific SFX from `episode.json` `audio.sfx` layered cleanly **underneath** the narration (`vol 0.38`, `fadeOut 0.35s`) so the narrator NEVER stops to wait for a sound effect!
3. **Background Music (Priority Order)**:
   - **Priority 1 — Local Royalty-Free BGM (Recommended!)**: If a local track exists in `music/<slug>.mp3`, `music/bgm.mp3`, or `--music <path>`, loop it cleanly to video length, carve a gentle vocal EQ pocket (`equalizer=f=2200:t=q:w=1.2:g=-4` so the narrator voice cuts right through), mix at volume `0.14` (`--music-vol`), **duck smoothly to `22%` during the reveal**, and fade out over the final `1.5s`.
   - **Priority 2 — ElevenLabs Music API**: If no local BGM exists and `ADD_MUSIC = true`, try `POST https://api.elevenlabs.io/v1/music`.
   - **Priority 3 — Rhythmic Documentary Underscore Fallback**: If HTTP 402/403/404, synthesize a warm, rhythmic documentary groove with FFmpeg (soft muted 4-bar bass progression + subtle 105 BPM muted brush tick + gentle air bed), smoothly ducked to `12%` volume during the reveal scene, with `0.8s` fade-in and `1.4s` fade-out.
4. **Tight, Natural Audio-First Sync (NO Dead Air Between Cuts)**:
   - Keep narration flowing naturally across rapid cuts: `90ms` lead-in (`220ms` on opening/reveal) and `120ms` tail (`360ms` after reveal `?`, `600ms` on final punchline) — total breath across normal cuts is only `~210ms` so the narrator never pauses awkwardly after cuts!
   - Never overwrite `episode.orig.json` once created (delete it only when intentionally re-compiling from a modified `episode-src/*.mjs`).
   - Re-time every caption line + word timestamps, rescale scene `camera`, `actors[].track`, `events` timing keys, and global `audio.sfx`.
   - Re-inject synced `episode.json` into `src/videos/<slug>/player.html` from `episode-engine/player-template.html`.
5. **Deterministic 30fps Video Render (Mode A — Arena Canvas)**:
   - Launch headless Chrome/Edge (`--headless=new --remote-debugging-port=<port>`), connect over Node's built-in `WebSocket` (zero npm installs required!).
   - Call `window.__renderAt(ms)` for every frame `0 .. totalFrames - 1` and pipe `stage.toDataURL('image/jpeg', 0.93)` buffers directly into `ffmpeg -f image2pipe -vcodec mjpeg -framerate 30 -i - -c:v libx264 -pix_fmt yuv420p -crf 18 out/<slug>-silent.mp4`.
   - *(Mode B — Remotion: wire `<Sequence><Audio .../></Sequence>` and run `npx remotion render`.)*
6. **Master Audio Mix & Loudness Normalization**:
   - Delay every VO & SFX clip to its exact global ms (`adelay=<ms>|<ms>`), combine with underscore via `amix=inputs=N:duration=longest:normalize=0`, trim to exact duration, and normalize with `loudnorm=I=-14:TP=-1.5:LRA=11`.
   - Mux video + AAC 192k audio into `out/<slug>-final.mp4`.

---

## 2. AUTOMATED QC & FINAL REPORT (No Skipping)

For every rendered `out/<slug>-final.mp4`:
1. `ffprobe`: verify exact resolution (`1080x1920`, `1920x1080`, etc.), 30fps H.264 video + AAC audio, duration within `±0.7s` of synced runtime, file size > 200 KB.
2. `ffmpeg -af volumedetect`: verify `mean_volume` is between `-22 dB` and `-12 dB` and `max_volume <= -1.0 dB` (no silence, no clipping).
3. Extract 3–4 verification PNG frames (cold open, action peak, reveal, outro) and visually inspect them to confirm: expressive characters, visible animated events, zero caption overlap, and crisp typography.
4. Check remaining ElevenLabs subscription credits and report:

`Episode | Aspect | Resolution | VO Lines | SFX | Underscore | Duration | Loudness | Size | Output Path`

Plus remaining ElevenLabs credits and the exact command to re-render any episode from cache (`node scripts/bind-audio.mjs <slug>`).

---

## 3. ERROR HANDLING & GUARDRAILS (Applies to Every Run)

- **Stop before spending credits** if `ELEVENLABS_API_KEY`, `ffmpeg`/`ffprobe`, or Chrome/Edge is missing; list exactly what is missing.
- **HTTP `429` / `5xx`:** retry up to 3 times with increasing waits (2s, 5s, 10s); SHA1 caching means already-generated lines cost 0 credits on retry.
- **HTTP `401`:** stop and report an invalid key. **`402` / `403` on `/v1/music`:** use the FFmpeg underscore fallback (already specified above). **`402` / `403` on TTS or SFX:** stop and report; never silently ship without narration.
- **Sanitize TTS text:** replace em-dashes (`—`/`–`) with commas or periods and strip any `<break>` tags that the chosen model does not support before sending; spoken numbers must match captions and props.
- **Never overwrite** `episode.orig.json` once created, never print or write the API key, and never commit `.env` files.
- **QC failures:** if a QC check fails (duration drift `> 0.7s`, `mean_volume` outside `-22..-12 dB`, `max_volume > -1.0 dB`, or a visibly overlapping caption), fix the cause and re-render that episode once; if it fails again, report the failing check instead of looping.
