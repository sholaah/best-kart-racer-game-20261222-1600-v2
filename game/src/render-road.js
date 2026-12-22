// Pseudo-3D road renderer: segments projected from a chase camera, Jogja
// scenery on the verges, item boxes floating over the asphalt.
import { SEG_LEN } from './track.js';
import { drawBecak } from './render-becak.js';

export const W = 1280;
export const H = 720;
const ROAD_W = 2100;
const CAM_H = 1150;
const CAM_DEPTH = 0.84;
const DRAW = 90;

function project(p, camX, camY, camZ) {
  p.camera.x = (p.world.x || 0) - camX;
  p.camera.y = p.world.y - camY;
  p.camera.z = p.world.z - camZ;
  p.screen.scale = CAM_DEPTH / Math.max(1, p.camera.z);
  p.screen.x = Math.round(W / 2 + p.screen.scale * p.camera.x * W / 2);
  p.screen.y = Math.round(H / 2 - p.screen.scale * p.camera.y * H / 2);
  p.screen.w = Math.round(p.screen.scale * ROAD_W * W / 2);
}

function poly(ctx, x1, y1, x2, y2, x3, y3, x4, y4, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4);
  ctx.closePath(); ctx.fill();
}

export function drawSky(ctx, trackDef, curveShift, time) {
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  g.addColorStop(0, trackDef.sky[0]);
  g.addColorStop(1, trackDef.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // low sun + clouds drifting against the curve
  const sunX = W * 0.72 - curveShift * 60;
  const sg = ctx.createRadialGradient(sunX, 150, 10, sunX, 150, 190);
  sg.addColorStop(0, 'rgba(255,236,170,0.95)');
  sg.addColorStop(1, 'rgba(255,180,84,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, W, 420);
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(sunX, 150, 44, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 263 + time * 6) % (W + 300)) - 150 - curveShift * 30;
    const cy = 52 + (i % 3) * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74, 20, 0, 0, 7);
    ctx.ellipse(cx + 44, cy + 6, 52, 16, 0, 0, 7);
    ctx.fill();
  }
  drawLandmark(ctx, trackDef.landmark, W * 0.24 - curveShift * 90);
  // far rooftops silhouette
  ctx.fillStyle = 'rgba(24,16,48,0.55)';
  for (let i = 0; i < 16; i++) {
    const bx = i * 92 - (curveShift * 46 % 92);
    const bh = 54 + ((i * 37) % 60);
    ctx.fillRect(bx, H * 0.52 - bh, 84, bh);
    ctx.beginPath();
    ctx.moveTo(bx - 4, H * 0.52 - bh); ctx.lineTo(bx + 42, H * 0.52 - bh - 26); ctx.lineTo(bx + 88, H * 0.52 - bh);
    ctx.fill();
  }
}

