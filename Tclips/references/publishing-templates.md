# Publishing Templates — Absurdly True (`@absurdly.true.official`)

Use these templates to generate launch-ready metadata for every finished episode.

> **Status — legacy channel template (`Absurdly True`).** For Tclips episodes use [`../templates/posting-pack.md`](../templates/posting-pack.md). Where this file differs from `SKILL.md` Rule 8, **Rule 8 wins**: titles are `50–60` chars with **no hashtags in the title**, descriptions carry **3–5 hashtags** (YouTube includes `#Shorts`; Facebook never does), tags are **8–12** and `<= 500` chars, and episode length is `20–28s` (so write "in under 30 seconds", never "in 60 seconds").

---

## 1. YouTube Shorts

- **Title Formula** (`50–60 chars`, curiosity + year, **no hashtags**):
  - `<Absurd One-Line Hook> (<Year>)`
  - Examples:
    - `The Army That Lost a War to Birds (1932)`
    - `The Pope Who Put a Corpse on Trial (897)`
    - `The War Fought Over a Wooden Bucket (1325)`

- **Description Template**:
  ```text
  <2-sentence punchy summary of the absurd true story without spoiling the final twist.>

  Subscribe to Absurdly True for weird history, absurd disasters, and bizarre true stories explained in under 30 seconds.

  <If using Creative Commons music, include exact attribution:>
  Music: "<Track Name>" by <Artist> (<Source URL>)
  Licensed under Creative Commons: By Attribution 4.0 License (http://creativecommons.org/licenses/by/4.0/)

  #Shorts #AbsurdlyTrue #WeirdHistory #AnimatedHistory
  ```

- **Tags Rule**: **8–12 tags**, comma-separated, **under 500 characters total** — mix 4–5 topic-specific tags + core channel tags (`weird history, animated history, funny history, history shorts, absurd history, stick figure history, bizarre true stories, history explained simply, short documentary, absurdly true`).

---

## 2. Facebook Reels

- **Caption Template** (short, curiosity hook + engagement question to boost comments):
  ```text
  <1-sentence absurd cold-open hook.>

  <1-line punchy stat or visual contrast.>

  Wait until you hear the real reason at the end.

  Follow Absurdly True for more bizarre true history in under 30 seconds — <short question inviting comments>?

  <If using CC BY 4.0 music:>
  Music: "<Track Name>" by <Artist> (<Source URL>) — CC BY 4.0

  #AbsurdlyTrue #WeirdHistory #AnimatedHistory #HistoryReels #TrueStories
  ```

- **Pinned First Comment** (keeps external links out of the main caption for better Facebook organic reach):
  ```text
  Want more absurd true stories? Subscribe on YouTube too: https://www.youtube.com/@absurdly.true.official

  Drop a weird true history topic you want us to animate next!
  ```

---

## 3. Swappable Copyright-Safe BGM Guidance (YouTube + Facebook)

Never lock the channel to one permanent track — pick whichever royalty-free mood fits the episode or season (verify the actual track file and CC license before publishing):
- **Quirky / Mischievous History (CC BY 4.0 — Incompetech / Kevin MacLeod)**: *Sneaky Snitch*, *The Cannery*, *Hidden Agenda*, *Investigations*, *Marty Gots a Plan* (paste 1-line CC BY 4.0 credit in description).
- **Smooth Explainer / Modern Documentary**: *Mesmerizing Galaxy Loop* or YouTube Audio Library (Attribution not required) / Mixkit / Pixabay Music (always save Pixabay license receipt).
- **How to switch tracks**: Drop any `.mp3`/`.wav` into `music/bgm.mp3` (for default) or `music/<slug>.mp3` (per-episode override), or run `node scripts/bind-audio.mjs <slug> --audio-only --music "music/<file>.mp3"`.

---

## 4. Pre-Publish Checklist (Fail Any → Fix Before Uploading)
- [ ] Title is `50–60` characters, has no hashtags, and names no tools (`Remotion`, `ElevenLabs`, `AI`, "loop").
- [ ] Hashtags: YouTube `3–5` incl. `#Shorts`; Facebook `3–5` without `#Shorts`; zero `#fyp`/`#viral`.
- [ ] No `<...>` placeholders remain; verify the actual track file and CC license before publishing, and paste the exact attribution when required.
- [ ] Every number/date/name in the copy matches `sources.md` (`>= 2` sources) and the on-screen captions.
- [ ] Pinned comment is one arguable question (no external links in the main Facebook caption).
