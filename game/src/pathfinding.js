// Movement and range queries over the tile grid.
import { COLS, ROWS } from './config.js';
import { terrainAt } from './terrain.js';

export const key = (x, y) => `${x},${y}`;
export const inside = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
export const dist = (ax, ay, bx, by) => Math.abs(ax - bx) + Math.abs(ay - by);

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// Dijkstra flood from a unit: every tile it can reach this turn, with the
// cheapest cost. Occupied tiles block passage for enemies, not allies.
export function reachableTiles(state, unit) {
  const occupied = new Map(state.units.filter((u) => u.hp > 0).map((u) => [key(u.x, u.y), u]));
  const best = new Map([[key(unit.x, unit.y), 0]]);
  const queue = [[unit.x, unit.y, 0]];
  while (queue.length) {
    queue.sort((a, b) => a[2] - b[2]);
    const [x, y, cost] = queue.shift();
    if (cost > best.get(key(x, y))) continue;
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy;
      if (!inside(nx, ny)) continue;
      const t = terrainAt(state.board, nx, ny);
      if (t.blocked) continue;
      const other = occupied.get(key(nx, ny));
      if (other && other.side !== unit.side) continue;
      const next = cost + t.cost;
      if (next > unit.move) continue;
      if (next < (best.get(key(nx, ny)) ?? Infinity)) {
        best.set(key(nx, ny), next);
        queue.push([nx, ny, next]);
      }
    }
  }
  // Standing still is always an option; ending on an ally is not.
  for (const [k] of best) {
    const [x, y] = k.split(',').map(Number);
    const other = occupied.get(k);
    if (other && other !== unit) best.delete(k);
    else if (!inside(x, y)) best.delete(k);
  }
  return best;
}

// Tiles a unit could strike from any tile it can reach — the red wash.
export function attackTiles(state, unit, fromTiles) {
  const out = new Set();
  const [lo, hi] = unit.range;
  for (const k of fromTiles.keys()) {
    const [x, y] = k.split(',').map(Number);
    for (let dy = -hi; dy <= hi; dy++) {
      for (let dx = -hi; dx <= hi; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d < lo || d > hi) continue;
        if (inside(x + dx, y + dy)) out.add(key(x + dx, y + dy));
      }
    }
  }
  return out;
}

export function targetsFrom(state, unit, x, y) {
  const [lo, hi] = unit.range;
  return state.units.filter((u) =>
    u.hp > 0 && u.side !== unit.side &&
    dist(x, y, u.x, u.y) >= lo && dist(x, y, u.x, u.y) <= hi);
}
