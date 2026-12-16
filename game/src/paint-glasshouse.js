// paint-glasshouse.js — paints one panel of the conservatory.
//
// paintScene(ctx, level, variant, t): variant 0 is the reference panel,
// variant 1 is its near-twin. Every element that the room registers as a
// difference (scenes.js) is drawn in altered form on variant 1 via alt(id);
// everything else uses the same seeded randomness on both panels, so the two
// pictures are pixel-identical apart from the registered differences.
// `t` is animation time in seconds; screenshot mode passes a frozen value.

import { PANEL_W, PANEL_H, hasDiff } from './scenes.js';
import {
  mulberry32, rr, ellipse, softShadow, leaf, leafSpray, palmFrond,
  terracottaPot, lantern, shade, blossom, butterfly, songbird,
  sleepingCat, telescope, wateringCan, bookStack, wallClock,
} from './paint-elements.js';

export function paintScene(ctx, level, variant, t) {
  const P = level.palette;
  const rng = mulberry32(level.seed);
  const alt = (id) => variant === 1 && hasDiff(level, id);

  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, PANEL_W, PANEL_H); ctx.clip();

  paintSky(ctx, level, P, rng, alt, t);
  paintDome(ctx, P);
  paintBackWall(ctx, P, rng);
  paintFloor(ctx, P, rng);
  paintHangingVines(ctx, level, P, rng, alt);
  paintLanterns(ctx, level, P, alt, t);
  paintClockAndSign(ctx, level, P, alt);
  paintBranchBird(ctx, P, alt, t);
  paintButterfly(ctx, level, P, alt, t);
  paintTallRightPlant(ctx, level, P, rng, alt);
  paintMonstera(ctx, P, rng);
  paintFountain(ctx, P, alt, t);
  telescope(ctx, 148, 352, alt('telescopeTilt') ? -0.18 : -0.62);
  paintBenchAndCat(ctx, P, alt, t);
  paintStoolBooks(ctx, P, alt);
  paintPots(ctx, level, P, rng);
  paintPond(ctx, P, rng, alt, t);
  if (!alt('wateringCan')) wateringCan(ctx, 378, 462, 1);
  paintForeground(ctx, P, rng);
  paintSparkles(ctx, level, P, rng, t);
  paintVignette(ctx, P);
  ctx.restore();
}

function paintSky(ctx, level, P, rng, alt, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 400);
  sky.addColorStop(0, P.sky[0]); sky.addColorStop(0.55, P.sky[1]); sky.addColorStop(1, P.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  if (P.night) {
    for (let i = 0; i < 130; i++) {
      const x = rng() * PANEL_W, y = rng() * 300, r = rng() * 1.7 + 0.4;
      ctx.globalAlpha = 0.35 + rng() * 0.65;
      ellipse(ctx, x, y, r, r, '#e8ecff');
    }
    ctx.globalAlpha = 1;
  } else {
    ctx.fillStyle = 'rgba(255,252,245,0.75)';
    for (const [cx, cy, s] of [[120, 70, 1], [430, 52, 0.8], [250, 118, 0.62], [540, 130, 0.55]]) {
      for (const [dx, dy, rx, ry] of [[0, 0, 52, 17], [-34, 6, 34, 13], [36, 7, 38, 14], [4, -12, 34, 15]]) {
        ellipse(ctx, cx + dx * s, cy + dy * s, rx * s, ry * s, 'rgba(255,252,245,0.75)');
      }
    }
  }

  // Sun (or moon) with a halo; the night room's moon phase is a difference.
  const halo = ctx.createRadialGradient(P.sunX, P.sunY, 4, P.sunX, P.sunY, P.sunR * 4.2);
  halo.addColorStop(0, P.night ? 'rgba(220,228,255,0.5)' : 'rgba(255,214,120,0.65)');
  halo.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.beginPath(); ctx.arc(P.sunX, P.sunY, P.sunR * 4.2, 0, Math.PI * 2);
  ctx.fillStyle = halo; ctx.fill();
  ellipse(ctx, P.sunX, P.sunY, P.sunR, P.sunR, P.sun);
  if (P.night) {
    ellipse(ctx, P.sunX - 9, P.sunY - 6, 6, 6, 'rgba(190,196,220,0.55)');
    ellipse(ctx, P.sunX + 11, P.sunY + 10, 4.4, 4.4, 'rgba(190,196,220,0.5)');
    ellipse(ctx, P.sunX + 4, P.sunY - 14, 3.4, 3.4, 'rgba(190,196,220,0.45)');
    if (alt('moonPhase')) {
      // Crescent: bite the disc with sky-coloured shadow.
      ellipse(ctx, P.sunX + 17, P.sunY - 7, P.sunR * 0.92, P.sunR * 0.92, P.sky[0]);
    }
  } else if (level.id === 'orchid') {
    ellipse(ctx, P.sunX, P.sunY, P.sunR * 0.72, P.sunR * 0.72, '#ffd98a');
  }

  // Distant garden hills and tree blobs seen through the glass.
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(140, 252, 300, 308);
  ctx.quadraticCurveTo(450, 356, 600, 288);
  ctx.lineTo(600, 400); ctx.lineTo(0, 400); ctx.closePath();
  ctx.fillStyle = P.hillFar; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 372);
  ctx.quadraticCurveTo(170, 306, 330, 356);
  ctx.quadraticCurveTo(480, 398, 600, 344);
  ctx.lineTo(600, 420); ctx.lineTo(0, 420); ctx.closePath();
  ctx.fillStyle = P.hill; ctx.fill();
  for (let i = 0; i < 26; i++) {
    const x = rng() * PANEL_W, y = 322 + rng() * 52, r = 13 + rng() * 22;
    ctx.globalAlpha = 0.5 + rng() * 0.4;
    ellipse(ctx, x, y, r, r * 0.78, i % 2 ? P.hill : P.leaf[3]);
  }
  ctx.globalAlpha = 1;
}

