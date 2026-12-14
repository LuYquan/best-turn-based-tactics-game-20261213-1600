// Board rendering v6: biome ground with drawn terrain landmarks (pines,
// houses, waves, peaks) instead of glyphs, plus tactical washes in
// colours terrain can never imitate. v6: the range washes are far more
// transparent so landmarks stay visible under them; the range is read
// from the bright tile outlines. Echo-threat tiles get a dashed violet
// frame with corner brackets (the ECHO label itself is drawn over the
// units in render-units.js so it is never buried under a sprite).
import { COLS, ROWS, TILE, BOARD_X, BOARD_Y } from './config.js';

export function tileRect(x, y) {
  return { px: BOARD_X + x * TILE, py: BOARD_Y + y * TILE, w: TILE, h: TILE };
}

function hash(x, y, salt) {
  let n = (x * 374761393 + y * 668265263 + salt * 974634211) >>> 0;
  n = (n ^ (n >> 13)) >>> 0;
  return ((n * 1274126177) >>> 0) / 4294967296;
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, v + amt));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

function pine(ctx, cx, cy, s, dark, light) {
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(cx - 2 * s, cy + 8 * s, 4 * s, 7 * s);
  for (let i = 0; i < 3; i++) {
    const w = (15 - i * 3.5) * s;
    const top = cy - (16 - i * 7) * s;
    ctx.fillStyle = i % 2 ? light : dark;
    ctx.beginPath();
    ctx.moveTo(cx - w, top + 13 * s);
    ctx.lineTo(cx + w, top + 13 * s);
    ctx.lineTo(cx, top);
    ctx.closePath();
    ctx.fill();
  }
}

function house(ctx, cx, cy, s, roof) {
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(cx - 13 * s, cy - 2 * s, 26 * s, 16 * s);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(cx - 16 * s, cy - 2 * s);
  ctx.lineTo(cx + 16 * s, cy - 2 * s);
  ctx.lineTo(cx, cy - 16 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(cx - 3.5 * s, cy + 4 * s, 7 * s, 10 * s);
  ctx.fillStyle = '#ffd977';
  ctx.fillRect(cx + 6 * s, cy + 3 * s, 5 * s, 5 * s);
}

function decor(ctx, kind, x, y, biome) {
  const cx = x + TILE / 2;
  const cy = y + TILE / 2;
  const r = hash(x, y, 7);
  if (kind === 'forest') {
    pine(ctx, cx - 11, cy + 4, 0.85, '#1e4d2a', '#2e6b3a');
    pine(ctx, cx + 12, cy + 8, 1.05, '#265c33', '#37804a');
    pine(ctx, cx + 1, cy - 6, 0.7, '#1e4d2a', '#2e6b3a');
  } else if (kind === 'water') {
    ctx.fillStyle = '#2e6da8';
    ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
    ctx.strokeStyle = 'rgba(220,240,255,0.8)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 3; row++) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i += 4) {
        const px = x + 8 + i * 1.7;
        const py = y + 14 + row * 14 + Math.sin(i * 0.7 + r * 6 + row) * 2.5;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (kind === 'hill') {
    ctx.fillStyle = shade(biome.ground, -46);
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy + 15);
    ctx.lineTo(cx + 20, cy + 15);
    ctx.lineTo(cx, cy - 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 8);
    ctx.lineTo(cx + 6, cy - 8);
    ctx.lineTo(cx, cy - 18);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'fort') {
    house(ctx, cx, cy, 1.15, '#8a3324');
    ctx.fillStyle = '#c9403d';
    ctx.fillRect(cx - 1, cy - 32, 2, 12);
    ctx.beginPath();
    ctx.moveTo(cx + 1, cy - 32);
    ctx.lineTo(cx + 14, cy - 28);
    ctx.lineTo(cx + 1, cy - 24);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'road') {
    ctx.fillStyle = 'rgba(242,228,192,0.55)';
    ctx.fillRect(x, cy - 9, TILE, 18);
    ctx.strokeStyle = 'rgba(120,95,60,0.7)';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(x, cy);
    ctx.lineTo(x + TILE, cy);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (kind === 'marsh') {
    ctx.fillStyle = 'rgba(90,140,160,0.55)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 14, 17, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3f6b4a';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 5; i++) {
      const bx = x + 9 + i * 10 + r * 4;
      ctx.beginPath();
      ctx.moveTo(bx, y + TILE - 8);
      ctx.quadraticCurveTo(bx + 3, y + 26, bx + (i % 2 ? 6 : -5), y + 14);
      ctx.stroke();
    }
  } else if (kind === 'ruin') {
    ctx.fillStyle = '#9a958c';
    ctx.fillRect(cx - 15, cy - 14, 7, 28);
    ctx.fillRect(cx + 8, cy - 6, 7, 20);
    ctx.fillRect(cx - 18, cy - 19, 36, 6);
    ctx.fillStyle = '#7c776e';
    ctx.fillRect(cx - 4, cy + 8, 12, 7);
  } else if (kind === 'wall') {
    ctx.fillStyle = '#6e6a63';
    ctx.fillRect(x + 3, y + 8, TILE - 6, TILE - 16);
    ctx.fillStyle = '#8b867d';
    for (let i = 0; i < 4; i++) ctx.fillRect(x + 5 + i * 13, y + 3, 9, 9);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.strokeRect(x + 3, y + 8, TILE - 6, TILE - 16);
  } else if (r > 0.7) {
    ctx.strokeStyle = shade(biome.ground, -36);
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const bx = x + 12 + i * 14 + r * 6;
      ctx.beginPath();
      ctx.moveTo(bx, y + TILE - 10);
      ctx.lineTo(bx + 3, y + TILE - 20);
      ctx.stroke();
    }
  }
}

