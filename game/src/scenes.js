// Scene setups: race state builder plus the four screenshot scenes
// (cover race, start grid, pit passenger swap, garage select).

import { DRIVERS, PASSENGERS, ITEMS, TRACKS, COMBOS, handlingFor } from "./data.js";
import { buildTrack, SEG_LEN } from "./track.js";
import { makeRacer } from "./physics.js";
import { drawBecak, roundRect } from "./render-becak.js";
import { drawFooter } from "./render-hud.js";

export function makeRace(trackIdx = 0, driverIdx = 0, passengerIdx = 6) {
  const trackDef = TRACKS[trackIdx];
  const track = buildTrack(trackDef);
  const racers = DRIVERS.map((d, i) => {
    const p = PASSENGERS[(passengerIdx + i * 2) % PASSENGERS.length];
    const r = makeRacer(d, p, handlingFor(d, p), (i % 3 - 1) * 0.55);
    r.dist = -Math.floor(i / 3) * 420;
    return r;
  });
  const player = racers[driverIdx];
  player.passenger = PASSENGERS[passengerIdx];
  player.handling = handlingFor(player.driver, player.passenger);
  return { track, trackDef, racers, player, time: 0, item: null, banner: "", bannerT: 0 };
}

// Cover: final lap, hero leaning hard, rivals ahead, item box on the road.
export function stageCover(state) {
  const { racers, player, track } = state;
  player.lap = state.trackDef.laps;
  player.dist = track.length * (state.trackDef.laps - 1) + SEG_LEN * 30;
  player.speed = 104; player.lean = 0.78; player.x = -0.25; player.boost = 1.2;
  racers.forEach((r, i) => {
    if (r === player) return;
    r.dist = player.dist + [520, 980, 1500, -700, -1400, 2400, -2200, 3200, -3000, 4200, -3800][i - 1] || 0;
    r.speed = 96; r.lean = [0.5, -0.6, 0.3, 0.7, -0.4, 0.2, -0.7, 0.45, -0.3, 0.6, -0.5][i - 1] || 0;
    r.lap = state.trackDef.laps;
  });
  state.item = ITEMS[0];
  state.banner = "LAP TERAKHIR!";
  state.time = 83.42;
  return state;
}

export function drawGridScene(ctx, W, H, state) {
  // Start grid: 12 becaks in rows, gantry behind, countdown.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#ffd9a0"); g.addColorStop(0.55, "#ff9e7d"); g.addColorStop(0.56, "#5a5e66"); g.addColorStop(1, "#3c4048");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#212529";
  ctx.fillRect(60, 120, 16, 300); ctx.fillRect(W - 76, 120, 16, 300);
  for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) {
    ctx.fillStyle = (i + j) % 2 ? "#212529" : "#f8f9fa";
    ctx.fillRect(76 + i * ((W - 152) / 16), 120 + j * 22, (W - 152) / 16, 22);
  }
  ctx.font = "900 54px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillStyle = "#e63946"; ctx.fillText("GRID START — MALIOBORO", W / 2, 96);
  state.racers.forEach((r, i) => {
    const row = Math.floor(i / 4), col = i % 4;
    const scale = 92 + row * 40;
    const x = W * (0.18 + col * 0.21) + (row % 2) * 36;
    const y = 392 + row * 96;
    drawBecak(ctx, x, y, scale, { color: r.driver.color, lean: (col - 1.5) * 0.16, passengerKg: r.passenger.kg });
    ctx.font = "700 16px system-ui, sans-serif"; ctx.fillStyle = "#fff";
    ctx.fillText(r.driver.name, x, y + 26);
  });
  ctx.font = "900 90px system-ui, sans-serif"; ctx.fillStyle = "#ffe66d";
  ctx.fillText("3 · 2 · 1", W / 2, 250);
  drawFooter(ctx, W, H);
}

