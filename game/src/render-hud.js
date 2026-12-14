// render-hud.js — top bar with turn-order strip, right info panel, damage preview, buttons.
import { VIEW_W, PANEL_X, PANEL_W, UI, FONT, SERIF } from './config.js';
import { TERRAIN } from './terrain.js';
import { classOf } from './unit-classes.js';
import { initiativeOrder, livingTeam } from './state.js';
import { drawUnitFigure } from './render-units.js';
import { unitAt } from './pathfinding.js';
import { muted } from './audio.js';

export function panelBox(ctx, x, y, w, h) {
  ctx.fillStyle = UI.panel;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = UI.panelEdge; ctx.lineWidth = 1.5; ctx.stroke();
}
export function drawButton(ctx, G, id, x, y, w, h, label, accent) {
  const hover = G.mouse.px >= x && G.mouse.px <= x + w && G.mouse.py >= y && G.mouse.py <= y + h;
  ctx.fillStyle = accent ? (hover ? '#a87c2e' : '#8a6524') : (hover ? '#39406b' : '#2a2f52');
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = accent ? '#e8c15a' : '#5a619b'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 16px ' + FONT;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  G.buttons.push({ id, x, y, w, h });
}
function text(ctx, str, x, y, size, color, bold, align) {
  ctx.fillStyle = color || UI.ink;
  ctx.font = (bold ? 'bold ' : '') + size + 'px ' + FONT;
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function drawTopBar(ctx, G) {
  const b = G.battle;
  ctx.fillStyle = 'rgba(16,18,34,0.96)'; ctx.fillRect(0, 0, VIEW_W, 70);
  ctx.strokeStyle = UI.panelEdge; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, 70); ctx.lineTo(VIEW_W, 70); ctx.stroke();
  ctx.fillStyle = UI.gold; ctx.font = 'bold 21px ' + SERIF; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('ECHOES OF THE FALLEN MARCH', 16, 22);
  text(ctx, b.meta.chapterTitle + '  ·  ' + b.meta.name + '  (' + (b.meta.index + 1) + '/96)', 16, 48, 14, UI.dim);
  // round + objective
  const phaseLabel = b.phase === 'player' ? 'YOUR PHASE' : b.phase === 'enemy' ? 'ENEMY PHASE' : b.phase === 'echo' ? 'ECHO PHASE' : 'BATTLE OVER';
  const phaseColor = b.phase === 'player' ? UI.green : b.phase === 'enemy' ? UI.red : UI.cyan;
  panelBox(ctx, 470, 8, 250, 54);
  text(ctx, 'ROUND ' + b.round, 486, 24, 17, UI.ink, true);
  text(ctx, phaseLabel, 704, 24, 15, phaseColor, true, 'right');
  text(ctx, 'Objective: ' + b.objectiveText, 486, 47, 13.5, UI.dim);
  // turn order strip: initiative by speed, current phase side lit
  text(ctx, 'TURN ORDER', 736, 16, 11, UI.faint, true);
  const order = initiativeOrder(b).slice(0, 13);
  order.forEach((u, i) => {
    const cx = 758 + i * 40, cy = 44;
    const active = (b.phase === 'player' && u.team === 'player' && !u.acted) || (b.phase === 'enemy' && u.team === 'enemy');
    ctx.fillStyle = active ? 'rgba(232,193,90,0.28)' : 'rgba(255,255,255,0.06)';
    ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = b.selected && b.selected.id === u.id ? '#ffd24a' : (u.team === 'player' ? '#5ea8ff' : '#ff6b5e');
    ctx.lineWidth = b.selected && b.selected.id === u.id ? 3 : 1.8;
    ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.stroke();
    ctx.save(); ctx.translate(cx, cy + 6); ctx.scale(0.52, 0.52);
    drawUnitFigure(ctx, u.classKey, u.team, 0, 0, { acted: u.acted && u.team === 'player' });
    ctx.restore();
  });
}

