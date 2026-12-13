// pathfinding.js — Dijkstra movement range and path reconstruction over terrain costs.
import { COLS, ROWS } from './config.js';
import { moveCostFor } from './terrain.js';
import { classOf } from './unit-classes.js';

export function unitAt(units, x, y) {
  return units.find(u => u.alive && u.x === x && u.y === y) || null;
}

// Returns a Map of "x,y" -> {x, y, cost, from} for every tile the unit can end its move on.
export function movementRange(map, units, unit) {
  const cls = classOf(unit);
  const budget = cls.move;
  const best = new Map();
  const startKey = unit.x + ',' + unit.y;
  best.set(startKey, { x: unit.x, y: unit.y, cost: 0, from: null });
  const queue = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    const curNode = best.get(cur.x + ',' + cur.y);
    if (!curNode || cur.cost > curNode.cost) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
      const step = moveCostFor(map, nx, ny, cls);
      if (step >= 99) continue;
      const occupant = unitAt(units, nx, ny);
      if (occupant && occupant.team !== unit.team) continue; // cannot pass through enemies
      const cost = cur.cost + step;
      if (cost > budget) continue;
      const key = nx + ',' + ny;
      const prev = best.get(key);
      if (!prev || cost < prev.cost) {
        best.set(key, { x: nx, y: ny, cost, from: cur.x + ',' + cur.y });
        queue.push({ x: nx, y: ny, cost });
      }
    }
  }
  // A unit may pass through allies but may not stop on any occupied tile.
  for (const [key, node] of [...best.entries()]) {
    const occ = unitAt(units, node.x, node.y);
    if (occ && occ.id !== unit.id) best.delete(key);
  }
  return best;
}

export function pathTo(range, x, y) {
  const path = [];
  let node = range.get(x + ',' + y);
  while (node) { path.unshift({ x: node.x, y: node.y }); node = node.from ? range.get(node.from) : null; }
  return path;
}

// Tiles a unit could attack from a given position (weapon range ring, terrain-extended).
export function attackTilesFrom(map, unit, fromX, fromY, rangeBonus) {
  const cls = classOf(unit);
  const maxR = cls.rangeMax + (rangeBonus || 0);
  const tiles = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const d = Math.abs(x - fromX) + Math.abs(y - fromY);
    if (d >= cls.rangeMin && d <= maxR) tiles.push({ x, y });
  }
  return tiles;
}
