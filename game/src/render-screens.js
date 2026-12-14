// render-screens.js — title screen, campaign map, help overlay, victory/defeat screens.
import { VIEW_W, VIEW_H, UI, FONT, SERIF, BIOMES } from './config.js';
import { CHAPTER_TITLES, missionMeta, OBJECTIVES } from './campaign.js';
import { TERRAIN } from './terrain.js';
import { panelBox, drawButton } from './render-hud.js';
import { drawUnitFigure } from './render-units.js';

function centerText(ctx, str, x, y, size, color, bold, serif) {
  ctx.fillStyle = color || UI.ink;
  ctx.font = (bold ? 'bold ' : '') + size + 'px ' + (serif ? SERIF : FONT);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
export function drawBackdrop(ctx, G, biomeIndex) {
  const biome = BIOMES[biomeIndex || 0];
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, biome.sky); grad.addColorStop(0.55, '#14172a'); grad.addColorStop(1, '#0d0f1e');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // distant hills + drifting echo motes
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.beginPath(); ctx.moveTo(0, 560);
  for (let x = 0; x <= VIEW_W; x += 80) ctx.lineTo(x, 520 + Math.sin(x * 0.008 + 2) * 46);
  ctx.lineTo(VIEW_W, VIEW_H); ctx.lineTo(0, VIEW_H); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 40; i++) {
    const mx = (i * 173 + G.time * 14 * (1 + (i % 3))) % VIEW_W;
    const my = 90 + ((i * 97) % 520) + Math.sin(G.time + i) * 8;
    ctx.fillStyle = 'rgba(127,231,255,' + (0.12 + (i % 4) * 0.06) + ')';
    ctx.beginPath(); ctx.arc(mx, my, 2 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
}

export function drawTitleScreen(ctx, G) {
  drawBackdrop(ctx, G, 5);
  centerText(ctx, 'ECHOES OF THE', VIEW_W / 2, 118, 34, UI.dim, true, true);
  centerText(ctx, 'FALLEN MARCH', VIEW_W / 2, 182, 84, UI.gold, true, true);
  centerText(ctx, 'Every soldier fights twice. Their ghost repeats last round\u2019s attack.', VIEW_W / 2, 244, 21, UI.cyan, true);
  centerText(ctx, 'A turn-based tactics campaign: 96 missions x 3 difficulties (288 variants) · 12 chapters · 12 unit classes · 9 terrain types · 4 objective types', VIEW_W / 2, 282, 16, UI.dim);
  // hero line-up: player classes facing their echoes
  const heroes = ['blade', 'archer', 'mage', 'rider', 'cleric', 'rogue', 'spear', 'golem'];
  heroes.forEach((cls, i) => {
    const cx = 250 + i * 112, cy = 400 + Math.sin(G.time * 2 + i) * 3;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1.5, 1.5);
    drawUnitFigure(ctx, cls, 'player', 0, 0, {});
    ctx.restore();
    ctx.save(); ctx.translate(cx + 34, cy + 44); ctx.scale(1.05, 1.05);
    drawUnitFigure(ctx, cls, 'player', 0, 0, { ghost: true });
    ctx.restore();
  });
  centerText(ctx, 'the translucent ghosts are Echoes — position them where next round\u2019s strike will hurt most', VIEW_W / 2, 492, 15, UI.faint);
  const clearedCount = G.cleared.filter(Boolean).length;
  drawButton(ctx, G, 'to-campaign', VIEW_W / 2 - 170, 528, 340, 56, clearedCount ? 'CONTINUE CAMPAIGN  (' + clearedCount + '/96)' : 'BEGIN THE MARCH', true);
  drawButton(ctx, G, 'help', VIEW_W / 2 - 170, 598, 164, 44, 'How to play', false);
  drawButton(ctx, G, 'quick-battle', VIEW_W / 2 + 6, 598, 164, 44, 'Quick battle', false);
  centerText(ctx, 'Mouse + keyboard · Arrows/WASD · Enter · Esc · Tab · E end turn', VIEW_W / 2, 682, 14, UI.faint);
}

