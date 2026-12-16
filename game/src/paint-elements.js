// paint-elements.js — reusable procedural brushwork for the glasshouse:
// seeded randomness, leaves, fronds, lanterns, pots, the cat, and friends.
// Everything is Canvas 2D paths and gradients; there are no image assets.

/** Deterministic PRNG so both panels (and every screenshot) match exactly. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function softShadow(ctx, x, y, rx, ry, alpha = 0.28) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
  g.addColorStop(0, `rgba(10,18,14,${alpha})`);
  g.addColorStop(1, 'rgba(10,18,14,0)');
  ctx.save();
  ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y);
  ctx.beginPath(); ctx.arc(x, y, rx, 0, Math.PI * 2);
  ctx.fillStyle = g; ctx.fill();
  ctx.restore();
}

/** One pointed leaf from (x,y) toward angle, with a pale centre vein. */
export function leaf(ctx, x, y, len, wid, angle, fill, vein = 'rgba(255,255,240,0.35)') {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
  ctx.fillStyle = fill; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(2, 0); ctx.quadraticCurveTo(len * 0.5, -wid * 0.12, len - 3, 0);
  ctx.strokeStyle = vein; ctx.lineWidth = 1.1; ctx.stroke();
  ctx.restore();
}

/** A lush spray of leaves fanning from one root point. */
export function leafSpray(ctx, x, y, scale, colors, rng, count = 16, spread = 2.4, baseAngle = -Math.PI / 2) {
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const angle = baseAngle + (t - 0.5) * spread + (rng() - 0.5) * 0.22;
    const len = scale * (0.62 + rng() * 0.55) * (1 - Math.abs(t - 0.5) * 0.45);
    leaf(ctx, x + (rng() - 0.5) * 10, y + (rng() - 0.5) * 6, len, len * 0.17, angle,
      colors[Math.floor(rng() * colors.length)]);
  }
}

/** Arching palm frond: a curved rib with leaflets along it. */
export function palmFrond(ctx, x, y, len, angle, droop, colors, rng) {
  const steps = 14;
  let px = x, py = y, a = angle;
  const pts = [[px, py]];
  for (let i = 0; i < steps; i++) {
    a += droop / steps;
    px += Math.cos(a) * (len / steps);
    py += Math.sin(a) * (len / steps);
    pts.push([px, py]);
  }
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (const [qx, qy] of pts.slice(1)) ctx.lineTo(qx, qy);
  ctx.strokeStyle = colors[3]; ctx.lineWidth = 2.4; ctx.stroke();
  for (let i = 2; i < pts.length; i++) {
    const [qx, qy] = pts[i];
    const s = 1 - i / pts.length;
    leaf(ctx, qx, qy, 34 * s + 8, 4.5, angle + droop * (i / steps) + 0.85, colors[i % 3]);
    leaf(ctx, qx, qy, 34 * s + 8, 4.5, angle + droop * (i / steps) - 0.85, colors[(i + 1) % 3]);
  }
}

/** Terracotta pot with rim, band and soil. */
export function terracottaPot(ctx, x, y, w, h, tone = '#b45f38') {
  softShadow(ctx, x, y + h + 4, w * 0.62, 9, 0.3);
  const g = ctx.createLinearGradient(x - w / 2, y, x + w / 2, y);
  g.addColorStop(0, '#8a4226'); g.addColorStop(0.35, tone); g.addColorStop(1, '#7c3a20');
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w * 0.36, y + h); ctx.lineTo(x - w * 0.36, y + h);
  ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  rr(ctx, x - w / 2 - 4, y - 9, w + 8, 13, 4);
  ctx.fillStyle = '#c46a3e'; ctx.fill();
  ellipse(ctx, x, y - 3, w / 2 - 2, 6, '#4a3220');
  ctx.strokeStyle = 'rgba(255,220,180,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - w * 0.42, y + h * 0.45); ctx.lineTo(x + w * 0.42, y + h * 0.45); ctx.stroke();
}

