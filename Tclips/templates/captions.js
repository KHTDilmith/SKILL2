// Reusable Minimal-Footprint Floating + Dramatic Brush-Stroke Caption System (Tclips Standard)
// 1) Default (~80%): Slim per-row translucent dark-navy ribbon (NO oversized panel, NO thick yellow border),
//    preferring 1 crisp line, bold white text + #FFD84D active highlight.
// 2) Dramatic (~20% sparingly — hook/setup/reveal/punchline): Organic dark midnight-navy painted brush-stroke
//    with -2.4deg dynamic tilt, #FFD84D curved arrow & corner burst ticks.
// 3) Scene-Aware Smart Placement: Floats in open upper/mid sky on character scenes so characters/faces/ground
//    stay 100% unobstructed; drops below centered graphics on close-ups/maps (clear of platform UI).

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function chunkWords(words, maxPerChunk = 4) {
  if (words.length <= maxPerChunk + 1) return [words];
  const chunks = [];
  let i = 0;
  while (i < words.length) {
    const rem = words.length - i;
    if (rem <= maxPerChunk) { chunks.push(words.slice(i)); break; }
    if (rem === maxPerChunk + 1) {
      const half = Math.ceil(rem / 2);
      chunks.push(words.slice(i, i + half));
      chunks.push(words.slice(i + half));
      break;
    }
    chunks.push(words.slice(i, i + maxPerChunk));
    i += maxPerChunk;
  }
  return chunks;
}

export function captionPlacementForScene(W, H, scene, localMs, isBrush = false) {
  const portrait = H > W * 1.05;
  if (!portrait) return { cx: W / 2, cy: Math.round(H * 0.87), maxW: Math.round(W * 0.76) };
  const centerGraphic = ["closeupCut", "infographicCut", "weaponCut", "tacticalMap"].includes(scene.location);
  const hasTopCard = (scene.events || []).some((e) =>
    (e.type === "scoreCard" || e.type === "escalationCounter") &&
    localMs >= (e.startMs ?? 0) && localMs <= (e.endMs ?? scene.durationMs)
  );
  if (centerGraphic) return { cx: W / 2, cy: 1215, maxW: 760 };
  if (hasTopCard) return { cx: isBrush ? 545 : W / 2, cy: 455, maxW: 740 };
  return { cx: isBrush ? 555 : W / 2, cy: 335, maxW: 760 };
}

function drawBrushRibbon(ctx, x, y, w, h, seed) {
  const rnd = mulberry32(seed);
  ctx.save();
  ctx.fillStyle = "rgba(8,14,32,0.92)";
  ctx.shadowColor = "rgba(0,0,0,0.42)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  ctx.beginPath();
  ctx.moveTo(x - 10, y + 3);
  ctx.quadraticCurveTo(x + w * 0.5, y - 3, x + w + 12, y + 2);
  ctx.lineTo(x + w + 6, y + h - 2);
  ctx.quadraticCurveTo(x + w * 0.5, y + h + 3, x - 14, y + h - 3);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  for (let i = 0; i < 9; i++) {
    const sy = y + 3 + (i / 8) * (h - 6);
    const th = 2.2 + rnd() * 2.8;
    const lExt = 10 + rnd() * 22;
    const rExt = 10 + rnd() * 24;
    ctx.fillRect(x - lExt, sy - th / 2, lExt + 14, th);
    ctx.fillRect(x + w - 12, sy - th / 2, rExt + 12, th);
  }
  ctx.restore();
}

function drawBrushAccents(ctx, boxW, boxH) {
  ctx.save();
  ctx.strokeStyle = "#FFD84D"; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = 6.5;
  ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
  const ax = -boxW / 2 - 22, ay = -boxH * 0.14;
  ctx.beginPath(); ctx.moveTo(ax - 54, ay + 44); ctx.quadraticCurveTo(ax - 38, ay - 6, ax + 4, ay); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax - 12, ay - 14); ctx.lineTo(ax + 8, ay); ctx.lineTo(ax - 12, ay + 14); ctx.stroke();
  const tx = boxW / 2 + 12, ty = -boxH / 2 + 6;
  ctx.beginPath();
  ctx.moveTo(tx - 4, ty - 8); ctx.lineTo(tx + 4, ty - 26);
  ctx.moveTo(tx + 8, ty + 2); ctx.lineTo(tx + 24, ty - 10);
  ctx.moveTo(tx + 12, ty + 16); ctx.lineTo(tx + 30, ty + 14);
  ctx.stroke();
  ctx.restore();
}

