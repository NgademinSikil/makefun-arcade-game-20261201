// NOVA HARVEST — the things that move: the harvester drone, its
// shots, the drifting star-shards, the void wisps and their shots,
// plus the spark particles every impact leaves behind.
import { ARENA, PLAYER, SHARD, WISP, RISK } from './config.js';

export function createPlayer() {
  return {
    kind: 'player',
    x: ARENA.width / 2,
    y: ARENA.height - 110,
    radius: PLAYER.radius,
    angle: -Math.PI / 2,
    aimX: ARENA.width / 2,
    aimY: 200,
    fireCooldown: 0,
    invulnerableUntil: 0,
    thrust: 0,
  };
}

export function createBullet(x, y, angle) {
  return {
    kind: 'bullet',
    x,
    y,
    vx: Math.cos(angle) * PLAYER.bulletSpeed,
    vy: Math.sin(angle) * PLAYER.bulletSpeed,
    radius: PLAYER.bulletRadius,
    life: 1.1,
  };
}

export function createShard(x, y, fallSpeed) {
  return {
    kind: 'shard',
    x,
    y,
    vy: fallSpeed,
    radius: SHARD.radius,
    spin: Math.random() * Math.PI * 2,
    spinSpeed: (Math.random() - 0.5) * 4,
    bobPhase: Math.random() * Math.PI * 2,
  };
}

export function createWisp(x, y, speed, wave) {
  return {
    kind: 'wisp',
    x,
    y,
    radius: WISP.radius,
    hp: WISP.hitPoints,
    speed,
    wave,
    shootTimer: WISP.shootIntervalMin + Math.random() * (WISP.shootIntervalMax - WISP.shootIntervalMin),
    wobblePhase: Math.random() * Math.PI * 2,
    wobbleSpeed: 1.5 + Math.random() * 1.5,
    flash: 0,
  };
}

export function createWispBullet(x, y, angle) {
  return {
    kind: 'wispBullet',
    x,
    y,
    vx: Math.cos(angle) * WISP.bulletSpeed,
    vy: Math.sin(angle) * WISP.bulletSpeed,
    radius: WISP.bulletRadius,
    life: 4,
    grazed: false,
  };
}

export function createParticle(x, y, color, count, speed) {
  const particles = [];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const velocity = speed * (0.3 + Math.random() * 0.7);
    particles.push({
      kind: 'particle',
      x,
      y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      radius: 1.5 + Math.random() * 2.5,
      color,
      life: 0.4 + Math.random() * 0.35,
      maxLife: 0.75,
    });
  }
  return particles;
}

export function movePlayer(player, move, dt) {
  player.x += move.x * PLAYER.speed * dt;
  player.y += move.y * PLAYER.speed * dt;
  player.x = Math.max(PLAYER.radius, Math.min(ARENA.width - PLAYER.radius, player.x));
  player.y = Math.max(PLAYER.radius, Math.min(ARENA.height - PLAYER.radius, player.y));
  player.thrust = move.x !== 0 || move.y !== 0 ? 1 : 0;
}

export function aimPlayer(player, mouseX, mouseY) {
  player.angle = Math.atan2(mouseY - player.y, mouseX - player.x);
}

export function updateBullet(bullet, dt) {
  bullet.x += bullet.vx * dt;
  bullet.y += bullet.vy * dt;
  bullet.life -= dt;
  return bullet.life > 0 && bullet.x > -20 && bullet.x < ARENA.width + 20 && bullet.y > -20 && bullet.y < ARENA.height + 20;
}

export function updateShard(shard, dt, time) {
  shard.y += shard.vy * dt;
  shard.x += Math.sin(time * 2 + shard.bobPhase) * 18 * dt;
  shard.spin += shard.spinSpeed * dt;
  return shard.y < ARENA.height + 30;
}

export function updateWisp(wisp, player, dt, time) {
  const dx = player.x - wisp.x;
  const dy = player.y - wisp.y;
  const distance = Math.hypot(dx, dy) || 1;
  const wobble = Math.sin(time * wisp.wobbleSpeed + wisp.wobblePhase) * 42;
  wisp.x += ((dx / distance) * wisp.speed + wobble * 0.4) * dt;
  wisp.y += ((dy / distance) * wisp.speed * 0.55 + 26) * dt;
  if (wisp.y > ARENA.height - 60) wisp.y = ARENA.height - 60;
  if (wisp.x < wisp.radius) wisp.x = wisp.radius;
  if (wisp.x > ARENA.width - wisp.radius) wisp.x = ARENA.width - wisp.radius;
  wisp.shootTimer -= dt;
  if (wisp.flash > 0) wisp.flash -= dt;
  return wisp.shootTimer <= 0;
}

export function updateWispBullet(bullet, dt) {
  bullet.x += bullet.vx * dt;
  bullet.y += bullet.vy * dt;
  bullet.life -= dt;
  return bullet.life > 0 && bullet.x > -20 && bullet.x < ARENA.width + 20 && bullet.y > -20 && bullet.y < ARENA.height + 20;
}

export function updateParticle(particle, dt) {
  particle.x += particle.vx * dt;
  particle.y += particle.vy * dt;
  particle.vx *= 0.96;
  particle.vy *= 0.96;
  particle.life -= dt;
  return particle.life > 0;
}

export function circlesHit(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const reach = a.radius + b.radius;
  return dx * dx + dy * dy < reach * reach;
}

// A wisp bullet that passes close without hitting pays a risk bonus once.
export function checkNearMiss(player, bullet) {
  if (bullet.grazed) return false;
  const dx = bullet.x - player.x;
  const dy = bullet.y - player.y;
  const distance = Math.hypot(dx, dy);
  if (distance < RISK.nearMissRadius + player.radius && distance > player.radius + bullet.radius) {
    bullet.grazed = true;
    return true;
  }
  return false;
}