/** Hanging paper lantern with radial glow; `hue` is the glass colour. */
export function lantern(ctx, x, y, r, hue, glowPrefix, pulse = 1, chainTo = 0) {
  ctx.strokeStyle = 'rgba(20,26,24,0.75)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, chainTo); ctx.lineTo(x, y - r - 6); ctx.stroke();
  const glow = ctx.createRadialGradient(x, y, 2, x, y, r * 3.4 * pulse);
  glow.addColorStop(0, `${glowPrefix}0.55)`);
  glow.addColorStop(0.45, `${glowPrefix}0.18)`);
  glow.addColorStop(1, `${glowPrefix}0)`);
  ctx.beginPath(); ctx.arc(x, y, r * 3.4 * pulse, 0, Math.PI * 2);
  ctx.fillStyle = glow; ctx.fill();
  const body = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, 2, x, y, r * 1.25);
  body.addColorStop(0, '#fff8e0'); body.addColorStop(0.45, hue); body.addColorStop(1, shade(hue, -46));
  ellipse(ctx, x, y, r * 0.86, r, null);
  ctx.fillStyle = body; ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,20,0.45)'; ctx.lineWidth = 1.2;
  for (const k of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(r * 0.86 * Math.cos(k * 1.9)) + 1, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rr(ctx, x - r * 0.42, y - r - 7, r * 0.84, 8, 3); ctx.fillStyle = '#3a2c1c'; ctx.fill();
  rr(ctx, x - r * 0.42, y + r - 1, r * 0.84, 8, 3); ctx.fillStyle = '#3a2c1c'; ctx.fill();
  ctx.strokeStyle = '#c94f38'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x, y + r + 7); ctx.lineTo(x, y + r + 20); ctx.stroke();
  ellipse(ctx, x, y + r + 24, 3.4, 6, '#c94f38');
}

/** Darken/lighten a #rrggbb colour by `amt` per channel. */
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, v + amt));
  const r = c((n >> 16) & 255), g = c((n >> 8) & 255), b = c(n & 255);
  return `rgb(${r},${g},${b})`;
}

/** Five-petal blossom with a golden heart. */
export function blossom(ctx, x, y, r, petal, heart = '#ffd166') {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ellipse(ctx, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.58, r * 0.42, petal);
  }
  ellipse(ctx, x, y, r * 0.34, r * 0.34, heart);
}

/** Butterfly (or night moth) with patterned wings; flap in [-1,1]. */
export function butterfly(ctx, x, y, s, wing, spot, flap = 0.4) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.25);
  const squash = 0.55 + Math.abs(flap) * 0.45;
  for (const dir of [-1, 1]) {
    ctx.save(); ctx.scale(dir * squash, 1);
    ellipse(ctx, s * 0.62, -s * 0.42, s * 0.66, s * 0.46, wing);
    ellipse(ctx, s * 0.5, s * 0.38, s * 0.5, s * 0.36, shade(wing, -26));
    ellipse(ctx, s * 0.72, -s * 0.48, s * 0.2, s * 0.15, spot);
    ellipse(ctx, s * 0.42, s * 0.4, s * 0.14, s * 0.11, spot);
    ctx.restore();
  }
  ellipse(ctx, 0, 0, s * 0.16, s * 0.72, '#2c2118');
  ellipse(ctx, 0, -s * 0.78, s * 0.22, s * 0.22, '#2c2118');
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 1.6;
  for (const dir of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(0, -s * 0.9);
    ctx.quadraticCurveTo(dir * s * 0.4, -s * 1.35, dir * s * 0.62, -s * 1.28); ctx.stroke();
    ellipse(ctx, dir * s * 0.62, -s * 1.28, 2.6, 2.6, spot);
  }
  ctx.restore();
}