export function drawModernCaptions(ctx, W, H, scene, localMs, opts = {}) {
  const { isLastScene = false, isDramatic = false } = opts;
  const lines = scene.captions || [];
  let line = null;
  for (const ln of lines) {
    const end = ln.words?.length ? ln.words[ln.words.length - 1].e : ln.startMs + 1000;
    if (localMs >= ln.startMs && localMs <= end + (isLastScene ? 3500 : 320)) line = ln;
  }
  if (!line && lines.length && localMs < lines[0].startMs && lines[0].startMs <= 260) line = lines[0];
  if (!line || !line.words?.length) return;

  const end = line.words[line.words.length - 1].e;
  const fade = isLastScene ? 1 : Math.max(0, Math.min(1, 1 - Math.max(0, localMs - end) / 240));
  const chunks = chunkWords(line.words, 4);
  let activeChunk = chunks[0];
  for (const ch of chunks) if (localMs >= ch[0].s - 60) activeChunk = ch;

  const place = captionPlacementForScene(W, H, scene, localMs, isDramatic);
  const fp = isDramatic ? 50 : 48;
  const font = `${isDramatic ? "italic 900" : "800"} ${fp}px system-ui, -apple-system, 'Segoe UI', sans-serif`;
  const gap = Math.round(fp * 0.26);
  const padX = isDramatic ? 26 : 18;
  const padY = isDramatic ? 10 : 8;
  const lineH = Math.round(fp * 1.18);

  ctx.save();
  ctx.globalAlpha = fade;
  ctx.font = font;
  ctx.textBaseline = "middle";
  const widths = activeChunk.map((w) => ctx.measureText(w.w).width);
  const maxTextW = place.maxW - padX * 2;
  const singleW = widths.reduce((a, b, i) => a + b + (i > 0 ? gap : 0), 0);
  let rows = singleW <= maxTextW ? [activeChunk.map((_, i) => i)] : [[]];
  if (rows[0].length === 0) {
    let rw = 0;
    for (let i = 0; i < activeChunk.length; i++) {
      if (rw > 0 && rw + gap + widths[i] > maxTextW) { rows.push([]); rw = 0; }
      rows[rows.length - 1].push(i);
      rw += (rw > 0 ? gap : 0) + widths[i];
    }
  }
  const rowWidths = rows.map((r) => r.reduce((s, idx, j) => s + widths[idx] + (j > 0 ? gap : 0), 0));
  const boxW = Math.max(...rowWidths) + padX * 2;
  const boxH = lineH * rows.length + padY * 2;

  ctx.translate(place.cx, place.cy);
  if (isDramatic) ctx.rotate((-2.4 * Math.PI) / 180);

  rows.forEach((row, rIdx) => {
    const rw = rowWidths[rIdx];
    const rx = -rw / 2 - padX, ry = -boxH / 2 + padY + rIdx * lineH - 3;
    if (isDramatic) {
      drawBrushRibbon(ctx, rx, ry, rw + padX * 2, lineH + 2, 1337 + rIdx * 79);
    } else {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.38)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3;
      ctx.fillStyle = "rgba(8,14,26,0.72)";
      ctx.beginPath(); ctx.roundRect(rx, ry, rw + padX * 2, lineH + 2, 11); ctx.fill();
      ctx.restore();
    }
  });
  if (isDramatic) drawBrushAccents(ctx, boxW, boxH);

  rows.forEach((row, rIdx) => {
    let x = -rowWidths[rIdx] / 2;
    const y = -boxH / 2 + padY + lineH * (rIdx + 0.5);
    for (const i of row) {
      const w = activeChunk[i];
      const isCur = (localMs >= w.s && localMs <= w.e + 60) || (localMs < activeChunk[0].s && i === 0);
      const isNum = /\d/.test(w.w);
      ctx.save();
      ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(4,8,18,0.88)"; ctx.lineWidth = 5;
      ctx.strokeText(w.w, x, y);
      ctx.fillStyle = (isCur || (isDramatic && isNum)) ? "#FFD84D" : "#FFFFFF";
      ctx.fillText(w.w, x, y);
      ctx.restore();
      x += widths[i] + gap;
    }
  });
  ctx.restore();
}
