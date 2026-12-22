// Drawing a becak from behind-side: canopy, passenger seat in front,
// driver pedaling behind. The passenger hangs OUT on lean; past ~0.5 lean
// the inside wheel lifts off the road — the whole game in one silhouette.

function wheel(ctx, x, y, r, lifted) {
  ctx.save();
  ctx.strokeStyle = "#22252d"; ctx.lineWidth = r * 0.22;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#c8ccd4"; ctx.lineWidth = Math.max(1, r * 0.07);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + (lifted ? 0.7 : 0.2);
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92); ctx.stroke();
  }
  ctx.fillStyle = "#e63946";
  ctx.beginPath(); ctx.arc(x, y, r * 0.18, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function person(ctx, x, y, s, shirt, skin, hang) {
  // Torso leaning by `hang` (-1..1), head, one arm gripping, one arm out.
  ctx.save(); ctx.translate(x, y); ctx.rotate(hang * 0.55);
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.moveTo(-0.16 * s, 0); ctx.lineTo(0.16 * s, 0);
  ctx.lineTo(0.11 * s, -0.52 * s); ctx.lineTo(-0.11 * s, -0.52 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(0, -0.68 * s, 0.17 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2b2b2b"; // hair cap
  ctx.beginPath(); ctx.arc(0, -0.73 * s, 0.17 * s, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = skin; ctx.lineWidth = 0.09 * s; ctx.lineCap = "round";
  const dir = hang >= 0 ? 1 : -1;
  ctx.beginPath(); ctx.moveTo(0.1 * s * dir, -0.45 * s);
  ctx.lineTo(0.55 * s * dir, -0.25 * s); ctx.stroke();           // arm flung out
  ctx.beginPath(); ctx.moveTo(-0.1 * s * dir, -0.45 * s);
  ctx.lineTo(-0.2 * s * dir, -0.05 * s); ctx.stroke();           // arm gripping seat
  ctx.restore();
}

export function drawBecak(ctx, x, y, scale, opts) {
  const { color, lean = 0, spin = 0, hero = false, passengerKg = 60 } = opts;
  const s = scale;
  const tilt = spin > 0 ? Math.sin(spin * 18) * 0.5 : lean * 0.38;
  const lift = Math.max(0, Math.abs(lean) - 0.42) * 0.55 * s; // inside wheel airborne
  ctx.save(); ctx.translate(x, y);

  // Shadow stays on the road while the body tilts.
  ctx.fillStyle = "rgba(0,0,0,0.32)";
  ctx.beginPath(); ctx.ellipse(0, 0.04 * s, 0.95 * s, 0.14 * s, 0, 0, Math.PI * 2); ctx.fill();

  ctx.rotate(tilt);
  const wob = hero ? Math.sin(performance.now() / 90) * 0.012 * s : 0;

  // Wheels: two front (passenger bench), one rear (driver). Inside front lifts.
  const liftSide = lean > 0 ? -1 : 1;
  wheel(ctx, -0.72 * s, -0.22 * s - (liftSide < 0 ? lift : 0), 0.23 * s, liftSide < 0 && lift > 2);
  wheel(ctx, 0.72 * s, -0.22 * s - (liftSide > 0 ? lift : 0), 0.23 * s, liftSide > 0 && lift > 2);
  wheel(ctx, 0, -0.16 * s, 0.19 * s, false);

  // Frame + footrest
  ctx.strokeStyle = "#333842"; ctx.lineWidth = 0.05 * s;
  ctx.beginPath(); ctx.moveTo(-0.72 * s, -0.22 * s); ctx.lineTo(0, -0.62 * s);
  ctx.lineTo(0.72 * s, -0.22 * s); ctx.stroke();

  // Passenger bench (front, big)
  ctx.fillStyle = color;
  roundRect(ctx, -0.78 * s, -0.78 * s + wob, 1.56 * s, 0.34 * s, 0.09 * s); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  roundRect(ctx, -0.78 * s, -0.78 * s + wob, 1.56 * s, 0.1 * s, 0.05 * s); ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = `900 ${0.17 * s}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  if (s > 60) ctx.fillText("BECAK MIRING", 0, -0.52 * s + wob);

  // Passenger: size by kg, hangs out hard on lean — the steering, visible.
  const pScale = s * (0.72 + passengerKg / 260);
  person(ctx, lean * 0.62 * s, -0.72 * s + wob, pScale, "#ffd166", "#c68642", lean);

  // Canopy over the bench, flapping edge
  ctx.fillStyle = shade(color, -28);
  ctx.beginPath();
  ctx.moveTo(-0.95 * s, -1.28 * s + wob);
  ctx.quadraticCurveTo(0, -1.78 * s + wob, 0.95 * s, -1.28 * s + wob);
  ctx.quadraticCurveTo(0.5 * s, -1.42 * s + wob, 0, -1.34 * s + wob);
  ctx.quadraticCurveTo(-0.5 * s, -1.42 * s + wob, -0.95 * s, -1.28 * s + wob);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#333842"; ctx.lineWidth = 0.035 * s;
  ctx.beginPath(); ctx.moveTo(-0.8 * s, -1.3 * s); ctx.lineTo(-0.72 * s, -0.75 * s);
  ctx.moveTo(0.8 * s, -1.3 * s); ctx.lineTo(0.72 * s, -0.75 * s); ctx.stroke();

  // Driver behind, pedaling, counter-leaning a little
  person(ctx, -lean * 0.14 * s, -0.34 * s, s * 0.62, "#4361ee", "#8d5524", -lean * 0.35);
  ctx.strokeStyle = "#333842"; ctx.lineWidth = 0.04 * s;
  ctx.beginPath(); ctx.moveTo(-0.3 * s, -0.62 * s); ctx.lineTo(0.3 * s, -0.62 * s); ctx.stroke(); // handlebar

  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}
