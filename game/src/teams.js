// Derby Warung Kopi — team and player setup.
// One clear job: build the two five-a-side squads and their kick-off formation.

import { PITCH, PLAYER_R, TEAMS } from './config.js';

export function makePlayer(teamKey, index, x, y) {
  const team = TEAMS[teamKey];
  const role = index === 0 ? 'GK' : index <= 2 ? 'DEF' : 'FWD';
  return {
    team: teamKey,
    index,
    number: index + 1,
    name: team.names[index],
    role,
    x,
    y,
    homeX: x,
    homeY: y,
    vx: 0,
    vy: 0,
    // Goalkeepers are quick over short distances; forwards are the fastest runners.
    speed: role === 'GK' ? 235 : role === 'FWD' ? 255 : 240,
    stamina: 100,
    kickCooldown: 0,
    hasBallTouch: 0,
    radius: PLAYER_R,
  };
}

// Formation spots for a team, given which way it attacks (+1 right, -1 left).
export function formationSpots(teamKey) {
  const { x, y, w, h } = PITCH;
  const cy = y + h / 2;
  const dir = TEAMS[teamKey].attack;
  const at = (fx, fy) => ({ x: x + (dir === 1 ? fx : 1 - fx) * w, y: y + fy * h });
  return [
    at(0.045, 0.5), // GK: on his line
    at(0.28, 0.28), // DEF
    at(0.28, 0.72), // DEF
    at(0.5, 0.32), // FWD
    at(0.5, 0.68), // FWD
  ];
}

export function makeTeams() {
  const squads = {};
  for (const key of ['home', 'away']) {
    const spots = formationSpots(key);
    squads[key] = spots.map((s, i) => makePlayer(key, i, s.x, s.y));
  }
  return squads;
}

// Put both squads back on their kick-off spots; the conceding team kicks off.
export function resetPositions(squads, kickoffTeamKey) {
  for (const key of ['home', 'away']) {
    const spots = formationSpots(key);
    squads[key].forEach((p, i) => {
      p.x = spots[i].x;
      p.y = spots[i].y;
      p.homeX = spots[i].x;
      p.homeY = spots[i].y;
      p.vx = 0;
      p.vy = 0;
      p.stamina = Math.min(100, p.stamina + 25);
      p.kickCooldown = 0;
    });
  }
  // The kick-off taker stands on the ball at the centre spot.
  const taker = squads[kickoffTeamKey][3];
  taker.x = PITCH.x + PITCH.w / 2 - TEAMS[kickoffTeamKey].attack * 26;
  taker.y = PITCH.y + PITCH.h / 2;
  return taker;
}
