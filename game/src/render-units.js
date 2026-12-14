// Unit rendering v5: little soldiers with heads, cloaks and class
// weapons instead of glyph discs; ghosts are translucent copies of the
// soldier who will repeat the strike.
import { TILE, PLAYER_BLUE, ENEMY_RED, PAPER } from './config.js';
import { tileRect } from './render-board.js';

const SKIN = ['#f0c8a0', '#d9a06b', '#a96b42', '#f4d7b8'];
const HAIR = ['#3a2a18', '#14100c', '#7a4a22', '#c8c8c8', '#8a3324'];

function pick(list, seed) {
  return list[Math.abs(seed) % list.length];
}

// Draw one soldier centred at (cx, feetY). s scales the ~44px figure.
export function drawSprite(ctx, unit, cx, feetY, s = 1, ghost = false) {
  const player = unit.side === 'player';
  const main = ghost ? (player ? '#a8c8ff' : '#ffb0a8')
    : player ? PLAYER_BLUE : ENEMY_RED;
  const dark = ghost ? main : player ? '#24508f' : '#7e2422';
  const seed = (unit.id ?? 0) * 31 + unit.x * 7 + unit.y * 13;
  ctx.save();
  if (ghost) ctx.globalAlpha = 0.55;
  ctx.translate(cx, feetY);
  ctx.scale(s, s);
  if (!player) ctx.scale(-1, 1);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 1, 15, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (unit.classId === 'rider') {
    // Horse body, neck, head, legs, tail; rider torso above.
    ctx.fillStyle = ghost ? main : '#6b4a2f';
    ctx.beginPath();
    ctx.ellipse(-1, -14, 17, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(10, -18);
    ctx.lineTo(20, -28);
    ctx.lineTo(24, -24);
    ctx.lineTo(15, -12);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-14, -10, 4, 11);
    ctx.fillRect(9, -10, 4, 11);
    ctx.strokeStyle = ghost ? main : '#4a3421';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-17, -18);
    ctx.quadraticCurveTo(-23, -8, -20, 0);
    ctx.stroke();
  } else {
    // Legs + boots
    ctx.fillStyle = dark;
    ctx.fillRect(-7, -13, 5.5, 12);
    ctx.fillRect(2, -13, 5.5, 12);
    ctx.fillStyle = '#2c2015';
    ctx.fillRect(-8, -2.5, 7, 3);
    ctx.fillRect(1.5, -2.5, 7, 3);
  }

  // Cloak behind the torso, banner colour.
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(-14, -6);
  ctx.lineTo(-3, -9);
  ctx.closePath();
  ctx.fill();

  // Torso: tapered tunic with belt and chest stripe.
  const torsoTop = unit.classId === 'rider' ? -38 : -34;
  ctx.fillStyle = main;
  ctx.beginPath();
  ctx.moveTo(-8, torsoTop);
  ctx.lineTo(8, torsoTop);
  ctx.lineTo(6, -12);
  ctx.lineTo(-6, -12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(-8, torsoTop + 3, 16, 3.5);
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(-6.5, -16, 13, 3.5);
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(-2, -16, 4, 3.5);

  // Head with hair or helm by class.
  const headY = torsoTop - 7;
  ctx.fillStyle = ghost ? main : pick(SKIN, seed);
  ctx.beginPath();
  ctx.arc(0, headY, 6.5, 0, Math.PI * 2);
  ctx.fill();
  if (unit.classId === 'mage' || unit.classId === 'oracle') {
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(-8, headY - 2);
    ctx.lineTo(8, headY - 2);
    ctx.lineTo(1, headY - 17);
    ctx.closePath();
    ctx.fill();
  } else if (unit.classId === 'cleric' || unit.classId === 'bard') {
    ctx.fillStyle = ghost ? main : pick(HAIR, seed + 2);
    ctx.beginPath();
    ctx.arc(0, headY - 1.5, 6.5, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-6.5, headY - 2, 3, 9);
  } else {
    ctx.fillStyle = ghost ? main : '#9aa3ad';
    ctx.beginPath();
    ctx.arc(0, headY - 1, 6.8, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-6.8, headY - 2.5, 13.6, 2.5);
    ctx.fillStyle = main;
    ctx.fillRect(-1.5, headY - 12, 3, 6);
  }
  if (unit.boss) {
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.moveTo(-6, headY - 9);
    ctx.lineTo(-6, headY - 15);
    ctx.lineTo(-2, headY - 11);
    ctx.lineTo(1, headY - 16);
    ctx.lineTo(4, headY - 11);
    ctx.lineTo(7, headY - 15);
    ctx.lineTo(7, headY - 9);
    ctx.closePath();
    ctx.fill();
  }

  // Weapon arm + class weapon, held out toward the enemy.
  ctx.strokeStyle = ghost ? main : pick(SKIN, seed);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(6, torsoTop + 5);
  ctx.lineTo(13, torsoTop + 12);
  ctx.stroke();
  ctx.strokeStyle = ghost ? '#e9dcff' : '#d7dde3';
  ctx.fillStyle = ghost ? '#e9dcff' : '#d7dde3';
  const wx = 13;
  const wy = torsoTop + 12;
  switch (unit.classId) {
    case 'spear':
    case 'lance':
    case 'rider':
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = ghost ? '#e9dcff' : '#7a5a34';
      ctx.beginPath();
      ctx.moveTo(wx - 4, wy + 14);
      ctx.lineTo(wx + 7, wy - 20);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(wx + 7, wy - 20);
      ctx.lineTo(wx + 11, wy - 13);
      ctx.lineTo(wx + 4, wy - 12);
      ctx.closePath();
      ctx.fill();
      break;
    case 'archer':
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = ghost ? '#e9dcff' : '#7a5a34';
      ctx.beginPath();
      ctx.arc(wx + 2, wy - 4, 13, -1.2, 1.2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(wx + 2 + 13 * Math.cos(-1.2), wy - 4 + 13 * Math.sin(-1.2));
      ctx.lineTo(wx + 2 + 13 * Math.cos(1.2), wy - 4 + 13 * Math.sin(1.2));
      ctx.stroke();
      break;
    case 'mage':
    case 'oracle':
    case 'cleric':
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = ghost ? '#e9dcff' : '#7a5a34';
      ctx.beginPath();
      ctx.moveTo(wx, wy + 12);
      ctx.lineTo(wx + 3, wy - 16);
      ctx.stroke();
      ctx.fillStyle = unit.classId === 'cleric' ? '#ffe9a8' : '#b48cff';
      ctx.beginPath();
      ctx.arc(wx + 3, wy - 19, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'shield':
    case 'warden':
      ctx.fillStyle = main;
      ctx.strokeStyle = '#d7dde3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wx - 2, wy - 14);
      ctx.lineTo(wx + 11, wy - 14);
      ctx.lineTo(wx + 11, wy + 4);
      ctx.lineTo(wx + 4.5, wy + 13);
      ctx.lineTo(wx - 2, wy + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath();
      ctx.arc(wx + 4.5, wy - 3, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'bard':
      ctx.fillStyle = ghost ? main : '#a8743c';
      ctx.beginPath();
      ctx.ellipse(wx + 4, wy + 2, 7, 9, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = ghost ? '#e9dcff' : '#7a5a34';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(wx + 8, wy - 4);
      ctx.lineTo(wx + 15, wy - 14);
      ctx.stroke();
      break;
    default: // Blade, Rogue and the rest: a bright sword.
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + 11, wy - 15);
      ctx.stroke();
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(wx - 3, wy - 3);
      ctx.lineTo(wx + 4, wy + 2);
      ctx.stroke();
  }
  ctx.restore();
}

export function drawUnits(ctx, state, view) {
  // Ghosts first: the soldier who will repeat the strike, standing on
  // the tile it will land on.
  for (const unit of state.units) {
    if (unit.hp <= 0 || !unit.lastAttack) continue;
    const { px, py } = tileRect(unit.lastAttack.x, unit.lastAttack.y);
    drawSprite(ctx, unit, px + TILE / 2, py + TILE - 10, 0.92, true);
  }

  const sorted = [...state.units].sort((a, b) => a.y - b.y);
  for (const unit of sorted) {
    if (unit.hp <= 0) continue;
    const { px, py } = tileRect(unit.x, unit.y);
    const cx = px + TILE / 2;
    const done = unit.side === 'player' && unit.acted;
    ctx.save();
    if (done) ctx.globalAlpha = 0.55;
    drawSprite(ctx, unit, cx, py + TILE - 9, unit.boss ? 1.18 : 1);
    ctx.restore();

    // Side pennant so allegiance reads even in a thumbnail.
    ctx.fillStyle = unit.side === 'player' ? PLAYER_BLUE : ENEMY_RED;
    ctx.beginPath();
    ctx.moveTo(px + 4, py + 4);
    ctx.lineTo(px + 16, py + 8);
    ctx.lineTo(px + 4, py + 12);
    ctx.closePath();
    ctx.fill();

    const bw = TILE - 10;
    const bx = px + 5;
    const by = py + TILE - 12;
    ctx.fillStyle = 'rgba(10,8,6,0.8)';
    ctx.fillRect(bx - 1, by - 1, bw + 2, 10);
    ctx.fillStyle = unit.hp / unit.maxHp > 0.35 ? '#7dd87d' : '#e05545';
    ctx.fillRect(bx, by, bw * Math.max(0, unit.hp / unit.maxHp), 8);
    ctx.fillStyle = PAPER;
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${unit.hp}/${unit.maxHp}`, cx, by + 4.5);
  }
  void view;
}
