// enemy-ai.js — enemy phase brain: advance, pick the weakest reachable target,
// prefer defensive terrain, and step on Echoes to dispel them when it costs nothing.
import { manhattan } from './config.js';
import { movementRange } from './pathfinding.js';
import { forecastAttack, inWeaponRange } from './combat.js';
import { terrainAt } from './terrain.js';
import { classOf } from './unit-classes.js';
import { echoAt } from './echoes.js';

export function chooseEnemyAction(map, units, echoes, enemy) {
  const range = movementRange(map, units, enemy);
  const players = units.filter(u => u.alive && u.team === 'player');
  if (!players.length) return { dest: { x: enemy.x, y: enemy.y }, target: null };
  let best = null;
  for (const node of range.values()) {
    const terr = terrainAt(map, node.x, node.y);
    let score = terr.def * 3 + terr.avoid * 0.12 + terr.heal;
    if (echoAt(echoes, node.x, node.y)) score += 14; // dispelling an Echo is worth a detour
    let target = null, targetScore = -Infinity;
    for (const p of players) {
      if (!inWeaponRange(map, enemy, node.x, node.y, p)) continue;
      const f = forecastAttack(map, enemy, node.x, node.y, p);
      let s = f.dmg * (f.hit / 100) * 4 - p.hp * 0.55;
      if (f.lethal) s += 60;
      if (classOf(p).healer) s += 10;
      if (f.counter) s -= f.counter.dmg * 1.2;
      if (s > targetScore) { targetScore = s; target = p; }
    }
    if (target) score += 100 + targetScore;
    else {
      const nearest = Math.min(...players.map(p => manhattan(node.x, node.y, p.x, p.y)));
      score += -nearest * 6 - node.cost * 0.1;
      // Bosses hold their fort until the player comes close.
      if (classOf(enemy).boss && nearest > 5) score -= manhattan(node.x, node.y, enemy.x, enemy.y) * 8;
    }
    if (!best || score > best.score) best = { dest: { x: node.x, y: node.y }, target, score, range };
  }
  return best;
}
