// Tiny WebAudio synth: telolet horn, pickup ding, tip-over thud, gong.
// No audio files, everything is oscillators.
let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  try {
    const a = ac();
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), a.currentTime + dur);
    g.gain.setValueAtTime(gain, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
    o.connect(g).connect(a.destination);
    o.start();
    o.stop(a.currentTime + dur);
  } catch { /* audio is garnish, never a crash */ }
}
export const sfx = {
  pickup: () => { tone(880, 0.12, 'triangle'); setTimeout(() => tone(1320, 0.16, 'triangle'), 70); },
  telolet: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'square', 0.06), i * 110)),
  thud: () => tone(90, 0.35, 'sine', 0.25, -50),
  gong: () => tone(196, 1.2, 'sine', 0.2),
  count: () => tone(440, 0.15, 'square', 0.08),
  go: () => tone(880, 0.4, 'square', 0.1),
};
