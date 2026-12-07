// Derby Warung Kopi — player AI.
// One clear job: decide where every player who is not user-controlled runs,
// and when the AI takes a shot or a pass.

import { GOAL_MOUTH, PITCH, TEAMS } from './config.js';
import { kickBall } from './physics.js';

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function moveToward(player, tx, ty, dt, speedScale = 1) {
  const dx = tx - player.x;
  const dy = ty - player.y;
  const d = Math.hypot(dx, dy);
  if (d < 4) {
    player.vx *= 0.8;
    player.vy *= 0.8;
    return;
  }
  const tired = 0.55 + 0.45 * (player.stamina / 100);
  const sp = player.speed * speedScale * tired;
  player.vx = (dx / d) * sp;
  player.vy = (dy / d) * sp;
  player.x += player.vx * dt;
  player.y += player.vy * dt;
}

function nearestOpponentGoal(player) {
  const dir = TEAMS[player.team].attack;
  return {
    x: dir === 1 ? PITCH.x + PITCH.w : PITCH.x,
    y: PITCH.y + PITCH.h / 2,
  };
}

function nearestOwnGoal(player) {
  const dir = TEAMS[player.team].attack;
  return {
    x: dir === 1 ? PITCH.x : PITCH.x + PITCH.w,
    y: PITCH.y + PITCH.h / 2,
  };
}

// Where a player should stand when his team does not have the ball.
function defensiveSpot(player, ball, teammates, opponents) {
  const own = nearestOwnGoal(player);
  if (player.role === 'GK') {
    // The keeper shuffles along his line, tracking the ball.
    return {
      x: own.x + (TEAMS[player.team].attack === 1 ? 26 : -26),
      y: clamp(ball.y, PITCH.y + PITCH.h / 2 - 90, PITCH.y + PITCH.h / 2 + 90),
    };
  }
  // Stay goal-side of the ball, between the ball and our own goal.
  const gx = own.x;
  const gy = PITCH.y + PITCH.h / 2;
  const t = player.role === 'DEF' ? 0.42 : 0.62;
  return {
    x: clamp(ball.x + (gx - ball.x) * t + (player.homeX - (PITCH.x + PITCH.w / 2)) * 0.25, PITCH.x + 20, PITCH.x + PITCH.w - 20),
    y: clamp(ball.y + (gy - ball.y) * t * 0.5 + (player.homeY - (PITCH.y + PITCH.h / 2)) * 0.35, PITCH.y + 24, PITCH.y + PITCH.h - 24),
  };
}

// Where a player should stand when his team has the ball.
function attackingSpot(player, ball) {
  const goal = nearestOpponentGoal(player);
  if (player.role === 'GK') {
    return { x: player.homeX, y: clamp(ball.y * 0.4 + player.homeY * 0.6, PITCH.y + 60, PITCH.y + PITCH.h - 60) };
  }
  // Spread out and push up: forwards make runs toward the goal.
  const push = player.role === 'FWD' ? 0.3 : 0.12;
  return {
    x: clamp(player.homeX + (goal.x - player.homeX) * push + (ball.x - (PITCH.x + PITCH.w / 2)) * 0.25, PITCH.x + 24, PITCH.x + PITCH.w - 24),
    y: clamp(player.homeY + (ball.y - player.homeY) * 0.18, PITCH.y + 24, PITCH.y + PITCH.h - 24),
  };
}

function bestPassTarget(player, teammates, ball) {
  const goal = nearestOpponentGoal(player);
  let best = null;
  let bestScore = -Infinity;
  for (const mate of teammates) {
    if (mate === player) continue;
    const forward = (mate.x - player.x) * TEAMS[player.team].attack;
    const toGoal = Math.hypot(goal.x - mate.x, goal.y - mate.y);
    const score = forward * 1.4 - toGoal * 0.9 - Math.hypot(mate.x - ball.x, mate.y - ball.y) * 0.2;
    if (score > bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  return best;
}

// One AI step for a single player. `controlled` is the user-controlled player (or null).
export function updateAIPlayer(player, ctx, dt) {
  const { ball, squads, controlled } = ctx;
  if (player === controlled) return;
  player.kickCooldown = Math.max(0, player.kickCooldown - dt);
  const teammates = squads[player.team];
  const opponents = squads[player.team === 'home' ? 'away' : 'home'];
  const myDist = Math.hypot(ball.x - player.x, ball.y - player.y);
  const myTeamHasBall = ball.lastTouch === player.team;

  // The closest outfield player on the defending team presses the ball carrier.
  const myPresser = teammates
    .filter((p) => p.role !== 'GK')
    .sort((a, b) => Math.hypot(ball.x - a.x, ball.y - a.y) - Math.hypot(ball.x - b.x, ball.y - b.y))[0];

  if (player.role === 'GK') {
    const spot = myTeamHasBall ? attackingSpot(player, ball) : defensiveSpot(player, ball, teammates, opponents);
    moveToward(player, spot.x, spot.y, dt, 0.9);
  } else if (!myTeamHasBall && player === myPresser && myDist < 320) {
    // Press! Chase the ball carrier and try to win it back.
    moveToward(player, ball.x, ball.y, dt, 1.08);
  } else {
    const spot = myTeamHasBall ? attackingSpot(player, ball) : defensiveSpot(player, ball, teammates, opponents);
    moveToward(player, spot.x, spot.y, dt, 0.85);
  }

  // With the ball at his feet, the AI picks a moment: shoot close in, else pass.
  if (myDist < player.radius + ball.radius + 6 && player.kickCooldown <= 0 && ball.z === 0) {
    const goal = nearestOpponentGoal(player);
    const distGoal = Math.hypot(goal.x - ball.x, goal.y - ball.y);
    const mate = bestPassTarget(player, teammates, ball);
    if (distGoal < 260 && (player.role === 'FWD' || Math.random() < 0.5)) {
      const aimY = goal.y + (Math.random() * 70 - 35);
      kickBall(ball, goal.x, aimY, 620, 150 + Math.random() * 90, player.team);
      player.kickCooldown = 1.1;
      ctx.onShoot?.(player);
    } else if (mate && Math.random() < 0.75) {
      const leadX = mate.x + (mate.vx || 0) * 0.25;
      const leadY = mate.y + (mate.vy || 0) * 0.25;
      kickBall(ball, leadX, leadY, 430, 20, player.team);
      player.kickCooldown = 0.9;
      ctx.onPass?.(player);
    }
  }
}
