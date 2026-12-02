import { foes } from './data.js';
import { fieldHeight, fieldWidth, createField } from './field.js';

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function line(ctx, points, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.stroke();
}

function polygon(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
}

function label(ctx, value, x, y, color = '#eedcc2', size = 14) {
  ctx.font = `600 ${size}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.strokeStyle = '#17150f';
  ctx.lineWidth = 3;
  ctx.strokeText(value, x, y);
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

function landscape(ctx) {
  const ground = ctx.createLinearGradient(0, 0, fieldWidth, fieldHeight);
  ground.addColorStop(0, '#4c5539');
  ground.addColorStop(1, '#2d3b32');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, fieldWidth, fieldHeight);
  let seed = 101;
  const random = () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 380; i++) {
    const x = random() * fieldWidth;
    const y = random() * fieldHeight;
    ellipse(ctx, x, y, random() * 20 + 2, random() * 6 + 1, i % 2 ? '#b0ab5714' : '#111d1c1d');
  }
  const road = [[-30, 313], [114, 293], [240, 272], [389, 277], [515, 254], [680, 277], [810, 251], [990, 205]];
  line(ctx, road, '#243329', 104);
  line(ctx, road, '#72684e', 91);
  line(ctx, road, '#877557', 73);
  line(ctx, [[489, 260], [438, 330], [392, 405], [355, 565]], '#655d47', 45);
  line(ctx, [[667, 273], [714, 355], [744, 435], [834, 562]], '#645d49', 45);
  for (let i = 0; i < 94; i++) {
    const x = random() * fieldWidth;
    const y = 255 + Math.sin(x / 145) * 15 + (random() - 0.5) * 53;
    ellipse(ctx, x, y, 2 + random() * 7, 1 + random() * 3, i % 2 ? '#b9a17840' : '#3d362c44');
  }
  ellipse(ctx, 116, 292, 75, 61, '#a9895e55');
  const trees = [[22, 116], [94, 104], [177, 153], [238, 80], [337, 96], [467, 157], [532, 105], [688, 126], [786, 96], [913, 139], [71, 474], [168, 439], [237, 494], [493, 472], [582, 464], [652, 517], [859, 410], [933, 480]];
  for (const [i, [x, y]] of trees.entries()) {
    ellipse(ctx, x + 13, y + 5, 38, 12, '#19251d82');
    line(ctx, [[x, y], [x - 4, y - 35]], '#523b28', 8);
    const leaf = i % 4 === 0 ? ['#542c21', '#824631', '#9b6343'] : ['#28392b', '#3c4c34', '#586144'];
    ellipse(ctx, x - 6, y - 31, 36, 20, leaf[0]);
    ellipse(ctx, x - 14, y - 41, 26, 16, leaf[1]);
    ellipse(ctx, x + 8, y - 48, 21, 13, leaf[2]);
  }
  for (const x of [67, 168]) {
    line(ctx, [[x, 313], [x, 223]], '#2d211a', 13);
    line(ctx, [[x, 309], [x, 227]], '#79563e', 6);
    ellipse(ctx, x, 286, 7, 13, '#de9e50');
  }
  polygon(ctx, [[49, 238], [75, 211], [159, 211], [187, 236], [169, 241], [63, 241]], '#302a23');
  line(ctx, [[58, 235], [76, 215], [158, 215], [180, 235]], '#665743', 4);
  label(ctx, 'OCAK KAPISI', 117, 194, '#e6c38e', 13);
  label(ctx, 'SEDİR PATİKASI', 402, 120, '#d7c397', 16);
  label(ctx, 'YANKI GEÇİDİ', 815, 166, '#d7c397', 15);
}

function unitSprite(ctx, unit, active) {
  const { x, y, id, hp, windup } = unit;
  const foe = foes[id];
  ellipse(ctx, x, y + 4, 20, 8, '#141a16a0');
  if (windup) {
    ellipse(ctx, x, y, id === 'stone' ? 95 : 43, id === 'stone' ? 95 : 43, '#e0533249');
    ellipse(ctx, x, y, 18, 6, '#eb7856');
  } else if (active || unit.active) {
    ellipse(ctx, x, y + 3, 22, 8, active ? '#efcb81' : '#9a5744');
  }
  if (id === 'stone') {
    polygon(ctx, [[x - 19,y], [x - 13,y - 38], [x + 3,y - 59], [x + 17,y - 42], [x + 20,y]], '#5d535c');
    polygon(ctx, [[x - 5,y - 2], [x + 3,y - 59], [x + 17,y - 42], [x + 20,y]], '#817077');
    line(ctx, [[x + 3,y - 44], [x - 3,y - 31], [x + 6,y - 23], [x - 2,y - 10]], '#e6add6', 2);
  } else if (id === 'outlaw') {
    ellipse(ctx, x, y - 10, 11, 16, '#73382c');
    ellipse(ctx, x, y - 27, 7, 7, '#ddaf7b');
    polygon(ctx, [[x - 12,y - 27], [x,y - 38], [x + 12,y - 27]], '#af8e62');
    line(ctx, [[x + 7,y - 14], [x + 19,y - 30]], '#d2c8a9', 3);
  } else {
    const coat = id === 'boar' ? '#835941' : unit.temporary ? '#8a6991' : '#6d766f';
    ellipse(ctx, x - 2, y - 8, 17, 9, coat);
    ellipse(ctx, x + 13, y - 7, 9, 6, coat);
    line(ctx, [[x - 10,y - 4], [x - 13,y + 4]], coat, 4);
    line(ctx, [[x + 8,y - 4], [x + 10,y + 4]], coat, 4);
    polygon(ctx, [[x + 8,y - 10], [x + 11,y - 21], [x + 15,y - 9]], coat);
    ellipse(ctx, x + 15, y - 8, 1.7, 1.8, '#ffc68b');
  }
  const top = id === 'stone' ? y - 71 : y - 39;
  label(ctx, unit.temporary ? 'Yankı Avcısı' : foe.name, x, top - 6, '#e7c0a8', 13);
  ctx.fillStyle = '#32241a';
  ctx.fillRect(x - 20, top, 40, 4);
  ctx.fillStyle = '#bc604c';
  ctx.fillRect(x - 20, top, 40 * hp / (unit.temporary ? 27 : foe.hp), 4);
}

export function drawFieldPreview(canvas) {
  const ctx = canvas.getContext('2d');
  landscape(ctx);
  for (const unit of createField().units) unitSprite(ctx, unit, false);
}

export function mountField(root, field, hero, sync) {
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const background = document.createElement('canvas');
  background.width = fieldWidth;
  background.height = fieldHeight;
  landscape(background.getContext('2d'));
  const held = new Set();
  const movement = { KeyW: 'up', ArrowUp: 'up', KeyA: 'left', ArrowLeft: 'left', KeyS: 'down', ArrowDown: 'down', KeyD: 'right', ArrowRight: 'right' };
  const commands = { Digit1: 'skill', KeyE: 'pick', KeyQ: 'potion', Space: 'hit' };
  const status = root.querySelector('[data-field-status]');
  const skill = root.querySelector('[data-field-command="skill"]');
  const recover = root.querySelector('[data-field-command="recover"]');
  let state = JSON.stringify(hero);
  let frame;
  let previous;
  const controller = new AbortController();
  const { signal } = controller;
  const actions = {
    hit: () => field.attack(false), skill: () => field.attack(true),
    pick: () => { if (!field.pick()) field.message = 'Ganimetin yanına yaklaş.'; },
    potion: field.potion, recover: field.recover,
  };

  canvas.addEventListener('pointerdown', event => {
    const bounds = canvas.getBoundingClientRect();
    field.point({ x: (event.clientX - bounds.left) * fieldWidth / bounds.width, y: (event.clientY - bounds.top) * fieldHeight / bounds.height });
  }, { signal });
  window.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input, select, textarea')) return;
    const direction = movement[event.code];
    if (!direction && !commands[event.code]) return;
    if (event.code === 'Space' && event.target.closest('button')) return;
    event.preventDefault();
    if (direction) held.add(direction);
    else if (event.code === 'Space') held.add('hit');
    else if (!event.repeat) actions[commands[event.code]]();
  }, { signal });
  window.addEventListener('keyup', event => held.delete(movement[event.code] ?? (event.code === 'Space' ? 'hit' : '')), { signal });
  window.addEventListener('blur', () => held.clear(), { signal });
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-field-command]');
    if (button) actions[button.dataset.fieldCommand]();
  }, { signal });

  function draw(now) {
    const delta = Math.min(0.05, (now - (previous ?? now)) / 1000);
    previous = now;
    field.step(delta, { x: Number(held.has('right')) - Number(held.has('left')), y: Number(held.has('down')) - Number(held.has('up')) });
    if (held.has('hit')) field.attack(false);
    const next = JSON.stringify(hero);
    if (next !== state) {
      state = next;
      sync();
    }
    if (status.textContent !== field.message) status.textContent = field.message;
    const cooldown = Math.max(0, field.skillAt - field.time);
    skill.textContent = cooldown ? `Beceri ${cooldown.toFixed(1)} sn` : skill.dataset.ready;
    skill.disabled = cooldown > 0 || hero.sp < 8 || hero.hp === 0;
    recover.hidden = hero.hp > 0;
    ctx.drawImage(background, 0, 0);
    const { x, y, direction } = field.player;
    if (field.goal) ellipse(ctx, field.goal.x, field.goal.y, 7, 4, '#d8c080');
    for (const drop of field.drops) {
      ellipse(ctx, drop.x, drop.y, 11, 6, '#efc47759');
      label(ctx, '◆', drop.x, drop.y + 5, '#ffd896', 16);
    }
    const actors = field.units.filter(unit => unit.hp > 0).map(unit => ({ y: unit.y, draw: () => unitSprite(ctx, unit, field.target === unit) }));
    actors.push({ y, draw: () => {
      ellipse(ctx, x, y + 3, 15, 7, '#dfc389');
      ellipse(ctx, x, y - 10, 12, 15, '#2f4248');
      line(ctx, [[x - 8,y - 10], [x + 10,y - 16]], '#b39a68', 3);
      ellipse(ctx, x, y - 25, 7, 7, '#e3b88f');
      line(ctx, [[x + direction.x * 5,y - 12 + direction.y * 5], [x + direction.x * 21,y - 12 + direction.y * 21]], '#efdaa9', 3);
      label(ctx, hero.name, x, y - 39, '#fff1b9');
    } });
    actors.sort((a, b) => a.y - b.y).forEach(actor => actor.draw());
    for (const effect of field.effects) {
      if (effect.text) {
        label(ctx, effect.text, effect.x, effect.y - 40 - (0.55 - effect.end + field.time) * 50, effect.color, 20);
      } else {
        const angle = Math.atan2(effect.direction.y, effect.direction.x);
        const alpha = (effect.end - field.time) / 0.23;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = effect.skill ? '#a7dbe2' : '#ffdb84';
        ctx.lineWidth = effect.skill ? 6 : 4;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, effect.reach * 0.88, angle - (effect.skill ? Math.PI : 1.52), angle + (effect.skill ? Math.PI : 1.52));
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
    frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(frame);
    controller.abort();
  };
}
