// audio.js — WebAudio-synthesized sound effects. No audio files, no network.
let ctx = null;
export let muted = false;
export function toggleMute() { muted = !muted; return muted; }
function ensureCtx() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type, gain, slideTo, delay) {
  if (muted) return;
  const ac = ensureCtx(); if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain || 0.12, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function noiseBurst(dur, gain, delay) {
  if (muted) return;
  const ac = ensureCtx(); if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const g = ac.createGain(); g.gain.value = gain || 0.1;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400;
  src.connect(f).connect(g).connect(ac.destination);
  src.start(t0);
}
export const sfx = {
  select() { tone(660, 0.07, 'triangle', 0.06); },
  move() { noiseBurst(0.12, 0.05); tone(220, 0.1, 'sine', 0.04, 180); },
  hit() { noiseBurst(0.16, 0.16); tone(160, 0.14, 'square', 0.07, 70); },
  miss() { noiseBurst(0.2, 0.07); tone(900, 0.18, 'sine', 0.05, 300); },
  crit() { tone(1180, 0.22, 'sawtooth', 0.1, 240); noiseBurst(0.25, 0.2); },
  heal() { tone(523, 0.25, 'sine', 0.08); tone(784, 0.3, 'sine', 0.08, null, 0.1); },
  echo() { tone(440, 0.4, 'sine', 0.07, 880); tone(660, 0.4, 'sine', 0.05, 1320, 0.08); },
  dispel() { tone(880, 0.3, 'triangle', 0.08, 220); },
  death() { tone(300, 0.4, 'triangle', 0.1, 60); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.1, null, i * 0.14)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, null, i * 0.16)); },
  turn() { tone(392, 0.15, 'triangle', 0.07); tone(587, 0.2, 'triangle', 0.07, null, 0.1); },
};
