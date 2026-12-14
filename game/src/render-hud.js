// HUD v6: title strip, a right rail that is always full (unit card with
// portrait sprite, damage forecast, battle log), force counts under the
// board, and the Echo Rule spelled out in a banner every frame.
// v6 fix: unit-card lines auto-shrink to fit the panel — the stat line
// ("ATK .. DEF .. MOVE .. RNG ..") used to run past the right edge.
import { VIEW_W, VIEW_H, PAPER, TOTAL_VARIANTS } from './config.js';
import { classById } from './unit-classes.js';
import { terrainAt } from './terrain.js';
import { drawSprite } from './render-units.js';
import { forecast } from './combat.js';

function panel(ctx, x, y, w, h, accent) {
  ctx.fillStyle = 'rgba(16,13,18,0.88)';
  ctx.strokeStyle = accent || 'rgba(244,234,210,0.45)';
  ctx.lineWidth = accent ? 2 : 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 1;
}

// Draw one line at (x, y), shrinking the font until it fits maxWidth.
// Keeps long stat lines inside their panel for every class and level.
function fitLine(ctx, text, x, y, maxWidth, size, weight = '') {
  let s = size;
  ctx.font = `${weight}${s}px sans-serif`;
  while (s > 11 && ctx.measureText(text).width > maxWidth) {
    s -= 0.5;
    ctx.font = `${weight}${s}px sans-serif`;
  }
  ctx.fillText(text, x, y);
}

