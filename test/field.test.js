import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createField } from '../src/field.js';
import { createHero } from '../src/state.js';

function advance(field, seconds, direction) {
  for (let step = 0; step < Math.round(seconds * 20); step++) field.step(0.05, direction);
}

test('Yönlü vuruş sürüyü uyandırır ve ganimet yerden alınır', () => {
  const hero = createHero('Gezgin', 'sentinel', 'cedar');
  const field = createField(hero, () => 0.01);
  const [boar, partner] = field.units;
  Object.assign(field.player, { x: 245, y: 191, direction: { x: -1, y: 0 } });
  field.attack(false);
  assert.equal(boar.hp, 28);
  field.player.direction.x = 1;
  advance(field, 0.5);
  field.attack(false);
  assert.ok(boar.hp < 28);
  assert.ok(partner.active);
  assert.ok(field.attack(true));
  assert.equal(boar.hp, 0);
  assert.equal(hero.level, 2);
  assert.equal(hero.xp, 1);
  assert.ok(field.drops.length);
  const before = hero.bag.filter(Boolean).length;
  assert.ok(field.pick());
  assert.equal(hero.bag.filter(Boolean).length, before + 1);
});

test('Saldırı hazırlığından kaçılabilir ve dikilitaş ek düşman çağırır', () => {
  const hero = createHero('Gezgin', 'sentinel', 'cedar');
  const field = createField(hero, () => 0.5);
  const [boar] = field.units;
  Object.assign(field.player, { x: boar.x - 33, y: boar.y });
  const before = hero.hp;
  advance(field, 0.1);
  assert.ok(boar.windup);
  advance(field, 0.6, { x: -1, y: 0 });
  assert.equal(hero.hp, before);
  const stone = field.units.find(unit => unit.id === 'stone');
  Object.assign(field.player, { x: stone.x - 45, y: stone.y, direction: { x: 1, y: 0 } });
  field.attack(true);
  field.attack(false);
  assert.equal(field.units.filter(unit => unit.temporary).length, 2);
});
