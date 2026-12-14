// Unit rendering: discs, class glyphs, health bars, echo ghosts.
import { TILE, PLAYER_BLUE, ENEMY_RED, INK, PAPER } from './config.js';
import { classById } from './unit-classes.js';
import { tileRect } from './render-board.js';

export function drawUnits(ctx, state, view) {
  // Ghosts first, under the living: translucent copies at the tile their
  // last attack will repeat on, so the promise is visible all round.
  for (const unit of state.units) {
    if (unit.hp <= 0 || !unit.lastAttack) continue;
    const { px, py } = tileRect(unit.lastAttack.x, unit.lastAttack.y);
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = unit.side === 'player' ? '#a8c8ff' : '#ffb0a8';
    ctx.beginPath();
    ctx.arc(px + TILE / 2, py + TILE / 2, TILE * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  for (const unit of state.units) {
    if (unit.hp <= 0) continue;
    const { px, py } = tileRect(unit.x, unit.y);
    const cx = px + TILE / 2, cy = py + TILE / 2 - 3;
    const done = unit.side === 'player' && unit.acted;

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(cx, py + TILE - 9, TILE * 0.32, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = done ? '#7a7f8a' : (unit.side === 'player' ? PLAYER_BLUE : ENEMY_RED);
    ctx.strokeStyle = view.selected === unit ? '#ffe9a8' : INK;
    ctx.lineWidth = view.selected === unit ? 4 : 2;
    ctx.beginPath();
    ctx.arc(cx, cy, TILE * (unit.boss ? 0.42 : 0.36), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 1;

    ctx.fillStyle = PAPER;
    ctx.font = `${unit.boss ? 30 : 24}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(classById(unit.classId).glyph, cx, cy + 1);

    // Health bar: wide and high-contrast, readable in a thumbnail.
    const bw = TILE - 10, bx = px + 5, by = py + TILE - 13;
    ctx.fillStyle = 'rgba(10,8,6,0.75)';
    ctx.fillRect(bx - 1, by - 1, bw + 2, 9);
    ctx.fillStyle = unit.hp / unit.maxHp > 0.35 ? '#7dd87d' : '#e05545';
    ctx.fillRect(bx, by, bw * (unit.hp / unit.maxHp), 7);
    ctx.fillStyle = PAPER;
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(`${unit.hp}`, cx, by + 4);
  }
}
