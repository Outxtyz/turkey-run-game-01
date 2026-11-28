// Turkey Trot — the farmer: he never stops running, and the closer he
// gets, the louder the turkey's heart beats. His gap is set by lives.
import { GROUND_Y, PALETTE } from './config.js';

export function createFarmer() {
  return {
    x: -40,
    y: GROUND_Y - 96,
    w: 58,
    h: 96,
    runPhase: 0,
    gap: 170,
  };
}

export function farmerGapForLives(lives) {
  if (lives >= 3) return 175;
  if (lives === 2) return 118;
  if (lives === 1) return 66;
  return 10;
}

// How close the farmer is, 0 (far) to 1 (on top of the turkey).
export function farmerThreat(f, turkeyX) {
  const gap = turkeyX - (f.x + f.w);
  return Math.max(0, Math.min(1, 1 - gap / 200));
}

export function updateFarmer(f, turkeyX, lives, dt) {
  f.gap += (farmerGapForLives(lives) - f.gap) * Math.min(1, dt * 3);
  f.x = turkeyX - f.gap - f.w;
  f.runPhase += dt * 13;
}

export function drawFarmer(ctx, f, time) {
  const cx = f.x + f.w / 2;
  const feet = GROUND_Y;
  const step = Math.sin(f.runPhase) * 12;
  ctx.save();
  // Legs (overalls).
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 10, f.y + 62);
  ctx.lineTo(cx - 10 + step, feet);
  ctx.moveTo(cx + 10, f.y + 62);
  ctx.lineTo(cx + 10 - step, feet);
  ctx.stroke();
  // Body: red plaid shirt + blue overalls.
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(cx - 22, f.y + 30, 44, 36);
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(cx - 20, f.y + 48, 40, 20);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(cx - 20, f.y + 48, 40, 4);
  // Arms reaching forward.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx + 14, f.y + 38);
  ctx.lineTo(cx + 34, f.y + 52);
  ctx.moveTo(cx + 12, f.y + 48);
  ctx.lineTo(cx + 30, f.y + 60);
  ctx.stroke();
  // Pitchfork in the reaching hand.
  ctx.strokeStyle = '#8a6b3f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx + 32, f.y + 66);
  ctx.lineTo(cx + 52, f.y - 6);
  ctx.stroke();
  ctx.strokeStyle = '#c9ced6';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx + 52 + i * 6, f.y - 6);
    ctx.lineTo(cx + 52 + i * 9, f.y - 20);
    ctx.stroke();
  }
  // Head + straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(cx + 6, f.y + 16, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(cx + 6, f.y + 6, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + 6, f.y + 2, 13, 8, 0, Math.PI, 0);
  ctx.fill();
  // Angry eyes + moustache.
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx + 12, f.y + 12);
  ctx.lineTo(cx + 18, f.y + 14);
  ctx.moveTo(cx + 22, f.y + 14);
  ctx.lineTo(cx + 16, f.y + 12);
  ctx.stroke();
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(cx + 10, f.y + 22, 16, 4);
  // Shout puffs when he is very close.
  if (f.gap < 80 && Math.floor(time * 3) % 2 === 0) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('COME HERE!', cx + 30, f.y - 8);
  }
  ctx.restore();
}
