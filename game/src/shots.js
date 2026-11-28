// Turkey Trot — deterministic screenshot states. ?shot=start shows the
// title, ?shot=play a mid-run frame, ?shot=end the escaped screen.
// Every layout comes from one seed, so the shots are reproducible.
import { GROUND_Y, stageFor } from './config.js';
import { mulberry32 } from './random.js';

// The shot name the page was opened with, if any.
export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    shot: params.get('shot') || '',
    seed: Number(params.get('seed') || 7),
  };
}

export function applyShot(game, shot, seed) {
  const rng = mulberry32(seed || 7);
  // Start the clock so the blinking prompts are ON at capture time.
  game.time = 0.2;
  if (shot === 'start') {
    game.state = 'title';
    game.distance = 0;
    game.score = 0;
    game.lives = 3;
    return;
  }
  if (shot === 'play') {
    game.state = 'playing';
    game.distance = 412;
    game.bonus = 238;
    game.score = 412 + 238;
    game.lives = 2;
    game.stage = stageFor(412);
    game.stageIndex = 1;
    game.turkey.y = GROUND_Y - 64 - 130;
    game.turkey.vy = 40;
    game.turkey.grounded = false;
    game.turkey.jumps = 1;
    // The farmer chases from his proper gap for 2 lives, fully on screen.
    game.farmer.x = 40;
    game.farmer.y = GROUND_Y - 92;
    game.world.obstacles = [
      { kind: 'fence', x: 620, y: GROUND_Y - 72, w: 26, h: 72, harm: true, smashable: true, roll: 0, swing: false, phase: 0, hit: false, passed: false },
      { kind: 'hay', x: 800, y: GROUND_Y - 56, w: 58, h: 56, harm: true, smashable: true, roll: 0, swing: false, phase: 0, hit: false, passed: false },
      { kind: 'pumpkin', x: 480, y: GROUND_Y - 46, w: 46, h: 46, harm: true, smashable: true, roll: 120, swing: false, phase: rng() * 6, hit: false, passed: false },
    ];
    game.world.pickups = [
      { kind: 'corn', x: 340, y: GROUND_Y - 110, taken: false, bob: 0 },
      { kind: 'corn', x: 384, y: GROUND_Y - 144, taken: false, bob: 1 },
      { kind: 'corn', x: 428, y: GROUND_Y - 110, taken: false, bob: 2 },
      { kind: 'gold', x: 700, y: GROUND_Y - 190, taken: false, bob: 0 },
    ];
    game.world.nextSpawnAt = 900;
    game.world.nextPickupAt = 1100;
    return;
  }
  if (shot === 'end') {
    game.state = 'escaped';
    game.distance = 1000;
    game.bonus = 240;
    game.score = 1240;
    game.lives = 2;
    game.stage = stageFor(1000);
    game.stageIndex = 2;
    return;
  }
  if (shot === 'caught') {
    game.state = 'caught';
    game.distance = 523;
    game.bonus = 96;
    game.score = 619;
    game.lives = 0;
    return;
  }
}
