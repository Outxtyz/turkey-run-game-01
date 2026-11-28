// Turkey Trot — the turkey: run, jump, double-jump, slide and dash.
// All of its motion is plain physics on the numbers in config.js.
import { GROUND_Y, GRAVITY, JUMP_SPEED, DOUBLE_JUMP_SPEED, SLIDE_TIME, DASH_TIME, DASH_COOLDOWN, DASH_SPEED, PALETTE } from './config.js';

export function createTurkey() {
  return {
    x: 190,
    y: GROUND_Y - 64,
    vy: 0,
    w: 54,
    h: 64,
    grounded: true,
    jumps: 0,
    sliding: false,
    slideTimer: 0,
    dashTimer: 0,
    dashCooldown: 0,
    invuln: 0,
    runPhase: 0,
    dead: false,
  };
}

export function updateTurkey(t, input, dt, sounds) {
  if (t.invuln > 0) t.invuln -= dt;
  if (t.dashCooldown > 0) t.dashCooldown -= dt;

  if (input.jumpPressed()) {
    if (t.grounded) {
      t.vy = JUMP_SPEED;
      t.grounded = false;
      t.jumps = 1;
      t.sliding = false;
      sounds.jump();
    } else if (t.jumps < 2) {
      t.vy = DOUBLE_JUMP_SPEED;
      t.jumps = 2;
      sounds.doubleJump();
    }
  }

  if (input.slideHeld() && t.grounded && t.dashTimer <= 0) {
    if (!t.sliding) t.slideTimer = SLIDE_TIME;
    t.sliding = true;
  }
  if (t.sliding) {
    t.slideTimer -= dt;
    if (t.slideTimer <= 0 || !input.slideHeld()) t.sliding = false;
  }

  if (input.dashPressed() && t.dashCooldown <= 0 && t.dashTimer <= 0) {
    t.dashTimer = DASH_TIME;
    t.dashCooldown = DASH_COOLDOWN;
    sounds.dash();
  }
  if (t.dashTimer > 0) t.dashTimer -= dt;

  t.vy += GRAVITY * dt;
  t.y += t.vy * dt;
  const floor = GROUND_Y - t.h;
  if (t.y >= floor) {
    t.y = floor;
    t.vy = 0;
    t.grounded = true;
    t.jumps = 0;
  }
  t.runPhase += dt * (t.grounded ? 14 : 4);
}

export function turkeyBox(t) {
  if (t.sliding) return { x: t.x - 4, y: t.y + 30, w: t.w + 16, h: 34 };
  return { x: t.x, y: t.y, w: t.w, h: t.h };
}

// The turkey's centre, used for pickup magnetism checks.
export function turkeyCentre(t) {
  return { x: t.x + t.w / 2, y: t.y + t.h / 2 };
}

export function drawTurkey(ctx, t, time) {
  const flicker = t.invuln > 0 && Math.floor(time * 14) % 2 === 0;
  ctx.save();
  if (flicker) ctx.globalAlpha = 0.35;
  const cx = t.x + t.w / 2;
  const feet = GROUND_Y;

  if (t.dashTimer > 0) {
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = PALETTE.turkeyLight;
    ctx.beginPath();
    ctx.ellipse(cx - 46, t.y + 34, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = flicker ? 0.35 : 1;
  }

  if (t.sliding) {
    // Low slide: body stretched forward, tail up behind.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(cx + 6, t.y + 46, 34, 16, -0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.tailA;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.ellipse(cx - 26 - i * 4, t.y + 30 - i * 6, 10, 16, -0.9 + i * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.turkeyDark;
    ctx.beginPath();
    ctx.arc(cx + 32, t.y + 34, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.beak;
    ctx.beginPath();
    ctx.moveTo(cx + 40, t.y + 32);
    ctx.lineTo(cx + 52, t.y + 36);
    ctx.lineTo(cx + 40, t.y + 40);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Tail fan.
  const fan = [PALETTE.tailC, PALETTE.tailA, PALETTE.tailB, PALETTE.tailA, PALETTE.tailC];
  for (let i = 0; i < 5; i += 1) {
    const ang = -2.2 + i * 0.55;
    ctx.fillStyle = fan[i];
    ctx.save();
    ctx.translate(cx - 14, t.y + 26);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.ellipse(0, -22, 9, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(cx, t.y + 34, 26, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyLight;
  ctx.beginPath();
  ctx.ellipse(cx + 4, t.y + 40, 16, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = PALETTE.turkeyDark;
  ctx.beginPath();
  ctx.ellipse(cx - 2, t.y + 34, 12, 18, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  ctx.fillStyle = PALETTE.turkeyDark;
  ctx.beginPath();
  ctx.arc(cx + 20, t.y + 6, 12, 0, Math.PI * 2);
  ctx.fill();
  // Beak + wattle.
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(cx + 28, t.y + 4);
  ctx.lineTo(cx + 42, t.y + 8);
  ctx.lineTo(cx + 28, t.y + 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(cx + 26, t.y + 16, 4, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(cx + 23, t.y + 2, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(cx + 24, t.y + 2, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  const step = Math.sin(t.runPhase) * (t.grounded ? 10 : 3);
  ctx.strokeStyle = PALETTE.beak;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 8, t.y + 60);
  ctx.lineTo(cx - 8 + step, feet);
  ctx.moveTo(cx + 8, t.y + 60);
  ctx.lineTo(cx + 8 - step, feet);
  ctx.stroke();
  ctx.restore();
}