export function drawPitScene(ctx, W, H, state) {
  // Pit stop: queue of waiting passengers with kg cards — swap = new handling.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#caf0f8"); g.addColorStop(0.6, "#ffe8c2"); g.addColorStop(0.61, "#6a994e"); g.addColorStop(1, "#4c7a3f");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.font = "900 44px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillStyle = "#17301f"; ctx.fillText("PIT STOP — GANTI PENUMPANG = GANTI HANDLING", W / 2, 78);
  drawBecak(ctx, W * 0.3, H * 0.82, 300, {
    color: state.player.driver.color, lean: 0.55, hero: true, passengerKg: state.player.passenger.kg,
  });
  const queue = [0, 6, 13, 9, 21];
  queue.forEach((pi, i) => {
    const p = PASSENGERS[pi];
    const x = W * 0.58 + i * 108, y = H * 0.8;
    ctx.fillStyle = "rgba(16,18,28,0.78)";
    roundRect(ctx, x - 50, y - 210, 100, 128, 12); ctx.fill();
    ctx.font = "900 34px system-ui, sans-serif"; ctx.fillStyle = "#ffe66d";
    ctx.fillText(`${p.kg}kg`, x, y - 160);
    ctx.font = "700 15px system-ui, sans-serif"; ctx.fillStyle = "#fff";
    wrapName(ctx, p.name, x, y - 128);
    ctx.font = "600 13px system-ui, sans-serif"; ctx.fillStyle = "#a8dadc";
    ctx.fillText(handlingFor(state.player.driver, p).label.split(" ")[0], x, y - 96);
    drawBecak(ctx, x, y + 30, 78, { color: DRIVERS[i + 2].color, lean: 0.2, passengerKg: p.kg });
  });
  ctx.font = "800 26px system-ui, sans-serif"; ctx.fillStyle = "#17301f";
  ctx.fillText("Anak 22kg = lincah tapi rawan guling · Pak Lurah 95kg = stabil tapi lambat belok", W / 2, H - 76);
  drawFooter(ctx, W, H);
}

function wrapName(ctx, name, x, y) {
  const words = name.split(" ");
  let line = "", ly = y;
  for (const w of words) {
    if ((line + " " + w).trim().length > 12) { ctx.fillText(line.trim(), x, ly); ly += 18; line = w; }
    else line += " " + w;
  }
  ctx.fillText(line.trim(), x, ly);
}

export function drawGarageScene(ctx, W, H, state) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#1d3557"); g.addColorStop(1, "#0b132b");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.font = "900 64px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillStyle = "#ffe66d"; ctx.fillText("BECAK MIRING", W / 2, 92);
  ctx.font = "700 26px system-ui, sans-serif"; ctx.fillStyle = "#fff";
  ctx.fillText(`Pilih tukang + penumpang = ${COMBOS} kombinasi handling`, W / 2, 132);
  drawBecak(ctx, W * 0.26, H * 0.88, 265, {
    color: state.player.driver.color, lean: 0.85, hero: true, passengerKg: state.player.passenger.kg,
  });
  // Driver + passenger pick lists
  listCard(ctx, W * 0.55, 180, 250, "TUKANG BECAK", DRIVERS.slice(0, 6).map((d) => d.name), 0);
  listCard(ctx, W * 0.55 + 272, 180, 250, "PENUMPANG", PASSENGERS.slice(0, 6).map((p) => `${p.name} ${p.kg}kg`), 6);
  ctx.font = "800 24px system-ui, sans-serif"; ctx.fillStyle = "#a8dadc";
  ctx.fillText("← → miring · ↑ gas · SPASI item · P pit", W * 0.72, H - 76);
  drawFooter(ctx, W, H);
}

function listCard(ctx, x, y, w, title, rows, selected) {
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  roundRect(ctx, x, y, w, 60 + rows.length * 44, 14); ctx.fill();
  ctx.font = "900 20px system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillStyle = "#ffe66d";
  ctx.fillText(title, x + 18, y + 38);
  rows.forEach((r, i) => {
    if (i === selected) { ctx.fillStyle = "#e63946"; roundRect(ctx, x + 10, y + 52 + i * 44, w - 20, 38, 9); ctx.fill(); }
    ctx.font = "700 19px system-ui, sans-serif"; ctx.fillStyle = "#fff";
    ctx.fillText(r, x + 20, y + 78 + i * 44);
  });
}
