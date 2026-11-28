// Turkey Trot — the world: fences, hay bales, mud, pumpkins, the swinging
// carving knife and the oven, plus the corn that keeps score ticking.
// Obstacles scroll left; the turkey never moves on screen.
import { GROUND_Y, PALETTE, CORN_SCORE, GOLD_CORN_SCORE, PIE_SCORE } from './config.js';
import { pick, range, chance } from './random.js';

export function createWorld(rng) {
  return {
    rng,
    obstacles: [],
    pickups: [],
    nextSpawnAt: 420,
    nextPickupAt: 260,
    stageIndex: 0,
    shake: 0,
  };
}

const OBSTACLE_KINDS = {
  fence: { w: 26, h: 72, harm: true, smashable: true },
  hay: { w: 58, h: 56, harm: true, smashable: true },
  crate: { w: 52, h: 52, harm: true, smashable: true },
  puddle: { w: 96, h: 16, harm: false, smashable: false },
  pumpkin: { w: 46, h: 46, harm: true, smashable: true, roll: 120 },
  knife: { w: 30, h: 96, harm: true, smashable: false, swing: true },
  oven: { w: 96, h: 118, harm: true, smashable: false },
};

function kindsForStage(stageIndex) {
  if (stageIndex === 0) return ['fence', 'hay', 'puddle', 'pumpkin', 'fence', 'hay'];
  if (stageIndex === 1) return ['hay', 'crate', 'knife', 'fence', 'pumpkin', 'hay'];
  return ['oven', 'knife', 'crate', 'pumpkin', 'oven', 'knife'];
}

function spawnObstacle(world, x, distance) {
  const kind = pick(world.rng, kindsForStage(world.stageIndex));
  const def = OBSTACLE_KINDS[kind];
  world.obstacles.push({
    kind,
    x,
    y: GROUND_Y - def.h,
    w: def.w,
    h: def.h,
    harm: def.harm,
    smashable: def.smashable,
    roll: def.roll || 0,
    swing: !!def.swing,
    phase: world.rng() * Math.PI * 2,
    hit: false,
    passed: false,
  });
  world.nextSpawnAt = distance + range(world.rng, 240, 430);
}

function spawnPickupRun(world, x) {
  const r = world.rng();
  if (r < 0.18) {
    // Golden corn, high up: worth a jump.
    world.pickups.push({ kind: 'gold', x, y: GROUND_Y - 190, taken: false, bob: world.rng() * 6 });
  } else if (r < 0.26) {
    world.pickups.push({ kind: 'pie', x, y: GROUND_Y - 90, taken: false, bob: 0 });
  } else {
    for (let i = 0; i < 3; i += 1) {
      world.pickups.push({ kind: 'corn', x: x + i * 44, y: GROUND_Y - 110 - (i === 1 ? 34 : 0), taken: false, bob: i });
    }
  }
  world.nextPickupAt += range(world.rng, 300, 620);
}

export function updateWorld(world, dt, speed, distance, stageIndex) {
  world.stageIndex = stageIndex;
  const move = speed * dt;
  for (const o of world.obstacles) {
    o.x -= move + (o.roll || 0) * dt;
    if (o.swing) o.phase += dt * 3.2;
  }
  for (const p of world.pickups) p.x -= move;
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > -80);
  world.pickups = world.pickups.filter((p) => p.x > -60 && !p.taken);
  if (distance >= world.nextSpawnAt) spawnObstacle(world, 980, distance);
  if (distance >= world.nextPickupAt) spawnPickupRun(world, 980);
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 3);
}

export function obstacleBox(o) {
  if (o.kind === 'knife') {
    // The blade swoops: low when the swing is down, high when it is up.
    const drop = Math.sin(o.phase) * 26;
    return { x: o.x + 4, y: o.y + 34 + drop, w: o.w - 8, h: 62 - drop };
  }
  if (o.kind === 'puddle') return { x: o.x + 6, y: GROUND_Y - 12, w: o.w - 12, h: 12 };
  return { x: o.x + 4, y: o.y + 4, w: o.w - 8, h: o.h - 4 };
}

