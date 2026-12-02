import { items } from './data.js';

export function rollLoot(foe, rng = Math.random) {
  return foe.drop.filter(([, chance]) => rng() < chance).map(([id]) => ({
    id,
    rank: 0,
    ...(items[id].slot && rng() < 0.25 ? { bonus: rng() < 0.5 ? 'keen' : 'ward' } : {}),
  }));
}
