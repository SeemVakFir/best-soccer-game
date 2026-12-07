// Derby Warung Kopi — the match itself.
// One clear job: states, the scoreboard and clock, player control, goals and restart.

import { GOAL_LINES, GOAL_MOUTH, MATCH_SECONDS, PITCH, TEAMS, TICKER_LINES, VIEW_H, VIEW_W } from './config.js';
import { makeBall, centreBall, collidePlayerBall, clampPlayer, kickBall, updateBall } from './physics.js';
import { makeTeams, resetPositions } from './teams.js';
import { updateAIPlayer } from './ai.js';
import { drawPitch, makeCrowd } from './pitch.js';
import { SoundFX } from './audio.js';
import { Input } from './input.js';

function fmtClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new Input(canvas);
    this.sfx = new SoundFX();
    this.crowd = makeCrowd();
    this.squads = makeTeams();
    this.ball = makeBall();
    this.state = 'menu'; // menu | playing | goal | fulltime
    this.score = { home: 0, away: 0 };
    this.clock = MATCH_SECONDS;
    this.goalTimer = 0;
    this.banner = '';
    this.bannerTimer = 0;
    this.excitement = 0;
    this.t = 0;
    this.frozen = false; // staged screenshot scenes freeze the frame
    this.fixedT = 0;
    this.controlled = this.squads.home[3];
    this.tickerIndex = 0;
    this.tickerTimer = 0;
    this.ticker = TICKER_LINES[0];
    this.lastScorer = null;
    this.shot = null;
    this.kickoffTeam = 'home';
    this.resultText = '';
  }

  startMatch() {
    this.score = { home: 0, away: 0 };
    this.clock = MATCH_SECONDS;
    this.kickoffTeam = 'home';
    this.kickoff('home');
    this.state = 'playing';
    this.banner = 'KICK-OFF! Derby Warung Kopi dimulai!';
    this.bannerTimer = 2;
    this.sfx.whistle();
  }

  kickoff(teamKey) {
    resetPositions(this.squads, teamKey);
    centreBall(this.ball);
    this.controlled = this.squads.home[3];
    this.state = 'playing';
  }

  // The player controls the home outfield player nearest the ball.
  pickControlled() {
    const home = this.squads.home.filter((p) => p.role !== 'GK');
    let best = home[0];
    let bestD = Infinity;
    for (const p of home) {
      const d = Math.hypot(this.ball.x - p.x, this.ball.y - p.y);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    // Don't yank control away mid-dribble unless the new man is clearly closer.
    if (this.controlled && this.controlled !== best) {
      const curD = Math.hypot(this.ball.x - this.controlled.x, this.ball.y - this.controlled.y);
      if (bestD < curD - 60) this.controlled = best;
    } else {
      this.controlled = best;
    }
  }

  bestPassTarget(fromPlayer, towardX, towardY) {
    const mates = this.squads.home.filter((p) => p !== fromPlayer);
    let best = null;
    let bestScore = -Infinity;
    for (const mate of mates) {
      const dx = mate.x - fromPlayer.x;
      const dy = mate.y - fromPlayer.y;
      const d = Math.hypot(dx, dy) || 1;
      const align = (dx / d) * ((towardX - fromPlayer.x) || 0) + (dy / d) * ((towardY - fromPlayer.y) || 0);
      const forward = (mate.x - fromPlayer.x) * TEAMS.home.attack;
      const score = align * 1.6 + forward * 0.8 - d * 0.15;
      if (score > bestScore) {
        bestScore = score;
        best = mate;
      }
    }
    return best;
  }

  playerPass(fromPlayer, towardX, towardY) {
    const target = this.bestPassTarget(fromPlayer, towardX, towardY);
    if (!target) return;
    const leadX = target.x + target.vx * 0.22;
    const leadY = target.y + target.vy * 0.22;
    const dist = Math.hypot(leadX - this.ball.x, leadY - this.ball.y);
    kickBall(this.ball, leadX, leadY, Math.min(640, 300 + dist * 0.9), 18, 'home');
    this.sfx.pass();
    this.controlled = target; // control follows the pass
  }

  playerShoot(fromPlayer) {
    const goal = { x: PITCH.x + PITCH.w, y: PITCH.y + PITCH.h / 2 + (Math.random() * 80 - 40) };
    kickBall(this.ball, goal.x, goal.y, 680, 170 + Math.random() * 80, 'home');
    this.sfx.kick();
    this.banner = `${fromPlayer.name} MENEMBAK!`;
    this.bannerTimer = 1.2;
  }

  onGoal(scoringTeam) {
    this.score[scoringTeam] += 1;
    const scorer = this.ball.lastTouch === scoringTeam
      ? [...this.squads[scoringTeam]].sort((a, b) => Math.hypot(this.ball.x - a.x, this.ball.y - a.y) - Math.hypot(this.ball.x - b.x, this.ball.y - b.y))[0]
      : this.squads[scoringTeam][3];
    this.lastScorer = scorer;
    this.banner = pick(GOAL_LINES).replace('{name}', scorer.name.toUpperCase());
    this.bannerTimer = 2.6;
    this.state = 'goal';
    this.goalTimer = 2.6;
    this.excitement = 1;
    this.sfx.cheer();
    this.sfx.whistle();
    this.ticker = `GOOOL! ${scorer.name} (${TEAMS[scoringTeam].short}) — penonton sampai naik ke gerobak bakso.`;
  }

  endMatch() {
    this.state = 'fulltime';
    this.sfx.whistle(true);
    const { home, away } = this.score;
    this.resultText = home > away
      ? `WARUNG SENJA MENANG ${home}–${away}!`
      : away > home
        ? `GANG BAKSO MENANG ${away}–${home}. Balas dendam minggu depan!`
        : `IMBANG ${home}–${away}! Es teh gratis buat dua tim.`;
    this.ticker = 'FULL TIME — wasit Pak RT meniup peluit tiga kali. Yang kalah traktir es teh.';
  }

  update(dt) {
    this.t += dt;
    this.excitement = Math.max(0, this.excitement - dt * 0.35);
    this.bannerTimer = Math.max(0, this.bannerTimer - dt);
    this.tickerTimer += dt;
    if (this.tickerTimer > 6) {
      this.tickerTimer = 0;
      this.tickerIndex = (this.tickerIndex + 1) % TICKER_LINES.length;
      this.ticker = TICKER_LINES[this.tickerIndex];
    }
    if (this.input.consumeMute()) {
      this.sfx.muted = !this.sfx.muted;
    }

    if (this.state === 'menu') {
      const click = this.input.consumeClick();
      if (click || this.input.consumeSpace()) {
        this.sfx.ensure();
        this.sfx.click();
        this.startMatch();
      }
      this.idleDrift(dt);
      return;
    }

    if (this.state === 'fulltime') {
      const click = this.input.consumeClick();
      if (click || this.input.consumeRestart() || this.input.consumeSpace()) {
        this.sfx.ensure();
        this.sfx.click();
        this.startMatch();
      }
      this.idleDrift(dt);
      return;
    }

    if (this.state === 'goal') {
      this.goalTimer -= dt;
      this.idleDrift(dt);
      if (this.goalTimer <= 0) {
        // The team that conceded kicks off.
        const conceding = this.lastScorer.team === 'home' ? 'away' : 'home';
        this.kickoff(conceding);
        this.banner = 'Kick-off lagi. Skor ' + this.score.home + '–' + this.score.away + '.';
        this.bannerTimer = 1.6;
      }
      return;
    }

    // ---- playing ----
    this.clock -= dt;
    if (this.clock <= 0) {
      this.clock = 0;
      this.endMatch();
      return;
    }

    this.pickControlled();
    const me = this.controlled;
    const mv = this.input.moveVector();
    const sprint = this.input.sprinting && me.stamina > 5;
    if (sprint) me.stamina = Math.max(0, me.stamina - 26 * dt);
    else me.stamina = Math.min(100, me.stamina + 11 * dt);
    const speed = me.speed * (sprint ? 1.35 : 1) * (0.55 + 0.45 * (me.stamina / 100));
    me.vx = mv.x * speed;
    me.vy = mv.y * speed;
    me.x += me.vx * dt;
    me.y += me.vy * dt;
    clampPlayer(me);

    // Pass with Space or a mouse click; shoot with X / Enter.
    if (this.input.consumeSpace()) {
      this.sfx.ensure();
      const nearBall = Math.hypot(this.ball.x - me.x, this.ball.y - me.y) < 90;
      if (nearBall) this.playerPass(me, PITCH.x + PITCH.w, PITCH.y + PITCH.h / 2);
    }
    if (this.input.consumeShoot()) {
      this.sfx.ensure();
      const nearBall = Math.hypot(this.ball.x - me.x, this.ball.y - me.y) < 90;
      if (nearBall) this.playerShoot(me);
    }
    const click = this.input.consumeClick();
    if (click) {
      this.sfx.ensure();
      const nearBall = Math.hypot(this.ball.x - me.x, this.ball.y - me.y) < 110;
      if (nearBall) {
        const distGoal = Math.hypot(PITCH.x + PITCH.w - click.x, PITCH.y + PITCH.h / 2 - click.y);
        if (distGoal < 130) this.playerShoot(me);
        else this.playerPass(me, click.x, click.y);
      }
    }

    // AI for everyone else, then physics.
    const ctx = {
      ball: this.ball,
      squads: this.squads,
      controlled: me,
      onShoot: (p) => { if (p.team === 'away') { this.banner = `${p.name} menembak!`; this.bannerTimer = 1; } },
      onPass: () => {},
    };
    for (const key of ['home', 'away']) {
      for (const p of this.squads[key]) updateAIPlayer(p, ctx, dt);
    }
    for (const key of ['home', 'away']) {
      for (const p of this.squads[key]) {
        p.kickCooldown = Math.max(0, p.kickCooldown - dt);
        p.hasBallTouch = Math.max(0, p.hasBallTouch - dt);
        clampPlayer(p);
        collidePlayerBall(p, this.ball, dt);
      }
    }
    const scored = updateBall(this.ball, dt);
    if (scored) this.onGoal(scored);
  }

  // Gentle idle motion on the menu / celebration screens so the scene stays alive.
  idleDrift(dt) {
    for (const key of ['home', 'away']) {
      for (const p of this.squads[key]) {
        p.x += Math.sin(this.t * 0.8 + p.index * 1.7) * 2 * dt;
      }
    }
  }

  draw() {
    const ctx = this.ctx;
    const t = this.frozen ? this.fixedT : this.t;
    drawPitch(ctx, this.crowd, this.excitement, t);
    this.drawPlayers(ctx, t);
    this.drawBall(ctx);
    this.drawScoreboard(ctx);
    if (this.bannerTimer > 0 && this.banner) this.drawBanner(ctx);
    if (this.state === 'menu') this.drawMenu(ctx);
    if (this.state === 'fulltime') this.drawFulltime(ctx);
    this.drawTicker(ctx);
  }

  drawPlayers(ctx, t) {
    for (const key of ['home', 'away']) {
      const team = TEAMS[key];
      for (const p of this.squads[key]) {
        // Shadow.
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + p.radius - 2, p.radius * 0.95, p.radius * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
        // Controlled player: a ring and a little arrow so you never lose yourself.
        if (p === this.controlled && this.state === 'playing') {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius + 6, 0, Math.PI * 2);
          ctx.stroke();
          const bobY = p.y - p.radius - 16 + Math.sin(t * 5) * 3;
          ctx.fillStyle = '#ffd23f';
          ctx.beginPath();
          ctx.moveTo(p.x, bobY + 8);
          ctx.lineTo(p.x - 6, bobY - 2);
          ctx.lineTo(p.x + 6, bobY - 2);
          ctx.closePath();
          ctx.fill();
        }
        // Body: shirt circle, head, number.
        ctx.fillStyle = team.shirt;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = team.trim;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#f2c89b';
        ctx.beginPath();
        ctx.arc(p.x, p.y - 4, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(p.number), p.x, p.y + 7);
        // Name tag under the player, small enough to read at a glance.
        ctx.font = '10px sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fillText(p.name, p.x, p.y + p.radius + 10);
        // Stamina bar under the controlled player.
        if (p === this.controlled && this.state === 'playing') {
          const w = 34;
          ctx.fillStyle = 'rgba(0,0,0,0.55)';
          ctx.fillRect(p.x - w / 2, p.y + p.radius + 18, w, 5);
          ctx.fillStyle = p.stamina > 30 ? '#7ee081' : '#ff8fa3';
          ctx.fillRect(p.x - w / 2, p.y + p.radius + 18, w * (p.stamina / 100), 5);
        }
      }
    }
    ctx.textBaseline = 'alphabetic';
  }

  drawBall(ctx) {
    const b = this.ball;
    const lift = b.z;
    // Shadow stays on the grass; the ball rises above it when shot.
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(b.x, b.y + b.radius * 0.7, b.radius * (1 - lift * 0.004), b.radius * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    const scale = 1 + lift * 0.006;
    const by = b.y - lift;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(b.x, by, b.radius * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Classic pentagon patches, rotating as the ball rolls.
    ctx.fillStyle = '#222';
    ctx.save();
    ctx.translate(b.x, by);
    ctx.rotate(b.spin);
    ctx.beginPath();
    ctx.arc(0, 0, b.radius * 0.32 * scale, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * b.radius * 0.72 * scale, Math.sin(a) * b.radius * 0.72 * scale, b.radius * 0.2 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawScoreboard(ctx) {
    const cx = VIEW_W / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(10,14,10,0.82)';
    ctx.beginPath();
    ctx.roundRect(cx - 250, 10, 500, 52, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('DERBY WARUNG KOPI', cx, 24);
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = '#ffffff';
    const line = `${TEAMS.home.short}  ${this.score.home} – ${this.score.away}  ${TEAMS.away.short}`;
    ctx.fillText(line, cx - 60, 46);
    // The clock, in its own little box.
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.roundRect(cx + 128, 30, 96, 26, 6);
    ctx.fill();
    ctx.fillStyle = this.clock <= 15 && this.state === 'playing' ? '#ff8fa3' : '#7ee081';
    ctx.font = 'bold 19px monospace';
    ctx.fillText(fmtClock(this.clock), cx + 176, 44);
    // Controls hint, in the free space between the left stall and the scoreboard:
    // its own dark pill, so the text never fights the crowd dots behind it.
    ctx.fillStyle = 'rgba(10,14,10,0.72)';
    ctx.beginPath();
    ctx.roundRect(108, 10, 272, 52, 8);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '12px sans-serif';
    ctx.fillText('WASD gerak · Shift lari', 118, 26);
    ctx.fillText('Spasi oper · X tembak · klik oper', 118, 44);
    ctx.restore();
  }

  drawBanner(ctx) {
    const cx = VIEW_W / 2;
    ctx.save();
    ctx.globalAlpha = Math.min(1, this.bannerTimer);
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const w = ctx.measureText(this.banner).width + 64;
    ctx.fillStyle = 'rgba(216,64,47,0.92)';
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, 300, w, 64, 12);
    ctx.fill();
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(this.banner, cx, 333);
    ctx.restore();
  }

  drawMenu(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(8,12,8,0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText('DERBY WARUNG KOPI', VIEW_W / 2, 250);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('5 lawan 5 · futsal kampung · 2 menit · siapa menang traktir es teh', VIEW_W / 2, 300);
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#7ee081';
    ctx.fillText('WARUNG SENJA (merah) vs GANG BAKSO (biru)', VIEW_W / 2, 340);
    ctx.fillStyle = '#ffffff';
    ctx.font = '22px sans-serif';
    const pulse = 0.6 + 0.4 * Math.sin(this.t * 4);
    ctx.globalAlpha = pulse;
    ctx.fillText('Tekan SPASI atau KLIK untuk kick-off', VIEW_W / 2, 420);
    ctx.globalAlpha = 1;
    ctx.font = '16px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillText('WASD / panah gerak · Shift sprint (stamina) · Spasi oper · X tembak · klik = oper ke titik itu', VIEW_W / 2, 470);
    ctx.fillText('Gawang kiri-kecil? Bukan — gawangnya dua, bolanya satu, wasitnya Pak RT.', VIEW_W / 2, 496);
    ctx.restore();
  }

  drawFulltime(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(8,12,8,0.62)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('FULL TIME', VIEW_W / 2, 240);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText(this.resultText, VIEW_W / 2, 300);
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(`${TEAMS.home.name} ${this.score.home} – ${this.score.away} ${TEAMS.away.name}`, VIEW_W / 2, 350);
    ctx.font = '20px sans-serif';
    const pulse = 0.6 + 0.4 * Math.sin(this.t * 4);
    ctx.globalAlpha = pulse;
    ctx.fillText('Tekan R atau SPASI untuk main lagi', VIEW_W / 2, 420);
    ctx.restore();
  }

  drawTicker(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(10,14,10,0.85)';
    ctx.fillRect(0, VIEW_H - 30, VIEW_W, 30);
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('WARUNG FM:', 12, VIEW_H - 15);
    ctx.fillStyle = '#ffffff';
    ctx.font = '13px sans-serif';
    ctx.fillText(this.ticker, 106, VIEW_H - 15);
    ctx.restore();
  }
}
