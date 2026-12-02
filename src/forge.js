import { items, upgradeRates } from './data.js';

export function forgeRecipe(gear) {
  if (!gear || !items[gear.id].slot || gear.rank >= 9) return null;
  return { price: 25 + gear.rank * 22, ore: 1 + Math.floor(gear.rank / 3), shard: Number(gear.rank >= 6), chance: upgradeRates[gear.rank] };
}

export function refine(hero, index, rng = Math.random) {
  const gear = hero.bag[index];
  const recipe = forgeRecipe(gear);
  if (!recipe) return null;
  const materials = ['ore', 'shard'];
  if (hero.coins < recipe.price || materials.some(id => hero.bag.filter(item => item?.id === id).length < recipe[id])) return null;
  hero.coins -= recipe.price;
  for (const id of materials) {
    for (let used = 0; used < recipe[id]; used++) hero.bag[hero.bag.findIndex(item => item?.id === id)] = null;
  }
  const won = rng() < recipe.chance;
  if (won) gear.rank++;
  else if (gear.rank >= 6) hero.bag[index] = null;
  else gear.rank = Math.max(0, gear.rank - 1);
  return { won, rank: gear.rank, broken: !hero.bag[index], name: items[gear.id].name };
}
