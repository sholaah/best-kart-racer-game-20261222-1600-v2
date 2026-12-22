// Pseudo-3D road renderer: sky, Jogja skyline, road strips, item boxes,
// rival becaks with name tags, finish gantry and pit lane.

import { SEG_LEN, ROAD_W } from "./track.js";
import { drawBecak } from "./render-becak.js";

const CAM_H = 1150, CAM_DEPTH = 0.84, DRAW = 90;

function poly(ctx, x1, y1, x2, y2, x3, y3, x4, y4, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4);
  ctx.closePath(); ctx.fill();
}

export function drawSky(ctx, W, H, trackDef, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  g.addColorStop(0, trackDef.sky[0]); g.addColorStop(1, trackDef.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Sun + Merapi silhouette + Tugu Jogja
  ctx.fillStyle = "rgba(255,244,200,0.95)";
  ctx.beginPath(); ctx.arc(W * 0.82, H * 0.16, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(70,80,120,0.55)";
  ctx.beginPath();
  ctx.moveTo(W * 0.02, H * 0.52); ctx.lineTo(W * 0.3, H * 0.2); ctx.lineTo(W * 0.58, H * 0.52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.85)"; // Merapi smoke cap
  ctx.beginPath(); ctx.ellipse(W * 0.3, H * 0.2, 52, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(90,70,60,0.8)";
  const tx = W * 0.66, ty = H * 0.52;
  ctx.fillRect(tx - 7, ty - 150, 14, 150);
  ctx.beginPath(); ctx.moveTo(tx - 16, ty - 150); ctx.lineTo(tx, ty - 196); ctx.lineTo(tx + 16, ty - 150);
  ctx.closePath(); ctx.fill();
  // Shophouse rooftops along the horizon
  for (let i = 0; i < 14; i++) {
    const bx = ((i * 173 + (t * 6 | 0)) % (W + 160)) - 80;
    const bh = 34 + ((i * 37) % 46);
    ctx.fillStyle = ["#b5654d", "#9c6644", "#7f5539", "#a98467"][i % 4];
    ctx.fillRect(bx, ty - bh, 92, bh);
    ctx.fillStyle = "#5e3a2e";
    ctx.beginPath(); ctx.moveTo(bx - 6, ty - bh); ctx.lineTo(bx + 46, ty - bh - 22);
    ctx.lineTo(bx + 98, ty - bh); ctx.closePath(); ctx.fill();
  }
}

export function drawRoad(ctx, W, H, track, camDist, playerX, racers, player) {
  const pos = ((camDist % track.length) + track.length) % track.length;
  const baseIdx = Math.floor(pos / SEG_LEN);
  const basePct = (pos % SEG_LEN) / SEG_LEN;
  let x = 0, dx = -(segmentCurve(track, baseIdx) * basePct);
  let maxY = H;
  const projected = [];

  for (let n = 0; n < DRAW; n++) {
    const seg = track.segments[(baseIdx + n) % track.segments.length];
    const p1 = project(W, H, playerX * ROAD_W - x, CAM_H, (n - basePct) * SEG_LEN);
    const p2 = project(W, H, playerX * ROAD_W - x - dx, CAM_H, (n + 1 - basePct) * SEG_LEN);
    x += dx; dx += seg.curve;
    projected.push({ seg, p1, p2 });
    if (p1.z <= CAM_DEPTH || p2.y >= maxY) continue;
    maxY = p2.y;
    const c = seg.color;
    ctx.fillStyle = c ? track.def.ground : shadeGround(track.def.ground);
    ctx.fillRect(0, p2.y, W, p1.y - p2.y);
    const r1 = p1.w / 7, r2 = p2.w / 7;
    poly(ctx, p1.x - p1.w - r1, p1.y, p1.x - p1.w, p1.y, p2.x - p2.w, p2.y, p2.x - p2.w - r2, p2.y, c ? "#e63946" : "#f1fa8c");
    poly(ctx, p1.x + p1.w + r1, p1.y, p1.x + p1.w, p1.y, p2.x + p2.w, p2.y, p2.x + p2.w + r2, p2.y, c ? "#e63946" : "#f1fa8c");
    poly(ctx, p1.x - p1.w, p1.y, p1.x + p1.w, p1.y, p2.x + p2.w, p2.y, p2.x - p2.w, p2.y,
      seg.finish ? checker(c) : c ? "#4a4e57" : "#43474f");
    if (c) { // centre dashes
      const l1 = p1.w / 32, l2 = p2.w / 32;
      poly(ctx, p1.x - l1, p1.y, p1.x + l1, p1.y, p2.x + l2, p2.y, p2.x - l2, p2.y, "#ffe66d");
    }
    if (seg.pit) drawPit(ctx, p1, p2);
    if (seg.item) drawItemBox(ctx, p1);
    if (seg.finish) drawGantry(ctx, p1);
  }

  // Rivals, far to near
  const sorted = racers.filter((r) => r !== player)
    .map((r) => ({ r, rel: wrapRel(r.dist - camDist, track.length) }))
    .filter((o) => o.rel > -400 && o.rel < DRAW * SEG_LEN)
    .sort((a, b) => b.rel - a.rel);
  for (const { r, rel } of sorted) {
    const segFloat = rel / SEG_LEN;
    const idx = Math.min(projected.length - 1, Math.max(0, Math.floor(segFloat)));
    const pr = projected[idx]; if (!pr) continue;
    const size = Math.min(240, 252 * 900 / (Math.max(0, rel) + 500));
    const sx = pr.p1.x + r.x * pr.p1.w;
    const sy = pr.p1.y;
    drawBecak(ctx, sx, sy, size, {
      color: r.driver.color, lean: r.lean, spin: r.spin, passengerKg: r.passenger.kg,
    });
    if (size > 70) {
      ctx.font = "700 15px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      const label = r.driver.name;
      ctx.fillRect(sx - ctx.measureText(label).width / 2 - 6, sy - size * 1.85 - 24,
        ctx.measureText(label).width + 12, 20);
      ctx.fillStyle = "#fff"; ctx.fillText(label, sx, sy - size * 1.85 - 10);
    }
  }
}

function segmentCurve(track, idx) {
  return track.segments[((idx % track.segments.length) + track.segments.length) % track.segments.length].curve;
}
function project(W, H, camX, camY, camZ) {
  const scale = CAM_DEPTH / Math.max(1, camZ);
  return {
    z: camZ, scale,
    x: W / 2 + scale * (-camX) * W / 2,
    y: H / 2 - scale * (-camY) * H / 2,
    w: scale * ROAD_W * W / 2,
  };
}
function wrapRel(rel, len) {
  rel = ((rel % len) + len) % len;
  return rel > len / 2 ? rel - len : rel;
}
function checker(c) { return c ? "#f8f9fa" : "#212529"; }
function shadeGround(hex) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, v - 18);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
function drawItemBox(ctx, p) {
  const s = Math.min(90, p.w * 0.16);
  if (s < 4) return;
  const bob = Math.sin(performance.now() / 280 + p.y) * s * 0.08;
  ctx.save(); ctx.translate(p.x, p.y - s * 0.9 + bob); ctx.rotate(Math.sin(performance.now() / 400) * 0.18);
  const g = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
  g.addColorStop(0, "#ffe66d"); g.addColorStop(1, "#ff9f1c");
  ctx.fillStyle = g; ctx.fillRect(-s / 2, -s / 2, s, s);
  ctx.strokeStyle = "#fff"; ctx.lineWidth = Math.max(1, s * 0.06); ctx.strokeRect(-s / 2, -s / 2, s, s);
  ctx.fillStyle = "#7f4f24"; ctx.font = `900 ${s * 0.72}px system-ui, sans-serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("?", 0, s * 0.04);
  ctx.restore();
}
function drawPit(ctx, p1, p2) {
  poly(ctx, p1.x + p1.w, p1.y, p1.x + p1.w * 1.9, p1.y, p2.x + p2.w * 1.9, p2.y, p2.x + p2.w, p2.y, "#2a9d8f");
}
function drawGantry(ctx, p) {
  const h = Math.min(340, p.w * 0.85);
  if (h < 30) return;
  ctx.fillStyle = "#212529";
  ctx.fillRect(p.x - p.w - 8, p.y - h, 14, h);
  ctx.fillRect(p.x + p.w - 6, p.y - h, 14, h);
  for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) {
    ctx.fillStyle = (i + j) % 2 ? "#212529" : "#f8f9fa";
    ctx.fillRect(p.x - p.w + (i * p.w * 2) / 12, p.y - h + j * 16, (p.w * 2) / 12, 16);
  }
  ctx.fillStyle = "#e63946"; ctx.font = `900 ${Math.min(34, h * 0.12)}px system-ui, sans-serif`;
  ctx.textAlign = "center"; ctx.fillText("FINISH", p.x, p.y - h - 10);
}
