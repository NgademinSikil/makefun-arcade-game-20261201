// NOVA HARVEST — game loop and rules: fly, aim, fire, harvest
// shards for a combo-scaled score, blast wisps, graze wisp shots
// for a risk bonus, lose a life on a hit, clear waves for a bonus,
// and restart instantly. The loop owns the phase machine.
import { ARENA, PLAYER, SHARD, WISP, RISK, WAVES } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import {
  createPlayer,
  createBullet,
  createShard,
  createParticle,
  createWispBullet,
  movePlayer,
  aimPlayer,
  updateBullet,
  updateShard,
  updateWisp,
  updateWispBullet,
  updateParticle,
  circlesHit,
  checkNearMiss,
} from './entities.js';
import { createWaveDirector, startWave, updateWaveDirector, waveIsCleared, spawnShardRain, shardRainCount } from './waves.js';
import { render, buildStarfield } from './render.js';
import { applyShotPreset } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const input = createInput(canvas);
const audio = createAudio();
buildStarfield(110);

const game = {
  phase: 'menu',
  player: createPlayer(),
  director: createWaveDirector(),
  bullets: [],
  wispBullets: [],
  shards: [],
  wisps: [],
  particles: [],
  score: 0,
  bestScore: 0,
  lives: PLAYER.startLives,
  combo: 1,
  comboTimer: 0,
  kills: 0,
  shardsCollected: 0,
  wave: 0,
  time: 0,
  dyingTimer: 0,
};

function setStatus(text) {
  statusLine.textContent = text;
}

function resetRun() {
  game.player = createPlayer();
  game.director = createWaveDirector();
  game.bullets = [];
  game.wispBullets = [];
  game.shards = [];
  game.wisps = [];
  game.particles = [];
  game.score = 0;
  game.lives = PLAYER.startLives;
  game.combo = 1;
  game.comboTimer = 0;
  game.kills = 0;
  game.shardsCollected = 0;
  game.wave = 0;
  game.dyingTimer = 0;
}

function beginRun() {
  resetRun();
  game.phase = 'playing';
  startWave(game.director, 1);
  audio.unlock();
  audio.waveStart();
  setStatus('Wave 1. Harvest shards, blast wisps.');
}

function endRun() {
  game.phase = 'gameover';
  game.wave = game.director.wave;
  if (game.score > game.bestScore) game.bestScore = game.score;
  audio.gameOver();
  setStatus(`Game over. Final score ${game.score}. Press R to play again.`);
}

function loseLife(reason) {
  game.lives -= 1;
  game.combo = 1;
  game.comboTimer = 0;
  game.particles.push(...createParticle(game.player.x, game.player.y, '#ff4d6d', 26, 260));
  audio.playerHit();
  if (game.lives <= 0) {
    endRun();
    return;
  }
  game.player.x = ARENA.width / 2;
  game.player.y = ARENA.height - 110;
  game.player.invulnerableUntil = game.time + PLAYER.invulnerableSeconds;
  setStatus(`Hit by ${reason}. ${game.lives} lives left.`);
}

function awardPoints(points, x, y, color) {
  game.score += points;
  if (x !== undefined) {
    game.particles.push(...createParticle(x, y, color || '#ffd23e', 6, 120));
  }
}

function collectShard(shard) {
  game.shardsCollected += 1;
  if (game.comboTimer > 0) {
    game.combo = Math.min(SHARD.comboMax, game.combo + SHARD.comboStep);
  } else {
    game.combo = 1;
  }
  game.comboTimer = SHARD.comboWindowSeconds;
  const points = Math.round(SHARD.basePoints * game.combo);
  awardPoints(points, shard.x, shard.y, '#ffd23e');
  audio.collect(game.combo);
}

function destroyWisp(wisp) {
  game.kills += 1;
  awardPoints(WISP.killPoints, wisp.x, wisp.y, '#ff4d6d');
  game.particles.push(...createParticle(wisp.x, wisp.y, '#ff4d6d', 22, 240));
  game.particles.push(...createParticle(wisp.x, wisp.y, '#ffffff', 8, 160));
  audio.wispDown();
  // A wisp bursts into a shard: risk pays, harvest pays.
  if (Math.random() < 0.6) {
    game.shards.push(createShard(wisp.x, wisp.y, SHARD.fallSpeedMin));
  }
}

function fireBullet() {
  const player = game.player;
  const noseX = player.x + Math.cos(player.angle) * 22;
  const noseY = player.y + Math.sin(player.angle) * 22;
  game.bullets.push(createBullet(noseX, noseY, player.angle));
  player.fireCooldown = PLAYER.fireInterval;
  audio.shoot();
}

