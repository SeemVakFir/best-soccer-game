// Derby Warung Kopi — bootstrap.
// One clear job: start the canvas, run the loop, and stage screenshot scenes.

import { Game } from './game.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const game = new Game(canvas);
window.__derby = game; // handy for a quick console check while play-testing

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) applyShot(game, shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!game.frozen) game.update(dt);
  game.draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
