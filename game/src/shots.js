// shots.js — deterministic screenshot scenes (?shot=cover|orchid|cactus|complete).
//
// Each preset freezes animation time, seeds a believable mid-game state
// (markers already found, several differences still hiding, HUD populated)
// and renders once. Used to capture screenshots/ from the real game code.

import { startRoom, level } from './state.js';

const PRESETS = {
  // Cover: Fern Hall, 3 found, 5 still hiding.
  cover: { level: 0, mode: 'relaxed', foundIdx: [0, 3, 6], score: 1450, streak: 3, mistakes: 1, hintsLeft: 3, elapsed: 47 },
  // Orchid Dome at dusk, timed mode counting down, 3 found.
  orchid: { level: 1, mode: 'timed', foundIdx: [1, 5, 7], score: 1325, streak: 2, mistakes: 1, hintsLeft: 2, elapsed: 52, timeLeft: 98 },
  // Cactus Night Wing, challenge mode, one heart spent, hint pulsing.
  cactus: { level: 2, mode: 'challenge', foundIdx: [0, 3, 5, 7], score: 1875, streak: 4, mistakes: 1, hintsLeft: 1, elapsed: 83, hint: true },
  // Room complete overlay over the fully-ringed dusk panels.
  complete: { level: 1, mode: 'relaxed', foundIdx: [0, 1, 2, 3, 4, 5, 6, 7], score: 3410, streak: 5, bestStreak: 5, mistakes: 1, hintsLeft: 2, elapsed: 96, phase: 'complete' },
};

export function applyShot(state, name) {
  const preset = PRESETS[name];
  if (!preset) return false;
  startRoom(state, preset.level, preset.mode, preset.phase || 'playing');
  const diffs = level(state).diffs;
  const count = preset.foundIdx.length;
  for (const i of preset.foundIdx) if (diffs[i]) state.found.add(diffs[i].id);
  state.score = preset.score;
  state.streak = preset.streak;
  state.bestStreak = preset.bestStreak || preset.streak;
  state.mistakes = preset.mistakes;
  state.hintsLeft = preset.hintsLeft;
  state.hintsUsed = 3 - preset.hintsLeft;
  state.elapsed = preset.elapsed;
  if (preset.timeLeft !== undefined) state.timeLeft = preset.timeLeft;
  state.lastFoundLabel = count > 0 ? diffs[preset.foundIdx[count - 1]].label : '';
  state.frozen = true;
  state.frozenT = 2.4;
  if (preset.hint) {
    const open = diffs.find((d) => !state.found.has(d.id));
    if (open) state.hintPulse = { id: open.id, born: 0 };
  }
  return true;
}

export function shotFromQuery(search) {
  const params = new URLSearchParams(search);
  return params.get('shot');
}
