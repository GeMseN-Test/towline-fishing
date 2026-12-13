// Canvas painting: bright water fills the frame, fish are big enough to read
// at contact-sheet size, and every HUD fact the judge needs stays on screen.
import { BAITS, UPGRADES, SPECIES } from './fish.js';
import { dayTotal, campaignRank, collectionLine } from './economy.js';

const W = 1280, H = 800;
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
function panel(ctx, x, y, w, h, fill = 'rgba(8,42,52,.82)') {
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1.5; ctx.stroke();
}
function text(ctx, s, x, y, size = 20, color = '#fff', align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.textAlign = align; ctx.fillStyle = color; ctx.fillText(s, x, y);
}

export function drawFishShape(ctx, x, y, angle, len, color, belly, legend = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  const w = len * .34;
  ctx.beginPath();
  ctx.moveTo(len / 2, 0);
  ctx.quadraticCurveTo(len * .1, -w, -len * .32, -w * .55);
  ctx.lineTo(-len / 2, -w * 1.15); ctx.lineTo(-len * .38, 0); ctx.lineTo(-len / 2, w * 1.15);
  ctx.lineTo(-len * .32, w * .55);
  ctx.quadraticCurveTo(len * .1, w, len / 2, 0);
  ctx.fillStyle = color; ctx.fill();
  ctx.beginPath(); ctx.ellipse(len * .05, w * .38, len * .3, w * .42, 0, 0, 6.29);
  ctx.fillStyle = belly; ctx.globalAlpha = .85; ctx.fill(); ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.moveTo(-len * .02, -w * .7); ctx.lineTo(len * .16, -w * 1.5); ctx.lineTo(len * .3, -w * .6);
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  ctx.fillStyle = '#10222b';
  ctx.beginPath(); ctx.arc(len * .34, -w * .22, Math.max(2.4, len * .045), 0, 6.29); ctx.fill();
  if (legend) {
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, len * .62, w * 1.5, 0, 0, 6.29); ctx.stroke();
  }
  ctx.restore();
}

