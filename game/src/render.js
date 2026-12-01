// DUNEHOLD — render.js (part 1: the world)
// One job: draw the oasis — sand, pond, palms, buildings, jackals, Amara.
// All art is vector canvas code, drawn fresh every frame.

import { COLOURS, VIEW_W, VIEW_H, HUD_H, BAR_H } from './config.js';
import { LAYOUT, dist } from './world.js';
import {
  daylight, isNight, isDusk, clockText, daysLeft,
} from './state.js';

function circle(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---- sand ---------------------------------------------------------------

export function drawBackground(ctx, s, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  const dl = daylight(s);
  if (dl > 0.7) { g.addColorStop(0, '#f0d194'); g.addColorStop(1, '#dcb877'); }
  else if (dl > 0.25) { g.addColorStop(0, '#e8a860'); g.addColorStop(1, '#c98d4e'); }
  else { g.addColorStop(0, '#2a2f55'); g.addColorStop(1, '#1a2140'); }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // dune ridges
  ctx.fillStyle = daylight(s) > 0.25 ? COLOURS.dune : '#232a4d';
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.quadraticCurveTo(320, 110, 640, 150);
  ctx.quadraticCurveTo(960, 190, 1280, 140);
  ctx.lineTo(1280, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();

  // speckles + tufts (seeded, static)
  const rng = s.rng;
  ctx.save();
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < 90; i++) {
    const x = (i * 137.5) % VIEW_W;
    const y = 90 + ((i * 89.3) % 560);
    ctx.fillStyle = i % 3 ? '#b98f4e' : '#e9cd92';
    ctx.fillRect(x, y, 3, 2);
  }
  ctx.restore();
  void rng; void t;
}

// ---- pond, garden, nodes -------------------------------------------------

export function drawPond(ctx, s, t) {
  const p = LAYOUT.pond;
  const dl = daylight(s);
  ctx.fillStyle = dl > 0.25 ? '#c9a35f' : '#1c2547';
  ellipse(ctx, p.x, p.y + 6, p.rx + 12, p.ry + 10);
  ctx.fillStyle = dl > 0.25 ? COLOURS.water : '#1e4a66';
  ellipse(ctx, p.x, p.y, p.rx, p.ry);
  ctx.fillStyle = COLOURS.waterShallow;
  ctx.globalAlpha = 0.7;
  ellipse(ctx, p.x - 30, p.y - 14, 62, 18);
  ctx.globalAlpha = 1;
  // shimmer
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const yy = p.y - 20 + i * 18 + Math.sin(t * 1.4 + i * 2) * 2;
    ctx.beginPath();
    ctx.moveTo(p.x - 70 + i * 14, yy);
    ctx.quadraticCurveTo(p.x - 20 + i * 10, yy + 4, p.x + 40 - i * 8, yy);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OASIS TERAKHIR', p.x, p.y + p.ry + 18);
}

export function drawGarden(ctx, s) {
  for (const g of s.garden) {
    ctx.fillStyle = '#8a5a2b';
    rr(ctx, g.x - 24, g.y - 12, 48, 26, 5); ctx.fill();
    ctx.fillStyle = g.watered ? '#5d8a3c' : '#7a6a42';
    rr(ctx, g.x - 20, g.y - 9, 40, 20, 4); ctx.fill();
    if (g.stage > 0) {
      ctx.fillStyle = g.stage >= 3 ? '#2f6130' : '#4a7a35';
      for (let i = 0; i < g.stage; i++) {
        const lx = g.x - 14 + i * 14;
        ctx.beginPath();
        ctx.moveTo(lx, g.y + 4); ctx.lineTo(lx - 5, g.y - 8 - g.stage * 2);
        ctx.lineTo(lx + 5, g.y - 8 - g.stage * 2); ctx.closePath(); ctx.fill();
      }
    }
    if (g.stage >= 3) {
      ctx.fillStyle = COLOURS.dateFruit;
      circle(ctx, g.x - 8, g.y - 10, 3);
      circle(ctx, g.x + 8, g.y - 12, 3);
    }
    if (g.watered) {
      ctx.fillStyle = '#7cc7d8';
      ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('💧', g.x, g.y - 16);
    }
  }
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('KEBUN KURMA', LAYOUT.garden[0].x - 24, LAYOUT.garden[0].y - 26);
}

export function drawPalms(ctx, s, t) {
  for (const p of s.palms) {
    const sway = Math.sin(t * 0.9 + p.id * 1.7) * 3;
    ctx.strokeStyle = COLOURS.palmTrunk;
    ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + sway * 0.4, p.y - 46); ctx.stroke();
    ctx.fillStyle = COLOURS.palmLeaf;
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.5;
      ctx.beginPath();
      ctx.moveTo(p.x + sway * 0.4, p.y - 46);
      ctx.quadraticCurveTo(
        p.x + sway * 0.4 + Math.cos(a) * 26, p.y - 46 + Math.sin(a) * 20 - 8,
        p.x + sway + Math.cos(a) * 40, p.y - 46 + Math.sin(a) * 30 + 6,
      );
      ctx.quadraticCurveTo(
        p.x + sway * 0.4 + Math.cos(a) * 20, p.y - 46 + Math.sin(a) * 14 + 4,
        p.x + sway * 0.4, p.y - 46,
      );
      ctx.fill();
    }
    if (p.dates > 0) {
      ctx.fillStyle = COLOURS.dateFruit;
      for (let i = 0; i < p.dates; i++) {
        circle(ctx, p.x - 8 + i * 8, p.y - 38, 3.4);
      }
    }
    if (p.wood > 0) {
      ctx.fillStyle = '#fff3d6';
      ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      const lx = Math.max(70, Math.min(p.x, 990));
      ctx.fillText('🌴 ' + p.dates + ' kurma • ' + p.wood + ' kayu', lx, p.y + 16);
    }
  }
}

