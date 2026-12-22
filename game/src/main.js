// BECAK MIRING — your passenger steers by leaning. Game loop, input,
// item pickups, pit passenger swap, finish order. ?shot=cover|grid|pit|garage
// renders one staged scene for screenshots.

import { ITEMS, PASSENGERS, handlingFor } from "./data.js";
import { segmentAt } from "./track.js";
import { stepRacer, applyItem } from "./physics.js";
import { drawSky, drawRoad } from "./render-road.js";
import { drawBecak } from "./render-becak.js";
import { drawHud } from "./render-hud.js";
import { makeRace, stageCover, drawGridScene, drawPitScene, drawGarageScene } from "./scenes.js";
import { sfx } from "./audio.js";

const W = 1280, H = 720;
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const shot = new URLSearchParams(location.search).get("shot");

const state = makeRace(0, 0, 6);
const keys = {};
let lastItemSeg = -1;

addEventListener("keydown", (e) => {
  keys[e.code] = true;
  if (e.code === "Space") { e.preventDefault(); useItem(); }
  if (e.code === "KeyP") pitSwap();
});
addEventListener("keyup", (e) => { keys[e.code] = false; });

function useItem() {
  if (!state.item) return;
  state.banner = applyItem(state.player, state.item, state.racers);
  state.bannerT = 1.6;
  if (state.item.effect.includes("boost")) sfx.boost(); else sfx.horn();
  state.item = null;
}

function pitSwap() {
  const seg = segmentAt(state.track, state.player.dist);
  const nearPit = seg.pit || Math.abs(state.player.x) > 1.2;
  if (!nearPit) { state.banner = "PIT DI KANAN JALAN — TEKAN P DI SANA"; state.bannerT = 1.6; return; }
  const next = PASSENGERS[(PASSENGERS.indexOf(state.player.passenger) + 5) % PASSENGERS.length];
  state.player.passenger = next;
  state.player.handling = handlingFor(state.player.driver, next);
  state.player.speed *= 0.45;
  state.banner = `PENUMPANG BARU: ${next.name.toUpperCase()} ${next.kg}KG`;
  state.bannerT = 2.2;
  sfx.swap();
}

function position() {
  return 1 + state.racers.filter((r) => r !== state.player && r.dist > state.player.dist).length;
}

function update(dt) {
  state.time += dt;
  const p = state.player;
  const input = {
    lean: (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0),
    throttle: !!(keys.ArrowUp || keys.KeyW),
    brake: !!(keys.ArrowDown || keys.KeyS),
  };
  const seg = segmentAt(state.track, p.dist);
  const beforeLap = Math.floor(p.dist / state.track.length);
  const event = stepRacer(p, input, seg.curve, dt);
  if (event === "tipped") { state.banner = "TERGULING! PENUMPANG TERLALU MIRING"; state.bannerT = 1.8; sfx.tip(); }
  const afterLap = Math.floor(p.dist / state.track.length);
  if (afterLap > beforeLap) {
    p.lap = afterLap + 1;
    state.banner = p.lap > state.trackDef.laps ? "FINISH!" : p.lap === state.trackDef.laps ? "LAP TERAKHIR!" : `LAP ${p.lap}`;
    state.bannerT = 2;
  }
  // Item pickup
  if (seg.item && seg.index !== lastItemSeg && Math.abs(p.x) < 0.7 && !state.item) {
    lastItemSeg = seg.index;
    state.item = ITEMS[Math.floor(Math.random() * ITEMS.length)];
    state.banner = `${state.item.icon} ${state.item.name.toUpperCase()}`;
    state.bannerT = 1.6;
    sfx.item();
  }
  // AI rivals: lean into curves, rubber-band gently
  for (const r of state.racers) {
    if (r === p) continue;
    const rseg = segmentAt(state.track, r.dist);
    const want = Math.max(-0.8, Math.min(0.8, rseg.curve * 0.32 + Math.sin(state.time * 0.7 + r.lane * 9) * 0.25));
    stepRacer(r, { lean: want, throttle: true, brake: false }, rseg.curve, dt);
    if (r.dist < p.dist - 9000) r.speed += 14 * dt;
    if (r.dist > p.dist + 9000) r.speed -= 10 * dt;
  }
  state.bannerT = Math.max(0, state.bannerT - dt);
  if (state.bannerT === 0) state.banner = "";
}

function draw() {
  const p = state.player;
  drawSky(ctx, W, H, state.trackDef, state.time);
  drawRoad(ctx, W, H, state.track, p.dist - 900, p.x, state.racers, p);
  // Hero becak, big in the foreground, leaning with the passenger
  const heroX = W / 2 + p.x * 130;
  if (p.boost > 0) {
    ctx.fillStyle = "rgba(255,160,60,0.5)";
    ctx.beginPath(); ctx.ellipse(heroX, H - 120, 190, 46, 0, 0, Math.PI * 2); ctx.fill();
  }
  drawBecak(ctx, heroX, H - 118, 252, {
    color: p.driver.color, lean: p.lean, spin: p.spin, hero: true, passengerKg: p.passenger.kg,
  });
  drawHud(ctx, W, H, { ...state, position: position() });
}

if (shot === "grid") drawGridScene(ctx, W, H, state);
else if (shot === "pit") drawPitScene(ctx, W, H, state);
else if (shot === "garage") drawGarageScene(ctx, W, H, state);
else if (shot === "cover") { stageCover(state); draw(); }
else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt); draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
