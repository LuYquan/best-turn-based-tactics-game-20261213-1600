// render-board.js — terrain tiles, movement/attack overlays, banner, cursor and floaters.
import { COLS, ROWS, TILE, BOARD_X, BOARD_Y, tileCenterX, tileCenterY } from './config.js';
import { drawEchoGhost, drawBoardUnit } from './render-units.js';
import { currentTargets } from './state.js';

function hash2(x, y) { let h = (x * 374761393 + y * 668265263) ^ 0x5bf03635; h = Math.imul(h ^ (h >> 13), 1274126177); return ((h ^ (h >> 16)) >>> 0) / 4294967296; }

function drawTileBase(ctx, key, x, y, biome) {
  const px = BOARD_X + x * TILE, py = BOARD_Y + y * TILE;
  const alt = (x + y) % 2 === 0;
  let fill = alt ? biome.plain : biome.plainAlt;
  if (key === 'forest') fill = biome.forest;
  else if (key === 'water') fill = biome.water;
  else if (key === 'marsh') fill = '#4d6b52';
  else if (key === 'mountain') fill = '#7a756e';
  else if (key === 'hill') fill = alt ? '#a8945e' : '#9c8754';
  else if (key === 'fort') fill = '#8d8578';
  else if (key === 'village') fill = '#b39a6b';
  else if (key === 'bridge') fill = biome.water;
  ctx.fillStyle = fill; ctx.fillRect(px, py, TILE, TILE);
  // speckle detail, deterministic per tile
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (let i = 0; i < 3; i++) {
    const sx = px + 6 + hash2(x * 3 + i, y) * (TILE - 12);
    const sy = py + 6 + hash2(x, y * 3 + i) * (TILE - 12);
    ctx.fillRect(sx, sy, 3, 2);
  }
  ctx.strokeStyle = 'rgba(20,24,16,0.35)'; ctx.lineWidth = 1;
  ctx.strokeRect(px + 0.5, py + 0.5, TILE - 1, TILE - 1);
}

