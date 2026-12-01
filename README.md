# DUNEHOLD — 7 days at the last oasis

[![make.fun bounty](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/mannn7/makefun-survival-game-v2/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/mannn7/makefun-survival-game-v2/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

Amara, a caravan guard, is stranded at the last oasis in the desert. The
caravan returns in **7 days**. Water is everything: every litre is a
decision — drink it when thirsty, pour it on the date garden, or mix it
into clay bricks.

## The one idea

**Every drop of water has three jobs that fight each other.** Drink 1.0 L
to stay alive, water the garden with 2.0 L to grow dates, or spend 3.0 L
plus clay to make a brick. There is never enough water for all three, and
the HUD shows the trade-off on every screen.

## The game

- **Day** (06:00–18:00): scorching sun, thirst drains fast. Gather dates
  and palm wood, pick up stone and clay, dig water from the well.
- **Night** (18:00–06:00): cold, and packs of desert jackals attack the
  palisade — and Amara. Sandstorms can roll in: thirst drains twice as
  fast and jackals run faster.
- **Build**: palisade stakes (4 wood), a deep well (6 wood + 4 stone,
  digs 3.5 L instead of 2.0 L), a clay oven (4 stone + 2 bricks, cooks
  stew), a watchtower (6 wood + 4 bricks, throws spears on its own).
- **Survive 7 days** until the caravan arrives. HP hits zero and the
  desert takes one more guard.

## Numbers everywhere

Day X/7, clock, caravan countdown, HP / hunger / thirst with numbers,
water in litres (one decimal), wood, stone, dates, clay, bricks, stew —
plus a running tally: jackals slain, litres drunk, litres drawn, bricks
laid, dates picked, stews cooked, nights survived, buildings built.

## Controls

WASD / arrows — walk · E / click — gather, dig, water, harvest · Space /
click a jackal — spear attack · [1] drink (1.0 L) · [2] eat a date ·
[3] cook stew (2 dates + 1.0 L) · [4] make a brick (1 clay + 3.0 L) ·
[5] eat stew · [B] build mode · P pause · R restart.

## Files

- `game/index.html` — the page; `game/src/main.js` — boot + loop +
  simulation; `game/src/render.js` — all canvas drawing (world + HUD);
  `game/src/input.js` — keys, clicks, every action; `game/src/world.js`
  — the oasis layout; `game/src/state.js` — state + clock + needs;
  `game/src/config.js` — tuning; `game/src/shots.js` — the four staged
  screenshot moments. `main.ts` hands the entry in with the kit's
  `vendor/makefun-game.ts`.

## Play it

Serve `game/` with any static server and open `index.html` in desktop
Chrome. No network requests, no build step — every file is under `game/`.
