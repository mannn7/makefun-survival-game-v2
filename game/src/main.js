// DUNEHOLD — main.js
// One job: boot the game, run the loop, and update the simulation —
// clock, needs, jackals, garden, storm, tower, win/lose. Rendering and
// input live in their own files.

import { VIEW_W, VIEW_H, DAY_LENGTH_S, TOTAL_DAYS, DRAIN, JACKAL_HP, JACKAL_SPEED, JACKAL_DAMAGE, JACKAL_ATTACK_S } from './config.js';
import { freshState, advanceClock, isNight, addLog, addFloat } from './state.js';
import { buildWorld, spawnPoints, nearestPalisade, countTowers, dist } from './world.js';
import { render } from './render.js';
import {
  makeInput, updatePlayer, interact, drinkWater, eatDate, eatStew,
  cookStew, craftBrick, spearSwing, tryBuild,
} from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(location.search);
const shotN = Number(params.get('shot') || 0);
const seed = Number(params.get('seed') || 7);

let s = freshState(seed);
let input = makeInput();
buildWorld(s);
if (shotN >= 1 && shotN <= 4) {
  applyShot(s, shotN);
  s.shotAnimT = 2.0; // frozen animation clock: deterministic screenshots
}

function restart() {
  s = freshState(seed);
  input = makeInput();
  buildWorld(s);
  if (shotN >= 1 && shotN <= 4) {
    applyShot(s, shotN);
    s.shotAnimT = 2.0;
  }
}

// ---- keyboard -------------------------------------------------------------

window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
  if (e.repeat) return;
  input.keys.add(e.code);
  if (s.mode === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
    s.mode = 'play';
    s.startedAt = performance.now();
    return;
  }
  if (e.code === 'KeyR') { restart(); return; }
  if (s.mode !== 'play') return;
  if (e.code === 'KeyP') { s.paused = !s.paused; return; }
  if (s.paused) return;
  if (e.code === 'KeyE') interact(s);
  if (e.code === 'Space') spearSwing(s);
  if (e.code === 'Digit1') { if (s.buildMode) s.buildSel = 'palisade'; else drinkWater(s); }
  if (e.code === 'Digit2') { if (s.buildMode) s.buildSel = 'well'; else eatDate(s); }
  if (e.code === 'Digit3') { if (s.buildMode) s.buildSel = 'oven'; else cookStew(s); }
  if (e.code === 'Digit4') { if (s.buildMode) s.buildSel = 'tower'; else craftBrick(s); }
  if (e.code === 'Digit5') eatStew(s);
  if (e.code === 'KeyB') { s.buildMode = !s.buildMode; s.buildGhost = null; }
});
window.addEventListener('keyup', (e) => input.keys.delete(e.code));

// ---- mouse ------------------------------------------------------------------

function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (VIEW_W / r.width),
    y: (e.clientY - r.top) * (VIEW_H / r.height),
  };
}

canvas.addEventListener('mousemove', (e) => {
  const p = canvasPos(e);
  input.mouse.x = p.x; input.mouse.y = p.y;
  if (s.buildMode && s.mode === 'play') {
    const ok = p.y > 100 && p.y < 600 && p.x > 60 && p.x < 1220 &&
      dist(p.x, p.y, 560, 360) > 130 &&
      !s.buildings.some((b) => dist(p.x, p.y, b.x, b.y) < 60);
    s.buildGhost = { x: p.x, y: p.y, ok, label: s.buildSel };
  }
});

canvas.addEventListener('click', (e) => {
  const p = canvasPos(e);
  if (s.mode === 'title') { s.mode = 'play'; s.startedAt = performance.now(); return; }
  if (s.mode === 'won' || s.mode === 'lost') return;
  if (s.paused) return;
  if (s.buildMode) { tryBuild(s, p.x, p.y); return; }
  // click a jackal in range -> spear; click a node -> interact; else swing
  const j = s.jackals.find((jj) => dist(p.x, p.y, jj.x, jj.y) < 30);
  if (j && dist(s.player.x, s.player.y, j.x, j.y) < 90) {
    s.player.dir = j.x >= s.player.x ? 1 : -1;
    spearSwing(s);
    return;
  }
  if (dist(p.x, p.y, s.player.x, s.player.y) < 90) interact(s);
  else spearSwing(s);
});