export function drawBoard(ctx, state, view) {
  const biome = state.meta.biome;
  ctx.fillStyle = biome.sky;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(BOARD_X - 4, BOARD_Y - 1, COLS * TILE + 12, ROWS * TILE + 12);
  ctx.strokeStyle = biome.accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(BOARD_X - 5, BOARD_Y - 5, COLS * TILE + 10, ROWS * TILE + 10);

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const { px, py } = tileRect(x, y);
      ctx.fillStyle = (x + y) % 2 ? biome.ground : biome.alt;
      ctx.fillRect(px, py, TILE, TILE);
      decor(ctx, state.board[y][x], px, py, biome);
      ctx.strokeStyle = 'rgba(20,16,12,0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 0.5, py + 0.5, TILE - 1, TILE - 1);
    }
  }

  // Range washes: light tint only, so terrain landmarks show through;
  // the bright outline of each tile carries the range reading.
  const wash = (set, fill, stroke) => {
    if (!set) return;
    for (const k of set.keys ? set.keys() : set) {
      const [x, y] = k.split(',').map(Number);
      const { px, py } = tileRect(x, y);
      ctx.fillStyle = fill;
      ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 2, py + 2, TILE - 4, TILE - 4);
    }
  };
  wash(view.attack, 'rgba(255,64,48,0.20)', 'rgba(255,120,100,0.95)');
  wash(view.move, 'rgba(50,150,255,0.22)', 'rgba(110,195,255,0.95)');

  // Echo-threat tiles: violet tint, thick dashed frame, corner brackets.
  for (const k of view.echoThreats || []) {
    const [x, y] = k.split(',').map(Number);
    const { px, py } = tileRect(x, y);
    ctx.fillStyle = 'rgba(150,90,255,0.28)';
    ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
    ctx.strokeStyle = 'rgba(216,180,254,0.98)';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 4]);
    ctx.strokeRect(px + 3, py + 3, TILE - 6, TILE - 6);
    ctx.setLineDash([]);
    // Corner brackets, like a target reticle.
    ctx.strokeStyle = '#f3e8ff';
    ctx.lineWidth = 3.5;
    const b = 11;
    const corners = [
      [px + 2, py + 2, 1, 1], [px + TILE - 2, py + 2, -1, 1],
      [px + 2, py + TILE - 2, 1, -1], [px + TILE - 2, py + TILE - 2, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * b, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * b);
      ctx.stroke();
    }
  }

  if (view.hover) {
    const { px, py } = tileRect(view.hover.x, view.hover.y);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(px + 2, py + 2, TILE - 4, TILE - 4);
  }
  if (view.selected) {
    const { px, py } = tileRect(view.selected.x, view.selected.y);
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(px + 2, py + 2, TILE - 4, TILE - 4);
  }
  ctx.lineWidth = 1;
}
