import { attributes } from './combat.js';
import { classes, foes, items } from './data.js';
import { rollLoot } from './loot.js';
import { awardProgress, stackItem, usePotion } from './state.js';

export const fieldWidth = 960;
export const fieldHeight = 540;
const camp = { x: 118, y: 292 };
const campRadius = 78;
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const spawn = [
  ['boar', 284, 191, 1], ['boar', 325, 216, 1],
  ['boar', 372, 363, 2], ['boar', 407, 395, 2],
  ['hound', 586, 164, 3], ['hound', 626, 191, 3],
  ['outlaw', 715, 415, 4], ['outlaw', 756, 442, 4],
  ['stone', 812, 249, 5],
];

export function createField(hero, rng = Math.random) {
  const units = spawn.map(([id, x, y, pack]) => ({
    id, x, y, pack, home: { x, y }, hp: foes[id].hp, active: false, windup: 0, ready: 0, reappear: 0, summoned: false,
  }));
  const player = { ...camp, direction: { x: 1, y: 0 } };
  const field = { player, units, drops: [], effects: [], time: 0, attackAt: 0, skillAt: 0, combo: 0, chainUntil: 0, target: null, goal: null, message: 'Ocak nöbetçisi · Patikanın yakınında iki küçük sürü var.' };

  function wake(unit) {
    for (const member of units) {
      if (member.pack === unit.pack && member.hp > 0) member.active = true;
    }
  }

  function strike(unit, amount) {
    unit.hp = Math.max(0, unit.hp - amount);
    field.effects.push({ x: unit.x, y: unit.y, text: String(amount), color: '#ffe4a2', end: field.time + 0.55 });
    if (unit.hp === 0) {
      unit.reappear = field.time + 22;
      unit.active = false;
      unit.windup = 0;
      if (field.target === unit) field.target = null;
      const foe = foes[unit.id];
      const leveled = awardProgress(hero, foe.xp, foe.coins);
      for (const [i, gear] of rollLoot(foe, rng).entries()) {
        field.drops.push({ x: unit.x + 18 * i, y: unit.y + 12, gear, end: field.time + 45 });
      }
      field.message = `${foe.name} · +${foe.xp} TP · +${foe.coins} sikke${leveled ? ' · Seviye atladın!' : ''}`;
      return;
    }
    if (unit.id === 'stone' && !unit.summoned && unit.hp <= foes.stone.hp / 2) {
      unit.summoned = true;
      for (const offset of [-48, 48]) {
        const x = unit.x + offset;
        const y = unit.y + 38;
        units.push({ id: 'hound', x, y, pack: unit.pack, home: { x, y }, hp: 27, active: true, windup: 0, ready: field.time + 1, temporary: true });
      }
      field.message = 'Dikilitaş çatladı. İki yankı avcısı ortaya çıktı!';
    }
  }

  function attack(skill) {
    if (hero.hp <= 0 || field.time < (skill ? field.skillAt : field.attackAt)) return false;
    if (skill && hero.sp < 8) {
      field.message = 'Beceri için 8 SP gerekli.';
      return false;
    }
    const archetype = classes[hero.classId];
    const stats = attributes(hero);
    const reach = skill ? (archetype.focus === 2 ? 158 : 112) : 68;
    const targets = units.filter(unit => {
      if (unit.hp <= 0 || distance(player, unit) > reach) return false;
      const dot = (unit.x - player.x) * player.direction.x + (unit.y - player.y) * player.direction.y;
      return skill && archetype.focus !== 2 || dot >= -7;
    });
    targets.sort((a, b) => distance(player, a) - distance(player, b));
    if (skill) {
      hero.sp -= 8;
      field.skillAt = field.time + 4.5;
    } else {
      field.attackAt = field.time + 0.47;
      field.combo = field.time <= field.chainUntil ? field.combo % 3 + 1 : 1;
      field.chainUntil = field.time + 1.12;
    }
    field.effects.push({ ...player, reach, skill, end: field.time + 0.23 });
    for (const unit of targets.slice(0, skill && archetype.focus === 2 ? 1 : 4)) {
      wake(unit);
      const power = skill ? 8 + Math.floor([stats.str, stats.vit, stats.dex, stats.int][archetype.focus] * 0.8) : field.combo === 3 ? 7 : 0;
      const critical = rng() < stats.crit ? 1.5 : 1;
      strike(unit, Math.max(1, Math.round((stats.atk + power) * critical - foes[unit.id].def)));
      if (unit.id !== 'stone' && (skill || field.combo === 3)) {
        unit.windup = 0;
        unit.ready = field.time + 0.65;
        const gap = distance(player, unit) || 1;
        unit.x = Math.min(fieldWidth - 24, Math.max(24, unit.x + (unit.x - player.x) / gap * 25));
        unit.y = Math.min(fieldHeight - 24, Math.max(24, unit.y + (unit.y - player.y) / gap * 25));
      }
    }
    return true;
  }

  function step(delta, input = { x: 0, y: 0 }) {
    field.time += delta;
    field.effects = field.effects.filter(effect => effect.end > field.time);
    field.drops = field.drops.filter(drop => drop.end > field.time);
    if (hero.hp <= 0) return;
    let { x, y } = input;
    if (x || y) {
      field.goal = null;
      field.target = null;
    } else {
      const destination = field.target ?? field.goal;
      if (destination && distance(player, destination) > (field.target ? 48 : 5)) {
        x = destination.x - player.x;
        y = destination.y - player.y;
      } else if (field.target) {
        face(field.target);
        attack(false);
      } else {
        field.goal = null;
      }
    }
    const length = Math.hypot(x, y);
    if (length > 0) {
      player.direction = { x: x / length, y: y / length };
      player.x = Math.min(fieldWidth - 24, Math.max(24, player.x + player.direction.x * delta * 185));
      player.y = Math.min(fieldHeight - 25, Math.max(54, player.y + player.direction.y * delta * 185));
    }
    for (const unit of units) {
      const foe = foes[unit.id];
      if (unit.hp <= 0) {
        if (!unit.temporary && field.time >= unit.reappear) Object.assign(unit, unit.home, { hp: foe.hp, summoned: false });
        continue;
      }
      if (distance(player, camp) < campRadius || distance(player, unit.home) > 285) {
        unit.active = false;
        unit.windup = 0;
      } else if (distance(player, unit) < (unit.id === 'boar' ? 45 : 98) && unit.id !== 'stone') {
        wake(unit);
      }
      const reach = unit.id === 'stone' ? 95 : 43;
      if (unit.windup) {
        if (field.time >= unit.windup) {
          unit.windup = 0;
          unit.ready = field.time + 0.85;
          if (distance(player, unit) <= reach) {
            const amount = Math.max(1, foe.atk - attributes(hero).def);
            hero.hp = Math.max(0, hero.hp - amount);
            field.effects.push({ x: player.x, y: player.y, text: '-' + amount, color: '#ff947c', end: field.time + 0.55 });
            if (hero.hp === 0) {
              field.message = 'Yere düştün. Ocak kapısında ayağa kalkabilirsin.';
              return;
            }
          }
        }
        continue;
      }
      if (unit.active && distance(player, unit) <= reach - 3) {
        if (field.time >= unit.ready) unit.windup = field.time + 0.57;
        continue;
      }
      if (unit.id === 'stone') continue;
      const destination = unit.active ? player : unit.home;
      const gap = distance(unit, destination);
      if (gap > 3) {
        const travel = Math.min(gap, delta * (unit.active ? 104 : 80));
        unit.x += (destination.x - unit.x) / gap * travel;
        unit.y += (destination.y - unit.y) / gap * travel;
      }
    }
    for (let i = units.length - 1; i >= 0; i--) {
      if (units[i].temporary && units[i].hp === 0) units.splice(i, 1);
    }
  }

  function face(target) {
    const gap = distance(player, target);
    if (gap > 0) player.direction = { x: (target.x - player.x) / gap, y: (target.y - player.y) / gap };
  }

  function pick(spot) {
    if (hero.hp <= 0) return false;
    const choices = field.drops.filter(drop => distance(drop, player) < 72 && (!spot || distance(drop, spot) < 24));
    if (!choices.length) return false;
    const drop = choices.reduce((nearest, candidate) => distance(candidate, player) < distance(nearest, player) ? candidate : nearest);
    if (!stackItem(hero, drop.gear)) {
      field.message = 'Çanta dolu. Bir eşya için yer aç.';
      return false;
    }
    field.drops.splice(field.drops.indexOf(drop), 1);
    field.message = `${items[drop.gear.id].name} çantaya kondu.`;
    return true;
  }

  function point(spot) {
    if (hero.hp <= 0 || pick(spot)) return;
    field.target = units.find(unit => unit.hp > 0 && distance(unit, spot) < 32) ?? null;
    field.goal = field.target ? null : spot;
  }

  function potion() {
    const index = hero.bag.findIndex(gear => gear?.id === 'potion');
    if (hero.hp > 0 && usePotion(hero, index)) field.message = 'Alıç iksiri içtin.';
    else field.message = 'Kullanılabilecek iksir yok veya canın dolu.';
  }

  function recover() {
    if (hero.hp > 0) return;
    hero.hp = Math.floor(attributes(hero).hp * 0.5);
    field.goal = null;
    field.target = null;
    Object.assign(player, camp);
    field.message = 'Ocak kapısında ayağa kalktın.';
  }

  return Object.assign(field, { attack, step, point, pick, potion, recover });
}
