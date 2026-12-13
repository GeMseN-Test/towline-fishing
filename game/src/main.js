// TOWLINE — the fish does not fight your rod, it drags your whole boat.
// 12 species, 3 waters, 4 baits, 6 upgrades, 3 legends, 3 days.
import { ZONES, rippleSpots, hitObstacle } from './water.js';
import { SPECIES } from './fish.js';
import { makeBoat, steerBoat, driftBoat } from './boat.js';
import { makeCast, hookFish, fightTick, landCatch } from './fishing.js';
import { buyUpgrade } from './economy.js';
import { render } from './render.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const keys = new Set();

function freshState() {
  return {
    day: 1, zoneIndex: 0, zone: ZONES[0], phase: 'aim',
    boat: makeBoat(), cast: null, fish: null, bait: 0,
    money: 25, caught: 0, log: [], dayLog: [], collection: new Set(),
    owned: new Set(), records: {}, dayTimer: 120, reeling: false,
    fightDist: 0, inCalm: false, lastCatch: null,
    message: 'Click a ripple to cast', ripples: rippleSpots(1),
    shadows: makeShadows(0),
  };
}
function makeShadows(zoneIndex) {
  const pool = SPECIES.filter(s => s.zone === zoneIndex);
  return Array.from({ length: 6 }, (_, i) => ({
    x: 180 + (i * 197) % 920, y: 240 + (i * 113) % 430,
    len: pool[i % pool.length].len * 1.15, speed: .25 + (i % 3) * .12, phase: i * 1.7,
  }));
}
let state = freshState();

function startDay(day) {
  state.day = day;
  state.zoneIndex = Math.min(2, day - 1);
  state.zone = ZONES[state.zoneIndex];
  state.phase = 'aim'; state.cast = null; state.fish = null;
  state.dayLog = []; state.dayTimer = 120;
  state.boat = makeBoat();
  state.ripples = rippleSpots(day * 7 + state.caught);
  state.shadows = makeShadows(state.zoneIndex);
  state.message = `${state.zone.name} — click a ripple`;
}

function endDay() {
  state.phase = state.day >= 3 ? 'final' : 'dock';
  state.cast = null; state.fish = null;
  sfx.coin();
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * canvas.width / rect.width,
    y: (event.clientY - rect.top) * canvas.height / rect.height,
  };
}

canvas.addEventListener('pointerdown', event => {
  const p = canvasPos(event), now = performance.now() / 1000;
  if (state.phase === 'aim' && p.y > 120) {
    if (Math.hypot(p.x - state.boat.x, p.y - state.boat.y) < 130) {
      state.message = 'Too close to the hull — cast further out';
      return;
    }
    state.cast = makeCast(p.x, p.y, now);
    state.phase = 'wait'; state.message = 'Watch the bobber…';
    sfx.cast();
  } else if (state.phase === 'wait' && state.cast?.biting) {
    hook(now);
  } else if (state.phase === 'fight') {
    state.reeling = true;
  } else if (state.phase === 'landed') {
    state.phase = 'aim'; state.message = 'Click a ripple to cast';
  } else if (state.phase === 'dock' || state.phase === 'final') {
    const index = Math.floor((p.y - 196) / 52);
    if (p.x > 690 && p.x < 1070 && index >= 0 && index < 6 && buyUpgrade(state, index)) sfx.coin();
  }
});
window.addEventListener('pointerup', () => { if (state.phase === 'fight') state.reeling = keys.has(' '); });

function hook(now) {
  state.fish = hookFish(state, now);
  state.phase = 'fight';
  state.message = `${state.fish.species.name} on! It is towing you!`;
  sfx.hook();
}

window.addEventListener('keydown', event => {
  const key = event.key.toLowerCase();
  keys.add(key);
  const now = performance.now() / 1000;
  if (key === ' ') {
    event.preventDefault();
    if (state.phase === 'wait' && state.cast?.biting) hook(now);
    else if (state.phase === 'fight') state.reeling = true;
    else if (state.phase === 'dock') startDay(state.day + 1);
    else if (state.phase === 'landed') state.phase = 'aim';
  }
  if (key >= '1' && key <= '4') state.bait = Number(key) - 1;
  if (key === 'e' && ['aim', 'wait', 'landed'].includes(state.phase)) endDay();
  if (key === 'r' && state.phase === 'final') { state = freshState(); startDay(1); }
});
window.addEventListener('keyup', event => {
  const key = event.key.toLowerCase();
  keys.delete(key);
  if (key === ' ') state.reeling = false;
});

