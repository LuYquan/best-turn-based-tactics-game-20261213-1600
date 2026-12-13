// echoes.js — the core mechanic: every soldier fights twice.
// Acting leaves an Echo ghost on the tile the unit acted from. At the start of the next
// player phase each Echo repeats that unit's attack at half damage, then fades.
// An enemy that ends its move on an Echo's tile dispels it.
import { manhattan } from './config.js';
import { classOf } from './unit-classes.js';
import { terrainAt } from './terrain.js';

export function leaveEcho(echoes, unit, originX, originY) {
  const cls = classOf(unit);
  const existing = echoes.findIndex(e => e.unitId === unit.id);
  if (existing >= 0) echoes.splice(existing, 1);
  echoes.push({
    unitId: unit.id, classKey: unit.classKey, name: unit.name,
    x: originX, y: originY, atk: unit.atk, skl: unit.skl, spd: unit.spd,
    rangeMin: cls.rangeMin, rangeMax: cls.rangeMax, healer: !!cls.healer,
    healPower: cls.healPower || 0, bornRound: 0, pulse: 0,
  });
}

export function echoAt(echoes, x, y) {
  return echoes.find(e => e.x === x && e.y === y) || null;
}

// Enemies an Echo could strike from its tile (nearest first); healers mend allies instead.
export function echoTargets(map, echo, units) {
  const bonus = terrainAt(map, echo.x, echo.y).rangeBonus;
  const wantTeam = echo.healer ? 'player' : 'enemy';
  return units
    .filter(u => u.alive && u.team === wantTeam)
    .filter(u => {
      const d = manhattan(echo.x, echo.y, u.x, u.y);
      return d >= echo.rangeMin && d <= echo.rangeMax + bonus;
    })
    .filter(u => !echo.healer || u.hp < u.maxHp)
    .sort((a, b) => (echo.healer ? a.hp - b.hp : manhattan(echo.x, echo.y, a.x, a.y) - manhattan(echo.x, echo.y, b.x, b.y)));
}

export function dispelEchoAt(echoes, x, y) {
  const i = echoes.findIndex(e => e.x === x && e.y === y);
  if (i < 0) return null;
  return echoes.splice(i, 1)[0];
}
