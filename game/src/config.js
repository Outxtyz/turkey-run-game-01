// Turkey Trot — every tuning number and colour lives here, so the whole
// game can be re-balanced from this one file.
export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;
export const GROUND_Y = 452;
export const GRAVITY = 2500;
export const JUMP_SPEED = -920;
export const DOUBLE_JUMP_SPEED = -760;
export const SLIDE_TIME = 0.5;
export const DASH_TIME = 0.22;
export const DASH_COOLDOWN = 1.8;
export const DASH_SPEED = 950;
export const BASE_SPEED = 300;
export const MAX_SPEED = 660;
export const SPEED_PER_METER = 0.24;
export const STAGE_LENGTH = 300;
export const ESCAPE_DISTANCE = 1000;
export const START_LIVES = 3;
export const CORN_SCORE = 10;
export const GOLD_CORN_SCORE = 50;
export const PIE_SCORE = 25;
export const SMASH_SCORE = 5;
export const FARMER_CATCH_DISTANCE = 96;

export const STAGES = [
  { name: 'FARMYARD', until: 300, sky: ['#ffd9a0', '#ff9e6d'], ground: '#b97a3f' },
  { name: 'BARN', until: 650, sky: ['#e8b06a', '#c96f4a'], ground: '#8a5a30' },
  { name: 'KITCHEN', until: 1000, sky: ['#7a4a3a', '#4a2c28'], ground: '#5d3a2a' },
];

export function stageFor(distance) {
  for (const stage of STAGES) {
    if (distance < stage.until) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export function speedFor(distance) {
  return Math.min(MAX_SPEED, BASE_SPEED + distance * SPEED_PER_METER);
}

export const PALETTE = {
  turkeyBody: '#8a5a2b',
  turkeyDark: '#6b4420',
  turkeyLight: '#c98d4b',
  tailA: '#a0662c',
  tailB: '#d9a05b',
  tailC: '#7a4a1f',
  wattle: '#d9382b',
  beak: '#f2a007',
  farmerShirt: '#c0392b',
  farmerOveralls: '#2e5fa3',
  farmerSkin: '#f0c08a',
  farmerHat: '#e8c832',
  corn: '#ffd23e',
  goldCorn: '#ff9d00',
  knife: '#dfe6ee',
  oven: '#3a3a44',
  fireA: '#ff7b00',
  fireB: '#ffd23e',
  hudBg: 'rgba(40, 20, 8, 0.55)',
  hudText: '#fff3d6',
};
