// Tiny WebAudio chimes, synthesized offline: no sound files, no network.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, t0, dur, type, gain) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, a.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.02);
}
export const sfx = {
  found() { tone(880, 0, 0.16, 'sine', 0.16); tone(1318, 0.09, 0.22, 'sine', 0.14); },
  miss() { tone(196, 0, 0.18, 'triangle', 0.10); },
  hint() { tone(1174, 0, 0.14, 'sine', 0.10); tone(1568, 0.1, 0.18, 'sine', 0.09); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.34, 'sine', 0.15)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.3, 'triangle', 0.12)); },
};
