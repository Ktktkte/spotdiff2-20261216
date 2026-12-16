// input.js — mouse and keyboard for The Glasshouse at Dusk.
//
// Clicks are hit-tested against the HUD buttons registered by hud.js first,
// then against the two panels (converted to panel space for judgeMark).
// The keyboard drives a visible magnifier cursor across both panels.

import { PANEL_W, PANEL_H } from './scenes.js';
import { PANEL_X, PANEL_Y, buttons } from './hud.js';
import { startRoom, judgeMark, useHint, remaining } from './state.js';
import { playFound, playWrong, playHint, playClick, playWin, playLose, setMuted } from './audio.js';

export function attachInput(canvas, state, toView) {
  canvas.addEventListener('pointerdown', (ev) => {
    const { x, y } = toView(ev);
    handlePoint(state, x, y, performance.now());
  });
  window.addEventListener('keydown', (ev) => {
    if (handleKey(state, ev.key, performance.now())) ev.preventDefault();
  });
}

function applyAction(state, action, now) {
  switch (action.type) {
    case 'begin':
      startRoom(state, state.levelIndex, state.mode, 'playing');
      playClick();
      break;
    case 'level':
      startRoom(state, action.index, state.mode, state.phase === 'start' ? 'start' : 'playing');
      playClick();
      break;
    case 'mode':
      startRoom(state, state.levelIndex, action.mode, state.phase === 'start' ? 'start' : 'playing');
      playClick();
      break;
    case 'next':
      startRoom(state, (state.levelIndex + 1) % 3, state.mode, 'playing');
      playClick();
      break;
    case 'restart':
      startRoom(state, state.levelIndex, state.mode, 'playing');
      playClick();
      break;
    case 'pause':
      if (state.phase === 'playing') state.phase = 'paused';
      else if (state.phase === 'paused') state.phase = 'playing';
      playClick();
      break;
    case 'hint':
      if (useHint(state, now)) playHint();
      break;
    case 'mute':
      state.muted = !state.muted;
      setMuted(state.muted);
      if (!state.muted) playClick();
      break;
  }
}

export function handlePoint(state, x, y, now) {
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      applyAction(state, b.action, now);
      return;
    }
  }
  if (state.phase !== 'playing') return;
  for (let panel = 0; panel < 2; panel++) {
    const px = x - PANEL_X[panel], py = y - PANEL_Y;
    if (px >= 0 && px < PANEL_W && py >= 0 && py < PANEL_H) {
      markAt(state, panel, px, py, now);
      return;
    }
  }
}

function markAt(state, panel, x, y, now) {
  const before = remaining(state);
  const result = judgeMark(state, x, y, now);
  if (result === 'found') {
    if (remaining(state) === 0) playWin();
    else playFound(state.streak);
  } else if (result === 'wrong') {
    state.ripples.push({ panel, x, y, born: now });
    if (state.phase === 'gameover') playLose();
    else playWrong();
  } else if (result === 'already') {
    playClick();
  }
  return before;
}

const MOVE = {
  ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0],
  ArrowRight: [1, 0], d: [1, 0], D: [1, 0],
  ArrowUp: [0, -1], w: [0, -1], W: [0, -1],
  ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
};

export function handleKey(state, key, now) {
  if (MOVE[key]) {
    const [dx, dy] = MOVE[key];
    const step = 22;
    state.cursor.visible = true;
    let nx = state.cursor.x + dx * step;
    if (nx < 0 && state.cursor.panel === 1) { state.cursor.panel = 0; nx = PANEL_W + nx; }
    if (nx >= PANEL_W && state.cursor.panel === 0) { state.cursor.panel = 1; nx = nx - PANEL_W; }
    state.cursor.x = Math.max(8, Math.min(PANEL_W - 8, nx));
    state.cursor.y = Math.max(8, Math.min(PANEL_H - 8, state.cursor.y + dy * step));
    if (state.phase === 'start') applyAction(state, { type: 'begin' }, now);
    return true;
  }
  switch (key) {
    case 'Enter':
    case ' ':
      if (state.phase === 'start') applyAction(state, { type: 'begin' }, now);
      else if (state.phase === 'complete') applyAction(state, { type: 'next' }, now);
      else if (state.phase === 'gameover') applyAction(state, { type: 'restart' }, now);
      else if (state.phase === 'paused') applyAction(state, { type: 'pause' }, now);
      else {
        state.cursor.visible = true;
        markAt(state, state.cursor.panel, state.cursor.x, state.cursor.y, now);
      }
      return true;
    case 'h': case 'H':
      applyAction(state, { type: 'hint' }, now);
      return true;
    case 'p': case 'P':
    case 'Escape':
      applyAction(state, { type: 'pause' }, now);
      return true;
    case 'r': case 'R':
      applyAction(state, { type: 'restart' }, now);
      return true;
    case 'm': case 'M':
      applyAction(state, { type: 'mute' }, now);
      return true;
    case '1': case '2': case '3':
      applyAction(state, { type: 'level', index: Number(key) - 1 }, now);
      return true;
    default:
      return false;
  }
}
