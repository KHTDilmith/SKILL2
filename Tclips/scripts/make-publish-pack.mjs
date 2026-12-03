// Generates a copy-paste-ready per-video Publishing README inside the video's main bundle folder:
//   out/<Video Name>/README.md
// Alongside:
//   out/<Video Name>/thumbnails/
//   out/<Video Name>/yt/
//   out/<Video Name>/fb/
//   out/<Video Name>/audio/
// Multi-genre aware: adapts titles, hashtags, YouTube Studio tags, and CTAs to ep.meta.genre / ep.meta.tag.
// Usage: node scripts/make-publish-pack.mjs <slug> [--music "Sneaky Snitch"]
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const slug = process.argv[2] || "emu-war";
const mIdx = process.argv.indexOf("--music");
const musicName = mIdx >= 0 && process.argv[mIdx + 1] ? process.argv[mIdx + 1] : "Sneaky Snitch";

const epPath = path.join(ROOT, "src", "videos", slug, "episode.json");
if (!fs.existsSync(epPath)) {
  console.error(`Episode not found: ${epPath}`);
  process.exit(1);
}
const ep = JSON.parse(fs.readFileSync(epPath, "utf8"));
const rawTitle = String(ep.meta?.title || slug).replace(/[<>:"/\\|?*]+/g, "").replace(/\s+/g, " ").trim();
const cleanTitle = rawTitle.replace(/\s*\(Hook [A-Z0-9]+\)/i, "").replace(/\s+/g, " ").trim();
const sceneTexts = ep.scenes.map((s) => (s.captions || []).map((c) => c.line).join(" ").trim()).filter(Boolean);
const hookLine = sceneTexts[0] || cleanTitle;
const setupLine = sceneTexts[1] || "";
const allText = (ep.scenes || []).flatMap((s) => [
  ...(s.captions || []).map((c) => c.line),
  ...(s.events || []).map((e) => `${e.title || ""} ${e.sub || ""}`),
]).join(" ");
const yearMatch = String(ep.meta?.year || "").match(/\b(\d{3,4})\b/) || (rawTitle + " " + allText).match(/\b(1\d{3}|20\d{2}|[5-9]\d{2})\b/);
const year = yearMatch ? yearMatch[1] : "";
const bundleName = year && !cleanTitle.includes(year) ? `${cleanTitle} (${year})` : cleanTitle;
const topicSlug = slug.replace(/-hook-[a-z0-9]+$/i, "").replace(/-rev\d+$/i, "");
const slugTag = "#" + topicSlug.replace(/[^a-zA-Z0-9]+/g, " ").trim().split(/\s+/).map((w) => w[0].toUpperCase() + w.slice(1)).join("");

function detectGenreProfile(meta) {
  const hint = `${meta?.genre || ""} ${meta?.tag || ""}`.toLowerCase();
  if (/comedy|humor|funny|skit|parody|satire/.test(hint)) {
    return {
      ytTags: ["comedy shorts", "animated comedy", "funny animation", "stickman comedy", "relatable humor"],
      ytHash: "#ComedyShorts #AnimatedComedy #FunnyAnimation #Shorts",
      fbHash: "#ComedyReels #AnimatedComedy #FunnyVideos #Reels",
      ctaTopic: "animated comedy shorts",
      titleTag: "#Comedy",
      promptQ: "What funny situation should Tclips animate next?",
    };
  }
  if (/animal|nature|wildlife|ocean|bird|creature/.test(hint)) {
    return {
      ytTags: ["animal facts", "wildlife shorts", "nature animation", "amazing animals", "animated explainer"],
      ytHash: "#AnimalFacts #Wildlife #NatureShorts #Animation #Shorts",
      fbHash: "#AnimalFacts #WildlifeReels #NatureFacts #Reels",
      ctaTopic: "animated animal & nature shorts",
      titleTag: "#AnimalFacts",
      promptQ: "Which wild animal should Tclips cover next?",
    };
  }
  if (/science|tech|education|explain|physics|space|engineering|how/.test(hint)) {
    return {
      ytTags: ["science shorts", "animated explainer", "how it works", "educational animation", "learn on youtube"],
      ytHash: "#ScienceShorts #Explainer #LearnOnYouTube #Animation #Shorts",
      fbHash: "#ScienceReels #Explainer #DidYouKnow #Reels",
      ctaTopic: "animated science & explainer shorts",
      titleTag: "#ScienceShorts",
      promptQ: "What science mystery should Tclips explain next?",
    };
  }
  if (/fact|trivia|did you know|weird fact/.test(hint)) {
    return {
      ytTags: ["interesting facts", "fun facts", "did you know", "animated facts", "mind blowing facts"],
      ytHash: "#FunFacts #DidYouKnow #InterestingFacts #Animation #Shorts",
      fbHash: "#FunFacts #DidYouKnow #InterestingFacts #Reels",
      ctaTopic: "animated mind-blowing fact shorts",
      titleTag: "#FunFacts",
      promptQ: "What wild fact should Tclips animate next?",
    };
  }
  if (/drama|suspense|mystery|story|thriller|survival/.test(hint)) {
    return {
      ytTags: ["animated story", "storytime shorts", "true story", "suspense shorts", "short documentary"],
      ytHash: "#AnimatedStory #Storytime #TrueStories #Animation #Shorts",
      fbHash: "#AnimatedStory #Storytime #TrueStories #Reels",
      ctaTopic: "animated short stories",
      titleTag: "#Storytime",
      promptQ: "What unforgettable story should Tclips animate next?",
    };
  }
  return {
    ytTags: ["weird history", "absurd history", "animated history", "history shorts", "true history stories", "documentary shorts"],
    ytHash: "#WeirdHistory #AnimatedHistory #HistoryShorts #TrueStories #Shorts",
    fbHash: "#WeirdHistory #AnimatedHistory #HistoryReels #TrueStories #FunFacts #Reels",
    ctaTopic: "animated true-story shorts",
    titleTag: "#WeirdHistory",
    promptQ: "What wild story should Tclips animate next?",
  };
}

const g = detectGenreProfile(ep.meta);
const commentQ = (ep.scenes.flatMap((s) => s.events || []).find((e) => e.type === "brandOutro" || e.type === "commentTrigger")?.text)
  || g.promptQ;

const bundleDir = path.join(ROOT, "out", bundleName);
const ytDir = path.join(bundleDir, "yt");
const fbDir = path.join(bundleDir, "fb");
const thumbDir = path.join(bundleDir, "thumbnails");
fs.mkdirSync(ytDir, { recursive: true });
fs.mkdirSync(fbDir, { recursive: true });
fs.mkdirSync(thumbDir, { recursive: true });

const listFiles = (dir) => fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => !f.startsWith(".")).sort() : [];
const ytFiles = listFiles(ytDir);
const fbFiles = listFiles(fbDir);
const thumbFiles = listFiles(thumbDir);
const heroThumb = thumbFiles.find((f) => /thumbnail\.png$/i.test(f)) || thumbFiles.find((f) => /thumbnail/i.test(f)) || `${bundleName} - Thumbnail.png`;

function capTitle(str, max = 60) {
  const s = String(str || "").replace(/\s*#\S+/g, "").replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max + 1);
  const sp = cut.lastIndexOf(" ");
  return (sp >= 20 ? cut.slice(0, sp) : s.slice(0, max)).replace(/[\s,.:;–—-]+$/, "").trim();
}

function pickHashtags(candidates, { max = 5, requiredLast = null, banned = [] } = {}) {
  const bannedSet = new Set(banned.map((t) => t.toLowerCase()));
  const seen = new Set();
  const out = [];
  const reqLower = requiredLast ? requiredLast.toLowerCase() : null;
  for (const raw of candidates) {
    const tag = String(raw || "").trim();
    if (!/^#[A-Za-z0-9_]+$/.test(tag)) continue;
    const low = tag.toLowerCase();
    if (bannedSet.has(low) || seen.has(low)) continue;
    if (reqLower && low === reqLower) continue;
    seen.add(low);
    out.push(tag);
  }
  const limit = requiredLast ? Math.max(0, max - 1) : max;
  const trimmed = out.slice(0, limit);
  if (requiredLast && !bannedSet.has(reqLower)) trimmed.push(requiredLast);
  return trimmed.join(" ");
}

const ytTitles = [
  capTitle(bundleName),
  capTitle(`${hookLine.replace(/[.!?]+$/, "")}${year ? ` (${year})` : ""}`),
  capTitle(`How Did ${cleanTitle} Actually Happen?`),
];

const ytHashtags = pickHashtags(["#Tclips", slugTag, ...g.ytHash.split(/\s+/)], { max: 5, requiredLast: "#Shorts" });
const fbHashtags = pickHashtags(["#Tclips", slugTag, ...g.fbHash.split(/\s+/)], { max: 5, requiredLast: "#Reels", banned: ["#Shorts"] });

const ytTagList = [];
const seenTags = new Set();
for (const rawTag of ["Tclips", cleanTitle, topicSlug.replace(/-/g, " "), ...g.ytTags, "2d animation", "animated shorts", "youtube shorts"]) {
  const t = String(rawTag || "").replace(/,/g, "").replace(/\s+/g, " ").trim();
  if (!t || seenTags.has(t.toLowerCase())) continue;
  const candidateCsv = [...ytTagList, t].join(", ");
  if (candidateCsv.length > 500) continue;
  seenTags.add(t.toLowerCase());
  ytTagList.push(t);
}
const ytTagsCsv = ytTagList.join(", ");

const musicCredit = /sneaky\s*snitch/i.test(musicName)
  ? `Music: "Sneaky Snitch" by Kevin MacLeod (incompetech.com) — CC BY 4.0`
  : `Music: "${musicName}" (verify track license & attribution before publishing)`;

const outPath = path.join(bundleDir, "README.md");

const md = `# ${bundleName} — Tclips Publishing Bundle

## Folder Contents
- **YouTube Videos (\`yt/\`):**
${ytFiles.length ? ytFiles.map((f) => `  - \`yt/${f}\``).join("\n") : `  - \`yt/${bundleName} - YT.mp4\``}
- **Facebook / IG / TikTok Videos (\`fb/\`):**
${fbFiles.length ? fbFiles.map((f) => `  - \`fb/${f}\``).join("\n") : `  - \`fb/${bundleName} - FB.mp4\``}
- **Thumbnails (\`thumbnails/\`):**
${thumbFiles.length ? thumbFiles.map((f) => `  - \`thumbnails/${f}\``).join("\n") : `  - \`thumbnails/${heroThumb}\``}
- **Audio Stems & Word Timings:** \`audio/\`

---

## YouTube Shorts (Copy-Paste Ready)

### 1. Title Options (pick 1 — <= 60 chars, no hashtags in title)
1. \`${ytTitles[0]}\`
2. \`${ytTitles[1]}\`
3. \`${ytTitles[2]}\`

### 2. YouTube Description (Copy-Paste Directly)
\`\`\`text
${hookLine} ${setupLine}

${commentQ} Drop your answer in the comments 👇
Subscribe to Tclips for more ${g.ctaTopic}!

${musicCredit}

${ytHashtags}
\`\`\`

### 3. YouTube Studio Tags (Copy-Paste into Tags Box)
\`\`\`text
${ytTagsCsv}
\`\`\`

### 4. YouTube Pinned First Comment
\`\`\`text
${commentQ} 👇

Drop your next topic idea below — Tclips might animate it next!
\`\`\`

### 5. Recommended YouTube Thumbnail
- Upload **\`thumbnails/${heroThumb}\`**

---

## Facebook Reels (Copy-Paste Ready)

> Facebook Reels uses a **single Description field** — hook, story tease, comment-bait, Follow CTA, and hashtags are all embedded together below ready for 1-click copy-paste.

### 1. Facebook Description (Copy-Paste Directly)
\`\`\`text
${hookLine} ${setupLine}

${commentQ} Tell us in the comments 👇
Follow Tclips for more ${g.ctaTopic}!

${fbHashtags}
\`\`\`

### 2. Recommended Facebook Reels Cover / Thumbnail
- Upload **\`thumbnails/${heroThumb}\`** as the Reel cover image.
`;

fs.writeFileSync(outPath, md, "utf8");
console.log(`Wrote publish README -> ${outPath}`);