// ---- simulation ---------------------------------------------------------------

let towerCd = 0;

function rollStormForNight(st) {
  st.storm.nextNight = st.rng() < 0.3;
}

function update(dt) {
  if (s.mode !== 'play' || s.paused) return;
  if (s.shotMode) return; // staged screenshot: frozen scene

  const rolled = advanceClock(s, dt);
  if (rolled) {
    if (s.day > TOTAL_DAYS) {
      s.mode = 'won';
      s.victory = { day: TOTAL_DAYS };
      addLog(s, 'Karavan tiba! Amara bertahan 7 hari!');
      return;
    }
    s.stats.nightsSurvived += 1;
    // regrow the oasis each dawn
    for (const p of s.palms) { p.dates = 3; p.wood = 2; }
    for (const r of s.rocks) r.stone = 3;
    s.clayPit.clay = 4;
    if (s.storm.nextNight) {
      s.storm.active = true; s.storm.t = 20;
      addLog(s, '⛈ Badai pasir datang malam ini!');
    }
    rollStormForNight(s);
  }

  // needs drain
  const night = isNight(s);
  const thirstRate = s.storm.active ? DRAIN.thirstStorm : night ? DRAIN.thirstNight : DRAIN.thirstDay;
  const hungerRate = night ? DRAIN.hungerNight : DRAIN.hungerDay;
  s.needs.thirst = Math.max(0, s.needs.thirst - thirstRate * dt);
  s.needs.hunger = Math.max(0, s.needs.hunger - hungerRate * dt);
  if (s.needs.thirst <= 0 || s.needs.hunger <= 0) {
    s.needs.hp = Math.max(0, s.needs.hp - DRAIN.hpStarve * dt);
  } else if (s.needs.thirst > 50 && s.needs.hunger > 50) {
    s.needs.hp = Math.min(100, s.needs.hp + DRAIN.hpRegen * dt);
  }
  if (s.needs.hp <= 0) {
    s.mode = 'lost';
    addLog(s, 'Amara tumbang...');
    return;
  }

  // storm timer
  if (s.storm.active) {
    s.storm.t -= dt;
    if (s.storm.t <= 0) { s.storm.active = false; addLog(s, 'Badai pasir reda.'); }
  }

  // garden growth
  for (const g of s.garden) {
    if (g.watered && g.stage < 3) {
      g.growT += dt;
      if (g.growT >= 20) { g.growT = 0; g.stage += 1; }
    }
  }

  // jackal spawning at night
  if (night) {
    s.jackalTimer -= dt;
    const cap = 3 + s.day;
    if (s.jackalTimer <= 0 && s.jackals.length < cap) {
      s.jackalTimer = 10 + s.rng() * 6;
      const pts = spawnPoints();
      const pt = pts[Math.floor(s.rng() * pts.length)];
      const n = s.day >= 3 && s.jackals.length < cap - 1 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        s.jackals.push({
          x: pt.x + (s.rng() - 0.5) * 40, y: pt.y + (s.rng() - 0.5) * 40,
          hp: JACKAL_HP, state: 'chase', dir: -1, atkCd: 0, hitT: 0, seed: s.rng() * 10,
        });
      }
      addLog(s, 'Jackal datang dari ' + (pt.x > 1000 ? 'timur' : 'utara') + '!');
    }
  }

  // jackal AI
  const speed = JACKAL_SPEED * (s.storm.active ? 1.2 : 1);
  for (const j of s.jackals) {
    if (j.hitT > 0) j.hitT -= dt;
    if (j.atkCd > 0) j.atkCd -= dt;
    const dPlayer = dist(j.x, j.y, s.player.x, s.player.y);
    const stake = nearestPalisade(s, j.x, j.y);
    const dStake = stake ? dist(j.x, j.y, stake.x, stake.y) : 1e9;
    // chew the palisade if it blocks the way in, else hunt Amara
    const dCentre = dist(j.x, j.y, 560, 360);
    let tx; let ty; let target = null;
    if (stake && dStake < 130 && dCentre > 300) {
      tx = stake.x; ty = stake.y; target = stake;
    } else {
      tx = s.player.x; ty = s.player.y;
    }
    const d = Math.hypot(tx - j.x, ty - j.y);
    if (d > 26) {
      j.x += ((tx - j.x) / d) * speed * dt;
      j.y += ((ty - j.y) / d) * speed * dt;
      j.dir = tx >= j.x ? 1 : -1;
      j.state = 'chase';
    } else if (j.atkCd <= 0) {
      j.atkCd = JACKAL_ATTACK_S;
      j.state = 'attack';
      if (target) {
        target.hp -= 5;
        addFloat(s, target.x, target.y - 24, '−5', '#ff8a7a');
        if (target.hp <= 0) {
          s.palisade = s.palisade.filter((p) => p !== target);
          addLog(s, 'Satu pasak palisade hancur!');
        }
      } else if (dPlayer < 34) {
        s.needs.hp = Math.max(0, s.needs.hp - JACKAL_DAMAGE);
        s.player.hurtT = 0.4;
        s.shake = 6;
        addFloat(s, s.player.x, s.player.y - 30, '−5 HP', '#ff8a7a');
        addLog(s, 'Jackal menggigit Amara! −5 HP');
      }
    }
  }

  // watchtowers throw spears
  towerCd -= dt;
  const towers = countTowers(s);
  if (towers > 0 && towerCd <= 0) {
    towerCd = 2;
    const tw = s.buildings.find((b) => b.kind === 'tower');
    if (tw) {
      let best = null; let bd = 230;
      for (const j of s.jackals) {
        const d = dist(tw.x, tw.y, j.x, j.y);
        if (d < bd) { bd = d; best = j; }
      }
      if (best) {
        best.hp -= 1;
        addFloat(s, best.x, best.y - 30, '🏹 −1', '#ffd24d');
        if (best.hp <= 0) {
          s.stats.jackalsSlain += 1;
          addLog(s, 'Menara jaga membunuh jackal! (' + s.stats.jackalsSlain + ' total)');
        }
        s.jackals = s.jackals.filter((j) => j.hp > 0);
      }
    }
  }

  updatePlayer(s, input, dt);
}

