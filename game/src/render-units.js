// render-units.js — class-distinct unit silhouettes drawn with canvas paths, HP bars, Echo ghosts.
import { TILE, TEAM_COLORS, tileCenterX, tileCenterY } from './config.js';
import { classOf } from './unit-classes.js';

function body(ctx, cx, cy, colors, scale, ghost) {
  const s = scale || 1;
  ctx.fillStyle = colors.dark;
  ctx.beginPath(); // cloak
  ctx.moveTo(cx - 11 * s, cy + 16 * s); ctx.lineTo(cx - 7 * s, cy - 4 * s);
  ctx.lineTo(cx + 7 * s, cy - 4 * s); ctx.lineTo(cx + 11 * s, cy + 16 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = colors.main;
  ctx.beginPath(); ctx.arc(cx, cy + 2 * s, 9 * s, 0, Math.PI * 2); ctx.fill(); // torso
  ctx.fillStyle = ghost ? '#c9f4ff' : '#f0c8a0';
  ctx.beginPath(); ctx.arc(cx, cy - 10 * s, 6.5 * s, 0, Math.PI * 2); ctx.fill(); // head
  ctx.fillStyle = colors.trim;
  ctx.fillRect(cx - 7 * s, cy + 6 * s, 14 * s, 3 * s); // belt/sash
}

const GLYPH_DRAW = {
  sword(ctx, cx, cy, c) { // blade: raised sword + shield
    ctx.strokeStyle = '#e8ecf4'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx + 8, cy - 2); ctx.lineTo(cx + 17, cy - 18); ctx.stroke();
    ctx.strokeStyle = '#8a6a2e'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx + 12, cy - 6); ctx.lineTo(cx + 6, cy - 11); ctx.stroke();
    ctx.fillStyle = c.main; ctx.strokeStyle = c.trim; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx - 16, cy - 6); ctx.lineTo(cx - 7, cy - 6); ctx.lineTo(cx - 7, cy + 4);
    ctx.lineTo(cx - 11.5, cy + 11); ctx.lineTo(cx - 16, cy + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c.trim; ctx.fillRect(cx - 6, cy - 17, 12, 4); // helm band
  },
  spear(ctx, cx, cy, c) { // spear: tall pike + big shield
    ctx.strokeStyle = '#a87c4a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx + 12, cy + 14); ctx.lineTo(cx + 12, cy - 24); ctx.stroke();
    ctx.fillStyle = '#e8ecf4';
    ctx.beginPath(); ctx.moveTo(cx + 12, cy - 30); ctx.lineTo(cx + 8, cy - 20); ctx.lineTo(cx + 16, cy - 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c.dark; ctx.strokeStyle = c.trim; ctx.lineWidth = 1.5;
    ctx.fillRect(cx - 17, cy - 8, 11, 22); ctx.strokeRect(cx - 17, cy - 8, 11, 22);
    ctx.fillStyle = c.trim; ctx.beginPath(); ctx.arc(cx, cy - 14, 5, Math.PI, 0); ctx.fill();
  },
  bow(ctx, cx, cy, c) { // archer: curved bow + quiver
    ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx + 11, cy - 4, 15, -1.2, 1.2); ctx.stroke();
    ctx.strokeStyle = '#e8e2cc'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(cx + 16, cy - 18); ctx.lineTo(cx + 16, cy + 10); ctx.stroke();
    ctx.strokeStyle = '#d8cfae'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx + 2, cy - 4); ctx.lineTo(cx + 20, cy - 4); ctx.stroke();
    ctx.fillStyle = c.dark; ctx.save(); ctx.translate(cx - 10, cy - 2); ctx.rotate(0.5); ctx.fillRect(-3, -12, 6, 18); ctx.restore();
    ctx.fillStyle = c.trim; ctx.beginPath(); ctx.moveTo(cx - 7, cy - 14); ctx.lineTo(cx + 7, cy - 14); ctx.lineTo(cx, cy - 21); ctx.closePath(); ctx.fill();
  },
  tome(ctx, cx, cy, c) { // mage: pointed hat + open tome + spark
    ctx.fillStyle = '#4a3a8a';
    ctx.beginPath(); ctx.moveTo(cx - 10, cy - 13); ctx.lineTo(cx + 10, cy - 13); ctx.lineTo(cx + 2, cy - 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f3ead2'; ctx.fillRect(cx + 5, cy - 2, 13, 10);
    ctx.strokeStyle = '#8a6a2e'; ctx.lineWidth = 1.5; ctx.strokeRect(cx + 5, cy - 2, 13, 10);
    ctx.beginPath(); ctx.moveTo(cx + 11.5, cy - 2); ctx.lineTo(cx + 11.5, cy + 8); ctx.stroke();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath(); ctx.arc(cx - 13, cy - 12, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe2a8'; ctx.beginPath(); ctx.arc(cx - 13, cy - 12, 2, 0, Math.PI * 2); ctx.fill();
  },
  staff(ctx, cx, cy, c) { // cleric: tall staff with dawn orb + white hood
    ctx.strokeStyle = '#c9b48a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx + 12, cy + 15); ctx.lineTo(cx + 12, cy - 20); ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(cx + 12, cy - 24, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e8c15a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx + 12, cy - 24, 8.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#f3ead2';
    ctx.beginPath(); ctx.arc(cx, cy - 10, 8, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.fillStyle = '#e8c15a'; ctx.fillRect(cx - 2, cy - 2, 4, 11); ctx.fillRect(cx - 5, cy + 1, 10, 3.5);
  },
  horse(ctx, cx, cy, c) { // rider: horse silhouette + lance
    ctx.fillStyle = '#6b4a30';
    ctx.beginPath(); ctx.ellipse(cx, cy + 9, 17, 8, 0, 0, Math.PI * 2); ctx.fill(); // barrel
    ctx.beginPath(); ctx.moveTo(cx + 12, cy + 6); ctx.lineTo(cx + 21, cy - 6); ctx.lineTo(cx + 25, cy - 3);
    ctx.lineTo(cx + 18, cy + 8); ctx.closePath(); ctx.fill(); // neck+head
    ctx.strokeStyle = '#54382a'; ctx.lineWidth = 3.5;
    for (const lx of [-12, -5, 8, 14]) { ctx.beginPath(); ctx.moveTo(cx + lx, cy + 14); ctx.lineTo(cx + lx, cy + 21); ctx.stroke(); }
    ctx.strokeStyle = '#3d2a1c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - 16, cy + 5); ctx.quadraticCurveTo(cx - 22, cy + 12, cx - 19, cy + 19); ctx.stroke(); // tail
    ctx.fillStyle = c.main; ctx.fillRect(cx - 8, cy - 1, 15, 7); // saddle cloth
    ctx.strokeStyle = '#d8cfae'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx + 4, cy - 8); ctx.lineTo(cx + 24, cy - 20); ctx.stroke(); // lance
  },
  hood(ctx, cx, cy, c) { // rogue: deep hood + twin daggers
    ctx.fillStyle = '#2e3a34';
    ctx.beginPath(); ctx.moveTo(cx - 10, cy + 6); ctx.quadraticCurveTo(cx - 11, cy - 18, cx, cy - 19);
    ctx.quadraticCurveTo(cx + 11, cy - 18, cx + 10, cy + 6); ctx.lineTo(cx + 6, cy - 6); ctx.lineTo(cx - 6, cy - 6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0e1410'; ctx.beginPath(); ctx.arc(cx, cy - 9, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#bfffe0';
    ctx.fillRect(cx - 3.5, cy - 10, 2, 2); ctx.fillRect(cx + 1.5, cy - 10, 2, 2);
    ctx.strokeStyle = '#e8ecf4'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx - 10, cy + 4); ctx.lineTo(cx - 17, cy + 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 10, cy + 4); ctx.lineTo(cx + 17, cy + 12); ctx.stroke();
  },
  golem(ctx, cx, cy, c) { // golem: bulky stone frame, glowing core
    ctx.fillStyle = '#6e6a63';
    ctx.fillRect(cx - 14, cy - 8, 28, 24);
    ctx.fillStyle = '#5a564f'; ctx.fillRect(cx - 20, cy - 6, 8, 18); ctx.fillRect(cx + 12, cy - 6, 8, 18);
    ctx.fillStyle = '#7d786f'; ctx.fillRect(cx - 8, cy - 19, 16, 12);
    ctx.fillStyle = '#7fe7ff'; ctx.fillRect(cx - 5, cy - 14, 3.5, 3.5); ctx.fillRect(cx + 1.5, cy - 14, 3.5, 3.5);
    ctx.beginPath(); ctx.arc(cx, cy + 3, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#45423d'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx - 14, cy + 2); ctx.lineTo(cx - 4, cy + 8); ctx.lineTo(cx + 6, cy + 1); ctx.stroke();
    ctx.fillStyle = c.trim; ctx.fillRect(cx - 14, cy - 11, 28, 3.5);
  },
  axe(ctx, cx, cy, c) { // brute: horned helm + big axe
    ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - 6, cy - 14); ctx.quadraticCurveTo(cx - 15, cy - 18, cx - 15, cy - 24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 6, cy - 14); ctx.quadraticCurveTo(cx + 15, cy - 18, cx + 15, cy - 24); ctx.stroke();
    ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx + 10, cy + 10); ctx.lineTo(cx + 18, cy - 14); ctx.stroke();
    ctx.fillStyle = '#c8ccd4';
    ctx.beginPath(); ctx.moveTo(cx + 18, cy - 16); ctx.quadraticCurveTo(cx + 28, cy - 10, cx + 24, cy + 1);
    ctx.lineTo(cx + 16, cy - 4); ctx.closePath(); ctx.fill();
  },
  hex(ctx, cx, cy, c) { // hexer: crooked hat + green hex orb
    ctx.fillStyle = '#2e4034';
    ctx.beginPath(); ctx.moveTo(cx - 11, cy - 13); ctx.lineTo(cx + 11, cy - 13); ctx.lineTo(cx - 3, cy - 27);
    ctx.lineTo(cx + 4, cy - 29); ctx.lineTo(cx + 3, cy - 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9fe870'; ctx.beginPath(); ctx.arc(cx + 14, cy - 8, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a9a3a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx + 14, cy - 8, 8, 0.4, 2.6); ctx.stroke();
    ctx.fillStyle = '#9fe870'; ctx.fillRect(cx - 4, cy + 2, 8, 3);
  },
  wraith(ctx, cx, cy, c) { // wraith: tattered floating shroud, no legs
    ctx.fillStyle = 'rgba(120,130,190,0.92)';
    ctx.beginPath(); ctx.moveTo(cx - 10, cy + 16);
    ctx.lineTo(cx - 6, cy + 9); ctx.lineTo(cx - 2, cy + 16); ctx.lineTo(cx + 2, cy + 9);
    ctx.lineTo(cx + 6, cy + 16); ctx.lineTo(cx + 10, cy + 9); ctx.lineTo(cx + 8, cy - 8);
    ctx.quadraticCurveTo(cx, cy - 20, cx - 8, cy - 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#141428'; ctx.beginPath(); ctx.arc(cx, cy - 9, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#aee6ff'; ctx.fillRect(cx - 4, cy - 10, 2.5, 3); ctx.fillRect(cx + 1.5, cy - 10, 2.5, 3);
    ctx.strokeStyle = 'rgba(160,200,255,0.8)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx - 8, cy + 2); ctx.quadraticCurveTo(cx - 17, cy + 6, cx - 18, cy + 13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 8, cy + 2); ctx.quadraticCurveTo(cx + 17, cy + 6, cx + 18, cy + 13); ctx.stroke();
  },
  crown(ctx, cx, cy, c) { // warlord: spiked crown + greatsword + cape
    ctx.fillStyle = '#5a1620';
    ctx.beginPath(); ctx.moveTo(cx - 12, cy - 6); ctx.lineTo(cx - 18, cy + 18); ctx.lineTo(cx - 4, cy + 18); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 12, cy - 6); ctx.lineTo(cx + 18, cy + 18); ctx.lineTo(cx + 4, cy + 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8c15a';
    ctx.beginPath(); ctx.moveTo(cx - 8, cy - 14); ctx.lineTo(cx - 8, cy - 23); ctx.lineTo(cx - 3, cy - 17);
    ctx.lineTo(cx, cy - 25); ctx.lineTo(cx + 3, cy - 17); ctx.lineTo(cx + 8, cy - 23); ctx.lineTo(cx + 8, cy - 14);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e8ecf4'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx + 11, cy + 8); ctx.lineTo(cx + 19, cy - 16); ctx.stroke();
    ctx.strokeStyle = '#e8c15a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx + 8, cy - 2); ctx.lineTo(cx + 17, cy - 7); ctx.stroke();
  },
};

export function drawUnitFigure(ctx, classKey, team, cx, cy, opts) {
  const o = opts || {};
  const colors = o.ghost
    ? { main: 'rgba(110,220,255,0.55)', dark: 'rgba(60,150,210,0.45)', trim: '#c9f4ff' }
    : TEAM_COLORS[team];
  const glyph = classOf({ classKey }).glyph;
  ctx.save();
  if (o.ghost) ctx.globalAlpha = 0.75;
  if (o.acted) ctx.globalAlpha = 0.55;
  // ground shadow / team ring
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 19, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = o.ghost ? 'rgba(127,231,255,0.95)' : (team === 'player' ? '#7db8ff' : '#ff9a8a');
  ctx.lineWidth = o.ghost ? 2 : 2.5;
  if (o.ghost) ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.ellipse(cx, cy + 19, 17, 6, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  if (glyph !== 'golem' && glyph !== 'wraith') body(ctx, cx, cy, colors, glyph === 'horse' ? 0.85 : 1, o.ghost);
  if (glyph === 'horse') { /* rider body sits higher */ }
  const draw = GLYPH_DRAW[glyph];
  if (draw) draw(ctx, cx, cy, colors);
  if (o.flash > 0) {
    ctx.globalAlpha = o.flash * 0.75; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx, cy - 2, 19, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function drawHpBar(ctx, unit, cx, cy) {
  const w = 44, h = 8, x = cx - w / 2, y = cy + 24;
  ctx.fillStyle = 'rgba(10,10,18,0.85)'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  const frac = Math.max(0, unit.hp / unit.maxHp);
  ctx.fillStyle = frac > 0.5 ? '#69d66b' : frac > 0.25 ? '#e8c15a' : '#ff5e4a';
  ctx.fillRect(x, y, w * frac, h);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 10px Verdana, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 3;
  const label = unit.hp + '/' + unit.maxHp;
  ctx.strokeText(label, cx, y + h / 2 + 0.5); ctx.fillText(label, cx, y + h / 2 + 0.5);
}

export function drawEchoGhost(ctx, echo, time) {
  const cx = tileCenterX(echo.x), cy = tileCenterY(echo.y) - 4 + Math.sin(time * 2.4 + echo.x) * 2.5;
  const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26);
  glow.addColorStop(0, 'rgba(127,231,255,0.4)'); glow.addColorStop(1, 'rgba(127,231,255,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.fill();
  drawUnitFigure(ctx, echo.classKey, 'player', cx, cy, { ghost: true });
  ctx.fillStyle = '#bff2ff'; ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = 'rgba(8,30,50,0.9)'; ctx.lineWidth = 3;
  ctx.strokeText('ECHO', cx, cy - 30); ctx.fillText('ECHO', cx, cy - 30);
}

export function drawBoardUnit(ctx, unit) {
  const cx = tileCenterX(unit.drawX), cy = tileCenterY(unit.drawY) - 3;
  drawUnitFigure(ctx, unit.classKey, unit.team, cx, cy, { acted: unit.acted && unit.team === 'player', flash: unit.flash });
  drawHpBar(ctx, unit, cx, cy);
  if (classOf(unit).boss) {
    ctx.fillStyle = '#ffd24a'; ctx.font = 'bold 11px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 3;
    ctx.strokeText('BOSS', cx, cy - 34); ctx.fillText('BOSS', cx, cy - 34);
  }
}
export { TILE };
