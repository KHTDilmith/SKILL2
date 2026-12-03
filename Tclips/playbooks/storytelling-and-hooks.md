# Playbook 1 — 20–28s High-Retention Storytelling, Hooks (`0–3s`), Open Loops & Seamless Looping

## Purpose
Target **70%+ Viewed vs. Swiped Away** and **>100% Average View Duration** *(aspirational benchmarks, not guarantees)* by engineering every Tclips Short into a razor-sharp **`20–28 second`** (`65–80 spoken words`) narrative with a **non-spoiler conflict/number/question hook (`0–3s`)**, **Banner-Question vs. First-Line-Fact complementarity**, an **open loop in the first `5s`**, and a **`Hook → Setup → 10–14s Re-Hook → Micro-Callback → Last-3s Twist & Punchline` arc** where the twist/payoff lands strictly in the **last 3 seconds** and loops grammatically back into Sentence 1 when natural.

---

## 1. Hook Rules (`0–3s` — Stop the Swipe)
1. **Open with Conflict, a Shocking Number, or a Question:**
   - Start mid-impact on Frame 0 (`whip` entry + `0ms` crash-zoom + `< 500ms` visual motion + `0.0s` SFX).
   - **STRICTLY BANNED:** Opening with a summary of the story, calendar dates/years (*"In 1859..."*), biographies (*"Born in..."*), *"Did you know..."*, or *"Today we're talking about..."*.
2. **Banner Text ≠ First Spoken Line (Mandatory Split):**
   - The Frame-0 upper-middle banner (`impactTitle`, text `>= 6%` screen height / `>= 115px`, rendered in the unzoomed HUD layer) and Sentence 1 **MUST NOT say the same thing**.
   - **Banner Role:** High-contrast shocking fact/number or absurd tension for muted viewers (e.g., `"WORST OLYMPIC\nRACE EVER?!"`, `"461 TROOPS\n70 CANNONS?!"`, `"$3,140 SPENT\nON DESSERT?!"`).
   - **First Spoken Line Role:** A **crystal-clear, conversational curiosity question** (or ultra-clear tension hook) that tells the viewer *exactly* what the video is about in plain language without spoiling the answer. Length: **`6–10 words`**, landing in `< 2.5s` (hard cap `2.8s`).
3. **Never Reveal the Payoff or Ending in `0–3s`:**
   - Neither the banner nor Sentence 1 may reveal who won, how much they made, or how the crisis ended. Save the payoff strictly for the final 3 seconds.
4. **Mandatory Hook Formula (Crystal-Clear Curiosity First):**
   > **`"How did [relatable person/thing] [impossible or absurd outcome]?"`** *(or `"Why did [person] [bizarre action]?"`)* — paired with a different shocking number/tension on the banner.
   - *Best (Clear & Immediately Understandable):* `"How did this man win an Olympic marathon without running?"` (Banner: `"WORST OLYMPIC\nRACE EVER?!"`)
   - *Best:* `"How did one hungry pig nearly start a superpower war?"` (Banner: `"461 TROOPS\n70 CANNONS?!"`)
   - *Best:* `"Why did this engineer buy 12,150 pudding cups?"` (Banner: `"$3,140 SPENT\nON DESSERT?!"`)
   - *Weaker (Too indirect / dry):* `"32 Olympic runners started. The winner barely even ran."`
   - *Bad (Spoils & Summarizes):* `"He bought 12,150 pudding cups and won 1.25 million free flight miles."`
5. **Write 3 Hook Options Per Video → Choose the Strongest:**
   - Draft **3 distinct hook options** (each specifying `bannerText` + `firstSpokenLine`).
   - Test all 3 against swipe risk, mute clarity, and zero-spoiler curiosity during pre-production; store all 3 in `hookOptions` in the episode spec and lock the winner.

---

## 2. Script Rules (`65–80 Words`, `20–28 Seconds`)
1. **Word Count & Runtime Cap:**
   - **Spoken Words:** **`65–80 words`** (after stripping `<break>` tags).
   - **Runtime:** **`20–28 seconds`** (`--allow-extended` reserved only for legacy archives).
   - **Ruthless Editing:** Cut every word, side character, or background detail that does not directly raise the stakes or add a surprising verified fact.
