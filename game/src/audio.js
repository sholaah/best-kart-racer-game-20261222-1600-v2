// Tiny WebAudio bleeps: klakson, boost whoosh, tip-over thud. No assets.

let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  return ctx;
}

function tone(freq, dur, type = "square", vol = 0.06, slide = 0) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(vol, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g).connect(a.destination);
  o.start(); o.stop(a.currentTime + dur);
}

export const sfx = {
  horn: () => { tone(392, 0.16); setTimeout(() => tone(494, 0.2), 90); },
  boost: () => tone(220, 0.45, "sawtooth", 0.05, 660),
  item: () => { tone(880, 0.1, "sine", 0.07); setTimeout(() => tone(1320, 0.14, "sine", 0.07), 80); },
  tip: () => tone(160, 0.4, "triangle", 0.1, -110),
  swap: () => { tone(523, 0.1, "sine", 0.06); setTimeout(() => tone(784, 0.16, "sine", 0.06), 90); },
};