export function drawRocks(ctx, s) {
  for (const r of s.rocks) {
    ctx.fillStyle = COLOURS.rockDark;
    ellipse(ctx, r.x, r.y + 4, 26, 12);
    ctx.fillStyle = COLOURS.rock;
    ctx.beginPath();
    ctx.moveTo(r.x - 22, r.y + 4); ctx.lineTo(r.x - 10, r.y - 16);
    ctx.lineTo(r.x + 8, r.y - 20); ctx.lineTo(r.x + 22, r.y + 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    if (r.stone > 0) {
      const lx = Math.max(60, Math.min(r.x, 1000));
      ctx.fillText('🪨 ' + r.stone + ' batu', lx, r.y + 22);
    }
  }
  const c = s.clayPit;
  ctx.fillStyle = '#8a4a28';
  ellipse(ctx, c.x, c.y, 34, 16);
  ctx.fillStyle = COLOURS.clay;
  ellipse(ctx, c.x, c.y - 4, 28, 12);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('TANAH LIAT — ' + c.clay + ' liat', c.x, c.y + 32);
}

// ---- buildings -----------------------------------------------------------

export function drawBuildings(ctx, s, t) {
  // tent
  const tn = LAYOUT.tent;
  ctx.fillStyle = '#c96f3b';
  ctx.beginPath();
  ctx.moveTo(tn.x - 34, tn.y + 14); ctx.lineTo(tn.x, tn.y - 26); ctx.lineTo(tn.x + 34, tn.y + 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a4a28';
  ctx.beginPath();
  ctx.moveTo(tn.x - 10, tn.y + 14); ctx.lineTo(tn.x, tn.y - 6); ctx.lineTo(tn.x + 10, tn.y + 14);
  ctx.closePath(); ctx.fill();

  // campfire
  const cf = LAYOUT.campfire;
  ctx.fillStyle = '#6b4d26';
  ellipse(ctx, cf.x, cf.y, 16, 7);
  const fl = 8 + Math.sin(t * 6) * 2;
  ctx.fillStyle = '#f5a623';
  ctx.beginPath();
  ctx.moveTo(cf.x, cf.y - 6 - fl); ctx.quadraticCurveTo(cf.x + 7, cf.y - 2, cf.x, cf.y + 2);
  ctx.quadraticCurveTo(cf.x - 7, cf.y - 2, cf.x, cf.y - 6 - fl); ctx.fill();
  ctx.fillStyle = '#e5484d';
  circle(ctx, cf.x, cf.y - 4, 4);

  for (const b of s.buildings) {
    if (b.kind === 'well') drawWell(ctx, b, t);
    if (b.kind === 'oven') drawOven(ctx, b, t);
    if (b.kind === 'tower') drawTower(ctx, b, t);
  }
}

function drawWell(ctx, b, t) {
  ctx.fillStyle = '#7d766d';
  ellipse(ctx, b.x, b.y + 4, 26, 12);
  ctx.fillStyle = '#a89f92';
  ctx.beginPath(); ctx.arc(b.x, b.y, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1e4a66';
  ctx.beginPath(); ctx.arc(b.x, b.y, 14, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = COLOURS.wood; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(b.x - 20, b.y - 2); ctx.lineTo(b.x - 20, b.y - 40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(b.x + 20, b.y - 2); ctx.lineTo(b.x + 20, b.y - 40); ctx.stroke();
  ctx.fillStyle = COLOURS.woodLight;
  ctx.beginPath();
  ctx.moveTo(b.x - 28, b.y - 38); ctx.lineTo(b.x, b.y - 52); ctx.lineTo(b.x + 28, b.y - 38);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(b.deep ? 'SUMUR DALAM — gali +3,5 L' : 'SUMUR — gali +2,0 L [E]', b.x, b.y + 26);
  void t;
}

function drawOven(ctx, b, t) {
  ctx.fillStyle = '#8a4a28';
  ellipse(ctx, b.x, b.y + 8, 30, 12);
  ctx.fillStyle = COLOURS.clay;
  ctx.beginPath(); ctx.arc(b.x, b.y, 24, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#3a2410';
  ctx.beginPath(); ctx.arc(b.x, b.y + 6, 9, Math.PI, 0); ctx.fill();
  const fl = 5 + Math.sin(t * 7 + 2) * 1.5;
  ctx.fillStyle = '#f5a623';
  ctx.beginPath();
  ctx.moveTo(b.x, b.y - fl); ctx.quadraticCurveTo(b.x + 5, b.y + 2, b.x, b.y + 6);
  ctx.quadraticCurveTo(b.x - 5, b.y + 2, b.x, b.y - fl); ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('OVEN TANAH — masak stew [3]', b.x, b.y + 26);
}

function drawTower(ctx, b) {
  ctx.fillStyle = COLOURS.wood;
  ctx.fillRect(b.x - 14, b.y - 6, 8, 34);
  ctx.fillRect(b.x + 6, b.y - 6, 8, 34);
  ctx.fillStyle = COLOURS.woodLight;
  ctx.fillRect(b.x - 20, b.y - 34, 40, 28);
  ctx.fillStyle = '#5a3a18';
  ctx.fillRect(b.x - 20, b.y - 40, 40, 8);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('MENARA JAGA', b.x, b.y + 44);
}

export function drawPalisade(ctx, s) {
  for (const p of s.palisade) {
    const h = 30 * (p.hp / p.maxHp);
    ctx.fillStyle = p.hp < 30 ? '#a34d28' : COLOURS.wood;
    ctx.beginPath();
    ctx.moveTo(p.x - 5, p.y + 8); ctx.lineTo(p.x - 5, p.y - 22);
    ctx.lineTo(p.x, p.y - 22 - h * 0.3); ctx.lineTo(p.x + 5, p.y - 22);
    ctx.lineTo(p.x + 5, p.y + 8); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('PALISADE — ' + s.palisade.length + ' pasak', 560, 132);
}

// ---- creatures -----------------------------------------------------------

export function drawJackals(ctx, s, t) {
  for (const j of s.jackals) {
    const bob = Math.sin(t * 8 + j.seed * 5) * 2;
    ctx.save();
    ctx.translate(j.x, j.y + bob * 0.3);
    ctx.scale(j.dir, 1);
    // body
    ctx.fillStyle = COLOURS.jackal;
    ellipse(ctx, 0, -6, 20, 10);
    // head + ears
    ellipse(ctx, 16, -12, 9, 7);
    ctx.beginPath();
    ctx.moveTo(12, -18); ctx.lineTo(14, -28); ctx.lineTo(18, -18); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(18, -18); ctx.lineTo(21, -27); ctx.lineTo(24, -17); ctx.closePath(); ctx.fill();
    // snout + eye
    ctx.fillStyle = COLOURS.jackalBelly;
    ellipse(ctx, 23, -10, 5, 3.5);
    ctx.fillStyle = '#ff5a3c';
    circle(ctx, 17, -13, 2);
    // legs
    ctx.strokeStyle = COLOURS.jackal; ctx.lineWidth = 4; ctx.lineCap = 'round';
    const lp = Math.sin(t * 10 + j.seed * 7) * 4;
    ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-12 + lp, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(10 - lp, 8); ctx.stroke();
    // tail
    ctx.beginPath(); ctx.moveTo(-19, -8); ctx.quadraticCurveTo(-30, -14, -28, -2); ctx.stroke();
    ctx.restore();
    // hp pips
    ctx.fillStyle = '#00000088';
    ctx.fillRect(j.x - 14, j.y - 34, 28, 5);
    ctx.fillStyle = '#e5484d';
    ctx.fillRect(j.x - 14, j.y - 34, 28 * (j.hp / 3), 5);
    if (j.state === 'attack') {
      ctx.fillStyle = '#ff5a3c';
      ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('!', j.x, j.y - 40);
    }
  }
}

export function drawPlayer(ctx, s, t) {
  const p = s.player;
  const bob = p.moving ? Math.sin(t * 10) * 2 : Math.sin(t * 2) * 0.8;
  ctx.save();
  ctx.translate(p.x, p.y + bob * 0.3);
  if (p.hurtT > 0) ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 30);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ellipse(ctx, 0, 12, 14, 5);
  // legs
  ctx.strokeStyle = '#4a2a5a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const lp = p.moving ? Math.sin(t * 12) * 5 : 0;
  ctx.beginPath(); ctx.moveTo(-4, 2); ctx.lineTo(-4 + lp, 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, 2); ctx.lineTo(4 - lp, 12); ctx.stroke();
  // robe
  ctx.fillStyle = COLOURS.amara;
  ctx.beginPath();
  ctx.moveTo(-9, 12); ctx.lineTo(-11, -6); ctx.quadraticCurveTo(0, -12, 11, -6);
  ctx.lineTo(9, 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = COLOURS.amaraTrim;
  ctx.fillRect(-11, 8, 22, 3);
  // head + hood
  ctx.fillStyle = '#e8b98a';
  circle(ctx, 0, -14, 7);
  ctx.fillStyle = COLOURS.amara;
  ctx.beginPath(); ctx.arc(0, -15, 9, Math.PI, 0); ctx.fill();
  ctx.fillStyle = COLOURS.amaraTrim;
  ctx.fillRect(-9, -17, 18, 2.5);
  // spear (swings when attacking)
  const sw = p.swingT > 0 ? Math.sin((1 - p.swingT / 0.3) * Math.PI) * -1.2 : -0.5;
  ctx.save();
  ctx.translate(10 * p.dir, -4);
  ctx.rotate(p.dir * (0.5 + sw));
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, -22); ctx.stroke();
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(-4, -20); ctx.lineTo(4, -20); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.restore();
  // name tag
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('AMARA', p.x, p.y - 34);
}

export function drawFloats(ctx, s) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 14px sans-serif';
  for (const f of s.floats) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / 1.2);
    ctx.fillStyle = f.colour;
    ctx.fillText(f.text, f.x, f.y - f.t * 30);
  }
  ctx.globalAlpha = 1;
}

export function drawStorm(ctx, s, t) {
  if (!s.storm.active) return;
  ctx.save();
  ctx.fillStyle = 'rgba(214,164,90,0.16)';
  ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H - BAR_H);
  ctx.strokeStyle = 'rgba(240,210,140,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = ((i * 173 + t * 260) % (VIEW_W + 120)) - 60;
    const y = 90 + ((i * 97) % 520);
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + 34, y + 8); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#ffd24d';
  ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('⛈ BADAI PASIR — haus 2× lebih cepat, jackal lebih cepat!', VIEW_W / 2, HUD_H + 26);
}

// ---- light: night tint, moon, torch glow ---------------------------------

export function drawLight(ctx, s, t) {
  const dl = daylight(s);
  if (dl < 1) {
    ctx.fillStyle = `rgba(10,16,48,${(1 - dl) * 0.42})`;
    ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H - BAR_H);
  }
  if (isNight(s)) {
    // moon
    ctx.fillStyle = '#f4ead0';
    circle(ctx, 990, 118, 22);
    ctx.fillStyle = '#d8cba8';
    circle(ctx, 982, 112, 5); circle(ctx, 998, 124, 4);
    // stars
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 40; i++) {
      const x = (i * 211.7) % VIEW_W;
      const y = 76 + ((i * 53.3) % 200);
      ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.8 + i));
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
    // torch glow: campfire + oven + player
    const glows = [LAYOUT.campfire, { x: LAYOUT.oven.x, y: LAYOUT.oven.y }, s.player];
    for (const g of glows) {
      const r = 90 + Math.sin(t * 5 + g.x) * 8;
      const grad = ctx.createRadialGradient(g.x, g.y, 6, g.x, g.y, r);
      grad.addColorStop(0, 'rgba(255,180,60,0.30)');
      grad.addColorStop(1, 'rgba(255,180,60,0)');
      ctx.fillStyle = grad;
      circle(ctx, g.x, g.y, r);
    }
  }
}