2. **5-Beat Retention Structure (`Hook → Setup → 10–14s Re-Hook → Micro-Callback → Twist & Punchline`):**

| Window (`20–28s` Total) | Stage | Narrative & Retention Mandate |
|---|---|---|
| **`0.0–3.0s`** | **1. Hook 1** | `[Shocking number/action] + [unresolved tension]` or clear curiosity question (`6–10w`, `< 2.5s`, hard cap `2.8s`). Banner asks question; voice gives new fact/question. Zero spoilers. |
| **`3.0–5.0s`** | **1B. Open Loop Plant** | Drop **one explicit open loop** within the first 5 seconds (*"...and nobody fired a shot"*, *"...without eating one cup"*) answered **only** at the very end. |
| **`5.0–10.0s`** | **2. Causal Setup** | Give real forward progress (`therefore` / `but`) toward Hook 1 without answering it yet. |
| **`10.0–14.0s`** | **3. Mid-Video Re-Hook** | **Anti-boredom reset:** right before viewers drift, drop a **new obstacle, reversal, or stakes spike** paired with a `100%→115%` zoom punch + beat SFX. Do NOT resolve Hook 1 yet! Skip only for a single unstoppable domino chain, and record `rehookNote: "skipped: <reason>"`. |
| **`14.0s` to `End - 3.0s`** | **4. Resolve Re-Hook + Micro-Callback** | Solve the mid-video obstacle + weave in `>= 1` original non-Wikipedia angle, then use **`3–5 words`** to remind the viewer of **Hook 1's opening question** right before the pre-punchline drop. |
| **`End - 3.0s` to `End`** | **5. Twist & `<= 2.0s` Loop Punchline** | After a **`0.3–0.5s` pause or music drop**, finally answer Hook 1 in the last 3 seconds and land the `<= 2.0s` punchline flowing **grammatically straight into Sentence 1** (when natural—never distort facts to force a loop). |

3. **Sentence Rhythm & Simplicity:**
   - **`6–10 words` per sentence** (tight 2–5 word micro-punches allowed on the closing punchline).
   - Simple, conversational words. Zero academic jargon, zero Wikipedia throat-clearing, and **zero raw em-dashes (`—` / `–`)** in ElevenLabs TTS strings.

---

## 3. Seamless Loop Engineering & Packaging (`R11` & `R12`)
1. **Grammatical Loop Bridge (Preferred When Natural):**
   - End the final spoken line so its syntax or causal connector feeds naturally into Sentence 1 without an awkward pause (`<= 80ms` tail + `300–500ms` BGM crossfade + pixel-identical Frame-0 seam). Never distort a historical fact just to force a grammatical loop.
   - *Example:* Closing punchline `"Zero soldiers died, all because"` → loops seamlessly into Sentence 1 `"A farmer shot one pig. Then 461 soldiers showed up."`
   - *Optional Comment Question Ending:* You may end on a crisp `<= 2s` one-line question to spark comments provided it bridges cleanly back into Frame 0.
2. **R11 — Clean YouTube Title:** `50–60` chars max (`<= 60`), curiosity/conflict hook + concrete number or year, **no hashtags in the title**, **never** include tool names like `Remotion`, `ElevenLabs`, `AI`, or `"loop"`.
3. **R12 — Arguable Pinned Comment Question:** One punchy, source-grounded debate question in `README.md` + `packaging.pinnedComment` (alongside listed verification sources from `sources.md`). Vary wording across episodes.

---

## Quality Checks
- [ ] Wrote **3 hook options** and picked the strongest using `[shocking number/action] + [unresolved tension]` or clear curiosity question?
- [ ] Banner teases a question while Sentence 1 gives a **different** new fact/question (`6–10w`, `< 2.5s`, hard cap `2.8s`)—and **neither spoils the ending**?
- [ ] Total spoken script is strictly **`65–80 words`** (`20–28s`), **`6–10 words` per sentence**, with **1 open loop in `0–5s`** and `10–14s` re-hook (or recorded `rehookNote`)?
- [ ] Zero consecutive repetitive beats (merged parallel escalations) + `>= 1` original non-Wikipedia angle?
- [ ] Twist/payoff occurs **only in the last 3 seconds** after a `0.3–0.5s` pause/music drop, ending on a `<= 2s` punchline that flows grammatically into Sentence 1 when natural?