/** Small round songbird perched facing left. */
export function songbird(ctx, x, y, s, body = '#4a90c4', belly = '#f2e3c4') {
  ellipse(ctx, x, y, s * 0.78, s * 0.62, body);
  ellipse(ctx, x - s * 0.28, y + s * 0.22, s * 0.48, s * 0.4, belly);
  ellipse(ctx, x - s * 0.62, y - s * 0.52, s * 0.44, s * 0.42, shade(body, 14));
  ctx.beginPath(); // wing
  ctx.moveTo(x - s * 0.1, y - s * 0.3);
  ctx.quadraticCurveTo(x + s * 0.75, y - s * 0.1, x + s * 0.62, y + s * 0.42);
  ctx.quadraticCurveTo(x + s * 0.1, y + s * 0.3, x - s * 0.1, y - s * 0.3);
  ctx.fillStyle = shade(body, -34); ctx.fill();
  ctx.beginPath(); // tail
  ctx.moveTo(x + s * 0.66, y + s * 0.1);
  ctx.lineTo(x + s * 1.35, y + s * 0.62); ctx.lineTo(x + s * 1.12, y + s * 0.82);
  ctx.lineTo(x + s * 0.5, y + s * 0.48); ctx.closePath();
  ctx.fillStyle = shade(body, -48); ctx.fill();
  ctx.beginPath(); // beak
  ctx.moveTo(x - s * 1.02, y - s * 0.52);
  ctx.lineTo(x - s * 1.34, y - s * 0.4); ctx.lineTo(x - s * 1.0, y - s * 0.32);
  ctx.closePath(); ctx.fillStyle = '#e8a13a'; ctx.fill();
  ellipse(ctx, x - s * 0.72, y - s * 0.6, s * 0.09, s * 0.09, '#14181c');
  ellipse(ctx, x - s * 0.75, y - s * 0.64, s * 0.035, s * 0.035, '#ffffff');
  ctx.strokeStyle = '#7a5a30'; ctx.lineWidth = 2;
  for (const dx of [-0.22, 0.18]) {
    ctx.beginPath(); ctx.moveTo(x + s * dx, y + s * 0.58); ctx.lineTo(x + s * dx, y + s * 0.92); ctx.stroke();
  }
}