export function pickupBox(p) {
  const bob = Math.sin(p.bob * 2 + p.x * 0.01) * 3;
  return { x: p.x - 12, y: p.y - 12 + bob, w: 24, h: 24 };
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function pickupValue(kind) {
  if (kind === 'gold') return GOLD_CORN_SCORE;
  if (kind === 'pie') return PIE_SCORE;
  return CORN_SCORE;
}

// Clear everything on screen (used when a run restarts).
export function resetWorld(world) {
  world.obstacles = [];
  world.pickups = [];
  world.nextSpawnAt = 420;
  world.nextPickupAt = 260;
  world.stageIndex = 0;
  world.shake = 0;
}

export function drawWorld(ctx, world, time) {
  for (const p of world.pickups) {
    const box = pickupBox(p);
    const cx = box.x + 12;
    const cy = box.y + 12;
    ctx.save();
    if (p.kind === 'corn') {
      ctx.fillStyle = PALETTE.corn;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 10, 14, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8a91c';
      ctx.beginPath();
      ctx.ellipse(cx - 3, cy, 3, 9, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3f7a2e';
      ctx.fillRect(cx - 2, cy - 18, 4, 8);
    } else if (p.kind === 'gold') {
      const pulse = 1 + Math.sin(time * 6) * 0.12;
      ctx.scale(pulse, pulse);
      ctx.fillStyle = PALETTE.goldCorn;
      ctx.beginPath();
      ctx.ellipse(cx / pulse, cy / pulse, 12, 16, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff3d6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx / pulse, cy / pulse, 18, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Pumpkin pie slice: a life and points.
      ctx.fillStyle = '#e07840';
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy + 8);
      ctx.lineTo(cx + 14, cy + 8);
      ctx.lineTo(cx + 14, cy - 4);
      ctx.lineTo(cx - 14, cy - 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f6d9a0';
      ctx.fillRect(cx - 14, cy + 8, 28, 5);
      ctx.fillStyle = '#a34d1e';
      ctx.beginPath();
      ctx.arc(cx, cy - 4, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  for (const o of world.obstacles) {
    ctx.save();
    if (o.kind === 'fence') {
      ctx.fillStyle = '#7a5230';
      ctx.fillRect(o.x, o.y + 8, 6, o.h - 8);
      ctx.fillRect(o.x + o.w - 6, o.y + 8, 6, o.h - 8);
      ctx.fillRect(o.x - 4, o.y + 14, o.w + 8, 8);
      ctx.fillRect(o.x - 4, o.y + 40, o.w + 8, 8);
      ctx.fillStyle = '#9c6b3f';
      ctx.fillRect(o.x - 4, o.y + 14, o.w + 8, 3);
    } else if (o.kind === 'hay') {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a87c22';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2 - 8, o.h / 2 - 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(o.x + 8, o.y + 12);
      ctx.lineTo(o.x + o.w - 8, o.y + o.h - 12);
      ctx.moveTo(o.x + o.w - 8, o.y + 12);
      ctx.lineTo(o.x + 8, o.y + o.h - 12);
      ctx.stroke();
    } else if (o.kind === 'crate') {
      ctx.fillStyle = '#8a5a30';
      ctx.fillRect(o.x, o.y, o.w, o.h);
      ctx.strokeStyle = '#5d3a1e';
      ctx.lineWidth = 3;
      ctx.strokeRect(o.x + 2, o.y + 2, o.w - 4, o.h - 4);
      ctx.beginPath();
      ctx.moveTo(o.x, o.y);
      ctx.lineTo(o.x + o.w, o.y + o.h);
      ctx.moveTo(o.x + o.w, o.y);
      ctx.lineTo(o.x, o.y + o.h);
      ctx.stroke();
    } else if (o.kind === 'puddle') {
      ctx.fillStyle = '#5a3d24';
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, GROUND_Y - 4, o.w / 2, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(210, 180, 120, 0.5)';
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2 - 10, GROUND_Y - 6, 18, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (o.kind === 'pumpkin') {
      const spin = time * 6 + o.phase;
      ctx.fillStyle = '#e07820';
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2 - 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b85a10';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 4, o.h / 2 - 2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#3f7a2e';
      ctx.fillRect(o.x + o.w / 2 - 2, o.y - 6, 5, 10);
      ctx.save();
      ctx.translate(o.x + o.w / 2, o.y + o.h / 2);
      ctx.rotate(spin);
      ctx.fillStyle = '#3a1c05';
      ctx.beginPath();
      ctx.moveTo(-8, -4);
      ctx.lineTo(2, -8);
      ctx.lineTo(2, 2);
      ctx.lineTo(-8, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (o.kind === 'knife') {
      const drop = Math.sin(o.phase) * 26;
      const bladeY = o.y + 34 + drop;
      ctx.strokeStyle = '#5d3a1e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(o.x + o.w / 2, 0);
      ctx.lineTo(o.x + o.w / 2, bladeY);
      ctx.stroke();
      ctx.fillStyle = '#6b4420';
      ctx.fillRect(o.x + 2, bladeY - 14, o.w - 4, 16);
      ctx.fillStyle = PALETTE.knife;
      ctx.beginPath();
      ctx.moveTo(o.x + 2, bladeY + 2);
      ctx.lineTo(o.x + o.w - 2, bladeY + 2);
      ctx.lineTo(o.x + o.w - 2, bladeY + 46);
      ctx.lineTo(o.x + o.w / 2, bladeY + 58);
      ctx.lineTo(o.x + 2, bladeY + 46);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#9aa5b5';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(o.x + 6, bladeY + 8);
      ctx.lineTo(o.x + o.w - 6, bladeY + 8);
      ctx.stroke();
    } else if (o.kind === 'oven') {
      ctx.fillStyle = PALETTE.oven;
      ctx.fillRect(o.x, o.y, o.w, o.h);
      ctx.fillStyle = '#22222a';
      ctx.fillRect(o.x + 12, o.y + 18, o.w - 24, 44);
      const flick = Math.sin(time * 9 + o.phase) * 4;
      ctx.fillStyle = PALETTE.fireA;
      ctx.beginPath();
      ctx.moveTo(o.x + 22, o.y + 56);
      ctx.quadraticCurveTo(o.x + o.w / 2, o.y + 20 + flick, o.x + o.w - 22, o.y + 56);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.fireB;
      ctx.beginPath();
      ctx.moveTo(o.x + 32, o.y + 56);
      ctx.quadraticCurveTo(o.x + o.w / 2, o.y + 34 + flick, o.x + o.w - 32, o.y + 56);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c9ced6';
      ctx.fillRect(o.x + 12, o.y + 72, o.w - 24, 8);
      ctx.fillStyle = '#8a8f9a';
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(o.x + 26 + i * 22, o.y + 92, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
