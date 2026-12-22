// Pseudo-3D track: segments with curves, item boxes and pit lane markers.

export const SEG_LEN = 200;
export const ROAD_W = 2100;

function seeded(seed) {
  let s = (seed * 2654435761) % 4294967296;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}

export function buildTrack(trackDef) {
  const rnd = seeded(trackDef.curveSeed);
  const segments = [];
  const addRoad = (enter, hold, leave, curve) => {
    for (let n = 0; n < enter + hold + leave; n++) {
      const t = n < enter ? n / enter : n > enter + hold ? 1 - (n - enter - hold) / leave : 1;
      segments.push({
        index: segments.length,
        curve: curve * t,
        color: Math.floor(segments.length / 3) % 2,
        item: false, pit: false, finish: false,
      });
    }
  };
  addRoad(25, 25, 25, 0);            // start straight
  for (let i = 0; i < 11; i++) {
    const dir = rnd() > 0.5 ? 1 : -1;
    addRoad(18 + (rnd() * 20 | 0), 14 + (rnd() * 22 | 0), 18 + (rnd() * 20 | 0), dir * (0.6 + rnd() * 2.6));
    if (i % 2 === 0) addRoad(12, 10, 12, 0);
  }
  addRoad(20, 20, 20, 0);
  const total = segments.length;
  for (let i = 40; i < total; i += 34) segments[i].item = true;
  segments[Math.floor(total * 0.52)].pit = true;
  segments[6].finish = true;
  return { segments, length: total * SEG_LEN, def: trackDef };
}

export function segmentAt(track, dist) {
  const i = Math.floor(dist / SEG_LEN) % track.segments.length;
  return track.segments[(i + track.segments.length) % track.segments.length];
}