function updatePlaying(dt) {
  const player = game.player;
  player.aimX = input.mouseX;
  player.aimY = input.mouseY;
  movePlayer(player, input.moveVector(), dt);
  aimPlayer(player, input.mouseX, input.mouseY);

  if (input.firing && player.fireCooldown <= 0) fireBullet();
  if (player.fireCooldown > 0) player.fireCooldown -= dt;

  // Combo decays when the harvest pauses.
  if (game.comboTimer > 0) {
    game.comboTimer -= dt;
    if (game.comboTimer <= 0) game.combo = 1;
  }

  updateWaveDirector(game.director, game.wisps, dt);

  for (let i = game.bullets.length - 1; i >= 0; i--) {
    if (!updateBullet(game.bullets[i], dt)) game.bullets.splice(i, 1);
  }
  for (let i = game.shards.length - 1; i >= 0; i--) {
    if (!updateShard(game.shards[i], dt, game.time)) game.shards.splice(i, 1);
  }
  for (let i = game.wisps.length - 1; i >= 0; i--) {
    const wisp = game.wisps[i];
    const readyToShoot = updateWisp(wisp, player, dt, game.time);
    if (readyToShoot) {
      wisp.shootTimer = WISP.shootIntervalMin + Math.random() * (WISP.shootIntervalMax - WISP.shootIntervalMin);
      const angle = Math.atan2(player.y - wisp.y, player.x - wisp.x);
      game.wispBullets.push(createWispBullet(wisp.x, wisp.y, angle));
    }
  }
  for (let i = game.wispBullets.length - 1; i >= 0; i--) {
    if (!updateWispBullet(game.wispBullets[i], dt)) game.wispBullets.splice(i, 1);
  }
  for (let i = game.particles.length - 1; i >= 0; i--) {
    if (!updateParticle(game.particles[i], dt)) game.particles.splice(i, 1);
  }

  // Player bullets vs wisps.
  for (let b = game.bullets.length - 1; b >= 0; b--) {
    const bullet = game.bullets[b];
    for (let w = game.wisps.length - 1; w >= 0; w--) {
      const wisp = game.wisps[w];
      if (circlesHit(bullet, wisp)) {
        game.bullets.splice(b, 1);
        wisp.hp -= 100;
        wisp.flash = 0.12;
        if (wisp.hp <= 0) {
          destroyWisp(wisp);
          game.wisps.splice(w, 1);
        }
        break;
      }
    }
  }

  // Shards vs player: harvest.
  for (let i = game.shards.length - 1; i >= 0; i--) {
    if (circlesHit(game.shards[i], player)) {
      collectShard(game.shards[i]);
      game.shards.splice(i, 1);
    }
  }

  const vulnerable = game.time >= player.invulnerableUntil;

  // Wisp bullets vs player, and the near-miss risk bonus.
  if (vulnerable) {
    for (let i = game.wispBullets.length - 1; i >= 0; i--) {
      const bullet = game.wispBullets[i];
      if (circlesHit(bullet, player)) {
        game.wispBullets.splice(i, 1);
        loseLife('a wisp shot');
        return;
      }
      if (checkNearMiss(player, bullet)) {
        awardPoints(RISK.nearMissPoints, player.x, player.y, '#2de2ff');
        audio.nearMiss();
        setStatus(`Near miss! +${RISK.nearMissPoints} risk bonus.`);
      }
    }
    // A wisp ramming the drone costs a life too, and the reason is clear.
    for (let i = game.wisps.length - 1; i >= 0; i--) {
      if (circlesHit(game.wisps[i], player)) {
        game.particles.push(...createParticle(game.wisps[i].x, game.wisps[i].y, '#ff4d6d', 18, 220));
        game.wisps.splice(i, 1);
        loseLife('a wisp ram');
        return;
      }
    }
  }

  // Wave cleared: bonus, shard rain, next wave.
  if (waveIsCleared(game.director, game.wisps)) {
    const bonus = WAVES.waveClearBonus * game.director.wave;
    awardPoints(bonus);
    audio.waveClear();
    spawnShardRain(game.shards, shardRainCount());
    setStatus(`Wave ${game.director.wave} cleared! +${bonus} bonus.`);
    startWave(game.director, game.director.wave + 1);
    audio.waveStart();
  }
  game.wave = game.director.wave;
}

function frame(timestamp) {
  const now = timestamp / 1000;
  let dt = Math.min(0.05, now - (frame.last || now));
  frame.last = now;
  game.time += dt;

  if (input.consumePress('Enter') || input.consumePress('Space')) {
    if (game.phase === 'menu') beginRun();
  }
  if (input.consumePress('KeyR')) {
    if (game.phase === 'gameover' || game.phase === 'playing') beginRun();
  }
  if (input.consumePress('KeyM')) {
    const muted = audio.toggleMute();
    setStatus(muted ? 'Sound muted.' : 'Sound on.');
  }

  if (game.phase === 'playing') {
    updatePlaying(dt);
  } else if (game.phase === 'menu' || game.phase === 'gameover') {
    // Ambient drift behind the overlays: shards float by.
    if (Math.random() < dt * 0.6 && game.shards.length < 8) {
      const x = 40 + Math.random() * (ARENA.width - 80);
      game.shards.push(createShard(x, -20, SHARD.fallSpeedMin + Math.random() * 40));
    }
    for (let i = game.shards.length - 1; i >= 0; i--) {
      if (!updateShard(game.shards[i], dt, game.time)) game.shards.splice(i, 1);
    }
    for (let i = game.particles.length - 1; i >= 0; i--) {
      if (!updateParticle(game.particles[i], dt)) game.particles.splice(i, 1);
    }
  }

  render(ctx, game, game.time);
  input.endFrame();
  requestAnimationFrame(frame);
}

canvas.addEventListener('mousedown', () => {
  audio.unlock();
  if (game.phase === 'menu' || game.phase === 'gameover') beginRun();
});

// Screenshot presets (?shot=menu|action|wave|gameover) jump straight
// into a fixed state; a real player never sees a query string.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  applyShotPreset(game, shot);
  if (game.phase === 'playing') setStatus(`Wave ${game.director.wave}.`);
}

requestAnimationFrame(frame);