function paintDome(ctx, P) {
  // Curved iron ribs of the glass dome.
  ctx.strokeStyle = P.iron; ctx.lineWidth = 5;
  for (const k of [-1, -0.66, -0.33, 0, 0.33, 0.66, 1]) {
    ctx.beginPath();
    ctx.moveTo(300 + k * 298, 392);
    ctx.quadraticCurveTo(300 + k * 210, 96, 300 + k * 44, 8);
    ctx.stroke();
  }
  ctx.lineWidth = 4;
  for (const [y, sag] of [[64, 26], [138, 34], [222, 40], [312, 44]]) {
    ctx.beginPath();
    ctx.moveTo(2, y + sag);
    ctx.quadraticCurveTo(300, y - sag, 598, y + sag);
    ctx.stroke();
  }
  // Finial and glass sheen.
  ellipse(ctx, 300, 12, 9, 9, P.iron);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath();
  ctx.moveTo(88, 512); ctx.lineTo(268, 0); ctx.lineTo(348, 0); ctx.lineTo(196, 512);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.beginPath();
  ctx.moveTo(392, 512); ctx.lineTo(520, 40); ctx.lineTo(566, 40); ctx.lineTo(462, 512);
  ctx.closePath(); ctx.fill();
}

function paintBackWall(ctx, P, rng) {
  // Side pillars, centre pillar (holds the clock), arched doorway, balcony rail.
  for (const x of [8, 552]) {
    const g = ctx.createLinearGradient(x, 0, x + 40, 0);
    g.addColorStop(0, shade(P.stone, -26)); g.addColorStop(0.5, P.stone); g.addColorStop(1, shade(P.stone, -34));
    ctx.fillStyle = g; ctx.fillRect(x, 150, 40, 250);
    ctx.fillStyle = shade(P.stone, -18); ctx.fillRect(x - 3, 142, 46, 14);
    ctx.fillRect(x - 3, 386, 46, 14);
  }
  const cg = ctx.createLinearGradient(274, 0, 326, 0);
  cg.addColorStop(0, shade(P.stone, -22)); cg.addColorStop(0.5, P.stone); cg.addColorStop(1, shade(P.stone, -30));
  ctx.fillStyle = cg; ctx.fillRect(274, 138, 52, 262);
  ctx.fillStyle = shade(P.stone, -14); ctx.fillRect(268, 130, 64, 14);
  ctx.strokeStyle = 'rgba(60,50,40,0.25)'; ctx.lineWidth = 1.4;
  for (let y = 176; y < 396; y += 36) {
    ctx.beginPath(); ctx.moveTo(274, y); ctx.lineTo(326, y); ctx.stroke();
  }
  // Arched niches either side of the centre pillar, dark with foliage.
  for (const cx of [172, 428]) {
    ctx.beginPath();
    ctx.moveTo(cx - 56, 400); ctx.lineTo(cx - 56, 252);
    ctx.quadraticCurveTo(cx - 56, 196, cx, 196);
    ctx.quadraticCurveTo(cx + 56, 196, cx + 56, 252);
    ctx.lineTo(cx + 56, 400); ctx.closePath();
    ctx.fillStyle = P.leafDark; ctx.fill();
    ctx.strokeStyle = P.ironLight; ctx.lineWidth = 5; ctx.stroke();
    leafSpray(ctx, cx - 26, 398, 92, P.leaf, rng, 13, 2.0);
    leafSpray(ctx, cx + 30, 400, 76, P.leaf, rng, 11, 2.0);
  }
  // Balcony rail across the back.
  ctx.strokeStyle = P.iron; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(44, 306); ctx.lineTo(556, 306); ctx.stroke();
  ctx.lineWidth = 2.2;
  for (let x = 56; x < 556; x += 22) {
    if (x > 262 && x < 338) continue;
    ctx.beginPath(); ctx.moveTo(x, 306); ctx.lineTo(x, 340); ctx.stroke();
    ellipse(ctx, x, 322, 3.4, 3.4, P.ironLight);
  }
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(44, 340); ctx.lineTo(556, 340); ctx.stroke();
}

