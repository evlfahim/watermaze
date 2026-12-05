// WaterMaze UI: canvas renderer + input wiring. Imports pure core.
import { createGame, tick, move, tideAtState, isWalkable, type GameState, type Direction } from '../core/game.ts';
import { levelConfig, scoreFor, isBetterTime } from '../core/levels.ts';

const STORAGE_KEY = 'watermaze.best.v1';

interface BestMap { [level: number]: { bestTime: number; bestScore: number } }

function loadBest(): BestMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}
function saveBest(map: BestMap) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(map)); } catch { /* ignore */ }
}

const canvas = document.getElementById('board') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const hudTime = document.getElementById('hud-time')!;
const hudTide = document.getElementById('hud-tide')!;
const hudStatus = document.getElementById('hud-status')!;
const hudLevel = document.getElementById('hud-level')!;
const hudScore = document.getElementById('hud-score')!;
const hudBest = document.getElementById('hud-best')!;
const btnRestart = document.getElementById('btn-restart')!;
const btnNext = document.getElementById('btn-next') as HTMLButtonElement;

let level = 1;
let best = loadBest();
let totalScore = 0;
let lastWinScore = 0;
let state: GameState = startLevel(level);
let last = performance.now();
let rafId = 0;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

function startLevel(lvl: number): GameState {
  const cfg = levelConfig(lvl);
  return createGame({ cols: cfg.cols, rows: cfg.rows, seed: cfg.seed, tide: cfg.tide });
}

function resize() {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const cssW = Math.max(1, rect.width);
  const cssH = cssW * (state.rows / state.cols);
  // Backing store sized for DPR; CSS aspect-ratio keeps display size in sync.
  canvas.width = Math.max(1, Math.round(cssW * dpr));
  canvas.height = Math.max(1, Math.round(cssH * dpr));
  canvas.style.aspectRatio = `${state.cols} / ${state.rows}`;
  canvas.style.height = 'auto';
}

function draw() {
  const w = canvas.width, h = canvas.height;
  const cw = w / state.cols, ch = h / state.rows;
  const tide = tideAtState(state);
  ctx.clearRect(0, 0, w, h);
  for (let y = 0; y < state.rows; y++) {
    for (let x = 0; x < state.cols; x++) {
      const elev = state.elevations[y][x];
      const dry = isWalkable(state, x, y);
      ctx.fillStyle = dry ? '#1d3a2a' : '#0e2a44';
      ctx.fillRect(x * cw, y * ch, cw, ch);
      if (!dry) {
        const depth = Math.min(1, (tide - elev) / 0.5 + 0.3);
        ctx.fillStyle = `rgba(30, 90, 160, ${0.25 + depth * 0.55})`;
        ctx.fillRect(x * cw, y * ch, cw, ch);
      }
      const wl = state.maze.walls[y][x];
      ctx.strokeStyle = '#3a5a78';
      ctx.lineWidth = Math.max(1, cw * 0.08);
      ctx.beginPath();
      if (wl.n) { ctx.moveTo(x * cw, y * ch); ctx.lineTo((x + 1) * cw, y * ch); }
      if (wl.s) { ctx.moveTo(x * cw, (y + 1) * ch); ctx.lineTo((x + 1) * cw, (y + 1) * ch); }
      if (wl.w) { ctx.moveTo(x * cw, y * ch); ctx.lineTo(x * cw, (y + 1) * ch); }
      if (wl.e) { ctx.moveTo((x + 1) * cw, y * ch); ctx.lineTo((x + 1) * cw, (y + 1) * ch); }
      ctx.stroke();
    }
  }
  const e = state.maze.end;
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc((e.x + 0.5) * cw, (e.y + 0.5) * ch, Math.min(cw, ch) * 0.28, 0, Math.PI * 2);
  ctx.fill();
  const p = state.player;
  ctx.fillStyle = state.status === 'lost' ? '#ff6b6b' : '#ffffff';
  ctx.beginPath();
  ctx.arc((p.x + 0.5) * cw, (p.y + 0.5) * ch, Math.min(cw, ch) * 0.32, 0, Math.PI * 2);
  ctx.fill();
}

