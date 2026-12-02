import './style.css';
import { createField, fieldWidth, fieldHeight } from './field.js';
import { drawFieldPreview, mountField } from './field-view.js';
import { allegiances, classes, foes, items, slots } from './data.js';
import { attributes } from './combat.js';
import { forgeRecipe, refine } from './forge.js';
import { battle, buy, createHero, equip, load, rest, salePrice, save, sell, unequip, usePotion, xpTarget } from './state.js';

const app = document.querySelector('#app');
const dialog = document.querySelector('#character-dialog');
const notice = document.querySelector('#notice');
const pages = {
  village: ['⌂', 'Alacaköy', 'Sedir Vadisi'],
  character: ['♙', 'Karakter', 'Yolculuğun'],
  hunt: ['⚔', 'Sedir Patikası', 'Sedir Vadisi'],
  forge: ['⚒', 'Demirci', 'Usta Hwan'],
  arena: ['♜', 'Arena', 'Meydan'],
  market: ['◈', 'Pazar', 'Tüccar Mei'],
};
const services = [
  ['hunt', 'Sedir Patikası', 'Köy kapısından çık ve vadiyi keşfet.', 'hunt'],
  ['forge', 'Demirci', 'Usta Hwan ile ekipmanını işle.', 'forge'],
  ['market', 'Pazar', 'Mei’nin tezgâhına göz at.', 'market'],
  ['arena', 'Arena', 'Meydanda rakiplerine meydan oku.', 'arena'],
];
const bonusLabels = { keen: 'Keskin · +%8 kritik', ward: 'Siper · +2 savunma' };

let hero = load();
let field;
let releaseField;
let page = 'hunt';
let selected = -1;
let useSkill = true;
let marketMode = 'buy';
let forgeResult = null;
let noticeTimer;
let audio;
let muted = true;

const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const action = (label, type, value = '', options = '') => `<button type="button" data-action="${type}" data-value="${value}" ${options}>${label}</button>`;
const link = (label, target, options = '') => action(label, 'navigate', target, options);
const meter = (label, value, cap, kind) => `<div class="meter"><div><span>${label}</span><span>${value} / ${cap}</span></div><progress class="${kind}" value="${value}" max="${cap}" aria-label="${label}"></progress></div>`;

function identity() {
  if (!hero) return `<div class="identity"><span class="identity-icon">♙</span><div><strong>Gezgin</strong><small>Karakter oluşturulmadı</small></div></div>`;
  return `<div class="identity"><span class="identity-icon mini portrait ${hero.classId}" aria-hidden="true"></span><div><strong>${escapeHtml(hero.name)}</strong><small>Sv. ${hero.level} · ${classes[hero.classId].name}</small></div></div>`;
}

function sidebar() {
  const stats = hero && attributes(hero);
  return `<aside class="sidebar">
    <div class="profile panel">${identity()}${hero ? meter('HP', hero.hp, stats.hp, 'health') + meter('SP', hero.sp, stats.sp, 'spirit') + meter('TP', hero.xp, xpTarget(hero), 'experience') : action('Karakter Oluştur', 'create', '', 'class="primary full"')}</div>
    <nav class="panel navigation" aria-label="Oyun menüsü"><h2>YOLCULUK</h2>${Object.entries(pages).map(([id, [icon, name]]) => link(`<span class="nav-icon" aria-hidden="true">${icon}</span><span>${name}</span><span class="nav-arrow" aria-hidden="true">›</span>`, id, page === id ? 'aria-current="page"' : '')).join('')}</nav>
    <div class="sidebar-note panel"><span aria-hidden="true">✦</span><div><strong>Sedir Vadisi</strong><small>Alacaköy ve çevresi</small></div></div>
  </aside>`;
}

function village() {
  return `<section class="village-hero" aria-labelledby="village-title">
    <div class="village-copy"><p class="eyebrow"><span>◆</span> SEDİR VADİSİ</p><h1 id="village-title">Alacaköy</h1><p>Sedir dağlarının eteğinde, kor ateşinin hiç sönmediği bir köy. Patikanın ötesinde ise sisin sakladığı başka bir dünya var.</p>
    ${hero ? link('Patikaya Çık <span>→</span>', 'hunt', 'class="primary"') : action('Yolculuğa Başla <span>→</span>', 'create', '', 'class="primary"')}</div>
    <span class="hero-location"><i></i> GÜVENLİ BÖLGE</span>
  </section>
  <section aria-labelledby="village-places" class="village-places">
    <div class="section-line"><span>◆</span><h2 id="village-places">Köy ve Çevresi</h2></div>
    <div class="services">${services.map(([id, title, desc, theme]) => link(`<span class="service-icon ${theme}" aria-hidden="true">${pages[id][0]}</span><span><strong>${title}</strong><small>${desc}</small></span><span class="service-arrow">›</span>`, id, 'class="service panel"')).join('')}</div>
  </section>
  <section class="village-bottom panel"><div class="octagon" aria-hidden="true">✧</div><div><h2>Yol Hanı</h2><p>Hancı Suna, yolculara ocak başında dinlenebilecekleri bir yer ayırır.</p></div>${action('Dinlen', 'rest')}</section>`;
}

