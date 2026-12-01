// DUNEHOLD — world.js
// One job: the oasis itself — where every palm, rock, plot, pit and building
// sits, plus palisade-ring and jackal-spawn geometry. Pure layout data.

import { VIEW_W } from './config.js';

// Fixed arena layout (screen = world, 1280x720, no camera — the whole game
// is visible in one screenshot).
export const LAYOUT = {
  pond: { x: 560, y: 360, rx: 150, ry: 68 },
  well: { x: 716, y: 318 },
  oven: { x: 842, y: 430 },
  clayPit: { x: 1096, y: 548 },
  tent: { x: 470, y: 252 },
  campfire: { x: 640, y: 470 },
  palms: [
    { x: 296, y: 216 }, { x: 424, y: 176 }, { x: 916, y: 196 },
    { x: 1032, y: 296 }, { x: 238, y: 486 }, { x: 1136, y: 176 },
    { x: 180, y: 380 }, { x: 1060, y: 470 },
  ],
  rocks: [
    { x: 178, y: 296 }, { x: 1184, y: 420 }, { x: 706, y: 566 },
    { x: 986, y: 552 }, { x: 330, y: 590 },
  ],
  garden: [
    { x: 392, y: 528 }, { x: 452, y: 528 }, { x: 512, y: 528 }, { x: 572, y: 528 },
  ],
  // palisade ring around the camp, centre (560,360) r=330, east gate gap
  palisadeCentre: { x: 560, y: 360 },
  palisadeRadius: 330,
  gateAngle: 0, // east, where jackals come from
};

export function buildWorld(state) {
  const s = state;
  // palms: each holds dates + wood, regrows over the day
  s.palms = LAYOUT.palms.map((p, i) => ({
    x: p.x, y: p.y, dates: 3, wood: 2, regrowT: 0, id: i,
  }));
  s.rocks = LAYOUT.rocks.map((p, i) => ({ x: p.x, y: p.y, stone: 3, id: i }));
  s.garden = LAYOUT.garden.map((p, i) => ({
    x: p.x, y: p.y, stage: 0, watered: false, growT: 0, id: i,
  }));
  s.clayPit = { x: LAYOUT.clayPit.x, y: LAYOUT.clayPit.y, clay: 4 };
  // palisade ring: 14 stakes, gap at the east gate
  s.palisade = [];
  const n = 14;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    if (Math.abs(a - LAYOUT.gateAngle) < 0.42) continue; // the gate
    s.palisade.push({
      x: LAYOUT.palisadeCentre.x + Math.cos(a) * LAYOUT.palisadeRadius,
      y: LAYOUT.palisadeCentre.y + Math.sin(a) * LAYOUT.palisadeRadius * 0.62,
      hp: 60, maxHp: 60,
    });
  }
  // starting buildings: the well (shallow) and one oven are already there
  s.buildings = [
    { kind: 'well', x: LAYOUT.well.x, y: LAYOUT.well.y, hp: 100, deep: false },
    { kind: 'oven', x: LAYOUT.oven.x, y: LAYOUT.oven.y, hp: 100 },
  ];
}

// Jackals enter from the east gate and the north dunes.
export function spawnPoints() {
  return [
    { x: VIEW_W - 20, y: 300 + Math.random() * 160 },
    { x: VIEW_W - 20, y: 180 + Math.random() * 80 },
    { x: 500 + Math.random() * 300, y: 84 },
  ];
}

// Nearest palisade stake to a point (jackals chew through it first).
export function nearestPalisade(s, x, y) {
  let best = null; let bd = 1e9;
  for (const p of s.palisade) {
    const d = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}

export function hasOven(s) {
  return s.buildings.some((b) => b.kind === 'oven');
}

export function hasDeepWell(s) {
  return s.buildings.some((b) => b.kind === 'well' && b.deep);
}

export function countTowers(s) {
  return s.buildings.filter((b) => b.kind === 'tower').length;
}

export function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}
