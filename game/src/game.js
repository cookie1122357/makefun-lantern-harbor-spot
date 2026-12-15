// Game state and input: two panels, click-to-mark differences, timer,
// hints, mistakes, score, three levels, win and restart.
import { LEVELS, PANEL_W, PANEL_H } from './levels.js';
import { paintScene } from './scene.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const left = $('left'), right = $('right');
const state = {
  level: 0, found: new Set(), mistakes: 0, hints: 3, score: 0,
  timeLeft: 0, playing: false, over: false, hintId: null, startedAt: 0,
  marks: [], // {x,y,ok,t} transient click ripples
};

function level() { return LEVELS[state.level]; }
function remaining() { return level().diffs.length - state.found.size; }

function drawPanels() {
  paintScene(left.getContext('2d'), []);
  paintScene(right.getContext('2d'), level().diffs.map((d) => d.id));
  drawMarkers();
}

function marker(c, d, color, width, pulse) {
  c.save();
  c.strokeStyle = color; c.lineWidth = width;
  c.shadowColor = color; c.shadowBlur = 10;
  c.beginPath(); c.arc(d.x, d.y, d.r * 0.82 + (pulse || 0), 0, 7); c.stroke();
  c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1.6;
  c.beginPath(); c.arc(d.x, d.y, d.r * 0.82 + (pulse || 0), 0, 7); c.stroke();
  c.restore();
}

function drawMarkers() {
  for (const cv of [left, right]) {
    const c = cv.getContext('2d');
    for (const d of level().diffs) if (state.found.has(d.id)) marker(c, d, '#2ee66b', 4.5, 0);
    if (state.hintId) {
      const d = level().diffs.find((x) => x.id === state.hintId);
      if (d) marker(c, d, '#ffd166', 3.5, 6 + Math.sin(Date.now() / 160) * 4);
    }
    for (const m of state.marks) {
      const age = (Date.now() - m.t) / 650;
      if (age > 1) continue;
      c.save(); c.globalAlpha = 1 - age;
      c.strokeStyle = m.ok ? '#2ee66b' : '#ff4757'; c.lineWidth = 3.5;
      c.beginPath(); c.arc(m.x, m.y, 8 + age * 30, 0, 7); c.stroke();
      if (!m.ok) {
        c.beginPath();
        c.moveTo(m.x - 9, m.y - 9); c.lineTo(m.x + 9, m.y + 9);
        c.moveTo(m.x + 9, m.y - 9); c.lineTo(m.x - 9, m.y + 9); c.stroke();
      }
      c.restore();
    }
  }
}

function refresh() {
  paintScene(left.getContext('2d'), []);
  paintScene(right.getContext('2d'), level().diffs.map((d) => d.id));
  drawMarkers();
}