function heading(title, subtitle) {
  return `<header class="page-heading"><p class="eyebrow"><span>◆</span> ${pages[page][2].toLocaleUpperCase('tr')}</p><h1>${title}</h1><p>${subtitle}</p></header>`;
}

function itemDetails(gear) {
  const item = items[gear.id];
  const properties = [
    item.atk && `Saldırı +${item.atk + gear.rank * 2}`,
    item.def && `Savunma +${item.def + gear.rank}`,
    item.crit && `Kritik +%${Math.round(item.crit * 100)}`,
    item.heal && `HP +${item.heal}`,
    bonusLabels[gear.bonus],
  ].filter(Boolean);
  return `<strong>${item.name}${item.slot ? ' +' + gear.rank : ''}</strong>${item.level ? `<small>Gereken seviye ${item.level}</small>` : ''}${properties.map(text => `<small>${text}</small>`).join('')}`;
}

function inventory(filter = () => true) {
  return `<div class="inventory">${hero.bag.map((gear, index) => gear && filter(gear) ? action(`<span aria-hidden="true">${items[gear.id].icon}</span>${gear.rank ? `<b>+${gear.rank}</b>` : ''}`, 'select', index, `class="cell filled ${gear.bonus ? 'enchanted' : ''}" aria-pressed="${selected === index}" aria-label="${items[gear.id].name}${items[gear.id].slot ? ' +' + gear.rank : ''}"`) : '<span class="cell" aria-hidden="true"></span>').join('')}</div>`;
}

function character() {
  const stats = attributes(hero);
  const gear = hero.bag[selected];
  return heading('Karakter', `${classes[hero.classId].name} · ${allegiances[hero.allegiance]}`) + `<div class="two-columns">
    <section class="panel content-panel"><h2>${escapeHtml(hero.name)} <small>Sv. ${hero.level}</small></h2><div class="portrait large ${hero.classId}" role="img" aria-label="${classes[hero.classId].name} portresi"></div>
    <div class="stat-grid">${['str', 'vit', 'dex', 'int', 'atk', 'def'].map((key, i) => `<div><span>${['STR', 'VIT', 'DEX', 'INT', 'Saldırı', 'Savunma'][i]}</span><b>${stats[key]}</b></div>`).join('')}</div>
    <div class="equipment">${Object.entries(slots).map(([slot, label]) => `<div><span>${label}</span>${hero.gear[slot] ? `<div>${itemDetails(hero.gear[slot])}</div>${action('Çıkar', 'unequip', slot)}` : '<small>Boş</small>'}</div>`).join('')}</div></section>
    <section class="panel content-panel"><h2>Envanter <small>${hero.bag.filter(Boolean).length} / ${hero.bag.length}</small></h2>${inventory()}<div class="item-info">${gear ? itemDetails(gear) + (items[gear.id].slot ? action('Kuşan', 'equip', selected, items[gear.id].level > hero.level ? 'disabled' : '') : '') + (items[gear.id].heal ? action('İç', 'potion', selected, hero.hp >= stats.hp ? 'disabled' : '') : '') : '<small>İncelemek için bir eşya seç.</small>'}</div></section></div>`;
}

function fightPage() {
  const targets = Object.entries(foes).filter(([, foe]) => foe.arena);
  const hint = hero.hp === 0 ? 'Yol Hanı’nda dinlen veya envanterinden bir iksir kullan.' : 'Karşılaşmalar arasında 3,5 saniye beklenir.';
  return heading(pages[page][1], 'Rakipler simüle edilir. Her zafer 10 itibar kazandırır.') +
    `<section class="panel content-panel targets"><div class="fight-options"><label><input type="checkbox" id="use-skill" ${useSkill ? 'checked' : ''}> ${classes[hero.classId].skill} kullan (8 SP)</label><small id="fight-hint">${hint}</small></div>
    ${targets.map(([id, foe]) => `<article class="target"><span class="octagon" aria-hidden="true">${foe.icon}</span><div><h2>${foe.name}</h2><p>${foe.detail}</p><small>Sv. ${foe.level} · ${foe.hp} HP · ${foe.coins} Sikke</small></div>${action(hero.level < foe.level ? `Sv. ${foe.level} gerekli` : 'Karşılaş', 'battle', id, `class="primary" ${hero.hp === 0 || hero.level < foe.level ? 'disabled' : ''}`)}</article>`).join('')}</section>${report()}`;
}

