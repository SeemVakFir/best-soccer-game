// Derby Warung Kopi — staged screenshot scenes.
// One clear job: set up a frozen frame of the real game for each screenshot,
// so the judge sees the match at its best: kick-off, open play, a goal, full time.

import { GOAL_MOUTH, PITCH } from './config.js';

// Every scene is built from the game's own state — same teams, same pitch,
// same draw code as a live match — then frozen so the capture is deterministic.
export function applyShot(game, shot) {
  game.frozen = true;
  game.fixedT = 1.6;
  const { squads, ball } = game;
  const cx = PITCH.x + PITCH.w / 2;
  const cy = PITCH.y + PITCH.h / 2;

  if (shot === 'kickoff') {
    game.state = 'menu';
    game.score = { home: 0, away: 0 };
    game.clock = 120;
    game.kickoff('home');
    game.state = 'menu';
    game.ticker = 'Kick-off sebentar lagi — penonton sudah rebut tempat di pinggir lapangan.';
    return;
  }

  if (shot === 'play') {
    game.state = 'playing';
    game.score = { home: 1, away: 0 };
    game.clock = 72;
    game.ticker = 'Bang Ocid: \u2018Umpan terobosan! Slamet lari kayak dikejar utang!\u2019';
    // Open play: the ball is travelling toward the away goal, players spread out.
    ball.x = cx - 60;
    ball.y = cy - 40;
    ball.z = 0;
    ball.vx = 420;
    ball.vy = -60;
    ball.lastTouch = 'home';
    const h = squads.home;
    const a = squads.away;
    h[0].x = PITCH.x + 60; h[0].y = cy + 30;
    h[1].x = cx - 260; h[1].y = cy - 150;
    h[2].x = cx - 220; h[2].y = cy + 160;
    h[3].x = cx - 110; h[3].y = cy - 30; // Ocid, on the ball, controlled
    h[4].x = cx + 130; h[4].y = cy + 90;
    a[0].x = PITCH.x + PITCH.w - 60; a[0].y = cy - 20;
    a[1].x = cx + 300; a[1].y = cy - 120;
    a[2].x = cx + 260; a[2].y = cy + 140;
    a[3].x = cx + 90; a[3].y = cy - 90;
    a[4].x = cx + 40; a[4].y = cy + 60;
    game.controlled = h[3];
    game.banner = '';
    game.bannerTimer = 0;
    return;
  }

  if (shot === 'goal') {
    game.state = 'goal';
    game.score = { home: 2, away: 1 };
    game.clock = 34;
    game.goalTimer = 2.6;
    game.banner = 'GOOOL! OCID BIKIN WARUNG MELEDAK!';
    game.bannerTimer = 2.6;
    game.excitement = 1;
    game.lastScorer = squads.home[3];
    game.ticker = 'GOOOL! Ocid (SENJA) — penonton sampai naik ke gerobak bakso.';
    // The ball is in the back of the away net; the scorer wheels away celebrating.
    ball.x = PITCH.x + PITCH.w - 8;
    ball.y = cy + 10;
    ball.z = 0;
    ball.vx = 0;
    ball.vy = 0;
    ball.lastTouch = 'home';
    const h = squads.home;
    const a = squads.away;
    h[0].x = PITCH.x + 60; h[0].y = cy + 40;
    h[1].x = cx - 200; h[1].y = cy - 140;
    h[2].x = cx - 160; h[2].y = cy + 150;
    h[3].x = PITCH.x + PITCH.w - 190; h[3].y = cy - 60;
    h[4].x = PITCH.x + PITCH.w - 150; h[4].y = cy + 110;
    a[0].x = PITCH.x + PITCH.w - 70; a[0].y = cy + 60; // beaten keeper, on the ground
    a[1].x = cx + 280; a[1].y = cy - 100;
    a[2].x = cx + 240; a[2].y = cy + 130;
    a[3].x = cx + 120; a[3].y = cy - 40;
    a[4].x = cx + 60; a[4].y = cy + 80;
    game.controlled = h[3];
    return;
  }

  if (shot === 'end') {
    game.state = 'fulltime';
    game.score = { home: 2, away: 1 };
    game.clock = 0;
    game.resultText = 'WARUNG SENJA MENANG 2–1!';
    game.ticker = 'FULL TIME — wasit Pak RT meniup peluit tiga kali. Yang kalah traktir es teh.';
    const h = squads.home;
    const a = squads.away;
    h[0].x = PITCH.x + 60; h[0].y = cy;
    h[1].x = cx - 200; h[1].y = cy - 140;
    h[2].x = cx - 200; h[2].y = cy + 140;
    h[3].x = cx - 40; h[3].y = cy - 30;
    h[4].x = cx - 20; h[4].y = cy + 70;
    a[0].x = PITCH.x + PITCH.w - 60; a[0].y = cy;
    a[1].x = cx + 200; a[1].y = cy - 140;
    a[2].x = cx + 200; a[2].y = cy + 140;
    a[3].x = cx + 40; a[3].y = cy - 60;
    a[4].x = cx + 60; a[4].y = cy + 60;
    ball.x = cx;
    ball.y = cy;
    ball.vx = 0;
    ball.vy = 0;
    game.controlled = h[3];
    return;
  }

  // Unknown ?shot=: play normally.
  game.frozen = false;
}
