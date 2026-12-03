# Playbook 2 — Universal Programmatic Thumbnail Design Skill

## Purpose
Design and render scroll-stopping `1080×1920` (or `1280×720` for 16:9) Tclips thumbnails **100% programmatically in code**—varying palettes, stickman outfits, and compositions per video without spoiling the final punchline.

## Workflow
1. **Pick Content-Dependent Creative Direction (Vary Across Videos):**
   - Rotate color palettes, dramatic angles, and character outfits across episodes so thumbnails never look templated or mass-produced.
   - Tease the central conflict or absurd scale **without spoiling the ending**.
2. **Build 2–3 Programmatic Variations** as a Remotion `<Still>` (`src/remotion/ThumbnailStill.tsx` via `npx remotion still`) or in `episode-engine/thumbnail-template.html` / `engine/thumbnail-template.html` (`node scripts/render-thumbnail.mjs <slug> --variant all --line1 "<LINE 1>" --line2 "<LINE 2>"`).
3. **Inspect BOTH Full Resolution (`1080×1920`) AND Mobile Preview (`180×320` strip)** before picking a winner.
4. **Export Master Thumbnail** at `out/<Video Title>/thumbnails/<Video Title> - Thumbnail.png`.

## Technical & Safe-Zone Requirements
- **Code-Only Rendering:** Strictly programmatic SVG/HTML/Canvas/Remotion—never use AI image-generation models or paste reference images as final artwork.
- **Safe Margins (`1080×1920`):** Keep all headline text inside the universal YouTube UI limits (`y: 150–1440px`, `x: 60–960px`) and the stricter Canvas engine lint bounds (**`y >= 160px`**, **`y <= 1380px`**, **`x <= 934px`**, box width `<= 800px`) so the cover works cleanly on both Canvas and Remotion pipelines, with display headline text **`>= 6%` screen height (`>= 115px`)** in the upper-middle band (`y: 190–500px`).
- **Headline length:** `2` lines max, `<= 14` characters per line, `>= 115px`; if it does not fit, shorten the words, never the font size.
- **Spoiler check:** the thumbnail may tease the conflict or number but must not show or state the final punchline/answer.

## Quality Checks
- [ ] Readable in `< 0.5s` at `180×320` mobile preview scale with headline text `>= 115px`?
- [ ] All text inside `y: 160–1380px` and `x: 60–934px` (width `<= 800px`), teasing tension without spoiling the ending?
- [ ] PNG exists at `out/<Video Title>/thumbnails/<Video Title> - Thumbnail.png` and was visually inspected at full size and `180×320`?
- [ ] Distinct palette and composition from recent episodes?