function report() {
  const log = hero.report;
  if (!log) return '';
  return `<section class="panel content-panel report"><h2>Son Savaş Raporu <small>${escapeHtml(log.name)}</small></h2>
    <p class="${log.won ? 'good' : 'bad'}"><strong>${log.won ? 'Zafer' : 'Yenilgi'}</strong> · ${log.hpLost} HP kaybı · +${log.xp} TP · +${log.coins} Sikke${log.leveled ? ' · Seviye atladın!' : ''}</p>
    ${log.acquired.length ? `<p>Ganimet · ${log.acquired.join(', ')}</p>` : ''}${log.converted ? `<p>Çanta doluydu. Fazla ganimet ${log.converted} sikkeye çevrildi.</p>` : ''}
    <details><summary>Tur dökümü</summary><ol>${log.rounds.map(round => `<li>${escapeHtml(round)}</li>`).join('')}</ol></details></section>`;
}

function forge() {
  const gear = hero.bag[selected];
  const recipe = forgeRecipe(gear);
  const ore = hero.bag.filter(item => item?.id === 'ore').length;
  const shard = hero.bag.filter(item => item?.id === 'shard').length;
  const disabled = recipe && (hero.coins < recipe.price || ore < recipe.ore || shard < recipe.shard);
  return heading('Demirci', 'Usta Hwan çantandaki silah, zırh ve tılsımları işler.') +
    `<div class="two-columns"><section class="panel content-panel"><h2>Ekipman Seç</h2>${inventory(entry => Boolean(items[entry.id].slot))}</section>
    <section class="panel content-panel forge-panel ${forgeResult ? (forgeResult.won ? 'forge-good' : 'forge-bad') : ''}"><h2>Dövme Ocağı ${action(muted ? 'Sesi Aç' : 'Sesi Kapat', 'sound')}</h2><div class="anvil" aria-hidden="true">⚒</div>
    ${forgeResult ? `<p class="${forgeResult.won ? 'good' : 'bad'}" role="status">${forgeResult.name} ${forgeResult.broken ? 'parçalandı.' : `+${forgeResult.rank} seviyesinde.`}</p>` : ''}
    ${gear && items[gear.id].slot ? itemDetails(gear) : '<p>Geliştirmek için çantandan bir ekipman seç.</p>'}
    ${recipe ? `<p>+${gear.rank} → +${gear.rank + 1} · Başarı %${Math.round(recipe.chance * 100)}</p>
      <p>${recipe.price} Sikke · ${ore}/${recipe.ore} Ocak Cevheri${recipe.shard ? ` · ${shard}/${recipe.shard} Yankı Kırığı` : ''}</p>
      <p><small>Başarısızlıkta ${gear.rank >= 6 ? 'eşya parçalanır' : 'eşya bir kademe düşer'}.</small></p>${action('Eşyayı Geliştir', 'refine', selected, `class="primary" ${disabled ? 'disabled' : ''}`)}` : gear && items[gear.id].slot ? '<p>En yüksek geliştirme seviyesine ulaştı.</p>' : ''}</section></div>`;
}

function market() {
  const gear = hero.bag[selected];
  return heading('Pazar', 'Tüccar Mei ekipman, cevher ve iksir alıp satar.') +
    `<section class="panel content-panel"><div class="tabs">${['buy', 'sell'].map((mode, i) => action(['Satın Al', 'Sat'][i], 'market-mode', mode, `aria-pressed="${marketMode === mode}"`)).join('')}</div>
    ${marketMode === 'buy' ? `<div class="market-list">${Object.entries(items).map(([id, item]) => `<article class="target"><span class="octagon" aria-hidden="true">${item.icon}</span><div>${itemDetails({ id, rank: 0 })}</div>${action(`${item.price} Sikke`, 'buy', id, `aria-label="${item.name} satın al, ${item.price} sikke" ${hero.coins < item.price || !hero.bag.includes(null) ? 'disabled' : ''}`)}</article>`).join('')}</div>` :
    `${inventory()}<div class="item-info">${gear ? itemDetails(gear) + action(`${salePrice(gear)} Sikke karşılığında sat`, 'sell', selected) : '<small>Satmak için bir eşya seç.</small>'}</div>`}</section>`;
}