function fmtTime(s) {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function hud(message) {
  $('levelName').textContent = level().name;
  $('tagline').textContent = level().tagline;
  $('counter').textContent = `Found ${state.found.size} / ${level().diffs.length} · ${remaining()} to go`;
  $('timer').textContent = `⏱ ${fmtTime(state.timeLeft)}`;
  $('timer').classList.toggle('danger', state.timeLeft <= 30 && state.playing);
  $('score').textContent = `Score ${state.score}`;
  $('mistakes').textContent = `Mistakes ${state.mistakes}`;
  $('hintBtn').textContent = `💡 Hint (${state.hints})`;
  $('hintBtn').disabled = state.hints <= 0 || !state.playing;
  const dots = $('dots'); dots.innerHTML = '';
  for (const d of level().diffs) {
    const s = document.createElement('span');
    s.className = 'dot' + (state.found.has(d.id) ? ' got' : '');
    s.title = state.found.has(d.id) ? d.label : 'still hiding…';
    dots.appendChild(s);
  }
  if (message !== undefined) $('message').textContent = message;
}

function startLevel(i, keepScore) {
  state.level = i;
  state.found = new Set();
  state.mistakes = 0; state.hints = 3; state.hintId = null; state.marks = [];
  if (!keepScore) state.score = 0;
  state.timeLeft = level().seconds;
  state.playing = true; state.over = false; state.startedAt = Date.now();
  $('overlay').classList.add('hidden');
  refresh();
  hud(`Find all ${level().diffs.length} differences — click either picture. Wrong clicks cost 5 seconds!`);
}

function endLevel(won) {
  state.playing = false; state.over = true;
  const last = state.level >= LEVELS.length - 1;
  if (won) {
    const bonus = Math.round(state.timeLeft) * 2;
    state.score += bonus;
    sfx.win();
    $('overlayTitle').textContent = last ? '🏆 Harbor Master!' : '🎉 Level complete!';
    $('overlayText').textContent = last
      ? `Every difference found across all three scenes. Final score ${state.score}. The lanterns bow to you.`
      : `All ${level().diffs.length} found with ${fmtTime(state.timeLeft)} to spare (+${bonus} time bonus). Score ${state.score}.`;
    $('overlayBtn').textContent = last ? 'Play again' : 'Next level →';
  } else {
    sfx.lose();
    $('overlayTitle').textContent = '🌙 The lanterns dim…';
    $('overlayText').textContent =
      `Time ran out with ${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding. Score ${state.score}.`;
    $('overlayBtn').textContent = 'Try this level again';
  }
  $('overlay').classList.remove('hidden');
  hud(won ? 'Beautifully spotted!' : 'Out of time — the harbor keeps its secrets… for now.');
}

function clickPanel(ev) {
  if (!state.playing) return;
  const rect = ev.currentTarget.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * PANEL_W / rect.width;
  const y = (ev.clientY - rect.top) * PANEL_H / rect.height;
  const hit = level().diffs.find((d) =>
    !state.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= d.r);
  if (hit) {
    state.found.add(hit.id);
    state.score += 100;
    if (state.hintId === hit.id) state.hintId = null;
    state.marks.push({ x: hit.x, y: hit.y, ok: true, t: Date.now() });
    sfx.found();
    refresh();
    if (remaining() === 0) { hud(`✔ ${hit.label}`); endLevel(true); return; }
    hud(`✔ ${hit.label} — ${remaining()} to go!`);
  } else {
    const already = level().diffs.some((d) =>
      state.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= d.r);
    if (already) { hud('Already found that one — keep hunting!'); return; }
    state.mistakes += 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.score = Math.max(0, state.score - 25);
    state.marks.push({ x, y, ok: false, t: Date.now() });
    sfx.miss();
    refresh();
    hud('✘ Nothing different there — minus 5 seconds.');
    if (state.timeLeft <= 0) endLevel(false);
  }
}

function useHint() {
  if (!state.playing || state.hints <= 0) return;
  const open = level().diffs.filter((d) => !state.found.has(d.id));
  if (!open.length) return;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 50);
  state.hintId = open[Math.floor(Math.random() * open.length)].id;
  sfx.hint();
  hud('💡 A golden ring pulses around one hiding place…');
  setTimeout(() => { state.hintId = null; refresh(); hud(); }, 2600);
  refresh(); hud();
}

left.addEventListener('click', clickPanel);
right.addEventListener('click', clickPanel);
$('hintBtn').addEventListener('click', useHint);
$('restartBtn').addEventListener('click', () => startLevel(state.level, true));
$('overlayBtn').addEventListener('click', () => {
  if (state.over && remaining() === 0 && state.level < LEVELS.length - 1) startLevel(state.level + 1, true);
  else if (state.over && remaining() === 0) startLevel(0, false);
  else startLevel(state.level, true);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'h' || e.key === 'H') useHint();
  if (e.key === 'r' || e.key === 'R') startLevel(state.level, true);
  if (e.key >= '1' && e.key <= '3') startLevel(Number(e.key) - 1, false);
});

// clock + ripple animation
setInterval(() => {
  if (state.playing) {
    state.timeLeft -= 0.25;
    if (state.timeLeft <= 0) { state.timeLeft = 0; hud(); endLevel(false); return; }
    hud();
  }
  state.marks = state.marks.filter((m) => Date.now() - m.t < 700);
  if (state.marks.length || state.hintId) refresh();
}, 250);

// Maker screenshot presets (?shot=1..4): real game states for the dossier.
const shot = new URLSearchParams(location.search).get('shot');
startLevel(0, false);
if (shot === '1') {
  // cover: three found, four still hiding, counter mid-hunt
  for (const id of ['moon', 'sign', 'balloons']) state.found.add(id);
  state.score = 300; state.timeLeft = 142; refresh();
  hud('✔ The noodle sign flipped — 4 to go!');
} else if (shot === '2') {
  startLevel(1, true);
  for (const id of ['beam', 'cat', 'lantern', 'clock']) state.found.add(id);
  state.score = 700; state.timeLeft = 96; state.hintId = 'umbrella';
  refresh(); hud('💡 A golden ring pulses around one hiding place…');
} else if (shot === '3') {
  startLevel(2, true);
  for (const id of level().diffs.map((d) => d.id)) state.found.add(id);
  state.score = 1500; state.timeLeft = 88; refresh();
  endLevel(true);
} else if (shot === '4') {
  for (const id of ['sail', 'lantern']) state.found.add(id);
  state.score = 175; state.mistakes = 1; state.timeLeft = 27; refresh();
  hud('✘ Nothing different there — minus 5 seconds. Hurry!');
}

// Exposed for the maker's own real-machine verification.
window.__spot = { state, LEVELS, startLevel, remaining };
