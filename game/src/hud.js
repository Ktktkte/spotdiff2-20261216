// hud.js — draws the whole frame: top HUD bar, the two glasshouse panels
// with found markers / hint pulses / magnifier cursor, the bottom bar, and
// the start / pause / complete / game-over overlays. Every clickable region
// drawn is registered in `buttons` for input.js to hit-test.

import { LEVELS, MODES, PANEL_W, PANEL_H } from './scenes.js';
import { paintScene } from './paint-glasshouse.js';
import { rr, ellipse } from './paint-elements.js';
import { level, remaining, heartsLeft, displayClock, formatClock, stars, completionBonus } from './state.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PANEL_Y = 112;
export const PANEL_X = [24, 656];

export const buttons = [];

const INK = '#f7efda';
const GOLD = '#e8c476';
const GOLD_DARK = '#b8862e';
const PANEL_BG = '#1d1830';
const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Segoe UI", system-ui, -apple-system, sans-serif';

function text(ctx, str, x, y, font, fill, align = 'left') {
  ctx.font = font; ctx.fillStyle = fill;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function pill(ctx, x, y, w, h, active, label, action, fontSize = 15) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  if (active) { g.addColorStop(0, '#f0d48a'); g.addColorStop(1, '#d9a84a'); }
  else { g.addColorStop(0, '#37304f'); g.addColorStop(1, '#2a2440'); }
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = active ? '#fff3d8' : 'rgba(232,196,118,0.45)';
  ctx.lineWidth = active ? 2 : 1.2; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1,
    `${active ? 'bold ' : ''}${fontSize}px ${SANS}`, active ? '#33240e' : INK, 'center');
  if (action) buttons.push({ x, y, w, h, action });
}

function heart(ctx, x, y, s, filled) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.85);
  ctx.bezierCurveTo(x - s * 1.25, y - s * 0.1, x - s * 0.62, y - s * 1.05, x, y - s * 0.38);
  ctx.bezierCurveTo(x + s * 0.62, y - s * 1.05, x + s * 1.25, y - s * 0.1, x, y + s * 0.85);
  ctx.closePath();
  ctx.fillStyle = filled ? '#ff5a76' : 'rgba(255,255,255,0.16)';
  ctx.fill();
  if (filled) {
    ctx.strokeStyle = '#ffd3dc'; ctx.lineWidth = 1.2; ctx.stroke();
    ellipse(ctx, x - s * 0.34, y - s * 0.42, s * 0.2, s * 0.13, 'rgba(255,255,255,0.65)');
  }
}

function star(ctx, x, y, r, filled) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.46 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? '#ffd166' : 'rgba(255,255,255,0.18)';
  ctx.fill();
  if (filled) { ctx.strokeStyle = '#fff3d8'; ctx.lineWidth = 1.6; ctx.stroke(); }
}

export function drawFrame(ctx, state, t, now) {
  buttons.length = 0;
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, '#241d3d'); bg.addColorStop(0.5, '#1a2436'); bg.addColorStop(1, '#12241f');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawTopBar(ctx, state);
  drawPanels(ctx, state, t, now);
  drawBottomBar(ctx, state);
  if (state.phase === 'start') drawStartOverlay(ctx, state);
  else if (state.phase === 'paused') drawPausedOverlay(ctx, state);
  else if (state.phase === 'complete') drawCompleteOverlay(ctx, state);
  else if (state.phase === 'gameover') drawGameOverOverlay(ctx, state);
}

