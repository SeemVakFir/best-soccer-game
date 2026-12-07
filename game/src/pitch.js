// Derby Warung Kopi — the pitch and the kampung around it.
// One clear job: draw the field, the goals, the crowd, the stalls and the cat.

import { GOAL_DEPTH, GOAL_MOUTH, PITCH, VIEW_H, VIEW_W } from './config.js';

const CROWD_COLORS = ['#ffd23f', '#ff8fa3', '#7ee081', '#8ecae6', '#f4a261', '#e07a5f', '#b5838d', '#ffffff'];
const SKIN = ['#c68e5f', '#8d5524', '#e0ac69', '#a0663a'];

export function makeCrowd() {
  const crowd = [];
  const rand = (seed) => {
    let s = seed;
    return () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
  };
  const rnd = rand(20261207);
  // Dots packed along the top, bottom and sides of the pitch.
  for (let x = PITCH.x - 70; x < PITCH.x + PITCH.w + 70; x += 26) {
    crowd.push({ x: x + rnd() * 8, y: PITCH.y - 34 - rnd() * 26, c: CROWD_COLORS[Math.floor(rnd() * CROWD_COLORS.length)], ph: rnd() * 6.28, s: SKIN[Math.floor(rnd() * SKIN.length)] });
    crowd.push({ x: x + rnd() * 8, y: PITCH.y + PITCH.h + 34 + rnd() * 26, c: CROWD_COLORS[Math.floor(rnd() * CROWD_COLORS.length)], ph: rnd() * 6.28, s: SKIN[Math.floor(rnd() * SKIN.length)] });
  }
  for (let y = PITCH.y + 10; y < PITCH.y + PITCH.h; y += 26) {
    crowd.push({ x: PITCH.x - 46 - rnd() * 26, y: y + rnd() * 8, c: CROWD_COLORS[Math.floor(rnd() * CROWD_COLORS.length)], ph: rnd() * 6.28, s: SKIN[Math.floor(rnd() * SKIN.length)] });
    crowd.push({ x: PITCH.x + PITCH.w + 46 + rnd() * 26, y: y + rnd() * 8, c: CROWD_COLORS[Math.floor(rnd() * CROWD_COLORS.length)], ph: rnd() * 6.28, s: SKIN[Math.floor(rnd() * SKIN.length)] });
  }
  return crowd;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawNet(ctx, x, y, w, h, flip) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 6; i++) {
    const px = x + (w / 6) * i;
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h);
    ctx.stroke();
  }
  for (let j = 0; j <= 4; j++) {
    const py = y + (h / 4) * j;
    ctx.beginPath();
    ctx.moveTo(x, py);
    ctx.lineTo(x + w, py);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGoal(ctx, side) {
  // side: -1 goal on the left, +1 goal on the right.
  const cy = PITCH.y + PITCH.h / 2;
  const top = cy - GOAL_MOUTH / 2;
  const gx = side === -1 ? PITCH.x - GOAL_DEPTH : PITCH.x + PITCH.w;
  const gw = GOAL_DEPTH;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(gx - 2, top - 2, gw + 4, GOAL_MOUTH + 4);
  drawNet(ctx, gx, top, gw, GOAL_MOUTH, side);
  // Posts.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(gx, top, 5, 0, Math.PI * 2);
  ctx.arc(gx, top + GOAL_MOUTH, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(gx, top);
  ctx.lineTo(side === -1 ? gx - gw : gx + gw, top);
  ctx.lineTo(side === -1 ? gx - gw : gx + gw, top + GOAL_MOUTH);
  ctx.lineTo(gx, top + GOAL_MOUTH);
  ctx.stroke();
}

function drawStall(ctx, x, y, title, sub, awning) {
  ctx.save();
  ctx.translate(x, y);
  // Awning: red-and-white stripes, warung style.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? awning : '#f5f0e6';
    ctx.fillRect(i * 16, 0, 16, 14);
  }
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(4, 14, 88, 40);
  ctx.fillStyle = '#f5f0e6';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 48, 32);
  ctx.font = '11px sans-serif';
  ctx.fillStyle = '#ffd23f';
  ctx.fillText(sub, 48, 47);
  ctx.restore();
}

function drawGerobak(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#8d5524';
  ctx.fillRect(0, 0, 74, 30);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(0, 0, 74, 10);
  ctx.fillStyle = '#f5f0e6';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BAKSO', 37, 24);
  ctx.fillStyle = '#333';
  ctx.beginPath();
  ctx.arc(14, 34, 8, 0, Math.PI * 2);
  ctx.arc(60, 34, 8, 0, Math.PI * 2);
  ctx.fill();
  // Steam curling off the pot.
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(30, -2);
  ctx.quadraticCurveTo(34, -12, 30, -20);
  ctx.moveTo(44, -2);
  ctx.quadraticCurveTo(48, -12, 44, -20);
  ctx.stroke();
  ctx.restore();
}