function drawUnitCard(ctx, G, unit, x, y, w) {
  const cls = classOf(unit);
  panelBox(ctx, x, y, w, 118);
  ctx.save(); ctx.translate(x + 42, y + 52); ctx.scale(1.15, 1.15);
  drawUnitFigure(ctx, unit.classKey, unit.team, 0, 0, {});
  ctx.restore();
  text(ctx, unit.name, x + 84, y + 22, 19, UI.ink, true);
  text(ctx, cls.name + ' · Lv ' + unit.level + ' · ' + cls.weapon, x + 84, y + 44, 13.5, UI.dim);
  // HP bar
  const bw = w - 100;
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x + 84, y + 56, bw, 13);
  const frac = Math.max(0, unit.hp / unit.maxHp);
  ctx.fillStyle = frac > 0.5 ? '#69d66b' : frac > 0.25 ? '#e8c15a' : '#ff5e4a';
  ctx.fillRect(x + 84, y + 56, bw * frac, 13);
  text(ctx, 'HP ' + unit.hp + ' / ' + unit.maxHp, x + 88, y + 63, 12, '#fff', true);
  const rangeText = cls.rangeMin === cls.rangeMax ? cls.rangeMax : cls.rangeMin + '-' + cls.rangeMax;
  text(ctx, 'ATK ' + unit.atk + '   DEF ' + unit.def + '   SPD ' + unit.spd + '   MOVE ' + cls.move + '   RNG ' + rangeText,
    x + 84, y + 86, 14, UI.ink, true);
  const tags = [];
  if (cls.healer) tags.push('Heals ' + cls.healPower);
  if (cls.flyer) tags.push('Flyer');
  if (cls.mounted) tags.push('Mounted');
  if (cls.magic) tags.push('Magic (half DEF)');
  if (cls.boss) tags.push('BOSS');
  if (unit.acted && unit.team === 'player') tags.push('Acted');
  text(ctx, tags.join(' · ') || (unit.team === 'player' ? 'Ready to act' : 'Enemy'), x + 84, y + 105, 13, UI.cyan);
}

function drawPreview(ctx, G, x, y, w) {
  const b = G.battle, p = b.preview, f = p.forecast;
  panelBox(ctx, x, y, w, 168);
  ctx.strokeStyle = UI.gold; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, 168, 10); ctx.stroke();
  text(ctx, 'DAMAGE PREVIEW', x + 16, y + 20, 15, UI.gold, true);
  text(ctx, p.attacker.name + '  →  ' + p.defender.name, x + 16, y + 44, 16.5, UI.ink, true);
  const lines = [
    'Damage  ' + f.dmg + (f.doubles ? '  x2 (faster!)' : '') + (f.lethal ? '   LETHAL' : ''),
    'Hit  ' + f.hit + '%      Crit  ' + f.crit + '%',
    f.counter ? 'Counter  ' + f.counter.dmg + ' dmg at ' + f.counter.hit + '% hit' : 'Counter  — none (out of range)',
    'Enemy HP after: ' + Math.max(0, p.defender.hp - f.dmg * (f.doubles ? 2 : 1)) + ' / ' + p.defender.maxHp,
  ];
  lines.forEach((ln, i) => text(ctx, ln, x + 16, y + 66 + i * 19, 15, i === 0 && f.lethal ? UI.red : UI.ink, i === 0));
  drawButton(ctx, G, 'confirm-attack', x + 16, y + 131, 190, 31, '⚔  ATTACK', true);
  drawButton(ctx, G, 'cancel', x + 218, y + 131, 120, 31, 'Back', false);
}

