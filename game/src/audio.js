// Tiny synthesized sound: no assets, just oscillators with envelopes.
let ctx = null;
function audio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sfx = {
  select: () => tone(660, 0.07, 'triangle', 0.05),
  move: () => tone(330, 0.09, 'sine', 0.04, 60),
  hit: () => tone(180, 0.16, 'sawtooth', 0.07, -90),
  echo: () => { tone(880, 0.22, 'sine', 0.05, -320); tone(1320, 0.18, 'sine', 0.03, -480); },
  heal: () => tone(520, 0.2, 'sine', 0.05, 240),
  fall: () => tone(140, 0.35, 'triangle', 0.08, -80),
  victory: () => [523, 659, 784, 1046].forEach((f, i) =>
    setTimeout(() => tone(f, 0.28, 'triangle', 0.07), i * 130)),
  defeat: () => [392, 330, 262].forEach((f, i) =>
    setTimeout(() => tone(f, 0.32, 'triangle', 0.07), i * 170)),
};
