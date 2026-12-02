# Sunpatch Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/tulankganteng/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/tulankganteng/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete, original gardening game that runs offline in a desktop browser from
static files — no build step, no network requests, no paid keys. Built for the
make.fun bounty **best-gardening-game-20261201-2200** ("Make the best gardening
game", $100 pot, 50 paid places).

## The game

You inherit a patch of six garden beds in **Sunpatch Garden**. Till the soil,
plant seeds, keep them watered, and harvest ripe crops to sell. Each season
lasts 7 days and features one crop that pays **double** — the real choice is
what to plant now versus what the season rewards.

- **5 original crops** on different schedules: Cloudbean (2 days), Starlettuce
  (2 days), Sunberry (3 days), Emberoot (4 days), Moonmelon (5 days).
- **Water and soil carry between days**: a plot only grows on days it stayed
  moist; rain soaks every plot for free, and dry days stall growth.
- **4 seasons** (Spring, Summer, Autumn, Winter) with a 7-day calendar on
  screen, daily weather, and a featured crop each season.
- **Seed inventory and harvest basket** on screen, with buy/sell, coins, and a
  garden log. Weeds pop up and need the hoe.
- **Tools**: hoe, watering can (drawn in hand at your cursor, with droplets),
  harvest hand. Keyboard + mouse.
- **Sounds**: tiny WebAudio synth blips (plant, water, harvest, coins) — no
  audio files, mutable with `M`.

## How to play

1. Press `1` for the hoe and click a plot to till it.
2. Click a seed in the Seed Inventory (or press `4`–`8`) and click the tilled
   plot to plant.
3. Press `2` for the watering can and click the plot to water it. Crops grow
   at the end of each day only if the soil stayed moist.
4. When a crop glows and says **RIPE!**, click it (or press `3` and click) to
   harvest into your basket.
5. Press `S` or the **Sell All** button to sell the harvest. Featured-season
   crops pay double.
6. Press `Space` / `Enter` or **End Day** to advance the day. After day 7 the
   season changes.

## Controls

| Key / mouse | Action |
| --- | --- |
| Click a plot | Use the tool in hand on that plot |
| `1` / `2` / `3` | Hoe / Watering Can / Harvest Hand |
| `4`–`8` | Pick a seed to plant |
| `Space` / `Enter` | End day |
| `S` | Sell all harvested crops |
| `M` | Mute / unmute |

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Files

- `game/` — the playable game (static files only)
  - `index.html`, `style.css`
  - `src/config.js` — crops, seasons, tuning
  - `src/state.js` — garden state, day cycle, economy
  - `src/render.js` — all canvas drawing
  - `src/input.js` — mouse + keyboard
  - `src/audio.js` — WebAudio synth sounds
  - `src/shots.js` — `?shot=` staging presets for screenshots
  - `src/main.js` — boot and game loop
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` (Node 22, stdlib only)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — 4 real renders of the game's own code
- `shots.json` — the screenshot list (`?shot=` presets)

## License

MIT — see [LICENSE](LICENSE).
