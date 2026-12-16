// audio.js — tiny WebAudio synth: found chime, wrong buzz, hint shimmer,
// win arpeggio. No audio assets; oscillators only. Created lazily on the
// first user gesture so browsers never block it.

let ctx = null;
let master = null;
let muted = false;

function ensure() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return true;
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}

function tone(freq, at, dur, type = 'sine', gain = 0.22) {
  if (!ensure() || muted) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env); env.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export function playFound(streak = 1) {
  const base = 659.25 * Math.pow(2, Math.min(streak - 1, 6) / 12); // rises with streak
  tone(base, 0, 0.34, 'sine', 0.24);
  tone(base * 1.5, 0.07, 0.4, 'sine', 0.2);
  tone(base * 2, 0.14, 0.46, 'triangle', 0.14);
}

export function playWrong() {
  tone(164.8, 0, 0.22, 'sawtooth', 0.1);
  tone(155.6, 0.05, 0.26, 'sawtooth', 0.09);
}

export function playHint() {
  tone(1174.7, 0, 0.3, 'sine', 0.14);
  tone(1568, 0.09, 0.36, 'sine', 0.12);
  tone(2093, 0.18, 0.42, 'sine', 0.08);
}

export function playClick() {
  tone(880, 0, 0.08, 'triangle', 0.1);
}

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
    tone(f, i * 0.11, 0.55, 'triangle', 0.2);
    tone(f * 2, i * 0.11, 0.4, 'sine', 0.07);
  });
}

export function playLose() {
  [392, 349.2, 311.1, 261.6].forEach((f, i) => tone(f, i * 0.16, 0.5, 'triangle', 0.16));
}
