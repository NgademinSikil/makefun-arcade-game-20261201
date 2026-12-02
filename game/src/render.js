// NOVA HARVEST — all drawing: the starfield, the drone, the wisps,
// the shards, the particles, and the HUD. The HUD is drawn on the
// canvas itself so every screenshot carries it: SCORE across the top,
// LIVES in the top-left corner, WAVE in the top-right.
import { ARENA, COLORS, PLAYER } from './config.js';

let stars = null;

export function buildStarfield(count) {
  stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * ARENA.width,
      y: Math.random() * ARENA.height,
      size: 0.6 + Math.random() * 1.8,
      twinkle: Math.random() * Math.PI * 2,
    });
  }
}

function drawBackground(ctx, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, ARENA.height);
  gradient.addColorStop(0, COLORS.backgroundTop);
  gradient.addColorStop(1, COLORS.backgroundBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  for (let x = 0; x <= ARENA.width; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, ARENA.height);
    ctx.stroke();
  }
  for (let y = 0; y <= ARENA.height; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(ARENA.width, y);
    ctx.stroke();
  }
  if (!stars) buildStarfield(110);
  for (const star of stars) {
    const alpha = 0.35 + 0.4 * Math.abs(Math.sin(time * 0.8 + star.twinkle));
    ctx.fillStyle = `rgba(210, 235, 255, ${alpha.toFixed(2)})`;
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
}

function drawPlayer(ctx, player, time) {
  const blink = player.invulnerableUntil > time && Math.floor(time * 12) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.angle);
  // Engine flame.
  if (player.thrust) {
    const flame = 12 + Math.sin(time * 30) * 5;
    ctx.fillStyle = COLORS.playerFlame;
    ctx.beginPath();
    ctx.moveTo(-14, -6);
    ctx.lineTo(-14 - flame, 0);
    ctx.lineTo(-14, 6);
    ctx.closePath();
    ctx.fill();
  }
  // Hull: a bold arrow-shaped drone.
  ctx.fillStyle = COLORS.playerHull;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-12, -13);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-12, 13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.playerCore;
  ctx.beginPath();
  ctx.arc(2, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
  // Aim reticle at the mouse.
  ctx.strokeStyle = 'rgba(45, 226, 255, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(player.aimX, player.aimY, 10, 0, Math.PI * 2);
  ctx.stroke();
}