function drawTerrainIcon(ctx, key, x, y, time) {
  const cx = tileCenterX(x), cy = tileCenterY(y);
  const px = BOARD_X + x * TILE, py = BOARD_Y + y * TILE;
  if (key === 'forest') {
    for (const [ox, oy, s] of [[-11, 6, 0.85], [9, 8, 1], [0, -6, 1.1]]) {
      ctx.fillStyle = '#5a4030'; ctx.fillRect(cx + ox - 2, cy + oy + 4, 4, 8);
      ctx.fillStyle = '#2e5c2e';
      ctx.beginPath(); ctx.moveTo(cx + ox, cy + oy - 16 * s);
      ctx.lineTo(cx + ox - 11 * s, cy + oy + 7); ctx.lineTo(cx + ox + 11 * s, cy + oy + 7);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(140,220,140,0.35)';
      ctx.beginPath(); ctx.moveTo(cx + ox, cy + oy - 16 * s);
      ctx.lineTo(cx + ox - 6 * s, cy + oy); ctx.lineTo(cx + ox + 2, cy + oy); ctx.closePath(); ctx.fill();
    }
  } else if (key === 'hill') {
    ctx.strokeStyle = 'rgba(60,70,30,0.75)'; ctx.lineWidth = 2.5;
    for (const r of [9, 15, 21]) { ctx.beginPath(); ctx.arc(cx, cy + 12, r, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); }
    ctx.fillStyle = '#e8e2b8'; ctx.beginPath(); ctx.arc(cx, cy - 9, 3, 0, Math.PI * 2); ctx.fill();
  } else if (key === 'mountain') {
    ctx.fillStyle = '#5d5952';
    ctx.beginPath(); ctx.moveTo(cx - 20, cy + 17); ctx.lineTo(cx - 4, cy - 14); ctx.lineTo(cx + 8, cy + 17); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6e6a63';
    ctx.beginPath(); ctx.moveTo(cx - 4, cy + 17); ctx.lineTo(cx + 9, cy - 19); ctx.lineTo(cx + 22, cy + 17); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4f6fa';
    ctx.beginPath(); ctx.moveTo(cx + 9, cy - 19); ctx.lineTo(cx + 4, cy - 10); ctx.lineTo(cx + 8, cy - 12);
    ctx.lineTo(cx + 11, cy - 9); ctx.lineTo(cx + 14, cy - 10); ctx.closePath(); ctx.fill();
  } else if (key === 'water') {
    ctx.strokeStyle = 'rgba(220,245,255,0.65)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const wy = py + 12 + i * 13, off = Math.sin(time * 1.6 + x + i * 2) * 3;
      ctx.beginPath();
      ctx.moveTo(px + 7 + off, wy); ctx.quadraticCurveTo(px + 16 + off, wy - 4, px + 25 + off, wy);
      ctx.quadraticCurveTo(px + 34 + off, wy + 4, px + 43 + off, wy); ctx.stroke();
    }
  } else if (key === 'bridge') {
    ctx.fillStyle = '#8a6a44'; ctx.fillRect(px + 2, py + 9, TILE - 4, TILE - 18);
    ctx.strokeStyle = '#5f4626'; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) { const bx = px + 8 + i * 9; ctx.beginPath(); ctx.moveTo(bx, py + 9); ctx.lineTo(bx, py + TILE - 9); ctx.stroke(); }
    ctx.strokeStyle = '#a87c4a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(px + 2, py + 10); ctx.lineTo(px + TILE - 2, py + 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px + 2, py + TILE - 10); ctx.lineTo(px + TILE - 2, py + TILE - 10); ctx.stroke();
  } else if (key === 'fort') {
    ctx.fillStyle = '#6e675c'; ctx.fillRect(px + 6, py + 14, TILE - 12, TILE - 20);
    ctx.fillStyle = '#7d7668';
    for (let i = 0; i < 4; i++) ctx.fillRect(px + 6 + i * 10, py + 7, 7, 9);
    ctx.fillStyle = '#3a352c'; ctx.fillRect(cx - 5, py + 28, 10, 14);
    ctx.strokeStyle = '#4a4438'; ctx.lineWidth = 1.5; ctx.strokeRect(px + 6, py + 14, TILE - 12, TILE - 20);
  } else if (key === 'village') {
    ctx.fillStyle = '#e6d7b8'; ctx.fillRect(cx - 13, cy - 2, 26, 17);
    ctx.fillStyle = '#a84a34';
    ctx.beginPath(); ctx.moveTo(cx - 16, cy - 2); ctx.lineTo(cx, cy - 17); ctx.lineTo(cx + 16, cy - 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5f4626'; ctx.fillRect(cx - 4, cy + 4, 8, 11);
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(cx - 10, cy + 3, 5, 5); ctx.fillRect(cx + 6, cy + 3, 5, 5);
  } else if (key === 'marsh') {
    ctx.fillStyle = 'rgba(46,90,90,0.55)';
    ctx.beginPath(); ctx.ellipse(cx, cy + 8, 18, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a9a5a'; ctx.lineWidth = 2;
    for (const ox of [-13, -4, 6, 14]) {
      ctx.beginPath(); ctx.moveTo(cx + ox, cy + 12);
      ctx.quadraticCurveTo(cx + ox + 2, cy - 2, cx + ox - 2, cy - 13); ctx.stroke();
      ctx.fillStyle = '#a87c4a'; ctx.fillRect(cx + ox - 3.5, cy - 16, 3, 7);
    }
  }
}

export function drawBanner(ctx, banner, time) {
  const cx = tileCenterX(banner.x), cy = tileCenterY(banner.y);
  const wave = Math.sin(time * 3) * 3;
  ctx.strokeStyle = '#e8c15a'; ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]); ctx.lineDashOffset = -time * 22;
  ctx.strokeRect(BOARD_X + banner.x * TILE + 3, BOARD_Y + banner.y * TILE + 3, TILE - 6, TILE - 6);
  ctx.setLineDash([]);
  ctx.strokeStyle = '#d8cfae'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx - 8, cy + 18); ctx.lineTo(cx - 8, cy - 22); ctx.stroke();
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath(); ctx.moveTo(cx - 8, cy - 22); ctx.lineTo(cx + 16, cy - 17 + wave);
  ctx.lineTo(cx - 8, cy - 11); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a5a10'; ctx.font = 'bold 10px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('SEIZE', cx + 3, cy - 14 + wave * 0.5);
}

