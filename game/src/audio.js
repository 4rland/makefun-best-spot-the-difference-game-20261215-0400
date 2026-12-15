// Twin Postcards — tiny WebAudio chimes, no audio files needed.
// Sounds are synthesized on the first user gesture, so the game stays
// a handful of static files and plays fully offline.

let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  const t = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

// A bright two-note stamp when a difference is found; pitch climbs with streak.
export function playFound(streak) {
  const base = 660 + Math.min(streak, 8) * 45;
  tone(base, 0, 0.16, 'triangle', 0.2);
  tone(base * 1.5, 0.09, 0.24, 'triangle', 0.2);
  tone(base * 2, 0.18, 0.3, 'sine', 0.12);
}

export function playWrong() {
  tone(180, 0, 0.2, 'square', 0.07);
  tone(140, 0.1, 0.26, 'square', 0.07);
}

export function playHint() {
  tone(1180, 0, 0.14, 'sine', 0.13);
  tone(1560, 0.11, 0.2, 'sine', 0.13);
}

export function playWin() {
  [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle', 0.18));
}

export function playTick() {
  // Last-ten-seconds heartbeat: quiet enough to feel, not to annoy.
  tone(980, 0, 0.06, 'sine', 0.05);
}
