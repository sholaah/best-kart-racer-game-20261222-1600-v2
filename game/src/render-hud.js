// HUD: lap counter, position, lean gauge, item hotbar, minimap with
// legend, event banner and the footer strip of honest content counts.
import { COUNTS } from './data.js';
import { W, H } from './render-road.js';

function panel(ctx, x, y, w, h, alpha = 0.68) {
  ctx.fillStyle = `rgba(12,10,32,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

export function drawHud(ctx, race, time) {
  const player = race.racers[0];
  const pos = 1 + race.racers.filter((r) => r.progress > player.progress).length;
  // position + lap, huge top-left
  panel(ctx, 22, 20, 252, 108);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd54f';
  ctx.font = 'bold 58px system-ui, sans-serif';
  ctx.fillText(`${pos}`, 40, 82);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(`/ ${race.racers.length}`, 96, 82);
  ctx.font = 'bold 27px system-ui, sans-serif';
  ctx.fillText(`LAP ${Math.min(player.lap, race.trackDef.laps)}/${race.trackDef.laps}`, 40, 118);
  // track name + timer top-center
  panel(ctx, W / 2 - 210, 20, 420, 64);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 27px system-ui, sans-serif';
  ctx.fillText(race.trackDef.name.toUpperCase(), W / 2, 52);
  ctx.fillStyle = '#b3e5fc';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(formatTime(race.time), W / 2, 76);
  // speed + lean gauge bottom-right
  panel(ctx, W - 292, H - 168, 270, 96);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillText(`${Math.round(player.speed / 110)}`, W - 108, H - 104);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('km/j', W - 44, H - 104);
  // lean gauge: passenger weight made visible
  const gx = W - 268;
  const gy = H - 88;
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.beginPath(); ctx.roundRect(gx, gy, 220, 14, 7); ctx.fill();
  ctx.fillStyle = player.tipWarn > 0.4 ? '#ef5350' : '#ffd54f';
  const lw = player.lean * 110;
  ctx.beginPath(); ctx.roundRect(lw < 0 ? gx + 110 + lw : gx + 110, gy, Math.abs(lw), 14, 7); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`LEAN ${player.passenger.kg}kg`, gx + 110, gy + 34);
  // item hotbar bottom-left: held item big, next slots dim
  panel(ctx, 22, H - 168, 300, 96);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#b3e5fc';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('ITEM [SPACE]', 40, H - 140);
  if (player.item) {
    ctx.font = '46px system-ui, sans-serif';
    ctx.fillText(player.item.icon, 40, H - 92);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 21px system-ui, sans-serif';
    ctx.fillText(player.item.name, 104, H - 104);
    ctx.fillStyle = '#cfd8dc';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText(player.item.text, 104, H - 82);
  } else {
    ctx.fillStyle = '#90a4ae';
    ctx.font = 'bold 21px system-ui, sans-serif';
    ctx.fillText('ambil kotak ? di jalan', 40, H - 98);
  }
  drawMinimap(ctx, race);
  if (race.banner && race.banner.until > time) drawBanner(ctx, race.banner.text);
  if (player.tipWarn > 0.35) {
    ctx.fillStyle = `rgba(239,83,80,${0.55 + Math.sin(time * 14) * 0.3})`;
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ HAMPIR TERGULING — LURUSKAN LEAN!', W / 2, 150);
  }
  drawFooter(ctx);
}

function drawMinimap(ctx, race) {
  const x = W - 196;
  const y = 20;
  panel(ctx, x, y, 174, 196);
  ctx.fillStyle = '#b3e5fc';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('PETA LINTASAN', x + 14, y + 26);
  // loop outline from segment curves
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  const pts = loopPoints(race.track);
  pts.forEach(([px, py], i) => {
    const sx = x + 87 + px * 62;
    const sy = y + 104 + py * 58;
    if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  });
  ctx.closePath(); ctx.stroke();
  for (const r of race.racers) {
    const t = ((r.z / race.track.length) % 1 + 1) % 1;
    const [px, py] = pts[Math.floor(t * pts.length) % pts.length];
    ctx.fillStyle = r.isPlayer ? '#ffd54f' : r.driver.color;
    ctx.beginPath();
    ctx.arc(x + 87 + px * 62, y + 104 + py * 58, r.isPlayer ? 7 : 4.5, 0, 7);
    ctx.fill();
    if (r.isPlayer) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }
  }
  ctx.fillStyle = '#cfd8dc';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('● kamu   🏁 finish   🔧 pit ganti', x + 14, y + 184);
}

let cachedLoop = null;
function loopPoints(track) {
  if (cachedLoop && cachedLoop.track === track) return cachedLoop.pts;
  // stylised loop: radius wobbles with the real curve at that point of lap
  const pts = [];
  for (let i = 0; i < 72; i++) {
    const seg = track.segments[Math.floor((i / 72) * track.total)];
    const a = (i / 72) * Math.PI * 2 - Math.PI / 2;
    const r = 0.42 + Math.min(0.14, Math.abs(seg.curve) * 0.028);
    pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.92]);
  }
  cachedLoop = { track, pts };
  return pts;
}

export function drawBanner(ctx, text) {
  ctx.save();
  ctx.translate(W / 2, 128);
  ctx.rotate(-0.015);
  ctx.font = 'bold 40px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 64;
  ctx.fillStyle = '#c62828';
  ctx.beginPath(); ctx.roundRect(-w / 2, -34, w, 62, 12); ctx.fill();
  ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.fillText(text, 0, 12);
  ctx.restore();
}

export function drawFooter(ctx) {
  ctx.fillStyle = 'rgba(10,8,28,0.88)';
  ctx.fillRect(0, H - 44, W, 44);
  ctx.fillStyle = '#ffd54f';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `${COUNTS.combos} KOMBINASI HANDLING  ·  ${COUNTS.drivers} TUKANG BECAK  ·  ${COUNTS.passengers} PENUMPANG  ·  ${COUNTS.items} ITEM  ·  ${COUNTS.tracks} LINTASAN JOGJA  ·  ${COUNTS.feats} FEATS`,
    W / 2, H - 15,
  );
}

export function formatTime(t) {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  const cs = Math.floor((t % 1) * 100);
  return `${m}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}
