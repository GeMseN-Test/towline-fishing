// The dock: what the day was worth, what the shop sells, how the campaign ends.
import { UPGRADES, SPECIES } from './fish.js';

export function dayTotal(dayLog) {
  return dayLog.reduce((sum, e) => sum + e.value, 0);
}

export function buyUpgrade(state, index) {
  const item = UPGRADES[index];
  if (!item || state.owned.has(item.id) || state.money < item.cost) return false;
  state.money -= item.cost;
  state.owned.add(item.id);
  return true;
}

export function campaignRank(state) {
  const legends = SPECIES.filter(s => s.legend && state.collection.has(s.id)).length;
  const score = state.money + state.caught * 12 + legends * 150 + state.collection.size * 20;
  const rank = score >= 900 ? 'LAKE LEGEND' : score >= 600 ? 'MASTER ANGLER'
    : score >= 380 ? 'SEASONED HAND' : score >= 180 ? 'DOCK REGULAR' : 'FIRST CAST';
  return { score, legends, rank };
}

export function collectionLine(state) {
  return SPECIES.map(s => state.collection.has(s.id) ? '●' : '○').join(' ');
}
