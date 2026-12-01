// DUNEHOLD — shots.js
// One job: stage the four screenshot moments. Each shot mutates a fresh
// state into one dense, readable scene — a real render of the game's own
// code, never an edited image.

import { LAYOUT } from './world.js';
import { addLog } from './state.js';

function setClockDay4Dusk(s) {
  s.day = 4;
  s.clockMin = 17 * 60 + 40; // 17:40, dusk
  s.elapsedDayS = ((17 * 60 + 40 - 6 * 60) / (24 * 60 - 6 * 60)) * 75;
}

// Shot 1 — the cover. Day 4 dusk: jackals at the east gate, palisade +
// well + oven in frame, garden half-watered, full HUD numbers, caravan
// countdown visible.
export function applyShot1(s) {
  setClockDay4Dusk(s);
  s.needs = { hp: 82, hunger: 64, thirst: 58 };
  s.res = { waterL: 12.4, wood: 18, stone: 14, dates: 9, clay: 3, brick: 6, stew: 2 };
  s.stats = {
    jackalsSlain: 5, waterDrunkL: 6.0, waterDrawnL: 12.5,
    bricksMade: 6, bricksLaid: 4, datesGathered: 21,
    woodGathered: 24, stoneGathered: 17, stewCooked: 3,
    nightsSurvived: 3, buildingsBuilt: 7,
  };
  s.player.x = 660; s.player.y = 400; s.player.dir = 1;
  // garden: two watered growing, one mature, one dry
  s.garden[0].watered = true; s.garden[0].stage = 2;
  s.garden[1].watered = true; s.garden[1].stage = 1;
  s.garden[2].stage = 3;
  s.garden[3].stage = 0;
  // palms partly harvested
  s.palms[0].dates = 1; s.palms[0].wood = 1;
  s.palms[1].dates = 0; s.palms[1].wood = 2;
  s.palms[2].dates = 3; s.palms[2].wood = 1;
  s.rocks[0].stone = 1; s.rocks[1].stone = 2;
  s.clayPit.clay = 2;
  // a deep well + a watchtower already built
  const well = s.buildings.find((b) => b.kind === 'well');
  if (well) well.deep = true;
  s.buildings.push({ kind: 'tower', x: 900, y: 300, hp: 100 });
  // three jackals pressing the east gate, one chewing a stake
  s.jackals = [
    { x: 920, y: 330, hp: 3, state: 'attack', dir: -1, atkCd: 0.4, hitT: 0, seed: 1 },
    { x: 950, y: 380, hp: 2, state: 'chase', dir: -1, atkCd: 0, hitT: 0.2, seed: 2 },
    { x: 890, y: 290, hp: 3, state: 'chase', dir: -1, atkCd: 0, hitT: 0, seed: 3 },
  ];
  // one palisade stake already chewed down
  if (s.palisade[0]) s.palisade[0].hp = 22;
  addLog(s, 'Jackal menyerang palisade timur!');
  addLog(s, 'Menyiram kebun — 2,0 L air (kurma tumbuh)');
  addLog(s, 'Memasak 1 stew (2 kurma + 1,0 L air)');
  addLog(s, 'Menggali 3,5 L air dari sumur dalam');
  s.toast = 'Senja — jackal datang dari timur!';
  s.toastT = 99;
}

// Shot 2 — noon gathering. Day 2, bright sun, Amara at a palm.
export function applyShot2(s) {
  s.day = 2;
  s.clockMin = 11 * 60 + 20;
  s.elapsedDayS = ((11 * 60 + 20 - 6 * 60) / (24 * 60 - 6 * 60)) * 75;
  s.needs = { hp: 96, hunger: 78, thirst: 66 };
  s.res = { waterL: 6.5, wood: 9, stone: 6, dates: 7, clay: 1, brick: 0, stew: 1 };
  s.stats = {
    jackalsSlain: 1, waterDrunkL: 3.0, waterDrawnL: 7.0,
    bricksMade: 0, bricksLaid: 0, datesGathered: 9,
    woodGathered: 11, stoneGathered: 8, stewCooked: 1,
    nightsSurvived: 1, buildingsBuilt: 2,
  };
  s.player.x = 310; s.player.y = 250; s.player.dir = 1;
  s.garden[0].watered = true; s.garden[0].stage = 1;
  s.garden[1].watered = true; s.garden[1].stage = 1;
  s.palms[0].dates = 2; s.palms[0].wood = 2;
  addLog(s, 'Memetik 2 kurma dari palem');
  addLog(s, 'Menggali 2,0 L air dari sumur');
  addLog(s, 'Menyiram kebun — 2,0 L air (kurma tumbuh)');
  s.toast = 'Siang terik — kumpulkan sebelum malam!';
  s.toastT = 99;
}

