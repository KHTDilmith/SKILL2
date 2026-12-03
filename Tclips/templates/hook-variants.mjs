// Reusable 3-Hook Variant Generator Pattern (A: Claim | B: Scoreboard | C: Sound)
// Generates 3 separate compositions sharing 1 retention-engineered body so you can A/B/C test hooks!

export function buildHookVariants({ baseMeta, bodyScenes, hooks }) {
  return [
    {
      ...baseMeta,
      slug: baseMeta.slug,
      hookVariant: "A-claim",
      scenes: [...hooks.claim, ...bodyScenes],
    },
    {
      ...baseMeta,
      slug: `${baseMeta.slug}-hook-b`,
      hookVariant: "B-scoreboard",
      title: `${baseMeta.title} (Hook B)`,
      scenes: [...hooks.scoreboard, ...bodyScenes],
    },
    {
      ...baseMeta,
      slug: `${baseMeta.slug}-hook-c`,
      hookVariant: "C-sound",
      title: `${baseMeta.title} (Hook C)`,
      scenes: [...hooks.sound, ...bodyScenes],
    },
  ];
}
