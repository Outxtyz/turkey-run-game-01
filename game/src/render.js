// Turkey Trot — everything the player sees that is not a character or an
// obstacle: parallax farm, barn and kitchen, the HUD, and the screens.
import { GAME_WIDTH, GAME_HEIGHT, GROUND_Y, PALETTE } from './config.js';
import { drawTurkey } from './turkey.js';

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function drawCloud(ctx, x, y, scale) {
  ctx.fillStyle = 'rgba(255, 250, 240, 0.9)';
  ctx.beginPath();
  ctx.ellipse(x, y, 42 * scale, 16 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 28 * scale, y + 4 * scale, 30 * scale, 12 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 28 * scale, y + 5 * scale, 26 * scale, 11 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawTree(ctx, x, baseY, scale, stageIndex) {
  ctx.fillStyle = '#6b4420';
  ctx.fillRect(x - 4 * scale, baseY - 46 * scale, 8 * scale, 46 * scale);
  const leaf = stageIndex === 2 ? '#c96f2e' : ['#d97b29', '#e8a13a', '#b85a1e'][Math.floor(hash(x) * 3)];
  ctx.fillStyle = leaf;
  ctx.beginPath();
  ctx.arc(x, baseY - 58 * scale, 26 * scale, 0, Math.PI * 2);
  ctx.arc(x - 18 * scale, baseY - 42 * scale, 18 * scale, 0, Math.PI * 2);
  ctx.arc(x + 18 * scale, baseY - 42 * scale, 18 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function drawBarn(ctx, x, baseY) {
  ctx.fillStyle = '#a83226';
  ctx.fillRect(x, baseY - 130, 150, 130);
  ctx.fillStyle = '#7c241a';
  ctx.beginPath();
  ctx.moveTo(x - 10, baseY - 130);
  ctx.lineTo(x + 75, baseY - 185);
  ctx.lineTo(x + 160, baseY - 130);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2e3c2';
  ctx.fillRect(x + 55, baseY - 80, 40, 80);
  ctx.strokeStyle = '#f2e3c2';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 55, baseY - 80);
  ctx.lineTo(x + 95, baseY);
  ctx.moveTo(x + 95, baseY - 80);
  ctx.lineTo(x + 55, baseY);
  ctx.stroke();
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(x + 18, baseY - 110, 22, 22);
  ctx.fillRect(x + 110, baseY - 110, 22, 22);
}

export function drawBackground(ctx, distance, stage, stageIndex, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  sky.addColorStop(0, stage.sky[0]);
  sky.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Sun.
  ctx.fillStyle = stageIndex === 2 ? '#e8d8b0' : '#fff0b8';
  ctx.beginPath();
  ctx.arc(820, 84, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 240, 184, 0.35)';
  ctx.beginPath();
  ctx.arc(820, 84, 52, 0, Math.PI * 2);
  ctx.fill();

  // Clouds drift slowly.
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 280 + time * 12 - distance * 0.15) % 1100 + 1100) % 1100 - 70;
    drawCloud(ctx, cx, 60 + i * 26, 0.8 + hash(i) * 0.5);
  }

  // Distant hills.
  ctx.fillStyle = stageIndex === 2 ? '#3a2420' : '#c98a4b';
  ctx.beginPath();
  ctx.moveTo(0, 380);
  for (let x = 0; x <= GAME_WIDTH; x += 60) {
    ctx.lineTo(x, 360 + Math.sin((x + distance * 0.3) * 0.008) * 22);
  }
  ctx.lineTo(GAME_WIDTH, GAME_HEIGHT);
  ctx.lineTo(0, GAME_HEIGHT);
  ctx.closePath();
  ctx.fill();

  if (stageIndex === 2) {
    // Kitchen interior: brick wall, window, hanging pans.
    ctx.fillStyle = '#4a2c28';
    ctx.fillRect(0, 0, GAME_WIDTH, 300);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let y = 24; y < 300; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(GAME_WIDTH, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#2c1a16';
    ctx.fillRect(70, 60, 130, 150);
    ctx.fillStyle = '#ffd9a0';
    ctx.beginPath();
    ctx.arc(135, 120, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1210';
    ctx.fillRect(128, 60, 6, 150);
    ctx.fillRect(70, 128, 130, 6);
    for (let i = 0; i < 4; i += 1) {
      const px = 300 + i * 130;
      ctx.strokeStyle = '#c9ced6';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px, 90, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px, 64);
      ctx.lineTo(px, 40);
      ctx.stroke();
    }
  } else {
    // Trees and the barn scroll past.
    for (let i = 0; i < 8; i += 1) {
      const wx = i * 260 + 120;
      const sx = ((wx - distance * 0.55) % 2080 + 2080) % 2080 - 560;
      drawTree(ctx, sx, GROUND_Y, 0.9 + hash(i) * 0.5, stageIndex);
    }
    const barnX = ((700 - distance * 0.55) % 1800 + 1800) % 1800 - 700;
    drawBarn(ctx, barnX, GROUND_Y);
    // Fence posts along the ground.
    ctx.fillStyle = '#7a5230';
    for (let x = -((distance * 0.9) % 90); x < GAME_WIDTH; x += 90) {
      ctx.fillRect(x, GROUND_Y - 34, 7, 34);
    }
    ctx.fillRect(0, GROUND_Y - 26, GAME_WIDTH, 5);
  }

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, GAME_WIDTH, GAME_HEIGHT - GROUND_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, GROUND_Y, GAME_WIDTH, 6);
  // Grass tufts / floor boards scrolling.
  ctx.strokeStyle = stageIndex === 2 ? 'rgba(0,0,0,0.3)' : '#8a5a30';
  ctx.lineWidth = 2;
  for (let x = -((distance) % 70); x < GAME_WIDTH; x += 70) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 18);
    ctx.lineTo(x + 12, GROUND_Y + 10);
    ctx.moveTo(x + 20, GROUND_Y + 30);
    ctx.lineTo(x + 30, GROUND_Y + 22);
    ctx.stroke();
  }
}

