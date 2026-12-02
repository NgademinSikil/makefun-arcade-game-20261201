# NOVA HARVEST — best arcade game

[![competition](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/c/best-arcade-game-20261201-2000?ref=ds1567x3)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/NgademinSikil/makefun-arcade-game-20261201/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000?ref=ds1567x3)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/NgademinSikil/makefun-arcade-game-20261201/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000?ref=ds1567x3)

A complete original arcade game for the desktop browser, built for the
[make.fun best arcade game bounty](https://make.fun/c/best-arcade-game-20261201-2000?ref=ds1567x3)
($100 pool, 50 winners).

## The game

You pilot a small harvester drone over a neon starfield. Star-shards drift
down — collect them to build a combo multiplier. Void wisps spawn in
escalating, readable wave patterns and chase you while shooting back.
Graze a wisp shot without being hit and the game pays a **risk bonus**.
You have 3 lives; clear a wave for a bonus and a rain of shards, then the
next wave comes faster and denser. One rule learned in ten seconds, a
hundred rounds to master.

- **Move:** WASD / arrow keys
- **Aim:** mouse
- **Fire:** hold left click (or Space)
- **Restart instantly:** R
- **Mute:** M

The HUD is always on one screen: **SCORE** across the top, **LIVES** counted
in the top-left corner, **WAVE** in the top-right, and a **GAME OVER** screen
showing the **FINAL SCORE**.

## Play it

```sh
node serve.ts
```

Then open <http://localhost:8080> in desktop Chrome. No network request,
no build step: every script, style and sound is a file under `game/` (the
sounds are WebAudio oscillators synthesised in code).

## Layout

- `game/index.html` — the page, canvas + HUD shell
- `game/style.css` — full-screen stage styling
- `game/src/config.js` — every tuning number: speeds, points, wave tables
- `game/src/input.js` — keyboard + mouse state
- `game/src/audio.js` — synthesised sound effects (WebAudio oscillators)
- `game/src/entities.js` — the drone, bullets, shards, wisps, particles, collisions
- `game/src/waves.js` — the wave director: line, flanks, ring and serpent patterns
- `game/src/render.js` — all drawing, including the HUD, menu and game-over screens
- `game/src/shots.js` — screenshot presets (`?shot=menu|action|wave|gameover`)
- `game/src/main.js` — the game loop, rules, scoring and phase machine
- `main.ts` — the hand-in program (Node 22, stdlib only): copies `game/` +
  `screenshots/` to `/output` and writes `dossier.json` via
  `vendor/makefun-game.ts`
- `screenshots/` — 4 real renders of the game in a browser

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
