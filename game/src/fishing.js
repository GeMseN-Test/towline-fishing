// Cast, bite, hook, fight, land. The fight is read, not mashed:
// reel while the fish rests, ease off through its surge, steer to calm water.
import { pickSpecies, rollWeight, saleValue } from './fish.js';
import { inCalmWater } from './water.js';
import { applyTow } from './boat.js';

export function makeCast(x, y, now) {
  return { x, y, castAt: now, biteAt: now + 1.2 + Math.random() * 2.6, biting: false };
}

export function hookFish(state, now) {
  const species = pickSpecies(state.zoneIndex, state.bait, state.owned.has('lure'), Math.random);
  const angle = Math.random() * Math.PI * 2;
  return {
    species, x: state.cast.x, y: state.cast.y,
    vx: Math.cos(angle) * 60, vy: Math.sin(angle) * 60,
    angle, stamina: species.stamina, maxStamina: species.stamina,
    tension: 18, surging: false, surgeTimer: 1 + Math.random() * 1.5,
    hookedAt: now, weight: rollWeight(species, Math.random),
  };
}

// One tick of the fight. Returns 'fighting', 'landed' or 'snapped'.
export function fightTick(state, dt, now) {
  const f = state.fish, boat = state.boat, zone = state.zone;
  f.surgeTimer -= dt;
  if (f.surgeTimer <= 0) {
    f.surging = !f.surging;
    f.surgeTimer = f.surging ? .9 + Math.random() * .9 : 1.1 + Math.random() * 1.4;
    if (f.surging) f.angle += (Math.random() - .5) * 1.6;
  }
  const speed = (f.surging ? 150 : 62) * (0.55 + f.species.strength * .55);
  const wobble = f.species.behavior === 'zigzag' ? Math.sin(now * 5) * .9
    : f.species.behavior === 'dive' ? Math.sin(now * 2.2) * .35 : 0;
  const heading = f.angle + wobble;
  f.vx += (Math.cos(heading) * speed - f.vx) * dt * 2.2;
  f.vy += (Math.sin(heading) * speed - f.vy) * dt * 2.2;
  if (f.x < 90 || f.x > 1190) f.angle = Math.PI - f.angle;
  if (f.y < 190 || f.y > 720) f.angle = -f.angle;
  f.x = Math.min(1210, Math.max(70, f.x + f.vx * dt));
  f.y = Math.min(735, Math.max(175, f.y + f.vy * dt));

  const dist = applyTow(boat, f, f.species.strength, f.surging, dt);
  const calm = inCalmWater(zone, boat.x, boat.y) || inCalmWater(zone, f.x, f.y);
  const reeling = state.reeling;
  const lineGuard = state.owned.has('line') ? .65 : 1;
  const rodGuard = state.owned.has('rod') ? .5 : 1;

  if (reeling) {
    const reelRate = 46 * (state.owned.has('reel') ? 1.4 : 1);
    const dx = boat.x - f.x, dy = boat.y - f.y, d = Math.max(1, dist);
    f.x += dx / d * reelRate * dt; f.y += dy / d * reelRate * dt;
    f.tension += (f.surging ? 34 * rodGuard : 9) * lineGuard * dt * (calm ? .45 : 1);
    f.stamina -= (f.surging ? 3.5 : 11) * (state.owned.has('spool') ? 1.3 : 1) * (calm ? 1.5 : 1) * dt;
  } else {
    f.tension -= (calm ? 30 : 17) * dt;
    f.stamina -= 1.6 * dt;
    const dx = f.x - boat.x, dy = f.y - boat.y, d = Math.max(1, dist);
    f.x += dx / d * 13 * dt; f.y += dy / d * 13 * dt;
  }
  f.tension = Math.max(0, f.tension);
  f.stamina = Math.max(0, f.stamina);
  state.fightDist = Math.hypot(f.x - boat.x, f.y - boat.y);
  state.inCalm = calm;
  if (f.tension >= 100) return 'snapped';
  if ((f.stamina <= 0 && state.fightDist < 150) ||
      (state.fightDist < 52 && f.stamina < f.maxStamina * .4)) return 'landed';
  return 'fighting';
}

export function landCatch(state) {
  const f = state.fish;
  const value = saleValue(f.species, f.weight);
  const entry = { name: f.species.name, weight: f.weight, value, legend: !!f.species.legend, day: state.day };
  state.log.push(entry);
  state.dayLog.push(entry);
  state.money += value;
  state.caught += 1;
  state.collection.add(f.species.id);
  state.records[f.species.id] = Math.max(state.records[f.species.id] || 0, f.weight);
  return entry;
}