function drawShard(ctx, shard, time) {
  const pulse = 1 + Math.sin(time * 5 + shard.bobPhase) * 0.12;
  ctx.save();
  ctx.translate(shard.x, shard.y);
  ctx.rotate(shard.spin);
  ctx.scale(pulse, pulse);
  ctx.shadowColor = COLORS.shardGlow;
  ctx.shadowBlur = 14;
  ctx.fillStyle = COLORS.shard;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(8, 0);
  ctx.lineTo(0, 12);
  ctx.lineTo(-8, 0);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff7d6';
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(4, 0);
  ctx.lineTo(0, 6);
  ctx.lineTo(-4, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawWisp(ctx, wisp) {
  ctx.save();
  ctx.translate(wisp.x, wisp.y);
  const body = wisp.flash > 0 ? '#ffffff' : COLORS.wispBody;
  ctx.shadowColor = COLORS.wispBody;
  ctx.shadowBlur = 16;
  // Spiky void wisp: a jagged star body with one glaring eye.
  ctx.fillStyle = body;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const radius = i % 2 === 0 ? wisp.radius : wisp.radius * 0.55;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = COLORS.wispEye;
  ctx.beginPath();
  ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a0b1e';
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBullets(ctx, bullets, wispBullets) {
  for (const bullet of bullets) {
    ctx.fillStyle = COLORS.bullet;
    ctx.shadowColor = COLORS.bullet;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  for (const bullet of wispBullets) {
    ctx.fillStyle = COLORS.wispBullet;
    ctx.shadowColor = COLORS.wispBullet;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
}

function drawParticles(ctx, particles) {
  for (const particle of particles) {
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawLivesIcons(ctx, lives, x, y) {
  for (let i = 0; i < lives; i++) {
    const cx = x + i * 30;
    ctx.fillStyle = COLORS.playerHull;
    ctx.beginPath();
    ctx.moveTo(cx + 10, y);
    ctx.lineTo(cx - 6, y - 8);
    ctx.lineTo(cx - 2, y);
    ctx.lineTo(cx - 6, y + 8);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawHud(ctx, state) {
  ctx.textBaseline = 'alphabetic';
  // Top bar backing so the HUD stays readable over any action.
  ctx.fillStyle = 'rgba(4, 8, 22, 0.72)';
  ctx.fillRect(0, 0, ARENA.width, 62);
  ctx.fillStyle = COLORS.hudAccent;
  ctx.fillRect(0, 62, ARENA.width, 2);

  // LIVES, top-left corner.
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LIVES', 16, 28);
  drawLivesIcons(ctx, state.lives, 22, 46);
  ctx.font = 'bold 18px Verdana, sans-serif';
  ctx.fillStyle = COLORS.hudText;
  ctx.fillText(`x ${state.lives}`, 22 + state.lives * 30 + 6, 52);

  // SCORE, across the top centre.
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hudGold;
  ctx.font = 'bold 30px Verdana, sans-serif';
  ctx.fillText(`SCORE ${state.score}`, ARENA.width / 2, 38);
  if (state.combo > 1) {
    ctx.fillStyle = COLORS.hudAccent;
    ctx.font = 'bold 16px Verdana, sans-serif';
    ctx.fillText(`COMBO x${state.combo.toFixed(1)}`, ARENA.width / 2, 58);
  }

  // WAVE, top-right corner.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.fillText(`WAVE ${Math.max(1, state.wave)}`, ARENA.width - 16, 28);
  ctx.fillStyle = COLORS.hudAccent;
  ctx.font = '16px Verdana, sans-serif';
  ctx.fillText(`wisps left ${state.wispsLeft}`, ARENA.width - 16, 52);
  ctx.textAlign = 'left';
}

export function drawMenu(ctx, bestScore) {
  ctx.fillStyle = COLORS.overlay;
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hudAccent;
  ctx.font = 'bold 64px Verdana, sans-serif';
  ctx.fillText('NOVA HARVEST', ARENA.width / 2, 190);
  ctx.fillStyle = COLORS.hudGold;
  ctx.font = 'bold 24px Verdana, sans-serif';
  ctx.fillText('Harvest the star-shards. Blast the void wisps.', ARENA.width / 2, 240);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '20px Verdana, sans-serif';
  ctx.fillText('WASD / arrows to fly  ·  mouse to aim  ·  hold click to fire', ARENA.width / 2, 300);
  ctx.fillText('Graze a wisp shot for a RISK bonus. Chain shards for COMBO.', ARENA.width / 2, 332);
  ctx.fillText('3 lives. Waves get faster and denser. Good hunting.', ARENA.width / 2, 364);
  ctx.fillStyle = COLORS.hudGold;
  ctx.font = 'bold 28px Verdana, sans-serif';
  ctx.fillText('CLICK or press ENTER to launch', ARENA.width / 2, 440);
  if (bestScore > 0) {
    ctx.fillStyle = COLORS.hudText;
    ctx.font = '20px Verdana, sans-serif';
    ctx.fillText(`Best score: ${bestScore}`, ARENA.width / 2, 486);
  }
  ctx.textAlign = 'left';
}

export function drawWaveBanner(ctx, wave) {
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hudGold;
  ctx.font = 'bold 44px Verdana, sans-serif';
  ctx.fillText(`WAVE ${wave}`, ARENA.width / 2, 200);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '20px Verdana, sans-serif';
  ctx.fillText('The wisps are coming — harvest fast, fly faster', ARENA.width / 2, 238);
  ctx.textAlign = 'left';
}

export function drawGameOver(ctx, state) {
  ctx.fillStyle = COLORS.overlay;
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hudDanger;
  ctx.font = 'bold 62px Verdana, sans-serif';
  ctx.fillText('GAME OVER', ARENA.width / 2, 210);
  ctx.fillStyle = COLORS.hudGold;
  ctx.font = 'bold 34px Verdana, sans-serif';
  ctx.fillText(`FINAL SCORE ${state.score}`, ARENA.width / 2, 280);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '22px Verdana, sans-serif';
  ctx.fillText(`You reached WAVE ${state.wave}  ·  ${state.kills} wisps blasted  ·  ${state.shardsCollected} shards harvested`, ARENA.width / 2, 330);
  if (state.score >= state.bestScore && state.score > 0) {
    ctx.fillStyle = COLORS.hudGold;
    ctx.font = 'bold 24px Verdana, sans-serif';
    ctx.fillText('NEW BEST SCORE!', ARENA.width / 2, 376);
  } else {
    ctx.fillText(`Best score: ${state.bestScore}`, ARENA.width / 2, 376);
  }
  ctx.fillStyle = COLORS.hudAccent;
  ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.fillText('Press R or CLICK to fly again', ARENA.width / 2, 448);
  ctx.textAlign = 'left';
}

export function render(ctx, game, time) {
  drawBackground(ctx, time);
  for (const shard of game.shards) drawShard(ctx, shard, time);
  drawBullets(ctx, game.bullets, game.wispBullets);
  for (const wisp of game.wisps) drawWisp(ctx, wisp);
  drawParticles(ctx, game.particles);
  if (game.phase === 'playing' || game.phase === 'dying') {
    drawPlayer(ctx, game.player, time);
  }
  drawHud(ctx, {
    score: game.score,
    lives: game.lives,
    wave: game.director.wave,
    combo: game.combo,
    wispsLeft: game.wisps.length + game.director.queue.length,
  });
  if (game.phase === 'menu') drawMenu(ctx, game.bestScore);
  if (game.phase === 'playing' && game.director.announcing) drawWaveBanner(ctx, game.director.wave);
  if (game.phase === 'gameover') drawGameOver(ctx, game);
}