function paintFloor(ctx, P, rng) {
  const g = ctx.createLinearGradient(0, 392, 0, PANEL_H);
  g.addColorStop(0, P.floor[0]); g.addColorStop(1, P.floor[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 392, PANEL_W, PANEL_H - 392);
  ctx.strokeStyle = P.tile; ctx.lineWidth = 2; ctx.globalAlpha = 0.65;
  for (let i = 0; i <= 10; i++) {           // perspective grout lines
    const xTop = 60 + i * 48, xBot = -90 + i * 78;
    ctx.beginPath(); ctx.moveTo(xTop, 392); ctx.lineTo(xBot, PANEL_H); ctx.stroke();
  }
  for (const y of [408, 430, 458, 492]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Checker shading on alternate tiles.
  ctx.fillStyle = 'rgba(90,64,40,0.13)';
  for (let i = 0; i < 26; i++) {
    const x = rng() * PANEL_W, y = 398 + rng() * 106;
    ellipse(ctx, x, y, 16 + rng() * 26, 4 + rng() * 5, 'rgba(90,64,40,0.10)');
  }
  // Woven rug under the fountain.
  ellipse(ctx, 300, 470, 196, 38, '#7d3a4a');
  ellipse(ctx, 300, 470, 178, 33, '#96505e');
  ellipse(ctx, 300, 470, 150, 27, '#7d3a4a');
  ctx.strokeStyle = '#e8c476'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]);
  ctx.beginPath(); ctx.ellipse(300, 470, 164, 30, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
}

function paintHangingVines(ctx, level, P, rng, alt) {
  const vines = [
    { x: 128, len: 196, blooms: true },
    { x: 472, len: 158, blooms: level.id === 'orchid' },
    { x: 212, len: 118, blooms: false },
    { x: 388, len: 128, blooms: false },
  ];
  for (const v of vines) {
    ctx.strokeStyle = P.leaf[3]; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(v.x, -4);
    ctx.quadraticCurveTo(v.x + 14, v.len * 0.55, v.x - 4, v.len);
    ctx.stroke();
    const steps = Math.floor(v.len / 17);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const x = v.x + Math.sin(t * 2.4) * 9, y = t * v.len;
      leaf(ctx, x, y, 26 - t * 8, 7, i % 2 ? 0.5 : Math.PI - 0.5, P.leaf[i % 4]);
      leaf(ctx, x, y + 6, 20 - t * 6, 6, i % 2 ? Math.PI - 0.9 : 0.9, P.leaf[(i + 2) % 4]);
    }
    if (v.blooms && !(v.x === 128 && alt('vineFlowers'))) {
      for (const [dx, dy, r] of [[-14, 96, 11], [16, 128, 12], [-10, 162, 10], [12, 66, 9]]) {
        blossom(ctx, v.x + dx, dy, r, level.id === 'orchid' ? '#ff8fc0' : '#f4a7c3');
      }
    }
  }
  // Hanging baskets in the top corners.
  for (const x of [52, 548]) {
    ctx.strokeStyle = 'rgba(30,36,32,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 44); ctx.stroke();
    leafSpray(ctx, x, 62, 58, P.leaf, rng, 15, 2.9, Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(x - 30, 52); ctx.quadraticCurveTo(x, 92, x + 30, 52);
    ctx.closePath(); ctx.fillStyle = '#6e4a2c'; ctx.fill();
    ctx.strokeStyle = '#4c3018'; ctx.lineWidth = 2; ctx.stroke();
  }
}

function paintLanterns(ctx, level, P, alt, t) {
  const pulse = 1 + Math.sin(t * 2.1) * 0.05;
  const teal = '#2ec4b6', amber = '#ffb84d';
  const leftHue = level.id === 'cactus' && alt('lanternHue') ? teal : amber;
  const centreHue = level.id !== 'cactus' && alt('lanternHue') ? teal : amber;
  lantern(ctx, 105, 112, 24, leftHue, P.glow, pulse, 18);
  lantern(ctx, 300, 92, 27, centreHue, P.glow, 2 - pulse, 6);
  lantern(ctx, 495, 112, 24, amber, P.glow, pulse, 18);
}

function paintClockAndSign(ctx, level, P, alt) {
  // Clock on the centre pillar: 4:20 in the reference, 7:45 in the twin.
  const hour = alt('clockTime') ? (7.75 / 12) * Math.PI * 2 : (4.33 / 12) * Math.PI * 2;
  const minute = alt('clockTime') ? (45 / 60) * Math.PI * 2 : (20 / 60) * Math.PI * 2;
  wallClock(ctx, 300, 196, 34, hour, minute);

  // Wooden wayfinding sign on a post, left of the fern arch.
  ctx.fillStyle = P.woodDark; ctx.fillRect(77, 262, 10, 128);
  softShadow(ctx, 82, 394, 30, 7, 0.3);
  rr(ctx, 22, 228, 122, 48, 7);
  const g = ctx.createLinearGradient(0, 228, 0, 276);
  g.addColorStop(0, '#9a6a3e'); g.addColorStop(1, P.wood);
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(80,50,24,0.5)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(28, 244); ctx.lineTo(138, 244); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(28, 262); ctx.lineTo(138, 262); ctx.stroke();
  ellipse(ctx, 32, 236, 3, 3, '#4c3018'); ellipse(ctx, 134, 236, 3, 3, '#4c3018');
  ctx.fillStyle = '#fff3d8';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(alt('signText') ? P.signAlt : P.sign, 83, 253);
  leafSpray(ctx, 60, 396, 44, P.leaf, mulberry32(99), 9, 2.2);
}

function paintBranchBird(ctx, P, alt, t) {
  ctx.strokeStyle = '#5a3d22'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(604, 158);
  ctx.quadraticCurveTo(520, 188, 438, 216); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(512, 184);
  ctx.quadraticCurveTo(488, 160, 462, 152); ctx.stroke();
  ctx.lineCap = 'butt';
  const rng = mulberry32(4242);
  for (let i = 0; i < 12; i++) {
    const x = 448 + rng() * 148, y = 150 + rng() * 62;
    leaf(ctx, x, y, 30 + rng() * 16, 8, rng() * Math.PI * 2, P.leaf[i % 4]);
  }
  if (!alt('birdGone')) {
    const bob = Math.sin(t * 2.6) * 1.6;
    songbird(ctx, 468, 192 + bob, 21, P.night ? '#7d8fc4' : '#4a90c4');
  }
}

function paintButterfly(ctx, level, P, alt, t) {
  const bobY = Math.sin(t * 1.7) * 7, bobX = Math.cos(t * 1.3) * 6;
  const wing = alt('butterflyHue') ? '#8a5fd4' : (P.night ? '#c9a86a' : '#f28c3a');
  butterfly(ctx, 196 + bobX, 178 + bobY, 21, wing, '#fff3d8', Math.sin(t * 9) * 0.8);
  // A second, smaller companion that never changes.
  butterfly(ctx, 408 + Math.cos(t * 1.1) * 8, 150 + Math.sin(t * 1.9) * 6, 13,
    P.night ? '#8fb8d8' : '#5fb8a6', '#ffffff', Math.cos(t * 8) * 0.8);
}

function paintTallRightPlant(ctx, level, P, rng, alt) {
  if (level.id === 'cactus') {
    // Tall ribbed cactus with arms; a red bloom is the difference.
    softShadow(ctx, 525, 442, 44, 9, 0.32);
    terracottaPot(ctx, 525, 404, 62, 42, '#9a5a44');
    const green = '#2a7a5e';
    rr(ctx, 508, 306, 34, 106, 17); ctx.fillStyle = green; ctx.fill();
    rr(ctx, 478, 336, 20, 52, 10); ctx.fill();
    rr(ctx, 478, 376, 36, 18, 9); ctx.fill();
    rr(ctx, 550, 322, 20, 62, 10); ctx.fill();
    rr(ctx, 536, 372, 34, 18, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(220,255,230,0.4)'; ctx.lineWidth = 2;
    for (const x of [516, 525, 534]) {
      ctx.beginPath(); ctx.moveTo(x, 314); ctx.lineTo(x, 404); ctx.stroke();
    }
    ctx.fillStyle = '#e8f4dc';
    for (let i = 0; i < 26; i++) {
      ellipse(ctx, 512 + rng() * 28, 314 + rng() * 88, 1.5, 1.5, '#e8f4dc');
    }
    if (alt('cactusFlower')) blossom(ctx, 520, 330, 15, '#e84a5a', '#ffd166');
    // Small barrel cacti at its feet.
    for (const [x, r] of [[472, 17], [566, 13]]) {
      ellipse(ctx, x, 428 - r * 0.4, r, r * 0.92, '#35795a');
      blossom(ctx, x, 428 - r * 1.25, 7, '#ffd166', '#e8873a');
    }
    return;
  }
  if (level.id === 'orchid') {
    // Orchid in a glazed pot, arching stem of blooms (one fewer in the twin).
    terracottaPot(ctx, 492, 398, 58, 44, '#5a6e9a');
    leafSpray(ctx, 492, 402, 66, P.leaf, rng, 10, 2.3);
    ctx.strokeStyle = '#3a6e4a'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(492, 398);
    ctx.quadraticCurveTo(478, 318, 500, 248); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(492, 398);
    ctx.quadraticCurveTo(516, 336, 536, 292); ctx.stroke();
    const blooms = [[500, 248, 16], [488, 282, 15], [486, 316, 15], [492, 348, 13], [536, 292, 13], [526, 324, 12]];
    blooms.forEach(([x, y, r], i) => {
      if (alt('orchidCount') && i === 2) return;
      blossom(ctx, x, y, r, i % 2 ? '#ff8fc0' : '#f4a7e8', '#a83a6e');
    });
    return;
  }
  // Fern Hall: a potted palm.
  terracottaPot(ctx, 498, 396, 62, 46);
  ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(498, 400);
  ctx.quadraticCurveTo(492, 340, 500, 292); ctx.stroke();
  ctx.lineCap = 'butt';
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.42;
    palmFrond(ctx, 500, 292, 118, a, 0.85, P.leaf, rng);
  }
}

function paintMonstera(ctx, P, rng) {
  terracottaPot(ctx, 52, 448, 68, 54);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34;
    const len = 96 + rng() * 52;
    const x = 52 + Math.cos(a) * len, y = 452 + Math.sin(a) * len;
    ctx.strokeStyle = P.leaf[3]; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(52, 452);
    ctx.quadraticCurveTo(52 + Math.cos(a) * len * 0.5, 452 + Math.sin(a) * len * 0.6, x, y);
    ctx.stroke();
    ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2);
    ellipse(ctx, 0, 0, 27, 34, P.leaf[i % 4]);
    ctx.strokeStyle = 'rgba(240,255,240,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 30); ctx.stroke();
    ctx.restore();
  }
}