export function drawSidePanel(ctx, G) {
  const b = G.battle;
  const x = PANEL_X, w = PANEL_W - 16;
  let y = 78;
  const focus = b.preview ? b.preview.defender : (b.selected || b.inspect);
  if (focus) { drawUnitCard(ctx, G, focus, x, y, w); y += 128; }
  else {
    panelBox(ctx, x, y, w, 118);
    text(ctx, 'Select a blue unit to move.', x + 16, y + 30, 16, UI.ink, true);
    text(ctx, 'Blue tiles = movement range.', x + 16, y + 56, 14, UI.dim);
    text(ctx, 'Red tiles = attack range / targets.', x + 16, y + 78, 14, UI.dim);
    text(ctx, 'Tab cycles units · E ends turn.', x + 16, y + 100, 14, UI.dim);
    y += 128;
  }
  if (b.preview) { drawPreview(ctx, G, x, y, w); y += 178; }
  else if (b.mode === 'act' && b.selected && b.phase === 'player') {
    panelBox(ctx, x, y, w, 74);
    text(ctx, b.selected.name + ' has moved.', x + 16, y + 22, 15.5, UI.ink, true);
    text(ctx, 'Click a red enemy to attack, or Wait.', x + 16, y + 44, 13.5, UI.dim);
    drawButton(ctx, G, 'wait', x + w - 130, y + 14, 114, 44, 'Wait', true);
    y += 84;
  }
  // terrain info for hovered/cursor tile
  const cur = G.mouse.x >= 0 ? G.mouse : G.cursor;
  if (cur.x >= 0 && cur.x < 16 && cur.y >= 0 && cur.y < 11) {
    const key = b.map[cur.y][cur.x], terr = TERRAIN[key];
    const occ = unitAt(b.units, cur.x, cur.y);
    panelBox(ctx, x, y, w, 64);
    text(ctx, 'Terrain: ' + terr.name, x + 16, y + 20, 15.5, UI.ink, true);
    text(ctx, terr.blurb, x + 16, y + 42, 13.5, UI.dim);
    if (occ) text(ctx, occ.name + ' stands here', x + w - 16, y + 20, 13, occ.team === 'player' ? UI.blue : UI.red, true, 'right');
    y += 74;
  }
  // battle log
  panelBox(ctx, x, y, w, 100);
  text(ctx, 'BATTLE LOG', x + 16, y + 16, 11.5, UI.faint, true);
  b.log.slice(-4).forEach((ln, i) => {
    ctx.font = '13px ' + FONT; ctx.fillStyle = i === b.log.slice(-4).length - 1 ? UI.ink : UI.dim;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    let s = ln;
    while (ctx.measureText(s).width > w - 28 && s.length > 4) s = s.slice(0, -2);
    ctx.fillText(s, x + 16, y + 36 + i * 18);
  });
  y += 110;
  // forces + buttons
  const players = livingTeam(b, 'player').length, enemies = livingTeam(b, 'enemy').length;
  text(ctx, 'Your force: ' + players + '    Enemy force: ' + enemies + '    Echoes waiting: ' + b.echoes.length, x + 4, y + 4, 14, UI.dim, true);
  y += 18;
  if (b.phase === 'player' && !b.result) drawButton(ctx, G, 'end-turn', x, y, 200, 42, 'END TURN  (E)', true);
  drawButton(ctx, G, 'help', x + 212, y, 96, 42, 'Help', false);
  drawButton(ctx, G, 'mute', x + 320, y, 96, 42, muted ? 'Unmute' : 'Mute', false);
}

export function drawBottomBar(ctx, G) {
  ctx.fillStyle = 'rgba(16,18,34,0.96)'; ctx.fillRect(0, 636, VIEW_W, 84);
  ctx.strokeStyle = UI.panelEdge;
  ctx.beginPath(); ctx.moveTo(0, 636); ctx.lineTo(VIEW_W, 636); ctx.stroke();
  ctx.fillStyle = UI.cyan; ctx.font = 'bold 16.5px ' + FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('ECHO RULE: acting leaves a ghost on the tile you acted from — next round it repeats your attack at half damage. Enemies dispel it by ending a move on it.', 16, 658);
  ctx.fillStyle = UI.dim; ctx.font = '14px ' + FONT;
  ctx.fillText('Mouse: click unit → blue tile → red enemy.   Keys: Arrows/WASD cursor · Enter confirm · Esc cancel/undo · Tab next unit · E end turn · H help · M mute', 16, 686);
  ctx.fillStyle = UI.faint;
  ctx.fillText('96 missions x 3 difficulties = 288 variants · 12 chapters · 12 classes · 9 terrains', 16, 708);
}
