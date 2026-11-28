// Turkey Trot — the game loop and state machine: title, run, caught,
// escaped. One frame at a time, no build step, no network.
import { GAME_WIDTH, GAME_HEIGHT, GROUND_Y, ESCAPE_DISTANCE, START_LIVES, speedFor, stageFor, SMASH_SCORE } from './config.js';
import { mulberry32 } from './random.js';
import { createSoundBank } from './audio.js';
import { createInput } from './input.js';
import { createTurkey, updateTurkey, turkeyBox, drawTurkey } from './turkey.js';
import { createFarmer, updateFarmer, drawFarmer } from './farmer.js';
import { createWorld, updateWorld, obstacleBox, pickupBox, boxesOverlap, pickupValue, drawWorld, resetWorld } from './world.js';
import { drawBackground, drawHUD, drawTitle, drawEnd, drawStageBanner } from './render.js';
import { applyShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.addEventListener('contextmenu', (event) => event.preventDefault());

const sounds = createSoundBank();
const input = createInput(canvas);

const game = {
  state: 'title',
  score: 0,
  bonus: 0,
  distance: 0,
  lives: START_LIVES,
  best: 0,
  time: 0,
  stage: stageFor(0),
  stageIndex: 0,
  dashReady: true,
  banner: 0,
  bannerText: '',
  slowTimer: 0,
  turkey: createTurkey(),
  farmer: createFarmer(),
  world: createWorld(mulberry32((Date.now() % 100000) + 1)),
};

function resetRun() {
  game.state = 'playing';
  game.score = 0;
  game.bonus = 0;
  game.distance = 0;
  game.lives = START_LIVES;
  game.stage = stageFor(0);
  game.stageIndex = 0;
  game.banner = 0;
  game.slowTimer = 0;
  game.turkey = createTurkey();
  game.farmer = createFarmer();
  resetWorld(game.world);
  game.world.rng = mulberry32((Date.now() % 100000) + 1);
  sounds.gobble();
}

function finishRun(result) {
  game.state = result;
  if (game.score > game.best) game.best = game.score;
  if (result === 'escaped') sounds.win();
  else sounds.lose();
}

function handleCollisions() {
  const t = game.turkey;
  const box = turkeyBox(t);
  for (const o of game.world.obstacles) {
    if (o.hit) continue;
    if (!boxesOverlap(box, obstacleBox(o))) continue;
    if (!o.harm) {
      // Mud: no life lost, just a slip that slows the run.
      o.hit = true;
      game.slowTimer = 0.6;
      continue;
    }
    if (t.dashTimer > 0 && o.smashable) {
      o.hit = true;
      game.bonus += SMASH_SCORE;
      game.world.shake = 1;
      sounds.dash();
      continue;
    }
    if (t.invuln > 0) continue;
    o.hit = true;
    game.lives -= 1;
    t.invuln = 1.4;
    game.world.shake = 1;
    sounds.hit();
    if (game.lives <= 0) finishRun('caught');
  }
  game.world.obstacles = game.world.obstacles.filter((o) => !o.hit);
  for (const p of game.world.pickups) {
    if (p.taken) continue;
    if (!boxesOverlap(box, pickupBox(p))) continue;
    p.taken = true;
    game.bonus += pickupValue(p.kind);
    if (p.kind === 'pie') {
      game.lives = Math.min(3, game.lives + 1);
      sounds.gold();
    } else if (p.kind === 'gold') {
      sounds.gold();
    } else {
      sounds.pickup();
    }
  }
  game.world.pickups = game.world.pickups.filter((p) => !p.taken);
}

function update(dt) {
  game.time += dt;
  if (input.mutePressed()) sounds.toggleMute();

  if (game.state === 'title') {
    game.distance += 24 * dt;
    if (input.jumpPressed() || input.takeMouse()) {
      sounds.unlock();
      sounds.click();
      resetRun();
    }
    return;
  }

  if (game.state === 'caught' || game.state === 'escaped') {
    if (input.restartPressed() || input.takeMouse()) {
      sounds.click();
      resetRun();
    }
    return;
  }

  // Playing.
  const dashing = game.turkey.dashTimer > 0;
  let speed = dashing ? 950 : speedFor(game.distance);
  if (game.slowTimer > 0) {
    game.slowTimer -= dt;
    speed *= 0.55;
  }
  game.distance += (speed * dt) / 10;
  game.score = Math.floor(game.distance) + game.bonus;
  game.dashReady = game.turkey.dashCooldown <= 0;

  const stageIndex = game.distance < 300 ? 0 : game.distance < 650 ? 1 : 2;
  if (stageIndex !== game.stageIndex) {
    game.stageIndex = stageIndex;
    game.stage = stageFor(game.distance);
    game.bannerText = game.stage.name;
    game.banner = 1.8;
    sounds.stageClear();
  }
  if (game.banner > 0) game.banner -= dt;

  updateTurkey(game.turkey, input, dt, sounds);
  updateFarmer(game.farmer, game.turkey.x, game.lives, dt);
  updateWorld(game.world, dt, speed, game.distance * 10, game.stageIndex);
  handleCollisions();

  if (game.distance >= ESCAPE_DISTANCE) finishRun('escaped');
}

function render() {
  ctx.save();
  if (game.world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * 6 * game.world.shake, (Math.random() - 0.5) * 6 * game.world.shake);
  }
  const scroll = game.state === 'title' ? game.distance * 10 : game.distance * 10;
  drawBackground(ctx, scroll, game.stage, game.stageIndex, game.time);
  if (game.state === 'title') {
    drawTitle(ctx, game.time, game.best);
  } else {
    drawWorld(ctx, game.world, game.time);
    drawFarmer(ctx, game.farmer, game.time);
    drawTurkey(ctx, game.turkey, game.time);
    drawHUD(ctx, game);
    if (game.banner > 0) {
      drawStageBanner(ctx, game.bannerText, Math.min(1, game.banner));
    }
    if (game.state === 'caught') drawEnd(ctx, 'caught', game.score, game.distance, game.time);
    if (game.state === 'escaped') drawEnd(ctx, 'escaped', game.score, game.distance, game.time);
  }
  ctx.restore();
}

const { shot, seed } = shotFromUrl();
const shotMode = shot === 'start' || shot === 'play' || shot === 'end' || shot === 'caught';
if (shotMode) {
  applyShot(game, shot, seed);
  game.score = Math.floor(game.distance) + game.bonus;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  if (!shotMode) update(dt);
  else game.time += dt;
  render();
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// For debugging and for the screenshot script to read the state.
window.__turkeyGame = game;
