// Single source of truth for unified balanced 9:16 (1080x1920) vertical safe zones
// Uses YouTube Shorts balanced framing across all vertical platforms (YT Shorts, FB/IG Reels, TikTok);
// only the branded full-screen outro CTA switches natively (Subscribe + YT logo vs Follow + FB logo).

export const SAFE_ZONES = {
  youtube: {
    id: "youtube",
    label: "YouTube Shorts",
    WIDTH: 1080,
    HEIGHT: 1920,
    TOP_DANGER: [0, 140],
    RIGHT_RAIL: { x: [950, 1080], y: [920, 1730] },
    BOTTOM_DANGER: [1420, 1920],
    CAPTION_BAND: [1000, 1345],
    CAPTION_ANCHOR_BOTTOM: 1320,
    TITLE_BAND: [190, 430],
    END_CARD_MAX_Y: 1380,
    MAX_BOX_WIDTH: 800,
    CTA_LABEL: "Subscribe to Tclips for more!",
  },
  facebook: {
    id: "facebook",
    label: "Facebook / IG Reels / TikTok",
    WIDTH: 1080,
    HEIGHT: 1920,
    TOP_DANGER: [0, 140],
    RIGHT_RAIL: { x: [950, 1080], y: [920, 1730] },
    BOTTOM_DANGER: [1420, 1920],
    CAPTION_BAND: [1000, 1345],
    CAPTION_ANCHOR_BOTTOM: 1320,
    TITLE_BAND: [190, 430],
    END_CARD_MAX_Y: 1380,
    MAX_BOX_WIDTH: 800,
    CTA_LABEL: "Follow Tclips for more!",
  },
  generic: {
    id: "generic",
    label: "Generic Vertical",
    WIDTH: 1080,
    HEIGHT: 1920,
    TOP_DANGER: [0, 140],
    RIGHT_RAIL: { x: [950, 1080], y: [920, 1730] },
    BOTTOM_DANGER: [1420, 1920],
    CAPTION_BAND: [1000, 1345],
    CAPTION_ANCHOR_BOTTOM: 1320,
    TITLE_BAND: [190, 430],
    END_CARD_MAX_Y: 1380,
    MAX_BOX_WIDTH: 800,
    CTA_LABEL: "Follow Tclips for more!",
  },
};

export function getSafeZone(platform = "youtube") {
  const key = String(platform || "youtube").toLowerCase();
  if (key === "fb" || key === "facebook" || key === "reels" || key === "tiktok") return SAFE_ZONES.facebook;
  if (key === "yt" || key === "youtube" || key === "shorts") return SAFE_ZONES.youtube;
  return SAFE_ZONES.generic;
}
