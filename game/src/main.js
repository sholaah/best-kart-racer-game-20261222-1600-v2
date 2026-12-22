// BECAK MIRING — game loop, input, items, pit swaps and screenshot scenes.
// You do not steer: your passenger leans, and the lean steers.
import { DRIVERS, PASSENGERS, ITEMS, TRACKS } from './data.js';
import { buildTrack, findSegment, SEG_LEN } from './track.js';
import { makeRacer, stepRacer, aiInput } from './physics.js';
import { renderRace, W, H } from './render-road.js';
import { drawHud } from './render-hud.js';
import { drawTitle, drawGrid, drawPit, drawFinish } from './scenes.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const state = {
  screen: 'title', // title | grid | race | pit | finish
  driverIdx: 0,
  passengerIdx: 1, // Dek Laras: light, nimble, tippy — the twist on show
  trackIdx: 0,
  trackDef: TRACKS[0],
  race: null,
  time: 0,
};
const keys = {};
addEventListener('keydown', (e) => { keys[e.code] = true; onKey(e.code); if (e.code.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', (e) => { keys[e.code] = false; });

function newRace() {
  const trackDef = TRACKS[state.trackIdx];
  const track = buildTrack(trackDef, state.trackIdx);
  const racers = [makeRacer(DRIVERS[state.driverIdx], PASSENGERS[state.passengerIdx], 5, true)];
  let slot = 0;
  for (let i = 0; i < DRIVERS.length; i++) {
    if (i === state.driverIdx) continue;
    racers.push(makeRacer(DRIVERS[i], PASSENGERS[(i * 2 + 3) % PASSENGERS.length], slot++, false));
  }
  racers[0].z = -5 * 420;
  return {
    track, trackDef, racers, time: 0, countdown: 3.2,
    banner: null, events: [], pitIdx: state.passengerIdx,
    feats: new Set(), driftCharge: 0, lastPos: 12,
  };
}

function banner(race, text, secs = 2.6) {
  race.banner = { text, until: state.time + secs };
}

function onKey(code) {
  if (state.screen === 'title') {
    if (code === 'ArrowLeft') state.passengerIdx = (state.passengerIdx + PASSENGERS.length - 1) % PASSENGERS.length;
    if (code === 'ArrowRight') state.passengerIdx = (state.passengerIdx + 1) % PASSENGERS.length;
    if (code === 'KeyA') state.driverIdx = (state.driverIdx + DRIVERS.length - 1) % DRIVERS.length;
    if (code === 'KeyD') state.driverIdx = (state.driverIdx + 1) % DRIVERS.length;
    if (code === 'KeyW') state.trackIdx = (state.trackIdx + 1) % TRACKS.length;
    if (code === 'KeyS') state.trackIdx = (state.trackIdx + TRACKS.length - 1) % TRACKS.length;
    state.trackDef = TRACKS[state.trackIdx];
    if (code === 'Enter') { state.race = newRace(); state.screen = 'grid'; }
  } else if (state.screen === 'pit') {
    const race = state.race;
    if (code === 'ArrowLeft') race.pitIdx = (race.pitIdx + PASSENGERS.length - 1) % PASSENGERS.length;
    if (code === 'ArrowRight') race.pitIdx = (race.pitIdx + 1) % PASSENGERS.length;
    if (code === 'Enter') {
      race.racers[0].passenger = PASSENGERS[race.pitIdx];
      banner(race, `PENUMPANG BARU: ${PASSENGERS[race.pitIdx].name} ${PASSENGERS[race.pitIdx].kg}kg`);
      state.screen = 'race';
    }
  } else if (state.screen === 'race') {
    if (code === 'Space') useItem();
    if (code === 'KeyP') tryPit();
    if (code === 'Escape') state.screen = 'title';
  } else if (state.screen === 'finish') {
    if (code === 'Enter') { state.race = newRace(); state.screen = 'grid'; }
    if (code === 'Escape') state.screen = 'title';
  }
}

function tryPit() {
  const race = state.race;
  const seg = findSegment(race.track, race.racers[0].z);
  if (seg.pit) {
    race.pitIdx = PASSENGERS.indexOf(race.racers[0].passenger);
    state.screen = 'pit';
  } else {
    banner(race, 'PIT DI TENGAH LINTASAN — CARI GARIS KUNING', 1.8);
  }
}

function useItem() {
  const race = state.race;
  const player = race.racers[0];
  const item = player.item;
  if (!item) return;
  player.item = null;
  if (item.kind === 'boost') { player.boost = 2.4; sfx.telolet(); banner(race, `${item.icon} ${item.name.toUpperCase()}!`); }
  if (item.kind === 'shield') { player.shield = 6; banner(race, `${item.icon} ${item.name.toUpperCase()} — KEAL`); }
  if (item.kind === 'trap') {
    const behind = race.racers.filter((r) => !r.isPlayer && r.progress < player.progress)
      .sort((a, b) => b.progress - a.progress)[0];
    if (behind) { behind.spin = 1.1; behind.speed *= 0.3; banner(race, `${item.icon} KENA ${behind.driver.name.toUpperCase()}!`); }
    sfx.thud();
  }
  if (item.kind === 'stun') {
    race.racers.forEach((r) => { if (!r.isPlayer && r.progress > player.progress) r.spin = Math.max(r.spin, 0.9); });
    sfx.gong();
    banner(race, '🔔 GONG! YANG DI DEPAN KAGET');
  }
  if (item.kind === 'shortcut') { player.z += race.track.length * 0.045; banner(race, '🎟️ SHORTCUT KERATON!'); }
  if (item.kind === 'repair') { player.tipWarn = 0; player.shield = Math.max(player.shield, 2); banner(race, '🧴 MINYAK URUT — STABIL LAGI'); }
  if (item.kind === 'vision') banner(race, '🔦 SHORTCUT DI TIKUNGAN BESAR — LEAN BERANI', 3);
}

function stepRace(dt) {
  const race = state.race;
  if (state.screen === 'grid') {
    const before = Math.ceil(race.countdown);
    race.countdown -= dt;
    if (Math.ceil(race.countdown) !== before && race.countdown > 0) sfx.count();
    if (race.countdown <= 0) { sfx.go(); state.screen = 'race'; banner(race, 'GAS! PENUMPANGMU YANG MENYETIR'); }
    return;
  }
  race.time += dt;
  const player = race.racers[0];
  const input = {
    lean: (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0),
    pedal: !!(keys.ArrowUp || keys.KeyW),
    brake: !!(keys.ArrowDown || keys.KeyS),
  };
  for (const r of race.racers) {
    const seg = findSegment(race.track, r.z);
    if (r.isPlayer) {
      stepRacer(r, input, seg, dt, race);
      // drift charge: hold a brave lean, release for boost
      if (r.drifting) race.driftCharge = Math.min(2.2, race.driftCharge + dt);
      else if (race.driftCharge > 0.7) { r.boost = race.driftCharge; race.driftCharge = 0; banner(race, '💨 BOOST DRIFT MIRING!', 1.4); }
      else race.driftCharge = Math.max(0, race.driftCharge - dt * 2);
      // item pickups
      for (const box of seg.items) {
        if (!box.taken && Math.abs(box.offset - r.x) < 0.34 && !r.item) {
          box.taken = true;
          r.item = ITEMS[Math.floor(Math.random() * ITEMS.length)];
          sfx.pickup();
          banner(race, `${r.item.icon} ${r.item.name}`, 1.6);
        }
      }
      const pos = 1 + race.racers.filter((o) => o.progress > r.progress).length;
      if (pos < race.lastPos && race.time > 4) banner(race, `NYALIP! POSISI ${pos}`, 1.4);
      race.lastPos = pos;
      if (r.lap === race.trackDef.laps && !race.finalLapShown) {
        race.finalLapShown = true;
        banner(race, '🏁 LAP TERAKHIR — GANTI PENUMPANG?', 3);
      }
    } else {
      const ahead = findSegment(race.track, r.z + 2400);
      const ai = aiInput(r, ahead, race);
      const before = r.speed;
      stepRacer(r, ai, seg, dt, race);
      r.speed = Math.min(r.speed * ai.rubber, before + 400);
      if (Math.random() < dt * 0.02 && r.progress > player.progress) r.spin = Math.max(r.spin, 0.7);
    }
  }
  // gentle becak-to-becak bumps: lean into a rival, both wobble
  for (const r of race.racers) {
    if (r.isPlayer) continue;
    const dz = Math.abs(r.progress - player.progress);
    if (dz < 500 && Math.abs(r.x - player.x) < 0.42) {
      player.x += (player.x < r.x ? -1 : 1) * dt * 1.4;
      r.x += (r.x < player.x ? -1 : 1) * dt * 1.4;
      player.speed *= 1 - dt * 0.25;
    }
  }
  for (const ev of race.events.splice(0)) {
    if (ev.type === 'tip' && ev.racer.isPlayer) { sfx.thud(); banner(race, '💥 TERGULING! PENUMPANG TERLALU BERANI', 2.2); }
    if (ev.type === 'finish' && ev.racer.isPlayer) state.screen = 'finish';
  }
  if (player.finished) state.screen = 'finish';
}

// ---- deterministic screenshot scenes (?shot=cover|grid|pit|garage) ----
function setupShot(name) {
  state.race = newRace();
  const race = state.race;
  const player = race.racers[0];
  if (name === 'garage') { state.screen = 'title'; return; }
  if (name === 'grid') { state.screen = 'grid'; race.countdown = 2.4; return; }
  if (name === 'pit') {
    state.screen = 'pit';
    race.pitIdx = 0; // Bu Painem + belanjaan, the tank
    player.passenger = PASSENGERS[1];
    race.time = 74;
    return;
  }
  // cover: mid-race on the big leaner, rivals ahead, items in view
  state.screen = 'race';
  race.time = 96.4;
  player.z = race.track.length * 0.345;
  player.lap = 3;
  player.speed = 11200;
  player.lean = 0.94;
  player.x = 0.18;
  player.item = ITEMS[0];
  player.progress = 2 * race.track.length + player.z;
  race.racers.forEach((r, i) => {
    if (r.isPlayer) return;
    const ahead = [1700, 3400, -1500, -2900, -4600, -6400, -8500, 6200, -11000, -14000, -18000][i - 1] || 30000;
    r.z = player.z + ahead;
    r.lap = 3;
    r.x = [-0.5, 0.42, -0.15, 0.6, -0.62, 0.3, -0.35, 0.1, -0.55, 0.5, 0][i - 1] || 0;
    r.speed = 10400;
    r.lean = [0.8, -0.7, 0.65, -0.85, 0.5, -0.4, 0.75, -0.6, 0.45, -0.5, 0.7][i - 1] || 0;
    r.progress = 2 * race.track.length + r.z;
  });
  banner(race, '🏁 LAP TERAKHIR — GANTI PENUMPANG?', 999);
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) setupShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  if (!shot && (state.screen === 'race' || state.screen === 'grid')) stepRace(dt);
  if (state.screen === 'title') drawTitle(ctx, state, state.time);
  else if (state.screen === 'grid') drawGrid(ctx, state.race, state.time);
  else if (state.screen === 'pit') drawPit(ctx, state.race, state.time);
  else if (state.screen === 'finish') drawFinish(ctx, state.race, state.time);
  else { renderRace(ctx, state.race, state.time); drawHud(ctx, state.race, state.time); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
