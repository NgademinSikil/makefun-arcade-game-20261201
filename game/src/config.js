// NOVA HARVEST — tuning constants. One place for every number the
// game balances on, so a wave or a weapon can be retuned without
// hunting through the update code.
export const ARENA = { width: 960, height: 640 };

export const PLAYER = {
  radius: 16,
  speed: 340,
  fireInterval: 0.13,
  bulletSpeed: 620,
  bulletRadius: 5,
  startLives: 3,
  invulnerableSeconds: 2.0,
};

export const SHARD = {
  radius: 11,
  fallSpeedMin: 55,
  fallSpeedMax: 120,
  basePoints: 50,
  comboStep: 0.5,
  comboMax: 5,
  comboWindowSeconds: 4,
};

export const WISP = {
  radius: 18,
  speedMin: 55,
  speedMax: 130,
  shootIntervalMin: 1.6,
  shootIntervalMax: 3.2,
  bulletSpeed: 210,
  bulletRadius: 6,
  hitPoints: 100,
  killPoints: 150,
};

export const RISK = {
  nearMissRadius: 46,
  nearMissPoints: 25,
};

export const WAVES = {
  // How many wisps each wave spawns, and how fast they arrive.
  counts: [5, 8, 11, 14, 18, 22, 26, 30],
  spawnIntervalStart: 1.15,
  spawnIntervalMin: 0.45,
  waveClearBonus: 200,
  shardRainPerWave: 6,
};

export const COLORS = {
  backgroundTop: '#070a1a',
  backgroundBottom: '#12082e',
  grid: 'rgba(45, 226, 255, 0.07)',
  playerHull: '#2de2ff',
  playerCore: '#e8fbff',
  playerFlame: '#ffb347',
  bullet: '#ffe45e',
  shard: '#ffd23e',
  shardGlow: 'rgba(255, 210, 62, 0.45)',
  wispBody: '#ff4d6d',
  wispEye: '#ffffff',
  wispBullet: '#ff7aa2',
  hudText: '#f2f7ff',
  hudAccent: '#2de2ff',
  hudDanger: '#ff4d6d',
  hudGold: '#ffd23e',
  overlay: 'rgba(4, 6, 16, 0.78)',
};

export function waveCount(wave) {
  const table = WAVES.counts;
  if (wave <= table.length) return table[wave - 1];
  return table[table.length - 1] + (wave - table.length) * 4;
}

export function waveSpawnInterval(wave) {
  const interval = WAVES.spawnIntervalStart - (wave - 1) * 0.09;
  return Math.max(WAVES.spawnIntervalMin, interval);
}

export function waveWispSpeed(wave) {
  const boost = Math.min(70, (wave - 1) * 8);
  return { min: WISP.speedMin + boost * 0.5, max: WISP.speedMax + boost };
}
