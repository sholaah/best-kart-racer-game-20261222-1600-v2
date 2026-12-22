// Screens around the race: title/garage where you pick who steers you,
// the start grid, the pit lane passenger swap, and the finish podium.
import { DRIVERS, PASSENGERS, COUNTS } from './data.js';
import { drawBecak } from './render-becak.js';
import { drawSky, W, H } from './render-road.js';
import { drawFooter, formatTime } from './render-hud.js';
import { handlingFor } from './physics.js';

export function drawTitle(ctx, state, time) {
  drawSky(ctx, state.trackDef, 0, time);
  ctx.fillStyle = 'rgba(10,8,32,0.35)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd54f';
  ctx.font = 'bold 96px system-ui, sans-serif';
  ctx.fillText('BECAK MIRING', W / 2, 128);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText('Kamu tidak menyetir — penumpangmu yang menyetir.', W / 2, 178);
  // hero leaning hard, passenger hanging out, one wheel in the air
  const hero = { driver: DRIVERS[state.driverIdx], passenger: PASSENGERS[state.passengerIdx], lean: 0.92, speed: 9000, shield: 0 };
  drawBecak(ctx, W / 2 - 250, 640, 1.55, hero, time, {});
  // pickers: driver and passenger cards with handling bars
  drawPicker(ctx, 700, 226, 'TUKANG BECAK  [A/D]', DRIVERS[state.driverIdx].name,
    `kaki ${DRIVERS[state.driverIdx].legs} · nyali ${DRIVERS[state.driverIdx].nerve} · ${DRIVERS[state.driverIdx].home}`);
  const p = PASSENGERS[state.passengerIdx];
  const h = handlingFor(DRIVERS[state.driverIdx], p);
  drawPicker(ctx, 700, 352, 'PENUMPANG = KEMUDI  [◀ ▶]', `${p.name} — ${p.kg} kg`, p.note);
  bar(ctx, 724, 478, 'LEAN CEPAT', (h.leanRate - 0.8) / 1.8);
  bar(ctx, 724, 512, 'STABIL', (h.tipLimit - 0.6) / 0.6);
  bar(ctx, 724, 546, 'KECEPATAN', (h.topSpeed - 10000) / 6000);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`Lintasan: ${state.trackDef.name} [W/S] · ENTER = BALAPAN`, W / 2 + 170, 632);
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillStyle = '#cfd8dc';
  ctx.fillText('◀ ▶ miring = menyetir · ▲ kayuh · ▼ rem · SPACE item · P pit', W / 2 + 170, 664);
  drawFooter(ctx);
}

function drawPicker(ctx, x, y, label, value, sub) {
  ctx.fillStyle = 'rgba(12,10,32,0.78)';
  ctx.beginPath(); ctx.roundRect(x, y, 500, 104, 16); ctx.fill();
  ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#b3e5fc';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(label, x + 24, y + 32);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(value, x + 24, y + 68);
  ctx.fillStyle = '#cfd8dc';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(sub, x + 24, y + 94);
}

function bar(ctx, x, y, label, frac) {
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(label, x, y + 5);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.roundRect(x + 150, y - 9, 300, 16, 8); ctx.fill();
  ctx.fillStyle = '#ffd54f';
  ctx.beginPath(); ctx.roundRect(x + 150, y - 9, 300 * Math.max(0.04, Math.min(1, frac)), 16, 8); ctx.fill();
}

