// NOVA HARVEST — screenshot presets. A query string such as
// ?shot=action jumps the game into a fixed, readable state so the
// screenshots are real renders of the game's own code in a browser:
//   menu    — the title screen
//   action  — mid-play on wave 2, shards and wisps on screen
//   wave    — a late wave, the arena crowded with wisps
//   gameover — the game-over screen with its final score
// Seeded placement keeps every preset identical between runs.
import { ARENA, SHARD, WISP } from './config.js';
import { createShard, createWisp } from './entities.js';
import { startWave } from './waves.js';

function seededRandom(seed) {
  let value = seed >>> 0;
  return function next() {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function scatterShards(game, count, seed) {
  const random = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const shard = createShard(60 + random() * (ARENA.width - 120), 90 + random() * 320, SHARD.fallSpeedMin);
    shard.y = 90 + random() * 320;
    game.shards.push(shard);
  }
}

function scatterWisps(game, count, seed, minY, maxY) {
  const random = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const wisp = createWisp(
      50 + random() * (ARENA.width - 100),
      minY + random() * (maxY - minY),
      WISP.speedMin + random() * 40,
      game.director.wave,
    );
    wisp.shootTimer = 1 + random() * 2;
    game.wisps.push(wisp);
  }
}

export function applyShotPreset(game, shot) {
  if (!shot) return false;
  if (shot === 'menu') {
    game.phase = 'menu';
    return true;
  }
  if (shot === 'action') {
    game.phase = 'playing';
    startWave(game.director, 2);
    game.director.queue = [];
    game.director.announcing = false;
    game.score = 2450;
    game.combo = 2.5;
    game.lives = 3;
    game.player.x = ARENA.width / 2 - 40;
    game.player.y = ARENA.height - 130;
    game.player.aimX = ARENA.width / 2 + 180;
    game.player.aimY = 190;
    scatterShards(game, 7, 42);
    scatterWisps(game, 6, 77, 90, 260);
    game.bullets.push({ kind: 'bullet', x: game.player.x + 40, y: game.player.y - 30, vx: 300, vy: -520, radius: 5, life: 1 });
    game.bullets.push({ kind: 'bullet', x: game.player.x + 90, y: game.player.y - 70, vx: 300, vy: -520, radius: 5, life: 1 });
    return true;
  }
  if (shot === 'wave') {
    game.phase = 'playing';
    startWave(game.director, 5);
    game.director.queue = [];
    game.director.announcing = true;
    game.director.announceTimer = 99;
    game.score = 12800;
    game.combo = 4.0;
    game.lives = 2;
    game.player.x = ARENA.width / 2 + 120;
    game.player.y = ARENA.height - 120;
    game.player.aimX = ARENA.width / 2 - 140;
    game.player.aimY = 170;
    scatterShards(game, 9, 1234);
    scatterWisps(game, 14, 99, 80, 300);
    return true;
  }
  if (shot === 'gameover') {
    game.phase = 'gameover';
    game.score = 18450;
    game.bestScore = 18450;
    game.wave = 6;
    game.director.wave = 6;
    game.kills = 47;
    game.shardsCollected = 83;
    game.lives = 0;
    scatterShards(game, 4, 55);
    scatterWisps(game, 3, 66, 100, 200);
    return true;
  }
  return false;
}
