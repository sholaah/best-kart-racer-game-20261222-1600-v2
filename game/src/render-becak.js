// Procedural becak: canopy, bench, a driver pedalling behind, and the
// passenger hanging out of the side — the lean you can read in one second.
// One front wheel lifts when the lean gets brave.
const SKIN = ['#8d5524', '#a9713f', '#c68642', '#e0ac69'];
const SHIRTS = ['#e63946', '#f4a261', '#2a9d8f', '#e9c46a', '#9b5de5', '#00bbf9', '#f15bb5', '#43aa8b'];

function wheel(ctx, x, y, r, spin) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#1a1a22';
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.fillStyle = '#cfd8dc';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, 7); ctx.fill();
  ctx.strokeStyle = '#546e7a'; ctx.lineWidth = Math.max(1, r * 0.09);
  for (let i = 0; i < 6; i++) {
    const a = spin + (i * Math.PI) / 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); ctx.stroke();
  }
  ctx.fillStyle = '#37474f';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, 7); ctx.fill();
  ctx.restore();
}

function person(ctx, x, y, s, shirt, skin, leanOut, kind, time) {
  // torso tilts out of the bench; arms grip the rail; head leads the lean
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(leanOut * 0.55);
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.ellipse(0, -34 * s, 20 * s, 30 * s, 0, 0, 7);
  ctx.fill();
  // head + hair / kerudung / peci by kind
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(leanOut * 16 * s, -76 * s, 15 * s, 0, 7); ctx.fill();
  if (kind === 'ibu' || kind === 'mbak') {
    ctx.fillStyle = shirt;
    ctx.beginPath(); ctx.arc(leanOut * 16 * s, -80 * s, 17 * s, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.fillRect(leanOut * 16 * s - 17 * s, -80 * s, 34 * s, 16 * s);
  } else if (kind === 'bapak' || kind === 'simbah') {
    ctx.fillStyle = '#212121';
    ctx.fillRect(leanOut * 16 * s - 14 * s, -94 * s, 28 * s, 11 * s);
  } else {
    ctx.fillStyle = '#263238';
    ctx.beginPath(); ctx.arc(leanOut * 16 * s, -82 * s, 15 * s, Math.PI, 0); ctx.fill();
  }
  // face: eyes wide when leaning hard
  ctx.fillStyle = '#212121';
  const ex = leanOut * 16 * s;
  ctx.beginPath(); ctx.arc(ex - 5 * s, -76 * s, 2.2 * s, 0, 7); ctx.arc(ex + 6 * s, -76 * s, 2.2 * s, 0, 7); ctx.fill();
  ctx.strokeStyle = '#212121'; ctx.lineWidth = 2 * s;
  ctx.beginPath();
  if (Math.abs(leanOut) > 0.6) ctx.arc(ex + 1 * s, -66 * s, 4.5 * s, 0, 7);
  else ctx.arc(ex + 1 * s, -70 * s, 6 * s, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // arm reaching out into the lean, other gripping the rail
  ctx.strokeStyle = skin; ctx.lineWidth = 9 * s; ctx.lineCap = 'round';
  const wave = Math.sin(time * 6) * 6 * s;
  ctx.beginPath();
  ctx.moveTo(leanOut * 14 * s, -52 * s);
  ctx.lineTo(leanOut * 58 * s, -78 * s + wave);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-leanOut * 10 * s, -50 * s);
  ctx.lineTo(-leanOut * 30 * s, -18 * s);
  ctx.stroke();
  ctx.restore();
}

export function drawBecak(ctx, x, y, s, racer, time, opts = {}) {
  const lean = racer.lean || 0;
  const d = racer.driver;
  const p = racer.passenger;
  const idx = Math.abs(d.name.length * 7 + p.name.length) % 4;
  ctx.save();
  ctx.translate(x, y);
  // shadow squashes toward the loaded wheel
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(lean * 30 * s, 6 * s, 105 * s, 16 * s, 0, 0, 7);
  ctx.fill();
  ctx.rotate(lean * 0.16); // whole becak rolls with the passenger
  const spin = time * (4 + (racer.speed || 0) / 900);
  const lift = Math.max(0, Math.abs(lean) - 0.45) * 46 * s;
  // rear wheel + two front wheels; the unloaded one leaves the ground
  wheel(ctx, -6 * s, -30 * s, 30 * s, spin);
  wheel(ctx, -72 * s, -26 * s - (lean > 0 ? lift : 0), 27 * s, spin);
  wheel(ctx, 72 * s, -26 * s - (lean < 0 ? lift : 0), 27 * s, spin);
  // frame + bench tub, painted in driver colours with batik stripe
  ctx.fillStyle = d.color;
  ctx.beginPath();
  ctx.moveTo(-88 * s, -34 * s);
  ctx.lineTo(-78 * s, -92 * s);
  ctx.quadraticCurveTo(0, -108 * s, 78 * s, -92 * s);
  ctx.lineTo(88 * s, -34 * s);
  ctx.quadraticCurveTo(0, -16 * s, -88 * s, -34 * s);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.arc(i * 22 * s, -52 * s, 5 * s, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(-70 * s, -96 * s, 140 * s, 12 * s); // bench cushion
  // passenger cargo tells the weight story at a glance
  if (p.kg > 100) {
    ctx.fillStyle = '#8bc34a';
    ctx.beginPath(); ctx.ellipse(-52 * s, -104 * s, 24 * s, 17 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f9a825';
    ctx.beginPath(); ctx.ellipse(54 * s, -102 * s, 20 * s, 15 * s, 0, 0, 7); ctx.fill();
  }
  // canopy on two poles, scalloped edge
  ctx.strokeStyle = '#37474f'; ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.moveTo(-76 * s, -92 * s); ctx.lineTo(-70 * s, -168 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(76 * s, -92 * s); ctx.lineTo(70 * s, -168 * s); ctx.stroke();
  ctx.fillStyle = d.canopy;
  ctx.beginPath();
  ctx.moveTo(-92 * s, -162 * s);
  ctx.quadraticCurveTo(0, -208 * s, 92 * s, -162 * s);
  for (let i = 6; i >= -6; i--) ctx.arc(i * 14 * s, -160 * s, 7 * s, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = d.color;
  ctx.font = `bold ${17 * s}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(d.name.toUpperCase(), 0, -172 * s);
  // the passenger, hanging out — this is the steering wheel, biggest figure
  person(ctx, lean * 52 * s, -84 * s, s * (1.05 + p.kg / 380), SHIRTS[idx * 2 % SHIRTS.length], SKIN[idx], lean, p.kind, time);
  // driver behind the canopy, pedalling, hat on
  const pedal = Math.sin(time * 9) * 10 * s;
  ctx.strokeStyle = '#37474f'; ctx.lineWidth = 8 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -128 * s); ctx.lineTo(-16 * s, -66 * s + pedal); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -128 * s); ctx.lineTo(16 * s, -66 * s - pedal); ctx.stroke();
  person(ctx, 0, -128 * s, s * 0.72, '#eceff1', SKIN[(idx + 1) % 4], lean * 0.35, 'mas', time);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.ellipse(lean * 6 * s, -196 * s, 30 * s, 7 * s, lean * 0.1, 0, 7); ctx.fill();
  if (opts.nameTag) {
    ctx.font = `bold ${15 * s}px system-ui, sans-serif`;
    const label = `${d.name} · ${p.name.split(' ')[0]} ${p.kg}kg`;
    const w = ctx.measureText(label).width + 18 * s;
    ctx.fillStyle = 'rgba(10,10,24,0.72)';
    ctx.beginPath(); ctx.roundRect(-w / 2, -300 * s, w, 24 * s, 8 * s); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(label, 0, -283 * s);
  }
  if (racer.shield > 0) {
    ctx.strokeStyle = 'rgba(120,220,255,0.85)'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.ellipse(0, -130 * s, 118 * s, 140 * s, 0, 0, 7); ctx.stroke();
  }
  ctx.restore();
}
