// Unit rendering v6: little soldiers with heads, cloaks and class
// weapons instead of glyph discs; ghosts are translucent copies of the
// soldier who will repeat the strike. v6 makes the ghost mechanic read
// at first glance: ghosts are saturated violet, drawn over the living
// unit on their tile (offset so both silhouettes show), ringed with a
// dashed halo, labelled ECHO on top of everything, and tied to their
// owner by a dashed arrow — "this soldier's ghost strikes there next".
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
  const main = ghost ? (player ? '#b3a6ff' : '#f0a6c8')
    : player ? PLAYER_BLUE : ENEMY_RED;
  const dark = ghost ? main : player ? '#24508f' : '#7e2422';
  const seed = (unit.id ?? 0) * 31 + unit.x * 7 + unit.y * 13;
  ctx.save();
  if (ghost) ctx.globalAlpha = 0.82;
  ctx.translate(cx, feetY);
  ctx.scale(s, s);
  if (!player) ctx.scale(-1, 1);

  // Shadow
  ctx.fillStyle = ghost ? 'rgba(124,58,237,0.45)' : 'rgba(0,0,0,0.35)';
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
    ctx.fillStyle = ghost ? main : '#2c2015';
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
  ctx.fillStyle = ghost ? main : '#3a2a18';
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
  ctx.strokeStyle = ghost ? '#f3e8ff' : '#d7dde3';
  ctx.fillStyle = ghost ? '#f3e8ff' : '#d7dde3';
  const wx = 13;
  const wy = torsoTop + 12;
  switch (unit.classId) {
    case 'spear':
    case 'lance':
    case 'rider':
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = ghost ? '#f3e8ff' : '#7a5a34';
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
      ctx.strokeStyle = ghost ? '#f3e8ff' : '#7a5a34';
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
      ctx.strokeStyle = ghost ? '#f3e8ff' : '#7a5a34';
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
      ctx.strokeStyle = ghost ? '#f3e8ff' : '#7a5a34';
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
  const ghosts = state.units.filter((u) => u.hp > 0 && u.lastAttack);

  // Dashed violet arrows from each soldier to the tile its ghost will
  // strike next round — the repeat-attack promise, drawn on the board.
  for (const unit of ghosts) {
    const from = tileRect(unit.x, unit.y);
    const to = tileRect(unit.lastAttack.x, unit.lastAttack.y);
    const x1 = from.px + TILE / 2;
    const y1 = from.py + TILE / 2;
    const x2 = to.px + TILE / 2;
    const y2 = to.py + TILE / 2;
    if (x1 === x2 && y1 === y2) continue;
    const ang = Math.atan2(y2 - y1, x2 - x1);
    // Stop short of both sprites so the arrow points at the ghost tile.
    const sx = x1 + Math.cos(ang) * 20;
    const sy = y1 + Math.sin(ang) * 20;
    const ex = x2 - Math.cos(ang) * 24;
    const ey = y2 - Math.sin(ang) * 24;
    ctx.strokeStyle = 'rgba(76,29,149,0.85)';
    ctx.lineWidth = 5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.strokeStyle = '#d8b4fe';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#d8b4fe';
    ctx.strokeStyle = 'rgba(76,29,149,0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x2 - Math.cos(ang) * 14, y2 - Math.sin(ang) * 14);
    ctx.lineTo(ex + Math.cos(ang + 2.5) * 11, ey + Math.sin(ang + 2.5) * 11);
    ctx.lineTo(ex + Math.cos(ang - 2.5) * 11, ey + Math.sin(ang - 2.5) * 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Living soldiers.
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
  }

  // Ghosts over the living: halo ring at the feet, then the violet
  // soldier offset right so the unit underneath still shows.
  for (const unit of ghosts) {
    const { px, py } = tileRect(unit.lastAttack.x, unit.lastAttack.y);
    const gx = px + TILE / 2 + 11;
    const gy = py + TILE - 10;
    ctx.fillStyle = 'rgba(167,139,250,0.38)';
    ctx.beginPath();
    ctx.ellipse(gx, gy - 1, 24, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c4b5fd';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.ellipse(gx, gy - 1, 23, 9.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    drawSprite(ctx, unit, gx, gy, 0.92, true);
  }

  // HP bars last among the figures, so no ghost boot covers the numbers.
  for (const unit of sorted) {
    if (unit.hp <= 0) continue;
    const { px, py } = tileRect(unit.x, unit.y);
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
    ctx.fillText(`${unit.hp}/${unit.maxHp}`, px + TILE / 2, by + 4.5);
  }

  // ECHO labels on the very top layer: dark violet pill, never buried.
  for (const unit of ghosts) {
    const { px, py } = tileRect(unit.lastAttack.x, unit.lastAttack.y);
    const cx = px + TILE / 2;
    ctx.fillStyle = 'rgba(46,16,101,0.94)';
    ctx.strokeStyle = '#c4b5fd';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - 24, py + 1, 48, 16, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f3e8ff';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ECHO', cx, py + 9.5);
  }
  ctx.lineWidth = 1;
  void view;
}