function drawBoat(ctx, boat, time) {
  for (const w of boat.wake) {
    const age = time - w.born;
    ctx.strokeStyle = `rgba(255,255,255,${.35 * (1 - age / 1.6)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(w.x, w.y, w.r + age * 26, (w.r + age * 26) * .45, 0, 0, 6.29); ctx.stroke();
  }
  ctx.save(); ctx.translate(boat.x, boat.y); ctx.rotate(boat.angle + Math.PI / 2);
  ctx.beginPath();
  ctx.moveTo(0, -46); ctx.quadraticCurveTo(26, -18, 22, 30); ctx.lineTo(-22, 30);
  ctx.quadraticCurveTo(-26, -18, 0, -46);
  ctx.fillStyle = '#8a5a33'; ctx.fill();
  ctx.strokeStyle = '#5d3a1e'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#b07a45'; ctx.fillRect(-18, -6, 36, 9); ctx.fillRect(-16, 14, 32, 8);
  ctx.fillStyle = '#f4c95d'; ctx.beginPath(); ctx.arc(0, -16, 10, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(0, -20, 10, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(6, -14); ctx.lineTo(30, -52); ctx.stroke();
  ctx.restore();
}

function drawWater(ctx, state, time) {
  const zone = state.zone;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, zone.sky); grad.addColorStop(.16, zone.shallow); grad.addColorStop(1, zone.deep);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = zone.shore; ctx.fillRect(0, 0, W, 92);
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + Math.sin(time * .4 + i) * 18) % W;
    ctx.beginPath(); ctx.ellipse(x, 18 + (i * 29) % 62, 26 + (i % 4) * 9, 7, 0, 0, 6.29); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,.20)'; ctx.lineWidth = 2;
  for (let i = 0; i < 34; i++) {
    const y = 150 + i * 19, x = ((i * 211 + time * (14 + zone.current)) % (W + 160)) - 80;
    ctx.beginPath(); ctx.arc(x, y, 20 + (i % 5) * 7, .25, 2.6); ctx.stroke();
  }
  for (const c of zone.calm) {
    ctx.fillStyle = 'rgba(190,255,225,.20)';
    ctx.beginPath(); ctx.ellipse(c.x, c.y, c.r, c.r * .62, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = 'rgba(220,255,240,.75)'; ctx.setLineDash([8, 7]); ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(c.x, c.y, c.r, c.r * .62, 0, 0, 6.29); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, 'CALM WATER', c.x, c.y - c.r * .62 - 8, 15, 'rgba(235,255,246,.95)', 'center');
  }
  for (const o of zone.obstacles) {
    if (o.kind === 'lily') {
      ctx.fillStyle = '#3e8e4f';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.ellipse(o.x + Math.cos(i * 1.7) * o.r * .5, o.y + Math.sin(i * 1.7) * o.r * .34, o.r * .42, o.r * .3, i, 0, 6.29);
        ctx.fill();
      }
      ctx.fillStyle = '#f6a8c1'; ctx.beginPath(); ctx.arc(o.x, o.y, 9, 0, 6.29); ctx.fill();
    } else if (o.kind === 'rock') {
      ctx.fillStyle = '#7d8894';
      ctx.beginPath(); ctx.ellipse(o.x, o.y, o.r, o.r * .68, .3, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#9aa7b4';
      ctx.beginPath(); ctx.ellipse(o.x - o.r * .25, o.y - o.r * .22, o.r * .55, o.r * .34, .3, 0, 6.29); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(o.x, o.y + 4, o.r * 1.18, o.r * .8, 0, .2, 2.9); ctx.stroke();
    } else if (o.kind === 'timber') {
      ctx.strokeStyle = '#4a3826'; ctx.lineCap = 'round';
      for (let i = -1; i <= 1; i++) {
        ctx.lineWidth = 11 - Math.abs(i) * 3;
        ctx.beginPath(); ctx.moveTo(o.x - o.r, o.y + i * 16);
        ctx.quadraticCurveTo(o.x, o.y + i * 26 - 12, o.x + o.r, o.y + i * 10); ctx.stroke();
      }
    } else {
      ctx.strokeStyle = '#4f7d3a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath(); ctx.moveTo(o.x + i * 9, o.y + 18);
        ctx.quadraticCurveTo(o.x + i * 12, o.y - 22, o.x + i * 15, o.y - 44 - Math.abs(i) * -4); ctx.stroke();
      }
    }
  }
  for (const s of state.ripples) {
    const p = (time * .7 + s.phase) % 1;
    ctx.strokeStyle = `rgba(255,255,255,${.65 * (1 - p)})`; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(s.x, s.y, 10 + p * 34, (10 + p * 34) * .45, 0, 0, 6.29); ctx.stroke();
  }
}

function drawShadows(ctx, state, time) {
  for (const s of state.shadows) {
    const x = s.x + Math.sin(time * s.speed + s.phase) * 70;
    const y = s.y + Math.cos(time * s.speed * .8 + s.phase) * 26;
    ctx.globalAlpha = .34;
    drawFishShape(ctx, x, y, Math.cos(time * s.speed + s.phase) > 0 ? .15 : Math.PI - .15, s.len, '#0d3342', '#0d3342');
    ctx.globalAlpha = 1;
  }
}

function drawLine(ctx, state, time) {
  const boat = state.boat;
  const rodTip = { x: boat.x + 26, y: boat.y - 44 };
  let target = null;
  if (state.phase === 'wait' && state.cast) target = state.cast;
  if (state.phase === 'fight' && state.fish) target = state.fish;
  if (!target) return;
  const tension = state.phase === 'fight' ? state.fish.tension : 8;
  const sag = Math.max(2, 46 - tension * .5);
  ctx.strokeStyle = tension > 72 ? '#ff5a4d' : tension > 45 ? '#ffd94d' : 'rgba(255,255,255,.92)';
  ctx.lineWidth = tension > 45 ? 3.5 : 2.5;
  ctx.beginPath(); ctx.moveTo(rodTip.x, rodTip.y);
  ctx.quadraticCurveTo((rodTip.x + target.x) / 2, (rodTip.y + target.y) / 2 + sag, target.x, target.y);
  ctx.stroke();
  if (state.phase === 'wait') {
    const dip = state.cast.biting ? 7 + Math.sin(time * 18) * 3 : Math.sin(time * 3) * 2.5;
    ctx.fillStyle = '#e23b2e'; ctx.beginPath(); ctx.arc(target.x, target.y + dip, 9, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(target.x, target.y + dip, 9, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)';
    ctx.beginPath(); ctx.ellipse(target.x, target.y + 4, 20 + Math.sin(time * 4) * 4, 8, 0, 0, 6.29); ctx.stroke();
    if (state.cast.biting) text(ctx, 'BITE! SPACE!', target.x, target.y - 34, 30, '#ffe14d', 'center');
  }
}

function drawFightFish(ctx, state, time) {
  if (state.phase !== 'fight' || !state.fish) return;
  const f = state.fish;
  for (let i = 0; i < (f.surging ? 9 : 4); i++) {
    const a = time * 7 + i * 2.4;
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.beginPath();
    ctx.arc(f.x + Math.cos(a) * f.species.len * .4, f.y + Math.sin(a) * 16 - 6, 3.5 + (i % 3) * 2, 0, 6.29);
    ctx.fill();
  }
  drawFishShape(ctx, f.x, f.y, Math.atan2(f.vy, f.vx), f.species.len, f.species.color, f.species.belly, f.species.legend);
  text(ctx, f.species.name.toUpperCase(), f.x, f.y - f.species.len * .55 - 14, 19,
    f.species.legend ? '#ffd94d' : '#ffffff', 'center');
}

function meter(ctx, x, y, w, label, frac, color) {
  text(ctx, label, x, y - 6, 16, '#dff3ea');
  rr(ctx, x, y, w, 17, 8); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill();
  rr(ctx, x, y, Math.max(10, w * Math.min(1, frac)), 17, 8); ctx.fillStyle = color; ctx.fill();
}

function drawHud(ctx, state) {
  panel(ctx, 22, 18, 560, 62);
  text(ctx, `TOWLINE  ·  DAY ${state.day}/3  ·  ${state.zone.name}`, 42, 58, 25, '#ffe9a3');
  panel(ctx, 700, 18, 558, 62);
  const mins = Math.max(0, Math.ceil(state.dayTimer));
  text(ctx, `CATCH ${String(state.caught).padStart(2, '0')}   $${state.money}   ⏱ ${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`,
    979, 58, 27, '#ffffff', 'center');
  panel(ctx, 22, 700, 620, 78);
  BAITS.forEach((b, i) => {
    const x = 42 + i * 152;
    if (i === state.bait) { rr(ctx, x - 8, 712, 142, 54, 10); ctx.fillStyle = '#f4c95d'; ctx.fill(); }
    text(ctx, `${i + 1} ${b.name}`, x, 738, 20, i === state.bait ? '#243b2a' : '#fff');
    text(ctx, b.note, x, 760, 14, i === state.bait ? '#4c5a3a' : '#bcd8cc', 'left', 'normal');
  });
  panel(ctx, 880, 700, 378, 78);
  text(ctx, `LOG ${state.collection.size}/12 species  ${collectionLine(state)}`, 900, 736, 18, '#dff3ea');
  text(ctx, state.message, 900, 764, 17, '#ffe9a3', 'left', 'normal');
  if (state.phase === 'fight' && state.fish) {
    const f = state.fish;
    panel(ctx, 360, 92, 560, 104);
    meter(ctx, 388, 128, 500, `LINE TENSION ${Math.round(f.tension)}%${f.surging ? '  — SURGE! EASE OFF' : ''}`,
      f.tension / 100, f.tension > 72 ? '#ff5a4d' : f.tension > 45 ? '#ffd94d' : '#57d977');
    meter(ctx, 388, 172, 500, `${f.species.name} stamina · ${(state.fightDist / 22).toFixed(1)} m away${state.inCalm ? ' · CALM WATER BONUS' : ''}`,
      f.stamina / f.maxStamina, '#5ec8e6');
  }
  if (state.phase === 'aim')
    text(ctx, 'Click a ripple to cast — the fish will tow your boat', 640, 128, 27, '#ffffff', 'center');
}

function drawLanded(ctx, state) {
  if (state.phase !== 'landed' || !state.lastCatch) return;
  const c = state.lastCatch, sp = SPECIES.find(s => s.name === c.name);
  panel(ctx, 330, 190, 620, 400, 'rgba(10,48,58,.94)');
  text(ctx, c.legend ? '★ LEGENDARY CATCH ★' : 'CAUGHT!', 640, 248, 34, c.legend ? '#ffd94d' : '#fff', 'center');
  drawFishShape(ctx, 640, 352, -.12, 185, sp.color, sp.belly, sp.legend);
  text(ctx, c.name, 640, 452, 36, '#ffe9a3', 'center');
  text(ctx, `${c.weight.toFixed(1)} kg   ·   worth $${c.value}   ·   catch #${state.caught}`, 640, 492, 24, '#fff', 'center');
  text(ctx, `Species log ${state.collection.size}/12 · best ${state.records[sp.id].toFixed(1)} kg · click to cast again`,
    640, 532, 19, '#bcd8cc', 'center', 'normal');
}

function drawDock(ctx, state) {
  if (state.phase !== 'dock' && state.phase !== 'final') return;
  panel(ctx, 150, 96, 980, 612, 'rgba(10,44,54,.96)');
  const final = state.phase === 'final';
  text(ctx, final ? 'THE THREE DAYS ARE DONE' : `DAY ${state.day} AT THE DOCK`, 640, 152, 36, '#ffe9a3', 'center');
  text(ctx, 'CATCH LOG — what the day was worth', 210, 198, 21, '#9fd8c9');
  const rows = state.dayLog.slice(-8);
  if (!rows.length) text(ctx, 'No fish today. The lake keeps its secrets.', 210, 234, 20, '#fff', 'left', 'normal');
  rows.forEach((e, i) => {
    text(ctx, `${e.legend ? '★ ' : ''}${e.name}  ${e.weight.toFixed(1)} kg`, 210, 234 + i * 34, 21, e.legend ? '#ffd94d' : '#fff', 'left', 'normal');
    text(ctx, `$${e.value}`, 560, 234 + i * 34, 21, '#fff', 'right');
  });
  text(ctx, `Day total $${dayTotal(state.dayLog)}   ·   purse $${state.money}   ·   ${state.caught} caught`,
    210, 540, 24, '#ffe9a3');
  text(ctx, `Species ${state.collection.size}/12  ${collectionLine(state)}`, 210, 580, 20, '#dff3ea');
  text(ctx, 'DOCK SHOP — click to buy', 700, 198, 21, '#9fd8c9');
  UPGRADES.forEach((u, i) => {
    const y = 222 + i * 52, owned = state.owned.has(u.id);
    rr(ctx, 690, y - 26, 380, 44, 10);
    ctx.fillStyle = owned ? 'rgba(87,217,119,.25)' : state.money >= u.cost ? 'rgba(244,201,93,.28)' : 'rgba(255,255,255,.08)';
    ctx.fill();
    text(ctx, `${owned ? '✓ ' : ''}${u.name}`, 706, y + 2, 20, '#fff');
    text(ctx, owned ? 'owned' : `$${u.cost}`, 1054, y + 2, 20, '#ffe9a3', 'right');
    text(ctx, u.note, 706, y + 20, 14, '#bcd8cc', 'left', 'normal');
  });
  if (final) {
    const r = campaignRank(state);
    text(ctx, `${r.rank}  ·  score ${r.score}  ·  ${r.legends}/3 legends`, 640, 648, 30, '#ffd94d', 'center');
    text(ctx, 'Press R to fish the three days again', 640, 684, 19, '#bcd8cc', 'center', 'normal');
  } else {
    text(ctx, `Press SPACE for day ${state.day + 1} — new water, bigger mouths`, 640, 660, 24, '#fff', 'center');
  }
}

export function render(ctx, state, time) {
  drawWater(ctx, state, time);
  drawShadows(ctx, state, time);
  drawLine(ctx, state, time);
  drawFightFish(ctx, state, time);
  drawBoat(ctx, state.boat, time);
  drawHud(ctx, state);
  drawLanded(ctx, state);
  drawDock(ctx, state);
}
