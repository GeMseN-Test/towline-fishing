// The skiff and the signature tow: a hooked fish drags the whole boat,
// the angler answers with paddle thrust and chooses where the fight happens.
export function makeBoat() {
  return { x: 640, y: 520, vx: 0, vy: 0, angle: -Math.PI / 2, wake: [] };
}

export function steerBoat(boat, keys, thrust, dt) {
  const ax = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
  const ay = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
  boat.vx += ax * thrust * dt;
  boat.vy += ay * thrust * dt;
  if (ax || ay) boat.angle = Math.atan2(ay, ax);
}

// Fish pulls the boat toward itself; a heavy fish in a surge pulls hard.
export function applyTow(boat, fish, strength, surging, dt) {
  const dx = fish.x - boat.x, dy = fish.y - boat.y;
  const dist = Math.max(1, Math.hypot(dx, dy));
  const pull = strength * (surging ? 95 : 42) * Math.min(1, dist / 260);
  boat.vx += (dx / dist) * pull * dt;
  boat.vy += (dy / dist) * pull * dt;
  return dist;
}

export function driftBoat(boat, current, dt, time) {
  boat.vx += current * dt * .35;
  boat.vx *= Math.pow(.35, dt);
  boat.vy *= Math.pow(.35, dt);
  boat.x = Math.min(1210, Math.max(70, boat.x + boat.vx * dt));
  boat.y = Math.min(730, Math.max(170, boat.y + boat.vy * dt));
  if (Math.hypot(boat.vx, boat.vy) > 14 && Math.random() < .6)
    boat.wake.push({ x: boat.x, y: boat.y + 16, r: 6, born: time });
  boat.wake = boat.wake.filter(w => time - w.born < 1.6);
}
