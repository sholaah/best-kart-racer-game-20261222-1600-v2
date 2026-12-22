// Track building: a loop of road segments with curves, hills, item rows,
// a pit lane where passengers wait, and one shortcut gate per lap.
export const SEG_LEN = 200;
export const RUMBLE = 3;

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildTrack(track, trackIndex) {
  const rnd = seeded(1234 + trackIndex * 777);
  const segments = [];
  const add = (curve, y) => {
    const n = segments.length;
    segments.push({
      index: n,
      curve,
      p1: { world: { y: lastY(segments), z: n * SEG_LEN }, camera: {}, screen: {} },
      p2: { world: { y, z: (n + 1) * SEG_LEN }, camera: {}, screen: {} },
      sprites: [],
      items: [],
      pit: false,
      shortcut: false,
      color: Math.floor(n / RUMBLE) % 2,
    });
  };
  const lastY = (segs) => (segs.length ? segs[segs.length - 1].p2.world.y : 0);
  const road = (enter, hold, leave, curve, hill) => {
    const startY = lastY(segments);
    const endY = startY + hill * SEG_LEN * 8;
    const total = enter + hold + leave;
    for (let n = 0; n < enter; n++) add(curve * (n / enter), startY + (endY - startY) * ease(n / total));
    for (let n = 0; n < hold; n++) add(curve, startY + (endY - startY) * ease((enter + n) / total));
    for (let n = 0; n < leave; n++) add(curve * (1 - n / leave), startY + (endY - startY) * ease((enter + hold + n) / total));
  };
  const ease = (t) => t * t * (3 - 2 * t);
  const c = track.curve;
  const h = track.hill;
  road(25, 25, 25, 0, 0); // start straight: the grid
  road(30, 30, 30, 2.2 * c, 1.2 * h);
  road(25, 25, 25, -3.4 * c, -0.8 * h);
  road(20, 20, 20, 0, 2.0 * h);
  road(35, 35, 35, -2.0 * c, -1.4 * h);
  road(25, 40, 25, 4.2 * c, 0.6 * h); // the big leaner
  road(20, 20, 20, 0, -0.6 * h);
  road(30, 30, 30, -4.6 * c, 1.0 * h);
  road(25, 25, 25, 1.6 * c, -1.0 * h);
  road(40, 40, 40, 0, 0); // finish straight
  // close the loop back to y=0
  const dy = -lastY(segments);
  const tail = 30;
  const startY = lastY(segments);
  for (let n = 0; n < tail; n++) add(0.6 * c * Math.sin(n / 5), startY + dy * ease((n + 1) / tail));

  const total = segments.length;
  // scenery + gameplay dressing, deterministic per track
  const kinds = ['pohon', 'angkringan', 'lampu', 'warung', 'pohon', 'gerobak', 'lampu', 'baliho'];
  for (let n = 10; n < total; n += 4) {
    const seg = segments[n];
    const side = rnd() < 0.5 ? -1 : 1;
    seg.sprites.push({ kind: kinds[Math.floor(rnd() * kinds.length)], offset: side * (2.2 + rnd() * 2.4), scale: 0.8 + rnd() * 0.7 });
    if (rnd() < 0.4) seg.sprites.push({ kind: 'pohon', offset: -side * (3 + rnd() * 3), scale: 0.7 + rnd() * 0.8 });
  }
  // item pickup rows: five boxes across the road, readable before you hit them
  for (let n = 60; n < total - 40; n += 55) {
    for (let k = -2; k <= 2; k++) segments[n].items.push({ offset: k * 0.42, taken: false, spin: rnd() * 6 });
  }
  // pit lane: passengers queue here; press P inside to swap handling
  const pitStart = Math.floor(total * 0.52);
  for (let n = pitStart; n < pitStart + 28; n++) segments[n].pit = true;
  // shortcut gate on the big leaner: needs Tiket Keraton or a brave lean
  segments[Math.floor(total * 0.38)].shortcut = true;
  return { segments, length: total * SEG_LEN, pitStart, total };
}

export function findSegment(track, z) {
  const n = track.segments.length;
  return track.segments[Math.floor(z / SEG_LEN) % n];
}
