// Echo resolution: at the start of a side's round, each living soldier's
// ghost repeats last round's attack on the same tile. Whoever stands there
// now takes it — friend or foe. Then the memory clears.
import { classById } from './unit-classes.js';

export function pendingEchoes(state, side) {
  return state.units
    .filter((u) => u.hp > 0 && u.side === side && u.lastAttack)
    .map((u) => ({
      unit: u,
      x: u.lastAttack.x,
      y: u.lastAttack.y,
      power: Math.max(1, Math.round(u.lastAttack.power * classById(u.classId).echo)),
    }));
}

export function resolveEchoes(state, side, log) {
  const events = [];
  for (const echo of pendingEchoes(state, side)) {
    const victim = state.units.find(
      (u) => u.hp > 0 && u.x === echo.x && u.y === echo.y && u !== echo.unit);
    if (victim) {
      victim.hp = Math.max(0, victim.hp - echo.power);
      log.push(`Echo of ${echo.unit.name} strikes ${victim.name} for ${echo.power}`);
      if (victim.hp === 0) log.push(`${victim.name} falls to an echo`);
      events.push({ ...echo, victim, hit: true });
    } else {
      events.push({ ...echo, victim: null, hit: false });
    }
    echo.unit.lastAttack = null;
  }
  return events;
}

// Tiles threatened by the enemy's echoes next round — shown to the player
// so the promise can be read and dodged.
export function echoThreatTiles(state, side) {
  return new Set(pendingEchoes(state, side).map((e) => `${e.x},${e.y}`));
}