export function drawHud(ctx, state, view) {
  const meta = state.meta;
  ctx.textBaseline = 'middle';

  // Title strip.
  panel(ctx, 24, 12, VIEW_W - 48, 66);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('ECHOES OF THE FALLEN MARCH', 42, 34);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#d8c9a3';
  ctx.fillText(
    `Ch.${meta.chapter + 1} ${meta.biome.name} · Mission ${meta.index + 1}/96 · ` +
    `${meta.name} · Objective: ${meta.objective}`,
    42, 60);
  // Round pill in the middle.
  ctx.fillStyle = 'rgba(64,170,255,0.18)';
  ctx.strokeStyle = '#7fd4c1';
  ctx.beginPath();
  ctx.roundRect(660, 20, 210, 50, 10);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PAPER;
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(`ROUND ${state.round}`, 765, 38);
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#8fe3a8';
  ctx.fillText('YOUR PHASE', 765, 58);
  ctx.textAlign = 'right';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(`${TOTAL_VARIANTS} mission variants`, VIEW_W - 42, 34);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = '#d8c9a3';
  ctx.fillText('every soldier fights twice', VIEW_W - 42, 59);

  const rx = VIEW_W - 372;
  const rw = 336;
  const sel = view.selected;

  // Unit card with portrait sprite.
  panel(ctx, rx, 92, rw, 168);
  ctx.textAlign = 'left';
  if (sel) {
    const c = classById(sel.classId);
    // Text column runs from rx+96 to the panel edge; leave a 16px margin.
    const textW = rw - 96 - 16;
    drawSprite(ctx, sel, rx + 46, 92 + 128, 1.9);
    ctx.fillStyle = PAPER;
    ctx.font = 'bold 25px Georgia, serif';
    ctx.fillText(sel.name, rx + 96, 120);
    ctx.fillStyle = '#d8c9a3';
    fitLine(ctx,
      `${c.name} · Lv ${sel.level} · ${sel.side === 'player' ? 'Your banner' : 'Enemy'}`,
      rx + 96, 146, textW, 16);
    // HP bar with numbers.
    const bw = 210;
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(rx + 96, 160, bw, 17);
    ctx.fillStyle = sel.hp / sel.maxHp > 0.35 ? '#7dd87d' : '#e05545';
    ctx.fillRect(rx + 97, 161, (bw - 2) * Math.max(0, sel.hp / sel.maxHp), 15);
    ctx.fillStyle = '#14100c';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`HP ${sel.hp} / ${sel.maxHp}`, rx + 104, 169);
    ctx.fillStyle = PAPER;
    fitLine(ctx,
      `ATK ${sel.atk}  DEF ${sel.def}  MOVE ${sel.move}  RNG ${sel.range[0]}–${sel.range[1]}`,
      rx + 96, 198, textW, 16, 'bold ');
    ctx.fillStyle = '#cdbcf5';
    fitLine(ctx,
      sel.lastAttack
        ? `Ghost repeats strike at (${sel.lastAttack.x + 1},${sel.lastAttack.y + 1})`
        : `Echo ×${c.echo} — attack to leave a ghost`,
      rx + 96, 224, textW, 15);
    ctx.fillStyle = '#d8c9a3';
    ctx.font = '15px sans-serif';
    ctx.fillText(`Terrain: ${terrainAt(state.board, sel.x, sel.y).name}`, rx + 96, 246);
  } else {
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('THE ECHO RULE', rx + 20, 122);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = PAPER;
    [
      'Attack this round and your ghost',
      'repeats it next round, same tile,',
      'at reduced power. Enemies too.',
      'Blue tiles = can move there.',
      'Red tiles = can strike there.',
      'Violet ECHO = ghost lands here.',
      'Click a soldier to begin.',
    ].forEach((line, i) => ctx.fillText(line, rx + 20, 152 + i * 15.5));
  }

  // Damage forecast, or the standing orders when nothing is targeted.
  const hoverFoe = view.hover
    ? state.units.find((u) => u.hp > 0 && u.x === view.hover.x && u.y === view.hover.y && u.side !== sel?.side)
    : null;
  const liveForecast = view.forecast || (sel && hoverFoe ? forecast(state, sel, hoverFoe) : null);
  if (liveForecast && sel) {
    const f = liveForecast;
    const foe = hoverFoe;
    panel(ctx, rx, 272, rw, 128, '#ffd94d');
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('DAMAGE PREVIEW', rx + 20, 294);
    ctx.fillStyle = PAPER;
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(foe ? `${sel.name}  →  ${foe.name}` : `${sel.name} strikes`, rx + 20, 322);
    ctx.font = '17px sans-serif';
    ctx.fillText(`Damage  ${f.damage}${f.kills ? '   —  LETHAL' : ''}`, rx + 20, 348);
    ctx.fillText(f.counter ? `Counter  ${f.counter}` : 'No counterattack', rx + 20, 374);
    if (foe) {
      ctx.fillStyle = '#d8c9a3';
      ctx.fillText(`HP after: ${Math.max(0, foe.hp - f.damage)}/${foe.maxHp}`, rx + 185, 348);
    }
  } else {
    panel(ctx, rx, 272, rw, 128);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('STANDING ORDERS', rx + 20, 294);
    ctx.fillStyle = PAPER;
    ctx.font = '16px sans-serif';
    [
      `Objective: ${meta.objective}`,
      'Plan for the ghost: the tile you',
      'strike today is struck again',
      'tomorrow. Bait enemies onto it.',
    ].forEach((line, i) => ctx.fillText(line, rx + 20, 322 + i * 24));
  }

  // Battle log fills the rest of the rail.
  panel(ctx, rx, 412, rw, 188);
  ctx.fillStyle = '#d8c9a3';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('BATTLE LOG', rx + 20, 434);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#e8dcbc';
  let logY = 460;
  for (const line of state.log.slice(-4)) {
    const words = line.split(' ');
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > 38 && cur) {
        ctx.fillText(cur, rx + 20, logY);
        logY += 21;
        cur = w;
      } else cur = (cur + ' ' + w).trim();
    }
    if (cur && logY < 592) { ctx.fillText(cur, rx + 20, logY); logY += 25; }
    if (logY >= 592) break;
  }

  // Force counts + roster sprites under the board.
  const players = state.units.filter((u) => u.side === 'player' && u.hp > 0);
  const enemies = state.units.filter((u) => u.side === 'enemy' && u.hp > 0);
  const echoes = state.units.filter((u) => u.hp > 0 && u.lastAttack).length;
  ctx.textAlign = 'left';
  ctx.fillStyle = PAPER;
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(
    `Your force: ${players.length}    Enemy force: ${enemies.length}    Echoes waiting: ${echoes}`,
    36, 672);
  players.slice(0, 10).forEach((u, i) => {
    ctx.save();
    if (u.acted) ctx.globalAlpha = 0.45;
    drawSprite(ctx, u, 560 + i * 27, 686, 0.62);
    ctx.restore();
  });

  // Echo Rule banner: the mechanic, readable in any thumbnail.
  ctx.fillStyle = 'rgba(10,16,28,0.92)';
  ctx.fillRect(0, VIEW_H - 104, VIEW_W, 104);
  ctx.strokeStyle = '#7fd4c1';
  ctx.beginPath();
  ctx.moveTo(0, VIEW_H - 104);
  ctx.lineTo(VIEW_W, VIEW_H - 104);
  ctx.stroke();
  ctx.fillStyle = '#8fd8ff';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(
    'ECHO RULE: acting leaves a ghost on the tile you struck — next round it repeats your attack.',
    36, VIEW_H - 72);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#c9d4e4';
  ctx.fillText(
    'Enemies dispel a ghost by ending a move on it.   Mouse: click unit → blue tile → red enemy.   ' +
    'Keys: E end turn · C campaign · 1/2/3 difficulty · Esc cancel',
    36, VIEW_H - 42);
  ctx.fillStyle = '#8a94a6';
  ctx.fillText(
    '96 missions · 12 chapters · 3 difficulties = 288 variants · 12 classes · 9 terrains · 4 objectives',
    36, VIEW_H - 16);
}
