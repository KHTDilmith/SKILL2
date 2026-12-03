// Reusable Top Safe-Zone Chapter Progress Bar (keeps clear of Shorts/Reels/TikTok top UI)
export function drawChapterProgressBar(ctx, W, H, tMs, totalMs, sceneStarts = []) {
  const portrait = H > W * 1.05;
  const padX = Math.round(W * 0.08);
  const barW = W - padX * 2;
  const barY = Math.round(H * (portrait ? 0.042 : 0.032));
  const barH = portrait ? 9 : 7;
  const prog = Math.max(0, Math.min(1, tMs / Math.max(1, totalMs)));

  ctx.save();
  ctx.fillStyle = "rgba(11,18,30,0.65)";
  ctx.beginPath();
  ctx.roundRect(padX, barY, barW, barH, barH / 2);
  ctx.fill();

  if (prog > 0.002) {
    ctx.fillStyle = "#f4ca52";
    ctx.beginPath();
    ctx.roundRect(padX, barY, Math.max(barH, barW * prog), barH, barH / 2);
    ctx.fill();
  }

  ctx.fillStyle = "rgba(255,255,255,0.45)";
  for (let i = 1; i < sceneStarts.length; i++) {
    const tx = padX + barW * (sceneStarts[i] / Math.max(1, totalMs));
    ctx.fillRect(tx - 1, barY, 2, barH);
  }
  ctx.restore();
}