function drawTopBar(ctx, state) {
  const lvl = level(state);
  const g = ctx.createLinearGradient(0, 0, 0, 104);
  g.addColorStop(0, '#2e2650'); g.addColorStop(1, '#1d1830');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, 104);
  ctx.fillStyle = GOLD; ctx.fillRect(0, 103, VIEW_W, 2);

  text(ctx, 'THE GLASSHOUSE AT DUSK', 24, 27, `bold 25px ${SERIF}`, GOLD);
  text(ctx, `Spot the Difference · ${lvl.name} — ${lvl.sub}`, 25, 54, `14.5px ${SANS}`, '#cfc6e8');

  // The big remaining counter, dead centre.
  const left = remaining(state);
  const cg = ctx.createLinearGradient(0, 10, 0, 58);
  cg.addColorStop(0, '#f7e3ac'); cg.addColorStop(1, '#e0aa4e');
  rr(ctx, 448, 10, 384, 48, 24);
  ctx.fillStyle = cg; ctx.fill();
  ctx.strokeStyle = '#fff8e0'; ctx.lineWidth = 2; ctx.stroke();
  const counter = left === 0 ? 'ALL DIFFERENCES FOUND!'
    : left === 1 ? '1 DIFFERENCE LEFT' : `${left} DIFFERENCES LEFT`;
  text(ctx, counter, 640, 35, `bold ${left === 0 ? 25 : 29}px ${SANS}`, '#33240e', 'center');

  // Stat blocks: timer / score / streak / hearts-or-misses.
  const stats = [
    { label: state.mode === 'timed' ? 'TIME LEFT' : 'TIME', value: displayClock(state),
      warn: state.mode === 'timed' && state.timeLeft <= 20 && state.phase === 'playing' },
    { label: 'SCORE', value: String(state.score) },
    { label: 'STREAK', value: state.streak > 1 ? `×${state.streak}` : '—' },
  ];
  stats.forEach((s, i) => {
    const x = 852 + i * 104;
    text(ctx, s.label, x + 46, 20, `bold 11px ${SANS}`, '#a99fd0', 'center');
    text(ctx, s.value, x + 46, 44, `bold 30px ${SANS}`, s.warn ? '#ff7a8a' : INK, 'center');
  });
  text(ctx, state.mode === 'challenge' ? 'HEARTS' : 'MISSES', 1210, 20, `bold 11px ${SANS}`, '#a99fd0', 'center');
  if (state.mode === 'challenge') {
    for (let i = 0; i < 3; i++) heart(ctx, 1182 + i * 28, 44, 11, i < heartsLeft(state));
  } else {
    text(ctx, String(state.mistakes), 1210, 44, `bold 30px ${SANS}`, INK, 'center');
  }

  // Row 2: room selector, mode selector, progress, hint.
  LEVELS.forEach((l, i) => {
    pill(ctx, 24 + i * 158, 66, 150, 30, i === state.levelIndex,
      `${i + 1} · ${l.name}`, { type: 'level', index: i }, 13);
  });
  MODES.forEach((m, i) => {
    pill(ctx, 512 + i * 126, 66, 118, 30, m.id === state.mode,
      m.name, { type: 'mode', mode: m.id }, 14.5);
  });
  text(ctx, `Found ${state.found.size} of ${lvl.diffs.length}`, 1012, 82,
    `bold 17px ${SANS}`, GOLD, 'center');
  const hintLabel = state.hintsLeft > 0 ? `HINT × ${state.hintsLeft}  (H)` : 'NO HINTS LEFT';
  pill(ctx, 1096, 66, 160, 30, false, hintLabel, { type: 'hint' }, 14.5);
}

function drawPanels(ctx, state, t, now) {
  const lvl = level(state);
  for (let panel = 0; panel < 2; panel++) {
    const x = PANEL_X[panel];
    ctx.save();
    rr(ctx, x - 3, PANEL_Y - 3, PANEL_W + 6, PANEL_H + 6, 14);
    ctx.fillStyle = GOLD_DARK; ctx.fill();
    rr(ctx, x - 1.5, PANEL_Y - 1.5, PANEL_W + 3, PANEL_H + 3, 12);
    ctx.fillStyle = '#fff3d8'; ctx.fill();
    ctx.beginPath(); ctx.rect(x, PANEL_Y, PANEL_W, PANEL_H); ctx.clip();
    ctx.translate(x, PANEL_Y);
    paintScene(ctx, lvl, panel, t);
    drawMarkers(ctx, state, panel, now);
    if (state.cursor.visible && state.cursor.panel === panel && state.phase === 'playing') {
      drawMagnifier(ctx, state.cursor.x, state.cursor.y);
    }
    ctx.restore();
    // Panel tag.
    const tag = panel === 0 ? 'ORIGINAL' : 'TWIN';
    rr(ctx, x + 12, PANEL_Y + 10, 92, 24, 12);
    ctx.fillStyle = 'rgba(20,16,36,0.72)'; ctx.fill();
    ctx.strokeStyle = 'rgba(232,196,118,0.7)'; ctx.lineWidth = 1.2; ctx.stroke();
    text(ctx, tag, x + 58, PANEL_Y + 23, `bold 12.5px ${SANS}`, GOLD, 'center');
  }
}

