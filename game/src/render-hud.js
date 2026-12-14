// HUD: title strip, objective, selected-unit card, damage forecast, log.
import { VIEW_W, VIEW_H, PAPER, INK, TOTAL_VARIANTS } from './config.js';
import { classById } from './unit-classes.js';
import { terrainAt } from './terrain.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(18,14,10,0.82)';
  ctx.strokeStyle = 'rgba(244,234,210,0.5)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
}

export function drawHud(ctx, state, view) {
  const meta = state.meta;
  panel(ctx, 24, 14, VIEW_W - 48, 64);
  ctx.fillStyle = PAPER;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText(`ECHOES OF THE FALLEN MARCH`, 44, 38);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = '#d8c9a3';
  ctx.fillText(
    `Chapter ${meta.chapter + 1} · ${meta.biome.name} · Mission ${meta.index + 1}/96 · ` +
    `${meta.name} · Objective: ${meta.objective} · Round ${state.round}`,
    44, 63);
  ctx.textAlign = 'right';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(`${TOTAL_VARIANTS} mission variants`, VIEW_W - 44, 38);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#d8c9a3';
  ctx.fillText('every soldier fights twice', VIEW_W - 44, 63);

  // Right rail: selected unit or forecast.
  const rx = VIEW_W - 372, ry = 92;
  panel(ctx, rx, ry, 336, 250);
  ctx.textAlign = 'left';
  const sel = view.selected;
  if (sel) {
    const c = classById(sel.classId);
    ctx.fillStyle = PAPER;
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText(`${sel.name}`, rx + 20, ry + 34);
    ctx.font = '17px sans-serif';
    ctx.fillStyle = '#d8c9a3';
    const lines = [
      `${c.name} · Level ${sel.level} · ${sel.side === 'player' ? 'Your banner' : 'Enemy'}`,
      `HP ${sel.hp}/${sel.maxHp}   ATK ${sel.atk}   DEF ${sel.def}`,
      `Move ${sel.move}   Range ${sel.range[0]}–${sel.range[1]}   Echo ×${c.echo}`,
      `Standing on ${terrainAt(state.board, sel.x, sel.y).name}`,
      sel.lastAttack
        ? `Ghost will repeat: strike (${sel.lastAttack.x + 1},${sel.lastAttack.y + 1})`
        : 'No echo pending — attack to leave one',
    ];
    lines.forEach((line, i) => ctx.fillText(line, rx + 20, ry + 70 + i * 30));
  } else {
    ctx.fillStyle = PAPER;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('The Echo Rule', rx + 20, ry + 34);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#d8c9a3';
    [
      'Attack this round and your ghost',
      'repeats it next round, same tile.',
      'Blue = can move · Red = can strike',
      'ECHO = ghost strike landing here.',
      'Click a soldier, then a tile or foe.',
      'Keys 1/2/3 difficulty · E end turn',
    ].forEach((line, i) => ctx.fillText(line, rx + 20, ry + 70 + i * 28));
  }

  if (view.forecast) {
    const f = view.forecast;
    panel(ctx, rx, ry + 264, 336, 108);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('Damage preview', rx + 20, ry + 292);
    ctx.fillStyle = PAPER;
    ctx.font = '17px sans-serif';
    ctx.fillText(`You deal ${f.damage}${f.kills ? ' — lethal' : ''}`, rx + 20, ry + 322);
    ctx.fillText(f.counter ? `Counter ${f.counter}` : 'No counter', rx + 20, ry + 348);
  }

  // Bottom log strip.
  panel(ctx, 24, VIEW_H - 92, VIEW_W - 48, 72);
  ctx.fillStyle = '#e8dcbc';
  ctx.font = '16px sans-serif';
  state.log.slice(-3).forEach((line, i) =>
    ctx.fillText(line, 44, VIEW_H - 68 + i * 24));
  ctx.fillStyle = INK;
}
