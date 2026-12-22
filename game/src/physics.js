// The twist, as physics: you do not steer the becak. Your passenger leans,
// and the lean steers. Passenger weight sets how fast the lean builds, how
// hard the becak drifts, and how close to tipping over you live.
export function handlingFor(driver, passenger) {
  const kg = passenger.kg;
  return {
    // heavy passenger: slow lean, planted; light: instant lean, tippy
    leanRate: 2.6 - kg / 70, // rad-ish per second toward full lean
    grip: 0.55 + kg / 160, // how much lean becomes direction vs slide
    tipLimit: 0.62 + kg / 220, // lean*speed product that tips you
    topSpeed: 11800 + driver.legs * 260 - kg * 14,
    accel: 2600 + driver.legs * 160 - kg * 6,
    nerve: driver.nerve,
  };
}

export function makeRacer(driver, passenger, gridSlot, isPlayer) {
  return {
    driver, passenger, isPlayer,
    z: -gridSlot * 420,
    x: (gridSlot % 2 === 0 ? -0.45 : 0.45),
    speed: 0,
    lean: 0, // -1..1, the passenger hanging out
    lap: 1,
    finished: false,
    finishTime: 0,
    item: null,
    boost: 0,
    shield: 0,
    spin: 0,
    tipWarn: 0,
    aiPhase: gridSlot * 1.7,
    progress: 0,
  };
}

export function stepRacer(r, input, seg, dt, race) {
  const h = handlingFor(r.driver, r.passenger);
  if (r.spin > 0) {
    r.spin -= dt;
    r.speed = Math.max(0, r.speed - 9000 * dt);
    r.lean *= 0.9;
  } else {
    // passenger leans toward the input; weight decides how fast
    const target = input.lean;
    const rate = h.leanRate * dt;
    r.lean += Math.max(-rate, Math.min(rate, target - r.lean));
    const pedal = input.pedal ? 1 : 0;
    const top = h.topSpeed * (r.boost > 0 ? 1.45 : 1);
    if (pedal) r.speed += h.accel * dt * (1 - r.speed / (top * 1.15));
    else r.speed -= 1800 * dt;
    if (input.brake) r.speed -= 7000 * dt;
    // off-road rumble: becak wheels hate gravel
    if (Math.abs(r.x) > 1.05) r.speed -= 5200 * dt;
    r.speed = Math.max(0, Math.min(top * 1.2, r.speed));
    // lean steers; curve pushes you out; drift when lean fights the curve
    const speedFrac = r.speed / 12000;
    r.x += r.lean * h.grip * dt * (0.55 + speedFrac * 1.5);
    r.x -= seg.curve * speedFrac * dt * 0.32;
    r.drifting = Math.abs(r.lean) > 0.72 && speedFrac > 0.45;
    if (r.drifting) r.boost = Math.max(r.boost, 0.001); // drift charge ticks in main
    // tipping: lean hard at speed with a light passenger and over you go
    const danger = Math.abs(r.lean) * speedFrac;
    r.tipWarn = danger > h.tipLimit * 0.82 ? Math.min(1, r.tipWarn + dt * 3) : Math.max(0, r.tipWarn - dt * 4);
    if (danger > h.tipLimit && r.shield <= 0) {
      r.spin = 1.1; // exactly one spin, then you pedal again
      r.speed *= 0.25;
      race.events.push({ type: 'tip', racer: r });
    }
  }
  if (r.boost > 0) r.boost -= dt;
  if (r.shield > 0) r.shield -= dt;
  r.z += r.speed * dt;
  const laps = race.trackDef.laps;
  if (r.z >= race.track.length) {
    r.z -= race.track.length;
    r.lap += 1;
    if (r.lap > laps && !r.finished) {
      r.finished = true;
      r.finishTime = race.time;
      race.events.push({ type: 'finish', racer: r });
    }
  }
  r.progress = (r.lap - 1) * race.track.length + r.z;
}

// AI: lean into the curve ahead, wobble by nerve, rubber-band gently so
// items and pit swaps create comebacks instead of processions.
export function aiInput(r, segAhead, race) {
  const want = Math.max(-1, Math.min(1, segAhead.curve * 0.34 + Math.sin(race.time * 0.7 + r.aiPhase) * 0.25 - r.x * 0.8));
  const player = race.racers[0];
  const gap = (player.progress - r.progress) / race.track.length;
  return { lean: want, pedal: true, brake: Math.abs(segAhead.curve) > 4 && r.speed > 10500, rubber: 1 + Math.max(-0.06, Math.min(0.09, gap * 0.5)) };
}
