// state.js — game state and rules for The Glasshouse at Dusk.
//
// One mutable state object, pure rule helpers around it: starting a room,
// judging a click against the registered differences, hints, scoring,
// win/lose transitions. Rendering and input live in hud.js / input.js.

import { LEVELS, levelByIndex } from './scenes.js';

export const TIMED_SECONDS = 150;
export const CHALLENGE_HEARTS = 3;
export const START_HINTS = 3;

export function createState() {
  return {
    levelIndex: 1,               // open on the dusk room for the title backdrop
    mode: 'relaxed',
    phase: 'start',              // start | playing | paused | complete | gameover
    found: new Set(),
    score: 0,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    hintsLeft: START_HINTS,
    hintsUsed: 0,
    elapsed: 0,                  // seconds in this room
    timeLeft: TIMED_SECONDS,     // timed mode countdown
    cursor: { panel: 0, x: 300, y: 256, visible: false },
    ripples: [],                 // {panel,x,y,born,kind} wrong-click feedback
    pops: [],                    // {id,born} found-marker pop animation
    hintPulse: null,             // {id,born} hint ring
    lastFoundLabel: '',
    message: '',
    messageBorn: 0,
    muted: false,
    frozen: false,               // screenshot mode: clock and animation held
    frozenT: 2.4,
    startedAt: 0,
  };
}

export function level(state) {
  return levelByIndex(state.levelIndex);
}

export function remaining(state) {
  return level(state).diffs.length - state.found.size;
}

export function heartsLeft(state) {
  return Math.max(0, CHALLENGE_HEARTS - state.mistakes);
}

/** Reset the per-room fields and enter play (or the start overlay). */
export function startRoom(state, levelIndex, mode, phase = 'playing') {
  state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, levelIndex));
  state.mode = mode;
  state.phase = phase;
  state.found = new Set();
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.mistakes = 0;
  state.hintsLeft = START_HINTS;
  state.hintsUsed = 0;
  state.elapsed = 0;
  state.timeLeft = TIMED_SECONDS;
  state.ripples = [];
  state.pops = [];
  state.hintPulse = null;
  state.lastFoundLabel = '';
  state.message = '';
  state.cursor = { panel: 0, x: 300, y: 256, visible: false };
  return state;
}

/**
 * Judge a mark at panel-space (x, y). Returns one of:
 * 'found' | 'already' | 'wrong' | 'ignored', mutating score/streak/hearts.
 */
export function judgeMark(state, x, y, now) {
  if (state.phase !== 'playing') return 'ignored';
  const diffs = level(state).diffs;
  let nearest = null, nearestDist = Infinity;
  for (const d of diffs) {
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < nearestDist) { nearestDist = dist; nearest = d; }
  }
  if (nearest && nearestDist <= nearest.r) {
    if (state.found.has(nearest.id)) return 'already';
    state.found.add(nearest.id);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const streakBonus = Math.min(200, (state.streak - 1) * 50);
    state.score += 300 + streakBonus;
    state.lastFoundLabel = nearest.label;
    state.pops.push({ id: nearest.id, born: now });
    if (remaining(state) === 0) {
      state.phase = 'complete';
      state.score += completionBonus(state);
    }
    return 'found';
  }
  state.streak = 0;
  state.mistakes += 1;
  state.score = Math.max(0, state.score - 75);
  if (state.mode === 'timed') state.timeLeft = Math.max(0, state.timeLeft - 5);
  if (state.mode === 'challenge' && heartsLeft(state) === 0) state.phase = 'gameover';
  if (state.mode === 'timed' && state.timeLeft <= 0) state.phase = 'gameover';
  return 'wrong';
}

export function completionBonus(state) {
  let bonus = 500;
  if (state.mode === 'timed') bonus += Math.round(state.timeLeft) * 10;
  if (state.mistakes === 0) bonus += 400;
  bonus += state.hintsLeft * 60;
  return bonus;
}

/** Stars for the complete overlay: 1 base, +1 tidy, +1 near-perfect. */
export function stars(state) {
  let s = 1;
  if (state.mistakes <= 2) s += 1;
  if (state.mistakes === 0 && state.hintsUsed === 0) s += 1;
  else if (state.mistakes <= 1 && state.hintsUsed <= 1) s += 1;
  return Math.min(3, s);
}

/** Spend a hint: pulse one unfound difference. Returns its id or null. */
export function useHint(state, now) {
  if (state.phase !== 'playing' || state.hintsLeft <= 0) return null;
  const open = level(state).diffs.filter((d) => !state.found.has(d.id));
  if (open.length === 0) return null;
  const pick = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 150);
  state.hintPulse = { id: pick.id, born: now };
  return pick.id;
}

/** Advance clocks by dt seconds; returns 'timeout' when timed mode expires. */
export function tick(state, dt) {
  if (state.phase !== 'playing' || state.frozen) return null;
  state.elapsed += dt;
  if (state.mode === 'timed') {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.phase = 'gameover';
      return 'timeout';
    }
  }
  return null;
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** The clock the HUD shows: countdown in timed mode, elapsed otherwise. */
export function displayClock(state) {
  return state.mode === 'timed' ? formatClock(state.timeLeft) : formatClock(state.elapsed);
}
