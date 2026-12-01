// DUNEHOLD — state.js
// One job: the whole game state, created fresh, plus the small pure helpers
// that read it (clock, day/night, needs, stats). No drawing, no input here.

import {
  DAY_LENGTH_S, DAY_START_MIN, TOTAL_DAYS,
} from './config.js';

// mulberry32 — tiny deterministic RNG so staged screenshots are repeatable.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function freshState(seed = 7) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    mode: 'title',        // 'title' | 'play' | 'won' | 'lost'
    paused: false,
    shotMode: false,      // true when ?shot=N staged a screenshot
    shotAnimT: 0,         // frozen animation clock in shot mode
    day: 1,
    clockMin: DAY_START_MIN, // minutes since midnight
    elapsedDayS: 0,       // seconds into the current day
    timeScale: 1,
    player: {
      x: 560, y: 452, dir: 1, moving: false,
      swingT: 0, swingCd: 0, hurtT: 0,
    },
    needs: { hp: 100, hunger: 86, thirst: 78 },
    res: { waterL: 8.0, wood: 6, stone: 4, dates: 5, clay: 2, brick: 0, stew: 1 },
    stats: {
      jackalsSlain: 0, waterDrunkL: 0, waterDrawnL: 0,
      bricksMade: 0, bricksLaid: 0, datesGathered: 0,
      woodGathered: 0, stoneGathered: 0, stewCooked: 0,
      nightsSurvived: 0, buildingsBuilt: 0,
    },
    // world entities live in world.js; state only holds the dynamic lists
    jackals: [],          // {x,y,hp,state,tx,ty,atkCd,hitT,seed}
    buildings: [],        // {kind,x,y,hp}
    palisade: [],         // {x,y,hp} ring segments
    garden: [],           // {x,y,stage,watered} stage 0..3
    storm: { active: false, t: 0, nextNight: false },
    jackalTimer: 8,       // seconds until next night spawn
    nightSpawned: 0,
    buildMode: false,
    buildSel: 'palisade',
    buildGhost: null,     // {x,y,ok}
    interactCd: 0,
    cookCd: 0,
    log: [],
    toast: '',
    toastT: 0,
    shake: 0,
    floats: [],           // {x,y,text,colour,t} pickup popups
    victory: null,        // filled on win
    startedAt: 0,
  };
}

// ---- clock / light -------------------------------------------------------

export function minutesOfDay(s) {
  return s.clockMin;
}

export function isNight(s) {
  const m = s.clockMin;
  return m < 5 * 60 + 30 || m >= 18 * 60;
}

export function isDusk(s) {
  const m = s.clockMin;
  return m >= 17 * 60 && m < 19 * 60;
}

export function isDawn(s) {
  const m = s.clockMin;
  return m >= 5 * 60 && m < 7 * 60;
}

// 0 = deep night, 1 = full noon. Drives sky tint + light.
export function daylight(s) {
  const m = s.clockMin;
  if (m >= 7 * 60 && m < 17 * 60) return 1;
  if (m >= 17 * 60 && m < 19 * 60) return 1 - (m - 17 * 60) / 120;
  if (m >= 5 * 60 && m < 7 * 60) return (m - 5 * 60) / 120;
  return 0;
}

export function clockText(s) {
  const h = Math.floor(s.clockMin / 60);
  const m = Math.floor(s.clockMin % 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

export function daysLeft(s) {
  return TOTAL_DAYS - s.day + 1;
}

export function advanceClock(s, dt) {
  s.elapsedDayS += dt;
  s.clockMin = DAY_START_MIN + (s.elapsedDayS / DAY_LENGTH_S) * (24 * 60 - DAY_START_MIN);
  if (s.elapsedDayS >= DAY_LENGTH_S) {
    // new day begins at 06:00 again
    s.day += 1;
    s.elapsedDayS = 0;
    s.clockMin = DAY_START_MIN;
    s.nightSpawned = 0;
    return true; // day rolled over
  }
  return false;
}

// ---- resources / needs ---------------------------------------------------

export function addLog(s, text) {
  s.log.unshift(text);
  if (s.log.length > 4) s.log.pop();
}

export function addFloat(s, x, y, text, colour) {
  s.floats.push({ x, y, text, colour: colour || '#fff3d6', t: 0 });
  if (s.floats.length > 12) s.floats.shift();
}

export function canAfford(res, cost) {
  for (const k of Object.keys(cost)) {
    if ((res[k] ?? 0) < cost[k]) return false;
  }
  return true;
}

export function payCost(res, cost) {
  for (const k of Object.keys(cost)) res[k] -= cost[k];
}

export function waterUseText(s) {
  return 'AIR: minum ' + s.res.waterL.toFixed(1) + ' L  •  siram kebun 2,0 L  •  bata 3,0 L';
}