function paintFountain(ctx, P, alt, t) {
  const cx = 300;
  softShadow(ctx, cx, 466, 118, 16, 0.34);
  // Basin.
  ellipse(ctx, cx, 446, 108, 27, shade(P.stone, -30));
  ellipse(ctx, cx, 438, 108, 27, P.stone);
  ellipse(ctx, cx, 437, 94, 21, P.water);
  const shimmer = ctx.createRadialGradient(cx - 30, 430, 4, cx, 437, 96);
  shimmer.addColorStop(0, 'rgba(255,255,255,0.5)');
  shimmer.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.beginPath(); ctx.ellipse(cx, 437, 94, 21, 0, 0, Math.PI * 2);
  ctx.fillStyle = shimmer; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6;
  for (const r of [26, 48, 70]) {
    ctx.beginPath();
    ctx.ellipse(cx, 437, r + Math.sin(t * 2 + r) * 2, (r + Math.sin(t * 2 + r) * 2) * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Pedestal and upper tier.
  ctx.fillStyle = shade(P.stone, -12);
  ctx.beginPath();
  ctx.moveTo(cx - 15, 440); ctx.lineTo(cx - 10, 384); ctx.lineTo(cx + 10, 384); ctx.lineTo(cx + 15, 440);
  ctx.closePath(); ctx.fill();
  ellipse(ctx, cx, 386, 52, 13, shade(P.stone, -24));
  ellipse(ctx, cx, 381, 52, 13, P.stone);
  ellipse(ctx, cx, 380, 42, 9.5, P.water);
  ctx.fillRect(cx - 6, 340, 12, 42);
  ctx.fillStyle = shade(P.stone, -12); ctx.fillRect(cx - 6, 340, 12, 42);
  // Glowing orb on top — gold, or rose in the Orchid Dome twin.
  const orb = alt('fountainOrb') ? '#ff6e9a' : '#ffc84d';
  const glow = ctx.createRadialGradient(cx, 330, 2, cx, 330, 52);
  glow.addColorStop(0, `${P.glow}0.6)`); glow.addColorStop(1, `${P.glow}0)`);
  ctx.beginPath(); ctx.arc(cx, 330, 52, 0, Math.PI * 2); ctx.fillStyle = glow; ctx.fill();
  const og = ctx.createRadialGradient(cx - 5, 324, 2, cx, 330, 17);
  og.addColorStop(0, '#fff8e0'); og.addColorStop(0.5, orb); og.addColorStop(1, shade(orb, -50));
  ellipse(ctx, cx, 330, 14, 14, null); ctx.fillStyle = og; ctx.fill();
  // Falling water arcs, dashed and drifting with time.
  ctx.strokeStyle = 'rgba(210,240,255,0.85)'; ctx.lineWidth = 2.6;
  ctx.setLineDash([7, 6]); ctx.lineDashOffset = -t * 46;
  for (const dir of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(cx + dir * 10, 338);
    ctx.quadraticCurveTo(cx + dir * 40, 356, cx + dir * 42, 378); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + dir * 46, 388);
    ctx.quadraticCurveTo(cx + dir * 84, 404, cx + dir * 86, 434); ctx.stroke();
  }
  ctx.setLineDash([]);
  // Stone cherub-ish finials on the basin rim.
  for (const dir of [-1, 1]) {
    ellipse(ctx, cx + dir * 96, 424, 9, 11, shade(P.stone, -8));
    ellipse(ctx, cx + dir * 96, 410, 6.4, 6.4, P.stone);
  }
}

function paintBenchAndCat(ctx, P, alt, t) {
  softShadow(ctx, 452, 492, 86, 11, 0.32);
  // Back slats and frame.
  ctx.fillStyle = P.wood;
  for (const y of [398, 416, 434]) { rr(ctx, 390, y, 128, 11, 5); ctx.fill(); }
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(392, 392, 9, 98); ctx.fillRect(507, 392, 9, 98);
  ellipse(ctx, 396, 390, 7, 7, P.wood); ellipse(ctx, 511, 390, 7, 7, P.wood);
  // Seat cushion and legs.
  rr(ctx, 384, 448, 142, 15, 7);
  const cg = ctx.createLinearGradient(0, 448, 0, 463);
  cg.addColorStop(0, '#4a8a7d'); cg.addColorStop(1, '#33665a');
  ctx.fillStyle = cg; ctx.fill();
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(390, 463, 9, 27); ctx.fillRect(508, 463, 9, 27);
  ctx.fillRect(390, 478, 127, 6);
  // The cat, breathing slowly.
  const breathe = 1 + Math.sin(t * 1.4) * 0.018;
  ctx.save(); ctx.translate(462, 448); ctx.scale(1, breathe); ctx.translate(-462, -448);
  sleepingCat(ctx, 462, 428, 30, P.night ? '#c9c2d8' : '#e8975a', alt('catTail') ? -1 : 1);
  ctx.restore();
  // Little "Z z" of sleep.
  ctx.fillStyle = 'rgba(240,246,255,0.85)';
  ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const drift = (t * 7) % 18;
  ctx.globalAlpha = 1 - drift / 22;
  ctx.fillText('z', 428, 388 - drift);
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Z', 416, 372 - drift * 1.2);
  ctx.globalAlpha = 1;
}

function paintStoolBooks(ctx, P, alt) {
  softShadow(ctx, 542, 492, 36, 8, 0.3);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(520, 456, 7, 34); ctx.fillRect(558, 456, 7, 34);
  rr(ctx, 514, 448, 56, 10, 4); ctx.fillStyle = P.wood; ctx.fill();
  bookStack(ctx, 542, 448, alt('bookHue') ? '#c93a3a' : '#2a7a8c');
  // A teacup beside the books.
  ellipse(ctx, 520, 444, 10, 3.4, '#f2e8d0');
  ctx.beginPath();
  ctx.moveTo(512, 434); ctx.lineTo(528, 434); ctx.quadraticCurveTo(526, 444, 520, 444);
  ctx.quadraticCurveTo(514, 444, 512, 434); ctx.closePath();
  ctx.fillStyle = '#f7efda'; ctx.fill();
  ellipse(ctx, 520, 435, 7.4, 2.2, '#a85f30');
}

function paintPots(ctx, level, P, rng) {
  // Fern pot left of the fountain, flower pot right of the pond, corner pot.
  terracottaPot(ctx, 218, 424, 46, 36);
  leafSpray(ctx, 218, 428, 62, P.leaf, rng, 15, 2.6);
  terracottaPot(ctx, 568, 466, 44, 36, '#a85a7d');
  leafSpray(ctx, 568, 470, 48, P.leaf, rng, 12, 2.5);
  for (const [dx, dy] of [[-16, -38], [4, -48], [18, -34]]) {
    blossom(ctx, 568 + dx, 470 + dy, 9, P.accent === '#ffd166' ? '#ff8fc0' : P.accent);
  }
  terracottaPot(ctx, 118, 436, 40, 32);
  leafSpray(ctx, 118, 440, 52, P.leaf, rng, 13, 2.5);
  if (level.id !== 'cactus') {
    for (const [dx, dy] of [[-14, -34], [12, -42]]) blossom(ctx, 118 + dx, 440 + dy, 8, '#f4a7c3');
  }
}

function paintPond(ctx, P, rng, alt, t) {
  softShadow(ctx, 175, 494, 150, 20, 0.3);
  ellipse(ctx, 175, 480, 148, 31, shade(P.stone, -36));
  ellipse(ctx, 175, 477, 148, 31, shade(P.stone, -14));
  const wg = ctx.createRadialGradient(130, 466, 8, 175, 477, 150);
  wg.addColorStop(0, shade(P.water, 42)); wg.addColorStop(0.6, P.water); wg.addColorStop(1, shade(P.water, -40));
  ctx.beginPath(); ctx.ellipse(175, 477, 136, 26, 0, 0, Math.PI * 2);
  ctx.fillStyle = wg; ctx.fill();
  // Reflections of lantern light.
  for (const [x, w] of [[105, 26], [196, 18], [262, 22]]) {
    ctx.fillStyle = `${P.glow}0.35)`;
    ellipse(ctx, x + Math.sin(t * 1.8 + x) * 2, 478, w, 3.6, `${P.glow}0.35)`);
  }
  // Koi gliding under the surface — orange, or white-and-gold in the twin.
  const koiX = 150 + Math.sin(t * 0.55) * 10;
  const koiBody = alt('koiHue') ? '#f7efda' : '#f2762e';
  ctx.save(); ctx.translate(koiX, 486); ctx.rotate(Math.cos(t * 0.55) * 0.14);
  ellipse(ctx, 0, 0, 21, 7.4, koiBody);
  ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(31, -8); ctx.lineTo(31, 8); ctx.closePath();
  ctx.fillStyle = shade(koiBody, -26); ctx.fill();
  ellipse(ctx, -7, -1.6, 7.4, 4.6, alt('koiHue') ? '#e8a13a' : '#ffffff');
  ellipse(ctx, 6, 2, 5.4, 3.6, alt('koiHue') ? '#e8a13a' : shade(koiBody, -44));
  ellipse(ctx, -16, -2.4, 2, 2, '#14181c');
  ctx.restore();
  // Second small koi, identical in both panels.
  ellipse(ctx, 248, 468, 13, 4.8, '#f2b13a');
  ctx.beginPath(); ctx.moveTo(236, 468); ctx.lineTo(227, 462); ctx.lineTo(227, 474); ctx.closePath();
  ctx.fillStyle = '#d8942a'; ctx.fill();
  // Lily pads, one carrying the pink flower that may close.
  const pads = [[96, 470, 21], [206, 476, 24], [272, 484, 18], [150, 464, 15]];
  for (const [x, y, r] of pads) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.ellipse(x, y, r, r * 0.42, 0, 0.5, Math.PI * 2 - 0.5);
    ctx.closePath();
    ctx.fillStyle = '#2f7d4f'; ctx.fill();
    ctx.strokeStyle = 'rgba(220,255,220,0.4)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + r * 0.8, y - r * 0.2); ctx.stroke();
  }
  if (!alt('lilyFlower')) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ellipse(ctx, 206 + Math.cos(a) * 8, 470 + Math.sin(a) * 4.6, 7.6, 5.2, '#ff9ec4');
    }
    ellipse(ctx, 206, 470, 5.4, 4.4, '#ffd166');
  } else {
    ellipse(ctx, 206, 472, 6, 8, '#7da85a');   // closed bud
    ctx.strokeStyle = '#4a7a3a'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(206, 464); ctx.lineTo(206, 480); ctx.stroke();
  }
}