export function drawBoard(ctx, G) {
  const b = G.battle, biome = b.meta.biome;
  ctx.save();
  if (G.shake > 0) ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(BOARD_X - 5, BOARD_Y - 5, COLS * TILE + 10, ROWS * TILE + 10);
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    drawTileBase(ctx, b.map[y][x], x, y, biome);
    drawTerrainIcon(ctx, b.map[y][x], x, y, G.time);
  }
  // movement range (blue) — translucent so terrain stays readable
  if ((b.mode === 'move' || b.mode === 'preview') && b.moveRange) {
    for (const node of b.moveRange.values()) {
      ctx.fillStyle = 'rgba(70,150,255,0.42)';
      ctx.fillRect(BOARD_X + node.x * TILE + 1, BOARD_Y + node.y * TILE + 1, TILE - 2, TILE - 2);
      ctx.strokeStyle = 'rgba(160,210,255,0.8)'; ctx.lineWidth = 1.5;
      ctx.strokeRect(BOARD_X + node.x * TILE + 1.5, BOARD_Y + node.y * TILE + 1.5, TILE - 3, TILE - 3);
    }
    // attack reach from the edge of the move range (red wash, lighter)
    const sel = b.selected;
    if (sel) {
      const seen = new Set();
      for (const node of b.moveRange.values()) {
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          const d = Math.abs(dx) + Math.abs(dy);
          if (d < 1 || d > 3) continue;
          const tx = node.x + dx, ty = node.y + dy, key = tx + ',' + ty;
          if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS || seen.has(key) || b.moveRange.has(key)) continue;
          seen.add(key);
          ctx.fillStyle = 'rgba(255,80,60,0.16)';
          ctx.fillRect(BOARD_X + tx * TILE + 1, BOARD_Y + ty * TILE + 1, TILE - 2, TILE - 2);
        }
      }
    }
  }
  // attackable targets (strong red) + healable allies (green)
  if ((b.mode === 'act' || b.mode === 'preview' || b.mode === 'move') && b.selected) {
    const t = currentTargets(G);
    for (const e of t.enemies) {
      const px = BOARD_X + e.x * TILE, py = BOARD_Y + e.y * TILE;
      ctx.fillStyle = 'rgba(255,60,40,0.4)'; ctx.fillRect(px + 1, py + 1, TILE - 2, TILE - 2);
      ctx.strokeStyle = '#ff5e4a'; ctx.lineWidth = 2.5; ctx.strokeRect(px + 2, py + 2, TILE - 4, TILE - 4);
    }
    for (const a of t.allies) {
      const px = BOARD_X + a.x * TILE, py = BOARD_Y + a.y * TILE;
      ctx.fillStyle = 'rgba(90,220,120,0.35)'; ctx.fillRect(px + 1, py + 1, TILE - 2, TILE - 2);
      ctx.strokeStyle = '#69d66b'; ctx.lineWidth = 2.5; ctx.strokeRect(px + 2, py + 2, TILE - 4, TILE - 4);
    }
  }
  if (b.banner) drawBanner(ctx, b.banner, G.time);
  for (const echo of b.echoes) drawEchoGhost(ctx, echo, G.time);
  const sorted = b.units.filter(u => u.alive).slice().sort((a, c) => a.drawY - c.drawY);
  for (const u of sorted) drawBoardUnit(ctx, u);
  // selected marker
  if (b.selected && b.selected.alive) {
    const cx = tileCenterX(b.selected.drawX), cy = tileCenterY(b.selected.drawY);
    ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 3;
    const r = 24 + Math.sin(G.time * 5) * 2;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      ctx.beginPath();
      ctx.moveTo(cx + sx * r, cy + sy * r - sy * 10);
      ctx.lineTo(cx + sx * r, cy + sy * r);
      ctx.lineTo(cx + sx * r - sx * 10, cy + sy * r);
      ctx.stroke();
    }
  }
  // keyboard / mouse cursor
  const cur = G.mouse.x >= 0 ? G.mouse : G.cursor;
  if (cur.x >= 0 && cur.x < COLS && cur.y >= 0 && cur.y < ROWS && b.phase === 'player') {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
    ctx.strokeRect(BOARD_X + cur.x * TILE + 1, BOARD_Y + cur.y * TILE + 1, TILE - 2, TILE - 2);
  }
  // floating combat text
  for (const f of b.floaters) {
    const cx = tileCenterX(f.x), cy = tileCenterY(f.y) - 26 - f.t * 34;
    const alpha = Math.max(0, 1 - f.t / f.life);
    ctx.globalAlpha = alpha;
    ctx.font = 'bold ' + (f.big ? 21 : 16) + 'px Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.lineWidth = 4;
    ctx.strokeText(f.text, cx, cy);
    ctx.fillStyle = f.color; ctx.fillText(f.text, cx, cy);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
