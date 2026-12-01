// DUNEHOLD — config.js
// One job: every tunable number, colour and name in one place.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const HUD_H = 64;          // top bar height
export const BAR_H = 80;          // bottom bar height
export const PLAY_TOP = HUD_H;
export const PLAY_BOTTOM = VIEW_H - BAR_H;

export const DAY_LENGTH_S = 75;   // one in-game day in real seconds
export const TOTAL_DAYS = 7;
export const DAY_START_MIN = 6 * 60; // day 1 begins at 06:00

export const PLAYER_SPEED = 175;  // px per second
export const PLAYER_RADIUS = 14;
export const SPEAR_RANGE = 52;
export const SPEAR_DAMAGE = 1;
export const SPEAR_COOLDOWN_S = 0.45;

export const JACKAL_HP = 3;
export const JACKAL_SPEED = 62;
export const JACKAL_DAMAGE = 5;
export const JACKAL_ATTACK_S = 1.0;

export const PALISADE_HP = 60;
export const WELL_BASE_YIELD_L = 2.0;   // litres per dig, shallow well
export const WELL_DEEP_YIELD_L = 3.5;   // litres per dig, deep well
export const DIG_COOLDOWN_S = 1.2;

export const DRINK_L = 1.0;       // litres per drink
export const DRINK_THIRST = 30;
export const DATE_HUNGER = 12;
export const STEW_HUNGER = 35;
export const STEW_THIRST = 10;
export const STEW_COST = { dates: 2, waterL: 1 };
export const BRICK_COST = { clay: 1, waterL: 3 };

export const BUILD_COSTS = {
  palisade: { wood: 4, label: 'Palisade', key: '1', desc: '4 Kayu — pagar kayu, tahan jackal' },
  well:     { wood: 6, stone: 4, label: 'Sumur Dalam', key: '2', desc: '6 Kayu + 4 Batu — gali +3,5 L' },
  oven:     { stone: 4, brick: 2, label: 'Oven Tanah', key: '3', desc: '4 Batu + 2 Bata — masak stew' },
  tower:    { wood: 6, brick: 4, label: 'Menara Jaga', key: '4', desc: '6 Kayu + 4 Bata — lempar tombak otomatis' },
};

export const DRAIN = {
  thirstDay: 0.55, thirstNight: 0.35, thirstStorm: 0.85,
  hungerDay: 0.32, hungerNight: 0.42,
  hpStarve: 2.0, hpRegen: 1.0,
};

export const COLOURS = {
  sandLight: '#e8c98a', sand: '#dcb877', sandDark: '#c9a35f',
  dune: '#d9b06a', duneDark: '#c49a52',
  water: '#3fa7c4', waterDeep: '#2b7f9e', waterShallow: '#7cc7d8',
  palmTrunk: '#8a5a2b', palmLeaf: '#3f7d3a', palmLeafDark: '#2f6130',
  dateFruit: '#d94f2b',
  rock: '#9a938a', rockDark: '#7d766d',
  clay: '#b5653a', brick: '#a34d28',
  wood: '#7a4a21', woodLight: '#a06a35',
  night: '#0d1b3d', dusk: '#e8803c', dawn: '#f2a65a',
  hudBg: '#2b1d0e', hudPanel: '#3a2a16', hudLine: '#6b4d26',
  text: '#fff3d6', textDim: '#d8c49a', gold: '#ffcf4d',
  hp: '#e5484d', hunger: '#f5a623', thirst: '#37a9e1',
  jackal: '#4a4038', jackalBelly: '#8a7a66',
  amara: '#7a4a8a', amaraTrim: '#ffd24d',
};

export const NAMES = {
  title: 'DUNEHOLD',
  subtitle: '7 hari di oasis terakhir — setiap tetes air adalah keputusan',
  hero: 'Amara',
  heroTitle: 'penjaga karavan',
  oasis: 'Oasis Terakhir',
  caravan: 'Karavan',
};
