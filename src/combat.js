import { classes, items } from './data.js';

export function attributes(hero) {
  const [str, vit, dex, int] = classes[hero.classId].stats.map(value => value + hero.level - 1);
  const stats = { str, vit, dex, int, hp: 53 + vit * 5, sp: 18 + int * 4, atk: str + 2, def: Math.floor(vit / 3), crit: dex * 0.012 };
  for (const gear of Object.values(hero.gear)) {
    const item = items[gear.id];
    if (item.atk) stats.atk += item.atk + gear.rank * 2;
    if (item.def) stats.def += item.def + gear.rank;
    stats.crit += (item.crit ?? 0) + (gear.bonus === 'keen' ? 0.08 : 0);
    stats.def += gear.bonus === 'ward' ? 2 : 0;
  }
  return stats;
}

export function simulate(hero, foe, useSkill, rng = Math.random) {
  const stats = attributes(hero);
  const archetype = classes[hero.classId];
  let hp = hero.hp;
  let sp = hero.sp;
  let enemy = foe.hp;
  let shadows = 0;
  let summoned = false;
  const rounds = [];
  for (let round = 1; round <= 24 && hp > 0 && enemy > 0; round++) {
    const skill = useSkill && sp >= 8 && round % 3 === 1;
    const crit = rng() < stats.crit;
    const power = skill ? 4 + Math.floor([stats.str, stats.vit, stats.dex, stats.int][archetype.focus] / 2) : 0;
    const strike = Math.max(1, Math.round((stats.atk + power + rng() * 4) * (crit ? 1.55 : 1) - foe.def));
    if (skill) sp -= 8;
    enemy = Math.max(0, enemy - strike);
    rounds.push(`${round}. tur · ${skill ? archetype.skill : 'Saldırı'} ${strike} hasar verdi${crit ? ' (kritik)' : ''}.`);
    if (enemy === 0) break;
    if (foe.stone && !summoned && enemy <= foe.hp / 2) {
      summoned = true;
      shadows = 2;
      rounds.push('Dikilitaş çatladı. İki yankı gölgesi saldırıya katıldı!');
    }
    const retaliation = Math.max(1, Math.round(foe.atk + shadows * 3 + rng() * 4 - stats.def));
    hp = Math.max(0, hp - retaliation);
    rounds.push(`${foe.name} ${retaliation} hasar verdi.`);
    if (shadows > 0) shadows--;
  }
  return { won: enemy === 0, hp, sp, rounds };
}