export function drawGrid(ctx, race, time) {
  drawSky(ctx, race.trackDef, 0, time);
  // asphalt apron with painted grid slots
  ctx.fillStyle = '#37474f';
  ctx.fillRect(0, 400, W, H - 400);
  ctx.fillStyle = '#455a64';
  ctx.fillRect(0, 400, W, 26);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#111' : '#fff';
    ctx.fillRect(i * 220, 426, 110, 16);
    ctx.fillStyle = i % 2 ? '#fff' : '#111';
    ctx.fillRect(i * 220 + 110, 426, 110, 16);
  }
  // twelve becaks on the grid, hero front and centre
  const order = [...race.racers].sort((a, b) => a.z - b.z);
  order.forEach((r, i) => {
    const row = Math.floor(i / 4);
    const col = i % 4;
    const x = 190 + col * 300 + (row % 2) * 60;
    const y = 560 + row * 66;
    const s = 0.52 + row * 0.14;
    drawBecak(ctx, x, y, s, { ...r, lean: Math.sin(time * 2 + i) * 0.14 }, time, { nameTag: row === 2 });
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd54f';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(race.countdown > 0 ? `${Math.ceil(race.countdown)}` : 'GAS!', W / 2, 150);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`${race.trackDef.name} — ${race.trackDef.laps} lap · ${COUNTS.combos} kombinasi handling di grid ini`, W / 2, 196);
  ctx.font = '21px system-ui, sans-serif';
  ctx.fillStyle = '#cfd8dc';
  ctx.fillText('Penumpangmu yang menyetir: miringkan badan di tikungan, jangan sampai terguling.', W / 2, 232);
  drawFooter(ctx);
}

export function drawPit(ctx, race, time) {
  drawSky(ctx, race.trackDef, 0.4, time);
  ctx.fillStyle = '#4e342e';
  ctx.fillRect(0, 470, W, H - 470);
  ctx.fillStyle = '#ffd54f';
  ctx.fillRect(0, 470, W, 10);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillText('PIT — GANTI PENUMPANG, GANTI HANDLING', W / 2, 110);
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillStyle = '#cfd8dc';
  ctx.fillText('◀ ▶ pilih penumpang baru · ENTER gas lagi · tiap kg mengubah lean, grip, dan batas terguling', W / 2, 152);
  const player = race.racers[0];
  drawBecak(ctx, 300, 660, 1.15, { ...player, lean: 0.25 }, time, { nameTag: true });
  // queue of waiting passengers as cards
  for (let k = -2; k <= 2; k++) {
    const idx = (race.pitIdx + k + PASSENGERS.length) % PASSENGERS.length;
    const p = PASSENGERS[idx];
    const x = 760 + k * 150;
    const sel = k === 0;
    ctx.fillStyle = sel ? 'rgba(255,213,79,0.95)' : 'rgba(12,10,32,0.78)';
    ctx.beginPath(); ctx.roundRect(x - 68, 300, 136, 210, 16); ctx.fill();
    ctx.fillStyle = sel ? '#263238' : '#fff';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText(`${p.kg}`, x, 372);
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('kg', x, 396);
    ctx.font = 'bold 15px system-ui, sans-serif';
    wrapName(ctx, p.name, x, 428, 124);
    const h = handlingFor(player.driver, p);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(`lean ${h.leanRate.toFixed(1)} · stabil ${h.tipLimit.toFixed(2)}`, x, 492);
  }
  drawFooter(ctx);
}

function wrapName(ctx, name, x, y, maxW) {
  const words = name.split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) {
      ctx.fillText(line.trim(), x, yy);
      yy += 19;
      line = '';
    }
    line += w + ' ';
  }
  ctx.fillText(line.trim(), x, yy);
}

export function drawFinish(ctx, race, time) {
  drawSky(ctx, race.trackDef, 0, time);
  ctx.fillStyle = 'rgba(10,8,32,0.45)';
  ctx.fillRect(0, 0, W, H);
  const sorted = [...race.racers].sort((a, b) => b.progress - a.progress);
  const pos = sorted.indexOf(race.racers[0]) + 1;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd54f';
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText(pos === 1 ? '🏆 JUARA BECAK MIRING!' : `FINISH POSISI ${pos}`, W / 2, 130);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText(`${race.trackDef.name} · waktu ${formatTime(race.time)} · penumpang terakhir ${race.racers[0].passenger.name}`, W / 2, 178);
  sorted.slice(0, 5).forEach((r, i) => {
    const x = W / 2 + (i - 2) * 240;
    const y = 600 - (i === 0 ? 70 : Math.abs(i - 2) * 18);
    drawBecak(ctx, x, y, 0.78, { ...r, lean: Math.sin(time * 3 + i) * 0.5 }, time, { nameTag: true });
    ctx.fillStyle = '#ffd54f';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText(`${i + 1}`, x, y - 300);
  });
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('ENTER balapan lagi · ESC menu', W / 2, 676);
  drawFooter(ctx);
}
