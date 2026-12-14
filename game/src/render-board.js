// Board rendering: biome ground, terrain glyphs, range washes, echo marks.
import { COLS, ROWS, TILE, BOARD_X, BOARD_Y, MOVE_TINT, ATTACK_TINT, ECHO_TINT, INK } from './config.js';
import { terrainAt } from './terrain.js';
import { key } from './pathfinding.js';

export function tileRect(x, y) {
  return { px: BOARD_X + x * TILE, py: BOARD_Y + y * TILE, w: TILE, h: TILE };
}

export function drawBoard(ctx, state, view) {
  const biome = state.meta.biome;
  ctx.fillStyle = biome.sky;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const { px, py } = tileRect(x, y);
      const t = terrainAt(state.board, x, y);
      ctx.fillStyle = (x + y) % 2 === 0 ? biome.ground : biome.alt;
      if (t.wet) ctx.fillStyle = '#3d6e8f';
      if (t.blocked) ctx.fillStyle = '#2e2c33';
      ctx.fillRect(px, py, TILE, TILE);
      ctx.strokeStyle = 'rgba(20,16,12,0.25)';
      ctx.strokeRect(px + 0.5, py + 0.5, TILE - 1, TILE - 1);
      if (t.glyph) {
        ctx.fillStyle = 'rgba(20,16,12,0.55)';
        ctx.font = '20px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(t.glyph, px + TILE / 2, py + TILE / 2 + 1);
      }
    }
  }

  // Attack wash first, movement wash over it: blue means "can stand",
  // red means "can strike", overlap reads as both.
  if (view.attack) {
    ctx.fillStyle = ATTACK_TINT;
    for (const k of view.attack) {
      const [x, y] = k.split(',').map(Number);
      const { px, py } = tileRect(x, y);
      ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
    }
  }
  if (view.move) {
    ctx.fillStyle = MOVE_TINT;
    for (const k of view.move.keys()) {
      const [x, y] = k.split(',').map(Number);
      const { px, py } = tileRect(x, y);
      ctx.fillRect(px + 5, py + 5, TILE - 10, TILE - 10);
    }
  }

  // Echo threat markers: where ghosts will strike next round.
  for (const k of view.echoThreats || []) {
    const [x, y] = k.split(',').map(Number);
    const { px, py } = tileRect(x, y);
    ctx.fillStyle = ECHO_TINT;
    ctx.fillRect(px + 3, py + 3, TILE - 6, TILE - 6);
    ctx.fillStyle = '#eaf2ff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ECHO', px + TILE / 2, py + 14);
  }

  if (view.hover) {
    const { px, py } = tileRect(view.hover.x, view.hover.y);
    ctx.strokeStyle = '#fff8e0';
    ctx.lineWidth = 3;
    ctx.strokeRect(px + 2, py + 2, TILE - 4, TILE - 4);
    ctx.lineWidth = 1;
  }
  ctx.fillStyle = INK;
  void key;
}