function drawCat(ctx, x, y, t) {
  // Mpus the orange cat, asleep by the corner flag, tail flicking.
  ctx.save();
  ctx.translate(x, y);
  const flick = Math.sin(t * 1.4) * 4;
  ctx.strokeStyle = '#e07b39';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, 8);
  ctx.quadraticCurveTo(-26, 10, -28, 2 + flick);
  ctx.stroke();
  ctx.fillStyle = '#e07b39';
  ctx.beginPath();
  ctx.ellipse(0, 6, 16, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(13, -2, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8, -8);
  ctx.lineTo(10, -14);
  ctx.lineTo(13, -8);
  ctx.closePath();
  ctx.moveTo(14, -9);
  ctx.lineTo(17, -14);
  ctx.lineTo(19, -8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(4, -3);
  ctx.lineTo(9, -3);
  ctx.moveTo(4, 1);
  ctx.lineTo(9, 1);
  ctx.stroke();
  ctx.restore();
}

export function drawPitch(ctx, crowd, excitement, t) {
  // Night-court asphalt around the pitch.
  ctx.fillStyle = '#233020';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // The grass: mowing stripes, kampung-futsal green.
  const stripeW = PITCH.w / 12;
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#3d8b40' : '#357a38';
    ctx.fillRect(PITCH.x + i * stripeW, PITCH.y, stripeW + 1, PITCH.h);
  }
  // Chalk lines.
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.beginPath();
  ctx.moveTo(PITCH.x + PITCH.w / 2, PITCH.y);
  ctx.lineTo(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2, 72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2, 4, 0, Math.PI * 2);
  ctx.fill();
  // Penalty boxes and corner arcs.
  ctx.strokeRect(PITCH.x, PITCH.y + PITCH.h / 2 - 110, 120, 220);
  ctx.strokeRect(PITCH.x + PITCH.w - 120, PITCH.y + PITCH.h / 2 - 110, 120, 220);
  ctx.strokeRect(PITCH.x, PITCH.y + PITCH.h / 2 - 62, 52, 124);
  ctx.strokeRect(PITCH.x + PITCH.w - 52, PITCH.y + PITCH.h / 2 - 62, 52, 124);
  for (const [cx, cy, a0] of [
    [PITCH.x, PITCH.y, 0],
    [PITCH.x + PITCH.w, PITCH.y, Math.PI / 2],
    [PITCH.x + PITCH.w, PITCH.y + PITCH.h, Math.PI],
    [PITCH.x, PITCH.y + PITCH.h, -Math.PI / 2],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 16, a0, a0 + Math.PI / 2);
    ctx.stroke();
  }
  drawGoal(ctx, -1);
  drawGoal(ctx, 1);

  // String lights over the top of the court.
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(60, 66);
  ctx.quadraticCurveTo(VIEW_W / 2, 92, VIEW_W - 60, 66);
  ctx.stroke();
  const bulbColors = ['#ffd23f', '#ff8fa3', '#7ee081'];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const bx = 60 + (VIEW_W - 120) * u;
    const by = 66 + Math.sin(u * Math.PI) * 22;
    ctx.fillStyle = bulbColors[i % 3];
    ctx.beginPath();
    ctx.arc(bx, by, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // The crowd: every dot bobs, and jumps when the excitement spikes after a goal.
  for (const fan of crowd) {
    const jump = excitement * (6 + 10 * Math.abs(Math.sin(t * 7 + fan.ph)));
    const bob = Math.sin(t * 2 + fan.ph) * 1.5;
    ctx.fillStyle = fan.s;
    ctx.beginPath();
    ctx.arc(fan.x, fan.y - 7 - jump - bob, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = fan.c;
    ctx.beginPath();
    ctx.arc(fan.x, fan.y - jump - bob, 7, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(fan.x - 7, fan.y - jump - bob, 14, 8);
  }

  // Stalls and the cart: the warung economy around the court.
  drawStall(ctx, 8, 8, 'WARUNG SENJA', 'ES TEH 5RB', '#d8402f');
  drawStall(ctx, VIEW_W - 108, 8, 'GORENGAN', 'ANGET TERUS', '#2456c8');
  drawGerobak(ctx, VIEW_W - 96, VIEW_H - 56);
  drawCat(ctx, PITCH.x + 26, PITCH.y + PITCH.h - 6, t);
}