/** Cat curled asleep; tailCurl = 1 wraps the tail left, -1 wraps it right. */
export function sleepingCat(ctx, x, y, s, fur = '#e8975a', tailCurl = 1) {
  softShadow(ctx, x, y + s * 0.52, s * 1.25, s * 0.3, 0.3);
  ellipse(ctx, x, y, s * 1.18, s * 0.62, fur);                    // curled body
  ellipse(ctx, x - s * 0.55, y - s * 0.28, s * 0.52, s * 0.46, shade(fur, 12)); // head
  for (const dir of [-1, 1]) {                                     // ears
    ctx.beginPath();
    ctx.moveTo(x - s * 0.55 + dir * s * 0.34, y - s * 0.62);
    ctx.lineTo(x - s * 0.55 + dir * s * 0.5, y - s * 1.02);
    ctx.lineTo(x - s * 0.55 + dir * s * 0.08, y - s * 0.74);
    ctx.closePath(); ctx.fillStyle = shade(fur, -8); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - s * 0.55 + dir * s * 0.32, y - s * 0.66);
    ctx.lineTo(x - s * 0.55 + dir * s * 0.42, y - s * 0.9);
    ctx.lineTo(x - s * 0.55 + dir * s * 0.16, y - s * 0.72);
    ctx.closePath(); ctx.fillStyle = '#f4b8c4'; ctx.fill();
  }
  ctx.strokeStyle = shade(fur, -52); ctx.lineWidth = s * 0.09; ctx.lineCap = 'round';
  for (const dx of [0.05, 0.42, 0.78]) {                           // back stripes
    ctx.beginPath();
    ctx.moveTo(x + s * dx, y - s * 0.52);
    ctx.quadraticCurveTo(x + s * (dx + 0.1), y - s * 0.2, x + s * dx, y + s * 0.08);
    ctx.stroke();
  }
  ctx.lineWidth = s * 0.07;                                        // closed eyes + nose
  for (const dx of [-0.78, -0.34]) {
    ctx.beginPath();
    ctx.arc(x + s * dx, y - s * 0.3, s * 0.13, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x - s * 0.62, y - s * 0.1); ctx.lineTo(x - s * 0.5, y - s * 0.1);
  ctx.lineTo(x - s * 0.56, y - s * 0.02); ctx.closePath();
  ctx.fillStyle = '#d96a7d'; ctx.fill();
  ellipse(ctx, x - s * 0.28, y + s * 0.42, s * 0.34, s * 0.16, shade(fur, 22)); // tucked paw
  // Tail: a thick striped arc whose curl direction is the difference.
  ctx.strokeStyle = fur; ctx.lineWidth = s * 0.3;
  ctx.beginPath();
  if (tailCurl > 0) ctx.arc(x + s * 0.42, y + s * 0.1, s * 0.78, Math.PI * 0.05, Math.PI * 0.95);
  else ctx.arc(x + s * 0.42, y + s * 0.1, s * 0.78, -Math.PI * 0.95, -Math.PI * 0.05);
  ctx.stroke();
  ctx.strokeStyle = shade(fur, -52); ctx.lineWidth = s * 0.3;
  ctx.setLineDash([s * 0.16, s * 0.34]);
  ctx.beginPath();
  if (tailCurl > 0) ctx.arc(x + s * 0.42, y + s * 0.1, s * 0.78, Math.PI * 0.2, Math.PI * 0.9);
  else ctx.arc(x + s * 0.42, y + s * 0.1, s * 0.78, -Math.PI * 0.9, -Math.PI * 0.2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineCap = 'butt';
}

/** Brass telescope on a wooden tripod; tilt rotates the tube. */
export function telescope(ctx, x, y, tilt = -0.62) {
  softShadow(ctx, x, y + 86, 52, 10, 0.3);
  ctx.strokeStyle = '#6e4526'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (const [dx, dy] of [[-38, 84], [0, 88], [38, 84]]) {
    ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x + dx, y + dy); ctx.stroke();
  }
  ctx.lineCap = 'butt';
  ellipse(ctx, x, y + 6, 9, 9, '#8a6a2a');
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  const tube = ctx.createLinearGradient(0, -13, 0, 13);
  tube.addColorStop(0, '#e8c476'); tube.addColorStop(0.5, '#b8862e'); tube.addColorStop(1, '#7d5a1c');
  rr(ctx, -62, -12, 104, 24, 9); ctx.fillStyle = tube; ctx.fill();
  rr(ctx, 34, -15, 16, 30, 5); ctx.fillStyle = '#8a6a2a'; ctx.fill();
  ellipse(ctx, 50, 0, 5, 13, '#bfe3f2');
  ellipse(ctx, 50, 0, 2.6, 8, '#5a9ec4');
  rr(ctx, -76, -6, 16, 12, 4); ctx.fillStyle = '#5a3d16'; ctx.fill();
  for (const bx of [-34, 2]) { rr(ctx, bx, -14, 7, 28, 3); ctx.fillStyle = '#6e4f18'; ctx.fill(); }
  ctx.restore();
}