function fieldPage() {
  const map = `<canvas width="${fieldWidth}" height="${fieldHeight}" aria-label="Sedir Patikası 2B haritası"></canvas>`;
  if (!hero) {
    return heading('Sedir Patikası', 'Yaratık sürülerini keşfet, gerçek zamanlı savaş ve ganimetini topla.') +
      `<section class="panel field-shell">${map}
        <div class="field-controls">${action('Karakterini Oluştur ve Oyna →', 'create', '', 'class="primary"')}</div>
      </section>`;
  }
  const skill = classes[hero.classId].skill;
  return heading('Sedir Patikası', 'Ocak Kapısı’ndan doğuya ilerle. Kırmızı alan belirdiğinde vurulmadan dışarı çık.') +
    `<section class="panel field-shell">
      ${map}
      <div class="field-controls">
        <button type="button" data-field-command="hit">Vur <kbd>Boşluk</kbd></button>
        <button type="button" data-field-command="skill" data-ready="${skill} · 1">${skill} · 1</button>
        <button type="button" data-field-command="potion">İksir <kbd>Q</kbd></button>
        <button type="button" data-field-command="pick">Topla <kbd>E</kbd></button>
        <button type="button" data-field-command="recover" hidden>Ocak Kapısı’nda kalk</button>
      </div>
      <p data-field-status role="status"></p>
      <p class="field-help"><small>Yere dokun ya da WASD / ok tuşlarıyla yürü. Yaratığa dokununca karakter yaklaşır ve saldırır. Yerdeki altın işarete yaklaş ve ganimeti topla.</small></p>
    </section>`;
}

function syncField() {
  const stats = attributes(hero);
  app.querySelector('.profile').innerHTML = identity() + meter('HP', hero.hp, stats.hp, 'health') + meter('SP', hero.sp, stats.sp, 'spirit') + meter('TP', hero.xp, xpTarget(hero), 'experience');
  app.querySelector('.money').lastChild.textContent = ' ' + hero.coins.toLocaleString('tr') + ' Sikke';
  if (!save(hero)) notify('Tarayıcı kayda izin vermedi. Bu oturumdaki ilerleme geçici.');
}

const views = { village, character, hunt: fieldPage, forge, arena: fightPage, market };
function render(focus = false) {
  releaseField?.();
  releaseField = null;
  const navOffset = app.querySelector('.navigation')?.scrollLeft ?? 0;
  app.innerHTML = `<header class="site-header"><div class="site-header-inner">
    ${link('<span class="crest" aria-hidden="true">焔</span><span class="brand">Kül ve Yemin<small>TARAYICI RPG</small></span>', 'village', 'class="brand-link"')}
    <div class="header-status">${hero ? `<span class="money"><span>◈</span> ${hero.coins.toLocaleString('tr')} Sikke</span><span class="renown">♜ ${hero.renown} İtibar</span>` : '<span class="demo"><i></i> Oynanabilir demo</span>'}</div>
    </div></header><div class="layout">${sidebar()}<main id="main" tabindex="-1"><div class="breadcrumb"><button data-action="navigate" data-value="village">Sedir Vadisi</button><span>›</span><span>${pages[page][1]}</span></div>${views[page]()}</main></div>
    <footer><span>Kül ve Yemin</span><span>Yerel kayıt · Tek oyunculu demo</span></footer>`;
  const nav = app.querySelector('.navigation');
  nav.scrollLeft = navOffset;
  const active = nav.querySelector('[aria-current]');
  if (active && nav.scrollWidth > nav.clientWidth) {
    const bounds = nav.getBoundingClientRect();
    const current = active.getBoundingClientRect();
    if (current.right > bounds.right) nav.scrollLeft += current.right - bounds.right + 5;
    if (current.left < bounds.left) nav.scrollLeft -= bounds.left - current.left + 5;
  }
  if (page === 'hunt') {
    if (hero) {
      field ??= createField(hero);
      releaseField = mountField(app.querySelector('.field-shell'), field, hero, syncField);
    } else {
      drawFieldPreview(app.querySelector('.field-shell canvas'));
    }
  }
  if (focus) document.querySelector('#main').focus();
}

