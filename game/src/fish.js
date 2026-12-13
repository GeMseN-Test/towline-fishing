// The twelve species of TOWLINE: four per water, one legend in each.
// strength tows the boat, stamina is how long the fight lasts, price is dock value.
export const SPECIES = [
  { id:'bluegill', name:'Bluegill', zone:0, color:'#3f7fbf', belly:'#f2c14e', len:34, strength:.25, stamina:30, price:6, weight:[.2,.6], behavior:'zigzag', bait:[3,2,1,1] },
  { id:'perch', name:'Yellow Perch', zone:0, color:'#d9a441', belly:'#f6e3a1', len:40, strength:.35, stamina:42, price:9, weight:[.3,.9], behavior:'sprint', bait:[3,1,2,2] },
  { id:'bass', name:'Largemouth Bass', zone:0, color:'#4d7c4f', belly:'#dce8c8', len:56, strength:.6, stamina:70, price:18, weight:[.8,2.4], behavior:'heavy', bait:[1,0,3,3] },
  { id:'goldcarp', name:'Golden Carp', zone:0, color:'#e8a812', belly:'#ffe9a3', len:66, strength:.85, stamina:105, price:90, weight:[2.5,5], behavior:'zigzag', bait:[1,4,0,1], legend:true },
  { id:'trout', name:'Rainbow Trout', zone:1, color:'#7fb3b0', belly:'#f2a7bb', len:48, strength:.55, stamina:62, price:16, weight:[.5,1.6], behavior:'sprint', bait:[3,1,3,1] },
  { id:'chub', name:'River Chub', zone:1, color:'#8a8f6a', belly:'#e8e4c8', len:44, strength:.45, stamina:55, price:12, weight:[.4,1.2], behavior:'dive', bait:[2,3,1,1] },
  { id:'pike', name:'Northern Pike', zone:1, color:'#5d7a3a', belly:'#d8e6b0', len:72, strength:.9, stamina:95, price:34, weight:[1.8,4.5], behavior:'sprint', bait:[0,0,3,4] },
  { id:'ironjaw', name:'Ironjaw Pike', zone:1, color:'#46586b', belly:'#b9c9d6', len:92, strength:1.35, stamina:150, price:160, weight:[5,9], behavior:'heavy', bait:[0,0,2,4], legend:true },
  { id:'carp', name:'Common Carp', zone:2, color:'#a67c3f', belly:'#e5cf9e', len:64, strength:.8, stamina:100, price:26, weight:[2,6], behavior:'heavy', bait:[2,4,0,1] },
  { id:'catfish', name:'Channel Catfish', zone:2, color:'#5b6472', belly:'#c3ccd6', len:78, strength:1.0, stamina:120, price:42, weight:[3,8], behavior:'dive', bait:[4,2,0,2] },
  { id:'sturgeon', name:'Lake Sturgeon', zone:2, color:'#6e6257', belly:'#d9cfc0', len:96, strength:1.25, stamina:160, price:80, weight:[6,14], behavior:'heavy', bait:[3,1,1,3] },
  { id:'ghost', name:'Ghost Sturgeon', zone:2, color:'#cfd8dc', belly:'#ffffff', len:112, strength:1.6, stamina:210, price:300, weight:[10,18], behavior:'dive', bait:[2,0,1,4], legend:true },
];

export const BAITS = [
  { id:'worm', name:'Worm', note:'pond regulars' },
  { id:'bread', name:'Bread', note:'carp candy' },
  { id:'spinner', name:'Spinner', note:'flash chasers' },
  { id:'minnow', name:'Minnow', note:'big mouths' },
];

// Six dock upgrades; each one changes the fight you can feel, not just a number.
export const UPGRADES = [
  { id:'line', name:'Reinforced Line', cost:40, note:'tension climbs 35% slower' },
  { id:'reel', name:'Fast Reel', cost:55, note:'reel in 40% quicker' },
  { id:'rod', name:'Flexible Rod', cost:70, note:'surges spike half as hard' },
  { id:'spool', name:'Wide Spool', cost:60, note:'fish tires 30% faster' },
  { id:'paddle', name:'Silent Paddle', cost:45, note:'steer with double thrust' },
  { id:'lure', name:'Deepwater Lure', cost:120, note:'legends bite 4x as often' },
];

// Weighted pick for a bite: bait affinity times rarity, legends stay rare.
export function pickSpecies(zone, baitIndex, lureOwned, rand) {
  const pool = SPECIES.filter(s => s.zone === zone);
  const weights = pool.map(s => {
    let w = (s.bait[baitIndex] + .25) * (s.legend ? .16 : 1);
    if (s.legend && lureOwned) w *= 4;
    return w;
  });
  let roll = rand() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) return pool[i]; }
  return pool[0];
}

export function rollWeight(species, rand) {
  const [lo, hi] = species.weight;
  return Math.round((lo + rand() * (hi - lo)) * 10) / 10;
}

export function saleValue(species, weightKg) {
  const mid = (species.weight[0] + species.weight[1]) / 2;
  return Math.max(2, Math.round(species.price * (0.6 + 0.55 * weightKg / mid)));
}
