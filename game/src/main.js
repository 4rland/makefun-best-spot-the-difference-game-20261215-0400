// Twin Postcards — spot-the-difference game logic.
// Two postcards side by side: click a difference on either one and both
// get ringed. Three scenes raise the count (7, 9, 11) and shrink the
// changes; hints pulse a ring, wrong clicks cost five seconds, and a
// keyboard reticle (arrows + Enter) hunts without the mouse.

import { SCENES } from './scenes.js';
import { playFound, playWrong, playHint, playWin, playTick } from './audio.js';
import { shotFromUrl } from './shots.js';

const $ = (id) => document.getElementById(id);
const cvL = $('cvL'), cvR = $('cvR');
const ctxL = cvL.getContext('2d'), ctxR = cvR.getContext('2d');
const W = 600, H = 450;

const state = {
  level: 0, found: new Set(), foundAt: new Map(), wrong: [],
  timeLeft: 0, score: 0, streak: 0, bestStreak: 0, mistakes: 0,
  hints: 3, hintIdx: -1, hintUntil: 0, paused: false, over: false,
  reticle: { x: 300, y: 225, panel: 0, on: false },
  particles: [], frozen: false, lastTickSec: -1,
};

const scene = () => SCENES[state.level];
const remain = () => scene().diffs.length - state.found.size;

function startLevel(level, keepScore = true) {
  state.level = level;
  state.found = new Set();
  state.foundAt = new Map();
  state.wrong = [];
  state.timeLeft = scene().time;
  state.streak = 0;
  state.mistakes = 0;
  state.hints = 3;
  state.hintIdx = -1;
  state.paused = false;
  state.over = false;
  if (!keepScore) state.score = 0;
  $('overlay').classList.remove('show');
  say(scene().blurb);
  syncHud();
  buildTabs();
}

function say(msg) { $('msg').textContent = msg; }

function buildTabs() {
  const tabs = $('levelTabs');
  tabs.innerHTML = '';
  SCENES.forEach((s, i) => {
    const b = document.createElement('button');
    b.className = 'tab' + (i === state.level ? ' on' : '');
    b.textContent = `${i + 1} · ${s.title.split(' ').slice(-1)[0]} (${s.diffs.length})`;
    b.title = s.title;
    b.onclick = () => startLevel(i);
    tabs.appendChild(b);
  });
}

function syncHud() {
  const s = scene();
  $('lvlLab').textContent = `SCENE ${state.level + 1} OF 3`;
  $('sceneTitle').textContent = s.title;
  $('remainVal').textContent = remain();
  $('foundVal').textContent = `${state.found.size} / ${s.diffs.length}`;
  const t = Math.max(0, Math.ceil(state.timeLeft));
  $('timerVal').textContent = `${(t / 60) | 0}:${String(t % 60).padStart(2, '0')}`;
  $('timerCard').classList.toggle('low', t <= 30 && !state.over);
  $('scoreVal').textContent = state.score.toLocaleString('en-US');
  $('streakVal').textContent = `×${state.streak}`;
  $('hintBtn').textContent = `💡 HINT ×${state.hints}`;
  const dots = $('dots');
  dots.innerHTML = '';
  s.diffs.forEach((_, i) => {
    const d = document.createElement('div');
    d.className = 'dot' + (state.found.has(i) ? ' found' : '');
    d.textContent = '✓';
    dots.appendChild(d);
  });
}

function burst(x, y, panel) {
  const colors = ['#57cc7a', '#ffcf56', '#ef6aa5', '#5bc0de', '#ffffff'];
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 150;
    state.particles.push({
      x, y, panel, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
      life: 0.75, col: colors[i % colors.length], r: 2.5 + Math.random() * 3.5,
    });
  }
}

function markFound(i, panel) {
  const d = scene().diffs[i];
  state.found.add(i);
  state.foundAt.set(i, performance.now());
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const gained = 100 + state.streak * 25 + Math.round(state.timeLeft / 6);
  state.score += gained;
  burst(d.x, d.y, panel);
  burst(d.x, d.y, 1 - panel);
  playFound(state.streak);
  say(remain() === 0 ? `✓ ${d.label}  +${gained} · that's the last one!`
    : `✓ ${d.label}  +${gained} · ${remain()} to go`);
  if (remain() === 0) finishLevel();
  syncHud();
}

function markWrong(x, y, panel) {
  state.wrong.push({ x, y, panel, at: performance.now() });
  state.streak = 0;
  state.mistakes += 1;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  playWrong();
  say('✗ Same on both postcards — minus 5 seconds!');
  syncHud();
}

function guess(x, y, panel) {
  if (state.paused || state.over) return;
  let best = -1, bestDist = 1e9;
  scene().diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < d.r && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) markFound(best, panel);
  else markWrong(x, y, panel);
}