/** Copper watering can with spout, rose head and arched handle. */
export function wateringCan(ctx, x, y, s = 1) {
  softShadow(ctx, x, y + 30 * s, 40 * s, 8 * s, 0.3);
  const g = ctx.createLinearGradient(x - 26 * s, y, x + 26 * s, y);
  g.addColorStop(0, '#8a4a26'); g.addColorStop(0.4, '#c97a42'); g.addColorStop(1, '#7d3f1e');
  rr(ctx, x - 26 * s, y - 16 * s, 52 * s, 46 * s, 9 * s);
  ctx.fillStyle = g; ctx.fill();
  ellipse(ctx, x, y - 16 * s, 26 * s, 7 * s, '#e09a5c');
  ellipse(ctx, x, y - 17 * s, 17 * s, 4.4 * s, '#4a2c14');
  ctx.strokeStyle = '#a85f30'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 22 * s, y + 12 * s);
  ctx.lineTo(x - 56 * s, y - 14 * s); ctx.stroke();               // spout
  ctx.beginPath(); ctx.arc(x + 4 * s, y - 14 * s, 24 * s, Math.PI, Math.PI * 2); ctx.stroke(); // handle
  ctx.lineCap = 'butt';
  ctx.save(); ctx.translate(x - 58 * s, y - 16 * s); ctx.rotate(-0.7);
  ellipse(ctx, 0, 0, 9 * s, 13 * s, '#8a4a26');
  ellipse(ctx, -2 * s, 0, 5 * s, 9 * s, '#c97a42');
  ctx.restore();
}

/** Stack of three cloth-bound books; topColour is a difference hook. */
export function bookStack(ctx, x, y, topColour = '#2a7a8c') {
  const books = [
    { w: 58, h: 13, c: '#7d3a4a', dx: 0 },
    { w: 52, h: 12, c: '#3a5a8c', dx: 3 },
    { w: 46, h: 12, c: topColour, dx: -2 },
  ];
  let cy = y;
  for (const b of books) {
    cy -= b.h;
    rr(ctx, x - b.w / 2 + b.dx, cy, b.w, b.h, 3);
    ctx.fillStyle = b.c; ctx.fill();
    rr(ctx, x - b.w / 2 + b.dx + 4, cy + 2.5, b.w - 8, b.h - 5, 2);
    ctx.fillStyle = '#f2e8d0'; ctx.fill();
    rr(ctx, x - b.w / 2 + b.dx, cy, 9, b.h, 3);
    ctx.fillStyle = shade(b.c.startsWith('#') ? b.c : '#888888', -30); ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,140,0.8)'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x - b.w / 2 + b.dx + 2, cy + 3); ctx.lineTo(x - b.w / 2 + b.dx + 7, cy + 3);
    ctx.moveTo(x - b.w / 2 + b.dx + 2, cy + b.h - 3); ctx.lineTo(x - b.w / 2 + b.dx + 7, cy + b.h - 3);
    ctx.stroke();
  }
}

/** Round wall clock; hourAngle/minuteAngle are difference hooks. */
export function wallClock(ctx, x, y, r, hourAngle, minuteAngle) {
  softShadow(ctx, x + 4, y + 6, r, r * 0.9, 0.22);
  ellipse(ctx, x, y, r, r, '#5a3d22');
  ellipse(ctx, x, y, r - 5, r - 5, '#c9a24a');
  ellipse(ctx, x, y, r - 9, r - 9, '#f7efda');
  ctx.fillStyle = '#3a2c1c';
  ctx.font = `bold ${Math.round(r * 0.42)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('12', x, y - r + 17);
  ctx.fillText('6', x, y + r - 16);
  ctx.fillText('3', x + r - 16, y + 1);
  ctx.fillText('9', x - r + 16, y + 1);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ellipse(ctx, x + Math.sin(a) * (r - 13), y - Math.cos(a) * (r - 13), 1.8, 1.8, '#8a6a3a');
  }
  ctx.strokeStyle = '#2c2118'; ctx.lineCap = 'round';
  ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(hourAngle) * r * 0.48, y - Math.cos(hourAngle) * r * 0.48); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(minuteAngle) * r * 0.72, y - Math.cos(minuteAngle) * r * 0.72); ctx.stroke();
  ctx.lineCap = 'butt';
  ellipse(ctx, x, y, 4, 4, '#c94f38');
}
