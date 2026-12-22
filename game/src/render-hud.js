// HUD: lap counter, position, speed, lean meter with tip zone, item hotbar,
// event banner, minimap and the content footer. Dense but no label pills
// over the hero — numbers live at the edges.

import { DRIVERS, PASSENGERS, ITEMS, TRACKS, FEATS, COMBOS } from "./data.js";
import { roundRect } from "./render-becak.js";

function panel(ctx, x, y, w, h, alpha = 0.62) {
  ctx.fillStyle = `rgba(16,18,28,${alpha})`;
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 1.5; ctx.stroke();
}
function text(ctx, str, x, y, size, color = "#fff", align = "left", weight = 800) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.fillStyle = color; ctx.fillText(str, x, y);
}

export function drawHud(ctx, W, H, state) {
  const { player, position, racers, banner, item, trackDef, time } = state;

  // Title block top-left
  panel(ctx, 18, 16, 430, 86);
  text(ctx, "BECAK MIRING", 36, 58, 40, "#ffe66d", "left", 900);
  text(ctx, "penumpangmu yang menyetir", 38, 86, 19, "#fff", "left", 600);

  // Lap + position top-right, huge
  panel(ctx, W - 330, 16, 312, 118);
  text(ctx, `LAP ${player.lap}/${trackDef.laps}`, W - 306, 66, 42, "#fff", "left", 900);
  text(ctx, `${position}`, W - 96, 84, 64, "#ffe66d", "right", 900);
  text(ctx, `/ ${racers.length}`, W - 34, 84, 30, "#cfd8dc", "right", 800);
  text(ctx, trackDef.name, W - 306, 104, 19, "#a8dadc", "left", 700);
  text(ctx, formatTime(time), W - 34, 120, 20, "#fff", "right", 700);

  // Event banner centre-top
  if (banner) {
    ctx.font = "900 34px system-ui, sans-serif";
    const bw = ctx.measureText(banner).width + 56;
    ctx.fillStyle = "#e63946";
    roundRect(ctx, W / 2 - bw / 2, 22, bw, 56, 14); ctx.fill();
    text(ctx, banner, W / 2, 61, 34, "#fff", "center", 900);
  }

  // Speed + lean meter bottom-right
  panel(ctx, W - 330, H - 168, 312, 104);
  text(ctx, `${Math.round(player.speed * 1.6)}`, W - 120, H - 104, 58, "#fff", "right", 900);
  text(ctx, "km/j", W - 40, H - 104, 22, "#cfd8dc", "right", 700);
  drawLeanMeter(ctx, W - 306, H - 92, 264, player);

  // Passenger card bottom-left: who is steering you right now
  panel(ctx, 18, H - 168, 400, 104);
  text(ctx, "PENUMPANG MENYETIR:", 36, H - 132, 16, "#a8dadc", "left", 800);
  text(ctx, `${player.passenger.name} · ${player.passenger.kg}kg`, 36, H - 100, 27, "#ffe66d", "left", 900);
  text(ctx, player.handling.label, 36, H - 74, 18, "#fff", "left", 700);

  // Item hotbar bottom-centre
  const slots = 5, sw = 76;
  const hx = W / 2 - (slots * sw) / 2;
  for (let i = 0; i < slots; i++) {
    const it = i === 0 ? item : null;
    panel(ctx, hx + i * sw, H - 150, sw - 8, 84, it ? 0.85 : 0.4);
    if (it) {
      text(ctx, it.icon, hx + i * sw + (sw - 8) / 2, H - 102, 40, "#fff", "center");
      text(ctx, "SPASI", hx + i * sw + (sw - 8) / 2, H - 76, 13, "#ffe66d", "center", 900);
    } else {
      text(ctx, "?", hx + i * sw + (sw - 8) / 2, H - 98, 30, "rgba(255,255,255,0.35)", "center", 900);
    }
  }

  drawMinimap(ctx, W, state);
  drawFooter(ctx, W, H);
}

function drawLeanMeter(ctx, x, y, w, player) {
  const h = 16;
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  // Tip zones at both ends, sized by this passenger's limit
  const tip = Math.min(1, player.handling.tipLimit / 1.15);
  const zone = (1 - tip) * w / 2;
  ctx.fillStyle = "#e63946";
  ctx.fillRect(x, y, zone, h); ctx.fillRect(x + w - zone, y, zone, h);
  const cx = x + w / 2 + (player.lean / 1.15) * (w / 2);
  ctx.fillStyle = "#ffe66d";
  ctx.beginPath(); ctx.arc(cx, y + h / 2, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#212529"; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, "MIRING", x, y - 6, 13, "#a8dadc", "left", 800);
}

function drawMinimap(ctx, W, state) {
  const { racers, player, track } = state;
  const mx = W - 196, my = 150, mw = 178, mh = 128;
  panel(ctx, mx, my, mw, mh, 0.55);
  text(ctx, "PETA", mx + 14, my + 24, 15, "#a8dadc", "left", 800);
  ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(mx + mw / 2, my + mh / 2 + 12, mw * 0.36, mh * 0.3, 0.3, 0, Math.PI * 2); ctx.stroke();
  for (const r of racers) {
    const a = (r.dist / track.length) * Math.PI * 2 - Math.PI / 2;
    const px = mx + mw / 2 + Math.cos(a + 0.3) * mw * 0.36;
    const py = my + mh / 2 + 12 + Math.sin(a + 0.3) * mh * 0.3;
    ctx.fillStyle = r === player ? "#ffe66d" : r.driver.color;
    ctx.beginPath(); ctx.arc(px, py, r === player ? 6 : 4, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawFooter(ctx, W, H) {
  ctx.fillStyle = "rgba(10,10,18,0.88)";
  ctx.fillRect(0, H - 46, W, 46);
  const parts = [
    `${COMBOS} KOMBINASI HANDLING`, `${DRIVERS.length} TUKANG BECAK`,
    `${PASSENGERS.length} PENUMPANG`, `${ITEMS.length} ITEM`,
    `${TRACKS.length} LINTASAN JOGJA`, `${FEATS.length} FEATS`,
  ];
  text(ctx, parts.join("  ·  "), W / 2, H - 16, 21, "#ffe66d", "center", 900);
}

export function formatTime(t) {
  const m = Math.floor(t / 60), s = Math.floor(t % 60), cs = Math.floor((t % 1) * 100);
  return `${m}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}