// ---- HUD ------------------------------------------------------------------

function bar(ctx, x, y, w, h, frac, colour, label, value) {
  ctx.fillStyle = '#1c1206';
  rr(ctx, x, y, w, h, 4); ctx.fill();
  ctx.fillStyle = colour;
  if (frac > 0) { rr(ctx, x + 2, y + 2, (w - 4) * Math.max(0, Math.min(1, frac)), h - 4, 3); ctx.fill(); }
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(label, x + 6, y + h / 2 + 4);
  ctx.textAlign = 'right';
  ctx.fillText(value, x + w - 6, y + h / 2 + 4);
  ctx.textAlign = 'left';
}

export function drawHUD(ctx, s) {
  // top bar
  ctx.fillStyle = COLOURS.hudBg;
  ctx.fillRect(0, 0, VIEW_W, HUD_H);
  ctx.fillStyle = COLOURS.hudLine;
  ctx.fillRect(0, HUD_H - 2, VIEW_W, 2);
  ctx.fillStyle = COLOURS.gold;
  ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('🏜️ DUNEHOLD', 12, 28);
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 15px sans-serif';
  const dayNight = isNight(s) ? '🌙 MALAM' : isDusk(s) ? '🌇 SENJA' : '☀️ SIANG';
  ctx.fillText('Hari ' + s.day + '/7  •  ' + clockText(s) + '  •  ' + dayNight, 248, 27);
  ctx.fillStyle = COLOURS.gold;
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('🐪 Karavan datang dalam ' + daysLeft(s) + ' hari', 640, 27);
  ctx.fillStyle = COLOURS.textDim;
  ctx.font = '13px sans-serif';
  ctx.fillText(s.storm.active ? '⛈ Badai pasir' : isNight(s) ? '❄️ Dingin — jackal berburu' : '🔥 Terik — haus cepat', 980, 27);
  // stats strip (row 2 of the top bar)
  ctx.fillStyle = COLOURS.text;
  ctx.font = '13px sans-serif';
  ctx.fillText(
    'Jackal dibunuh ' + s.stats.jackalsSlain + '  •  Air diminum ' + s.stats.waterDrunkL.toFixed(1) +
    ' L  •  Air disimpan ' + s.stats.waterDrawnL.toFixed(1) + ' L  •  Bata dipasang ' +
    s.stats.bricksLaid + '  •  Bangunan ' + s.stats.buildingsBuilt + '  •  Kurma dipetik ' +
    s.stats.datesGathered,
    12, 52,
  );

  // left panel: Amara's needs
  ctx.fillStyle = 'rgba(43,29,14,0.88)';
  rr(ctx, 8, 74, 214, 158, 8); ctx.fill();
  ctx.strokeStyle = COLOURS.hudLine; ctx.lineWidth = 1.5;
  rr(ctx, 8, 74, 214, 158, 8); ctx.stroke();
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('AMARA — penjaga karavan', 18, 94);
  bar(ctx, 18, 102, 194, 20, s.needs.hp / 100, COLOURS.hp, '❤️ HP', Math.round(s.needs.hp));
  bar(ctx, 18, 128, 194, 20, s.needs.hunger / 100, COLOURS.hunger, '🍖 Lapar', Math.round(s.needs.hunger));
  bar(ctx, 18, 154, 194, 20, s.needs.thirst / 100, COLOURS.thirst, '💧 Haus', Math.round(s.needs.thirst));
  ctx.fillStyle = s.needs.thirst < 25 ? '#ff8a7a' : s.needs.hunger < 25 ? '#ffcf4d' : COLOURS.textDim;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(
    s.needs.thirst < 25 ? '⚠️ HAUS! Minum [1] — 1,0 L air' :
    s.needs.hunger < 25 ? '⚠️ LAPAR! Makan kurma [2]' :
    s.needs.hp < 40 ? '⚠️ HP rendah — makan & minum!' : '✓ Amara kuat — terus bertahan',
    18, 196,
  );
  ctx.fillStyle = COLOURS.textDim;
  ctx.font = '12px sans-serif';
  ctx.fillText('Tombak: klik/Spasi • Stew [5]', 18, 218);

  // right panel: supplies + the water trade-off
  ctx.fillStyle = 'rgba(43,29,14,0.88)';
  rr(ctx, 1054, 74, 218, 252, 8); ctx.fill();
  ctx.strokeStyle = COLOURS.hudLine;
  rr(ctx, 1054, 74, 218, 252, 8); ctx.stroke();
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('PERSEDIAAN', 1066, 94);
  const rows = [
    ['💧 Air', s.res.waterL.toFixed(1) + ' L'],
    ['🪵 Kayu', String(s.res.wood)],
    ['🪨 Batu', String(s.res.stone)],
    ['🌴 Kurma', String(s.res.dates)],
    ['🧱 Bata', String(s.res.brick)],
    ['🟤 Tanah liat', String(s.res.clay)],
    ['🍲 Stew', String(s.res.stew)],
  ];
  ctx.font = '13px sans-serif';
  rows.forEach((r, i) => {
    ctx.fillStyle = COLOURS.text;
    ctx.fillText(r[0], 1066, 116 + i * 19);
    ctx.textAlign = 'right';
    ctx.fillStyle = COLOURS.gold;
    ctx.fillText(r[1], 1260, 116 + i * 19);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = COLOURS.gold;
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('AIR DIPAKAI UNTUK:', 1066, 252);
  ctx.fillStyle = COLOURS.textDim;
  ctx.font = '12px sans-serif';
  ctx.fillText('• Minum [1] — 1,0 L', 1066, 270);
  ctx.fillText('• Siram kebun — 2,0 L', 1066, 285);
  ctx.fillText('• Buat bata [4] — 3,0 L', 1066, 300);
  ctx.fillStyle = '#ff8a7a';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('Setiap tetes = keputusan!', 1066, 318);

  // bottom bar: actions + inventory + log
  ctx.fillStyle = COLOURS.hudBg;
  ctx.fillRect(0, VIEW_H - BAR_H, VIEW_W, BAR_H);
  ctx.fillStyle = COLOURS.hudLine;
  ctx.fillRect(0, VIEW_H - BAR_H, VIEW_W, 2);
  const acts = s.buildMode ? [
    { k: '1', t: 'Palisade', c: '4 Kayu' },
    { k: '2', t: 'Sumur Dalam', c: '6 Kayu+4 Batu' },
    { k: '3', t: 'Oven Tanah', c: '4 Batu+2 Bata' },
    { k: '4', t: 'Menara Jaga', c: '6 Kayu+4 Bata' },
    { k: 'B', t: 'Tutup', c: 'bangun' },
  ] : [
    { k: '1', t: 'Minum', c: '1,0 L' },
    { k: '2', t: 'Makan kurma', c: '+12 lapar' },
    { k: '3', t: 'Masak stew', c: '2 kurma+1 L' },
    { k: '4', t: 'Buat bata', c: '1 liat+3 L' },
    { k: 'B', t: 'Bangun', c: 'mode bangun' },
  ];
  acts.forEach((a, i) => {
    const x = 12 + i * 108;
    const sel = s.buildMode && a.k === { palisade: '1', well: '2', oven: '3', tower: '4' }[s.buildSel];
    ctx.fillStyle = sel ? '#6b4d26' : '#3a2a16';
    rr(ctx, x, VIEW_H - BAR_H + 10, 100, 56, 6); ctx.fill();
    ctx.strokeStyle = sel ? COLOURS.gold : COLOURS.hudLine;
    rr(ctx, x, VIEW_H - BAR_H + 10, 100, 56, 6); ctx.stroke();
    ctx.fillStyle = COLOURS.text;
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('[' + a.k + '] ' + a.t, x + 8, VIEW_H - BAR_H + 30);
    ctx.fillStyle = COLOURS.textDim;
    ctx.font = '11px sans-serif';
    ctx.fillText(a.c, x + 8, VIEW_H - BAR_H + 48);
  });
  // inventory strip
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('TAS:', 566, VIEW_H - BAR_H + 28);
  const inv = [
    ['💧', s.res.waterL.toFixed(1) + 'L'], ['🪵', s.res.wood], ['🪨', s.res.stone],
    ['🌴', s.res.dates], ['🧱', s.res.brick], ['🍲', s.res.stew],
  ];
  inv.forEach((it, i) => {
    ctx.fillStyle = '#3a2a16';
    rr(ctx, 600 + i * 52, VIEW_H - BAR_H + 12, 46, 52, 6); ctx.fill();
    ctx.fillStyle = COLOURS.text;
    ctx.font = '16px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(it[0], 623 + i * 52, VIEW_H - BAR_H + 34);
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(String(it[1]), 623 + i * 52, VIEW_H - BAR_H + 52);
    ctx.textAlign = 'left';
  });
  // log
  ctx.font = '12px sans-serif';
  s.log.slice(0, 3).forEach((line, i) => {
    ctx.fillStyle = i === 0 ? COLOURS.text : COLOURS.textDim;
    ctx.fillText('› ' + line, 930, VIEW_H - BAR_H + 24 + i * 16);
  });
  if (s.toast && s.toastT > 0) {
    ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
    const w = ctx.measureText(s.toast).width + 24;
    ctx.fillStyle = 'rgba(20,12,4,0.78)';
    rr(ctx, VIEW_W / 2 - w / 2, VIEW_H - BAR_H - 26, w, 24, 12); ctx.fill();
    ctx.fillStyle = COLOURS.gold;
    ctx.fillText(s.toast, VIEW_W / 2, VIEW_H - BAR_H - 8);
    ctx.textAlign = 'left';
  }
}

// ---- overlays ---------------------------------------------------------------

export function drawTitle(ctx, s) {
  ctx.fillStyle = 'rgba(20,12,4,0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = COLOURS.gold;
  ctx.font = 'bold 64px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('🏜️ DUNEHOLD', VIEW_W / 2, 170);
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('7 hari di oasis terakhir — setiap tetes air adalah keputusan', VIEW_W / 2, 210);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = COLOURS.textDim;
  const lines = [
    'Amara, penjaga karavan, terdampar di oasis terakhir. Karavan kembali dalam 7 hari.',
    'Air adalah segalanya: diminum saat haus, disiram ke kebun kurma, atau dibuat bata.',
    'Siang: kumpulkan kurma, kayu, batu — gali air dari sumur. Malam: jackal gurun menyerang.',
    'Badai pasir merusak bangunan. Bertahanlah sampai karavan datang.',
  ];
  lines.forEach((l, i) => ctx.fillText(l, VIEW_W / 2, 260 + i * 26));
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('WASD / Panah — jalan   •   E / Klik — kumpul & gali   •   Spasi — serang tombak', VIEW_W / 2, 400);
  ctx.fillText('[1] Minum  [2] Makan  [3] Masak stew  [4] Buat bata  [B] Bangun   •   P jeda   •   R mulai ulang', VIEW_W / 2, 426);
  ctx.fillStyle = COLOURS.gold;
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('— Tekan ENTER atau klik untuk mulai —', VIEW_W / 2, 500);
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, s) {
  const won = s.mode === 'won';
  ctx.fillStyle = won ? 'rgba(20,40,16,0.86)' : 'rgba(40,10,8,0.86)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOURS.gold;
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText(won ? '🐪 KARAVAN TIBA!' : '💀 AMARA TUMBANG', VIEW_W / 2, 140);
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(
    won ? 'Amara bertahan 7 hari di oasis terakhir — karavan pulang dengan selamat.' :
    'Oasis terakhir menelan satu lagi penjaga. Hari ' + s.day + ' dari 7.',
    VIEW_W / 2, 182,
  );
  // recap table
  const rows = [
    ['Hari bertahan', String(won ? 7 : s.day) + ' / 7'],
    ['Jackal dibunuh', String(s.stats.jackalsSlain)],
    ['Air diminum', s.stats.waterDrunkL.toFixed(1) + ' liter'],
    ['Air digali dari sumur', s.stats.waterDrawnL.toFixed(1) + ' liter'],
    ['Kurma dipetik', String(s.stats.datesGathered)],
    ['Stew dimasak', String(s.stats.stewCooked)],
    ['Bata dibuat / dipasang', s.stats.bricksMade + ' / ' + s.stats.bricksLaid],
    ['Bangunan dibangun', String(s.stats.buildingsBuilt)],
  ];
  ctx.font = '16px sans-serif';
  rows.forEach((r, i) => {
    const y = 230 + i * 30;
    ctx.fillStyle = COLOURS.textDim;
    ctx.textAlign = 'right';
    ctx.fillText(r[0], VIEW_W / 2 - 10, y);
    ctx.fillStyle = COLOURS.gold;
    ctx.textAlign = 'left';
    ctx.fillText(r[1], VIEW_W / 2 + 10, y);
  });
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('Tekan R untuk bermain lagi', VIEW_W / 2, 230 + rows.length * 30 + 16);
  ctx.textAlign = 'left';
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 36px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('JEDA — tekan P untuk lanjut', VIEW_W / 2, VIEW_H / 2);
  ctx.textAlign = 'left';
}

export function drawBuildGhost(ctx, s, mx, my) {
  if (!s.buildMode || !s.buildGhost) return;
  const g = s.buildGhost;
  ctx.fillStyle = g.ok ? 'rgba(120,220,120,0.5)' : 'rgba(220,80,80,0.5)';
  circle(ctx, g.x, g.y, 22);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(g.ok ? 'Klik untuk membangun ' + g.label : 'Tidak bisa dibangun di sini', g.x, g.y - 30);
  ctx.textAlign = 'left';
  void mx; void my;
}

// ---- main render ------------------------------------------------------------

export function render(ctx, s, t) {
  ctx.save();
  if (s.shake > 0) {
    ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
  }
  drawBackground(ctx, s, t);
  drawPond(ctx, s, t);
  drawGarden(ctx, s);
  drawRocks(ctx, s);
  drawPalms(ctx, s, t);
  drawBuildings(ctx, s, t);
  drawPalisade(ctx, s);
  drawJackals(ctx, s, t);
  drawPlayer(ctx, s, t);
  drawFloats(ctx, s);
  drawStorm(ctx, s, t);
  drawLight(ctx, s, t);
  ctx.restore();
  drawHUD(ctx, s);
  if (s.buildMode) drawBuildGhost(ctx, s, 0, 0);
  if (s.mode === 'title') drawTitle(ctx, s);
  if (s.mode === 'won' || s.mode === 'lost') drawEnd(ctx, s);
  if (s.paused && s.mode === 'play') drawPaused(ctx);
}