function openCreator() {
  dialog.innerHTML = `<form id="create-form"><header><div><p class="eyebrow">◆ SEDİR VADİSİ</p><h2>Karakter Oluştur</h2></div>${action('×', 'close', '', 'aria-label="Kapat" class="close"')}</header>
    <label class="field">Karakter adı<input autocomplete="off" name="name" required minlength="2" maxlength="20" placeholder="Gezginin adı"></label>
    <fieldset><legend>Sınıf</legend><div class="class-grid">${Object.entries(classes).map(([id, entry], index) => `<label><input type="radio" name="classId" value="${id}" ${index === 0 ? 'checked' : ''}><span class="portrait ${id}"><i>${entry.icon}</i></span><strong>${entry.name}</strong><small>${entry.role}</small></label>`).join('')}</div></fieldset>
    <div class="field"><label for="allegiance">Hane</label><select id="allegiance" name="allegiance">${Object.entries(allegiances).map(([id, name]) => `<option value="${id}">${name}</option>`).join('')}</select></div>
    <p id="creation-error" class="bad" role="status"></p><button class="primary" type="submit">Sedir Patikası’na Gir <span>→</span></button></form>`;
  if (!dialog.open) dialog.showModal();
}

function notify(message) {
  clearTimeout(noticeTimer);
  notice.textContent = message;
  notice.classList.toggle('visible', Boolean(message));
  noticeTimer = setTimeout(() => notice.classList.remove('visible'), 3600);
}

function persist(message) {
  const stored = save(hero);
  render();
  if (!stored) notify('Tarayıcı kayda izin vermedi. Bu oturumdaki ilerleme geçici.');
  else if (message) notify(message);
}

function playForge(won) {
  if (muted || !globalThis.AudioContext) return;
  audio ??= new AudioContext();
  void audio.resume().catch(() => {});
  const now = audio.currentTime;
  for (const [i, hz] of (won ? [392, 588, 784] : [220, 155]).entries()) {
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    const start = now + i * 0.085;
    tone.type = 'triangle';
    tone.frequency.value = hz;
    gain.gain.setValueAtTime(0.09, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.21);
    tone.connect(gain).connect(audio.destination);
    tone.start(start);
    tone.stop(start + 0.22);
  }
}

const operations = {
  create: openCreator,
  close: () => dialog.close(),
  navigate: value => {
    if (!Object.hasOwn(views, value)) return;
    if (!hero && value !== 'village' && value !== 'hunt') return openCreator();
    page = value;
    selected = -1;
    forgeResult = null;
    render(true);
    window.scrollTo(0, 0);
  },
  select: value => {
    selected = Number(value);
    forgeResult = null;
    render();
    document.querySelector(`[data-action="select"][data-value="${selected}"]`)?.focus();
  },
  'market-mode': value => { marketMode = value; selected = -1; render(); },
  sound: () => { muted = !muted; if (!muted) playForge(true); render(); },
  rest: () => { rest(hero); persist('HP ve SP yenilendi.'); },
  equip: value => equip(hero, Number(value)) && persist('Ekipman kuşanıldı.'),
  unequip: value => unequip(hero, value) ? persist('Ekipman çantaya kondu.') : notify('Envanterde boş yer yok.'),
  potion: value => usePotion(hero, Number(value)) && persist('İksir içildi.'),
  buy: id => buy(hero, id) && persist(`${items[id].name} satın alındı.`),
  sell: value => sell(hero, Number(value)) && persist('Eşya satıldı.'),
  battle: id => {
    const outcome = battle(hero, foes[id], useSkill);
    if (!outcome) return notify('Yeni karşılaşma için kısa bir süre bekle.');
    persist();
    document.querySelector('.report')?.scrollIntoView({ block: 'nearest' });
  },
  refine: value => {
    forgeResult = refine(hero, Number(value));
    if (!forgeResult) return;
    playForge(forgeResult.won);
    persist();
  },
};

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action: name, value } = button.dataset;
  if (!hero && !['create', 'navigate', 'close'].includes(name)) return openCreator();
  operations[name]?.(value);
});
document.addEventListener('change', event => {
  if (event.target.id === 'use-skill') useSkill = event.target.checked;
});
dialog.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(event.target);
  hero = createHero(fields.get('name'), fields.get('classId'), fields.get('allegiance'));
  if (!hero) {
    dialog.querySelector('#creation-error').textContent = 'Ad 2–20 karakter olmalı. Harf, sayı, boşluk, tire ve alt çizgi kullanabilirsin.';
    return;
  }
  dialog.close();
  page = 'hunt';
  persist('Ocak Kapısı’na hoş geldin.');
  document.querySelector('#main').focus();
});
render();