function useHint() {
  if (state.paused || state.over || remain() === 0) return;
  if (state.hints <= 0) { say('No hints left on this postcard — trust your eyes!'); return; }
  const hiding = scene().diffs.map((_, i) => i).filter((i) => !state.found.has(i));
  state.hintIdx = hiding[(Math.random() * hiding.length) | 0];
  state.hintUntil = performance.now() + 2600;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 75);
  playHint();
  say('💡 A ring pulses around one hiding difference (−75).');
  syncHud();
}

function finishLevel() {
  state.over = true;
  const bonus = Math.round(state.timeLeft) * 5;
  state.score += bonus;
  playWin();
  const stars = state.mistakes === 0 && state.hints === 3 ? 3 : state.mistakes <= 3 ? 2 : 1;
  $('ovStars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  const last = state.level === SCENES.length - 1;
  $('ovTitle').textContent = last ? 'All postcards solved!' : 'Postcard complete!';
  $('ovText').innerHTML =
    `Every difference ringed on <b>${scene().title}</b>.<br>` +
    `Time bonus +${bonus} · best streak ×${state.bestStreak} · ` +
    `mistakes ${state.mistakes}<br><b>Score ${state.score.toLocaleString('en-US')}</b>` +
    (last ? '<br>The twin postcards match at last. Play again?' : '');
  $('ovBtn').textContent = last ? '↻ Play again' : 'Next postcard ▶';
  setTimeout(() => $('overlay').classList.add('show'), state.frozen ? 0 : 650);
  syncHud();
}

function timeUp() {
  state.over = true;
  $('ovStars').textContent = '☆☆☆';
  $('ovTitle').textContent = 'Out of time!';
  $('ovText').innerHTML =
    `${remain()} difference${remain() === 1 ? '' : 's'} still hiding on <b>${scene().title}</b>.<br>` +
    `Score ${state.score.toLocaleString('en-US')} — the postcards are patient. Try again?`;
  $('ovBtn').textContent = '↻ Retry postcard';
  $('overlay').classList.add('show');
  syncHud();
}

$('ovBtn').onclick = () => {
  if (remain() === 0 && state.level < SCENES.length - 1) startLevel(state.level + 1);
  else if (remain() === 0) startLevel(0, false);
  else startLevel(state.level);
};
$('hintBtn').onclick = useHint;
$('pauseBtn').onclick = () => togglePause();
function togglePause() {
  if (state.over) return;
  state.paused = !state.paused;
  $('pauseBtn').textContent = state.paused ? '▶' : '❚❚';
  say(state.paused ? 'Paused — the postcards wait.' : 'Hunting again!');
}

function panelGuess(cv, panel) {
  cv.addEventListener('pointerdown', (e) => {
    const r = cv.getBoundingClientRect();
    guess((e.clientX - r.left) * (W / r.width), (e.clientY - r.top) * (H / r.height), panel);
  });
}
panelGuess(cvL, 0);
panelGuess(cvR, 1);

window.addEventListener('keydown', (e) => {
  const r = state.reticle;
  const step = e.shiftKey ? 6 : 22;
  if (e.key.startsWith('Arrow')) {
    r.on = true;
    if (e.key === 'ArrowLeft') r.x -= step;
    if (e.key === 'ArrowRight') r.x += step;
    if (e.key === 'ArrowUp') r.y -= step;
    if (e.key === 'ArrowDown') r.y += step;
    r.x = Math.max(8, Math.min(W - 8, r.x));
    r.y = Math.max(8, Math.min(H - 8, r.y));
    e.preventDefault();
  } else if (e.key === 'Enter' || e.key === ' ') {
    r.on = true;
    guess(r.x, r.y, r.panel);
    e.preventDefault();
  } else if (e.key === 'Tab') {
    r.panel = 1 - r.panel;
    r.on = true;
    e.preventDefault();
  } else if (e.key === 'h' || e.key === 'H') useHint();
  else if (e.key === 'p' || e.key === 'P') togglePause();
  else if (e.key === 'r' || e.key === 'R') startLevel(state.level);
  else if (['1', '2', '3'].includes(e.key)) startLevel(Number(e.key) - 1);
});

/* ---------------- rendering ---------------- */

function ring(c, d, now, i) {
  const age = (now - (state.foundAt.get(i) || now)) / 1000;
  const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.35 : 1;
  const r = Math.max(24, d.r * 0.82) * pop;
  c.strokeStyle = 'rgba(255,255,255,.92)';
  c.lineWidth = 7;
  c.beginPath(); c.arc(d.x, d.y, r, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = '#2fbf5a';
  c.lineWidth = 4.4;
  c.beginPath(); c.arc(d.x, d.y, r, 0, Math.PI * 2); c.stroke();
  // Number badge so found rings can be counted in a screenshot.
  const bx = d.x + r * 0.74, by = d.y - r * 0.74;
  c.fillStyle = '#2fbf5a';
  c.beginPath(); c.arc(bx, by, 12, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#ffffff'; c.lineWidth = 2.6; c.stroke();
  c.fillStyle = '#ffffff';
  c.font = '900 13px "Trebuchet MS", Verdana, sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(String([...state.found].indexOf(i) + 1), bx, by + 0.5);
}

function drawPanel(c, variant, now) {
  scene().draw(c, variant);
  // Hint pulse.
  if (state.hintIdx >= 0 && now < state.hintUntil && !state.found.has(state.hintIdx)) {
    const d = scene().diffs[state.hintIdx];
    const phase = state.frozen ? 0.45 : (now % 900) / 900;
    c.strokeStyle = `rgba(255,190,40,${0.95 - phase * 0.55})`;
    c.lineWidth = 5;
    c.setLineDash([12, 9]);
    c.beginPath(); c.arc(d.x, d.y, 34 + phase * 26, 0, Math.PI * 2); c.stroke();
    c.setLineDash([]);
  }
  state.found.forEach((i) => ring(c, scene().diffs[i], now, i));
  // Wrong-click crosses fade out.
  state.wrong = state.wrong.filter((w) => now - w.at < 900);
  state.wrong.forEach((w) => {
    if (w.panel !== variant) return;
    const a = 1 - (now - w.at) / 900;
    c.strokeStyle = `rgba(230,57,70,${a})`;
    c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(w.x - 14, w.y - 14); c.lineTo(w.x + 14, w.y + 14);
    c.moveTo(w.x + 14, w.y - 14); c.lineTo(w.x - 14, w.y + 14);
    c.stroke();
  });
  // Confetti.
  state.particles.forEach((p) => {
    if (p.panel !== variant) return;
    c.globalAlpha = Math.max(0, p.life / 0.75);
    c.fillStyle = p.col;
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1;
  });
  // Keyboard reticle.
  const r = state.reticle;
  if (r.on && r.panel === variant && !state.over) {
    c.strokeStyle = '#ffffff'; c.lineWidth = 5;
    c.beginPath(); c.arc(r.x, r.y, 21, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#e4572e'; c.lineWidth = 3;
    c.beginPath(); c.arc(r.x, r.y, 21, 0, Math.PI * 2); c.stroke();
    c.beginPath();
    c.moveTo(r.x - 30, r.y); c.lineTo(r.x - 12, r.y);
    c.moveTo(r.x + 12, r.y); c.lineTo(r.x + 30, r.y);
    c.moveTo(r.x, r.y - 30); c.lineTo(r.x, r.y - 12);
    c.moveTo(r.x, r.y + 12); c.lineTo(r.x, r.y + 30);
    c.stroke();
  }
  if (state.paused) {
    c.fillStyle = 'rgba(16,44,52,.62)';
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff7e8';
    c.font = '900 44px "Trebuchet MS", Verdana, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('❚❚ PAUSED', W / 2, H / 2);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.paused && !state.over && !state.frozen) {
    state.timeLeft -= dt;
    const sec = Math.ceil(state.timeLeft);
    if (sec !== state.lastTickSec) {
      state.lastTickSec = sec;
      if (sec <= 10 && sec > 0) playTick();
      syncHud();
    }
    if (state.timeLeft <= 0) { state.timeLeft = 0; timeUp(); }
  }
  state.particles = state.particles.filter((p) => (p.life -= dt) > 0);
  state.particles.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; });
  drawPanel(ctxL, 0, now);
  drawPanel(ctxR, 1, now);
  requestAnimationFrame(frame);
}

/* ---------------- boot (with screenshot presets) ---------------- */

const shot = shotFromUrl();
startLevel(shot ? shot.level : 0, false);
if (shot) {
  state.frozen = true;
  const foundList = shot.found === 'all' ? scene().diffs.map((_, i) => i) : shot.found;
  foundList.forEach((i) => { state.found.add(i); state.foundAt.set(i, performance.now() - 2000); });
  state.timeLeft = shot.timeLeft;
  state.score = shot.score;
  state.streak = shot.streak;
  state.bestStreak = shot.streak;
  state.hints = shot.hints;
  if (shot.hintAt >= 0) {
    state.hintIdx = shot.hintAt;
    state.hintUntil = performance.now() + 60000;
  }
  say(shot.overlay
    ? '✓ Every difference ringed — the twins match!'
    : `✓ ${state.found.size} ringed on both postcards · ${remain()} still hiding…`);
  if (shot.overlay) finishLevel();
  syncHud();
}
requestAnimationFrame(frame);