// Shot 3 — night attack + sandstorm. Day 5, 23:10, torches lit.
export function applyShot3(s) {
  s.day = 5;
  s.clockMin = 23 * 60 + 10;
  s.elapsedDayS = ((23 * 60 + 10 - 6 * 60) / (24 * 60 - 6 * 60)) * 75;
  s.needs = { hp: 64, hunger: 52, thirst: 44 };
  s.res = { waterL: 9.8, wood: 14, stone: 11, dates: 6, clay: 4, brick: 4, stew: 1 };
  s.stats = {
    jackalsSlain: 8, waterDrunkL: 9.0, waterDrawnL: 18.0,
    bricksMade: 8, bricksLaid: 6, datesGathered: 29,
    woodGathered: 31, stoneGathered: 22, stewCooked: 4,
    nightsSurvived: 4, buildingsBuilt: 9,
  };
  s.player.x = 680; s.player.y = 415; s.player.dir = 1;
  s.player.swingT = 0.2;
  const well = s.buildings.find((b) => b.kind === 'well');
  if (well) well.deep = true;
  s.buildings.push({ kind: 'tower', x: 900, y: 300, hp: 100 });
  s.garden[0].watered = true; s.garden[0].stage = 3;
  s.garden[1].stage = 2;
  s.storm = { active: true, t: 12, nextNight: false };
  s.jackals = [
    { x: 760, y: 340, hp: 2, state: 'attack', dir: -1, atkCd: 0.3, hitT: 0.1, seed: 4 },
    { x: 820, y: 420, hp: 3, state: 'chase', dir: -1, atkCd: 0, hitT: 0, seed: 5 },
    { x: 700, y: 290, hp: 1, state: 'chase', dir: 1, atkCd: 0, hitT: 0.25, seed: 6 },
    { x: 980, y: 360, hp: 3, state: 'chase', dir: -1, atkCd: 0, hitT: 0, seed: 7 },
  ];
  if (s.palisade[1]) s.palisade[1].hp = 18;
  if (s.palisade[2]) s.palisade[2].hp = 35;
  addLog(s, 'Jackal menyerang palisade timur!');
  addLog(s, '⛈ Badai pasir datang — haus 2× lebih cepat');
  addLog(s, 'Jackal dibunuh! (8 total)');
  addLog(s, 'Menara jaga melempar tombak!');
  s.toast = 'Malam ke-5 — bertahan sampai fajar!';
  s.toastT = 99;
}

// Shot 4 — victory recap. Day 7, the caravan arrives.
export function applyShot4(s) {
  s.day = 7;
  s.clockMin = 8 * 60;
  s.elapsedDayS = ((8 * 60 - 6 * 60) / (24 * 60 - 6 * 60)) * 75;
  s.needs = { hp: 88, hunger: 72, thirst: 81 };
  s.res = { waterL: 14.2, wood: 22, stone: 16, dates: 12, clay: 2, brick: 8, stew: 3 };
  s.stats = {
    jackalsSlain: 14, waterDrunkL: 15.0, waterDrawnL: 31.5,
    bricksMade: 12, bricksLaid: 10, datesGathered: 47,
    woodGathered: 52, stoneGathered: 34, stewCooked: 7,
    nightsSurvived: 6, buildingsBuilt: 12,
  };
  s.player.x = 620; s.player.y = 430; s.player.dir = 1;
  const well = s.buildings.find((b) => b.kind === 'well');
  if (well) well.deep = true;
  s.buildings.push({ kind: 'tower', x: 900, y: 300, hp: 100 });
  s.garden[0].stage = 3; s.garden[1].stage = 3; s.garden[2].stage = 2;
  s.mode = 'won';
}

export function applyShot(s, n) {
  if (n === 1) applyShot1(s);
  else if (n === 2) applyShot2(s);
  else if (n === 3) applyShot3(s);
  else if (n === 4) applyShot4(s);
  else applyShot1(s);
  s.shotMode = true;
  if (s.mode === 'title') s.mode = 'play';
}
