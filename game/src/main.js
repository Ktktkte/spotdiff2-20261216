// main.js — boot and frame loop for The Glasshouse at Dusk.
//
// One 1280x720 canvas, scaled to fit the window while keeping its aspect.
// Normal play runs a requestAnimationFrame loop; ?shot=<preset> renders a
// single deterministic frame for screenshots (see shots.js).

import { createState, startRoom, tick } from './state.js';
import { drawFrame, VIEW_W, VIEW_H } from './hud.js';
import { attachInput } from './input.js';
import { applyShot, shotFromQuery } from './shots.js';
import { playLose } from './audio.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const state = createState();
const shot = shotFromQuery(window.location.search);
const isShot = shot ? applyShot(state, shot) : false;
if (!isShot) startRoom(state, 1, 'relaxed', 'start');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function toView(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((ev.clientY - rect.top) / rect.height) * VIEW_H,
  };
}
attachInput(canvas, state, toView);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (tick(state, dt) === 'timeout') playLose();
  const t = state.frozen ? state.frozenT : now / 1000;
  drawFrame(ctx, state, t, now);
  if (!isShot) requestAnimationFrame(frame);
}

if (isShot) {
  // Deterministic single frame; fonts are system fonts, so no wait needed.
  drawFrame(ctx, state, state.frozenT, 100000);
  document.title = `shot:${shot}`;
} else {
  requestAnimationFrame(frame);
}