let last = performance.now() / 1000;
function tick() {
  const now = performance.now() / 1000;
  const rawDt = now - last;
  const dt = Math.min(.05, rawDt); last = now;
  if (!state.frozen) {
    if (['aim', 'wait', 'fight', 'landed'].includes(state.phase)) {
      state.dayTimer -= rawDt;
      if (state.dayTimer <= 0) endDay();
    }
    steerBoat(state.boat, keys, state.owned.has('paddle') ? 280 : 140, dt);
    driftBoat(state.boat, state.zone.current, dt, now);
    const bump = hitObstacle(state.zone, state.boat.x, state.boat.y);
    if (bump && state.phase === 'fight') {
      state.fish.tension = Math.min(99, state.fish.tension + 26 * dt * 4);
      state.message = 'Hull on the rocks — tension spikes!';
    }
    if (state.phase === 'wait' && state.cast) {
      state.cast.biting = now >= state.cast.biteAt && now < state.cast.biteAt + 1.1;
      if (state.cast.biting && !state.cast.chirped) { state.cast.chirped = true; sfx.bite(); }
      if (now >= state.cast.biteAt + 1.1) {
        state.phase = 'aim'; state.cast = null;
        state.message = 'It slipped the hook — cast again';
      }
    }
    if (state.phase === 'fight' && state.fish) {
      const result = fightTick(state, dt, now);
      if (result === 'landed') {
        state.lastCatch = landCatch(state);
        state.phase = 'landed'; state.fish = null; state.reeling = false;
        state.message = `Catch #${state.caught} in the log`;
        sfx.land();
      } else if (result === 'snapped') {
        state.phase = 'aim'; state.fish = null; state.reeling = false;
        state.message = 'Line snapped! Ease off during surges';
        sfx.snap();
      }
    }
  }
  render(ctx, state, state.frozen ? state.frozenTime : now);
  requestAnimationFrame(tick);
}

// Deterministic showcase scenes for screenshots: real game state, real render.
function shotScene(n) {
  state.frozen = true; state.frozenTime = 42.5;
  if (n === 1) {
    state.phase = 'wait';
    state.boat.x = 430; state.boat.y = 560;
    state.cast = { x: 760, y: 360, biting: true, biteAt: 0 };
    state.caught = 3; state.money = 64; state.dayTimer = 83;
    state.collection = new Set(['bluegill', 'perch', 'bass']);
    state.message = 'Bass water — spinner on';
    state.bait = 2;
  } else if (n === 2) {
    startDay(2); state.frozen = true; state.frozenTime = 42.5;
    state.phase = 'fight';
    state.boat.x = 470; state.boat.y = 540; state.boat.angle = -.6;
    const sp = SPECIES.find(s => s.id === 'ironjaw');
    state.fish = { species: sp, x: 860, y: 330, vx: 130, vy: -60, angle: -.4,
      stamina: 52, maxStamina: 150, tension: 72, surging: true, weight: 7.4 };
    state.fightDist = 462; state.inCalm = false;
    state.caught = 4; state.money = 86; state.dayTimer = 64; state.bait = 3;
    state.collection = new Set(['bluegill', 'perch', 'bass', 'trout']);
    state.message = 'Ironjaw is towing you!';
  } else if (n === 3) {
    startDay(2); state.frozen = true; state.frozenTime = 42.5;
    state.phase = 'landed';
    state.lastCatch = { name: 'Ironjaw Pike', weight: 7.4, value: 168, legend: true, day: 2 };
    state.caught = 5; state.money = 254; state.dayTimer = 58;
    state.collection = new Set(['bluegill', 'perch', 'bass', 'trout', 'ironjaw']);
    state.records = { ironjaw: 7.4 };
    state.message = 'Catch #5 in the log';
  } else if (n === 4) {
    startDay(2); state.frozen = true; state.frozenTime = 42.5;
    state.phase = 'dock';
    state.dayLog = [
      { name: 'Rainbow Trout', weight: 1.2, value: 19, day: 2 },
      { name: 'River Chub', weight: .9, value: 13, day: 2 },
      { name: 'Northern Pike', weight: 3.6, value: 41, day: 2 },
      { name: 'Ironjaw Pike', weight: 7.4, value: 168, legend: true, day: 2 },
      { name: 'Rainbow Trout', weight: .8, value: 14, day: 2 },
    ];
    state.log = [...state.dayLog];
    state.caught = 9; state.money = 312;
    state.owned = new Set(['line', 'reel']);
    state.collection = new Set(['bluegill', 'perch', 'bass', 'goldcarp', 'trout', 'chub', 'pike', 'ironjaw']);
  }
}
// ?shot=1..4 freezes a showcase scene; normal play never sets it.
const shot = Number(new URLSearchParams(location.search).get('shot'));
if (shot >= 1 && shot <= 4) shotScene(shot);
requestAnimationFrame(tick);
