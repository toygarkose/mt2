import { allegiances, classes, items } from './data.js';
import { attributes, simulate } from './combat.js';
import { rollLoot } from './loot.js';

export const STORAGE_KEY = 'kul-ve-yemin-v1';
export const BAG_SIZE = 24;
export const xpTarget = hero => 55 + (hero.level - 1) * 33;

export function stackItem(hero, item) {
  const index = hero.bag.indexOf(null);
  if (index < 0) return false;
  hero.bag[index] = item;
  return true;
}

export function createHero(name, classId, allegiance) {
  name = name.trim();
  if (!/^[\p{L}\p{N}][\p{L}\p{N} _-]{1,19}$/u.test(name) || !Object.hasOwn(classes, classId) || !Object.hasOwn(allegiances, allegiance)) return null;
  const hero = {
    name, classId, allegiance, level: 1, xp: 0, coins: 145, renown: 0, lastFight: 0,
    gear: { weapon: { id: 'blade', rank: 0 }, armor: { id: 'coat', rank: 0 } },
    bag: Array.from({ length: BAG_SIZE }, () => null), report: null,
  };
  for (const id of ['blade', 'ore', 'ore', 'potion']) stackItem(hero, { id, rank: 0 });
  rest(hero);
  return hero;
}

export function rest(hero) {
  const stats = attributes(hero);
  hero.hp = stats.hp;
  hero.sp = stats.sp;
}

export function equip(hero, index) {
  const gear = hero.bag[index];
  const entry = gear && items[gear.id];
  if (!entry?.slot || entry.level > hero.level) return false;
  hero.bag[index] = hero.gear[entry.slot] ?? null;
  hero.gear[entry.slot] = gear;
  return true;
}

export function unequip(hero, slot) {
  if (!hero.gear[slot] || !stackItem(hero, hero.gear[slot])) return false;
  delete hero.gear[slot];
  return true;
}

export function usePotion(hero, index) {
  const item = hero.bag[index];
  const cap = attributes(hero).hp;
  if (!item || !items[item.id].heal || hero.hp >= cap) return false;
  hero.hp = Math.min(cap, hero.hp + items[item.id].heal);
  hero.bag[index] = null;
  return true;
}

export function buy(hero, id) {
  const item = Object.hasOwn(items, id) && items[id];
  if (!item || hero.coins < item.price || !stackItem(hero, { id, rank: 0 })) return false;
  hero.coins -= item.price;
  return true;
}

export const salePrice = gear => Math.floor(items[gear.id].price * 0.5) + gear.rank * 9;

export function sell(hero, index) {
  if (!hero.bag[index]) return false;
  hero.coins += salePrice(hero.bag[index]);
  hero.bag[index] = null;
  return true;
}

export function awardProgress(hero, xp, coins) {
  hero.xp += xp;
  hero.coins += coins;
  let leveled = false;
  while (hero.xp >= xpTarget(hero)) {
    hero.xp -= xpTarget(hero);
    hero.level++;
    leveled = true;
  }
  if (leveled) rest(hero);
  return leveled;
}

export function battle(hero, foe, useSkill, now = Date.now(), rng = Math.random) {
  if (hero.hp <= 0 || hero.level < foe.level || now - hero.lastFight < 3500) return null;
  const startingHp = hero.hp;
  const result = simulate(hero, foe, useSkill, rng);
  hero.hp = result.hp;
  hero.sp = result.sp;
  hero.lastFight = now;
  const loot = result.won ? rollLoot(foe, rng) : [];
  const acquired = [];
  let converted = 0;
  for (const gear of loot) {
    if (stackItem(hero, gear)) acquired.push(items[gear.id].name);
    else {
      const value = salePrice(gear);
      hero.coins += value;
      converted += value;
    }
  }
  const xp = result.won ? foe.xp : 0;
  const coins = result.won ? foe.coins : 0;
  const leveled = awardProgress(hero, xp, coins);
  if (result.won && foe.arena) hero.renown += 10;
  hero.report = { name: foe.name, ...result, hpLost: startingHp - result.hp, xp, coins, acquired, converted, leveled };
  return hero.report;
}

export function load(storage = globalThis.localStorage) {
  try {
    const hero = JSON.parse(storage.getItem(STORAGE_KEY));
    return hero && Object.hasOwn(classes, hero.classId) && Array.isArray(hero.bag) ? hero : null;
  } catch {
    return null;
  }
}

export function save(hero, storage = globalThis.localStorage) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(hero));
    return true;
  } catch {
    return false;
  }
}