function drawLandmark(ctx, kind, x) {
  ctx.save();
  ctx.translate(x, H * 0.52);
  ctx.fillStyle = 'rgba(20,14,44,0.8)';
  if (kind === 'tugu' || kind === 'lampion') {
    ctx.fillRect(-16, -190, 32, 190);
    ctx.beginPath(); ctx.moveTo(-30, -190); ctx.lineTo(0, -252); ctx.lineTo(30, -190); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -262, 12, 0, 7); ctx.fill();
  } else if (kind === 'merapi' || kind === 'ombak') {
    ctx.beginPath(); ctx.moveTo(-230, 0); ctx.lineTo(-40, -210); ctx.lineTo(30, -168); ctx.lineTo(210, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.moveTo(-66, -186); ctx.lineTo(-40, -210); ctx.lineTo(30, -168); ctx.lineTo(2, -160); ctx.fill();
  } else if (kind === 'beringin' || kind === 'kolam') {
    ctx.fillRect(-10, -120, 20, 120);
    ctx.beginPath(); ctx.ellipse(0, -168, 130, 74, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-84, -128, 74, 46, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(88, -130, 80, 50, 0, 0, 7); ctx.fill();
  } else {
    // joglo roof stack: pasar / kotagede / tamansari / imogiri
    for (let i = 0; i < 3; i++) {
      const w = 190 - i * 48;
      const y = -i * 52;
      ctx.beginPath();
      ctx.moveTo(-w, y); ctx.lineTo(-w * 0.42, y - 44); ctx.lineTo(w * 0.42, y - 44); ctx.lineTo(w, y);
      ctx.lineTo(w * 0.8, y + 14); ctx.lineTo(-w * 0.8, y + 14);
      ctx.fill();
    }
    ctx.fillRect(-120, 0, 240, 6);
  }
  ctx.restore();
}

function drawSprite(ctx, kind, x, y, s, time) {
  ctx.save();
  ctx.translate(x, y);
  if (kind === 'pohon') {
    ctx.fillStyle = '#4e342e';
    ctx.fillRect(-4 * s, -70 * s, 8 * s, 70 * s);
    ctx.fillStyle = '#2e7d32';
    ctx.beginPath(); ctx.arc(0, -104 * s, 46 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#43a047';
    ctx.beginPath(); ctx.arc(-30 * s, -78 * s, 32 * s, 0, 7); ctx.arc(32 * s, -80 * s, 34 * s, 0, 7); ctx.fill();
  } else if (kind === 'lampu') {
    ctx.fillStyle = '#263238';
    ctx.fillRect(-3 * s, -150 * s, 6 * s, 150 * s);
    const g = ctx.createRadialGradient(0, -158 * s, 2, 0, -158 * s, 44 * s);
    g.addColorStop(0, 'rgba(255,224,130,0.95)');
    g.addColorStop(1, 'rgba(255,224,130,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -158 * s, 44 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffe082';
    ctx.beginPath(); ctx.arc(0, -158 * s, 10 * s, 0, 7); ctx.fill();
  } else if (kind === 'angkringan' || kind === 'warung' || kind === 'gerobak') {
    // street stall: cart, striped tarp, warm lantern, tiny stools
    ctx.fillStyle = '#6d4c41';
    ctx.fillRect(-52 * s, -58 * s, 104 * s, 44 * s);
    ctx.fillStyle = '#3e2723';
    ctx.beginPath(); ctx.arc(-34 * s, -8 * s, 13 * s, 0, 7); ctx.arc(36 * s, -8 * s, 13 * s, 0, 7); ctx.fill();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#f5f0e1' : '#c62828';
      ctx.beginPath();
      ctx.moveTo((-64 + i * 22) * s, -118 * s);
      ctx.lineTo((-42 + i * 22) * s, -118 * s);
      ctx.lineTo((-36 + i * 22) * s, -84 * s);
      ctx.lineTo((-58 + i * 22) * s, -84 * s);
      ctx.fill();
    }
    ctx.fillStyle = '#ffb300';
    ctx.beginPath(); ctx.arc(0, -72 * s, 8 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(-70 * s, -22 * s, 20 * s, 8 * s);
    ctx.fillRect(52 * s, -22 * s, 20 * s, 8 * s);
  } else {
    // baliho: billboard with a becak glyph
    ctx.fillStyle = '#37474f';
    ctx.fillRect(-5 * s, -120 * s, 10 * s, 120 * s);
    ctx.fillStyle = '#fff8e1';
    ctx.fillRect(-72 * s, -196 * s, 144 * s, 82 * s);
    ctx.strokeStyle = '#c62828'; ctx.lineWidth = 5 * s;
    ctx.strokeRect(-72 * s, -196 * s, 144 * s, 82 * s);
    ctx.fillStyle = '#c62828';
    ctx.font = `bold ${30 * s}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('MIRING!', 0, -158 * s);
    ctx.font = `${17 * s}px system-ui, sans-serif`;
    ctx.fillStyle = '#37474f';
    ctx.fillText('penumpang menyetir', 0, -130 * s);
  }
  ctx.restore();
}

function drawItemBox(ctx, x, y, s, time, spin) {
  const bob = Math.sin(time * 4 + spin) * 8 * s;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(Math.sin(time * 2 + spin) * 0.18);
  const g = ctx.createLinearGradient(0, -34 * s, 0, 34 * s);
  g.addColorStop(0, '#ffe082');
  g.addColorStop(1, '#fb8c00');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(-30 * s, -30 * s, 60 * s, 60 * s, 12 * s); ctx.fill();
  ctx.strokeStyle = '#fff3e0'; ctx.lineWidth = 4 * s;
  ctx.stroke();
  ctx.fillStyle = '#4e2600';
  ctx.font = `bold ${38 * s}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('?', 0, 14 * s);
  ctx.restore();
}

export function renderRace(ctx, race, time) {
  const { track, trackDef, racers } = race;
  const player = racers[0];
  const baseSeg = track.segments[Math.floor(player.z / SEG_LEN) % track.total];
  const basePct = (player.z % SEG_LEN) / SEG_LEN;
  const playerY = baseSeg.p1.world.y + (baseSeg.p2.world.y - baseSeg.p1.world.y) * basePct;
  const maxY = H;
  let x = 0;
  let dx = -(baseSeg.curve * basePct);
  drawSky(ctx, trackDef, baseSeg.curve * 0.4 + player.lean, time);
  const drawn = [];
  let clipY = maxY;
  for (let n = 0; n < DRAW; n++) {
    const seg = track.segments[(baseSeg.index + n) % track.total];
    const looped = seg.index < baseSeg.index;
    const camZ = player.z - (looped ? track.length : 0);
    seg.fog = Math.pow(n / DRAW, 2) * 0.75;
    seg.clip = clipY;
    project(seg.p1, player.x * ROAD_W - x, playerY + CAM_H, camZ);
    project(seg.p2, player.x * ROAD_W - x - dx, playerY + CAM_H, camZ);
    x += dx;
    dx += seg.curve;
    if (seg.p1.camera.z <= CAM_DEPTH || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= clipY) continue;
    drawn.push(seg);
    clipY = seg.p1.screen.y;
  }
  // paint far to near
  for (let i = drawn.length - 1; i >= 0; i--) {
    const seg = drawn[i];
    const alt = seg.color;
    const p1 = seg.p1.screen;
    const p2 = seg.p2.screen;
    ctx.fillStyle = alt ? trackDef.ground : shade(trackDef.ground, 0.82);
    ctx.fillRect(0, p2.y, W, p1.y - p2.y);
    const r1 = p1.w / 5.2;
    const r2 = p2.w / 5.2;
    poly(ctx, p1.x - p1.w - r1, p1.y, p1.x - p1.w, p1.y, p2.x - p2.w, p2.y, p2.x - p2.w - r2, p2.y, alt ? '#d84315' : '#eceff1');
    poly(ctx, p1.x + p1.w, p1.y, p1.x + p1.w + r1, p1.y, p2.x + p2.w + r2, p2.y, p2.x + p2.w, p2.y, alt ? '#eceff1' : '#d84315');
    poly(ctx, p1.x - p1.w, p1.y, p1.x + p1.w, p1.y, p2.x + p2.w, p2.y, p2.x - p2.w, p2.y, seg.pit ? '#5d6d7e' : alt ? '#455a64' : '#3d5059');
    if (seg.pit) {
      ctx.fillStyle = 'rgba(255,213,79,0.9)';
      ctx.fillRect(p1.x + p1.w * 0.86, p2.y, Math.max(2, p1.w * 0.05), p1.y - p2.y);
    }
    if (alt) {
      const lw = Math.max(1, p1.w * 0.018);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(p1.x - lw / 2, p2.y, lw, p1.y - p2.y);
      ctx.fillRect(p1.x - p1.w * 0.52, p2.y, lw, p1.y - p2.y);
      ctx.fillRect(p1.x + p1.w * 0.52, p2.y, lw, p1.y - p2.y);
    }
    if (seg.index === 0) {
      // chequered finish line you can cross first
      for (let k = 0; k < 10; k++) {
        ctx.fillStyle = k % 2 ? '#111' : '#fff';
        const fx = p1.x - p1.w + (2 * p1.w * k) / 10;
        ctx.fillRect(fx, p2.y, (2 * p1.w) / 10, Math.max(2, p1.y - p2.y));
      }
    }
    if (seg.fog > 0.02) {
      ctx.fillStyle = `rgba(255,183,140,${seg.fog * 0.55})`;
      ctx.fillRect(0, p2.y, W, p1.y - p2.y);
    }
  }
  // sprites, items and rival becaks, far to near
  for (let i = drawn.length - 1; i >= 0; i--) {
    const seg = drawn[i];
    const scale = seg.p1.screen.scale;
    for (const spr of seg.sprites) {
      const sx = seg.p1.screen.x + scale * spr.offset * ROAD_W * W / 2;
      const sy = seg.p1.screen.y;
      const ss = (seg.p1.screen.w / 620) * spr.scale;
      if (ss > 0.04) drawSprite(ctx, spr.kind, sx, sy, ss, time);
    }
    for (const item of seg.items) {
      if (item.taken) continue;
      const sx = seg.p1.screen.x + scale * item.offset * ROAD_W * W / 2;
      const ss = seg.p1.screen.w / 560;
      if (ss > 0.05) drawItemBox(ctx, sx, seg.p1.screen.y - 60 * ss, ss, time, item.spin);
    }
    for (const r of racers) {
      if (r.isPlayer) continue;
      const rSeg = Math.floor(((r.z % track.length) + track.length) % track.length / SEG_LEN);
      if (rSeg !== seg.index) continue;
      const pct = ((r.z % SEG_LEN) + SEG_LEN) % SEG_LEN / SEG_LEN;
      const rx = seg.p1.screen.x + (seg.p2.screen.x - seg.p1.screen.x) * pct + scale * r.x * ROAD_W * W / 2;
      const ry = seg.p1.screen.y + (seg.p2.screen.y - seg.p1.screen.y) * pct;
      const rs = seg.p1.screen.w / 520;
      if (rs > 0.05) drawBecak(ctx, rx, ry, rs, r, time, { nameTag: rs > 0.4 });
    }
  }
  // hero becak: huge in the foreground, passenger hanging out
  const bounce = Math.sin(time * 11) * 3 * (player.speed / 12000);
  const heroX = W / 2 + player.lean * 46;
  drawBecak(ctx, heroX, H - 52 + bounce, 1.42, player, time, {});
  if (Math.abs(player.lean) > 0.55 && player.speed > 3000) {
    // speed arcs off the lifted wheel
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(heroX - player.lean * 150, H - 130, 60 + i * 34, player.lean > 0 ? 2.6 : -0.6, player.lean > 0 ? 3.6 : 0.5);
      ctx.stroke();
    }
  }
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * f);
  const g = Math.round(((n >> 8) & 255) * f);
  const b = Math.round((n & 255) * f);
  return `rgb(${r},${g},${b})`;
}