function paintForeground(ctx, P, rng) {
  // Dark framing leaves in the bottom corners for depth.
  leafSpray(ctx, -6, 524, 118, [P.leafDark, P.leaf[3], P.leafDark], rng, 11, 1.7, -Math.PI / 3.4);
  leafSpray(ctx, 610, 528, 92, [P.leafDark, P.leaf[3], P.leafDark], rng, 10, 1.6, -Math.PI + Math.PI / 3.4);
  leafSpray(ctx, 300, 528, 66, [P.leafDark, P.leaf[3]], rng, 7, 1.9);
}

function paintSparkles(ctx, level, P, rng, t) {
  // Pollen motes by day, fireflies by night.
  const n = P.night ? 34 : 22;
  for (let i = 0; i < n; i++) {
    const bx = rng() * PANEL_W, by = 90 + rng() * 360;
    const x = bx + Math.sin(t * 0.7 + i * 1.7) * 13;
    const y = by + Math.cos(t * 0.55 + i * 2.3) * 9;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + i * 2.9));
    if (P.night) {
      const g = ctx.createRadialGradient(x, y, 0.5, x, y, 11);
      g.addColorStop(0, `rgba(255,236,150,${0.85 * tw})`);
      g.addColorStop(1, 'rgba(255,236,150,0)');
      ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      ellipse(ctx, x, y, 2.1, 2.1, `rgba(255,248,190,${tw})`);
    } else {
      ctx.globalAlpha = 0.5 * tw;
      ellipse(ctx, x, y, 2.2, 2.2, level.id === 'orchid' ? '#ffd9a8' : '#fff8dc');
      ctx.globalAlpha = 1;
    }
  }
}

function paintVignette(ctx, P) {
  const g = ctx.createRadialGradient(300, 246, 210, 300, 256, 430);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, P.night ? 'rgba(4,6,20,0.42)' : 'rgba(30,20,10,0.26)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