export function unlockedUpTo(G) {
  let n = 0;
  while (n < 96 && G.cleared[n]) n++;
  return Math.min(95, n);
}

export function drawCampaignScreen(ctx, G) {
  drawBackdrop(ctx, G, 0);
  centerText(ctx, 'THE FALLEN MARCH — CAMPAIGN MAP', VIEW_W / 2, 44, 32, UI.gold, true, true);
  const clearedCount = G.cleared.filter(Boolean).length;
  centerText(ctx, clearedCount + ' of 96 missions cleared · click a glowing mission to march', VIEW_W / 2, 78, 16, UI.dim);
  const frontier = unlockedUpTo(G);
  for (let ch = 0; ch < 12; ch++) {
    const y = 116 + ch * 46;
    const biome = BIOMES[ch];
    panelBox(ctx, 60, y - 21, VIEW_W - 120, 42);
    ctx.fillStyle = biome.plain; ctx.fillRect(60, y - 21, 10, 42);
    ctx.fillStyle = UI.ink; ctx.font = 'bold 16px ' + FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(CHAPTER_TITLES[ch], 86, y - 8);
    ctx.fillStyle = UI.faint; ctx.font = '13px ' + FONT;
    ctx.fillText(biome.name, 86, y + 10);
    // connecting path
    ctx.strokeStyle = 'rgba(232,193,90,0.4)'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.moveTo(430, y); ctx.lineTo(430 + 7 * 104, y); ctx.stroke(); ctx.setLineDash([]);
    for (let s = 0; s < 8; s++) {
      const idx = ch * 8 + s, cx = 430 + s * 104, meta = missionMeta(idx);
      const cleared = G.cleared[idx], isFrontier = idx === frontier && !cleared, locked = idx > frontier;
      const hover = Math.hypot(G.mouse.px - cx, G.mouse.py - y) < 30;
      ctx.fillStyle = cleared ? '#3f7a3f' : isFrontier ? '#8a6524' : locked ? '#2a2d42' : '#39406b';
      ctx.beginPath(); ctx.arc(cx, y, isFrontier ? 19 + Math.sin(G.time * 4) * 1.5 : 17, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = cleared ? '#8fe388' : isFrontier ? '#ffd24a' : locked ? '#454a6b' : '#8a92c4';
      ctx.lineWidth = hover && !locked ? 4 : 2.5; ctx.stroke();
      centerText(ctx, cleared ? '✓' : locked ? '🔒' : String(s + 1), cx, y - 3, cleared ? 16 : 14, locked ? UI.faint : '#fff', true);
      centerText(ctx, meta.objective === 'boss' ? 'BOSS' : meta.objective.toUpperCase(), cx, y + 10, 8, locked ? UI.faint : UI.gold, true);
      if (!locked) G.buttons.push({ id: 'mission-' + idx, x: cx - 30, y: y - 30, w: 60, h: 60 });
      if (hover && !locked) G._campaignTip = { cx, y, idx, name: meta.name, objective: meta.objective };
    }
  }
  if (G._campaignTip) {
    const tip = G._campaignTip;
    const tipY = tip.y < 300 ? tip.y + 40 : tip.y - 96;
    const tipX = Math.min(tip.cx - 110, VIEW_W - 300);
    panelBox(ctx, tipX, tipY, 280, 54);
    centerText(ctx, (tip.idx + 1) + '. ' + tip.name, tipX + 140, tipY + 18, 15, UI.ink, true);
    centerText(ctx, OBJECTIVES[tip.objective], tipX + 140, tipY + 40, 13, UI.cyan);
    G._campaignTip = null;
  }
  drawButton(ctx, G, 'to-title', 60, 664, 150, 42, '← Title', false);
  centerText(ctx, 'Objectives rotate: rout · seize the banner · survive · defeat the Warlord', VIEW_W / 2 + 80, 686, 14, UI.faint);
}

export function drawHelpOverlay(ctx, G) {
  ctx.fillStyle = 'rgba(8,10,20,0.82)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panelBox(ctx, 190, 46, 900, 628);
  centerText(ctx, 'HOW TO PLAY', VIEW_W / 2, 84, 30, UI.gold, true, true);
  const lines = [
    ['THE ECHO RULE (core mechanic)', UI.cyan, true],
    ['When a unit acts, it leaves an Echo ghost on the tile it acted FROM.', UI.ink, false],
    ['At the start of your next round, each Echo repeats that unit\u2019s attack at half damage, then fades.', UI.ink, false],
    ['Move far and your Echo still guards your old tile. An enemy ending its move on an Echo dispels it.', UI.ink, false],
    ['CONTROLS', UI.cyan, true],
    ['Mouse: click unit → blue tile to move → red enemy to preview → ATTACK. Click Wait to hold.', UI.ink, false],
    ['Keys: Arrows/WASD move cursor · Enter confirm · Esc cancel/undo move · Tab next unit · E end turn · H help · M mute', UI.ink, false],
    ['COMBAT', UI.cyan, true],
    ['Preview shows damage, hit %, crit % and counterattack before you commit. Faster units (SPD +4) strike twice.', UI.ink, false],
    ['Clerics heal allies (green tiles). Their Echo mends again next round. Magic ignores half of DEF.', UI.ink, false],
  ];
  lines.forEach((ln, i) => {
    ctx.fillStyle = ln[1]; ctx.font = (ln[2] ? 'bold ' : '') + '15.5px ' + FONT;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(ln[0], 240, 126 + i * 27);
  });
  centerText(ctx, 'TERRAIN', VIEW_W / 2, 126 + lines.length * 27 + 8, 16, UI.cyan, true);
  const keys = Object.keys(TERRAIN);
  keys.forEach((key, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 240 + col * 300, y = 126 + lines.length * 27 + 42 + row * 44;
    ctx.fillStyle = UI.gold; ctx.font = 'bold 14.5px ' + FONT; ctx.textAlign = 'left';
    ctx.fillText(TERRAIN[key].name, x, y);
    ctx.fillStyle = UI.dim; ctx.font = '12.5px ' + FONT;
    ctx.fillText(TERRAIN[key].blurb, x, y + 19);
  });
  drawButton(ctx, G, 'close-help', VIEW_W / 2 - 90, 612, 180, 44, 'Close (H)', true);
}

export function drawResultOverlay(ctx, G) {
  const b = G.battle, r = b.result;
  ctx.fillStyle = r.won ? 'rgba(20,34,18,0.45)' : 'rgba(40,14,14,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panelBox(ctx, VIEW_W / 2 - 300, 150, 600, 400);
  centerText(ctx, r.won ? 'VICTORY' : 'DEFEAT', VIEW_W / 2, 212, 58, r.won ? UI.gold : UI.red, true, true);
  centerText(ctx, r.reason, VIEW_W / 2, 258, 18, UI.ink);
  if (r.won) {
    ctx.fillStyle = UI.gold; ctx.beginPath(); ctx.arc(VIEW_W / 2, 330, 42, 0, Math.PI * 2); ctx.fill();
    centerText(ctx, r.rating, VIEW_W / 2, 332, 46, '#3a2c08', true, true);
    centerText(ctx, 'RATING', VIEW_W / 2, 388, 13, UI.faint, true);
  }
  centerText(ctx, 'Rounds: ' + r.rounds + '      Enemies felled: ' + r.kills + '      Units lost: ' + r.lost, VIEW_W / 2, 424, 17, UI.ink, true);
  centerText(ctx, b.meta.chapterTitle + ' · ' + b.meta.name + ' (' + (b.meta.index + 1) + '/96)', VIEW_W / 2, 452, 14, UI.dim);
  if (r.won && b.meta.index < 95) drawButton(ctx, G, 'next-mission', VIEW_W / 2 - 260, 478, 240, 50, 'NEXT MISSION →', true);
  else drawButton(ctx, G, 'retry', VIEW_W / 2 - 260, 478, 240, 50, r.won ? 'PLAY AGAIN' : 'RETRY MISSION', true);
  drawButton(ctx, G, 'to-campaign', VIEW_W / 2 + 20, 478, 240, 50, 'Campaign map', false);
}