// A small "stage cleared" banner the main loop flashes on transitions.
export function drawStageBanner(ctx, stageName, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e';
  ctx.strokeStyle = '#7a3a08';
  ctx.lineWidth = 6;
  ctx.font = 'bold 44px sans-serif';
  ctx.strokeText(stageName, GAME_WIDTH / 2, 150);
  ctx.fillText(stageName, GAME_WIDTH / 2, 150);
  ctx.restore();
}

function featherIcon(ctx, x, y, alive) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.fillStyle = alive ? PALETTE.turkeyLight : 'rgba(120, 110, 100, 0.6)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = alive ? PALETTE.turkeyDark : 'rgba(90, 80, 70, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(0, 12);
  ctx.stroke();
  ctx.restore();
}

export function drawHUD(ctx, game) {
  ctx.save();
  ctx.fillStyle = PALETTE.hudBg;
  ctx.beginPath();
  ctx.roundRect(10, 10, GAME_WIDTH - 20, 46, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 20px sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${String(game.score).padStart(5, '0')}`, 24, 34);
  // Distance progress.
  const barX = 300;
  const barW = 260;
  const frac = Math.min(1, game.distance / 1000);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.roundRect(barX, 22, barW, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.roundRect(barX, 22, barW * frac, 14, 7);
  ctx.fill();
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = PALETTE.hudText;
  ctx.fillText(`${game.stage.name}  ${Math.floor(game.distance)}m / 1000m`, barX + 4, 50);
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('FREEDOM', barX + barW + 10, 30);
  // Lives.
  for (let i = 0; i < 3; i += 1) {
    featherIcon(ctx, 700 + i * 26, 32, i < game.lives);
  }
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(`x${game.lives}`, 786, 33);
  // Dash indicator.
  ctx.fillStyle = game.dashReady ? '#7be382' : 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.arc(880, 32, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('DASH', 896, 33);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = 'rgba(255,243,214,0.8)';
  ctx.fillText('M mute', 24, GAME_HEIGHT - 14);
  ctx.restore();
}

export function drawTitle(ctx, time, best) {
  ctx.save();
  ctx.fillStyle = 'rgba(40, 16, 4, 0.45)';
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e';
  ctx.strokeStyle = '#7a3a08';
  ctx.lineWidth = 8;
  ctx.font = 'bold 84px sans-serif';
  ctx.strokeText('TURKEY TROT', GAME_WIDTH / 2, 150);
  ctx.fillText('TURKEY TROT', GAME_WIDTH / 2, 150);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('The Great Thanksgiving Escape', GAME_WIDTH / 2, 196);
  // The hero turkey, bobbing.
  const bob = Math.sin(time * 2) * 6;
  const fake = { x: GAME_WIDTH / 2 - 120, y: 300 + bob, w: 54, h: 64, grounded: true, runPhase: time * 6, sliding: false, dashTimer: 0, invuln: 0 };
  drawTurkey(ctx, fake, time);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '20px sans-serif';
  ctx.fillText('The farmer is coming. The oven is hot. RUN, turkey, RUN!', GAME_WIDTH / 2, 400);
  ctx.font = 'bold 22px sans-serif';
  const blink = Math.floor(time * 2) % 2 === 0;
  if (blink) ctx.fillText('PRESS SPACE OR CLICK TO RUN', GAME_WIDTH / 2, 448);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = 'rgba(255,243,214,0.9)';
  ctx.fillText('SPACE / W / click — jump (twice for double jump)   •   S / ↓ — slide   •   SHIFT / X — dash through danger', GAME_WIDTH / 2, 486);
  ctx.fillText('Grab corn for points. Reach 1000m and you are free. 3 feathers = 3 lives.', GAME_WIDTH / 2, 512);
  if (best > 0) {
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`Best score: ${best}`, GAME_WIDTH / 2, 240);
  }
  ctx.restore();
}

export function drawEnd(ctx, result, score, distance, time) {
  ctx.save();
  ctx.fillStyle = result === 'escaped' ? 'rgba(20, 60, 20, 0.55)' : 'rgba(50, 10, 5, 0.6)';
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  ctx.textAlign = 'center';
  if (result === 'escaped') {
    ctx.fillStyle = '#7be382';
    ctx.strokeStyle = '#145214';
    ctx.lineWidth = 8;
    ctx.font = 'bold 76px sans-serif';
    ctx.strokeText('ESCAPED!', GAME_WIDTH / 2, 170);
    ctx.fillText('ESCAPED!', GAME_WIDTH / 2, 170);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '24px sans-serif';
    ctx.fillText('You outran the farmer, the oven and the knife.', GAME_WIDTH / 2, 222);
    ctx.fillText('No Thanksgiving dinner for you. Gobble gobble!', GAME_WIDTH / 2, 256);
  } else {
    ctx.fillStyle = '#ff6b5e';
    ctx.strokeStyle = '#5a0f08';
    ctx.lineWidth = 8;
    ctx.font = 'bold 76px sans-serif';
    ctx.strokeText('CAUGHT!', GAME_WIDTH / 2, 170);
    ctx.fillText('CAUGHT!', GAME_WIDTH / 2, 170);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '24px sans-serif';
    ctx.fillText('The farmer got you. Thanksgiving dinner is served...', GAME_WIDTH / 2, 222);
    ctx.fillText('...unless you run again, faster this time.', GAME_WIDTH / 2, 256);
  }
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`Score ${score}   •   ${Math.floor(distance)}m`, GAME_WIDTH / 2, 330);
  const blink = Math.floor(time * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', GAME_WIDTH / 2, 400);
  }
  ctx.restore();
}
