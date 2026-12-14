// Combat maths and the echo rule, the heart of the game:
// every soldier fights twice. The attack you make this round is repeated
// by your ghost at the start of the next round, on the same tile, at echo
// strength. Positioning is therefore a promise you make to next round.
import { classById } from './unit-classes.js';
import { terrainAt } from './terrain.js';

export function forecast(state, attacker, defender) {
  const cover = terrainAt(state.board, defender.x, defender.y).cover;
  const height = (terrainAt(state.board, attacker.x, attacker.y).height || 0) -
                 (terrainAt(state.board, defender.x, defender.y).height || 0);
  const damage = Math.max(1, attacker.atk + height - defender.def - cover);
  const counter = defender.hp > damage && canCounter(attacker, defender)
    ? Math.max(1, defender.atk - attacker.def -
        terrainAt(state.board, attacker.x, attacker.y).cover)
    : 0;
  return { damage, counter, kills: damage >= defender.hp };
}

function canCounter(attacker, defender) {
  const d = Math.abs(attacker.x - defender.x) + Math.abs(attacker.y - defender.y);
  return d >= defender.range[0] && d <= defender.range[1];
}

// Resolve one attack. Records lastAttack so the echo can repeat it.
export function strike(state, attacker, defender, log) {
  const f = forecast(state, attacker, defender);
  defender.hp = Math.max(0, defender.hp - f.damage);
  attacker.lastAttack = { x: defender.x, y: defender.y, power: f.damage };
  log.push(`${attacker.name} hits ${defender.name} for ${f.damage}`);
  if (defender.hp === 0) log.push(`${defender.name} falls`);
  else if (f.counter > 0) {
    attacker.hp = Math.max(0, attacker.hp - f.counter);
    log.push(`${defender.name} counters for ${f.counter}`);
    if (attacker.hp === 0) log.push(`${attacker.name} falls`);
  }
  return f;
}

export function healAlly(state, cleric, ally, log) {
  const amount = classById(cleric.classId).heals || 6;
  const before = ally.hp;
  ally.hp = Math.min(ally.maxHp, ally.hp + amount);
  cleric.lastAttack = null; // mercy leaves no echo
  log.push(`${cleric.name} mends ${ally.name} +${ally.hp - before}`);
}