function drawMarkers(ctx, state, panel, now) {
  const lvl = level(state);
  for (const d of lvl.diffs) {
    if (!state.found.has(d.id)) continue;
    const pop = state.pops.find((p) => p.id === d.id);
    const age = pop ? Math.min(1, (now - pop.born) / 420) : 1;
    const scale = state.frozen ? 1 : 0.4 + 0.6 * (1 - Math.pow(1 - age, 3));
    const r = Math.max(26, d.r - 2) * scale;
    ctx.beginPath(); ctx.arc(d.x, d.y, r + 4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(20,16,36,0.55)'; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,248,224,0.9)'; ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 7]); ctx.stroke(); ctx.setLineDash([]);
    // Check badge at the ring's top-right.
    const bx = d.x + r * 0.72, by = d.y - r * 0.72;
    ellipse(ctx, bx, by, 12, 12, '#2a9d6e');
    ctx.strokeStyle = '#eafff2'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 5.5, by + 0.5); ctx.lineTo(bx - 1.5, by + 4.5); ctx.lineTo(bx + 6, by - 4.5);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke();
    ctx.lineCap = 'butt';
  }
  // Hint pulse: expanding rings around one unfound difference.
  if (state.hintPulse) {
    const d = lvl.diffs.find((q) => q.id === state.hintPulse.id);
    if (d && !state.found.has(d.id)) {
      const age = state.frozen ? 0.45 : ((now - state.hintPulse.born) % 1100) / 1100;
      for (const k of [0, 0.45]) {
        const p = (age + k) % 1;
        ctx.beginPath(); ctx.arc(d.x, d.y, 14 + p * 44, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(94,234,212,${0.95 * (1 - p)})`;
        ctx.lineWidth = 4; ctx.stroke();
      }
      ellipse(ctx, d.x, d.y, 4.5, 4.5, '#5eead4');
    }
  }
  // Wrong-click ripples on the panel that was clicked.
  for (const rip of state.ripples) {
    if (rip.panel !== panel) continue;
    const age = Math.min(1, (now - rip.born) / 650);
    if (age >= 1) continue;
    ctx.beginPath(); ctx.arc(rip.x, rip.y, 8 + age * 30, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,90,110,${0.9 * (1 - age)})`;
    ctx.lineWidth = 4; ctx.stroke();
    const s = 9;
    ctx.strokeStyle = `rgba(255,90,110,${1 - age})`; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(rip.x - s, rip.y - s); ctx.lineTo(rip.x + s, rip.y + s);
    ctx.moveTo(rip.x + s, rip.y - s); ctx.lineTo(rip.x - s, rip.y + s);
    ctx.stroke(); ctx.lineCap = 'butt';
  }
}

function drawMagnifier(ctx, x, y) {
  ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,248,224,0.14)'; ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,248,224,0.9)'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - 14, y); ctx.lineTo(x - 4, y);
  ctx.moveTo(x + 4, y); ctx.lineTo(x + 14, y);
  ctx.moveTo(x, y - 14); ctx.lineTo(x, y - 4);
  ctx.moveTo(x, y + 4); ctx.lineTo(x, y + 14);
  ctx.stroke();
  ctx.strokeStyle = GOLD_DARK; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 21, y + 21); ctx.lineTo(x + 40, y + 40); ctx.stroke();
  ctx.lineCap = 'butt';
}

