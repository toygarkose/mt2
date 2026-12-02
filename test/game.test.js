import { test } from 'node:test';
import assert from 'node:assert/strict';
import { attributes } from '../src/combat.js';
import { foes } from '../src/data.js';
import { forgeRecipe, refine } from '../src/forge.js';
import { battle, buy, createHero, equip, load, rest, save, sell, unequip, usePotion } from '../src/state.js';

test('Av, seviye, iksir, dikilitaş, arena ve kayıt birbirine bağlanır', () => {
  const hero = createHero('Çınar', 'sentinel', 'cedar');
  const predictable = () => 0.1;
  const first = battle(hero, foes.boar, true, 5000, predictable);
  assert.equal(first.won, true);
  assert.ok(first.acquired.length);
  assert.ok(first.hpLost > 0);
  assert.equal(battle(hero, foes.boar, true, 6000, predictable), null);
  assert.ok(usePotion(hero, hero.bag.findIndex(item => item?.id === 'potion')));
  assert.ok(battle(hero, foes.boar, true, 9000, predictable).leveled);
  assert.ok(battle(hero, foes.stone, true, 13000, predictable).rounds.some(line => line.includes('gölgesi')));
  rest(hero);
  assert.ok(battle(hero, foes.rina, true, 17000, predictable).won);
  assert.equal(hero.renown, 10);
  const values = new Map();
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
  assert.ok(save(hero, storage));
  assert.deepEqual(load(storage), hero);
});

test('Geliştirme, kuşanma ve ticaret fiyatları ve hasarı etkiler', () => {
  const hero = createHero('Duru', 'scout', 'mist');
  const started = attributes(hero).atk;
  assert.ok(refine(hero, 0, () => 0).won);
  assert.ok(equip(hero, 0));
  assert.equal(attributes(hero).atk, started + 2);
  assert.ok(unequip(hero, 'weapon'));
  const money = hero.coins;
  assert.ok(buy(hero, 'potion'));
  const index = hero.bag.findIndex(item => item?.id === 'potion');
  assert.ok(sell(hero, index));
  assert.equal(hero.coins, money - 12);
});

test('Demircide +9 tavanı, kademe kaybı ve kırılma çalışır', () => {
  const hero = createHero('Duru', 'keeper', 'ember');
  const gear = hero.bag[0];
  hero.coins = 1000;
  gear.rank = 2;
  assert.equal(refine(hero, 0, () => 0.99).rank, 1);
  gear.rank = 8;
  const materials = [{ id: 'ore', rank: 0 }, { id: 'ore', rank: 0 }, { id: 'ore', rank: 0 }, { id: 'shard', rank: 0 }];
  hero.bag.splice(1, 4, ...materials);
  assert.equal(refine(hero, 0, () => 0.01).rank, 9);
  assert.equal(forgeRecipe(gear), null);
  gear.rank = 8;
  hero.bag.splice(1, 4, ...materials);
  assert.equal(refine(hero, 0, () => 0.99).broken, true);
  assert.equal(hero.bag[0], null);
});
