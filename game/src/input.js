// Pointer and keyboard input, translated to board coordinates.
import { BOARD_X, BOARD_Y, TILE, COLS, ROWS } from './config.js';

export function tileAt(clientX, clientY, canvas) {
  const rect = canvas.getBoundingClientRect();
  const px = (clientX - rect.left) * (canvas.width / rect.width);
  const py = (clientY - rect.top) * (canvas.height / rect.height);
  const x = Math.floor((px - BOARD_X) / TILE);
  const y = Math.floor((py - BOARD_Y) / TILE);
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return null;
  return { x, y, px, py };
}

export function bindInput(canvas, handlers) {
  canvas.addEventListener('pointermove', (e) => {
    handlers.hover(tileAt(e.clientX, e.clientY, canvas), e);
  });
  canvas.addEventListener('pointerdown', (e) => {
    const t = tileAt(e.clientX, e.clientY, canvas);
    handlers.click(t, e);
  });
  window.addEventListener('keydown', (e) => handlers.key(e.key.toLowerCase(), e));
}
