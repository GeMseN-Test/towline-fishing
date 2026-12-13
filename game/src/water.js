// Three waters, one per day. Each has its own mood, hazards and calm pockets:
// pale rings where the line eases and a smart angler steers the fight.
export const ZONES = [
  {
    name: 'LILYGLASS POND', deep: '#1d6f7a', shallow: '#3fa8a0', sky: '#bfe6d8',
    shore: '#7fae5a', current: 0,
    obstacles: [
      { x: 300, y: 300, r: 52, kind: 'lily' }, { x: 950, y: 260, r: 62, kind: 'lily' },
      { x: 640, y: 560, r: 46, kind: 'lily' }, { x: 180, y: 620, r: 40, kind: 'reed' },
      { x: 1120, y: 600, r: 44, kind: 'reed' },
    ],
    calm: [{ x: 520, y: 380, r: 120 }, { x: 880, y: 540, r: 110 }],
  },
  {
    name: 'REEDBANK RAPIDS', deep: '#175d7d', shallow: '#2f8fae', sky: '#c4e2ee',
    shore: '#6d9a52', current: 26,
    obstacles: [
      { x: 260, y: 260, r: 44, kind: 'rock' }, { x: 560, y: 430, r: 52, kind: 'rock' },
      { x: 900, y: 300, r: 48, kind: 'rock' }, { x: 1080, y: 560, r: 42, kind: 'rock' },
      { x: 420, y: 640, r: 38, kind: 'reed' }, { x: 760, y: 640, r: 40, kind: 'rock' },
    ],
    calm: [{ x: 700, y: 470, r: 115 }, { x: 330, y: 520, r: 100 }],
  },
  {
    name: 'BLACKWATER BASIN', deep: '#123a4d', shallow: '#1f5f73', sky: '#d8c9a8',
    shore: '#4c6b4a', current: 8,
    obstacles: [
      { x: 320, y: 340, r: 56, kind: 'timber' }, { x: 700, y: 250, r: 48, kind: 'timber' },
      { x: 1010, y: 470, r: 58, kind: 'timber' }, { x: 520, y: 620, r: 44, kind: 'rock' },
      { x: 150, y: 580, r: 40, kind: 'reed' },
    ],
    calm: [{ x: 850, y: 620, r: 120 }, { x: 480, y: 430, r: 105 }],
  },
];

export function inCalmWater(zone, x, y) {
  return zone.calm.some(c => Math.hypot(x - c.x, y - c.y) < c.r);
}

export function hitObstacle(zone, x, y, pad = 26) {
  return zone.obstacles.find(o => Math.hypot(x - o.x, y - o.y) < o.r + pad) || null;
}

// Deterministic ripple spots so a fresh cast always has somewhere promising.
export function rippleSpots(seed, count = 7) {
  const spots = [];
  let s = seed * 2654435761 % 4294967296;
  const next = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  for (let i = 0; i < count; i++) spots.push({ x: 140 + next() * 1000, y: 210 + next() * 480, phase: next() * 6.28 });
  return spots;
}