function drawBottomBar(ctx, state) {
  const lvl = level(state);
  ctx.fillStyle = PANEL_BG; ctx.fillRect(0, 632, VIEW_W, VIEW_H - 632);
  ctx.fillStyle = GOLD; ctx.fillRect(0, 632, VIEW_W, 2);

  text(ctx, 'Click either picture to mark a difference', 24, 656, `bold 16px ${SANS}`, INK);
  text(ctx, 'Arrows/WASD + Enter · H hint · P pause · R restart · 1/2/3 rooms · M mute',
    24, 682, `13.5px ${SANS}`, '#a99fd0');
  text(ctx, state.lastFoundLabel ? `Found: ${state.lastFoundLabel}` : 'The twin hides its changes in plain sight…',
    24, 706, `italic 13.5px ${SERIF}`, '#8fd8b8');

  // Progress pips, centre.
  const total = lvl.diffs.length;
  const pipW = 30, startX = 640 - ((total - 1) * pipW) / 2;
  for (let i = 0; i < total; i++) {
    const x = startX + i * pipW;
    ellipse(ctx, x, 662, 11, 11, i < state.found.size ? '#2a9d6e' : 'rgba(255,255,255,0.14)');
    if (i < state.found.size) {
      ctx.beginPath();
      ctx.moveTo(x - 5, 662.5); ctx.lineTo(x - 1.4, 666.5); ctx.lineTo(x + 5.5, 657.5);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke();
      ctx.lineCap = 'butt';
    } else {
      text(ctx, '?', x, 663, `bold 13px ${SANS}`, '#a99fd0', 'center');
    }
  }
  text(ctx, `${state.found.size} found · ${remaining(state)} to go`, 640, 694,
    `bold 16px ${SANS}`, GOLD, 'center');

  pill(ctx, 892, 652, 118, 40, false, state.phase === 'paused' ? '▶ RESUME' : '❚❚ PAUSE',
    { type: 'pause' }, 15);
  pill(ctx, 1022, 652, 118, 40, false, '↻ RESTART', { type: 'restart' }, 15);
  pill(ctx, 1152, 652, 104, 40, false, state.muted ? 'SOUND OFF' : 'SOUND ON',
    { type: 'mute' }, 14);
}

function overlayCard(ctx, w, h) {
  ctx.fillStyle = 'rgba(12,10,26,0.55)';
  ctx.fillRect(0, 104, VIEW_W, VIEW_H - 104);
  const x = (VIEW_W - w) / 2, y = 104 + (VIEW_H - 104 - h) / 2;
  rr(ctx, x, y, w, h, 22);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#332a56'); g.addColorStop(1, '#1f1938');
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4; ctx.stroke();
  rr(ctx, x + 8, y + 8, w - 16, h - 16, 17);
  ctx.strokeStyle = 'rgba(232,196,118,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
  return { x, y, w, h };
}

function drawStartOverlay(ctx, state) {
  const { x, y, w } = overlayCard(ctx, 640, 452);
  const cx = x + w / 2;
  text(ctx, 'The Glasshouse at Dusk', cx, y + 58, `bold 40px ${SERIF}`, GOLD, 'center');
  text(ctx, '— SPOT THE DIFFERENCE —', cx, y + 96, `bold 15px ${SANS}`, '#cfc6e8', 'center');
  const lines = [
    'Two pictures of the same glasshouse room, side by side.',
    'The twin has quietly changed a handful of things:',
    'a lantern\'s colour, the clock\'s time, a missing bird…',
    '',
    'Click either picture to ring a difference in both.',
    'Wrong clicks cost points — and hearts in Challenge mode.',
    'Stuck? Press H for a hint. Three rooms await:',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, cx, y + 134 + i * 25, `16.5px ${SANS}`, INK, 'center');
  });
  text(ctx, '1 Fern Hall (morning) · 2 Orchid Dome (dusk) · 3 Cactus Night Wing',
    cx, y + 322, `bold 15.5px ${SANS}`, '#8fd8b8', 'center');
  pill(ctx, cx - 150, y + 348, 300, 54, true, 'BEGIN THE HUNT  ▶', { type: 'begin' }, 19);
  text(ctx, 'Mouse or keyboard · sound on for chimes', cx, y + 428, `13px ${SANS}`, '#a99fd0', 'center');
}

