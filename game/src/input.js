// DUNEHOLD — input.js
// One job: turn keys and clicks into game actions — move, gather, dig,
// drink, eat, cook, craft, build, fight. No drawing here.

import {
  PLAYER_SPEED, SPEAR_RANGE, SPEAR_DAMAGE, SPEAR_COOLDOWN_S,
  DIG_COOLDOWN_S, DRINK_L, DRINK_THIRST, DATE_HUNGER,
  STEW_HUNGER, STEW_THIRST, STEW_COST, BRICK_COST, BUILD_COSTS,
  WELL_BASE_YIELD_L, WELL_DEEP_YIELD_L,
} from './config.js';
import { LAYOUT, dist, hasOven, hasDeepWell } from './world.js';
import { addLog, addFloat, canAfford, payCost, isNight } from './state.js';

export function makeInput() {
  return {
    keys: new Set(),
    mouse: { x: 0, y: 0, down: false, clicked: false },
  };
}

export function nearestPalm(s) {
  let best = null; let bd = 70;
  for (const p of s.palms) {
    const d = dist(s.player.x, s.player.y, p.x, p.y);
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}

export function nearestRock(s) {
  let best = null; let bd = 70;
  for (const r of s.rocks) {
    const d = dist(s.player.x, s.player.y, r.x, r.y);
    if (d < bd) { bd = d; best = r; }
  }
  return best;
}

export function nearestGarden(s) {
  let best = null; let bd = 70;
  for (const g of s.garden) {
    const d = dist(s.player.x, s.player.y, g.x, g.y);
    if (d < bd) { bd = d; best = g; }
  }
  return best;
}

function nearWell(s) {
  return dist(s.player.x, s.player.y, LAYOUT.well.x, LAYOUT.well.y) < 78;
}

function nearClay(s) {
  return dist(s.player.x, s.player.y, LAYOUT.clayPit.x, LAYOUT.clayPit.y) < 78;
}

export function interact(s) {
  if (s.interactCd > 0) return;
  const p = s.player;
  const palm = nearestPalm(s);
  if (palm && (palm.dates > 0 || palm.wood > 0)) {
    s.interactCd = 0.5;
    if (palm.dates > 0) {
      const n = Math.min(2, palm.dates);
      palm.dates -= n; s.res.dates += n; s.stats.datesGathered += n;
      addFloat(s, palm.x, palm.y - 30, '+' + n + ' kurma', '#ffd24d');
      addLog(s, 'Memetik ' + n + ' kurma dari palem');
    } else {
      palm.wood -= 1; s.res.wood += 1; s.stats.woodGathered += 1;
      addFloat(s, palm.x, palm.y - 30, '+1 kayu', '#ffd24d');
      addLog(s, 'Menebang 1 kayu palem');
    }
    return;
  }
  const rock = nearestRock(s);
  if (rock && rock.stone > 0) {
    s.interactCd = 0.5;
    rock.stone -= 1; s.res.stone += 1; s.stats.stoneGathered += 1;
    addFloat(s, rock.x, rock.y - 26, '+1 batu', '#d8d8d8');
    addLog(s, 'Memungut 1 batu');
    return;
  }
  const garden = nearestGarden(s);
  if (garden) {
    if (garden.stage >= 3) {
      s.interactCd = 0.5;
      garden.stage = 0; garden.watered = false;
      s.res.dates += 3; s.stats.datesGathered += 3;
      addFloat(s, garden.x, garden.y - 20, '+3 kurma', '#ffd24d');
      addLog(s, 'Panen 3 kurma dari kebun');
    } else if (!garden.watered && s.res.waterL >= 2) {
      s.interactCd = 0.5;
      s.res.waterL -= 2; garden.watered = true;
      addFloat(s, garden.x, garden.y - 20, '−2,0 L air', '#37a9e1');
      addLog(s, 'Menyiram kebun — 2,0 L air (kurma tumbuh)');
    } else if (!garden.watered) {
      s.toast = 'Butuh 2,0 L air untuk menyiram kebun!';
      s.toastT = 2;
    }
    return;
  }
  if (nearWell(s)) {
    s.interactCd = DIG_COOLDOWN_S;
    const y = hasDeepWell(s) ? WELL_DEEP_YIELD_L : WELL_BASE_YIELD_L;
    s.res.waterL += y; s.stats.waterDrawnL += y;
    addFloat(s, LAYOUT.well.x, LAYOUT.well.y - 60, '+' + y.toFixed(1) + ' L air', '#37a9e1');
    addLog(s, 'Menggali ' + y.toFixed(1) + ' L air dari sumur');
    return;
  }
  if (nearClay(s) && s.clayPit.clay > 0) {
    s.interactCd = 0.5;
    s.clayPit.clay -= 1; s.res.clay += 1;
    addFloat(s, LAYOUT.clayPit.x, LAYOUT.clayPit.y - 26, '+1 tanah liat', '#d98a5a');
    addLog(s, 'Menggali 1 tanah liat');
    return;
  }
  s.toast = 'Tidak ada yang bisa dilakukan di sini — dekati palem, batu, sumur, atau kebun.';
  s.toastT = 2;
}

export function drinkWater(s) {
  if (s.res.waterL < DRINK_L) { s.toast = 'Air habis! Gali dari sumur [E].'; s.toastT = 2; return; }
  if (s.needs.thirst >= 100) { s.toast = 'Belum haus.'; s.toastT = 1.5; return; }
  s.res.waterL -= DRINK_L;
  s.needs.thirst = Math.min(100, s.needs.thirst + DRINK_THIRST);
  s.stats.waterDrunkL += DRINK_L;
  addFloat(s, s.player.x, s.player.y - 30, '−1,0 L  •  +' + DRINK_THIRST + ' haus', '#37a9e1');
  addLog(s, 'Minum 1,0 L air');
}

export function eatDate(s) {
  if (s.res.dates < 1) { s.toast = 'Tidak ada kurma! Petik dari palem [E].'; s.toastT = 2; return; }
  if (s.needs.hunger >= 100) { s.toast = 'Belum lapar.'; s.toastT = 1.5; return; }
  s.res.dates -= 1;
  s.needs.hunger = Math.min(100, s.needs.hunger + DATE_HUNGER);
  addFloat(s, s.player.x, s.player.y - 30, '+12 lapar', '#f5a623');
  addLog(s, 'Makan 1 kurma');
}

export function cookStew(s) {
  if (!hasOven(s)) { s.toast = 'Butuh oven tanah — bangun dulu [B].'; s.toastT = 2; return; }
  if (s.cookCd > 0) return;
  if (!canAfford(s.res, STEW_COST)) {
    s.toast = 'Butuh 2 kurma + 1,0 L air untuk stew.'; s.toastT = 2; return;
  }
  s.cookCd = 1;
  payCost(s.res, STEW_COST);
  s.res.stew += 1; s.stats.stewCooked += 1;
  addFloat(s, LAYOUT.oven.x, LAYOUT.oven.y - 40, '+1 stew', '#f5a623');
  addLog(s, 'Memasak 1 stew (2 kurma + 1,0 L air)');
}

export function eatStew(s) {
  if (s.res.stew < 1) return;
  s.res.stew -= 1;
  s.needs.hunger = Math.min(100, s.needs.hunger + STEW_HUNGER);
  s.needs.thirst = Math.min(100, s.needs.thirst + STEW_THIRST);
  addFloat(s, s.player.x, s.player.y - 30, '+35 lapar  +10 haus', '#f5a623');
  addLog(s, 'Makan 1 stew');
}

export function craftBrick(s) {
  if (!canAfford(s.res, BRICK_COST)) {
    s.toast = 'Butuh 1 tanah liat + 3,0 L air untuk bata.'; s.toastT = 2; return;
  }
  payCost(s.res, BRICK_COST);
  s.res.brick += 1; s.stats.bricksMade += 1;
  addFloat(s, s.player.x, s.player.y - 30, '+1 bata  (−3,0 L air)', '#d98a5a');
  addLog(s, 'Membuat 1 bata tanah liat (3,0 L air)');
}

export function spearSwing(s) {
  const p = s.player;
  if (p.swingCd > 0) return;
  p.swingCd = SPEAR_COOLDOWN_S;
  p.swingT = 0.3;
  let hit = false;
  for (const j of s.jackals) {
    if (dist(p.x, p.y, j.x, j.y) < SPEAR_RANGE + 14) {
      j.hp -= SPEAR_DAMAGE;
      j.hitT = 0.25;
      hit = true;
      addFloat(s, j.x, j.y - 30, '−1', '#ff8a7a');
      if (j.hp <= 0) {
        s.stats.jackalsSlain += 1;
        addLog(s, 'Jackal dibunuh! (' + s.stats.jackalsSlain + ' total)');
      }
    }
  }
  s.jackals = s.jackals.filter((j) => j.hp > 0);
  if (!hit) addFloat(s, p.x, p.y - 34, 'whoosh', '#d8c49a');
}

export function tryBuild(s, x, y) {
  const kind = s.buildSel;
  const def = BUILD_COSTS[kind];
  if (!def) return;
  // only the resource keys are a cost; label/key/desc are metadata
  const cost = {};
  for (const k of ['wood', 'stone', 'brick', 'clay']) {
    if (def[k]) cost[k] = def[k];
  }
  if (!canAfford(s.res, cost)) {
    s.toast = 'Tidak cukup bahan: ' + def.desc; s.toastT = 2; return;
  }
  // placement rules: inside the arena, not on the pond, not on another building
  if (y < 100 || y > 600 || x < 60 || x > 1220) {
    s.toast = 'Tidak bisa dibangun di sini.'; s.toastT = 2; return;
  }
  if (dist(x, y, LAYOUT.pond.x, LAYOUT.pond.y) < 130) {
    s.toast = 'Tidak bisa dibangun di kolam oasis.'; s.toastT = 2; return;
  }
  for (const b of s.buildings) {
    if (dist(x, y, b.x, b.y) < 60) { s.toast = 'Terlalu dekat dengan bangunan lain.'; s.toastT = 2; return; }
  }
  if (kind === 'well' && hasDeepWell(s)) {
    s.toast = 'Sumur sudah dalam.'; s.toastT = 2; return;
  }
  if (kind === 'oven' && hasOven(s)) {
    s.toast = 'Oven sudah ada.'; s.toastT = 2; return;
  }
  payCost(s.res, cost);
  if (kind === 'well') {
    const w = s.buildings.find((b) => b.kind === 'well');
    if (w) w.deep = true;
  } else if (kind === 'palisade') {
    s.palisade.push({ x, y, hp: 60, maxHp: 60 });
  } else {
    s.buildings.push({ kind, x, y, hp: 100 });
    if (cost.brick) s.stats.bricksLaid += cost.brick;
  }
  s.stats.buildingsBuilt += 1;
  addLog(s, 'Membangun ' + def.label + '!');
  addFloat(s, x, y - 30, def.label + ' ✓', '#7ddc7d');
  s.buildMode = false;
}

export function updatePlayer(s, input, dt) {
  const p = s.player;
  let mx = 0; let my = 0;
  const k = input.keys;
  if (k.has('KeyA') || k.has('ArrowLeft')) mx -= 1;
  if (k.has('KeyD') || k.has('ArrowRight')) mx += 1;
  if (k.has('KeyW') || k.has('ArrowUp')) my -= 1;
  if (k.has('KeyS') || k.has('ArrowDown')) my += 1;
  p.moving = mx !== 0 || my !== 0;
  if (p.moving) {
    const len = Math.hypot(mx, my);
    p.x += (mx / len) * PLAYER_SPEED * dt;
    p.y += (my / len) * PLAYER_SPEED * dt;
    if (mx !== 0) p.dir = mx > 0 ? 1 : -1;
    // keep inside the play area
    p.x = Math.max(30, Math.min(1250, p.x));
    p.y = Math.max(96, Math.min(626, p.y));
    // don't walk through the pond
    const dPond = dist(p.x, p.y, LAYOUT.pond.x, LAYOUT.pond.y);
    if (dPond < 118) {
      const a = Math.atan2(p.y - LAYOUT.pond.y, p.x - LAYOUT.pond.x);
      p.x = LAYOUT.pond.x + Math.cos(a) * 118;
      p.y = LAYOUT.pond.y + Math.sin(a) * 118;
    }
  }
  if (p.swingCd > 0) p.swingCd -= dt;
  if (p.swingT > 0) p.swingT -= dt;
  if (p.hurtT > 0) p.hurtT -= dt;
  if (s.interactCd > 0) s.interactCd -= dt;
  if (s.cookCd > 0) s.cookCd -= dt;
  if (s.toastT > 0) s.toastT -= dt;
  if (s.shake > 0) s.shake = Math.max(0, s.shake - dt * 20);
  for (const f of s.floats) f.t += dt;
  s.floats = s.floats.filter((f) => f.t < 1.2);
  void isNight;
}
