// Derby Warung Kopi — ball physics.
// One clear job: how the ball moves, bounces, rises on a shot, and crosses the line.

import { BALL_R, GOAL_DEPTH, GOAL_MOUTH, PITCH } from './config.js';

export function makeBall() {
  return {
    x: PITCH.x + PITCH.w / 2,
    y: PITCH.y + PITCH.h / 2,
    vx: 0,
    vy: 0,
    z: 0, // height above the grass: a shot rises, then drops back down
    vz: 0,
    radius: BALL_R,
    lastTouch: null, // 'home' | 'away' | null
    spin: 0,
  };
}

export function centreBall(ball) {
  ball.x = PITCH.x + PITCH.w / 2;
  ball.y = PITCH.y + PITCH.h / 2;
  ball.vx = 0;
  ball.vy = 0;
  ball.z = 0;
  ball.vz = 0;
  ball.lastTouch = null;
}

// Launch the ball toward a point: power in px/s, lift in px/s of upward velocity.
export function kickBall(ball, targetX, targetY, power, lift, teamKey) {
  const dx = targetX - ball.x;
  const dy = targetY - ball.y;
  const d = Math.hypot(dx, dy) || 1;
  ball.vx = (dx / d) * power;
  ball.vy = (dy / d) * power;
  ball.vz = lift;
  ball.lastTouch = teamKey;
}

function goalMouthTop() {
  return PITCH.y + PITCH.h / 2 - GOAL_MOUTH / 2;
}
function goalMouthBottom() {
  return PITCH.y + PITCH.h / 2 + GOAL_MOUTH / 2;
}

// Move the ball one step. Returns 'home' when the home team scored,
// 'away' when the away team scored, or null.
export function updateBall(ball, dt) {
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;
  if (ball.z > 0) ball.vz -= 620 * dt; // gravity pulls a rising shot back down
  if (ball.z <= 0) {
    ball.z = 0;
    if (ball.vz < -120) ball.vz = -ball.vz * 0.45; // a little bounce
    else ball.vz = 0;
  }
  const friction = Math.pow(0.42, dt); // grass slows the ball
  ball.vx *= friction;
  ball.vy *= friction;
  if (Math.hypot(ball.vx, ball.vy) < 6) {
    ball.vx = 0;
    ball.vy = 0;
  }
  ball.spin += Math.hypot(ball.vx, ball.vy) * dt * 0.02;

  const top = PITCH.y + ball.radius;
  const bottom = PITCH.y + PITCH.h - ball.radius;
  const inMouth = ball.y > goalMouthTop() && ball.y < goalMouthBottom();
  // Side walls, except the goal mouths where the ball flies into the net.
  if (ball.y < top) {
    ball.y = top;
    ball.vy = Math.abs(ball.vy) * 0.55;
  }
  if (ball.y > bottom) {
    ball.y = bottom;
    ball.vy = -Math.abs(ball.vy) * 0.55;
  }
  // Left goal line: the away team's goal is on the left, the home goal on the right.
  // A goal counts the moment the ball crosses the line inside the mouth.
  if (ball.x < PITCH.x) {
    if (inMouth && ball.z < 26) return 'away'; // ball crossed the home goal line
    ball.x = PITCH.x;
    ball.vx = Math.abs(ball.vx) * 0.4;
  }
  if (ball.x > PITCH.x + PITCH.w) {
    if (inMouth && ball.z < 26) return 'home';
    ball.x = PITCH.x + PITCH.w;
    ball.vx = -Math.abs(ball.vx) * 0.4;
  }
  if (ball.x < PITCH.x + ball.radius && !inMouth) {
    ball.x = PITCH.x + ball.radius;
    ball.vx = Math.abs(ball.vx) * 0.55;
  }
  if (ball.x > PITCH.x + PITCH.w - ball.radius && !inMouth) {
    ball.x = PITCH.x + PITCH.w - ball.radius;
    ball.vx = -Math.abs(ball.vx) * 0.55;
  }
  return null;
}

// A player meeting the ball: dribble it when slow, nudge it when running into it.
export function collidePlayerBall(player, ball, dt) {
  const dx = ball.x - player.x;
  const dy = ball.y - player.y;
  const dist = Math.hypot(dx, dy);
  const min = player.radius + ball.radius;
  if (dist >= min || dist === 0) return false;
  const nx = dx / dist;
  const ny = dy / dist;
  const speed = Math.hypot(player.vx, player.vy);
  const ballSpeed = Math.hypot(ball.vx, ball.vy);
  if (ball.z === 0 && ballSpeed < 190 && speed > 30) {
    // Dribble: the ball stays glued just ahead of the runner's feet.
    ball.x = player.x + nx * min;
    ball.y = player.y + ny * min;
    ball.vx = player.vx * 0.92;
    ball.vy = player.vy * 0.92;
  } else {
    // A firm touch: push the ball out of the player's body.
    ball.x = player.x + nx * min;
    ball.y = player.y + ny * min;
    const push = Math.max(60, speed * 0.55);
    ball.vx += nx * push * dt * 8;
    ball.vy += ny * push * dt * 8;
  }
  ball.lastTouch = player.team;
  player.hasBallTouch = 0.25;
  return true;
}

// Keep players inside the pitch (goalkeepers may step into their goal mouth).
export function clampPlayer(player) {
  const m = player.radius;
  player.x = Math.max(PITCH.x - GOAL_DEPTH + m, Math.min(PITCH.x + PITCH.w + GOAL_DEPTH - m, player.x));
  player.y = Math.max(PITCH.y + m, Math.min(PITCH.y + PITCH.h - m, player.y));
}