let recordedState: GameState | null = null;

function recordWin() {
  if (state.status !== 'won' || state.wonAt === undefined) return;
  if (recordedState === state) return; // idempotent: one record per game instance
  recordedState = state;
  const score = scoreFor(level, state.wonAt, state.moves);
  lastWinScore = score;
  totalScore += score;
  const prev = best[level];
  if (isBetterTime(prev?.bestTime, state.wonAt)) {
    best[level] = { bestTime: state.wonAt, bestScore: Math.max(prev?.bestScore ?? 0, score) };
  } else if (prev && score > prev.bestScore) {
    best[level] = { ...prev, bestScore: score };
  }
  saveBest(best);
}

function updateHud() {
  if (state.status === 'won' && recordedState !== state) recordWin();
  hudLevel.textContent = `Lv ${level}`;
  hudTime.textContent = `${state.time.toFixed(1)}s`;
  hudTide.textContent = `tide ${tideAtState(state).toFixed(2)}`;
  hudStatus.textContent = state.status === 'won' ? `won +${lastWinScore}` : state.status;
  hudStatus.style.color = state.status === 'won' ? '#7bf1a8' : state.status === 'lost' ? '#ff8a8a' : '#e8f1f8';
  hudScore.textContent = `score ${totalScore}`;
  const b = best[level];
  hudBest.textContent = b ? `best ${b.bestTime.toFixed(1)}s` : 'best —';
  btnNext.disabled = state.status !== 'won';
}

function frame(now: number) {
  const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
  last = now;
  if (state.status === 'playing') {
    state = tick(state, reduced.matches ? dt * 0.5 : dt);
  }
  draw();
  updateHud();
  rafId = requestAnimationFrame(frame);
}

function doMove(dir: Direction) {
  if (state.status !== 'playing') return;
  const next = move(state, dir);
  if (next !== state) state = next;
}

function restart() {
  if (recordedState === state) { totalScore -= lastWinScore; }
  recordedState = null;
  lastWinScore = 0;
  state = startLevel(level);
  last = performance.now();
  resize();
}

function nextLevel() {
  level += 1;
  state = startLevel(level);
  recordedState = null;
  lastWinScore = 0;
  last = performance.now();
  resize();
}

const KEY_MAP: Record<string, Direction> = {
  ArrowUp: 'n', KeyW: 'n', ArrowDown: 's', KeyS: 's',
  ArrowLeft: 'w', KeyA: 'w', ArrowRight: 'e', KeyD: 'e',
};
window.addEventListener('keydown', (ev) => {
  const dir = KEY_MAP[ev.code];
  if (dir) { ev.preventDefault(); doMove(dir); return; }
  if (ev.code === 'KeyR') { ev.preventDefault(); restart(); }
  if (ev.code === 'KeyN' && state.status === 'won') { ev.preventDefault(); nextLevel(); }
});

document.querySelectorAll<HTMLButtonElement>('#touch-controls button').forEach((b) => {
  b.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    doMove(b.dataset.dir as Direction);
  });
});

let touchStart: { x: number; y: number } | null = null;
canvas.addEventListener('touchstart', (ev) => {
  const t = ev.changedTouches[0];
  touchStart = { x: t.clientX, y: t.clientY };
}, { passive: true });
canvas.addEventListener('touchend', (ev) => {
  if (!touchStart) return;
  const t = ev.changedTouches[0];
  const dx = t.clientX - touchStart.x, dy = t.clientY - touchStart.y;
  touchStart = null;
  if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
  doMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'e' : 'w') : (dy > 0 ? 's' : 'n'));
}, { passive: true });

btnRestart.addEventListener('click', restart);
btnNext.addEventListener('click', () => { if (state.status === 'won') nextLevel(); });

document.addEventListener('visibilitychange', () => {
  if (document.hidden) cancelAnimationFrame(rafId);
  else { last = performance.now(); rafId = requestAnimationFrame(frame); }
});

window.addEventListener('resize', resize);
resize();
rafId = requestAnimationFrame(frame);
