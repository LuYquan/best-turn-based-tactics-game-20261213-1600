// input.js — mouse and keyboard wiring. Converts screen pixels to board tiles and buttons.
import { VIEW_W, VIEW_H, TILE, BOARD_X, BOARD_Y } from './config.js';

export function attachInput(canvas, G, handlers) {
  function toViewCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      px: (event.clientX - rect.left) * (VIEW_W / rect.width),
      py: (event.clientY - rect.top) * (VIEW_H / rect.height),
    };
  }
  canvas.addEventListener('mousemove', (event) => {
    const { px, py } = toViewCoords(event);
    G.mouse.px = px; G.mouse.py = py;
    G.mouse.x = Math.floor((px - BOARD_X) / TILE);
    G.mouse.y = Math.floor((py - BOARD_Y) / TILE);
    if (G.mouse.x < 0 || G.mouse.x >= 16 || G.mouse.y < 0 || G.mouse.y >= 11) { G.mouse.x = -1; G.mouse.y = -1; }
    else G.cursor = { x: G.mouse.x, y: G.mouse.y };
  });
  canvas.addEventListener('click', (event) => {
    const { px, py } = toViewCoords(event);
    G.mouse.px = px; G.mouse.py = py;
    for (let i = G.buttons.length - 1; i >= 0; i--) {
      const btn = G.buttons[i];
      if (px >= btn.x && px <= btn.x + btn.w && py >= btn.y && py <= btn.y + btn.h) {
        handlers.button(btn.id); return;
      }
    }
    const tx = Math.floor((px - BOARD_X) / TILE), ty = Math.floor((py - BOARD_Y) / TILE);
    if (tx >= 0 && tx < 16 && ty >= 0 && ty < 11) handlers.tile(tx, ty);
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', ' '].includes(key)) event.preventDefault();
    handlers.key(key, event);
  });
}
