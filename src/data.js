export const classes = {
  sentinel: { name: 'Muhafız', icon: '⚔', skill: 'Çelik Hamle', role: 'Dayanıklı öncü', stats: [8, 8, 4, 3], focus: 0 },
  scout: { name: 'İzci', icon: '➶', skill: 'Gölge Atışı', role: 'Çevik avcı', stats: [6, 5, 9, 3], focus: 2 },
  mystic: { name: 'Mühürcü', icon: '✧', skill: 'Kül Mührü', role: 'Saldırı büyücüsü', stats: [5, 5, 4, 9], focus: 3 },
  keeper: { name: 'Ruh Bekçisi', icon: '☯', skill: 'Ataların Sözü', role: 'Dengeli büyücü', stats: [4, 7, 4, 8], focus: 3 },
};

export const allegiances = { cedar: 'Sedir Hanesi', mist: 'Sis Hanesi', ember: 'Kor Hanesi' };
export const items = {
  blade: { name: 'Ocak Kılıcı', icon: '⚔', slot: 'weapon', atk: 5, price: 45, level: 1 },
  spear: { name: 'Sedir Mızrağı', icon: '➶', slot: 'weapon', atk: 11, crit: 0.12, price: 115, level: 2 },
  saber: { name: 'Akıntı Palası', icon: '⚔', slot: 'weapon', atk: 17, price: 195, level: 3 },
  coat: { name: 'Gezgin Kaftanı', icon: '♜', slot: 'armor', def: 3, price: 40, level: 1 },
  mail: { name: 'Sis Pulu Zırhı', icon: '♜', slot: 'armor', def: 9, price: 120, level: 2 },
  charm: { name: 'Yeşim Düğümü', icon: '◇', slot: 'charm', def: 2, crit: 0.08, price: 84, level: 1 },
  potion: { name: 'Alıç İksiri', icon: '✚', price: 24, heal: 48 },
  ore: { name: 'Ocak Cevheri', icon: '◆', price: 18 },
  shard: { name: 'Yankı Kırığı', icon: '✦', price: 58 },
};

export const foes = {
  boar: { name: 'Kızıl Dişli Domuz', icon: '♞', level: 1, hp: 28, atk: 8, def: 1, xp: 28, coins: 26, drop: [['ore', 0.68], ['charm', 0.16]], detail: 'Sedir patikasının kıyısında beslenir.' },
  hound: { name: 'Sis Tazısı', icon: '♞', level: 2, hp: 49, atk: 12, def: 3, xp: 44, coins: 46, drop: [['spear', 0.25], ['ore', 0.75]], detail: 'Sis basınca sürüsünden ayrılır.' },
  outlaw: { name: 'Geçit Haydudu', icon: '⚔', level: 3, hp: 69, atk: 16, def: 4, xp: 68, coins: 65, drop: [['mail', 0.32], ['ore', 0.8]], detail: 'Eski ticaret yolunu tutar.' },
  stone: { name: 'Yankı Dikilitaşı', icon: '✦', level: 2, hp: 66, atk: 10, def: 4, xp: 76, coins: 82, stone: true, drop: [['shard', 1], ['saber', 0.24]], detail: 'Canı yarıya indiğinde iki gölge çağırır.' },
  rina: { name: 'Rina', icon: '➶', level: 1, hp: 43, atk: 11, def: 2, xp: 18, coins: 32, arena: true, detail: 'Çevik izci · simülasyon', drop: [] },
  jinhai: { name: 'Jinhai', icon: '♜', level: 3, hp: 83, atk: 17, def: 7, xp: 45, coins: 71, arena: true, detail: 'Zırhlı muhafız · simülasyon', drop: [] },
};

export const slots = { weapon: 'Silah', armor: 'Zırh', charm: 'Tılsım' };
export const upgradeRates = [1, 0.95, 0.86, 0.76, 0.65, 0.54, 0.44, 0.34, 0.25];
