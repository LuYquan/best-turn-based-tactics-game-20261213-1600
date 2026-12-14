// Enemy phase: each foe advances on the nearest player, preferring a
// killing blow, then best damage, and — crucially — stepping off tiles
// where a player echo is about to land when it can.
import { reachableTiles, targetsFrom, dist, key } from './pathfinding.js';
import { forecast, strike } from './combat.js';
import { echoThreatTiles } from './echoes.js';
import { alive } from './state.js';

export function runEnemyPhase(state) {
  const threatened = echoThreatTiles(state, 'player');
  for (const enemy of alive(state, 'enemy')) {
    if (enemy.hp <= 0) continue;
    const reach = reachableTiles(state, enemy);
    let best = null;
    for (const k of reach.keys()) {
      const [x, y] = k.split(',').map(Number);
      const targets = targetsFrom(state, enemy, x, y);
      for (const target of targets) {
        const ghost = { ...enemy, x, y };
        const f = forecast(state, ghost, target);
        let score = f.damage * 10 - f.counter * 4 + (f.kills ? 500 : 0);
        if (threatened.has(k)) score -= 60;
        if (!best || score > best.score) best = { x, y, target, score };
      }
      if (!targets.length) {
        const nearest = Math.min(...alive(state, 'player').map((p) => dist(x, y, p.x, p.y)));
        let score = -nearest * 3;
        if (threatened.has(k)) score -= 60;
        if (!best || score > best.score) best = { x, y, target: null, score };
      }
    }
    if (!best) continue;
    enemy.x = best.x; enemy.y = best.y;
    if (best.target && best.target.hp > 0) strike(state, enemy, best.target, state.log);
    enemy.acted = true;
    if (alive(state, 'player').length === 0) break;
  }
}