// ---- loop ---------------------------------------------------------------------

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  const t = s.shotMode ? s.shotAnimT : now / 1000;
  render(ctx, s, t);
  requestAnimationFrame(frame);
}

// debug hook for self-testing (harmless in the shipped game)
window.DUNEHOLD = { get state() { return s; }, restart };

// Runtime self-test hook: ?autostart=1&selftest=1 starts the game at once
// and, after 9 virtual seconds, dumps a JSON summary of the live
// simulation into a <pre id="selftest-out"> for headless verification.
if (params.get('autostart') === '1') {
  s.mode = 'play';
  s.startedAt = performance.now();
}
if (params.get('selftest') === '1') {
  // Synchronous simulation: N steps x 0.05 s of game time (?steps=N,
  // default 1200 = 60 s), run at once so headless verification does not
  // depend on rAF pacing.
  setTimeout(() => {
    const steps = Number(params.get('steps') || 1200);
    for (let i = 0; i < steps; i++) update(0.05);
    const pre = document.createElement('pre');
    pre.id = 'selftest-out';
    pre.textContent = JSON.stringify({
      mode: s.mode, day: s.day, clockMin: Math.round(s.clockMin),
      jackals: s.jackals.length, palisade: s.palisade.length,
      needs: {
        hp: Math.round(s.needs.hp),
        hunger: Math.round(s.needs.hunger),
        thirst: Math.round(s.needs.thirst),
      },
      res: s.res, log: s.log.slice(0, 3),
    });
    document.body.appendChild(pre);
  }, 500);
}
requestAnimationFrame(frame);