function drawPausedOverlay(ctx, state) {
  const { x, y, w } = overlayCard(ctx, 460, 300);
  const cx = x + w / 2;
  text(ctx, 'Paused', cx, y + 66, `bold 38px ${SERIF}`, GOLD, 'center');
  text(ctx, `${level(state).name} · ${remaining(state)} differences still hiding`,
    cx, y + 112, `16px ${SANS}`, INK, 'center');
  pill(ctx, cx - 130, y + 142, 260, 50, true, 'RESUME  ▶', { type: 'pause' }, 18);
  pill(ctx, cx - 130, y + 206, 260, 44, false, 'RESTART ROOM', { type: 'restart' }, 16);
}

function drawCompleteOverlay(ctx, state) {
  const lvl = level(state);
  const { x, y, w } = overlayCard(ctx, 600, 470);
  const cx = x + w / 2;
  text(ctx, `${lvl.name} Complete!`, cx, y + 54, `bold 36px ${SERIF}`, GOLD, 'center');
  const s = stars(state);
  for (let i = 0; i < 3; i++) star(ctx, cx - 62 + i * 62, y + 108, 27, i < s);
  const rows = [
    ['Differences found', `${lvl.diffs.length} of ${lvl.diffs.length}`],
    ['Time', formatClock(state.elapsed)],
    ['Mistakes', String(state.mistakes)],
    ['Hints used', String(state.hintsUsed)],
    ['Best streak', `×${Math.max(1, state.bestStreak)}`],
    ['Completion bonus', `+${completionBonus(state)}`],
  ];
  rows.forEach(([k, v], i) => {
    const ry = y + 156 + i * 31;
    text(ctx, k, cx - 190, ry, `16px ${SANS}`, '#cfc6e8');
    text(ctx, v, cx + 190, ry, `bold 16.5px ${SANS}`, INK, 'right');
    if (i < rows.length - 1) {
      ctx.strokeStyle = 'rgba(232,196,118,0.2)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx - 190, ry + 15); ctx.lineTo(cx + 190, ry + 15); ctx.stroke();
    }
  });
  text(ctx, `SCORE  ${state.score}`, cx, y + 356, `bold 30px ${SANS}`, GOLD, 'center');
  const isLast = state.levelIndex >= LEVELS.length - 1;
  pill(ctx, cx - 268, y + 386, 258, 50, true,
    isLast ? 'BACK TO FERN HALL  ▶' : 'NEXT ROOM  ▶', { type: 'next' }, 17);
  pill(ctx, cx + 10, y + 386, 258, 50, false, 'PLAY THIS ROOM AGAIN', { type: 'restart' }, 16);
}

function drawGameOverOverlay(ctx, state) {
  const lvl = level(state);
  const { x, y, w } = overlayCard(ctx, 560, 420);
  const cx = x + w / 2;
  text(ctx, state.mode === 'timed' ? 'Time\'s Up!' : 'Out of Hearts!', cx, y + 60,
    `bold 38px ${SERIF}`, '#ff8fa0', 'center');
  text(ctx, `The ${lvl.name} twin keeps ${remaining(state)} secret${remaining(state) === 1 ? '' : 's'}… for now.`,
    cx, y + 108, `16.5px ${SANS}`, INK, 'center');
  text(ctx, `Found ${state.found.size} of ${lvl.diffs.length} · Score ${state.score}`,
    cx, y + 146, `bold 19px ${SANS}`, GOLD, 'center');
  const missed = lvl.diffs.filter((d) => !state.found.has(d.id)).slice(0, 3);
  text(ctx, 'Still hiding:', cx, y + 190, `bold 14px ${SANS}`, '#a99fd0', 'center');
  missed.forEach((d, i) => {
    text(ctx, `· ${d.label}`, cx, y + 218 + i * 26, `15px ${SANS}`, '#cfc6e8', 'center');
  });
  pill(ctx, cx - 248, y + 322, 238, 50, true, 'TRY AGAIN  ▶', { type: 'restart' }, 17);
  pill(ctx, cx + 10, y + 322, 238, 50, false, 'RELAXED MODE', { type: 'mode', mode: 'relaxed' }, 16);
}
