// NOVA HARVEST — wave director. Each wave is a readable pattern:
// a line of wisps across the top, a flanking pair, or a ring that
// closes in. Counts and speed rise with the wave number.
import { ARENA, SHARD, WAVES, waveCount, waveSpawnInterval, waveWispSpeed } from './config.js';
import { createShard, createWisp } from './entities.js';

export function createWaveDirector() {
  return {
    wave: 0,
    queue: [],
    spawnTimer: 0,
    betweenWavesTimer: 0,
    announcing: false,
    announceTimer: 0,
  };
}

function pickPattern(wave) {
  const patterns = ['line', 'flanks', 'ring', 'serpent'];
  return patterns[(wave - 1) % patterns.length];
}

function patternPositions(pattern, count, speed) {
  const positions = [];
  if (pattern === 'line') {
    for (let i = 0; i < count; i++) {
      positions.push({ x: 60 + (i * (ARENA.width - 120)) / Math.max(1, count - 1), y: -30 - (i % 3) * 40, speed });
    }
  } else if (pattern === 'flanks') {
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? 50 : ARENA.width - 50;
      positions.push({ x: side + (i % 2 === 0 ? -20 : 20), y: -30 - Math.floor(i / 2) * 55, speed });
    }
  } else if (pattern === 'ring') {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      positions.push({ x: ARENA.width / 2 + Math.cos(angle) * 300, y: -40 + Math.sin(angle) * 60, speed });
    }
  } else {
    // serpent: a weaving column down the middle.
    for (let i = 0; i < count; i++) {
      positions.push({ x: ARENA.width / 2 + Math.sin(i * 0.9) * 220, y: -30 - i * 52, speed });
    }
  }
  return positions;
}

export function startWave(director, wave) {
  director.wave = wave;
  const speedRange = waveWispSpeed(wave);
  const speed = speedRange.min + Math.random() * (speedRange.max - speedRange.min);
  const pattern = pickPattern(wave);
  director.queue = patternPositions(pattern, waveCount(wave), speed).map((slot) => ({
    x: slot.x,
    y: slot.y,
    speed: slot.speed,
  }));
  director.spawnTimer = 0.4;
  director.announcing = true;
  director.announceTimer = 1.6;
  return pattern;
}

export function updateWaveDirector(director, wisps, dt) {
  if (director.announcing) {
    director.announceTimer -= dt;
    if (director.announceTimer <= 0) director.announcing = false;
  }
  if (director.queue.length === 0) return;
  director.spawnTimer -= dt;
  if (director.spawnTimer <= 0) {
    const slot = director.queue.shift();
    wisps.push(createWisp(slot.x, slot.y, slot.speed, director.wave));
    director.spawnTimer = waveSpawnInterval(director.wave);
  }
}

export function waveIsCleared(director, wisps) {
  return director.queue.length === 0 && wisps.length === 0 && director.wave > 0;
}

export function spawnShardRain(shards, count) {
  for (let i = 0; i < count; i++) {
    const x = 40 + Math.random() * (ARENA.width - 80);
    const y = -20 - Math.random() * 220;
    const fallSpeed = SHARD.fallSpeedMin + Math.random() * (SHARD.fallSpeedMax - SHARD.fallSpeedMin);
    shards.push(createShard(x, y, fallSpeed));
  }
}

export function shardRainCount() {
  return WAVES.shardRainPerWave;
}
