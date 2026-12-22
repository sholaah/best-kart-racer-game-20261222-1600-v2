// Lean physics: the passenger IS the steering. Lean builds sideways force,
// too much lean past the passenger's tip limit rolls the becak exactly once.

export function makeRacer(driver, passenger, handling, lane) {
  return {
    driver, passenger, handling, lane,
    dist: 0, speed: 0, x: lane, lean: 0, leanVel: 0,
    spin: 0, boost: 0, shield: 0, finished: false, lap: 1,
  };
}

export function stepRacer(r, input, curve, dt) {
  if (r.spin > 0) {
    r.spin -= dt;
    r.speed = Math.max(0, r.speed - 60 * dt);
    r.lean *= Math.pow(0.02, dt);
    r.dist += r.speed * dt;
    return "spinning";
  }
  // Passenger throws their body: lean chases the input at the handling rate.
  const target = input.lean * 1.15;
  r.leanVel += (target - r.lean) * r.handling.leanRate * 6 * dt;
  r.leanVel *= Math.pow(0.001, dt);
  r.lean += r.leanVel * dt;

  // Tipping: lean beyond the passenger's limit at speed rolls you once.
  if (Math.abs(r.lean) > r.handling.tipLimit && r.speed > 55 && r.shield <= 0) {
    r.spin = 1.1;
    r.lean = Math.sign(r.lean) * 0.4;
    return "tipped";
  }

  const throttle = input.throttle ? 1 : 0.25;
  const top = 118 * r.handling.topSpeed * (r.boost > 0 ? 1.45 : 1);
  r.speed += (top * throttle - r.speed) * Math.min(1, r.handling.accel * dt * 0.9);
  if (input.brake) r.speed = Math.max(0, r.speed - 90 * dt);
  r.boost = Math.max(0, r.boost - dt);
  r.shield = Math.max(0, r.shield - dt);

  // Lean steers; road curve pushes you out, drift when lean fights the curve.
  r.x += (r.lean * 2.6 - curve * r.speed * 0.011) * dt;
  r.x = Math.max(-1.6, Math.min(1.6, r.x));
  if (Math.abs(r.x) > 1.05) r.speed -= 26 * dt; // grass / trotoar drag
  r.dist += r.speed * dt;
  return Math.abs(r.lean) > 0.45 && Math.abs(curve) > 0.4 ? "drift" : "roll";
}

export function applyItem(r, item, rivals) {
  switch (item.effect) {
    case "boost": r.boost = Math.max(r.boost, 1.6); return "BOOST!";
    case "boost2": r.boost = Math.max(r.boost, 2.8); return "BOOST PANJANG!";
    case "shield": r.shield = 6; return "PERISAI!";
    case "grip": r.handling = { ...r.handling, tipLimit: r.handling.tipLimit + 0.25 }; return "ANTI GULING!";
    case "pedal": r.boost = Math.max(r.boost, 2.2); return "KAKI RINGAN!";
    case "wind": r.boost = Math.max(r.boost, 2.0); return "ANGIN GUNUNG!";
    case "cool": case "ghost": case "magnet": case "shortcut":
      r.shield = Math.max(r.shield, 3); return item.name.toUpperCase() + "!";
    case "shockwave": case "spin": case "charm": {
      const ahead = rivals.filter((o) => o !== r && o.dist > r.dist && o.dist - r.dist < 260)
        .sort((a, b) => a.dist - b.dist)[0];
      if (ahead && ahead.shield <= 0) { ahead.spin = 1.0; return "KENA " + ahead.driver.name.toUpperCase() + "!"; }
      return "MELESET!";
    }
    case "trap": {
      const behind = rivals.filter((o) => o !== r && o.dist < r.dist && r.dist - o.dist < 200)
        .sort((a, b) => b.dist - a.dist)[0];
      if (behind && behind.shield <= 0) { behind.spin = 0.9; return "RIVAL SELIP!"; }
      return "JEBAKAN DIPASANG";
    }
    default: return item.name;
  }
}
